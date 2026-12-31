/**
 * Architectural Roof Assembly Builder — 4365 Prince Albert St, Vancouver, BC V5V 4J8
 * Authoritative Geometry: 008 WD (2019-07-31) Sheets A3, A4, A5, A2 LWH & A3 LWH
 * As-Built Photo Calibration: IMG_02, IMG_03, IMG_06, IMG_07, IMG_08, IMG_11, IMG_13
 *
 * Returns a THREE.Group ('RoofAssembly') containing two independently toggleable groups:
 *   - MainRoof: Flared 6:12 / 9:12 hip roof wrapping recessed L-shaped rooftop deck,
 *               honey cedar T&G soffits, bay soffit, charcoal fascia, side/rear downspouts,
 *               SW rear covered porch 6:12 hip roof, SE front curved/arched entry canopy,
 *               and vaulted 9:12 rooftop stair bulkhead peaking at Y = L.roofPeak (+30.55') w/ skylight.
 *   - LwhRoof:  8.5:12 gable roof (ridge running N-S along X at Z = -44.33, peak +19.10'),
 *               1'-9" eaves + East North-bump return, West 3:12 shed dormer (8'-8"),
 *               East 8:12 gable dormer (6'-11"), and 2'×4' West slope skylight.
 */

import * as THREE from 'three';
import { makeBox, makeTriPlane, makeQuadPlane } from './builder.js';
import { PROJECT } from '../data/project.js';

function addPlaneTo(target, p0, p1, p2, p3, mat, edgeMat, meta) {
  const m = makeQuadPlane(p0, p1, p2, p3, mat, edgeMat);
  if (m) { m.userData = meta; target.add(m); }
  return m;
}

function addTriTo(target, p0, p1, p2, mat, edgeMat, meta) {
  const m = makeTriPlane(p0, p1, p2, mat, edgeMat);
  if (m) { m.userData = meta; target.add(m); }
  return m;
}

function addBoxTo(target, x1, x2, y1, y2, z1, z2, mat, edgeMat, meta, cast = true) {
  const m = makeBox(x1, x2, y1, y2, z1, z2, mat, edgeMat, cast);
  if (m) { m.userData = meta; target.add(m); }
  return m;
}

/** Build a solid double-sided gable triangle extruded along X from x1 to x2. */
function makeXGableWall(x1, x2, zLeft, zRight, yBase, zApex, yApex, mat, edgeMat, meta) {
  const grp = new THREE.Group();
  // South face (-X at x1) and North face (+X at x2)
  addTriTo(grp, [x1, yBase, zLeft], [x1, yBase, zRight], [x1, yApex, zApex], mat, edgeMat, meta);
  addTriTo(grp, [x2, yBase, zRight], [x2, yBase, zLeft], [x2, yApex, zApex], mat, edgeMat, meta);
  // Sloped top caps
  addPlaneTo(grp, [x1, yBase, zLeft], [x1, yApex, zApex], [x2, yApex, zApex], [x2, yBase, zLeft], mat, edgeMat, meta);
  addPlaneTo(grp, [x1, yApex, zApex], [x1, yBase, zRight], [x2, yBase, zRight], [x2, yApex, zApex], mat, edgeMat, meta);
  return grp;
}

/** Build an angled fascia / bargeboard beam connecting 3D points pA and pB. */
function makeBeamBetween(pA, pB, widthX, heightY, mat, edgeMat, meta) {
  const a = new THREE.Vector3(pA[0], pA[1], pA[2]);
  const b = new THREE.Vector3(pB[0], pB[1], pB[2]);
  const len = a.distanceTo(b);
  if (len < 1e-4) return null;
  const geo = new THREE.BoxGeometry(widthX, heightY, len);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.lookAt(b);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (edgeMat) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeMat);
    edges.raycast = () => {};
    mesh.add(edges);
  }
  mesh.userData = meta;
  return mesh;
}

/** Build a crisp framed skylight curb seated cleanly on a sloped roof plane. */
function makeSkylightCurb(xCenter, zCenter, yCenter, widthX, slopeLen, slopeAngleX, mats, meta) {
  const sg = new THREE.Group();
  sg.position.set(xCenter, yCenter, zCenter);
  sg.rotation.x = slopeAngleX;
  const curbH = 0.28;
  const frameW = 0.16;
  const hw = widthX * 0.5;
  const hl = slopeLen * 0.5;
  // Charcoal outer curb frame
  addBoxTo(sg, -hw, -hw + frameW, 0, curbH, -hl, hl, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(sg, hw - frameW, hw, 0, curbH, -hl, hl, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(sg, -hw + frameW, hw - frameW, 0, curbH, -hl, -hl + frameW, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(sg, -hw + frameW, hw - frameW, 0, curbH, hl - frameW, hl, mats.charcoalFascia, mats.edgeDark, meta);
  // Center glazing mullion
  addBoxTo(sg, -hw + frameW, hw - frameW, curbH - 0.08, curbH + 0.02, -0.04, 0.04, mats.charcoalFascia, null, meta, false);
  // Glazed top pane
  addBoxTo(sg, -hw + frameW, hw - frameW, curbH - 0.05, curbH - 0.01, -hl + frameW, hl - frameW, mats.rooftopGlass, mats.edgeLight, meta, false);
  return sg;
}

/** Build a light grey exterior downspout on side/rear wall (no front downpipes per spec/IMG_03). */
function addDownspout(target, x, z, yBot, yTop, kickDirX, kickDirZ, mats, meta) {
  const r = 0.11;
  addBoxTo(target, x - r, x + r, yBot, yTop, z - r, z + r, mats.gutterGrey, mats.edgeDark, meta);
  // Upper eave elbow connecting pipe to fascia gutter
  const ex1 = Math.min(x, x + kickDirX * 1.45);
  const ex2 = Math.max(x, x + kickDirX * 1.45);
  const ez1 = Math.min(z, z + kickDirZ * 1.45);
  const ez2 = Math.max(z, z + kickDirZ * 1.45);
  addBoxTo(target, ex1 - r, ex2 + r, yTop - 0.16, yTop + 0.08, ez1 - r, ez2 + r, mats.gutterGrey, mats.edgeDark, meta);
}

/** Build SE front curved/arched barrel/eyebrow entry canopy + twin shake-clad pilasters (IMG_03). */
function buildFrontArchedCanopy(mainRoof, L, mats) {
  const meta = {
    inspectType: 'roof',
    title: 'SE Front Curved Entry Canopy & Pilasters (IMG_03)',
    detail: 'Arched barrel/eyebrow porch roof w/ honey cedar T&G soffit, charcoal fascia & twin HardieShingle pilasters',
  };
  const canopyG = new THREE.Group();
  canopyG.name = 'FrontArchedCanopy';

  const x1 = 0.00;
  const x2 = 10.50;
  const xMid = (x1 + x2) * 0.5; // 5.25
  const zBack = 34.40;
  const zFront = 38.20;

  // Twin shake-clad pilasters rising past canopy arch up to charcoal caps just below upper Bath sill (17.47')
  const pilH = 16.20;
  const pSpecs = [
    [0.00, 1.40],
    [9.10, 10.50],
  ];
  for (const [px1, px2] of pSpecs) {
    addBoxTo(canopyG, px1, px2, L.mainFloor - 0.11, pilH, 36.20, 37.65, mats.hardieShake, mats.edgeDark, meta);
    // Flared charcoal cap flashing
    addBoxTo(canopyG, px1 - 0.16, px2 + 0.16, pilH, pilH + 0.36, 36.04, 37.81, mats.charcoalTrim, mats.edgeDark, meta);
  }

  // Smooth arched barrel/eyebrow canopy shell (24 segments spanning slightly outside pilasters)
  const ax1 = -0.50;
  const ax2 = 11.00;
  const halfSpan = (ax2 - ax1) * 0.5; // 5.75
  const segs = 24;
  const ySpring = 12.25;
  const archRise = 1.45; // apex soffit = 13.70, apex top = 14.18 (below upperFloor = 14.47 belly band)
  const thick = 0.48;

  const arcY = (x) => {
    const u = (x - xMid) / halfSpan;
    return ySpring + archRise * (1.0 - u * u);
  };

  for (let i = 0; i < segs; i++) {
    const xa = ax1 + ((ax2 - ax1) * i) / segs;
    const xb = ax1 + ((ax2 - ax1) * (i + 1)) / segs;
    const ya = arcY(xa);
    const yb = arcY(xb);

    // Underside honey cedar T&G soffit
    addPlaneTo(canopyG,
      [xa, ya, zBack], [xb, yb, zBack], [xb, yb, zFront], [xa, ya, zFront],
      mats.cedarSoffit, null, meta
    );
    // Top curved asphalt/charcoal roof shell (CCW upward)
    addPlaneTo(canopyG,
      [xa, ya + thick, zFront], [xb, yb + thick, zFront], [xb, yb + thick, zBack], [xa, ya + thick, zBack],
      mats.roofShingle, mats.edgeDark, meta
    );
    // Front curved charcoal fascia band (drops 0.10' below soffit for drip reveal)
    addPlaneTo(canopyG,
      [xa, ya - 0.10, zFront + 0.08], [xb, yb - 0.10, zFront + 0.08],
      [xb, yb + thick + 0.06, zFront + 0.08], [xa, ya + thick + 0.06, zFront + 0.08],
      mats.charcoalFascia, mats.edgeDark, meta
    );
    // Back fascia closure against porch header
    addPlaneTo(canopyG,
      [xb, yb - 0.10, zBack], [xa, ya - 0.10, zBack],
      [xa, ya + thick, zBack], [xb, yb + thick, zBack],
      mats.charcoalFascia, null, meta
    );
  }
  // Curved overhang end caps (South & North)
  const yEnd = arcY(ax1);
  addBoxTo(canopyG, ax1 - 0.08, ax1 + 0.06, yEnd - 0.10, yEnd + thick + 0.06, zBack, zFront + 0.08, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(canopyG, ax2 - 0.06, ax2 + 0.08, yEnd - 0.10, yEnd + thick + 0.06, zBack, zFront + 0.08, mats.charcoalFascia, mats.edgeDark, meta);

  // Decorative charcoal kneebraces under canopy ends (IMG_03)
  for (const kx of [0.20, 10.30]) {
    addBoxTo(canopyG, kx - 0.14, kx + 0.14, 11.45, 12.35, 37.55, 37.82, mats.charcoalTrim, mats.edgeDark, meta);
    const brace = makeBeamBetween([kx, 11.55, 37.58], [kx, 12.35, 38.12], 0.22, 0.24, mats.charcoalTrim, mats.edgeDark, meta);
    if (brace) canopyG.add(brace);
  }

  // Subtle recessed porch pendant lantern (IMG_03)
  addBoxTo(canopyG, xMid - 0.04, xMid + 0.04, 12.60, 13.70, 36.80, 36.88, mats.metalDark, null, meta, false);
  addBoxTo(canopyG, xMid - 0.32, xMid + 0.32, 11.65, 12.60, 36.52, 37.16, mats.metalDark, mats.edgeDark, meta, false);
  addBoxTo(canopyG, xMid - 0.24, xMid + 0.24, 11.78, 12.46, 36.60, 37.08, mats.lampGlow, null, meta, false);

  mainRoof.add(canopyG);
}

/** Build the Main House flared hip roof, rooftop parapet/bulkhead, rear porch roof & front canopy. */
function buildMainRoof(mats, L) {
  const g = new THREE.Group();
  g.name = 'MainRoof';

  const meta = {
    inspectType: 'roof',
    title: 'Main House Flared Hip Roof (6:12 Skirt / 9:12 Upper)',
    detail: '1\'-9" overhang (CONFLICT-01), honey cedar T&G soffits, recessed L-shaped rooftop deck, 9:12 stair bulkhead (+30.55\')',
  };

  // Cladding footprint: X=0..26.17 (26'-2"), Z=0..36.50 (36'-6") -> 1'-9" overhang all around!
  const oh = 1.75;
  const xMin = -oh;           // -1.75
  const xMax = 26.17 + oh;    // 27.92
  const zMin = -oh;           // -1.75
  const zMax = 36.50 + oh;    // 38.25

  const yTop = L.rooftopDeck + 1.50; // 25.65' parapet coping top
  const skirtRun = 3.00;             // 3'-0" outer eave skirt at 6:12 pitch
  const skirtRise = skirtRun * (6 / 12); // 1.50'
  const upperRun = 1.50;             // 1'-6" upper hip at 9:12 pitch -> inner parapet width 20'-8" (20.67')
  const upperRise = upperRun * (9 / 12); // 1.125'
  const yBreak = yTop - upperRise;   // 24.525'
  const yEave = yBreak - skirtRise;  // 23.025'

  // Ring coordinates
  const bx1 = xMin + skirtRun, bx2 = xMax - skirtRun;
  const bz1 = zMin + skirtRun, bz2 = zMax - skirtRun;
  const tx1 = bx1 + upperRun, tx2 = bx2 - upperRun; // 2.75 .. 23.42 (exact 20'-8" width!)
  const tz1 = bz1 + upperRun, tz2 = bz2 - upperRun; // 2.75 .. 33.75

  // 1. Outer 3'-0" flared skirt @ 6:12 pitch (all 4 sides, outward CCW winding)
  addPlaneTo(g, [xMax, yEave, zMin], [xMin, yEave, zMin], [bx1, yBreak, bz1], [bx2, yBreak, bz1], mats.roofShingle, mats.edgeDark, meta); // West
  addPlaneTo(g, [xMax, yEave, zMax], [xMax, yEave, zMin], [bx2, yBreak, bz1], [bx2, yBreak, bz2], mats.roofShingle, mats.edgeDark, meta); // North
  addPlaneTo(g, [xMin, yEave, zMax], [xMax, yEave, zMax], [bx2, yBreak, bz2], [bx1, yBreak, bz2], mats.roofShingle, mats.edgeDark, meta); // East
  addPlaneTo(g, [xMin, yEave, zMin], [xMin, yEave, zMax], [bx1, yBreak, bz2], [bx1, yBreak, bz1], mats.roofShingle, mats.edgeDark, meta); // South

  // 2. Upper hip planes @ 9:12 pitch rising to parapet top Y=25.65'
  addPlaneTo(g, [bx2, yBreak, bz1], [bx1, yBreak, bz1], [tx1, yTop, tz1], [tx2, yTop, tz1], mats.roofShingle, mats.edgeDark, meta); // West
  addPlaneTo(g, [bx2, yBreak, bz2], [bx2, yBreak, bz1], [tx2, yTop, tz1], [tx2, yTop, tz2], mats.roofShingle, mats.edgeDark, meta); // North
  addPlaneTo(g, [bx1, yBreak, bz2], [bx2, yBreak, bz2], [tx2, yTop, tz2], [tx1, yTop, tz2], mats.roofShingle, mats.edgeDark, meta); // East
  addPlaneTo(g, [bx1, yBreak, bz1], [bx1, yBreak, bz2], [tx1, yTop, tz2], [tx1, yTop, tz1], mats.roofShingle, mats.edgeDark, meta); // South

  // 3. Flat roof membrane caps strictly outside floor3_rooftop.js's open L-shaped deck & bulkhead
  // Open deck: main x=2.75..23.42 z=4.80..20.80; NW leg x=13.50..23.42 z=2.70..4.80; NE leg x=12.50..23.42 z=20.80..25.00
  // Bulkhead: x=0.83..12.50 z=20.80..28.83
  addBoxTo(g, tx1, 13.50, yTop - 0.30, yTop, tz1, 4.80, mats.roofMembrane, mats.edgeDark, meta);        // SW corner behind parapet
  addBoxTo(g, tx1, 12.50, yTop - 0.30, yTop, 28.83, tz2, mats.roofMembrane, mats.edgeDark, meta);       // SE front cap east of bulkhead
  addBoxTo(g, 12.50, tx2, yTop - 0.30, yTop, 25.00, tz2, mats.roofMembrane, mats.edgeDark, meta);       // NE front cap east of deck leg

  // 4. Stained honey cedar T&G soffits under ALL eaves + front upper bay bump-out soffit (IMG_03)
  const sofH = 0.14;
  const sofY = yEave - sofH;
  // South, North, West, East outer overhang soffit bands
  addBoxTo(g, xMin, 0.00, sofY, yEave, zMin, zMax, mats.cedarSoffit, null, meta, false);          // South eave
  addBoxTo(g, 26.17, xMax, sofY, yEave, zMin, zMax, mats.cedarSoffit, null, meta, false);         // North eave
  addBoxTo(g, 0.00, 26.17, sofY, yEave, zMin, 2.00, mats.cedarSoffit, null, meta, false);         // West rear eave (covers SW setback)
  addBoxTo(g, 0.00, 26.17, sofY, yEave, 34.83, zMax, mats.cedarSoffit, null, meta, false);        // East front eave (covers SE setback)
  // Front upper bay bump-out underside cedar soffit + charcoal skirt + pot-light discs (IMG_03)
  const baySoffitMeta = { inspectType: 'roof', title: 'Upper Bay Bump-Out Cedar Soffit', detail: 'Honey stained T&G cedar w/ warm recessed pot lights (IMG_03)' };
  addBoxTo(g, 14.42, 24.55, L.upperFloor - 0.20, L.upperFloor - 0.04, 36.45, 37.55, mats.cedarSoffit, mats.edgeDark, baySoffitMeta, true);
  addBoxTo(g, 14.36, 24.61, L.upperFloor - 0.34, L.upperFloor - 0.18, 36.42, 37.60, mats.charcoalFascia, mats.edgeDark, baySoffitMeta, true);
  // Subtle recessed warm pot-light glow discs along front eave & bay soffit
  const potPositions = [
    [5.25, sofY - 0.02, 36.85], [12.00, sofY - 0.02, 37.25], [22.80, sofY - 0.02, 37.25],
    [17.00, L.upperFloor - 0.36, 37.05], [22.00, L.upperFloor - 0.36, 37.05],
  ];
  for (const [lx, ly, lz] of potPositions) {
    addBoxTo(g, lx - 0.18, lx + 0.18, ly - 0.02, ly + 0.02, lz - 0.18, lz + 0.18, mats.lampGlow, null, meta, false);
  }
  // Decorative charcoal kneebraces under front main eave (IMG_03)
  for (const kx of [0.25, 9.25, 11.40, 25.85]) {
    const braceZ = kx < 10.0 ? 35.40 : 37.15;
    addBoxTo(g, kx - 0.12, kx + 0.12, sofY - 1.15, sofY, braceZ - 0.12, braceZ + 0.12, mats.charcoalTrim, mats.edgeDark, meta);
    const diag = makeBeamBetween([kx, sofY - 1.05, braceZ], [kx, sofY - 0.08, braceZ + 1.05], 0.20, 0.22, mats.charcoalTrim, mats.edgeDark, meta);
    if (diag) g.add(diag);
  }

  // 5. Outer charcoal 2x10 fascia + concealed gutter rim
  const fh = 0.78;
  const ft = 0.16;
  addBoxTo(g, xMin - 0.08, xMin + ft, yEave - fh, yEave + 0.08, zMin - 0.08, zMax + 0.08, mats.charcoalFascia, mats.edgeDark, meta); // South
  addBoxTo(g, xMax - ft, xMax + 0.08, yEave - fh, yEave + 0.08, zMin - 0.08, zMax + 0.08, mats.charcoalFascia, mats.edgeDark, meta); // North
  addBoxTo(g, xMin - 0.08, xMax + 0.08, yEave - fh, yEave + 0.08, zMin - 0.08, zMin + ft, mats.charcoalFascia, mats.edgeDark, meta); // West
  addBoxTo(g, xMin - 0.08, xMax + 0.08, yEave - fh, yEave + 0.08, zMax - ft, zMax + 0.08, mats.charcoalFascia, mats.edgeDark, meta); // East

  // 6. Light grey side & rear downspouts ONLY (NO front downpipes per spec.md & IMG_03!)
  const dsMeta = { inspectType: 'roof', title: 'Side/Rear Metal Downspout', detail: 'Warm light-grey matching siding (no front downpipes)' };
  addDownspout(g, 26.32, 0.08, -0.45, yEave - 0.20, +1, -1, mats, dsMeta);   // NW rear corner (IMG_06)
  addDownspout(g, -0.16, 2.08, -0.45, yEave - 0.20, -1, -1, mats, dsMeta);   // SW rear corner
  addDownspout(g, 26.32, 18.20, 0.35, yEave - 0.20, +1, 0, mats, dsMeta);    // North mid side

  // 7. SW Rear Covered Porch Flat Fascia Cap & Cedar Soffit under 2nd-flr Balcony (IMG_06 — no sloped shingle skirt!)
  const porchMeta = {
    inspectType: 'roof',
    title: 'SW Rear Covered Porch Soffit & Fascia',
    detail: 'Clean dark charcoal fascia directly under 2nd-flr Master balcony deck; honey cedar T&G ceiling soffit (IMG_06 / IMG_09)',
  };
  const px1 = -0.10, px2 = 13.60, pz1 = -4.60, pz2 = 2.00;
  const pSoffit = L.mainCeiling + 0.02; // 13.33' (sits flush beneath u_deck_rear bottom y=13.40)
  addBoxTo(g, px1, px2, pSoffit - 0.14, pSoffit, pz1, pz2, mats.cedarSoffit, mats.edgeDark, porchMeta, false);
  addBoxTo(g, px1 - 0.05, px2 + 0.05, pSoffit - 0.26, L.upperFloor - 0.17, pz1 - 0.06, pz1 + 0.12, mats.charcoalFascia, mats.edgeDark, porchMeta);
  addBoxTo(g, px1 - 0.05, px1 + 0.12, pSoffit - 0.26, L.upperFloor - 0.17, pz1 - 0.06, pz2, mats.charcoalFascia, mats.edgeDark, porchMeta);
  addBoxTo(g, px2 - 0.12, px2 + 0.05, pSoffit - 0.26, L.upperFloor - 0.17, pz1 - 0.06, pz2, mats.charcoalFascia, mats.edgeDark, porchMeta);

  // 8. SE Front Curved/Arched Entry Canopy (IMG_03)
  buildFrontArchedCanopy(g, L, mats);

  // 9. Vaulted Rooftop Stair Bulkhead Roof aligned onto floor3_rooftop.js (x=0.83..12.50, z=20.80..28.83)
  // Peaks at Y = L.roofPeak (+30.55') along zRidge = 22.83' so the 3068SG door (z=21.33..24.33, yTop=30.35') clears cleanly.
  const bkMeta = {
    inspectType: 'roof',
    title: 'Vaulted Rooftop Stair Bulkhead (+30.55\')',
    detail: '008 WD max roof peak EL. 233.95\' (+30.55\' above avg grade) w/ 2\'×4\' skylight over stair',
  };
  const bkx1 = 0.83, bkx2 = 12.50;
  const bkz1 = 20.80, bkz2 = 28.83;
  const bkOh = 0.55;
  const bkWallTop = L.rooftopDeck + 5.70; // 29.85' (matches Y_BH in floor3_rooftop.js)
  const bkPeak = L.roofPeak;              // 30.55' EXACT!
  const bkZR = 22.83;                     // centered directly over r_door_bulkhead (z=21.33..24.33)
  const bkSlope = (bkPeak - bkWallTop) / (bkz2 - bkZR); // 0.70 / 6.00 = 0.11667 (~1.4:12 gentle vault)
  const yAtZ = (z) => bkPeak - Math.abs(z - bkZR) * bkSlope;

  const bzOh1 = bkz1 - bkOh, bzOh2 = bkz2 + bkOh;
  const bxOh1 = bkx1 - bkOh, bxOh2 = bkx2 + bkOh;
  const yWWall = yAtZ(bkz1), yEWall = yAtZ(bkz2);
  const yWOh = yAtZ(bzOh1), yEOh = yAtZ(bzOh2);

  // West & East pitched shingle roof planes (ridge running South-North along X at z=22.83')
  addPlaneTo(g, [bxOh2, yWOh, bzOh1], [bxOh1, yWOh, bzOh1], [bxOh1, bkPeak, bkZR], [bxOh2, bkPeak, bkZR], mats.roofShingle, mats.edgeDark, bkMeta); // West slope
  addPlaneTo(g, [bxOh1, yEOh, bzOh2], [bxOh2, yEOh, bzOh2], [bxOh2, bkPeak, bkZR], [bxOh1, bkPeak, bkZR], mats.roofShingle, mats.edgeDark, bkMeta); // East slope
  // Honey cedar underside soffits on overhangs
  addPlaneTo(g, [bxOh1, yWOh - 0.10, bzOh1], [bxOh2, yWOh - 0.10, bzOh1], [bxOh2, bkPeak - 0.10, bkZR], [bxOh1, bkPeak - 0.10, bkZR], mats.cedarSoffit, null, bkMeta);
  addPlaneTo(g, [bxOh2, yEOh - 0.10, bzOh2], [bxOh1, yEOh - 0.10, bzOh2], [bxOh1, bkPeak - 0.10, bkZR], [bxOh2, bkPeak - 0.10, bkZR], mats.cedarSoffit, null, bkMeta);

  // Sealed gable fill strips above Y_BH=29.85' on South (x=0.83), North (x=12.50, above door lintel), & West parapet strip
  addPlaneTo(g, [bkx1, bkWallTop, bkz1], [bkx2, bkWallTop, bkz1], [bkx2, yWWall, bkz1], [bkx1, yWWall, bkz1], mats.hardieShake, mats.edgeDark, bkMeta);
  addTriTo(g, [bkx1, bkWallTop, bkz1], [bkx1, bkPeak, bkZR], [bkx1, yWWall, bkz1], mats.hardieShake, mats.edgeDark, bkMeta);
  addTriTo(g, [bkx1, bkWallTop, bkz2], [bkx1, yEWall, bkz2], [bkx1, bkPeak, bkZR], mats.hardieShake, mats.edgeDark, bkMeta);
  addTriTo(g, [bkx2, bkWallTop, bkz1], [bkx2, yWWall, bkz1], [bkx2, bkPeak, bkZR], mats.hardieShake, mats.edgeDark, bkMeta);
  addTriTo(g, [bkx2, bkWallTop, bkz2], [bkx2, bkPeak, bkZR], [bkx2, yEWall, bkz2], mats.hardieShake, mats.edgeDark, bkMeta);

  // Charcoal ridge cap, side eaves fascia & gable bargeboards
  addBoxTo(g, bxOh1 - 0.04, bxOh2 + 0.04, bkPeak - 0.04, bkPeak + 0.09, bkZR - 0.16, bkZR + 0.16, mats.charcoalFascia, mats.edgeDark, bkMeta);
  addBoxTo(g, bxOh1 - 0.05, bxOh2 + 0.05, yWOh - 0.34, yWOh + 0.05, bzOh1 - 0.06, bzOh1 + 0.10, mats.charcoalFascia, mats.edgeDark, bkMeta);
  addBoxTo(g, bxOh1 - 0.05, bxOh2 + 0.05, yEOh - 0.34, yEOh + 0.05, bzOh2 - 0.10, bzOh2 + 0.06, mats.charcoalFascia, mats.edgeDark, bkMeta);
  for (const bxEnd of [bxOh1, bxOh2]) {
    const bW = makeBeamBetween([bxEnd, yWOh, bzOh1], [bxEnd, bkPeak, bkZR], 0.16, 0.34, mats.charcoalFascia, mats.edgeDark, bkMeta);
    const bE = makeBeamBetween([bxEnd, yEOh, bzOh2], [bxEnd, bkPeak, bkZR], 0.16, 0.34, mats.charcoalFascia, mats.edgeDark, bkMeta);
    if (bW) g.add(bW);
    if (bE) g.add(bE);
  }

  // Crisp framed 2'×4' skylight seated on bulkhead East slope over stair mid-landing (IMG_75)
  const skyMeta = { inspectType: 'roof', title: 'Rooftop Stairwell Skylight (2\'×4\')', detail: 'Double-glazed framed skylight over upper stair mid-landing (IMG_75)' };
  const zSkyBk = 25.40;
  const skyTilt = Math.atan(bkSlope);
  g.add(makeSkylightCurb(2.80, zSkyBk, yAtZ(zSkyBk) + 0.02, 2.00, 4.00, skyTilt, mats, skyMeta));

  return g;
}

/** Build the 1.5-Storey Laneway House 8.5:12 gable roof, West 3:12 shed dormer, East 8:12 gable dormer & skylight. */
function buildLwhRoof(mats, L) {
  const g = new THREE.Group();
  g.name = 'LwhRoof';

  const meta = {
    inspectType: 'roof',
    title: 'Laneway House 8.5:12 Gable Roof (Ridge N–S)',
    detail: 'Peak EL. 222.50\' (+19.10\' world, 20\'-0" above LWH avg grade), 1\'-9" eaves, West 3:12 shed & East 8:12 gable dormers',
  };

  // LWH cladding envelope: X=0..18.58 (East bump X=18.58..20.00 on Z=-38.92..-33.08), Z=-55.58..-33.08
  const zW = -55.58;
  const zE = -33.08;
  const zRidge = (zW + zE) * 0.5;          // -44.33'
  const halfSpan = (zE - zW) * 0.5;        // 11.25'
  const pitch = 8.5 / 12;                  // 0.708333...
  const yPeak = L.lwhRoofPeak;             // 19.10'
  const yPlate = yPeak - halfSpan * pitch; // 11.13125' (= 8.77 + 2.36125' EXACT!)
  const oh = 1.75;                         // 1'-9" TYP main eaves

  const xMin = -oh;                        // -1.75
  const xMaxMain = 18.58 + oh;             // 20.33
  const xMaxBump = 20.00 + oh;             // 21.75 (East bump gable return)
  const zEaveW = zW - oh;                  // -57.33
  const zEaveE = zE + oh;                  // -31.33
  const yEave = yPlate - oh * pitch;       // 9.8917'

  // 1. Main 8.5:12 Gable Roof Slopes (ridge running North-South = along X!)
  // West (Lane) slope (-Z normal) — cut cleanly around recessed upper deck pocket (x=0.81..9.90, z=-57.33..-52.42)
  const dX1 = 0.81, dX2 = 9.90, dZBack = -52.42;
  const yDeckBack = yPeak - (zRidge - dZBack) * pitch; // 13.37'
  addPlaneTo(g, [dX1, yEave, zEaveW], [xMin, yEave, zEaveW], [xMin, yPeak, zRidge], [dX1, yPeak, zRidge], mats.roofShingle, mats.edgeDark, meta);          // South cheek strip
  addPlaneTo(g, [xMaxMain, yEave, zEaveW], [dX2, yEave, zEaveW], [dX2, yPeak, zRidge], [xMaxMain, yPeak, zRidge], mats.roofShingle, mats.edgeDark, meta);  // North stair strip
  addPlaneTo(g, [dX2, yDeckBack, dZBack], [dX1, yDeckBack, dZBack], [dX1, yPeak, zRidge], [dX2, yPeak, zRidge], mats.roofShingle, mats.edgeDark, meta);    // Behind shed dormer
  // East (Garden) slope (+Z normal)
  addPlaneTo(g, [xMin, yEave, zEaveE], [xMaxMain, yEave, zEaveE], [xMaxMain, yPeak, zRidge], [xMin, yPeak, zRidge], mats.roofShingle, mats.edgeDark, meta);

  // Coplanar East bump-out gable return extension (X: 20.33..21.75, Z: -39.50..-31.33, IMG_07!)
  const zBumpStart = -39.50;
  const yBumpTop = yPeak - (zBumpStart - zRidge) * pitch; // 15.68'
  addPlaneTo(g, [xMaxMain, yEave, zEaveE], [xMaxBump, yEave, zEaveE], [xMaxBump, yBumpTop, zBumpStart], [xMaxMain, yBumpTop, zBumpStart], mats.roofShingle, mats.edgeDark, meta);
  // East bump triangular gable end return (X: 19.6..20.0)
  addTriTo(g, [20.00, yPlate - 0.15, zE], [20.00, yPlate - 0.15, -38.92], [20.00, yPeak - (-38.92 - zRidge) * pitch, -38.92], mats.exteriorHardie, mats.edgeDark, meta);

  // 2. Triangular exteriorHardie gable end walls closing South (X=0) & North (X=18.58)
  g.add(makeXGableWall(0.00, 0.50, zW, zE, yPlate - 0.15, zRidge, yPeak, mats.exteriorHardie, mats.edgeDark, meta));
  g.add(makeXGableWall(18.08, 18.58, zW, zE, yPlate - 0.15, zRidge, yPeak, mats.exteriorHardie, mats.edgeDark, meta));

  // 3. Underside lwhSoffit along West/East eaves (split around West recessed deck!) & South/North rakes
  const sH = 0.12;
  addBoxTo(g, xMin, dX1, yEave - sH, yEave, zEaveW, zW, mats.lwhSoffit, null, meta, false);
  addBoxTo(g, dX2, xMaxMain, yEave - sH, yEave, zEaveW, zW, mats.lwhSoffit, null, meta, false);
  addBoxTo(g, xMin, xMaxBump, yEave - sH, yEave, zE, zEaveE, mats.lwhSoffit, null, meta, false);
  // Sloped rake soffits along South (X=-1.75..0) and North (X=18.58..20.33)
  addPlaneTo(g, [xMin, yEave - sH, zEaveW], [0.00, yEave - sH, zEaveW], [0.00, yPeak - sH, zRidge], [xMin, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);
  addPlaneTo(g, [0.00, yEave - sH, zEaveE], [xMin, yEave - sH, zEaveE], [xMin, yPeak - sH, zRidge], [0.00, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);
  addPlaneTo(g, [18.58, yEave - sH, zEaveW], [xMaxMain, yEave - sH, zEaveW], [xMaxMain, yPeak - sH, zRidge], [18.58, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);
  addPlaneTo(g, [xMaxMain, yEave - sH, zEaveE], [18.58, yEave - sH, zEaveE], [18.58, yPeak - sH, zRidge], [xMaxMain, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);

  // 4. Charcoal fascias (split cleanly around West recessed deck pocket), bargeboards, ridge cap & downspouts (IMG_08)
  const fh = 0.72;
  addBoxTo(g, xMin - 0.06, dX1, yEave - fh, yEave + 0.06, zEaveW - 0.08, zEaveW + 0.12, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, dX2, xMaxMain + 0.06, yEave - fh, yEave + 0.06, zEaveW - 0.08, zEaveW + 0.12, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xMin - 0.06, xMaxBump + 0.06, yEave - fh, yEave + 0.06, zEaveE - 0.12, zEaveE + 0.08, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xMin - 0.06, xMaxMain + 0.06, yPeak - 0.06, yPeak + 0.10, zRidge - 0.18, zRidge + 0.18, mats.charcoalFascia, mats.edgeDark, meta);
  const bargeEdges = [
    [[xMin, yEave, zEaveW], [xMin, yPeak, zRidge]],
    [[xMin, yEave, zEaveE], [xMin, yPeak, zRidge]],
    [[xMaxMain, yEave, zEaveW], [xMaxMain, yPeak, zRidge]],
    [[xMaxMain, yEave, zEaveE], [xMaxMain, yPeak, zRidge]],
    [[xMaxBump, yEave, zEaveE], [xMaxBump, yBumpTop, zBumpStart]],
  ];
  for (const [pA, pB] of bargeEdges) {
    const bm = makeBeamBetween(pA, pB, 0.16, 0.62, mats.charcoalFascia, mats.edgeDark, meta);
    if (bm) g.add(bm);
  }
  // West (Lane) corner light-grey downspouts matching IMG_08
  addDownspout(g, 0.12, zW - 0.14, -0.70, yEave - 0.15, 0, -1, mats, meta);
  addDownspout(g, 18.46, zW - 0.14, -0.70, yEave - 0.15, 0, -1, mats, meta);
  addDownspout(g, 19.95, zE + 0.14, -0.50, yEave - 0.15, 0, +1, mats, meta);

  // 5. West (Lane) 3:12 Shed Dormer aligned to laneway.js (x=0.81..10.65, front z=-52.42 recessed behind West deck, IMG_08)
  const sdMeta = { inspectType: 'roof', title: 'LWH West Shed Dormer (3:12)', detail: 'Aligned to West dormer walls over 6068SG deck slider, 1\'-0" overhang (IMG_08)' };
  const sdX1 = 0.81;
  const sdX2 = 10.65;
  const sdOh = 1.00;
  const sdZFront = -52.42;        // matches lwh_u_wdorm_front outer face
  const sdZOh = sdZFront - sdOh;  // -53.42
  const sdYFront = 15.87;         // matches lwh_u_wdorm_front y2 = 8.77 + 7.10
  const sdPitch = 3 / 12;         // 0.25
  const sdYO = sdYFront - sdOh * sdPitch;
  // Intersect 3:12 shed slope with 8.5:12 main slope
  const sdYMainAtFront = yPlate + (sdZFront - zW) * pitch; // 13.37'
  const sdDz = (sdYFront - sdYMainAtFront) / (pitch - sdPitch);
  const sdZBack = Math.min(zRidge, sdZFront + sdDz);
  const sdYBack = sdYFront + (sdZBack - sdZFront) * sdPitch;

  // Shed roof top (outward -Z / +Y) & underside soffit
  addPlaneTo(g, [sdX2 + sdOh, sdYO, sdZOh], [sdX1 - sdOh, sdYO, sdZOh], [sdX1 - sdOh, sdYBack, sdZBack], [sdX2 + sdOh, sdYBack, sdZBack], mats.roofShingle, mats.edgeDark, sdMeta);
  addPlaneTo(g, [sdX1 - sdOh, sdYO - 0.12, sdZOh], [sdX2 + sdOh, sdYO - 0.12, sdZOh], [sdX2 + sdOh, sdYBack - 0.12, sdZBack], [sdX1 - sdOh, sdYBack - 0.12, sdZBack], mats.lwhSoffit, null, sdMeta);
  // Shed fascia & cheek rakes
  addBoxTo(g, sdX1 - sdOh - 0.05, sdX2 + sdOh + 0.05, sdYO - 0.42, sdYO + 0.05, sdZOh - 0.06, sdZOh + 0.10, mats.charcoalFascia, mats.edgeDark, sdMeta);
  const sdL = makeBeamBetween([sdX1 - sdOh, sdYO, sdZOh], [sdX1 - sdOh, sdYBack, sdZBack], 0.14, 0.38, mats.charcoalFascia, mats.edgeDark, sdMeta);
  const sdR = makeBeamBetween([sdX2 + sdOh, sdYO, sdZOh], [sdX2 + sdOh, sdYBack, sdZBack], 0.14, 0.38, mats.charcoalFascia, mats.edgeDark, sdMeta);
  if (sdL) g.add(sdL);
  if (sdR) g.add(sdR);
  // Triangular exteriorHardie cheek walls closing shed dormer sides above main slope
  addTriTo(g, [sdX1, sdYMainAtFront, sdZFront], [sdX1, sdYBack, sdZBack], [sdX1, sdYFront, sdZFront], mats.exteriorHardie, mats.edgeDark, sdMeta);
  addTriTo(g, [sdX2, sdYMainAtFront, sdZFront], [sdX2, sdYFront, sdZFront], [sdX2, sdYBack, sdZBack], mats.exteriorHardie, mats.edgeDark, sdMeta);

  // 6. East (Garden) 8:12 Gable Dormer aligned to laneway.js (x=8.35..15.15, IMG_07!)
  const gdMeta = { inspectType: 'roof', title: 'LWH East Gable Dormer (8:12)', detail: '6\'-10" wide aligned over Ensuite dormer walls & 3020SG window, 1\'-0" overhang (IMG_07)' };
  const gdX1 = 8.35;
  const gdX2 = 15.15;
  const gdXMid = (gdX1 + gdX2) * 0.5; // 11.75
  const gdOh = 1.00;
  const gdPitch = 8 / 12;
  const gdYPlate = 14.97; // matches lwh_u_edorm_* y2 = 8.77 + 6.20
  const gdYPeak = gdYPlate + ((gdX2 - gdX1) * 0.5) * gdPitch; // 17.237'
  const gdYO = gdYPlate - gdOh * gdPitch;                     // 14.303'
  const gdZFront = zE;              // -33.08
  const gdZOh = gdZFront + gdOh;    // -32.08
  // Intersections with main 8.5:12 East slope
  const gdZPeakBack = zRidge + (yPeak - gdYPeak) / pitch;
  const gdZEaveBack = zRidge + (yPeak - gdYPlate) / pitch;

  // Two pitched gable dormer slopes (South -X / North +X)
  addPlaneTo(g, [gdX1 - gdOh, gdYO, gdZEaveBack], [gdX1 - gdOh, gdYO, gdZOh], [gdXMid, gdYPeak, gdZOh], [gdXMid, gdYPeak, gdZPeakBack], mats.roofShingle, mats.edgeDark, gdMeta);
  addPlaneTo(g, [gdX2 + gdOh, gdYO, gdZOh], [gdX2 + gdOh, gdYO, gdZEaveBack], [gdXMid, gdYPeak, gdZPeakBack], [gdXMid, gdYPeak, gdZOh], mats.roofShingle, mats.edgeDark, gdMeta);
  // Gable face soffit underside & bargeboards
  addPlaneTo(g, [gdX1 - gdOh, gdYO - 0.10, gdZFront], [gdX1 - gdOh, gdYO - 0.10, gdZOh], [gdXMid, gdYPeak - 0.10, gdZOh], [gdXMid, gdYPeak - 0.10, gdZFront], mats.lwhSoffit, null, gdMeta);
  addPlaneTo(g, [gdX2 + gdOh, gdYO - 0.10, gdZOh], [gdX2 + gdOh, gdYO - 0.10, gdZFront], [gdXMid, gdYPeak - 0.10, gdZFront], [gdXMid, gdYPeak - 0.10, gdZOh], mats.lwhSoffit, null, gdMeta);
  const gdBL = makeBeamBetween([gdX1 - gdOh, gdYO, gdZOh], [gdXMid, gdYPeak, gdZOh], 0.16, 0.42, mats.charcoalFascia, mats.edgeDark, gdMeta);
  const gdBR = makeBeamBetween([gdX2 + gdOh, gdYO, gdZOh], [gdXMid, gdYPeak, gdZOh], 0.16, 0.42, mats.charcoalFascia, mats.edgeDark, gdMeta);
  if (gdBL) g.add(gdBL);
  if (gdBR) g.add(gdBR);
  addBoxTo(g, gdXMid - 0.12, gdXMid + 0.12, gdYPeak - 0.04, gdYPeak + 0.08, gdZPeakBack, gdZOh, mats.charcoalFascia, mats.edgeDark, gdMeta);
  addBoxTo(g, gdX1 - gdOh - 0.05, gdX1 - gdOh + 0.10, gdYO - 0.34, gdYO + 0.05, gdZEaveBack, gdZOh, mats.charcoalFascia, mats.edgeDark, gdMeta);
  addBoxTo(g, gdX2 + gdOh - 0.10, gdX2 + gdOh + 0.05, gdYO - 0.34, gdYO + 0.05, gdZEaveBack, gdZOh, mats.charcoalFascia, mats.edgeDark, gdMeta);
  // Triangular East gable face & side cheek walls (exteriorHardie, outward CCW normals)
  addTriTo(g, [gdX1, gdYPlate - 0.10, gdZFront], [gdX2, gdYPlate - 0.10, gdZFront], [gdXMid, gdYPeak, gdZFront], mats.exteriorHardie, mats.edgeDark, gdMeta);
  addTriTo(g, [gdX1, gdYPlate, gdZFront], [gdX1, gdYPeak, gdZPeakBack], [gdX1, gdYPlate, gdZEaveBack], mats.exteriorHardie, mats.edgeDark, gdMeta);
  addTriTo(g, [gdX2, gdYPlate, gdZFront], [gdX2, gdYPlate, gdZEaveBack], [gdX2, gdYPeak, gdZPeakBack], mats.exteriorHardie, mats.edgeDark, gdMeta);

  // 7. Skylight (2'×4') on West (Lane) roof slope over stair landing (IMG_08!)
  const skyMeta = { inspectType: 'roof', title: 'LWH West Roof Skylight (2\'×4\')', detail: 'Framed skylight on lane-facing 8.5:12 roof slope over stair landing (IMG_08)' };
  const zSky = -49.50;
  const ySky = yPeak - (zRidge - zSky) * pitch; // 15.44'
  const tiltX = -Math.atan(pitch); // West slope rises toward +Z (ridge at -44.33)
  g.add(makeSkylightCurb(14.00, zSky, ySky + 0.03, 2.00, 4.00, tiltX, mats, skyMeta));

  return g;
}

export function buildRoof(roofSpec, mats) {
  void roofSpec;
  const root = new THREE.Group();
  root.name = 'RoofAssembly';
  const L = PROJECT.levels;

  const mainRoof = buildMainRoof(mats, L);
  const lwhRoof = buildLwhRoof(mats, L);
  root.add(mainRoof, lwhRoof);

  return root;
}
