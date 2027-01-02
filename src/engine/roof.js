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

/** Build the Main House stepped-eave hip roof, rear 9:12 parapet slopes, tall front double-hip, rear porch roof & front canopy. */
function buildMainRoof(mats, L) {
  const g = new THREE.Group();
  g.name = 'MainRoof';

  const meta = {
    inspectType: 'roof',
    title: 'Main House Stepped-Eave Hip Roof (008 WD p03/p04/p05)',
    detail: 'Rear eave 23.40\' straight 9:12 to 26.15\' parapet; Front eave 24.15\' w/ 3\'-0" 6:12 skirt to 25.66\' & 9:12 to 30.56\' peak; 1\'-4" drip + 5" gutter (1\'-9" TYP)',
  };

  // Exact AutoCAD vector-extracted coordinates from source/MAIN_ROOF_SPEC.json
  const yEaveRear  = 23.403; // rear/main eave shingle drip edge (over 8'-0" ceiling)
  const yParTop    = 26.150; // rear parapet shingle top (straight 9:12, NO 6:12 skirt)
  const yEaveFront = 24.150; // front/East tall hip eave (= rooftopDeck height, over 9'-0" ceiling)
  const yBreak     = 25.657; // 3'-0" 6:12 skirt break line on tall front hip
  const yPeak      = 30.563; // exact ridge peak (0.16" from 30.55' callout)

  // Overhang resolution (CONFLICT-01): 1'-4" shingle/fascia drip (28'-10" W) + 5" gutter lip (1'-9" TYP)
  const xS = -1.333, xN = 27.500;
  const xGutS = -1.753, xGutN = 27.913;
  const gutW = 0.42; // 5" outer metal gutter projection beyond drip edge

  // Stepped outer eave polygon (shingle/fascia drip edge) & exact two-level eave jog Z coords
  const zRearS = 0.667;   // SW rear south edge (2'-0" step at X = 12.167')
  const zRearN = -1.333;  // NW rear north edge
  const xStepW = 12.167;  // West rear step X
  const zFrontS = 36.313; // SE front south edge (1'-6" step at X = 8.413')
  const zFrontN = 37.813; // NE front north bump edge
  const xStepE = 8.413;   // East front step X
  const zJogS = 25.940;   // South eave 9" vertical jog Z (p04 rear ends 25.853', front starts 26.020', at skylight start)
  const zJogN = 26.313;   // North eave 9" vertical jog Z & tall front hip deck-facing back wall (p03 & p04 North)
  const zSkyBack = 25.740; // West edge of South 9:12 tall slope supporting full 2'x4' skylight curb

  // Rear low-hip outer shingle top (at yParTop = 26.150', straight 9:12 from yEaveRear)
  const tXS = 2.333;
  const tXN = 23.833;
  const tZRS = 4.333;
  const tZRN = 2.333;
  const tXStepW = 13.000; // deck NW step outer edge alignment

  // ---------------------------------------------------------------------------
  // 1. REAR / MAIN LOW-HIP PARAPET ZONE (Straight 9:12, NO 6:12 skirt!)
  //    eaveY = 23.403' -> topY = 26.150' (run 3.667', rise 2.750')
  // ---------------------------------------------------------------------------
  // West rear SW slope (facing -Z, +Y)
  addPlaneTo(g, [xStepW, yEaveRear, zRearS], [xS, yEaveRear, zRearS], [tXS, yParTop, tZRS], [tXStepW, yParTop, tZRS], mats.roofShingle, mats.edgeDark, meta);
  // West rear NW slope (facing -Z, +Y)
  addPlaneTo(g, [xN, yEaveRear, zRearN], [xStepW, yEaveRear, zRearN], [tXStepW, yParTop, tZRN], [tXN, yParTop, tZRN], mats.roofShingle, mats.edgeDark, meta);
  // West rear step cheek slope (facing -X, +Y, closing the 2'-0" step at X = 12.167')
  addPlaneTo(g, [xStepW, yEaveRear, zRearN], [xStepW, yEaveRear, zRearS], [tXStepW, yParTop, tZRS], [tXStepW, yParTop, tZRN], mats.roofShingle, mats.edgeDark, meta);
  // South rear parapet hip slope (facing -X, +Y, from Z=zRearS to Z=zJogS)
  addPlaneTo(g, [xS, yEaveRear, zRearS], [xS, yEaveRear, zJogS], [tXS, yParTop, zJogS], [tXS, yParTop, tZRS], mats.roofShingle, mats.edgeDark, meta);
  // North rear parapet hip slope (facing +X, +Y, from Z=zRearN to Z=zJogN)
  addPlaneTo(g, [xN, yEaveRear, zJogN], [xN, yEaveRear, zRearN], [tXN, yParTop, tZRN], [tXN, yParTop, zJogN], mats.roofShingle, mats.edgeDark, meta);

  // ---------------------------------------------------------------------------
  // 2. FRONT / EAST TRUE TWO-SECTION HIPPED ROOF (ZERO vertical cheek!)
  //    eaveY = 24.150' -> 3'-0" 6:12 skirt -> yBreak = 25.657' -> 9:12 -> yPeak = 30.563'
  //    NE hip centered symmetrically over 2F bay window at X = 17.953' (peak [17.953, 30.563, 28.273])
  //    SE hip intersects NE South-facing slope along exact 45-deg valley line:
  //      [8.413, 24.150, 36.313] -> [11.413, 25.657, 33.313] -> [17.953, 30.563, 26.773]
  // ---------------------------------------------------------------------------
  const bxS = 1.667;      // xS + 3.000
  const bxN = 24.500;     // xN - 3.000
  const bxStepE = 11.413; // xStepE + 3.000 (exact valley & NE-left-hip 6:12/9:12 break X)
  const bzES = 33.313;    // zFrontS - 3.000
  const bzEN = 34.813;    // zFrontN - 3.000

  // Exact ridge & hip peak coordinates from MAIN_ROOF_SPEC.json
  const zRidgeNE = 28.273;
  const rxNE = 17.953;    // NE pyramidal hip peak X (centered over 2F bay window X=17.94')
  const zRidgeSE = 26.773;
  const rxSE = 8.207;     // SE corner hip apex X (1.667 + 6.540 = 8.207)

  // 2a. Outer 3'-0" flared skirt @ 6:12 pitch (yEaveFront = 24.150 -> yBreak = 25.657)
  // SE East front skirt (+Z, +Y) — right edge is exact 45-deg valley skirt line
  addPlaneTo(g, [xS, yEaveFront, zFrontS], [xStepE, yEaveFront, zFrontS], [bxStepE, yBreak, bzES], [bxS, yBreak, bzES], mats.roofShingle, mats.edgeDark, meta);
  // NE South-facing (-X, +Y) skirt between 45-deg valley and NE left hip (replaces old fake vertical cheek!)
  addPlaneTo(g, [xStepE, yEaveFront, zFrontS], [xStepE, yEaveFront, zFrontN], [bxStepE, yBreak, bzEN], [bxStepE, yBreak, bzES], mats.roofShingle, mats.edgeDark, meta);
  // NE East front bump skirt (+Z, +Y) — left edge is NE left hip, right edge is NE right hip
  addPlaneTo(g, [xStepE, yEaveFront, zFrontN], [xN, yEaveFront, zFrontN], [bxN, yBreak, bzEN], [bxStepE, yBreak, bzEN], mats.roofShingle, mats.edgeDark, meta);
  // South tall hip skirt (-X, +Y, Z = zJogS .. zFrontS)
  addPlaneTo(g, [xS, yEaveFront, zJogS], [xS, yEaveFront, zFrontS], [bxS, yBreak, bzES], [bxS, yBreak, zJogS], mats.roofShingle, mats.edgeDark, meta);
  // North tall hip skirt (+X, +Y, Z = zJogN .. zFrontN)
  addPlaneTo(g, [xN, yEaveFront, zFrontN], [xN, yEaveFront, zJogN], [bxN, yBreak, zJogN], [bxN, yBreak, bzEN], mats.roofShingle, mats.edgeDark, meta);

  // 2b. Upper 9:12 hip planes (yBreak = 25.657 -> yPeak = 30.563)
  // SE East front upper trapezoid (+Z, +Y) — right edge is exact 45-deg upper valley line
  addPlaneTo(g, [bxS, yBreak, bzES], [bxStepE, yBreak, bzES], [rxNE, yPeak, zRidgeSE], [rxSE, yPeak, zRidgeSE], mats.roofShingle, mats.edgeDark, meta);
  // NE South-facing (-X, +Y) upper parallelogram between 45-deg valley and NE left hip
  addPlaneTo(g, [bxStepE, yBreak, bzES], [bxStepE, yBreak, bzEN], [rxNE, yPeak, zRidgeNE], [rxNE, yPeak, zRidgeSE], mats.roofShingle, mats.edgeDark, meta);
  // NE East front upper triangle (+Z, +Y, symmetrically centered over bay window at X = 17.953')
  addTriTo(g, [bxStepE, yBreak, bzEN], [bxN, yBreak, bzEN], [rxNE, yPeak, zRidgeNE], mats.roofShingle, mats.edgeDark, meta);
  // South 9:12 hip slope (-X, +Y, Z = zSkyBack .. bzES) — carries the 2'x4' skylight over stairwell
  addPlaneTo(g, [bxS, yBreak, zSkyBack], [bxS, yBreak, bzES], [rxSE, yPeak, zRidgeSE], [rxSE, yPeak, zSkyBack], mats.roofShingle, mats.edgeDark, meta);
  // North 9:12 hip slope (+X, +Y, Z = zJogN .. bzEN)
  addPlaneTo(g, [bxN, yBreak, bzEN], [bxN, yBreak, zJogN], [rxNE, yPeak, zJogN], [rxNE, yPeak, zRidgeNE], mats.roofShingle, mats.edgeDark, meta);

  // 2c. Top flat cap & vertical deck-facing back parapet wall sealing tall front hip at Z = zJogN (26.313')
  // Flat ridge cap closing the 5.5" (0.46') strip between Z=zJogN (26.313) and zRidgeSE (26.773) at yPeak
  addPlaneTo(g, [rxSE, yPeak, zRidgeSE], [rxNE, yPeak, zRidgeSE], [rxNE, yPeak, zJogN], [rxSE, yPeak, zJogN], mats.charcoalFascia, mats.edgeDark, meta);
  // Vertical deck-facing back wall at Z = zJogN (facing -Z toward rooftop deck)
  addPlaneTo(g, [rxNE, yParTop, zJogN], [rxSE, yParTop, zJogN], [rxSE, yPeak, zJogN], [rxNE, yPeak, zJogN], mats.exteriorHardie, mats.edgeDark, meta);
  addTriTo(g, [tXN, yParTop, zJogN], [rxNE, yParTop, zJogN], [rxNE, yPeak, zJogN], mats.exteriorHardie, mats.edgeDark, meta);
  // South stairwell closure at Z = zSkyBack (25.740) & short return at X = rxSE (zSkyBack..zJogN)
  addTriTo(g, [rxSE, yParTop, zSkyBack], [tXS, yParTop, zSkyBack], [rxSE, yPeak, zSkyBack], mats.exteriorHardie, mats.edgeDark, meta);
  addPlaneTo(g, [rxSE, yParTop, zJogN], [rxSE, yParTop, zSkyBack], [rxSE, yPeak, zSkyBack], [rxSE, yPeak, zJogN], mats.exteriorHardie, mats.edgeDark, meta);

  // Charcoal ridge caps along SE N–S ridge (Z=26.773) & NE E–W ridge (X=17.953)
  addBoxTo(g, rxSE - 0.08, rxNE + 0.08, yPeak - 0.04, yPeak + 0.10, zRidgeSE - 0.18, zRidgeSE + 0.18, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, rxNE - 0.18, rxNE + 0.18, yPeak - 0.04, yPeak + 0.10, zJogN - 0.06, zRidgeNE + 0.08, mats.charcoalFascia, mats.edgeDark, meta);

  // ---------------------------------------------------------------------------
  // 3. SOUTH VAULTED STAIRWELL ROOF (9:12 pitch, Z = 18.26..zSkyBack, flat edge Y = 27.657')
  //    Replaces old stub bulkhead box/flat cap from floor3_rooftop.js (008 WD p05 Section A-A)
  // ---------------------------------------------------------------------------
  const vaultMeta = {
    inspectType: 'roof',
    title: 'South Vaulted Stairwell Enclosure (9:12)',
    detail: '008 WD p05 Section A-A: 9:12 vaulted roof over open stairwell & 3068SG door, top flat edge Y = 27.66\' (8\'-0 1/8" head clearance)',
  };
  const yVaultEdge = 27.657;
  const xVaultTop = 4.342; // exact 9:12 coplanar with South roof: 2.333 + (27.657 - 26.150) / 0.75 = 4.342'
  addPlaneTo(g, [tXS, yParTop, 18.26], [tXS, yParTop, zSkyBack], [xVaultTop, yVaultEdge, zSkyBack], [xVaultTop, yVaultEdge, 18.26], mats.roofShingle, mats.edgeDark, vaultMeta);
  addBoxTo(g, xVaultTop - 0.06, 5.42, yVaultEdge - 0.18, yVaultEdge + 0.06, 18.24, zSkyBack, mats.charcoalFascia, mats.edgeDark, vaultMeta);
  // Triangular closure capping the West side of the vaulted stair shaft at Z = 18.26
  addTriTo(g, [tXS, yParTop, 18.26], [xVaultTop, yParTop, 18.26], [xVaultTop, yVaultEdge, 18.26], mats.exteriorHardie, mats.edgeDark, vaultMeta);

  // ---------------------------------------------------------------------------
  // 4. HONEY CEDAR T&G SOFFITS UNDER ALL STEPPED EAVES + BAY SOFFIT
  //    Exact p04 soffit bottom datums: rear 22.570', front 23.317' (9" jog at zJogS & zJogN)
  // ---------------------------------------------------------------------------
  const sofH = 0.14;
  const sofBotRear = 22.570;  // exact p04 rear eave fascia/soffit bottom
  const sofBotFront = 23.317; // exact p04 front eave fascia/soffit bottom (+9" jog)
  // Rear low-eave soffits (bottom Y = 22.570')
  addBoxTo(g, xS, 0.00, sofBotRear, sofBotRear + sofH, zRearS, zJogS, mats.cedarSoffit, null, meta, false);          // South rear eave
  addBoxTo(g, 26.17, xN, sofBotRear, sofBotRear + sofH, zRearN, zJogN, mats.cedarSoffit, null, meta, false);         // North rear eave
  addBoxTo(g, 0.00, xStepW, sofBotRear, sofBotRear + sofH, zRearS, 2.00, mats.cedarSoffit, null, meta, false);       // West SW rear eave
  addBoxTo(g, xStepW, 26.17, sofBotRear, sofBotRear + sofH, zRearN, 0.00, mats.cedarSoffit, null, meta, false);      // West NW rear eave
  // Front tall-eave soffits (bottom Y = 23.317')
  addBoxTo(g, xS, 0.00, sofBotFront, sofBotFront + sofH, zJogS, zFrontS, mats.cedarSoffit, null, meta, false);       // South front eave
  addBoxTo(g, 26.17, xN, sofBotFront, sofBotFront + sofH, zJogN, zFrontN, mats.cedarSoffit, null, meta, false);      // North front eave
  addBoxTo(g, 0.00, xStepE, sofBotFront, sofBotFront + sofH, 34.83, zFrontS, mats.cedarSoffit, null, meta, false);   // SE front eave
  addBoxTo(g, xStepE, 26.17, sofBotFront, sofBotFront + sofH, 36.50, zFrontN, mats.cedarSoffit, null, meta, false);  // NE front eave

  // Vertical 9" charcoal eave-jog return boards closing the step between rear (22.570..23.403) & front (23.317..24.150)
  addBoxTo(g, xS - 0.06, 0.00, sofBotRear, yEaveFront + 0.04, zJogS - 0.08, zJogS + 0.08, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, 26.17, xN + 0.06, sofBotRear, yEaveFront + 0.04, zJogN - 0.08, zJogN + 0.08, mats.charcoalFascia, mats.edgeDark, meta);

  // Front upper bay bump-out underside cedar soffit + charcoal skirt + 3 brackets (IMG_03)
  const baySoffitMeta = { inspectType: 'roof', title: 'Upper Bay Bump-Out Cedar Soffit', detail: 'Honey stained T&G cedar w/ warm recessed pot lights & 3 brackets (IMG_03)' };
  addBoxTo(g, 13.55, 22.33, L.upperFloor - 0.20, L.upperFloor - 0.04, 36.45, 38.05, mats.cedarSoffit, mats.edgeDark, baySoffitMeta, true);
  addBoxTo(g, 13.49, 22.39, L.upperFloor - 0.34, L.upperFloor - 0.18, 36.42, 38.10, mats.charcoalFascia, mats.edgeDark, baySoffitMeta, true);
  for (const bkx of [14.40, 17.94, 21.48]) {
    addBoxTo(g, bkx - 0.14, bkx + 0.14, L.upperFloor - 1.05, L.upperFloor - 0.20, 36.48, 36.74, mats.charcoalTrim, mats.edgeDark, baySoffitMeta);
    const bDiag = makeBeamBetween([bkx, L.upperFloor - 0.95, 36.56], [bkx, L.upperFloor - 0.24, 37.88], 0.18, 0.20, mats.charcoalTrim, mats.edgeDark, baySoffitMeta);
    if (bDiag) g.add(bDiag);
  }
  // Subtle recessed warm pot-light glow discs along front eave & bay soffit
  const potPositions = [
    [5.25, sofBotFront - 0.02, 35.60], [12.00, sofBotFront - 0.02, 37.10], [22.80, sofBotFront - 0.02, 37.10],
    [15.80, L.upperFloor - 0.36, 37.35], [20.08, L.upperFloor - 0.36, 37.35],
  ];
  for (const [lx, ly, lz] of potPositions) {
    addBoxTo(g, lx - 0.18, lx + 0.18, ly - 0.02, ly + 0.02, lz - 0.18, lz + 0.18, mats.lampGlow, null, meta, false);
  }
  // Decorative charcoal kneebraces under front main eave (5 brackets matching IMG_03)
  for (const kx of [0.25, 5.25, 10.60, 19.48, 25.85]) {
    const braceZ = kx < xStepE ? 34.90 : 36.58;
    addBoxTo(g, kx - 0.12, kx + 0.12, sofBotFront - 1.15, sofBotFront, braceZ - 0.12, braceZ + 0.12, mats.charcoalTrim, mats.edgeDark, meta);
    const diag = makeBeamBetween([kx, sofBotFront - 1.05, braceZ], [kx, sofBotFront - 0.08, braceZ + 1.05], 0.20, 0.22, mats.charcoalTrim, mats.edgeDark, meta);
    if (diag) g.add(diag);
  }

  // ---------------------------------------------------------------------------
  // 5. CHARCOAL 2x10 FASCIA (AT DRIP EDGE, 10" HIGH) + 5" OUTER METAL GUTTER LIP (1'-9" TYP)
  //    ALL jog cleanly by 9" at zJogS (25.940') on South & zJogN (26.313') on North!
  // ---------------------------------------------------------------------------
  const ft = 0.16;
  // Rear low-eave fascia (Y = 22.570 .. 23.403)
  addBoxTo(g, xS - 0.06, xS + ft, sofBotRear, yEaveRear + 0.04, zRearS - 0.06, zJogS, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xN - ft, xN + 0.06, sofBotRear, yEaveRear + 0.04, zRearN - 0.06, zJogN, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xS - 0.06, xStepW + 0.06, sofBotRear, yEaveRear + 0.04, zRearS - 0.06, zRearS + ft, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xStepW - 0.06, xStepW + ft, sofBotRear, yEaveRear + 0.04, zRearN - 0.06, zRearS + 0.06, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xStepW - 0.06, xN + 0.06, sofBotRear, yEaveRear + 0.04, zRearN - 0.06, zRearN + ft, mats.charcoalFascia, mats.edgeDark, meta);
  // Front tall-eave fascia (Y = 23.317 .. 24.150)
  addBoxTo(g, xS - 0.06, xS + ft, sofBotFront, yEaveFront + 0.04, zJogS, zFrontS + 0.06, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xN - ft, xN + 0.06, sofBotFront, yEaveFront + 0.04, zJogN, zFrontN + 0.06, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xS - 0.06, xStepE + 0.06, sofBotFront, yEaveFront + 0.04, zFrontS - ft, zFrontS + 0.06, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xStepE - ft, xStepE + 0.06, sofBotFront, yEaveFront + 0.04, zFrontS - 0.06, zFrontN + 0.06, mats.charcoalFascia, mats.edgeDark, meta);
  addBoxTo(g, xStepE - 0.06, xN + 0.06, sofBotFront, yEaveFront + 0.04, zFrontN - ft, zFrontN + 0.06, mats.charcoalFascia, mats.edgeDark, meta);

  // 5" outer metal gutter lip extending to -1.753..27.913 (1'-9" TYP past cladding)
  // Exact p04 gutter bottoms: rear 22.817', front 23.570'
  const gutBotRear = 22.817;
  const gutBotFront = 23.570;
  addBoxTo(g, xGutS, xS, gutBotRear, yEaveRear + 0.02, zRearS - gutW, zJogS, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xN, xGutN, gutBotRear, yEaveRear + 0.02, zRearN - gutW, zJogN, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xGutS, xStepW + 0.02, gutBotRear, yEaveRear + 0.02, zRearS - gutW, zRearS, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xStepW, xGutN, gutBotRear, yEaveRear + 0.02, zRearN - gutW, zRearN, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xGutS, xS, gutBotFront, yEaveFront + 0.02, zJogS, zFrontS + gutW, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xN, xGutN, gutBotFront, yEaveFront + 0.02, zJogN, zFrontN + gutW, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xGutS, xStepE + 0.02, gutBotFront, yEaveFront + 0.02, zFrontS, zFrontS + gutW, mats.gutterGrey, mats.edgeDark, meta, false);
  addBoxTo(g, xStepE, xGutN, gutBotFront, yEaveFront + 0.02, zFrontN, zFrontN + gutW, mats.gutterGrey, mats.edgeDark, meta, false);

  // ---------------------------------------------------------------------------
  // 6. LIGHT GREY SIDE & REAR DOWNSPOUTS ONLY (NO front downpipes!)
  // ---------------------------------------------------------------------------
  const dsMeta = { inspectType: 'roof', title: 'Side/Rear Metal Downspout', detail: 'Warm light-grey matching siding (no front downpipes)' };
  addDownspout(g, 26.32, 0.08, -0.45, yEaveRear - 0.20, +1, -1, mats, dsMeta);
  addDownspout(g, -0.16, 2.08, -0.45, yEaveRear - 0.20, -1, -1, mats, dsMeta);
  addDownspout(g, 26.32, 18.20, 0.35, yEaveRear - 0.20, +1, 0, mats, dsMeta);

  // ---------------------------------------------------------------------------
  // 7. SW REAR COVERED PORCH FLAT FASCIA CAP & CEDAR SOFFIT UNDER 2ND-FLR BALCONY
  // ---------------------------------------------------------------------------
  const porchMeta = {
    inspectType: 'roof',
    title: 'SW Rear Covered Porch Soffit & Fascia',
    detail: 'Clean dark charcoal fascia directly under 2nd-flr Master balcony deck; honey cedar T&G ceiling soffit (IMG_06 / IMG_09)',
  };
  const px1 = -0.10, px2 = 13.60, pz1 = -4.60, pz2 = 2.00;
  const pSoffit = L.mainCeiling + 0.02;
  addBoxTo(g, px1, px2, pSoffit - 0.14, pSoffit, pz1, pz2, mats.cedarSoffit, mats.edgeDark, porchMeta, false);
  addBoxTo(g, px1 - 0.05, px2 + 0.05, pSoffit - 0.26, L.upperFloor - 0.17, pz1 - 0.06, pz1 + 0.12, mats.charcoalFascia, mats.edgeDark, porchMeta);
  addBoxTo(g, px1 - 0.05, px1 + 0.12, pSoffit - 0.26, L.upperFloor - 0.17, pz1 - 0.06, pz2, mats.charcoalFascia, mats.edgeDark, porchMeta);
  addBoxTo(g, px2 - 0.12, px2 + 0.05, pSoffit - 0.26, L.upperFloor - 0.17, pz1 - 0.06, pz2, mats.charcoalFascia, mats.edgeDark, porchMeta);

  // 7b. South Fireplace Cantilever Bump-Out Sloped Shingled Cap (p04 South Elevation!)
  const fpCapMeta = { inspectType: 'roof', title: 'South Fireplace Bump-Out Cap', detail: 'Sloped asphalt shingle cap flashing atop 1\'-9" fireplace cantilever' };
  addPlaneTo(g, [-1.92, L.upperFloor - 0.10, 6.10], [-1.92, L.upperFloor - 0.10, 11.96], [0.05, L.upperFloor + 0.72, 11.96], [0.05, L.upperFloor + 0.72, 6.10], mats.roofShingle, mats.edgeDark, fpCapMeta);
  addBoxTo(g, -1.96, -1.86, L.upperFloor - 0.28, L.upperFloor - 0.06, 6.08, 11.98, mats.charcoalFascia, mats.edgeDark, fpCapMeta);

  // 8. SE Front Curved/Arched Entry Canopy (IMG_03)
  buildFrontArchedCanopy(g, L, mats);

  // 9. Exact 2'×4' Frameless Single Glass Dome Skylight (cross-locked to p03 & p04, no frame per user request)
  //    Host: South 9:12 slope (Y = 25.657 + 0.75*(X - 1.667)), Z = 25.80..27.80 (center 26.80),
  //    Y = 26.177..28.497 (center 27.337), X = 2.363..5.456 (center 3.910), slopedLen = 3.87'
  const skyMeta = { inspectType: 'roof', title: 'Rooftop Stairwell Dome Skylight (2\'×4\')', detail: 'Frameless single glass dome on South 9:12 slope (X=2.36..5.46, Y=26.18..28.50, Z=25.80..27.80)' };
  const sSlopeAngleZ = Math.atan(9 / 12); // ~36.87 deg rising toward +X
  const skyY = 27.337;
  const skyX = bxS + (skyY - yBreak) / (9 / 12); // 3.907'
  const skyGrp = new THREE.Group();
  skyGrp.position.set(skyX, skyY + 0.02, 26.800);
  skyGrp.rotation.z = sSlopeAngleZ;
  const domeGeo = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
  domeGeo.scale(3.87 * 0.5, 0.55, 2.00 * 0.5);
  const domeMesh = new THREE.Mesh(domeGeo, mats.rooftopGlass);
  domeMesh.userData = skyMeta;
  skyGrp.add(domeMesh);
  g.add(skyGrp);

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
  // West (Lane) continuous full-width slope (photo override LWHExt_IMG_08.jpg — NO recessed deck cutout!)
  addPlaneTo(g, [xMaxMain, yEave, zEaveW], [xMin, yEave, zEaveW], [xMin, yPeak, zRidge], [xMaxMain, yPeak, zRidge], mats.roofShingle, mats.edgeDark, meta);
  // East (Garden) slope (+Z normal)
  addPlaneTo(g, [xMin, yEave, zEaveE], [xMaxMain, yEave, zEaveE], [xMaxMain, yPeak, zRidge], [xMin, yPeak, zRidge], mats.roofShingle, mats.edgeDark, meta);

  // Coplanar East bump-out gable return extension (X: 20.33..21.75, Z: -39.50..-31.33, IMG_07!)
  const zBumpStart = -39.50;
  const yBumpTop = yPeak - (zBumpStart - zRidge) * pitch; // 15.68'
  addPlaneTo(g, [xMaxMain, yEave, zEaveE], [xMaxBump, yEave, zEaveE], [xMaxBump, yBumpTop, zBumpStart], [xMaxMain, yBumpTop, zBumpStart], mats.roofShingle, mats.edgeDark, meta);
  // East bump triangular gable end return (X: 19.6..20.0)
  addTriTo(g, [20.00, yPlate - 0.15, zE], [20.00, yPlate - 0.15, -38.92], [20.00, yPeak - (-38.92 - zRidge) * pitch, -38.92], mats.exteriorHardie, mats.edgeDark, meta);

  // Coplanar 8.5:12 sloped East entry overhang canopy extending from z=-31.33 (y=9.89) to z=-30.08 (y=9.01), x=-0.40..10.75
  const entOhMeta = { inspectType: 'roof', title: 'LWH East Entry Canopy (8.5:12 Sloped)', detail: 'Coplanar sloped extension over garden entry door with lwhSoffit underside & charcoal fascia' };
  const cX1 = -0.40, cX2 = 10.75;
  const cZ0 = -31.33, cY0 = 9.89;
  const cZ1 = -30.08, cY1 = 9.01;
  const cSof = 0.14;
  addPlaneTo(g, [cX1, cY1, cZ1], [cX2, cY1, cZ1], [cX2, cY0, cZ0], [cX1, cY0, cZ0], mats.roofShingle, mats.edgeDark, entOhMeta);
  addPlaneTo(g, [cX2, cY1 - cSof, cZ1], [cX1, cY1 - cSof, cZ1], [cX1, cY0 - cSof, cZ0], [cX2, cY0 - cSof, cZ0], mats.lwhSoffit, null, entOhMeta);
  addBoxTo(g, cX1 - 0.04, cX2 + 0.04, cY1 - 0.42, cY1 + 0.04, cZ1 - 0.08, cZ1 + 0.08, mats.charcoalFascia, mats.edgeDark, entOhMeta);
  const cBargeL = makeBeamBetween([cX1, cY0, cZ0], [cX1, cY1, cZ1], 0.14, 0.36, mats.charcoalFascia, mats.edgeDark, entOhMeta);
  const cBargeR = makeBeamBetween([cX2, cY0, cZ0], [cX2, cY1, cZ1], 0.14, 0.36, mats.charcoalFascia, mats.edgeDark, entOhMeta);
  if (cBargeL) g.add(cBargeL);
  if (cBargeR) g.add(cBargeR);

  // 2. Triangular exteriorHardie gable end peaks starting at YU+6.50 so North/South upper gable windows are NOT occluded!
  const yGablePeakBase = L.lwhUpperFloor + 6.50; // 15.27' (above WL-U1 & WL-U2 window heads)
  const dzGable = (yPeak - yGablePeakBase) / pitch;
  g.add(makeXGableWall(0.00, 0.50, zRidge - dzGable, zRidge + dzGable, yGablePeakBase, zRidge, yPeak, mats.exteriorHardie, mats.edgeDark, meta));
  g.add(makeXGableWall(18.08, 18.58, zRidge - dzGable, zRidge + dzGable, yGablePeakBase, zRidge, yPeak, mats.exteriorHardie, mats.edgeDark, meta));

  // 3. Underside lwhSoffit along continuous West/East eaves & South/North rakes
  const sH = 0.12;
  addBoxTo(g, xMin, xMaxMain, yEave - sH, yEave, zEaveW, zW, mats.lwhSoffit, null, meta, false);
  addBoxTo(g, xMin, xMaxBump, yEave - sH, yEave, zE, zEaveE, mats.lwhSoffit, null, meta, false);
  // Sloped rake soffits along South (X=-1.75..0) and North (X=18.58..20.33)
  addPlaneTo(g, [xMin, yEave - sH, zEaveW], [0.00, yEave - sH, zEaveW], [0.00, yPeak - sH, zRidge], [xMin, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);
  addPlaneTo(g, [0.00, yEave - sH, zEaveE], [xMin, yEave - sH, zEaveE], [xMin, yPeak - sH, zRidge], [0.00, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);
  addPlaneTo(g, [18.58, yEave - sH, zEaveW], [xMaxMain, yEave - sH, zEaveW], [xMaxMain, yPeak - sH, zRidge], [18.58, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);
  addPlaneTo(g, [xMaxMain, yEave - sH, zEaveE], [18.58, yEave - sH, zEaveE], [18.58, yPeak - sH, zRidge], [xMaxMain, yPeak - sH, zRidge], mats.lwhSoffit, null, meta);

  // 4. Continuous charcoal fascias, bargeboards, ridge cap & downspouts (IMG_08)
  const fh = 0.72;
  addBoxTo(g, xMin - 0.06, xMaxMain + 0.06, yEave - fh, yEave + 0.06, zEaveW - 0.08, zEaveW + 0.12, mats.charcoalFascia, mats.edgeDark, meta);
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

  // 5. West (Lane) 3:12 Shed Dormer aligned to laneway.js (x=0.81..10.65, front z=-52.42 rising cleanly from continuous roof slope, IMG_08)
  const sdMeta = { inspectType: 'roof', title: 'LWH West Shed Dormer (3:12)', detail: 'Aligned over 2-panel horizontal slider window (photo override IMG_08), 1\'-0" overhang' };
  const sdX1 = 0.81;
  const sdX2 = 10.65;
  const sdOh = 1.00;
  const sdZFront = -52.42;
  const sdZOh = sdZFront - sdOh;
  const sdYFront = 17.08;
  const sdPitch = 3 / 12;
  const sdYO = 16.83;
  const sdYMainAtFront = yPlate + (sdZFront - zW) * pitch;
  const sdZBack = -44.33;
  const sdYBack = 19.10;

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

  // 6. East (Garden) 8:12 Gable Dormer aligned flush with main ridge (x=8.30..15.25)
  const gdMeta = { inspectType: 'roof', title: 'LWH East Gable Dormer (8:12)', detail: '6\'-11.4" wide aligned over Ensuite dormer walls & 3020SG window, peak flush with main ridge (IMG_07)' };
  const gdX1 = 8.30;
  const gdX2 = 15.25;
  const gdXMid = (gdX1 + gdX2) * 0.5; // 11.775
  const gdOh = 1.00;
  const gdPitch = 8 / 12;
  const gdYPlate = 16.78;
  const gdYPeak = 19.10; // flush with main ridge
  const gdYO = gdYPlate - gdOh * gdPitch;                     // 16.113'
  const gdZFront = zE;              // -33.08
  const gdZOh = gdZFront + gdOh;    // -32.08
  // Intersections with main 8.5:12 East slope
  const gdZPeakBack = -44.33;
  const gdZEaveBack = -41.06;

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
  g.add(makeSkylightCurb(16.25, zSky, ySky + 0.03, 2.00, 4.00, tiltX, mats, skyMeta));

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
