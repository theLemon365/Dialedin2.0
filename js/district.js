/* ==========================================================
   district.js — Lower Manhattan Dusk Skyline Simulator
   Fulfills all architectural, environmental, lighting,
   and details constraints with rich 2D Canvas rendering.
   ========================================================== */
"use strict";

const District = (() => {
  const { $, el, esc, toast } = UI;

  // Shoreline geometry defining the Lower Manhattan peninsula (tapered south)
  const SHORELINE = [
    { x: -150, y: -250 }, // Northwest (Hudson)
    { x: -140, y: -100 },
    { x: -160, y: 50 },   // Battery Park City edge
    { x: -110, y: 150 },
    { x: -60, y: 220 },   // The Battery West
    { x: 0, y: 240 },     // The Battery Point (Southernmost Tip)
    { x: 60, y: 220 },    // The Battery East
    { x: 110, y: 150 },   // South Street Seaport
    { x: 150, y: 50 },    // East River Lower
    { x: 140, y: -100 },
    { x: 150, y: -250 }   // Northeast
  ];

  const BATTERY_PARK = [
    { x: -120, y: 110 },
    { x: -110, y: 150 },
    { x: -60, y: 210 },
    { x: 0, y: 230 },
    { x: 50, y: 210 },
    { x: 90, y: 150 },
    { x: 70, y: 110 },
    { x: 0, y: 80 }
  ];

  // Specific piers extending into the East & Hudson rivers
  const PIERS = [
    { x: -162, y: -20, w: 35, h: 12, rot: -0.1 }, // Hudson Piers
    { x: -165, y: 30, w: 32, h: 12, rot: -0.1 },
    { x: -160, y: 80, w: 30, h: 12, rot: -0.1 },
    { x: 152, y: 120, w: 32, h: 12, rot: 0.15 },  // East River Piers (Pier 15)
    { x: 148, y: 80, w: 35, h: 14, rot: 0.15 },   // Pier 17 Seaport
    { x: 155, y: 0, w: 30, h: 12, rot: 0.15 }
  ];

  // Bridges spanning the East River
  const BRIDGES = [
    {
      name: "Brooklyn Bridge",
      startX: 130, startY: -50,
      endX: 380, endY: -10,
      towerX: 200, towerY: -35,
      towerHeight: 75,
      color: "#999084" // stone grey
    },
    {
      name: "Manhattan Bridge",
      startX: 140, startY: -180,
      endX: 390, endY: -140,
      towerX: 210, towerY: -165,
      towerHeight: 65,
      color: "#547c9c" // steel blue
    }
  ];

  // Landmarks and high-density skyscrapers of the Financial District
  const SIM_BUILDINGS = [
    { id: "wtc1", name: "One World Trade Center", cx: -90, cy: -110, w: 26, d: 26, h: 185, style: "wtc", baseColor: "#a3c8e8" },
    { id: "wall40", name: "40 Wall Street", cx: 40, cy: 50, w: 20, d: 20, h: 142, style: "wall40", baseColor: "#cfc3b0" },
    { id: "woolworth", name: "Woolworth Building", cx: -30, cy: -160, w: 18, d: 18, h: 125, style: "woolworth", baseColor: "#ebdcb9" },
    { id: "pine70", name: "70 Pine Street", cx: 70, cy: 0, w: 18, d: 18, h: 146, style: "pine70", baseColor: "#e6ded1" },
    { id: "gehry8", name: "8 Spruce Street (Gehry)", cx: 65, cy: -130, w: 16, d: 16, h: 135, style: "gehry", baseColor: "#eef7fa" },
    { id: "park30", name: "30 Park Place", cx: -45, cy: -130, w: 16, d: 16, h: 115, style: "setback", baseColor: "#e0d7c5" },
    { id: "exchange20", name: "20 Exchange Place", cx: 55, cy: 90, w: 18, d: 18, h: 118, style: "setback", baseColor: "#cfc5b4" },
    { id: "water55", name: "55 Water Street", cx: 105, cy: 130, w: 32, d: 24, h: 72, style: "slab", baseColor: "#574c43" },
    
    // Battery Park City residential blocks (Hudson River side)
    { id: "bpc1", name: "BPC Tower Alpha", cx: -130, cy: -50, w: 20, d: 18, h: 74, style: "glass", baseColor: "#749db5" },
    { id: "bpc2", name: "BPC Tower Beta", cx: -135, cy: 10, w: 18, d: 18, h: 82, style: "glass", baseColor: "#678fa8" },
    { id: "bpc3", name: "BPC Tower Gamma", cx: -125, cy: 70, w: 18, d: 18, h: 68, style: "glass", baseColor: "#749db5" },
    
    // Dense Financial District Canyons
    { id: "fidi1", name: "Broad St Commerce", cx: 10, cy: 110, w: 22, d: 22, h: 84, style: "block", baseColor: "#d6c9b8" },
    { id: "fidi2", name: "Pine St Plaza", cx: 35, cy: -15, w: 18, d: 18, h: 96, style: "block", baseColor: "#c2b8aa" },
    { id: "fidi3", name: "Beaver Chambers", cx: 25, cy: 75, w: 16, d: 16, h: 78, style: "block", baseColor: "#cca68f" },
    { id: "fidi4", name: "Greenwich Plaza", cx: -65, cy: -20, w: 20, d: 20, h: 102, style: "glass", baseColor: "#5b81a1" },
    { id: "fidi5", name: "Trinity Highrise", cx: -45, cy: 30, w: 18, d: 18, h: 88, style: "block", baseColor: "#cfc3b4" },
    { id: "fidi6", name: "Hanover House", cx: 45, cy: 120, w: 16, d: 16, h: 74, style: "block", baseColor: "#a67d6c" },
    { id: "fidi7", name: "Water St Slabs A", cx: 95, cy: 45, w: 26, d: 18, h: 68, style: "slab", baseColor: "#7d8b99" },
    { id: "fidi8", name: "Water St Slabs B", cx: 105, cy: 90, w: 28, d: 18, h: 78, style: "slab", baseColor: "#7d8b99" },
    { id: "fidi9", name: "Battery Tower West", cx: -75, cy: 90, w: 18, d: 18, h: 92, style: "setback", baseColor: "#ded1bd" },
    { id: "fidi10", name: "South St Block", cx: 85, cy: 155, w: 18, d: 18, h: 62, style: "block", baseColor: "#ab9987" },

    // Seaport low-rise historic brick clusters
    { id: "sea1", name: "Seaport Brick Chambers", cx: 100, cy: 110, w: 14, d: 14, h: 28, style: "brick", baseColor: "#8f4438" },
    { id: "sea2", name: "Fulton Market Block", cx: 112, cy: 80, w: 16, d: 14, h: 32, style: "brick", baseColor: "#7d362a" },
    { id: "sea3", name: "Seaport Warehouse", cx: 120, cy: 95, w: 14, d: 12, h: 26, style: "brick", baseColor: "#854134" }
  ];

  // Deterministic priority mapping for simulated hours growth (0 to 100,000)
  const SPAWN_PRIORITY = [
    "wtc1", "wall40", "woolworth", "bpc1", "fidi1", "sea1",
    "pine70", "gehry8", "bpc2", "fidi4", "fidi7", "sea2",
    "park30", "exchange20", "bpc3", "fidi2", "fidi8", "sea3",
    "water55", "fidi5", "fidi9", "fidi3", "fidi6", "fidi10"
  ];

  // Camera State
  let panX = 0;
  let panY = 75; // central focus shift
  let scale = 1.1;
  let isDragging = false;
  let isRotating = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let rotationAngle = -0.45; // slight starting angle for 3D depth feeling out-of-the-box!

  function init() {
    if (!Store.s.districtBuildings) {
      Store.s.districtBuildings = [
        { x: -50, y: 40, size: "medium", name: "Chelsea Hub", color: "#4aa8ff", broken: false, height: 45 },
        { id: "earned_node_1", cx: 20, cy: -20, w: 18, d: 18, h: 35, style: "block", baseColor: "#45d183", broken: false }
      ];
    }
    if (Store.s.districtViewMode === undefined) {
      Store.s.districtViewMode = "isometric";
    }
    if (Store.s.infiniteCoinsEnabled === undefined) {
      Store.s.infiniteCoinsEnabled = false;
    }
    if (Store.s.simulatedFocusHours === undefined) {
      Store.s.simulatedFocusHours = 0;
    }
    Store.save();
  }

  // Camera View Matrix projection (incorporates focal scale, rotation, & oblique perspective)
  function project(lx, ly, lz = 0) {
    // 1. Rotate around (0,0) center
    const cosR = Math.cos(rotationAngle);
    const sinR = Math.sin(rotationAngle);
    const rx0 = lx * cosR - ly * sinR;
    const ry0 = lx * sinR + ly * cosR;

    // 2. Isometric / Oblique perspective tilt
    const angle = Math.PI / 6; // 30 degrees isometric tilt
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Oblique transformation
    const rx = (rx0 - ry0) * cosA;
    const ry = (rx0 + ry0) * sinA;

    // Atmospheric depth perspective division (focal compression)
    const d = 650;
    const depthFactor = d / (d + ry);

    return {
      x: rx * depthFactor,
      y: (ry - lz) * depthFactor,
      depth: ry // used for Painter's Algorithm sorting!
    };
  }

  // Blending helper for natural PBR shaded facade colors
  function blendColor(hex, blendHex, ratio) {
    const hexToRgb = (h) => {
      let cleaned = h.replace("#", "");
      if (cleaned.length === 3) {
        cleaned = cleaned[0] + cleaned[0] + cleaned[1] + cleaned[1] + cleaned[2] + cleaned[2];
      }
      return {
        r: parseInt(cleaned.substring(0, 2), 16) || 0,
        g: parseInt(cleaned.substring(2, 4), 16) || 0,
        b: parseInt(cleaned.substring(4, 6), 16) || 0
      };
    };

    const c1 = hexToRgb(hex);
    const c2 = hexToRgb(blendHex);
    const r = Math.round(c1.r * (1 - ratio) + c2.r * ratio);
    const g = Math.round(c1.g * (1 - ratio) + c2.g * ratio);
    const b = Math.round(c1.b * (1 - ratio) + c2.b * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  }

  const PROCEDURAL_BUILDINGS = [];

  function generateProceduralBuildings() {
    if (PROCEDURAL_BUILDINGS.length > 0) return;

    // Linear congruential generator for deterministic procedural generation
    let seedVal = 741829;
    function lcgRandom() {
      seedVal = (seedVal * 1664525 + 1013904223) % 4294967296;
      return seedVal / 4294967296;
    }

    function isInsidePolygon(x, y, polygon) {
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x, yi = polygon[i].y;
        const xj = polygon[j].x, yj = polygon[j].y;
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    }

    function isInsideLand(x, y) {
      // Exclude Battery Park area from dense skyscrapers
      if (isInsidePolygon(x, y, BATTERY_PARK)) return false;
      return isInsidePolygon(x, y, SHORELINE);
    }

    // Try placing towers on a grid covering the shoreline bounding box
    for (let cx = -140; cx <= 140; cx += 16) {
      for (let cy = -230; cy <= 210; cy += 16) {
        // Add a slight jitter for a realistic organic layout
        const jX = (lcgRandom() - 0.5) * 8;
        const jY = (lcgRandom() - 0.5) * 8;
        const fx = Math.round(cx + jX);
        const fy = Math.round(cy + jY);

        if (isInsideLand(fx, fy)) {
          // Verify we aren't too close to hand-crafted landmarks
          let tooClose = false;
          for (let l of SIM_BUILDINGS) {
            const dx = l.cx - fx;
            const dy = l.cy - fy;
            if (dx * dx + dy * dy < 200) { // roughly 14 units distance threshold
              tooClose = true;
              break;
            }
          }
          if (tooClose) continue;

          // Deterministic styling
          const r = lcgRandom();
          let style = "block";
          if (r < 0.2) style = "glass";
          else if (r < 0.4) style = "setback";
          else if (r < 0.6) style = "slab";
          else if (r < 0.75) style = "brick";

          const w = 12 + Math.floor(lcgRandom() * 8);
          const d = 12 + Math.floor(lcgRandom() * 8);
          const h = 25 + Math.floor(lcgRandom() * 80); // variable heights

          const colors = [
            "#abc8e2", "#cfc3b0", "#ebdcb9", "#e6ded1", "#eef7fa", 
            "#e0d7c5", "#cfc5b4", "#749db5", "#678fa8", "#d6c9b8", 
            "#c2b8aa", "#cca68f", "#5b81a1", "#cfc3b4", "#a67d6c"
          ];
          const baseColor = colors[Math.floor(lcgRandom() * colors.length)];

          // Hours requirement mapped between 10 to 100,000 using power curve to spawn progressively
          const reqHours = Math.round(10 + Math.pow(lcgRandom(), 1.6) * 99990);

          PROCEDURAL_BUILDINGS.push({
            id: `proc_${PROCEDURAL_BUILDINGS.length}`,
            name: `Metropolis Tower ${PROCEDURAL_BUILDINGS.length + 1}`,
            cx: fx,
            cy: fy,
            w,
            d,
            h,
            style,
            baseColor,
            reqHours
          });
        }
      }
    }
  }

  function getActiveBuildings() {
    init();
    generateProceduralBuildings();
    const hours = Store.s.simulatedFocusHours || 0;
    if (hours === 0) {
      // Map user's earned/permanent structures to actual positions
      return (Store.s.districtBuildings || []).map((b, idx) => {
        // Place real earned buildings inside the Financial District landmass safely
        const angles = [0, 1.2, 2.5, 3.8, 5.1];
        const rad = 60 + (idx * 15);
        const cx = Math.round(Math.cos(angles[idx % angles.length]) * rad);
        const cy = Math.round(Math.sin(angles[idx % angles.length]) * rad - 30);
        return {
          id: `earned_${idx}`,
          name: b.name || "Focus Station",
          cx,
          cy,
          w: b.size === "skyscraper" ? 22 : b.size === "medium" ? 18 : 14,
          d: b.size === "skyscraper" ? 22 : b.size === "medium" ? 18 : 14,
          h: b.height || 30,
          style: b.size === "skyscraper" ? "wtc" : "block",
          baseColor: b.color || "#45d183",
          broken: !!b.broken
        };
      });
    }

    // Hand-crafted landmarks spawning prioritization
    const maxBuildings = SIM_BUILDINGS.length;
    const progressFactor = Math.pow(hours / 100000, 0.4);
    const numToSpawn = Math.min(maxBuildings, 3 + Math.floor(progressFactor * (maxBuildings - 3)));

    const activeList = [];
    const activeIds = new Set(SPAWN_PRIORITY.slice(0, numToSpawn));

    SIM_BUILDINGS.forEach(b => {
      if (activeIds.has(b.id)) {
        // Grow heights dynamically with focus hours
        const growth = Math.pow(hours / 100000, 0.3);
        const finalH = Math.round(b.h * (0.65 + growth * 0.35));
        activeList.push({
          ...b,
          h: finalH
        });
      }
    });

    // Merge in active procedural buildings
    PROCEDURAL_BUILDINGS.forEach(pb => {
      if (pb.reqHours <= hours) {
        // Grow heights slightly as hours increase beyond their spawn threshold
        const growthRatio = (hours - pb.reqHours) / (100000 - pb.reqHours || 1);
        const currentH = Math.round(pb.h * (0.7 + Math.min(1.0, growthRatio) * 0.3));
        activeList.push({
          ...pb,
          h: currentH
        });
      }
    });

    return activeList;
  }

  function addFocusBuilding(mins, title = "Focus Block") {
    init();
    let size = "small";
    let height = 30 + Math.random() * 20;
    if (mins >= 120) size = "skyscraper", height = 110 + Math.random() * 40;
    else if (mins >= 50) size = "medium", height = 60 + Math.random() * 30;

    const newB = {
      id: `earned_${Date.now()}`,
      name: title || "Server Node",
      size,
      height,
      color: ["#5e6ad2", "#4aa8ff", "#9d6bff", "#45d183", "#f5a524"][Math.floor(Math.random() * 5)],
      broken: false,
      ts: Date.now()
    };

    Store.s.districtBuildings.push(newB);
    Store.save();
    toast(`🏙️ Focus session completed! A new ${size} tower has been erected in your skyline.`, "gold", 4000);
    return newB;
  }

  function markSectorOffline() {
    init();
    if (Store.s.districtBuildings.length > 0) {
      const active = Store.s.districtBuildings.filter(b => !b.broken);
      if (active.length > 0) {
        active[active.length - 1].broken = true;
        Store.save();
        toast("🔴 Strike triggered! A sector of your permanent focus skyline went OFFLINE and rusted.", "bad", 5000);
      }
    } else {
      toast("No permanent buildings earned yet to trigger diagnostic rust strike!", "bad");
    }
  }

  function render(canvas) {
    if (!canvas) return;
    init();

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    const W = rect.width || 700;
    const H = rect.height || 450; // Dynamic, responsive height matching parent container

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.scale(dpr, dpr);

    // ======================================================
    // 1. ATMOSPHERIC DUSK SKY GRADIENT & HORIZON GLOW
    // ======================================================
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0c0d1c");   // Deep twilight indigo
    sky.addColorStop(0.4, "#191226"); // Dark purple
    sky.addColorStop(0.7, "#3b173c"); // Soft magenta
    sky.addColorStop(0.9, "#8a3a35"); // Sunset crimson
    sky.addColorStop(1, "#da7548");   // Golden horizon orange
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Horizon sun glow
    const glow = ctx.createRadialGradient(W * 0.25, H * 0.7, 5, W * 0.25, H * 0.7, 180);
    glow.addColorStop(0, "rgba(253, 171, 96, 0.45)");
    glow.addColorStop(0.3, "rgba(214, 91, 50, 0.2)");
    glow.addColorStop(1, "rgba(25, 18, 38, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    // Center the origin and apply viewport drag/zoom scale
    ctx.translate(W / 2 + panX, H / 2 + panY);
    ctx.scale(scale, scale);

    // ======================================================
    // 2. SURROUNDING WATER PLANE & SHIMMERING RIPPLES
    // ======================================================
    const waterMinX = -2000, waterMaxX = 2000;
    const waterMinY = -2000, waterMaxY = 2000;

    const waterGrad = ctx.createLinearGradient(0, waterMinY, 0, waterMaxY);
    waterGrad.addColorStop(0, "#0a0c16");
    waterGrad.addColorStop(0.5, "#10162b");
    waterGrad.addColorStop(1, "#182c40");
    ctx.fillStyle = waterGrad;

    ctx.beginPath();
    ctx.moveTo(waterMinX, waterMinY);
    ctx.lineTo(waterMaxX, waterMinY);
    ctx.lineTo(waterMaxX, waterMaxY);
    ctx.lineTo(waterMinX, waterMaxY);
    ctx.closePath();
    ctx.fill();

    // Shimmering water ripple textures (expanded limit to prevent rotation empty gaps)
    ctx.strokeStyle = "rgba(74, 168, 255, 0.08)";
    ctx.lineWidth = 1;
    const time = Date.now() * 0.0015;
    for (let rY = -800; rY < 800; rY += 32) {
      ctx.beginPath();
      for (let rX = -800; rX < 800; rX += 80) {
        const offset = Math.sin(rX * 0.01 + rY * 0.02 + time) * 8;
        const p1 = project(rX, rY + offset);
        const p2 = project(rX + 45, rY + offset);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();
    }

    // ======================================================
    // 3. SHADOW PASS (Projected Soft Shadows facing East)
    // ======================================================
    const activeBuildings = getActiveBuildings();
    ctx.fillStyle = "rgba(5, 7, 15, 0.48)"; // Shadow color

    activeBuildings.forEach(b => {
      const hw = b.w / 2;
      const hd = b.d / 2;
      const h = b.h;

      // Shadow casting math based on low west sun: offset x-eastwards
      const shadowLengthX = h * 0.72;
      const shadowLengthY = h * 0.12;

      const pBackLeft = project(b.cx - hw, b.cy - hd);
      const pFrontLeft = project(b.cx - hw, b.cy + hd);
      const pFrontRight = project(b.cx + hw, b.cy + hd);
      const pBackRight = project(b.cx + hw, b.cy - hd);

      ctx.beginPath();
      ctx.moveTo(pBackLeft.x, pBackLeft.y);
      ctx.lineTo(pFrontLeft.x, pFrontLeft.y);
      ctx.lineTo(pFrontRight.x + shadowLengthX, pFrontRight.y + shadowLengthY);
      ctx.lineTo(pBackRight.x + shadowLengthX, pBackRight.y + shadowLengthY);
      ctx.lineTo(pBackLeft.x + shadowLengthX, pBackLeft.y + shadowLengthY);
      ctx.closePath();
      ctx.fill();
    });

    // ======================================================
    // 4. WATER LIGHT REFLECTIONS FROM LIT TOWERS
    // ======================================================
    activeBuildings.forEach(b => {
      if (b.broken) return;
      const p = project(b.cx, b.cy);
      
      // Determine if building is close to the shore to draw reflection
      const reflectionLen = 70 + (b.h * 0.4);
      const color = b.baseColor || "#4aa8ff";

      const rGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + reflectionLen);
      rGrad.addColorStop(0, blendColor(color, "#10162b", 0.5));
      rGrad.addColorStop(0.3, "rgba(255, 160, 50, 0.25)");
      rGrad.addColorStop(1, "rgba(16, 22, 43, 0)");

      ctx.fillStyle = rGrad;
      ctx.beginPath();
      const waveOffset = Math.sin(p.x * 0.05 + time * 3) * 3;
      ctx.moveTo(p.x - 12 + waveOffset, p.y);
      ctx.lineTo(p.x + 12 + waveOffset, p.y);
      ctx.lineTo(p.x + 2 + waveOffset, p.y + reflectionLen);
      ctx.lineTo(p.x - 2 + waveOffset, p.y + reflectionLen);
      ctx.closePath();
      ctx.fill();
    });

    // ======================================================
    // 5. LOWER MANHATTAN PENINSULA LANDMASS (Shoreline)
    // ======================================================
    ctx.fillStyle = "#181d2b"; // dark charcoal-slate ground
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    const startP = project(SHORELINE[0].x, SHORELINE[0].y);
    ctx.moveTo(startP.x, startP.y);
    for (let i = 1; i < SHORELINE.length; i++) {
      const p = project(SHORELINE[i].x, SHORELINE[i].y);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Seawall edge cap
    ctx.strokeStyle = "rgba(40, 52, 77, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // ======================================================
    // 6. AQUATIC INFRASTRUCTURE (Piers & Water Traffic)
    // ======================================================
    ctx.fillStyle = "#11141d";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    PIERS.forEach(pier => {
      const p = project(pier.x, pier.y);
      ctx.save();
      ctx.translate(p.x, p.y);
      // Adjust pier rotation based on current global camera rotation for perfect alignment
      ctx.rotate(pier.rot);
      ctx.fillRect(-pier.w / 2, -pier.h / 2, pier.w, pier.h);
      ctx.strokeRect(-pier.w / 2, -pier.h / 2, pier.w, pier.h);
      ctx.restore();
    });

    // Moving Staten Island Ferry (Orange boat)
    const ferryTime = (Date.now() * 0.015) % 400;
    const fx = -220 + ferryTime;
    const fy = 200 - (ferryTime * 0.15);
    const fp = project(fx, fy);
    ctx.fillStyle = "#ff6a3d"; // Bright Staten Island Orange
    ctx.fillRect(fp.x - 10, fp.y - 4, 20, 8);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(fp.x - 6, fp.y - 6, 12, 3); // White top deck
    // Tiny glowing yellow windows
    ctx.fillStyle = "#ffe682";
    ctx.fillRect(fp.x - 4, fp.y - 2, 2, 2);
    ctx.fillRect(fp.x + 2, fp.y - 2, 2, 2);
    // Water wake
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.moveTo(fp.x - 12, fp.y - 2);
    ctx.lineTo(fp.x - 22, fp.y - 6);
    ctx.moveTo(fp.x - 12, fp.y + 2);
    ctx.lineTo(fp.x - 22, fp.y + 6);
    ctx.stroke();

    // ======================================================
    // 7. BATTERY PARK & URBAN GREEN SPACES
    // ======================================================
    const parkGrad = ctx.createLinearGradient(0, 100, 0, 240);
    parkGrad.addColorStop(0, "#132b1d"); // deep moss green
    parkGrad.addColorStop(1, "#1c402a"); // brighter lush green
    ctx.fillStyle = parkGrad;
    ctx.beginPath();
    const bpStart = project(BATTERY_PARK[0].x, BATTERY_PARK[0].y);
    ctx.moveTo(bpStart.x, bpStart.y);
    for (let i = 1; i < BATTERY_PARK.length; i++) {
      const p = project(BATTERY_PARK[i].x, BATTERY_PARK[i].y);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fill();

    // Winding pedestrian paths
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const path1 = project(-90, 120);
    const path2 = project(-40, 180);
    const path3 = project(20, 210);
    ctx.moveTo(path1.x, path1.y);
    ctx.quadraticCurveTo(path2.x, path2.y, path3.x, path3.y);
    ctx.stroke();

    // Mini Green Trees
    const treeCoords = [
      {x: -100, y: 140}, {x: -90, y: 160}, {x: -80, y: 130},
      {x: -60, y: 170}, {x: -40, y: 190}, {x: -20, y: 200},
      {x: 10, y: 215}, {x: 30, y: 190}, {x: 50, y: 170},
      {x: 70, y: 135}, {x: -30, y: 120}, {x: 20, y: 110}
    ];
    treeCoords.forEach((t, idx) => {
      const p = project(t.x, t.y);
      // shadow
      ctx.fillStyle = "rgba(5, 10, 8, 0.35)";
      ctx.beginPath();
      ctx.arc(p.x + 1.5, p.y + 1, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // tree crown
      ctx.fillStyle = idx % 2 === 0 ? "#245236" : "#2e6945";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // ======================================================
    // 8. CODES FOR STREET GRID, HIGHWAYS & TRAFFIC
    // ======================================================
    // West Street (West Side Highway)
    ctx.strokeStyle = "rgba(43, 49, 73, 0.55)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    const wS1 = project(-140, -250);
    const wS2 = project(-135, 20);
    const wS3 = project(-115, 130);
    ctx.moveTo(wS1.x, wS1.y);
    ctx.lineTo(wS2.x, wS2.y);
    ctx.lineTo(wS3.x, wS3.y);
    ctx.stroke();

    // FDR Drive (East side Highway)
    ctx.strokeStyle = "rgba(43, 49, 73, 0.55)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    const fdr1 = project(142, -250);
    const fdr2 = project(138, 0);
    const fdr3 = project(110, 130);
    ctx.moveTo(fdr1.x, fdr1.y);
    ctx.lineTo(fdr2.x, fdr2.y);
    ctx.lineTo(fdr3.x, fdr3.y);
    ctx.stroke();

    // Traffic Flow Simulation (moving yellow/red headlights)
    const trafficSeed = (Date.now() * 0.02) % 300;
    ctx.fillStyle = "#ffe9a3"; // Headlights (yellow)
    ctx.strokeStyle = "#ff4d4d"; // Taillights (red)
    ctx.lineWidth = 2;

    for (let i = 0; i < 4; i++) {
      // West street traffic (moving south-bound)
      const tY = -230 + (trafficSeed + i * 80) % 350;
      if (tY < 120) {
        const tp = project(-137, tY);
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // FDR traffic (moving north-bound)
      const fY = 110 - (trafficSeed + i * 90) % 350;
      if (fY > -240) {
        const fp = project(140, fY);
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, 1.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Broadway Central Spine
    ctx.strokeStyle = "rgba(50, 56, 82, 0.3)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const bw1 = project(-15, -250);
    const bw2 = project(0, 110);
    ctx.moveTo(bw1.x, bw1.y);
    ctx.lineTo(bw2.x, bw2.y);
    ctx.stroke();

    // ======================================================
    // 9. RE-CLUSTERED 9/11 MEMORIAL REFLECTING POOLS
    // ======================================================
    const pools = [
      { cx: -82, cy: -75 },
      { cx: -82, cy: -45 }
    ];
    pools.forEach(pool => {
      const p = project(pool.cx, pool.cy);
      ctx.fillStyle = "#0a0c12"; // Deep black void
      ctx.fillRect(p.x - 9, p.y - 5, 18, 10);
      ctx.strokeStyle = "rgba(69, 209, 131, 0.7)"; // Glowing neon edge cascade
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x - 9, p.y - 5, 18, 10);
    });

    // ======================================================
    // 10. BACKGROUND SUSPENSION BRIDGES
    // ======================================================
    ctx.save();
    ctx.globalAlpha = 0.85;
    BRIDGES.forEach(br => {
      // Draw road deck
      const pStart = project(br.startX, br.startY);
      const pEnd = project(br.endX, br.endY);
      
      ctx.strokeStyle = "rgba(43, 49, 73, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);
      ctx.lineTo(pEnd.x, pEnd.y);
      ctx.stroke();

      // Draw Cable Tower
      const pTowerBase = project(br.towerX, br.towerY);
      const pTowerTop = project(br.towerX, br.towerY, br.towerHeight);

      ctx.strokeStyle = br.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pTowerBase.x, pTowerBase.y);
      ctx.lineTo(pTowerTop.x, pTowerTop.y);
      ctx.stroke();

      // Towers pointed gothic arches (if Brooklyn bridge)
      if (br.name === "Brooklyn Bridge") {
        ctx.fillStyle = "#201a15";
        ctx.beginPath();
        ctx.moveTo(pTowerBase.x - 2, pTowerBase.y - 12);
        ctx.lineTo(pTowerBase.x, pTowerBase.y - 25);
        ctx.lineTo(pTowerBase.x + 2, pTowerBase.y - 12);
        ctx.closePath();
        ctx.fill();
      }

      // Suspension Cables
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      // Left sweep
      ctx.moveTo(pTowerTop.x, pTowerTop.y);
      ctx.quadraticCurveTo((pStart.x + pTowerBase.x) / 2, (pStart.y + pTowerBase.y) / 2 + 10, pStart.x, pStart.y);
      // Right sweep
      ctx.moveTo(pTowerTop.x, pTowerTop.y);
      ctx.quadraticCurveTo((pEnd.x + pTowerBase.x) / 2, (pEnd.y + pTowerBase.y) / 2 + 12, pEnd.x, pEnd.y);
      ctx.stroke();

      // Tiny golden wire lights along bridge deck
      ctx.fillStyle = "#ffb050";
      const steps = 15;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const lx = br.startX * (1 - t) + br.endX * t;
        const ly = br.startY * (1 - t) + br.endY * t;
        const lp = project(lx, ly);
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();

    // ======================================================
    // 11. DETAILED 3D BUILDINGS LAYER (Painters Algorithm sorting based on projected depth)
    // ======================================================
    const sorted = [...activeBuildings].map(b => {
      // Calculate projected depth to support rotation perfectly
      const proj = project(b.cx, b.cy, 0);
      return { ...b, projDepth: proj.depth };
    }).sort((a, b) => {
      return a.projDepth - b.projDepth;
    });

    sorted.forEach(b => {
      drawHighFidelity3DBuilding(ctx, b);
    });

    // ======================================================
    // 12. FOREGROUND DISTANCE HAZE & OBLIQUE LENS DEPTH
    // ======================================================
    const mist = ctx.createLinearGradient(0, 0, 0, H);
    mist.addColorStop(0, "rgba(27, 20, 41, 0.12)");
    mist.addColorStop(0.85, "rgba(24, 44, 64, 0)");
    mist.addColorStop(1, "rgba(24, 44, 64, 0.15)");
    ctx.fillStyle = mist;
    ctx.fillRect(-W, -H, W * 2, H * 2);

    ctx.restore();
  }

  // Draw specific architectural crowns, window clusters, and facade systems
  function drawHighFidelity3DBuilding(ctx, b) {
    const hw = b.w / 2;
    const hd = b.d / 2;
    const h = b.h;

    // Shading palette
    const baseColor = b.baseColor || "#abc8e2";
    
    // Low West Sun creates sharp warm sunset face (Left) vs deep cobalt shadow (Right)
    let leftFaceColor = blendColor(baseColor, "#ffa85a", 0.32);  // Amber sunset wash
    let rightFaceColor = blendColor(baseColor, "#0c112b", 0.58); // Indigo shadow
    let topFaceColor = blendColor(baseColor, "#79469e", 0.22);   // Ambient purple sky dome

    if (b.broken) {
      // Rusted diagnostic sector offline style
      leftFaceColor = "#4d2a25";
      rightFaceColor = "#261512";
      topFaceColor = "#3d1b17";
    }

    // Coordinates of building floor footprint
    const pFront = project(b.cx, b.cy + hd);
    const pLeft = project(b.cx - hw, b.cy);
    const pRight = project(b.cx + hw, b.cy);
    const pBack = project(b.cx, b.cy - hd);

    // Coordinate extrusions based on height tiers / setbacks
    const projectExtruded = (x, y, heightVal) => project(x, y, heightVal);

    // Draw solid walls
    const drawFacet = (pt1, pt2, pt2_top, pt1_top, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(pt1.x, pt1.y);
      ctx.lineTo(pt2.x, pt2.y);
      ctx.lineTo(pt2_top.x, pt2_top.y);
      ctx.lineTo(pt1_top.x, pt1_top.y);
      ctx.closePath();
      ctx.fill();
      
      // Fine-line facade dividers
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    };

    // ----------------------------------------------------
    // STYLE A: ONE WORLD TRADE CENTER (Tapering Octagonal Prism)
    // ----------------------------------------------------
    if (b.style === "wtc") {
      // 1 WTC is a masterpiece of tapering triangular facets.
      // Base square transitions to central octagon and terminates on small top square rotated 45 degrees
      const topRotSize = hw * 0.45;
      const t0 = projectExtruded(b.cx, b.cy + topRotSize, h);
      const t1 = projectExtruded(b.cx + topRotSize, b.cy, h);
      const t2 = projectExtruded(b.cx, b.cy - topRotSize, h);
      const t3 = projectExtruded(b.cx - topRotSize, b.cy, h);

      // We draw the 4 primary visible crystalline facets
      // Left-front facet
      ctx.fillStyle = leftFaceColor;
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y);
      ctx.lineTo(pFront.x, pFront.y);
      ctx.lineTo(t0.x, t0.y);
      ctx.lineTo(t3.x, t3.y);
      ctx.closePath();
      ctx.fill();

      // Highlight stripe
      ctx.fillStyle = blendColor(baseColor, "#ffffff", 0.15);
      ctx.beginPath();
      ctx.moveTo(pFront.x, pFront.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.lineTo(t0.x, t0.y);
      ctx.closePath();
      ctx.fill();

      // Right-front facet (Shadowed side)
      ctx.fillStyle = rightFaceColor;
      ctx.beginPath();
      ctx.moveTo(pFront.x, pFront.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.closePath();
      ctx.fill();

      // Top roof plate
      ctx.fillStyle = topFaceColor;
      ctx.beginPath();
      ctx.moveTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.lineTo(t3.x, t3.y);
      ctx.closePath();
      ctx.fill();

      // Giant detailed metallic spire mast
      if (!b.broken) {
        const mastBase = projectExtruded(b.cx, b.cy, h);
        const mastTop = projectExtruded(b.cx, b.cy, h + 42);
        ctx.strokeStyle = "#b3c1cc";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(mastBase.x, mastBase.y);
        ctx.lineTo(mastTop.x, mastTop.y);
        ctx.stroke();

        // Helipad circle on roof
        ctx.strokeStyle = "rgba(69, 209, 131, 0.4)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(mastBase.x, mastBase.y, 4, 0, Math.PI * 2);
        ctx.stroke();

        // Spire blinking red aviation safety beacon (slow fade)
        const blink = Math.sin(Date.now() * 0.005) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 77, 77, ${blink})`;
        ctx.beginPath();
        ctx.arc(mastTop.x, mastTop.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ----------------------------------------------------
    // STYLE B: 40 WALL STREET (Pyramid Crown Skyscraper)
    // ----------------------------------------------------
    else if (b.style === "wall40") {
      const setbackH = h * 0.6;
      const sfFront = projectExtruded(b.cx, b.cy + hd, setbackH);
      const sfLeft = projectExtruded(b.cx - hw, b.cy, setbackH);
      const sfRight = projectExtruded(b.cx + hw, b.cy, setbackH);

      // Draw Lower Block
      drawFacet(pLeft, pFront, sfFront, sfLeft, leftFaceColor);
      drawFacet(pFront, pRight, sfRight, sfFront, rightFaceColor);

      // Draw Upper tier
      const upW = hw * 0.7;
      const upD = hd * 0.7;
      const roofH = h * 0.85;

      const utFront_b = projectExtruded(b.cx, b.cy + upD, setbackH);
      const utLeft_b = projectExtruded(b.cx - upW, b.cy, setbackH);
      const utRight_b = projectExtruded(b.cx + upW, b.cy, setbackH);

      const utFront_t = projectExtruded(b.cx, b.cy + upD, roofH);
      const utLeft_t = projectExtruded(b.cx - upW, b.cy, roofH);
      const utRight_t = projectExtruded(b.cx + upW, b.cy, roofH);

      drawFacet(utLeft_b, utFront_b, utFront_t, utLeft_t, leftFaceColor);
      drawFacet(utFront_b, utRight_b, utRight_t, utFront_t, rightFaceColor);

      // Green pyramid copper roof (40 Wall Street iconic feature)
      const roofTip = projectExtruded(b.cx, b.cy, h);
      const copperLeft = b.broken ? "#5e423d" : "#439478"; // oxidized green
      const copperRight = b.broken ? "#3d2a27" : "#2f6e58";

      ctx.fillStyle = copperLeft;
      ctx.beginPath();
      ctx.moveTo(utLeft_t.x, utLeft_t.y);
      ctx.lineTo(utFront_t.x, utFront_t.y);
      ctx.lineTo(roofTip.x, roofTip.y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = copperRight;
      ctx.beginPath();
      ctx.moveTo(utFront_t.x, utFront_t.y);
      ctx.lineTo(utRight_t.x, utRight_t.y);
      ctx.lineTo(roofTip.x, roofTip.y);
      ctx.closePath();
      ctx.fill();

      // Slender gold spire needle
      if (!b.broken) {
        const needleTop = projectExtruded(b.cx, b.cy, h + 18);
        ctx.strokeStyle = "#ffd700"; // gold leaf
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(roofTip.x, roofTip.y);
        ctx.lineTo(needleTop.x, needleTop.y);
        ctx.stroke();
      }

      drawRandomWindows(ctx, pLeft, pFront, sfFront, sfLeft, b.id, b.broken);
      drawRandomWindows(ctx, pFront, pRight, sfRight, sfFront, b.id + "_r", b.broken);
    }

    // ----------------------------------------------------
    // STYLE C: WOOLWORTH BUILDING (Gothic Gothic Setbacks)
    // ----------------------------------------------------
    else if (b.style === "woolworth") {
      // 3 Tiers of classical setbacks topped with gothic copper spire
      const t1 = h * 0.4;
      const t2 = h * 0.75;

      const drawTier = (wF, dF, hStart, hEnd) => {
        const tw = hw * wF;
        const td = hd * dF;
        const bF = projectExtruded(b.cx, b.cy + td, hStart);
        const bL = projectExtruded(b.cx - tw, b.cy, hStart);
        const bR = projectExtruded(b.cx + tw, b.cy, hStart);

        const tF = projectExtruded(b.cx, b.cy + td, hEnd);
        const tL = projectExtruded(b.cx - tw, b.cy, hEnd);
        const tR = projectExtruded(b.cx + tw, b.cy, hEnd);

        drawFacet(bL, bF, tF, tL, leftFaceColor);
        drawFacet(bF, bR, tR, tF, rightFaceColor);

        // Ornate cornices (little stone shelves wrapping around)
        ctx.strokeStyle = "#ffffff";
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tL.x, tL.y);
        ctx.lineTo(tF.x, tF.y);
        ctx.lineTo(tR.x, tR.y);
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        drawRandomWindows(ctx, bL, bF, tF, tL, b.id + "_" + hStart, b.broken);
        drawRandomWindows(ctx, bF, bR, tR, tF, b.id + "_r_" + hStart, b.broken);
      };

      drawTier(1.0, 1.0, 0, t1);
      drawTier(0.75, 0.75, t1, t2);
      drawTier(0.55, 0.55, t2, h * 0.9);

      // Gothic copper crown
      const crownBaseY = h * 0.9;
      const cw = hw * 0.55;
      const cd = hd * 0.55;
      const crFront = projectExtruded(b.cx, b.cy + cd, crownBaseY);
      const crLeft = projectExtruded(b.cx - cw, b.cy, crownBaseY);
      const crRight = projectExtruded(b.cx + cw, b.cy, crownBaseY);
      const crTip = projectExtruded(b.cx, b.cy, h);

      ctx.fillStyle = b.broken ? "#523733" : "#3b8066";
      ctx.beginPath();
      ctx.moveTo(crLeft.x, crLeft.y);
      ctx.lineTo(crFront.x, crFront.y);
      ctx.lineTo(crTip.x, crTip.y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = b.broken ? "#3d2926" : "#2a5c4a";
      ctx.beginPath();
      ctx.moveTo(crFront.x, crFront.y);
      ctx.lineTo(crRight.x, crRight.y);
      ctx.lineTo(crTip.x, crTip.y);
      ctx.closePath();
      ctx.fill();
    }

    // ----------------------------------------------------
    // STYLE D: 8 SPRUCE STREET / GEHRY (Metallic Wave Facade)
    // ----------------------------------------------------
    else if (b.style === "gehry") {
      const pFront_t = projectExtruded(b.cx, b.cy + hd, h);
      const pLeft_t = projectExtruded(b.cx - hw, b.cy, h);
      const pRight_t = projectExtruded(b.cx + hw, b.cy, h);
      const pBack_t = projectExtruded(b.cx, b.cy - hd, h);

      drawFacet(pLeft, pFront, pFront_t, pLeft_t, leftFaceColor);
      drawFacet(pFront, pRight, pRight_t, pFront_t, rightFaceColor);

      // Top Roof plate
      ctx.fillStyle = topFaceColor;
      ctx.beginPath();
      ctx.moveTo(pLeft_t.x, pLeft_t.y);
      ctx.lineTo(pFront_t.x, pFront_t.y);
      ctx.lineTo(pRight_t.x, pRight_t.y);
      ctx.lineTo(pBack_t.x, pBack_t.y);
      ctx.closePath();
      ctx.fill();

      // Custom horizontal waves in Gehry style facade (wavy steel ripples)
      if (!b.broken) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        const steps = Math.floor(h / 6);
        for (let i = 1; i < steps; i++) {
          const ratio = i / steps;
          const rH = h * ratio;
          const lP = projectExtruded(b.cx - hw, b.cy, rH);
          const fP = projectExtruded(b.cx, b.cy + hd, rH);
          const rP = projectExtruded(b.cx + hw, b.cy, rH);

          // left facade wave
          ctx.moveTo(lP.x, lP.y);
          ctx.quadraticCurveTo((lP.x + fP.x) / 2 + Math.sin(ratio * 20) * 1.5, (lP.y + fP.y) / 2, fP.x, fP.y);
          // right facade wave
          ctx.lineTo(rP.x, rP.y);
        }
        ctx.stroke();
      }

      drawRandomWindows(ctx, pLeft, pFront, pFront_t, pLeft_t, b.id, b.broken);
      drawRandomWindows(ctx, pFront, pRight, pRight_t, pFront_t, b.id + "_r", b.broken);
    }

    // ----------------------------------------------------
    // STYLE E: SETBACK TOWERS / 70 PINE (Classical skyscrapers)
    // ----------------------------------------------------
    else if (b.style === "setback" || b.style === "pine70") {
      const setbackCount = b.style === "pine70" ? 4 : 3;
      let lastH = 0;
      
      for (let s = 1; s <= setbackCount; s++) {
        const factor = 1.0 - (s - 1) * 0.18;
        const curH = s === setbackCount ? h : lastH + (h - lastH) * 0.35;
        
        const sw = hw * factor;
        const sd = hd * factor;

        const sb_f = projectExtruded(b.cx, b.cy + sd, lastH);
        const sb_l = projectExtruded(b.cx - sw, b.cy, lastH);
        const sb_r = projectExtruded(b.cx + sw, b.cy, lastH);

        const st_f = projectExtruded(b.cx, b.cy + sd, curH);
        const st_l = projectExtruded(b.cx - sw, b.cy, curH);
        const st_r = projectExtruded(b.cx + sw, b.cy, curH);

        drawFacet(sb_l, sb_f, st_f, st_l, leftFaceColor);
        drawFacet(sb_f, sb_r, st_r, st_f, rightFaceColor);

        // Ornate window outlines
        drawRandomWindows(ctx, sb_l, sb_f, st_f, st_l, b.id + "_" + s, b.broken);
        drawRandomWindows(ctx, sb_f, sb_r, st_r, st_f, b.id + "_r_" + s, b.broken);

        lastH = curH;
      }

      // Spires on 70 Pine
      if (b.style === "pine70" && !b.broken) {
        const roofTip = projectExtruded(b.cx, b.cy, h);
        const spireTip = projectExtruded(b.cx, b.cy, h + 24);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(roofTip.x, roofTip.y);
        ctx.lineTo(spireTip.x, spireTip.y);
        ctx.stroke();

        const blink = Math.sin(Date.now() * 0.007) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 77, 77, ${blink})`;
        ctx.beginPath();
        ctx.arc(spireTip.x, spireTip.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ----------------------------------------------------
    // STYLE F: GLASS CURTAIN WALL BLOCKS (Battery Park City)
    // ----------------------------------------------------
    else if (b.style === "glass" || b.style === "slab") {
      const pFront_t = projectExtruded(b.cx, b.cy + hd, h);
      const pLeft_t = projectExtruded(b.cx - hw, b.cy, h);
      const pRight_t = projectExtruded(b.cx + hw, b.cy, h);
      const pBack_t = projectExtruded(b.cx, b.cy - hd, h);

      drawFacet(pLeft, pFront, pFront_t, pLeft_t, leftFaceColor);
      drawFacet(pFront, pRight, pRight_t, pFront_t, rightFaceColor);

      // Top Roof plate
      ctx.fillStyle = topFaceColor;
      ctx.beginPath();
      ctx.moveTo(pLeft_t.x, pLeft_t.y);
      ctx.lineTo(pFront_t.x, pFront_t.y);
      ctx.lineTo(pRight_t.x, pRight_t.y);
      ctx.lineTo(pBack_t.x, pBack_t.y);
      ctx.closePath();
      ctx.fill();

      // Glass vertical grid columns
      if (!b.broken) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 1.5;
        const steps = b.style === "slab" ? 8 : 4;
        for (let i = 1; i < steps; i++) {
          const ratio = i / steps;
          const botL = projectExtruded(b.cx - hw + b.w * ratio, b.cy, 0);
          const topL = projectExtruded(b.cx - hw + b.w * ratio, b.cy, h);
          ctx.beginPath();
          ctx.moveTo(botL.x, botL.y);
          ctx.lineTo(topL.x, topL.y);
          ctx.stroke();
        }
      }

      drawRandomWindows(ctx, pLeft, pFront, pFront_t, pLeft_t, b.id, b.broken);
      drawRandomWindows(ctx, pFront, pRight, pRight_t, pFront_t, b.id + "_r", b.broken);
    }

    // ----------------------------------------------------
    // STYLE G: HISTORIC BRICK STRUCTURES (Low-Rise Seaport)
    // ----------------------------------------------------
    else {
      // Standard brick block with horizontal cornices & traditional roofs
      const pFront_t = projectExtruded(b.cx, b.cy + hd, h);
      const pLeft_t = projectExtruded(b.cx - hw, b.cy, h);
      const pRight_t = projectExtruded(b.cx + hw, b.cy, h);
      const pBack_t = projectExtruded(b.cx, b.cy - hd, h);

      drawFacet(pLeft, pFront, pFront_t, pLeft_t, leftFaceColor);
      drawFacet(pFront, pRight, pRight_t, pFront_t, rightFaceColor);

      // Draw horizontal masonry banding
      ctx.strokeStyle = "rgba(5, 5, 10, 0.18)";
      ctx.lineWidth = 2;
      const bands = Math.floor(h / 12);
      for (let i = 1; i <= bands; i++) {
        const bandH = (h / bands) * i;
        const lP = projectExtruded(b.cx - hw, b.cy, bandH);
        const fP = projectExtruded(b.cx, b.cy + hd, bandH);
        const rP = projectExtruded(b.cx + hw, b.cy, bandH);
        ctx.beginPath();
        ctx.moveTo(lP.x, lP.y);
        ctx.lineTo(fP.x, fP.y);
        ctx.lineTo(rP.x, rP.y);
        ctx.stroke();
      }

      // Rooftop wood water tower (NYC Iconic pre-war asset)
      if (b.style === "brick" && !b.broken) {
        const wtBase = projectExtruded(b.cx, b.cy, h);
        ctx.fillStyle = "#5c412f"; // wood barrel brown
        ctx.fillRect(wtBase.x - 3, wtBase.y - 8, 6, 8);
        ctx.strokeStyle = "#382316";
        ctx.strokeRect(wtBase.x - 3, wtBase.y - 8, 6, 8);
        
        // conical roof
        ctx.fillStyle = "#3d5743"; // oxidized metal green cap
        ctx.beginPath();
        ctx.moveTo(wtBase.x - 4.5, wtBase.y - 8);
        ctx.lineTo(wtBase.x, wtBase.y - 12);
        ctx.lineTo(wtBase.x + 4.5, wtBase.y - 8);
        ctx.closePath();
        ctx.fill();
      }

      drawRandomWindows(ctx, pLeft, pFront, pFront_t, pLeft_t, b.id, b.broken);
      drawRandomWindows(ctx, pFront, pRight, pRight_t, pFront_t, b.id + "_r", b.broken);
    }
  }

  // Generate randomized natural patterns of warm golden or cool office windows
  function drawRandomWindows(ctx, botL, botR, topR, topL, seed, broken) {
    if (broken) {
      // Offline sector has only 3% chance of flashing short-circuit windows
      if (Math.random() > 0.96) {
        ctx.fillStyle = "rgba(255, 230, 100, 0.85)";
        ctx.beginPath();
        ctx.arc((botL.x + topR.x) / 2, (botL.y + topR.y) / 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    // Deterministic random generator based on coordinates seed
    const pseudoRand = (s) => {
      let mask = 0;
      for (let i = 0; i < s.length; i++) {
        mask = (mask << 5) - mask + s.charCodeAt(i);
        mask |= 0;
      }
      const x = Math.sin(mask) * 10000;
      return x - Math.floor(x);
    };

    const rows = 6;
    const cols = 4;
    ctx.save();

    for (let r = 1; r < rows; r++) {
      const rRatio = r / rows;
      for (let c = 1; c < cols; c++) {
        const cRatio = c / cols;

        // Generate occupancy state
        const randVal = pseudoRand(seed + "_" + r + "_" + c);
        if (randVal > 0.42) continue; // 42% lit windows for realistic look

        // Calculate exact point on extruded 3D plane
        const ptBottom = {
          x: botL.x * (1 - cRatio) + botR.x * cRatio,
          y: botL.y * (1 - cRatio) + botR.y * cRatio
        };
        const ptTop = {
          x: topL.x * (1 - cRatio) + topR.x * cRatio,
          y: topL.y * (1 - cRatio) + topR.y * cRatio
        };

        const winPt = {
          x: ptBottom.x * (1 - rRatio) + ptTop.x * rRatio,
          y: ptBottom.y * (1 - rRatio) + ptTop.y * rRatio
        };

        // Randomized color temperature
        const colVal = pseudoRand(seed + "_col_" + r + "_" + c);
        if (colVal < 0.65) {
          ctx.fillStyle = "rgba(255, 232, 133, 0.95)"; // Warm soft yellow
        } else if (colVal < 0.9) {
          ctx.fillStyle = "rgba(202, 232, 255, 0.92)"; // Cool office white
        } else {
          ctx.fillStyle = "rgba(255, 185, 148, 0.88)"; // Soft amber pink
        }

        ctx.beginPath();
        ctx.arc(winPt.x, winPt.y, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function bindEvents(canvas, renderCallback) {
    canvas.addEventListener("mousedown", e => {
      if (e.shiftKey || e.button === 2) {
        isRotating = true;
        dragStartX = e.clientX;
        canvas.style.cursor = "sync";
      } else {
        isDragging = true;
        dragStartX = e.clientX - panX;
        dragStartY = e.clientY - panY;
        canvas.style.cursor = "grabbing";
      }
      e.preventDefault();
    });

    window.addEventListener("mousemove", e => {
      if (isRotating) {
        const dx = e.clientX - dragStartX;
        rotationAngle += dx * 0.007; // scale rotation sensitivity
        dragStartX = e.clientX;
        renderCallback();
      } else if (isDragging) {
        panX = e.clientX - dragStartX;
        panY = e.clientY - dragStartY;
        renderCallback();
      }
    });

    window.addEventListener("mouseup", () => {
      isDragging = false;
      isRotating = false;
      canvas.style.cursor = "grab";
    });

    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      scale = Math.min(3.5, Math.max(0.35, scale * (e.deltaY > 0 ? 0.92 : 1.08)));
      renderCallback();
    });

    // Prevent context menu on right click to make rotation dragging perfectly smooth
    canvas.addEventListener("contextmenu", e => e.preventDefault());

    // Window resize handler to maintain sharp crisp pixel ratios during transitions
    window.addEventListener("resize", () => {
      if (canvas && $("#view-district")?.classList.contains("active")) {
        renderCallback();
      }
    });
  }

  function renderView() {
    const v = $("#view-district");
    if (!v) return;

    init();

    const mode = Store.s.districtViewMode || "isometric";
    const hours = Store.s.simulatedFocusHours || 0;
    const isInfinite = !!Store.s.infiniteCoinsEnabled;

    const list = getActiveBuildings();
    const blocksOccupied = list.length;
    const powerOutput = (blocksOccupied * 32.8).toFixed(1);
    const tallestHeight = list.length > 0 ? Math.max(...list.map(b => b.h)) : 0;
    const spireMeters = Math.round(tallestHeight * 2.8);

    let classification = "Rural Server Outpost";
    if (hours >= 100000) classification = "🌌 Legendary Cyberpunk Metropolis";
    else if (hours >= 50000) classification = "🏙️ High-Density Megacity Core";
    else if (hours >= 10000) classification = "🌆 Flourishing Tech Skyline";
    else if (hours >= 2000) classification = "🏢 Modern Downtown Hub";
    else if (hours >= 1) classification = "🔌 Cozy Node Substation";
    else if (blocksOccupied > 5) classification = "🏢 Active Manhattan Blueprint";

    // Detect if we are already in fullscreen to preserve HUD button state
    const isFSActive = v.classList.contains("fullscreen-active");

    v.innerHTML = `
      <div class="card" style="margin-bottom: 20px">
        <h2>🏙️ NYC Digital Focus District</h2>
        <p class="muted">Your oblique cyberpunk sanctuary. Focus blocks build real skyscrapers, failure rusting them. Adjust simulated hours to see your skyline grow into a 100,000-hour ultra-metropolis! <strong>Drag to pan, use scroll to zoom. Drag with right-click or hold Shift to rotate!</strong></p>
      </div>

      <div class="grid-layout" style="display: grid; grid-template-columns: 1fr; gap: 20px; align-items: start;" class="md:grid-cols-12">
        
        <!-- Left: Interactive Canvas -->
        <div class="card md:col-span-8 canvas-card" style="padding: 16px; margin: 0; display:flex; flex-direction:column; gap:12px;">
          <div class="district-header" style="display:flex; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; flex-direction:column;">
              <span class="tag" style="background:var(--glow); color:var(--accent); width:fit-content; font-size:0.65rem; font-weight:700;">LIVE SYSTEM MONITOR</span>
              <h3 style="margin: 4px 0 0 0; font-size: 1.15rem; color: var(--text);">${classification}</h3>
            </div>
            <span class="spacer"></span>
            <div class="district-controls" style="display:flex; gap:6px; align-items: center; flex-wrap: wrap;">
              <button class="btn sm ${mode === "isometric" ? "primary" : ""}" id="btn-dist-3d" title="Oblique 3D Perspective">3D Skyline</button>
              <button class="btn sm ${mode === "flat" ? "primary" : ""}" id="btn-dist-2d" title="Orthographic Flat View">2D Blueprint</button>
              
              <!-- Map Rotation Buttons -->
              <button class="btn sm" id="btn-dist-rot-left" title="Rotate Camera Left">🔄 Left</button>
              <button class="btn sm" id="btn-dist-rot-right" title="Rotate Camera Right">🔄 Right</button>

              <button class="btn sm ghost" id="btn-dist-reset" title="Recenter View">🎯 Recenter</button>
              <button class="btn sm ${isFSActive ? "primary" : ""}" id="btn-dist-fullscreen-toggle" title="Toggle Fullscreen Immersive Mode">${isFSActive ? "❌ Exit Full Screen" : "📺 Full Screen"}</button>
            </div>
          </div>

          <div class="canvas-container" style="background:#07090e; border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; position: relative; height: 500px;">
            <canvas id="district-canvas" style="cursor: grab; width: 100%; height: 100%; display: block;"></canvas>
            
            <div style="position: absolute; bottom: 12px; left: 12px; background: rgba(12,14,21,0.85); border: 1px solid var(--line); padding: 8px 12px; border-radius: var(--radius-sm); font-size:0.7rem; pointer-events:none; display:flex; flex-direction:column; gap:4px; font-family:var(--font-mono);">
              <span style="color:var(--text); font-weight:600;">⌨️ Navigation:</span>
              <span class="muted">🖱️ Drag to pan camera</span>
              <span class="muted">🔄 Right-Click Drag or Shift+Drag to Rotate</span>
              <span class="muted">🎛️ Scroll wheel to zoom</span>
            </div>
          </div>
        </div>

        <!-- Right: Control Tower Panel -->
        <div class="md:col-span-4 controls-column" style="display:flex; flex-direction:column; gap:20px;">
          
          <!-- Slider & Cheat Config Card -->
          <div class="card" style="padding: 18px; margin: 0;">
            <div class="zone-label" style="margin-bottom:12px;">🎛️ District Control Tower</div>
            
            <!-- Focus Hours Slider -->
            <div style="margin-bottom: 20px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span style="font-size:0.8rem; font-weight:600; color:var(--text-light);">Simulated Focus Hours</span>
                <span id="lbl-slider-hours" style="font-size:0.82rem; font-weight:700; color:var(--accent); font-family:var(--font-mono);">${hours.toLocaleString()} hrs</span>
              </div>
              <input type="range" id="district-hours-slider" min="0" max="100000" step="100" value="${hours}" style="width:100%; accent-color: var(--accent); cursor: pointer; background: var(--line); height: 6px; border-radius: 3px; outline: none; transition: background 450ms ease-in-out;">
              <div style="display:flex; justify-content:space-between; font-size:0.65rem; color:var(--muted); margin-top:4px; font-family:var(--font-mono);">
                <span>0h (Real)</span>
                <span>10k</span>
                <span>50k</span>
                <span>100k (Max)</span>
              </div>
            </div>

            <!-- Divider -->
            <div style="height:1px; background:var(--line); margin:16px 0;"></div>

            <!-- Permission / Cheats Mode -->
            <div>
              <span style="font-size:0.72rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--muted); font-weight:700; display:block; margin-bottom:8px;">🔓 Permissions & Hacks</span>
              <label class="field" style="display:flex; align-items:center; gap:10px; cursor:pointer; user-select:none; background:rgba(255,255,255,0.02); border: 1px solid var(--line); padding: 8px 12px; border-radius: var(--radius-sm); margin-bottom:0;">
                <input type="checkbox" id="chk-infinite-coins" ${isInfinite ? "checked" : ""} style="width:16px; height:16px; accent-color: var(--good); cursor:pointer;">
                <div style="display:flex; flex-direction:column; line-height:1.2;">
                  <span style="font-size:0.82rem; font-weight:600; color:var(--text);">Perm: Infinite Coins</span>
                  <span style="font-size:0.68rem; color:var(--muted);">Buy everything instantly in shop</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Live City Stats Card -->
          <div class="card" style="padding: 18px; margin: 0; background: rgba(255,255,255,0.01);">
            <div class="zone-label" style="margin-bottom:12px;">📊 Skyline Telemetry</div>
            
            <div style="display:flex; flex-direction:column; gap:10px; font-size:0.8rem;">
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.02); padding-bottom:6px;">
                <span class="muted">Active Skylines:</span>
                <span style="font-weight:600; color:var(--text);">${blocksOccupied} structures</span>
              </div>
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.02); padding-bottom:6px;">
                <span class="muted">Neon Grid Power:</span>
                <span style="font-weight:600; color:var(--good); font-family:var(--font-mono);">${powerOutput} GW</span>
              </div>
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.02); padding-bottom:6px;">
                <span class="muted">Tallest Apex Peak:</span>
                <span style="font-weight:600; color:var(--accent); font-family:var(--font-mono);">${spireMeters} Meters (${spireMeters > 0 ? "Beacon Active" : "No Spire"})</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span class="muted">Grid Health:</span>
                <span style="font-weight:700; color:#4aa8ff;">100% ONLINE</span>
              </div>
            </div>
          </div>

          <!-- Quick Actions Panel -->
          <div class="card" style="padding: 18px; margin: 0;">
            <div class="zone-label" style="margin-bottom:12px;">⚡ Diagnostic Drills</div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              <button class="btn sm" id="btn-add-custom-node" style="justify-content:center; text-align:center;">🏙️ Erect 2h Focus Skyscraper</button>
              <button class="btn sm" id="btn-rust-node" style="justify-content:center; text-align:center; background: rgba(163,69,58,0.1); border-color: rgba(163,69,58,0.3); color: #ff6b6b;">💥 Trigger Rust Offline Strike</button>
            </div>
            <p style="font-size:0.68rem; color:var(--muted); margin-top:8px; line-height:1.3; text-align:center;">Note: Dropping custom nodes or triggers will automatically reset the simulation slider to 0 to show your real, permanent focus district canvas.</p>
          </div>

        </div>
      </div>
    `;

    // Now bind all UI handlers
    const canvas = v.querySelector("#district-canvas");
    if (canvas) {
      bindEvents(canvas, () => {
        render(canvas);
      });
      setTimeout(() => render(canvas), 60);
    }

    // Toggle 3D / 2D
    const btn3d = v.querySelector("#btn-dist-3d");
    const btn2d = v.querySelector("#btn-dist-2d");
    const btnReset = v.querySelector("#btn-dist-reset");
    const btnRotLeft = v.querySelector("#btn-dist-rot-left");
    const btnRotRight = v.querySelector("#btn-dist-rot-right");
    const btnFullscreen = v.querySelector("#btn-dist-fullscreen-toggle");

    if (btn3d) btn3d.onclick = () => {
      Store.s.districtViewMode = "isometric";
      Store.save();
      renderView();
    };

    if (btn2d) btn2d.onclick = () => {
      Store.s.districtViewMode = "flat";
      Store.save();
      renderView();
    };

    if (btnReset) btnReset.onclick = () => {
      panX = 0;
      panY = 75;
      scale = 1.1;
      rotationAngle = -0.45;
      render(canvas);
    };

    if (btnRotLeft) btnRotLeft.onclick = () => {
      rotationAngle -= Math.PI / 12;
      render(canvas);
    };

    if (btnRotRight) btnRotRight.onclick = () => {
      rotationAngle += Math.PI / 12;
      render(canvas);
    };

    if (btnFullscreen) {
      btnFullscreen.onclick = () => {
        const isFS = v.classList.toggle("fullscreen-active");
        btnFullscreen.innerHTML = isFS ? "❌ Close Screen" : "📺 Full Screen";
        btnFullscreen.className = isFS ? "btn sm primary" : "btn sm";
        
        if (isFS) {
          panX = 0;
          panY = 100;
          scale = 1.3;
          document.getElementById("sidebar")?.classList.add("hidden-temp-fs");
          document.getElementById("topbar")?.classList.add("hidden-temp-fs");
          document.getElementById("main-wrap")?.classList.add("no-margin-fs");
          toast("📺 IMMERSIVE FULL-SCREEN METROPOLIS: Click & Drag to pan, scroll to zoom. Shift+Drag or Right-click to rotate the entire skyline!", "gold", 4500);
        } else {
          document.getElementById("sidebar")?.classList.remove("hidden-temp-fs");
          document.getElementById("topbar")?.classList.remove("hidden-temp-fs");
          document.getElementById("main-wrap")?.classList.remove("no-margin-fs");
        }
        render(canvas);
      };
    }

    // Escape key to exit fullscreen gracefully
    const escExitHandler = (e) => {
      if (e.key === "Escape" && v.classList.contains("fullscreen-active")) {
        v.classList.remove("fullscreen-active");
        if (btnFullscreen) {
          btnFullscreen.innerHTML = "📺 Full Screen";
          btnFullscreen.className = "btn sm";
        }
        document.getElementById("sidebar")?.classList.remove("hidden-temp-fs");
        document.getElementById("topbar")?.classList.remove("hidden-temp-fs");
        document.getElementById("main-wrap")?.classList.remove("no-margin-fs");
        render(canvas);
      }
    };
    window.removeEventListener("keydown", escExitHandler);
    window.addEventListener("keydown", escExitHandler);

    // Hours Slider
    const slider = v.querySelector("#district-hours-slider");
    const lblSliderHours = v.querySelector("#lbl-slider-hours");
    if (slider && lblSliderHours) {
      slider.oninput = () => {
        const val = parseInt(slider.value);
        Store.s.simulatedFocusHours = val;
        Store.save();
        lblSliderHours.textContent = val === 0 ? "0 hrs (Real Session Data)" : `${val.toLocaleString()} hrs`;
        
        const list = getActiveBuildings();
        const blocksCount = list.length;
        const powerStr = (blocksCount * 32.8).toFixed(1);
        const maxHeight = list.length > 0 ? Math.max(...list.map(b => b.h)) : 0;
        const beaconMeters = Math.round(maxHeight * 2.8);
 
        let clsName = "Rural Server Outpost";
        if (val >= 100000) clsName = "🌌 Legendary Cyberpunk Metropolis";
        else if (val >= 50000) clsName = "🏙️ High-Density Megacity Core";
        else if (val >= 10000) clsName = "🌆 Flourishing Tech Skyline";
        else if (val >= 2000) clsName = "🏢 Modern Downtown Hub";
        else if (val >= 1) clsName = "🔌 Cozy Node Substation";
        else if (blocksCount > 5) clsName = "🏢 Active Manhattan Blueprint";

        const titleHeader = v.querySelector("h3");
        if (titleHeader) titleHeader.textContent = clsName;

        render(canvas);
      };

      slider.onchange = () => {
        renderView();
      };
    }

    // Infinite coins check
    const chkCoins = v.querySelector("#chk-infinite-coins");
    if (chkCoins) {
      chkCoins.onchange = () => {
        const checked = chkCoins.checked;
        Store.s.infiniteCoinsEnabled = checked;
        if (checked) {
          if (Store.s.coins !== 999999) {
            Store.s.preCheatCoins = Store.s.coins;
          }
          Store.s.coins = 999999;
          AudioFX.play("levelup");
          toast("💰 UNLIMITED BUDGET ENGAGED: Infinite coins assigned! Go clean out the shop, Aarush!", "gold", 5000);
        } else {
          Store.s.coins = Store.s.preCheatCoins !== undefined ? Store.s.preCheatCoins : 120;
          AudioFX.play("fail");
          toast("🔒 Infinite coins disabled. Returning to legal focus-min economy.", "bad", 4000);
        }
        Store.save();
        UI.refreshChips();
      };
    }

    // Custom Focus Node Builder
    const btnAddCustom = v.querySelector("#btn-add-custom-node");
    if (btnAddCustom) {
      btnAddCustom.onclick = () => {
        Store.s.simulatedFocusHours = 0;
        Store.save();
        addFocusBuilding(120, "Empire State Replica");
        renderView();
      };
    }

    // Rust Strike Trigger
    const btnRust = v.querySelector("#btn-rust-node");
    if (btnRust) {
      btnRust.onclick = () => {
        Store.s.simulatedFocusHours = 0;
        Store.save();
        markSectorOffline();
        renderView();
      };
    }
  }

  return {
    init,
    addFocusBuilding,
    markSectorOffline,
    render,
    getActiveBuildings,
    renderView
  };
})();

