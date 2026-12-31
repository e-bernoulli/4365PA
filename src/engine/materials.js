/**
 * Procedural Architectural Materials & Canvas Textures — 4365 Prince Albert St, Vancouver, BC
 * Photo-matched to the 87 real construction/completed photos (source/STYLE_PALETTE.json).
 * Zero external asset dependencies; keeps world-box UV scaling via userData.worldUV = true.
 */

import * as THREE from 'three';

function makeCanvasTexture(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createMaterials() {
  const seeded = (s) => {
    let seed = s;
    return () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  };

  // 1. HardieShingle Staggered Straight-Edge Shake (#abaab0, IMG_38 / IMG_40 — 100% of Main + LWH!)
  const shakeTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9c9ba1'; // subtle reveal gap
    ctx.fillRect(0, 0, w, h);
    const rows = 12;
    const rh = h / rows;
    const tones = ['#aeadaf', '#a9a8ae', '#b2b1b7', '#abaaaf', '#b0afb5', '#a6a5ab'];
    const rand = seeded(4365);
    for (let r = 0; r < rows; r++) {
      let x = -((r * 73) % 64);
      while (x < w) {
        const sw = 36 + Math.floor(rand() * 42);
        const yOff = Math.floor((rand() - 0.5) * 2.5); // subtle staggered bottom edge
        const base = tones[Math.floor(rand() * tones.length)];
        ctx.fillStyle = base;
        ctx.fillRect(x + 1, r * rh + yOff, sw - 1.5, rh - 1.5);
        // subtle vertical embossed wood grain lines
        for (let gx = x + 4; gx < x + sw - 3; gx += 4) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(60,60,68,0.035)';
          ctx.fillRect(gx, r * rh + yOff + 1, 1.2, rh - 3);
        }
        // soft horizontal course shadow under butt edge
        ctx.fillStyle = 'rgba(42,44,49,0.14)';
        ctx.fillRect(x, (r + 1) * rh + yOff - 2.2, sw, 2.2);
        x += sw;
      }
    }
  }, 0.16, 0.16);

  // 2. Natural Stained Honey Cedar T&G Soffits (#9b6b3a, IMG_09 / IMG_78)
  const makeWoodPlankTex = (baseHex, tones, seamHex, strips = 10, rx = 0.22, ry = 0.22, s = 17) =>
    makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      const sh = h / strips;
      const rand = seeded(s);
      for (let r = 0; r < strips; r++) {
        ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
        ctx.fillRect(0, r * sh + 1, w, sh - 1.5);
        for (let g = 0; g < 6; g++) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(50,32,16,0.06)';
          ctx.fillRect(0, r * sh + 2 + rand() * (sh - 5), w, 1.5);
        }
        ctx.fillStyle = seamHex;
        ctx.fillRect(0, r * sh, w, 1.8);
        const jointX = Math.floor(rand() * (w - 80)) + 40;
        ctx.fillRect(jointX, r * sh, 1.5, sh);
      }
    }, rx, ry);

  const cedarSoffitTex = makeWoodPlankTex(
    '#9b6b3a',
    ['#a37240', '#966636', '#a87846', '#8f6031', '#9d6d3c'],
    'rgba(58,36,16,0.45)',
    12, 0.22, 0.22, 101,
  );
  const lwhSoffitTex = makeWoodPlankTex(
    '#8b7258',
    ['#92795e', '#846b51', '#987f64', '#7e664d'],
    'rgba(50,40,30,0.40)',
    10, 0.22, 0.22, 102,
  );
  // Bleached pale white-oak wide planks (Main House interior, IMG_59)
  const oakFloorTex = makeWoodPlankTex(
    '#dac9b5',
    ['#dfd0bd', '#d5c3ae', '#e2d3c1', '#cfbda7', '#d8c7b3'],
    'rgba(120,102,82,0.18)',
    10, 0.18, 0.18, 201,
  );
  // Slightly warmer blond-oak LVP (Basement Legal Suite & LWH interior, IMG_23)
  const bsmtFloorTex = makeWoodPlankTex(
    '#d2bea6',
    ['#d8c5ae', '#ccb79d', '#dbc8b2', '#c7b196'],
    'rgba(110,90,68,0.20)',
    10, 0.18, 0.18, 202,
  );
  // Rear covered composite deck (#857b70, IMG_09)
  const deckTex = makeWoodPlankTex(
    '#857b70',
    ['#8d8378', '#7d7368', '#887e73', '#776d62'],
    'rgba(40,36,32,0.52)',
    12, 0.26, 0.26, 301,
  );
  // Rooftop darker charcoal-taupe composite deck (#6f6b66, IMG_11)
  const rooftopDeckTex = makeWoodPlankTex(
    '#6f6b66',
    ['#77736e', '#67635e', '#726e69', '#615d58'],
    'rgba(32,30,28,0.55)',
    12, 0.26, 0.26, 302,
  );
  // Stained cedar privacy fence vertical slats (#b8875a, IMG_09 / IMG_40)
  const fenceTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5a3f26';
    ctx.fillRect(0, 0, w, h);
    const slats = 12;
    const sw = w / slats;
    const tones = ['#b8875a', '#b07f53', '#c09062', '#a8784d', '#bc8b5e'];
    const rand = seeded(404);
    for (let i = 0; i < slats; i++) {
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctx.fillRect(i * sw + 1.5, 0, sw - 2.5, h);
    }
    // horizontal stringer shadow band
    ctx.fillStyle = 'rgba(70,48,28,0.18)';
    ctx.fillRect(0, h * 0.22, w, 10);
    ctx.fillRect(0, h * 0.78, w, 10);
  }, 0.25, 0.25);

  // 3. Dark Charcoal Architectural Asphalt Shingles (#4d5359, IMG_07 / IMG_08)
  const shingleTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#363b40';
    ctx.fillRect(0, 0, w, h);
    const rows = 14, cols = 6;
    const rh = h / rows, cw = w / cols;
    const shades = ['#4d5359', '#454b51', '#545b62', '#494f55', '#3f444a', '#596067'];
    const rand = seeded(505);
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.48);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = shades[Math.floor(rand() * shades.length)];
        ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2.5);
        ctx.fillStyle = 'rgba(22,25,29,0.55)';
        ctx.fillRect(c * cw + off, (r + 1) * rh - 2.8, cw, 2.8);
      }
    }
  }, 0.22, 0.22);

  // 4. Concrete (broom-finish walks/aprons #a09f9b & cast piers #8c9189)
  const makeConcreteTex = (baseHex, lo, hi, s = 11, joint = true) =>
    makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      const rand = seeded(s);
      for (let i = 0; i < 1600; i++) {
        const v = Math.floor(lo + rand() * (hi - lo));
        ctx.fillStyle = `rgba(${v},${v},${v},0.26)`;
        ctx.fillRect(rand() * w, rand() * h, 3, 2);
      }
      if (joint) {
        ctx.strokeStyle = 'rgba(72,74,78,0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, w - 2, h - 2);
      }
    }, 0.16, 0.16);

  const concreteTex = makeConcreteTex('#a09f9b', 140, 178, 11, true);
  const concretePierTex = makeConcreteTex('#8c9189', 124, 158, 12, false);
  const gravelTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#474e50';
    ctx.fillRect(0, 0, w, h);
    const rand = seeded(77);
    const tones = ['#51585a', '#5d6568', '#42484a', '#686f72', '#3a4042'];
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      const sz = 2 + Math.floor(rand() * 3.5);
      ctx.fillRect(rand() * w, rand() * h, sz, sz);
    }
  }, 0.35, 0.35);

  // 5. Large-format Ceramic / Porcelain Tile helper
  const makeTileTex = (baseHex, groutHex, rows = 4, cols = 4, rx = 0.25, ry = 0.25) =>
    makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = groutHex;
      ctx.fillRect(0, 0, w, h);
      const sw = w / cols, sh = h / rows;
      const rand = seeded(rows * 31 + cols);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = baseHex;
          ctx.fillRect(c * sw + 1.5, r * sh + 1.5, sw - 3, sh - 3);
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
          ctx.fillRect(c * sw + 2, r * sh + 2, sw - 4, sh - 4);
        }
      }
    }, rx, ry);

  // 6. Interlocking Rectangular Light-Grey Pavers (#9aa1a0, IMG_03)
  const paverTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#626668';
    ctx.fillRect(0, 0, w, h);
    const rows = 8, cols = 4;
    const rh = h / rows, cw = w / cols;
    const tones = ['#9aa1a0', '#929998', '#a2a9a8', '#8d9493'];
    let k = 0;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = tones[(k++) % tones.length];
        ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }, 0.32, 0.32);

  // 7. Lush Green Turf (#4e6d24, IMG_06)
  const grassTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4e6d24';
    ctx.fillRect(0, 0, w, h);
    const rand = seeded(99);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(98,136,48,0.34)' : 'rgba(56,82,24,0.34)';
      ctx.fillRect(rand() * w, rand() * h, 2, 4);
    }
  }, 0.14, 0.14);

  // 8. Veined White Waterfall Quartz (#f1f1f2, IMG_55)
  const quartzTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f1f1f2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,152,158,0.32)';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i * 37) % h);
      ctx.bezierCurveTo(w * 0.35, (i * 59) % h, w * 0.65, (i * 23 + 30) % h, w, (i * 41 + 10) % h);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(182,184,188,0.28)';
    ctx.lineWidth = 1.0;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 43) % w, 0);
      ctx.quadraticCurveTo(w * 0.5, (i * 51) % h, (i * 67 + 40) % w, h);
      ctx.stroke();
    }
  }, 0.30, 0.30);

  // 9. Marble Small Hex Mosaic Backsplash (#e4deda, IMG_59)
  const hexTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8c2be';
    ctx.fillRect(0, 0, w, h);
    const r = 12;
    const dx = r * 1.732;
    const dy = r * 1.5;
    const tones = ['#ebe7e4', '#e4deda', '#dcd6d2', '#f0ece9'];
    const rand = seeded(59);
    for (let row = -1; row <= Math.ceil(h / dy) + 1; row++) {
      for (let col = -1; col <= Math.ceil(w / dx) + 1; col++) {
        const cx = col * dx + (row % 2 ? dx * 0.5 : 0);
        const cy = row * dy;
        ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k + Math.PI / 6;
          const px = cx + Math.cos(ang) * (r - 1.0);
          const py = cy + Math.sin(ang) * (r - 1.0);
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }, 0.75, 0.75);

  // 10. Louvered Utility Door Slats
  const louverTex = makeCanvasTexture(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ececeb';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cfd0d3';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    for (let y = 18; y < h - 18; y += 8) {
      ctx.fillStyle = '#bfc1c6';
      ctx.fillRect(14, y, w - 28, 3);
      ctx.fillStyle = '#f5f5f4';
      ctx.fillRect(14, y + 3, w - 28, 2);
    }
  }, 1, 1);

  // 11. Matte Black Vertical-Slat Aluminum Gate (#1d1e20, IMG_08 / IMG_41)
  const gateTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#141517';
    ctx.fillRect(0, 0, w, h);
    const slats = 16;
    const sw = w / slats;
    for (let i = 0; i < slats; i++) {
      ctx.fillStyle = '#232528';
      ctx.fillRect(i * sw + 2, 0, sw - 4, h);
    }
    ctx.fillStyle = '#1d1e20';
    ctx.fillRect(0, 0, w, 12);
    ctx.fillRect(0, h - 12, w, 12);
    ctx.fillRect(0, h * 0.5 - 5, w, 10);
  }, 0.35, 0.35);

  const worldMat = (opts) => {
    const m = new THREE.MeshStandardMaterial(opts);
    m.userData.worldUV = true;
    return m;
  };

  return {
    // --- EXTERIOR: 100% Staggered HardieShingle Shake (#abaab0) on Main + LWH ---
    exteriorHardie: worldMat({ map: shakeTex, roughness: 0.78, metalness: 0.0 }),
    exteriorHardieXray: new THREE.MeshStandardMaterial({
      color: 0xabaab0, transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.7,
    }),
    // Legacy aliases preserved for shared builder helpers
    exteriorBrick: worldMat({ map: shakeTex, roughness: 0.78, metalness: 0.0 }),
    exteriorBrickXray: new THREE.MeshStandardMaterial({
      color: 0xabaab0, transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.7,
    }),
    hardieShake: worldMat({ map: shakeTex, roughness: 0.78, metalness: 0.0 }),
    stuccoWall: worldMat({ map: shakeTex, roughness: 0.80, metalness: 0.0 }),

    // Trim, Fascia, Soffits & Metal Accents
    charcoalTrim: new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 0.62, metalness: 0.05 }),
    charcoalFascia: new THREE.MeshStandardMaterial({ color: 0x424549, roughness: 0.50, metalness: 0.25 }),
    metalAccent: new THREE.MeshStandardMaterial({ color: 0x424549, roughness: 0.45, metalness: 0.32 }),
    cedarSoffit: worldMat({ map: cedarSoffitTex, roughness: 0.58, metalness: 0.0, side: THREE.DoubleSide }),
    lwhSoffit: worldMat({ map: lwhSoffitTex, roughness: 0.68, metalness: 0.0, side: THREE.DoubleSide }),
    gutterGrey: new THREE.MeshStandardMaterial({ color: 0x8d8a86, roughness: 0.48, metalness: 0.35 }),
    concretePier: worldMat({ map: concretePierTex, roughness: 0.86, metalness: 0.0 }),

    // Roofs & Decks
    roofShingle: worldMat({ map: shingleTex, roughness: 0.90, metalness: 0.0, side: THREE.DoubleSide }),
    roofMembrane: new THREE.MeshStandardMaterial({ color: 0x4d5359, roughness: 0.86, metalness: 0.05, side: THREE.DoubleSide }),
    deckComposite: worldMat({ map: deckTex, roughness: 0.72, metalness: 0.0 }),
    rooftopDeck: worldMat({ map: rooftopDeckTex, roughness: 0.70, metalness: 0.0 }),
    balconyDeck: worldMat({ map: deckTex, roughness: 0.72, metalness: 0.0 }),
    balconyGlass: new THREE.MeshPhysicalMaterial({
      color: 0xc4cfc9, transparent: true, opacity: 0.58, roughness: 0.35, metalness: 0.05, side: THREE.DoubleSide,
    }),
    rooftopGlass: new THREE.MeshPhysicalMaterial({
      color: 0xa8b7b4, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.08, side: THREE.DoubleSide,
    }),

    // Site, Paving, Gravel, Fence & Landscaping
    concrete: worldMat({ map: concreteTex, roughness: 0.88, metalness: 0.0 }),
    concreteLight: new THREE.MeshStandardMaterial({ color: 0xb2b1ad, roughness: 0.88 }),
    concretePatio: worldMat({ map: concreteTex, roughness: 0.88, metalness: 0.0 }),
    paver: worldMat({ map: paverTex, roughness: 0.84, metalness: 0.0 }),
    paverBorder: new THREE.MeshStandardMaterial({ color: 0x545859, roughness: 0.82, metalness: 0.0 }),
    crushedGravel: worldMat({ map: gravelTex, roughness: 0.96, metalness: 0.0 }),
    cedarFence: worldMat({ map: fenceTex, roughness: 0.80, metalness: 0.0, side: THREE.DoubleSide }),
    blackGate: worldMat({ map: gateTex, roughness: 0.42, metalness: 0.72, side: THREE.DoubleSide }),
    grass: worldMat({ map: grassTex, roughness: 0.94, metalness: 0.0 }),
    planterSoil: new THREE.MeshStandardMaterial({ color: 0x4b3e33, roughness: 0.98 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x45494f, roughness: 0.94 }),
    sidewalk: new THREE.MeshStandardMaterial({ color: 0xc7cacd, roughness: 0.90 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x4e7a35, roughness: 0.92 }),
    foliageDark: new THREE.MeshStandardMaterial({ color: 0x355c27, roughness: 0.94 }),
    hedgeGreen: new THREE.MeshStandardMaterial({ color: 0x38612b, roughness: 0.95 }),
    treeBark: new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.95 }),
    poleWood: new THREE.MeshStandardMaterial({ color: 0x6c5846, roughness: 0.90 }),
    lampGlow: new THREE.MeshStandardMaterial({ color: 0xffe9b5, emissive: 0xffc864, emissiveIntensity: 0.75 }),

    // --- DOORS & WINDOWS ---
    doorExterior: new THREE.MeshStandardMaterial({ color: 0x3b2c25, roughness: 0.40, metalness: 0.04 }), // Espresso 6-lite front door
    frontDoorEspresso: new THREE.MeshStandardMaterial({ color: 0x3b2c25, roughness: 0.40, metalness: 0.04 }),
    lwhEntryDoor: new THREE.MeshStandardMaterial({ color: 0x211f1e, roughness: 0.48, metalness: 0.05 }),
    doorFire: new THREE.MeshStandardMaterial({ color: 0xd0d3d8, roughness: 0.55, metalness: 0.1 }),
    doorInterior: new THREE.MeshStandardMaterial({ color: 0xececeb, roughness: 0.45, metalness: 0.0 }), // White 2-panel shaker
    doorLouver: new THREE.MeshStandardMaterial({ map: louverTex, roughness: 0.60 }),
    doorGarage: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.42, metalness: 0.72 }),
    doorGarageGlass: new THREE.MeshPhysicalMaterial({
      color: 0x8fb0bd, transparent: true, opacity: 0.36, roughness: 0.12, metalness: 0.1,
    }),
    doorHardware: new THREE.MeshStandardMaterial({ color: 0xa8a9ac, roughness: 0.28, metalness: 0.85 }), // Satin nickel levers
    blackHardware: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.38, metalness: 0.78 }),
    windowFrame: new THREE.MeshStandardMaterial({ color: 0x43474c, roughness: 0.42, metalness: 0.15 }), // Charcoal exterior frame
    windowTrim: new THREE.MeshStandardMaterial({ color: 0x43474c, roughness: 0.44, metalness: 0.12 }), // Dark charcoal inner frame/grids
    windowGlass: new THREE.MeshPhysicalMaterial({
      color: 0x76949f, transparent: true, opacity: 0.34, roughness: 0.06, metalness: 0.10, side: THREE.DoubleSide,
    }),
    windowGlassTempered: new THREE.MeshPhysicalMaterial({
      color: 0xc4d4d8, transparent: true, opacity: 0.58, roughness: 0.32, metalness: 0.04, side: THREE.DoubleSide,
    }),

    // --- INTERIOR MAIN HOUSE ---
    interior: new THREE.MeshStandardMaterial({ color: 0xd9dbde, roughness: 0.88, metalness: 0.0 }), // Soft light greige
    ceilingVilla: new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.92, metalness: 0.0 }), // Flat white
    partyWall: new THREE.MeshStandardMaterial({ color: 0xd9dbde, roughness: 0.88, metalness: 0.0 }),
    fireWall: new THREE.MeshStandardMaterial({ color: 0xd2d3d6, roughness: 0.88, metalness: 0.0 }),
    woodFloor: worldMat({ map: oakFloorTex, roughness: 0.48, metalness: 0.0 }),
    stairOak: worldMat({ map: oakFloorTex, roughness: 0.48, metalness: 0.0 }),
    woodOak: new THREE.MeshStandardMaterial({ color: 0xd4c0ac, roughness: 0.48 }),
    stairRiser: new THREE.MeshStandardMaterial({ color: 0xd4c0ac, roughness: 0.48 }), // Closed-riser solid oak!
    metalDark: new THREE.MeshStandardMaterial({ color: 0x1d1d1e, roughness: 0.38, metalness: 0.78 }), // Matte black pickets/rails
    woodPT: new THREE.MeshStandardMaterial({ color: 0x7c6a56, roughness: 0.82 }),

    // Kitchen & Living Built-ins
    cabinetWood: new THREE.MeshStandardMaterial({ color: 0xeae8e6, roughness: 0.42, metalness: 0.0 }), // White shaker perimeter
    kitchenWhite: new THREE.MeshStandardMaterial({ color: 0xecebe9, roughness: 0.42, metalness: 0.0 }),
    kitchenGreigeIsland: new THREE.MeshStandardMaterial({ color: 0xa89f99, roughness: 0.44, metalness: 0.0 }), // Greige island!
    walnutSalt: new THREE.MeshStandardMaterial({ color: 0xa89f99, roughness: 0.44, metalness: 0.0 }),
    walnutDark: new THREE.MeshStandardMaterial({ color: 0x5d4435, roughness: 0.48, metalness: 0.0 }), // Thick walnut FP mantel
    counterQuartz: worldMat({ map: quartzTex, roughness: 0.16, metalness: 0.0 }), // Waterfall veined white quartz
    quartzWaterfall: worldMat({ map: quartzTex, roughness: 0.16, metalness: 0.0 }),
    marbleHexBacksplash: worldMat({ map: hexTex, roughness: 0.25, metalness: 0.05 }),
    subwayWhite: worldMat({ map: makeTileTex('#ebecee', '#cfd2d6', 8, 4, 0.5, 0.5), roughness: 0.22 }),
    fireplaceConcreteTile: worldMat({ map: makeTileTex('#a8a49e', '#86827c', 2, 2, 0.2, 0.2), roughness: 0.72 }),
    fireplaceBody: new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.50, metalness: 0.35 }),
    fireplaceGlow: new THREE.MeshStandardMaterial({
      color: 0xff8c3a, emissive: 0xd95b14, emissiveIntensity: 0.85, roughness: 0.4,
    }),
    applianceSteel: new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.28, metalness: 0.68 }),
    tubWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.16 }),
    ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.18 }),

    // Bathrooms
    tileLight: worldMat({ map: makeTileTex('#dfd9d3', '#c8c2bc', 4, 4, 0.22, 0.22), roughness: 0.54 }),
    tileWarm: worldMat({ map: makeTileTex('#d9d2cb', '#bfb8b1', 4, 4, 0.22, 0.22), roughness: 0.52 }),
    tileBath: worldMat({ map: makeTileTex('#eaecef', '#cfd2d6', 6, 3, 0.35, 0.35), roughness: 0.20 }),
    tileMasterFloor: worldMat({ map: makeTileTex('#dfd9d3', '#c6c0b9', 3, 3, 0.20, 0.20), roughness: 0.56 }),
    masterBathWall: worldMat({ map: makeTileTex('#d9d2cb', '#c2bbb4', 4, 2, 0.22, 0.22), roughness: 0.52 }),
    masterVanity: new THREE.MeshStandardMaterial({ color: 0xbab3ac, roughness: 0.45, metalness: 0.0 }),
    otherBathFloor: worldMat({ map: makeTileTex('#cbc5bc', '#b0aaa2', 4, 4, 0.25, 0.25), roughness: 0.58 }),
    showerGlass: new THREE.MeshPhysicalMaterial({
      color: 0xd8eff5, transparent: true, opacity: 0.26, roughness: 0.08, side: THREE.DoubleSide,
    }),
    brassBrushed: new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.30, metalness: 0.86 }),

    // Basement Legal Suite & LWH Interior (inferred consistent finishes)
    bsmtFloor: worldMat({ map: bsmtFloorTex, roughness: 0.46, metalness: 0.0 }),
    bsmtKitchen: new THREE.MeshStandardMaterial({ color: 0xeae8e4, roughness: 0.42, metalness: 0.0 }),
    bsmtWall: new THREE.MeshStandardMaterial({ color: 0xd2d3d6, roughness: 0.88, metalness: 0.0 }),

    // Mechanical & HVAC
    mechanicalGrey: new THREE.MeshStandardMaterial({ color: 0x7e8891, roughness: 0.45, metalness: 0.4 }),
    waterHeaterBlue: new THREE.MeshStandardMaterial({ color: 0x4c6e8a, roughness: 0.4, metalness: 0.35 }),
    acUnit: new THREE.MeshStandardMaterial({ color: 0x8c9298, roughness: 0.55, metalness: 0.35 }),

    // Context & Overlays
    neighborMass: new THREE.MeshStandardMaterial({
      color: 0xc2c8cf, transparent: true, opacity: 0.42, roughness: 0.85,
    }),
    neighborRoof: new THREE.MeshStandardMaterial({
      color: 0x626a73, transparent: true, opacity: 0.48, roughness: 0.90,
    }),
    edgeDark: new THREE.LineBasicMaterial({ color: 0x1c232b, transparent: true, opacity: 0.42 }),
    edgeLight: new THREE.LineBasicMaterial({ color: 0x3a4654, transparent: true, opacity: 0.26 }),
    swingArc: new THREE.LineBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.85 }),
    easementLine: new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 1.5, gapSize: 0.8, transparent: true, opacity: 0.85 }),
    lotLine: new THREE.LineDashedMaterial({ color: 0x10b981, dashSize: 2.0, gapSize: 1.0 }),
    highlightMat: new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, transparent: true, opacity: 0.55,
    }),
  };
}
