/**
 * Parametric 3D Architectural Model Builder (Full 3.5-Story House + Marion Ave Streetscape)
 * Supports chamfered sloped slabs, punched walls, multi-axis Andersen windows w/ transoms,
 * animated swing/slider/sectional-overhead doors, glass & metal railings, mansard-hip roof,
 * trees/hedges/bushes, full Marion Ave street & sidewalks, and 5-sheet PDF validation overlays.
 */

import * as THREE from 'three';
import { PROJECT } from '../data/project.js';
import { SITE } from '../data/site.js';

function addEdges(mesh, edgeMat, thresholdAngle = 22) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const line = new THREE.LineSegments(edges, edgeMat);
  line.raycast = () => {};
  mesh.add(line);
  return line;
}

function applyWorldBoxUVs(geo, cx, cy, cz) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) + cx;
    const py = pos.getY(i) + cy;
    const pz = pos.getZ(i) + cz;
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    if (ny > 0.5) uv.setXY(i, px, pz);
    else if (nx > 0.5) uv.setXY(i, pz, py);
    else uv.setXY(i, px, py);
  }
  uv.needsUpdate = true;
}

export function makeBox(x1, x2, y1, y2, z1, z2, mat, edgeMat = null, castShadow = true) {
  const w = Math.abs(x2 - x1);
  const h = Math.abs(y2 - y1);
  const d = Math.abs(z2 - z1);
  if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;
  const cx = (x1 + x2) * 0.5;
  const cy = (y1 + y2) * 0.5;
  const cz = (z1 + z2) * 0.5;
  const geo = new THREE.BoxGeometry(w, h, d);
  const baseMat = Array.isArray(mat) ? mat[0] : mat;
  if (baseMat && baseMat.map && baseMat.userData?.worldUV) applyWorldBoxUVs(geo, cx, cy, cz);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, cy, cz);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

function makePolygonPrism(ptsXZ, y1, y2, mat, edgeMat = null, castShadow = true) {
  const h = y2 - y1;
  if (h <= 1e-4 || ptsXZ.length < 3) return null;
  const shape = new THREE.Shape();
  shape.moveTo(ptsXZ[0][0], -ptsXZ[0][1]);
  for (let i = 1; i < ptsXZ.length; i++) shape.lineTo(ptsXZ[i][0], -ptsXZ[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  if (mat && mat.map && mat.userData?.worldUV) {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getZ(i));
    uv.needsUpdate = true;
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y1;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

/**
 * Create a sloped arbitrary polygon prism (used for chamfered Garage slabs sloping 3" front-to-rear!).
 */
function makeSlopedPolygonSlab(ptsXZ, zFront, zRear, yFront, yRear, thickness, mat, edgeMat = null) {
  // Ensure CCW winding in (x, -z) for Shape triangulation
  const shape = new THREE.Shape();
  shape.moveTo(ptsXZ[0][0], -ptsXZ[0][1]);
  for (let i = 1; i < ptsXZ.length; i++) shape.lineTo(ptsXZ[i][0], -ptsXZ[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  // Shift each vertex Y linearly with Z between zFront (yFront) and zRear (yRear)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const dz = zRear - zFront;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i); // currently in [0, thickness]
    const pz = pos.getZ(i);
    const t = Math.abs(dz) > 1e-5 ? (pz - zFront) / dz : 0;
    const yTop = yFront + (yRear - yFront) * t;
    pos.setY(i, yTop - thickness + py);
    uv.setXY(i, px, pz);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

function makeSlopedSlab(x1, x2, z1, z2, yAtZ1, yAtZ2, thickness, mat, edgeMat = null) {
  const verts = new Float32Array([
    x1, yAtZ1, z1,   x2, yAtZ1, z1,   x2, yAtZ2, z2,   x1, yAtZ2, z2,
    x1, yAtZ1 - thickness, z1,  x2, yAtZ1 - thickness, z1,  x2, yAtZ2 - thickness, z2,  x1, yAtZ2 - thickness, z2,
  ]);
  const uvs = new Float32Array([
    x1, z1,  x2, z1,  x2, z2,  x1, z2,
    x1, z1,  x2, z1,  x2, z2,  x1, z2,
  ]);
  const indices = [
    0, 3, 2, 0, 2, 1,
    4, 5, 6, 4, 6, 7,
    0, 1, 5, 0, 5, 4,
    2, 3, 7, 2, 7, 6,
    0, 4, 7, 0, 7, 3,
    1, 2, 6, 1, 6, 5,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

export function makeTriPlane(p0, p1, p2, mat, edgeMat = null) {
  const v = [p0, p1, p2].map(p => new THREE.Vector3(p[0], p[1], p[2]));
  const e1 = v[1].clone().sub(v[0]);
  const e2 = v[2].clone().sub(v[0]);
  const uAxis = e1.lengthSq() > 1e-8 ? e1.clone().normalize() : new THREE.Vector3(1, 0, 0);
  const normal = e1.clone().cross(e2).normalize();
  const vAxis = normal.clone().cross(uAxis).normalize();
  const uvArr = [];
  for (const pt of v) {
    const rel = pt.clone().sub(v[0]);
    uvArr.push(rel.dot(uAxis), rel.dot(vAxis));
  }
  const verts = new Float32Array([
    v[0].x, v[0].y, v[0].z,  v[1].x, v[1].y, v[1].z,  v[2].x, v[2].y, v[2].z,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));
  geo.setIndex([0, 1, 2]);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat, 12);
  return mesh;
}

export function makeQuadPlane(p0, p1, p2, p3, mat, edgeMat = null) {
  // Quad from 4 Vector3/array points [p0, p1, p2, p3] with world-scaled planar UVs
  const v = [p0, p1, p2, p3].map(p => new THREE.Vector3(p[0], p[1], p[2]));
  const uAxis = v[1].clone().sub(v[0]).normalize();
  const normal = v[1].clone().sub(v[0]).cross(v[3].clone().sub(v[0])).normalize();
  const vAxis = normal.clone().cross(uAxis).normalize();
  const uvArr = [];
  for (const pt of v) {
    const rel = pt.clone().sub(v[0]);
    uvArr.push(rel.dot(uAxis), rel.dot(vAxis));
  }
  const verts = new Float32Array([
    v[0].x, v[0].y, v[0].z,  v[1].x, v[1].y, v[1].z,  v[2].x, v[2].y, v[2].z,  v[3].x, v[3].y, v[3].z,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat, 12);
  return mesh;
}

function makeTextSprite(text, bgColor = 'rgba(18,24,32,0.82)', textColor = '#eef2f6', fontSize = 24, depthTest = false) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const lines = text.split('\n');
  const maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
  const padX = 16, padY = 10, lineH = fontSize * 1.24;
  canvas.width = Math.ceil(maxW + padX * 2);
  canvas.height = Math.ceil(lines.length * lineH + padY * 2);
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(0, 0, canvas.width, canvas.height, 9);
  } else {
    const r = 9, cw = canvas.width, ch = canvas.height;
    ctx.moveTo(r, 0); ctx.lineTo(cw - r, 0); ctx.quadraticCurveTo(cw, 0, cw, r);
    ctx.lineTo(cw, ch - r); ctx.quadraticCurveTo(cw, ch, cw - r, ch);
    ctx.lineTo(r, ch); ctx.quadraticCurveTo(0, ch, 0, ch - r);
    ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, padY + lineH * (i + 0.5)));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest });
  const sp = new THREE.Sprite(mat);
  const scale = 0.020;
  sp.scale.set(canvas.width * scale, canvas.height * scale, 1);
  sp.renderOrder = 20;
  return sp;
}

// =============================================================================
// 1. SITE, PRINCE ALBERT ST + REAR LANE, PARKING PAD, PAVERS, FENCES & NEIGHBORS
// =============================================================================
export function buildSite(mats) {
  const lotGroup = new THREE.Group(); lotGroup.name = 'SiteLot';
  const streetGroup = new THREE.Group(); streetGroup.name = 'StreetSidewalk';
  const landscapeGroup = new THREE.Group(); landscapeGroup.name = 'Landscaping';
  const easementGroup = new THREE.Group(); easementGroup.name = 'PropertyOverlay';
  const neighborsGroup = new THREE.Group(); neighborsGroup.name = 'FlankingDwellings';
  const oppositeGroup = new THREE.Group(); oppositeGroup.name = 'AcrossStreetDwellings';
  const rearNeighborsGroup = new THREE.Group(); rearNeighborsGroup.name = 'RearDwellings';

  const lot = SITE.lot;
  const sf = SITE.streetFront;
  const rl = SITE.rearLane;

  // Surrounding 3×3 neighborhood lawn planes (strictly OUTSIDE our lot PL x=-3.34..29.51!)
  const bgSouth = makeSlopedSlab(sf.xMin, lot.x1, rl.z2, lot.z2, rl.y + 0.02, sf.sidewalk.y - 0.08, 1.5, mats.grass);
  const bgNorth = makeSlopedSlab(lot.x2, sf.xMax, rl.z2, lot.z2, rl.y + 0.02, sf.sidewalk.y - 0.08, 1.5, mats.grass);
  lotGroup.add(bgSouth, bgNorth);
  lotGroup.add(makeBox(sf.xMin, sf.xMax, sf.farSidewalk.y - 1.8, sf.farSidewalk.y - 0.08, sf.farSidewalk.z2, 220.0, mats.grass, null, false));
  lotGroup.add(makeBox(sf.xMin, sf.xMax, rl.y - 1.8, rl.y - 0.02, -220.0, rl.z1, mats.grass, null, false));

  // 4365 Prince Albert St segmented lot terrain (~32.85' × 119.94') with clean cutouts for:
  //   - LWH footprint (x=0..20, z=-55.58..-33.08)
  //   - North crushed-gravel parking pad (x=20..29.4, z=-55.58..-35.86)
  //   - NW sunken basement patio & stairs (x=13.5..26.17, z=-10.00..0.00)
  //   - Main House basement footprint (x=0..26.17, z=0..36.50)
  //   - Front 3-bay basement window well (x=13.5..23.0, z=36.50..39.00)
  const lotMeta = { inspectType: 'site', title: '4365 Prince Albert St Lot', detail: '32.85\' × 119.94\' (~3,940 sq ft) · Vancouver R1-1' };
  const addTurf = (x1, x2, z1, z2, yR, yF) => {
    const t = makeSlopedSlab(x1, x2, z1, z2, yR, yF, 0.8, mats.grass);
    if (t) { t.userData = lotMeta; lotGroup.add(t); }
  };
  addTurf(lot.x1, lot.x2, lot.z1, -55.58, -0.68, -0.68);      // Rear West lane strip
  addTurf(lot.x1, 0.00, -55.58, -10.00, -0.62, -0.60);        // South beside LWH & courtyard
  addTurf(20.00, lot.x2, -35.86, -10.00, -0.60, -0.60);       // Courtyard North (south of parking pad)
  addTurf(0.00, 20.00, -33.08, -10.00, -0.60, -0.60);         // Main courtyard grass (below concrete walks)
  addTurf(0.00, 13.50, -10.00, 0.00, -0.60, -0.60);           // SW rear courtyard grass (south of sunken well)
  addTurf(lot.x1, 0.00, -10.00, 36.50, -0.58, 1.06);          // South side yard
  addTurf(26.17, lot.x2, 0.00, 36.50, -0.58, 1.00);           // North side yard (below north_side_walk)
  addTurf(lot.x1, 13.50, 36.50, lot.z2, 1.06, 1.12);          // Front yard South of window well
  addTurf(23.00, lot.x2, 36.50, lot.z2, 1.06, 1.12);          // Front yard North of window well
  addTurf(13.50, 23.00, 39.00, lot.z2, 1.08, 1.12);           // Front yard East of window well

  // Rear North Crushed Charcoal-Gravel Parking Pad + Concrete Lane Apron + Sliding Gate + EV Charger
  if (SITE.parkingPad) {
    const pp = SITE.parkingPad;
    const pad = makeBox(pp.x1, pp.x2, pp.y - 0.35, pp.y + 0.02, pp.z1, pp.z2, mats[pp.material] || mats.crushedGravel, mats.edgeLight, false);
    if (pad) {
      pad.userData = { inspectType: 'site', title: pp.label, detail: 'Open parking pad beside LWH (no enclosed garage per 008 WD & IMG_08)' };
      lotGroup.add(pad);
    }
    if (pp.apron) {
      const ap = pp.apron;
      const apron = makeSlopedSlab(ap.x1, ap.x2, ap.z1, ap.z2, ap.yRear, ap.yFront + 0.02, 0.35, mats[ap.material] || mats.concrete, mats.edgeLight);
      apron.userData = { inspectType: 'site', title: ap.label, detail: 'Transitional concrete apron off rear lane' };
      lotGroup.add(apron);
    }
    if (pp.gate) {
      const gt = pp.gate;
      const gateMat = mats[gt.material] || mats.blackGate || mats.metalDark;
      const gg = new THREE.Group();
      gg.name = 'LaneSlidingGate';
      const gMeta = { inspectType: 'site', title: gt.label, detail: '6\'-0" motorized black vertical-slat sliding gate w/ pedestrian man-door seam (IMG_08/IMG_41)' };
      // Top & bottom horizontal rails
      const rTop = makeBox(gt.x1, gt.x2, gt.y2 - 0.22, gt.y2, gt.z - gt.thickness * 0.5, gt.z + gt.thickness * 0.5, gateMat, mats.edgeDark, true);
      const rBot = makeBox(gt.x1, gt.x2, gt.y1, gt.y1 + 0.22, gt.z - gt.thickness * 0.5, gt.z + gt.thickness * 0.5, gateMat, mats.edgeDark, true);
      if (rTop) { rTop.userData = gMeta; gg.add(rTop); }
      if (rBot) { rBot.userData = gMeta; gg.add(rBot); }
      // Vertical steel pickets/slats (~0.38' o.c.)
      for (let gx = gt.x1 + 0.08; gx <= gt.x2 - 0.04; gx += 0.38) {
        const isDoorJamb = gt.manDoor && (Math.abs(gx - gt.manDoor.x1) < 0.22 || Math.abs(gx - gt.manDoor.x2) < 0.22);
        const slatW = isDoorJamb ? 0.14 : 0.10;
        const slat = makeBox(gx - slatW * 0.5, gx + slatW * 0.5, gt.y1 + 0.18, gt.y2 - 0.18, gt.z - 0.05, gt.z + 0.05, gateMat, null, true);
        if (slat) { slat.userData = gMeta; gg.add(slat); }
      }
      // End steel posts
      for (const px of [gt.x1, gt.x2]) {
        const post = makeBox(px - 0.14, px + 0.14, gt.y1 - 0.1, gt.y2 + 0.1, gt.z - 0.14, gt.z + 0.14, gateMat, mats.edgeDark, true);
        if (post) { post.userData = gMeta; gg.add(post); }
      }
      lotGroup.add(gg);
    }
    if (pp.evCharger) {
      const ev = pp.evCharger;
      const evPost = makeBox(ev.x - 0.08, ev.x + 0.08, ev.y, ev.mountY, ev.z - 0.08, ev.z + 0.08, mats.metalDark, mats.edgeDark, true);
      const evBox = makeBox(ev.x - ev.depth * 0.5, ev.x + ev.depth * 0.5, ev.mountY - 0.4, ev.mountY + ev.height - 0.4, ev.z - ev.width * 0.5, ev.z + ev.width * 0.5, mats[ev.material] || mats.metalDark, mats.edgeLight, true);
      if (evPost) lotGroup.add(evPost);
      if (evBox) {
        evBox.userData = { inspectType: 'site', title: ev.label, detail: '240V EV charger mounted on parking pad North/LWH edge' };
        lotGroup.add(evBox);
      }
    }
  }

  // Front yard interlocking pavers w/ dark charcoal soldier-course border on all 4 sides (IMG_03)
  for (const pv of SITE.pavers || []) {
    const m = makeSlopedSlab(pv.x1, pv.x2, pv.z1, pv.z2, pv.yRear, pv.yFront, 0.25, mats[pv.material] || mats.paver, mats.edgeLight);
    m.userData = { inspectType: 'site', title: pv.label, detail: `Width ${(pv.x2 - pv.x1).toFixed(1)}' × Depth ${(pv.z2 - pv.z1).toFixed(1)}'` };
    lotGroup.add(m);
    if (pv.borderWidth && pv.borderMaterial && mats[pv.borderMaterial]) {
      const bw = pv.borderWidth;
      const bMat = mats[pv.borderMaterial];
      lotGroup.add(makeSlopedSlab(pv.x1, pv.x1 + bw, pv.z1, pv.z2, pv.yRear + 0.015, pv.yFront + 0.015, 0.26, bMat, null));
      lotGroup.add(makeSlopedSlab(pv.x2 - bw, pv.x2, pv.z1, pv.z2, pv.yRear + 0.015, pv.yFront + 0.015, 0.26, bMat, null));
      lotGroup.add(makeSlopedSlab(pv.x1 + bw, pv.x2 - bw, pv.z1, pv.z1 + bw, pv.yRear + 0.015, pv.yRear + 0.015, 0.26, bMat, null));
      lotGroup.add(makeSlopedSlab(pv.x1 + bw, pv.x2 - bw, pv.z2 - bw, pv.z2, pv.yFront + 0.015, pv.yFront + 0.015, 0.26, bMat, null));
    }
  }

  // Concrete walkways, courtyard perimeter strips & patio pads
  for (const wk of SITE.concreteWalks || []) {
    const m = makeSlopedSlab(wk.x1, wk.x2, wk.z1, wk.z2, wk.yRear + 0.02, wk.yFront + 0.02, 0.25, mats[wk.material] || mats.concrete, mats.edgeLight);
    m.userData = { inspectType: 'site', title: wk.label, detail: `Concrete walk ${(wk.x2 - wk.x1).toFixed(1)}' × ${(wk.z2 - wk.z1).toFixed(1)}'` };
    lotGroup.add(m);
  }

  // Planter mulch bed (front yard IMG_03)
  for (const pl of SITE.planters || []) {
    lotGroup.add(makeBox(pl.x1, pl.x2, lot.yFront - 0.15, lot.yFront + 0.06, pl.z1, pl.z2, mats.planterSoil, mats.edgeLight, false));
  }

  // Stained Western Red Cedar fences w/ optional lattice topper & gates
  for (const f of SITE.fences || []) {
    const fMat = mats[f.material] || mats.cedarFence || mats.cedarSoffit;
    const solidH = f.latticeTop ? f.height - f.latticeTop : f.height;
    const m = makeBox(f.x1, f.x2, f.y, f.y + solidH, f.z1, f.z2, fMat, mats.edgeDark, true);
    if (m) {
      m.userData = { inspectType: 'site', title: f.label, detail: `${f.height}' ht ${f.isGate ? 'gate' : 'privacy fence'}` };
      lotGroup.add(m);
    }
    if (f.latticeTop) {
      const lat = makeBox(f.x1, f.x2, f.y + solidH, f.y + f.height, f.z1, f.z2, mats.cedarSoffit || fMat, mats.edgeDark, false);
      if (lat) { lat.userData = m?.userData; lotGroup.add(lat); }
    }
  }

  // Existing South concrete retaining wall to remain (Sheet A1)
  for (const rw of SITE.retainingWall || []) {
    const m = makeBox(rw.x1, rw.x2, rw.y1, rw.y2, rw.z1, rw.z2, mats[rw.material] || mats.concretePier, mats.edgeDark, true);
    if (m) {
      m.userData = { inspectType: 'site', title: rw.label, detail: 'Existing South property-line concrete retaining wall (to remain)' };
      lotGroup.add(m);
    }
  }

  // Lot Boundary Dashed Outline (32.85' × 119.94')
  const lotPts = [
    new THREE.Vector3(lot.x1, lot.yRear + 0.15, lot.z1),
    new THREE.Vector3(lot.x2, lot.yRear + 0.15, lot.z1),
    new THREE.Vector3(lot.x2, lot.yFront + 0.15, lot.z2),
    new THREE.Vector3(lot.x1, lot.yFront + 0.15, lot.z2),
    new THREE.Vector3(lot.x1, lot.yRear + 0.15, lot.z1),
  ];
  const lotLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lotPts), mats.lotLine);
  lotLine.computeLineDistances();
  easementGroup.add(lotLine);

  // --- FRONT EAST STREETSCAPE: PRINCE ALBERT STREET ---
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  streetGroup.add(makeBox(sf.xMin, sf.xMax, sf.sidewalk.y - 0.5, sf.sidewalk.y, sf.sidewalk.z1, sf.sidewalk.z2, mats.sidewalk, mats.edgeLight, false));
  streetGroup.add(makeBox(sf.xMin, sf.xMax, sf.boulevard.y - 0.5, sf.boulevard.y, sf.boulevard.z1, sf.boulevard.z2, mats.grass, null, false));
  streetGroup.add(makeBox(sf.xMin, sf.xMax, sf.curb.yRoad, sf.curb.yTop, sf.curb.z1, sf.curb.z2, mats.concreteLight, mats.edgeLight, false));
  const road = makeBox(sf.xMin, sf.xMax, sf.road.y - 0.5, sf.road.y, sf.road.z1, sf.road.z2, mats.asphalt, null, false);
  if (road) {
    road.userData = { inspectType: 'site', title: sf.name, detail: 'Fraserhood residential street (front facade faces True East +Z)' };
    streetGroup.add(road);
  }
  const rMidZ = (sf.road.z1 + sf.road.z2) * 0.5;
  for (let x = sf.xMin + 6; x < sf.xMax - 6; x += 14) {
    streetGroup.add(makeBox(x, x + 7, sf.road.y + 0.01, sf.road.y + 0.03, rMidZ - 0.2, rMidZ + 0.2, stripeMat, null, false));
  }
  streetGroup.add(makeBox(sf.xMin, sf.xMax, sf.farCurb.yRoad, sf.farCurb.yTop, sf.farCurb.z1, sf.farCurb.z2, mats.concreteLight, mats.edgeLight, false));
  streetGroup.add(makeBox(sf.xMin, sf.xMax, sf.farBoulevard.y - 0.5, sf.farBoulevard.y, sf.farBoulevard.z1, sf.farBoulevard.z2, mats.grass, null, false));
  streetGroup.add(makeBox(sf.xMin, sf.xMax, sf.farSidewalk.y - 0.5, sf.farSidewalk.y, sf.farSidewalk.z1, sf.farSidewalk.z2, mats.sidewalk, mats.edgeLight, false));

  // Utility poles along Prince Albert St & Rear Lane
  const addPoles = (poles, baseY) => {
    for (const p of poles || []) {
      const pg = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, p.height, 10), mats.poleWood);
      pole.position.set(p.x, baseY + p.height * 0.5, p.z);
      pole.castShadow = true;
      pg.add(pole);
      pg.add(makeBox(p.x - 2.4, p.x + 2.4, baseY + p.height - 1.9, baseY + p.height - 1.55, p.z - 0.18, p.z + 0.18, mats.poleWood));
      const armDir = p.armDir ?? 1;
      const az1 = Math.min(p.z, p.z + armDir * 5.2);
      const az2 = Math.max(p.z, p.z + armDir * 5.2);
      pg.add(makeBox(p.x - 0.12, p.x + 0.12, baseY + p.height - 4.0, baseY + p.height - 3.75, az1, az2, mats.metalDark));
      const lampZ = p.z + armDir * 5.0;
      pg.add(makeBox(p.x - 0.4, p.x + 0.4, baseY + p.height - 4.25, baseY + p.height - 3.85, lampZ - 0.5, lampZ + 0.5, mats.lampGlow, null, false));
      streetGroup.add(pg);
    }
    for (let i = 0; i < (poles || []).length - 1; i++) {
      const a = poles[i], b = poles[i + 1];
      for (const dz of [-0.25, 0.25]) {
        const pts = [];
        for (let t = 0; t <= 12; t++) {
          const u = t / 12;
          pts.push(new THREE.Vector3(a.x + (b.x - a.x) * u, baseY + a.height - 1.7 - 1.3 * Math.sin(u * Math.PI), a.z + dz));
        }
        streetGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.55 })));
      }
    }
  };
  addPoles(sf.utilityPoles, sf.boulevard.y);
  addPoles(rl.utilityPoles, rl.y);

  const streetLbl = makeTextSprite('PRINCE ALBERT STREET  (S ↔ N)\nFront Facade Faces True East (+Z)', 'rgba(20,27,36,0.88)', '#f8fafc', 22, true);
  streetLbl.position.set(13, sf.road.y + 1.8, rMidZ);
  streetLbl.scale.multiplyScalar(1.25);
  streetGroup.add(streetLbl);

  // --- REAR WEST: 20'-0" VANCOUVER LANE ---
  const lane = makeBox(rl.xMin, rl.xMax, rl.y - 0.5, rl.y, rl.z1, rl.z2, mats.asphalt, null, false);
  if (lane) {
    lane.userData = { inspectType: 'site', title: rl.name, detail: '20\'-0" paved rear lane accessing LWH parking pad & sliding gate' };
    streetGroup.add(lane);
  }
  const laneLbl = makeTextSprite('VANCOUVER 20\' REAR LANE (West)', 'rgba(20,27,36,0.86)', '#e2e8f0', 20, true);
  laneLbl.position.set(13, rl.y + 1.8, (rl.z1 + rl.z2) * 0.5);
  streetGroup.add(laneLbl);

  // --- LANDSCAPING: TREES, HEDGES & SHRUBS ---
  for (const t of SITE.trees || []) {
    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, t.trunkH, 8), mats.treeBark);
    trunk.position.set(t.x, t.y + t.trunkH * 0.5, t.z);
    trunk.castShadow = true;
    tg.add(trunk);
    const folMat = t.style === 'maple' ? mats.foliageLight : mats.foliageDark;
    const lobes = [
      [0, t.trunkH + t.crownR * 0.55, 0, t.crownR * 0.85],
      [t.crownR * 0.42, t.trunkH + t.crownR * 0.25, t.crownR * 0.22, t.crownR * 0.65],
      [-t.crownR * 0.40, t.trunkH + t.crownR * 0.30, -t.crownR * 0.25, t.crownR * 0.68],
      [0.1 * t.crownR, t.trunkH + t.crownR * 0.95, -0.1 * t.crownR, t.crownR * 0.62],
    ];
    for (const [ox, oy, oz, rad] of lobes) {
      const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), folMat);
      sp.position.set(t.x + ox, t.y + oy, t.z + oz);
      sp.castShadow = true;
      sp.receiveShadow = true;
      tg.add(sp);
    }
    if (t.label) tg.children.forEach(c => { c.userData = { inspectType: 'site', title: t.label, detail: 'Tree per Sheet A1 survey' }; });
    landscapeGroup.add(tg);
  }

  for (const hg of SITE.hedges || []) {
    const m = makeBox(hg.x1, hg.x2, hg.y, hg.y + hg.height, hg.z1, hg.z2, mats.hedgeGreen, mats.edgeLight, true);
    if (m) {
      m.userData = { inspectType: 'site', title: hg.label, detail: `Height ~${hg.height}' hedge` };
      landscapeGroup.add(m);
    }
  }

  for (const b of SITE.bushes || []) {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(b.r, 1), mats.foliageLight);
    sp.scale.set(1.0, 0.72, 1.0);
    sp.position.set(b.x, b.y + b.r * 0.55, b.z);
    sp.castShadow = true;
    sp.receiveShadow = true;
    landscapeGroup.add(sp);
  }

  // --- COMPASS ROSE ---
  const compassGroup = buildCompassRose();

  // --- 3×3 SURROUNDING FRASERHOOD NEIGHBORHOOD DWELLINGS ---
  const buildNeighborList = (list, targetGroup) => {
    for (const nb of list || []) {
      const g = new THREE.Group();
      for (const b of nb.boxes || []) {
        const m = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, mats.neighborMass, mats.edgeLight, true);
        if (m) { m.userData = { inspectType: 'neighbor', title: nb.name, detail: nb.note }; g.add(m); }
      }
      if (nb.roofBounds) {
        const rb = nb.roofBounds;
        const rx = (rb.x1 + rb.x2) * 0.5, rw = rb.x2 - rb.x1, rd = rb.z2 - rb.z1, rh = nb.roofPeakY - rb.eaveY;
        const roofShape = new THREE.Shape();
        roofShape.moveTo(-rw / 2, 0); roofShape.lineTo(rw / 2, 0); roofShape.lineTo(0, rh); roofShape.closePath();
        const rMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: rd, bevelEnabled: false }), mats.neighborRoof);
        rMesh.position.set(rx, rb.eaveY, rb.z1);
        rMesh.castShadow = true; rMesh.receiveShadow = true;
        addEdges(rMesh, mats.edgeLight);
        rMesh.userData = { inspectType: 'neighbor', title: nb.name, detail: nb.note };
        g.add(rMesh);
      }
      targetGroup.add(g);
    }
  };
  buildNeighborList(SITE.adjacentDwellings, neighborsGroup);
  buildNeighborList(SITE.oppositeDwellings, oppositeGroup);
  buildNeighborList(SITE.rearDwellings, rearNeighborsGroup);
  neighborsGroup.visible = true;
  oppositeGroup.visible = true;
  rearNeighborsGroup.visible = true;

  return { lotGroup, streetGroup, landscapeGroup, easementGroup, neighborsGroup, oppositeGroup, rearNeighborsGroup, compassGroup };
}

// =============================================================================
// 1B. LIVE SATELLITE (EARTH) & STREET MAP GROUND OVERLAY (3×3 ZOOM-19 TILES)
// Rotated to exact WGS84 True North so 4365 Prince Albert St sits dead-center on its
// real excavated lot and casts live NOAA sun shadows onto aerial imagery!
// =============================================================================
export function buildGeoGround() {
  const ct = PROJECT.geo.centerTile;
  const gridN = ct.gridRadius * 2 + 1; // 3×3 tiles
  const worldSpan = ct.tileFt * gridN; // 567.852 ft × 567.852 ft
  const azXRad = PROJECT.geo.xAxisAzimuthDeg * Math.PI / 180;
  const rotY = azXRad - Math.PI / 2;

  const makeLayer = (kind) => {
    const tilePx = 256; // ESRI World Imagery & ESRI World Topo Parcel/Street Map (256px, CORS *, zero API key)
    const canvas = document.createElement('canvas');
    canvas.width = tilePx * gridN;
    canvas.height = tilePx * gridN;
    const ctx = canvas.getContext('2d');

    // Clean architectural offline fallback base (visible immediately & if offline!)
    ctx.fillStyle = kind === 'map' ? '#ebe7de' : '#4a5a44';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = kind === 'map' ? '#cbd5e1' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= gridN; i++) {
      ctx.beginPath(); ctx.moveTo(i * tilePx, 0); ctx.lineTo(i * tilePx, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * tilePx); ctx.lineTo(canvas.width, i * tilePx); ctx.stroke();
    }
    ctx.fillStyle = kind === 'map' ? '#64748b' : '#e2e8f0';
    ctx.font = `600 ${Math.round(tilePx * 0.09)}px -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(kind === 'map' ? 'Loading Live Street Map Tiles…' : 'Loading Live Satellite Imagery…', canvas.width / 2, canvas.height / 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const geo = new THREE.PlaneGeometry(worldSpan, worldSpan);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.94, metalness: 0.0,
      polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(ct.centerXZ[0], PROJECT.levels.rearLane - 0.25, ct.centerXZ[1]);
    mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    mesh.visible = false;

    let started = false;
    let okCount = 0;
    let failCount = 0;
    const total = gridN * gridN;

    const ensureLoaded = (onStatus = null, onTile = null) => {
      if (started) return;
      started = true;
      if (onStatus) onStatus('Loading live tiles…');
      for (let dy = -ct.gridRadius; dy <= ct.gridRadius; dy++) {
        for (let dx = -ct.gridRadius; dx <= ct.gridRadius; dx++) {
          const tx = ct.x + dx;
          const ty = ct.y + dy;
          const gx = dx + ct.gridRadius;
          const gy = dy + ct.gridRadius;
          const url = kind === 'earth'
            ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${ct.z}/${ty}/${tx}`
            : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${ct.z}/${ty}/${tx}`;
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.drawImage(img, gx * tilePx, gy * tilePx, tilePx, tilePx);
            tex.needsUpdate = true;
            okCount++;
            if (onTile) onTile();
            if (onStatus) {
              onStatus(okCount === total
                ? (kind === 'earth' ? 'Live ESRI Satellite · Aligned to 4365 Prince Albert St' : 'Live ESRI Parcel & Street Map · Aligned to 4365 Prince Albert St')
                : `Loaded ${okCount}/${total} tiles…`);
            }
          };
          img.onerror = () => {
            failCount++;
            if (okCount + failCount === total && okCount === 0 && onStatus) {
              onStatus('Offline — live tiles require internet connection');
            }
          };
          img.src = url;
        }
      }
    };

    return { mesh, ensureLoaded };
  };

  const mapLayer = makeLayer('map');
  const earthLayer = makeLayer('earth');
  const group = new THREE.Group();
  group.name = 'GeoMapEarthGround';
  group.add(mapLayer.mesh, earthLayer.mesh);

  return { group, mapLayer, earthLayer };
}

function buildCompassRose() {
  const g = new THREE.Group();
  const cx = 13.0, cz = -2.0, radius = 78.0, y = 1.35;
  const [nx, nz] = PROJECT.geo.northVec;
  const [ex, ez] = PROJECT.geo.eastVec;

  const ringPts = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(cx + Math.cos(a) * radius, y, cz + Math.sin(a) * radius));
  }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })));

  const cardinals = [
    { label: 'TRUE NORTH\n0°', vx: nx, vz: nz, bg: 'rgba(220,38,38,0.92)', fg: '#ffffff' },
    { label: 'EAST\n90° (Front · AM)', vx: ex, vz: ez, bg: 'rgba(217,119,6,0.88)', fg: '#ffffff' },
    { label: 'SOUTH\n180° (Midday)', vx: -nx, vz: -nz, bg: 'rgba(30,41,59,0.85)', fg: '#f8fafc' },
    { label: 'WEST\n270° (Lane · PM)', vx: -ex, vz: -ez, bg: 'rgba(124,58,237,0.88)', fg: '#ffffff' },
  ];
  for (const c of cardinals) {
    const sp = makeTextSprite(c.label, c.bg, c.fg, 22, true);
    sp.position.set(cx + c.vx * (radius + 6.5), y + 3.4, cz + c.vz * (radius + 6.5));
    g.add(sp);
    const tickGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(cx + c.vx * (radius - 3), y, cz + c.vz * (radius - 3)),
      new THREE.Vector3(cx + c.vx * (radius + 2), y, cz + c.vz * (radius + 2)),
    ]);
    g.add(new THREE.Line(tickGeo, new THREE.LineBasicMaterial({ color: c.label.startsWith('TRUE') ? 0xef4444 : 0x64748b })));
  }

  const arrowHelper = new THREE.ArrowHelper(new THREE.Vector3(nx, 0, nz).normalize(), new THREE.Vector3(36, 1.4, 48), 11, 0xdc2626, 3.2, 2.0);
  g.add(arrowHelper);
  return g;
}

// =============================================================================
// 2. WALLS WITH TRUE PUNCHED OPENINGS
// =============================================================================
export function buildWallWithOpenings(w, mats) {
  const group = new THREE.Group();
  group.name = w.id;
  const mat = mats[w.kind] || mats.interior;
  const edgeMat = (w.kind === 'exteriorBrick' || w.kind === 'exteriorHardie' || w.kind === 'hardieShake' || w.kind === 'metalAccent' || w.kind === 'charcoalTrim') ? mats.edgeDark : mats.edgeLight;

  if (w.polygon) {
    const m = makePolygonPrism(w.polygon, w.y1, w.y2, mat, edgeMat, true);
    if (m) {
      m.userData = { inspectType: 'wall', id: w.id, title: w.name, unit: w.unit, kind: w.kind };
      group.add(m);
    }
    return group;
  }

  const isX = w.axis === 'x';
  const spanMin = isX ? w.x1 : w.z1;
  const spanMax = isX ? w.x2 : w.z2;
  const ops = (w.openings || []).slice().sort((a, b) => a.a1 - b.a1);

  // Give exterior walls crisp interior drywall (mats.interior) on their inward-facing face
  // BoxGeometry face order: [+X, -X, +Y, -Y, +Z, -Z]
  let wallMat = mat;
  const isExtShake = (w.kind === 'exteriorHardie' || w.kind === 'hardieShake' || w.kind === 'exteriorBrick' || w.kind === 'stuccoWall')
    && w.id && !w.id.startsWith('r_par') && !w.id.startsWith('r_bh') && !w.id.startsWith('lwh_skirt');
  if (isExtShake && mats.interior) {
    const isLwh = w.unit === 'LWH' || w.id.startsWith('lwh_');
    const cX = isLwh ? 9.5 : 13.08;
    const cZ = isLwh ? -44.3 : 18.25;
    const mX = (w.x1 + w.x2) * 0.5;
    const mZ = (w.z1 + w.z2) * 0.5;
    const arr = [mat, mat, mat, mat, mat, mat];
    if (isX) {
      // Interior faces +Z if wall is West of center, or -Z if East of center
      arr[mZ < cZ ? 4 : 5] = mats.interior;
    } else {
      // Interior faces +X if wall is South of center, or -X if North of center
      arr[mX < cX ? 0 : 1] = mats.interior;
    }
    wallMat = arr;
  }

  const addSeg = (a1, a2, y1, y2) => {
    if (a2 - a1 < 0.005 || y2 - y1 < 0.005) return;
    const m = isX
      ? makeBox(a1, a2, y1, y2, w.z1, w.z2, wallMat, edgeMat, true)
      : makeBox(w.x1, w.x2, y1, y2, a1, a2, wallMat, edgeMat, true);
    if (m) {
      m.userData = {
        inspectType: 'wall', id: w.id, title: w.name, unit: w.unit, kind: w.kind,
        thickness: isX ? (w.z2 - w.z1) : (w.x2 - w.x1),
      };
      group.add(m);
    }
  };

  let cur = spanMin;
  for (const op of ops) {
    const oa1 = Math.max(spanMin, op.a1);
    const oa2 = Math.min(spanMax, op.a2);
    if (oa1 > cur) addSeg(cur, oa1, w.y1, w.y2);
    if (op.y1 > w.y1 + 0.01) addSeg(oa1, oa2, w.y1, op.y1);
    if (op.y2 < w.y2 - 0.01) addSeg(oa1, oa2, op.y2, w.y2);
    cur = Math.max(cur, oa2);
  }
  if (cur < spanMax) addSeg(cur, spanMax, w.y1, w.y2);
  return group;
}

// =============================================================================
// 3. ANIMATED DOORS (SWING, SLIDER, ARTICULATED OVERHEAD GARAGE)
// =============================================================================
export function buildDoors(doorsData, mats, floorId) {
  const doorsGroup = new THREE.Group();
  const swingArcsGroup = new THREE.Group();
  const controllers = [];

  for (const d of doorsData || []) {
    const meta = {
      inspectType: 'door', doorId: d.id, floorId,
      title: d.name, callout: d.callout, unit: d.unit, detail: d.swingNote,
    };
    let ctrl;
    if (d.type === 'overhead') ctrl = buildOverheadGarageDoor(d, mats, meta);
    else if (d.type === 'bifold4') ctrl = buildBifold4Door(d, mats, meta);
    else if (d.type === 'slider') ctrl = buildSlidingPatioDoor(d, mats, meta);
    else ctrl = buildSwingDoor(d, mats, meta);

    ctrl.floorId = floorId;
    doorsGroup.add(ctrl.group);
    if (ctrl.arcLine) swingArcsGroup.add(ctrl.arcLine);
    controllers.push(ctrl);
  }
  return { doorsGroup, swingArcsGroup, controllers };
}

function buildSwingDoor(d, mats, meta) {
  const group = new THREE.Group();
  const leafMat = (d.leafMat && mats[d.leafMat])
    || (d.type === 'exteriorEntry' ? mats.doorExterior
    : d.type === 'fireDoor' ? mats.doorFire
    : d.type === 'louvered' ? mats.doorLouver
    : mats.doorInterior);

  const pivot = new THREE.Group();
  pivot.position.set(d.hinge[0], d.sillY, d.hinge[1]);
  pivot.rotation.y = d.closedAngle;

  const t = d.thickness || 0.125;
  const leaf = makeBox(0, d.width, 0.02, d.height - 0.02, -t / 2, t / 2, leafMat, mats.edgeDark, true);
  leaf.userData = meta;
  pivot.add(leaf);

  const hx = d.width - 0.25, hy = 3.0;
  const h1 = makeBox(hx - 0.24, hx + 0.07, hy - 0.05, hy + 0.05, t / 2, t / 2 + 0.13, mats.doorHardware, null, false);
  const h2 = makeBox(hx - 0.24, hx + 0.07, hy - 0.05, hy + 0.05, -t / 2 - 0.13, -t / 2, mats.doorHardware, null, false);
  h1.userData = meta; h2.userData = meta;
  pivot.add(h1, h2);

  if (d.type === 'exteriorEntry') {
    const gx1 = 0.60, gx2 = d.width - 0.60, gy1 = 1.45, gy2 = d.height - 0.70;
    const lite = makeBox(gx1, gx2, gy1, gy2, -t / 2 - 0.015, t / 2 + 0.015, mats.doorGarageGlass, mats.edgeDark, false);
    lite.userData = meta;
    pivot.add(lite);
    if (d.id === 'D1-ENTRY') {
      // Crisp 6-lite (2 cols × 3 rows) espresso wood muntins matching IMG_03
      const xm = (gx1 + gx2) * 0.5;
      pivot.add(makeBox(xm - 0.04, xm + 0.04, gy1, gy2, -t / 2 - 0.025, t / 2 + 0.025, leafMat, null, false));
      for (let r = 1; r <= 2; r++) {
        const gy = gy1 + ((gy2 - gy1) * r) / 3;
        pivot.add(makeBox(gx1, gx2, gy - 0.04, gy + 0.04, -t / 2 - 0.025, t / 2 + 0.025, leafMat, null, false));
      }
    }
  }
  group.add(pivot);

  const arcPts = [];
  const arcY = d.sillY + 0.06;
  for (let i = 0; i <= 18; i++) {
    const a = d.closedAngle + (d.swingDelta * i) / 18;
    arcPts.push(new THREE.Vector3(d.hinge[0] + Math.cos(a) * d.width, arcY, d.hinge[1] - Math.sin(a) * d.width));
  }
  arcPts.push(new THREE.Vector3(d.hinge[0], arcY, d.hinge[1]));
  const arcLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), mats.swingArc);
  arcLine.raycast = () => {};

  return {
    id: d.id, data: d, group, arcLine, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 7.5);
      pivot.rotation.y = d.closedAngle + d.swingDelta * this.currentOpen;
    },
  };
}

function buildSlidingPatioDoor(d, mats, meta) {
  const group = new THREE.Group();
  const w = d.x2 - d.x1, halfW = w * 0.5, frameT = 0.22;
  const parts = [
    makeBox(d.x1, d.x1 + frameT, d.sillY, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x2 - frameT, d.x2, d.sillY, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x1, d.x2, d.sillY + d.height - frameT, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x1, d.x2, d.sillY, d.sillY + 0.14, d.z - 0.27, d.z + 0.27, mats.windowFrame, mats.edgeDark),
  ];
  parts.forEach(m => { if (m) { m.userData = meta; group.add(m); } });

  const makePanel = (px1, px2, pz) => {
    const pg = new THREE.Group();
    const st = 0.22, h0 = d.sillY + 0.14, h1 = d.sillY + d.height - frameT;
    [
      makeBox(px1, px1 + st, h0, h1, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px2 - st, px2, h0, h1, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px1 + st, px2 - st, h0, h0 + st, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px1 + st, px2 - st, h1 - st, h1, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px1 + st, px2 - st, h0 + st, h1 - st, pz - 0.02, pz + 0.02, mats.windowGlass, null, false),
    ].forEach(p => { if (p) { p.userData = meta; pg.add(p); } });
    return pg;
  };

  const fixedIsLeft = d.activeSide === 'right';
  const fixedPanel = makePanel(fixedIsLeft ? d.x1 + 0.10 : d.x1 + halfW - 0.10, fixedIsLeft ? d.x1 + halfW + 0.10 : d.x2 - 0.10, d.z - 0.08);
  const activePanel = makePanel(fixedIsLeft ? d.x1 + halfW - 0.10 : d.x1 + 0.10, fixedIsLeft ? d.x2 - 0.10 : d.x1 + halfW + 0.10, d.z + 0.08);
  const hx = fixedIsLeft ? (d.x1 + halfW + 0.05) : (d.x1 + halfW - 0.05);
  const handle = makeBox(hx - 0.05, hx + 0.05, d.sillY + 2.8, d.sillY + 3.6, d.z + 0.14, d.z + 0.26, mats.doorHardware, null, false);
  handle.userData = meta;
  activePanel.add(handle);
  group.add(fixedPanel, activePanel);

  const maxSlide = halfW - 0.35;
  return {
    id: d.id, data: d, group, arcLine: null, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 6.5);
      activePanel.position.x = d.slideDir * maxSlide * this.currentOpen;
    },
  };
}

function buildBifold4Door(d, mats, meta) {
  const group = new THREE.Group();
  const w = d.x2 - d.x1, frameT = 0.22;
  const innerW = w - frameT * 2;
  const pw = innerW * 0.25;
  const h0 = d.sillY + 0.14, h1 = d.sillY + d.height - frameT;
  const parts = [
    makeBox(d.x1, d.x1 + frameT, d.sillY, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x2 - frameT, d.x2, d.sillY, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x1, d.x2, d.sillY + d.height - frameT, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x1, d.x2, d.sillY, d.sillY + 0.14, d.z - 0.27, d.z + 0.27, mats.windowFrame, mats.edgeDark),
  ];
  parts.forEach(m => { if (m) { m.userData = meta; group.add(m); } });

  // Helper builds a single panel in local coordinates from x=0..len (when dir=+1) or x=-len..0 (when dir=-1)
  const makeLeaf = (len, dir) => {
    const lg = new THREE.Group();
    const xA = dir > 0 ? 0 : -len;
    const xB = dir > 0 ? len : 0;
    const st = 0.18;
    [
      makeBox(xA, xA + st, h0, h1, -0.07, 0.07, mats.windowFrame, mats.edgeDark),
      makeBox(xB - st, xB, h0, h1, -0.07, 0.07, mats.windowFrame, mats.edgeDark),
      makeBox(xA + st, xB - st, h0, h0 + st, -0.07, 0.07, mats.windowFrame, mats.edgeDark),
      makeBox(xA + st, xB - st, h1 - st, h1, -0.07, 0.07, mats.windowFrame, mats.edgeDark),
      makeBox(xA + st, xB - st, h0 + st, h1 - st, -0.02, 0.02, mats.windowGlass, null, false),
    ].forEach(p => { if (p) { p.userData = meta; lg.add(p); } });
    return lg;
  };

  // Left folding pair (hinged at d.x1 + frameT, folds outward -Z toward deck)
  const pL1 = new THREE.Group(); pL1.position.set(d.x1 + frameT, 0, d.z);
  pL1.add(makeLeaf(pw, +1));
  const pL2 = new THREE.Group(); pL2.position.set(pw, 0, 0);
  pL2.add(makeLeaf(pw, +1));
  pL1.add(pL2);

  // Right folding pair (hinged at d.x2 - frameT, folds outward -Z toward deck)
  const pR1 = new THREE.Group(); pR1.position.set(d.x2 - frameT, 0, d.z);
  pR1.add(makeLeaf(pw, -1));
  const pR2 = new THREE.Group(); pR2.position.set(-pw, 0, 0);
  pR2.add(makeLeaf(pw, -1));
  pR1.add(pR2);

  // Center pull handles
  const hL = makeBox(pw - 0.24, pw - 0.14, d.sillY + 2.8, d.sillY + 3.6, -0.14, 0.14, mats.blackHardware || mats.doorHardware, null, false);
  const hR = makeBox(-(pw - 0.14), -(pw - 0.24), d.sillY + 2.8, d.sillY + 3.6, -0.14, 0.14, mats.blackHardware || mats.doorHardware, null, false);
  if (hL) { hL.userData = meta; pL2.add(hL); }
  if (hR) { hR.userData = meta; pR2.add(hR); }

  group.add(pL1, pR1);
  const maxFold = Math.PI * 0.48; // ~86° accordion stack to each side -> full clear opening!

  return {
    id: d.id, data: d, group, arcLine: null, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 6.5);
      const a = maxFold * this.currentOpen;
      pL1.rotation.y = a;
      pL2.rotation.y = -2 * a;
      pR1.rotation.y = -a;
      pR2.rotation.y = 2 * a;
    },
  };
}

function buildOverheadGarageDoor(d, mats, meta) {
  const group = new THREE.Group();
  const w = d.x2 - d.x1, cx = (d.x1 + d.x2) * 0.5;
  const nPanels = d.panels || 4, panelH = d.height / nPanels;
  const trackY = d.sillY + d.height + 0.45, curveR = 0.85, trackDepth = d.height + 1.0;

  for (const tx of [d.x1 + 0.08, d.x2 - 0.08]) {
    group.add(makeBox(tx - 0.05, tx + 0.05, d.sillY, trackY - curveR, d.z - 0.25, d.z - 0.10, mats.metalDark, null, false));
    group.add(makeBox(tx - 0.05, tx + 0.05, trackY - 0.06, trackY + 0.06, d.z - trackDepth, d.z - curveR, mats.metalDark, null, false));
  }

  const panels = [];
  for (let i = 0; i < nPanels; i++) {
    const pg = new THREE.Group();
    const body = makeBox(-w / 2 + 0.04, w / 2 - 0.04, -panelH / 2 + 0.02, panelH / 2 - 0.02, -0.09, 0.09, mats.doorGarage, mats.edgeDark, true);
    body.userData = meta; pg.add(body);
    if (i === nPanels - 1) {
      const nLites = 4, gap = 0.35, liteW = (w - gap * (nLites + 1)) / nLites;
      for (let k = 0; k < nLites; k++) {
        const lx1 = -w / 2 + gap + k * (liteW + gap);
        const lite = makeBox(lx1, lx1 + liteW, -panelH * 0.3, panelH * 0.3, -0.105, 0.105, mats.doorGarageGlass, mats.edgeDark, false);
        lite.userData = meta; pg.add(lite);
      }
    }
    group.add(pg);
    panels.push({ group: pg, baseS: (i + 0.5) * panelH });
  }

  const vLen = d.height - curveR, arcLen = (Math.PI / 2) * curveR;
  const placeOnTrack = (p, s) => {
    if (s <= vLen) { p.group.position.set(cx, d.sillY + s, d.z); p.group.rotation.x = 0; }
    else if (s <= vLen + arcLen) {
      const ang = (s - vLen) / curveR;
      p.group.position.set(cx, d.sillY + vLen + Math.sin(ang) * curveR, d.z - (1 - Math.cos(ang)) * curveR);
      p.group.rotation.x = -ang;
    } else {
      const horiz = s - (vLen + arcLen);
      p.group.position.set(cx, d.sillY + vLen + curveR, d.z - curveR - horiz);
      p.group.rotation.x = -Math.PI / 2;
    }
  };

  const ctrl = {
    id: d.id, data: d, group, arcLine: null, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 4.5);
      const travel = this.currentOpen * (d.height + 0.4);
      for (const p of panels) placeOnTrack(p, p.baseS + travel);
    },
  };
  ctrl.update(1.0);
  return ctrl;
}

// =============================================================================
// 4. ANDERSEN WINDOWS (BOTH X-AXIS & Z-AXIS, MULTI-PANE BAYS & TRANSOMS)
// =============================================================================
export function buildWindows(windowsData, mats, floorId) {
  const group = new THREE.Group();
  const controllers = [];

  for (const win of windowsData || []) {
    const wg = new THREE.Group();
    const meta = {
      inspectType: 'window', windowId: win.id, floorId,
      title: `${win.name} — ${win.model}`, callout: win.model, unit: win.unit, detail: win.note,
    };

    const isX = win.axis === 'x';
    const a1 = isX ? win.x1 : win.z1;
    const a2 = isX ? win.x2 : win.z2;
    const posPerp = isX ? win.z : win.x;
    const frameD = 0.56, jambT = 0.14;
    const glassMat = win.tempered ? mats.windowGlassTempered : mats.windowGlass;
    const outSign = (win.wallSide === 'left' || win.wallSide === 'rear') ? -1 : +1;

    const addBoxAxis = (u1, u2, y1, y2, v1, v2, mat, edge = mats.edgeDark, cast = true) => {
      const m = isX
        ? makeBox(u1, u2, y1, y2, posPerp + v1, posPerp + v2, mat, edge, cast)
        : makeBox(posPerp + v1, posPerp + v2, y1, y2, u1, u2, mat, edge, cast);
      if (m) { m.userData = meta; wg.add(m); }
    };

    // Perimeter frame + exterior sill trim
    addBoxAxis(a1, a1 + jambT, win.sillY, win.sillY + win.height, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a2 - jambT, a2, win.sillY, win.sillY + win.height, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a1, a2, win.sillY + win.height - jambT, win.sillY + win.height, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a1, a2, win.sillY, win.sillY + jambT, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a1 - 0.12, a2 + 0.12, win.sillY - 0.12, win.sillY + 0.03, outSign * 0.28 - 0.14, outSign * 0.28 + 0.14, mats.concreteLight);

    // Horizontal transom bar (for Front Bay Windows w/ lower tempered awnings!)
    if (win.transomY) {
      addBoxAxis(a1 + jambT, a2 - jambT, win.transomY - 0.08, win.transomY + 0.08, -frameD / 2, frameD / 2, mats.windowFrame);
    }

    // Pane divisions (exact splits or equal widths)
    const splits = win.paneSplits
      ? [a1 + jambT, ...win.paneSplits, a2 - jambT]
      : Array.from({ length: (win.panes || 1) + 1 }, (_, i) => a1 + jambT + ((a2 - a1 - 2 * jambT) * i) / (win.panes || 1));

    // Mullion bars between panes
    for (let i = 1; i < splits.length - 1; i++) {
      addBoxAxis(splits[i] - 0.07, splits[i] + 0.07, win.sillY + jambT, win.sillY + win.height - jambT, -frameD / 2, frameD / 2, mats.windowFrame);
    }

    // Hinged casement sashes
    const sashes = [];
    const h0 = win.sillY + jambT, h1 = win.sillY + win.height - jambT;
    const sh = h1 - h0;
    const nPanes = splits.length - 1;

    for (let p = 0; p < nPanes; p++) {
      const p1 = splits[p] + (p > 0 ? 0.07 : 0);
      const p2 = splits[p + 1] - (p < nPanes - 1 ? 0.07 : 0);
      const pw = p2 - p1;
      const isCenterPicture = (nPanes === 3 && p === 1);

      if (isCenterPicture) {
        // Fixed center picture window in triple bay!
        addBoxAxis(p1, p2, h0, h1, -0.03, 0.03, glassMat, null, false);
        continue;
      }

      const hingeAtP1 = (p === 0);
      const hu = hingeAtP1 ? p1 : p2;
      const pivot = new THREE.Group();
      if (isX) pivot.position.set(hu, h0, posPerp + outSign * 0.10);
      else pivot.position.set(posPerp + outSign * 0.10, h0, hu);

      const dir = hingeAtP1 ? 1 : -1;
      const sLo = Math.min(0, dir * pw), sHi = Math.max(0, dir * pw);
      const st = 0.10;
      const mk = (uLo, uHi, yLo, yHi, vLo, vHi, m, edge = mats.edgeDark) => {
        const mesh = isX
          ? makeBox(uLo, uHi, yLo, yHi, vLo, vHi, m, edge, false)
          : makeBox(vLo, vHi, yLo, yHi, uLo, uHi, m, edge, false);
        if (mesh) { mesh.userData = meta; pivot.add(mesh); }
      };
      mk(sLo, sLo + st, 0, sh, -0.06, 0.06, mats.windowFrame);
      mk(sHi - st, sHi, 0, sh, -0.06, 0.06, mats.windowFrame);
      mk(sLo, sHi, 0, st, -0.06, 0.06, mats.windowFrame);
      mk(sLo, sHi, sh - st, sh, -0.06, 0.06, mats.windowFrame);
      mk(sLo + st, sHi - st, st, sh - st, -0.02, 0.02, glassMat, null);
      if (win.grids !== false && pw >= 1.4 && sh >= 1.4) {
        const gCols = win.gridCols || 2;
        const gRows = win.gridRows || (sh >= 4.2 ? 3 : 2);
        const gw = 0.032;
        for (let gc = 1; gc < gCols; gc++) {
          const gu = sLo + st + ((sHi - sLo - 2 * st) * gc) / gCols;
          mk(gu - gw, gu + gw, st, sh - st, -0.035, 0.035, mats.windowTrim, null);
        }
        for (let gr = 1; gr < gRows; gr++) {
          const gy = st + ((sh - 2 * st) * gr) / gRows;
          mk(sLo + st, sHi - st, gy - gw, gy + gw, -0.035, 0.035, mats.windowTrim, null);
        }
      }
      wg.add(pivot);

      // Outward crank direction around +Y (opposite sign for X-wall vs Z-wall in right-handed Y-up)
      const openSign = isX
        ? (hingeAtP1 ? -1 : 1) * outSign
        : (hingeAtP1 ? 1 : -1) * outSign;
      sashes.push({ pivot, maxAngle: openSign * (Math.PI * 0.24) });
    }

    group.add(wg);
    controllers.push({
      id: win.id, floorId, data: win, group: wg, targetOpen: 0, currentOpen: 0,
      toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
      setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
      update(dt) {
        this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 6);
        for (const s of sashes) s.pivot.rotation.y = s.maxAngle * this.currentOpen;
      },
    });
  }
  return { windowsGroup: group, controllers };
}

// =============================================================================
// 5. STAIRS & RAILINGS (METAL PICKET + 42" GLASS ROOF BALCONY GUARDRAILS)
// =============================================================================
export function buildStairs(stairsData, mats) {
  const group = new THREE.Group();
  for (const st of stairsData || []) {
    const sg = new THREE.Group();
    const riserH = (st.yEnd - st.yStart) / st.risers;
    const treadCount = st.risers - 1;
    const tMat = (st.treadMat && mats[st.treadMat]) || mats.woodOak;
    const rMat = (st.riserMat && mats[st.riserMat]) || mats.stairRiser;
    const meta = {
      inspectType: 'stair', title: st.name, unit: st.unit,
      detail: `${st.risers} risers @ ${(riserH * 12).toFixed(2)}" × ${(st.treadRun * 12).toFixed(1)}" run`,
    };
    const isXAxis = st.axis === 'x';
    for (let i = 0; i < treadCount; i++) {
      const yTop = st.yStart + (i + 1) * riserH, yBase = st.yStart + i * riserH;
      let riser, tread;
      if (isXAxis) {
        const xFront = st.xStart + st.direction * i * st.treadRun;
        const xBack = xFront + st.direction * st.treadRun;
        const xMin = Math.min(xFront, xBack), xMax = Math.max(xFront, xBack);
        riser = makeBox(xMin, xMax, Math.max(st.yStart, yBase - 0.55), yTop - 0.08, st.z1, st.z2, rMat, mats.edgeLight, true);
        tread = makeBox(st.direction < 0 ? xMin : xMin - 0.08, st.direction < 0 ? xMax + 0.08 : xMax, yTop - 0.08, yTop, st.z1, st.z2, tMat, mats.edgeDark, true);
      } else {
        const zFront = st.zStart + st.direction * i * st.treadRun;
        const zBack = zFront + st.direction * st.treadRun;
        const zMin = Math.min(zFront, zBack), zMax = Math.max(zFront, zBack);
        riser = makeBox(st.x1, st.x2, Math.max(st.yStart, yBase - 0.55), yTop - 0.08, zMin, zMax, rMat, mats.edgeLight, true);
        tread = makeBox(st.x1, st.x2, yTop - 0.08, yTop, st.direction < 0 ? zMin : zMin - 0.08, st.direction < 0 ? zMax + 0.08 : zMax, tMat, mats.edgeDark, true);
      }
      if (riser) { riser.userData = meta; sg.add(riser); }
      if (tread) { tread.userData = meta; sg.add(tread); }
    }
    const openSteps = st.fullRail ? treadCount : Math.min(6, treadCount);
    const sides = st.railSide === 'both' ? ['left', 'right'] : (st.railSide && st.railSide !== 'none' ? [st.railSide] : []);
    for (const side of sides) {
      if (isXAxis) {
        const railZ = side === 'left' ? st.z1 + 0.12 : st.z2 - 0.12;
        const pStart = new THREE.Vector3(st.xStart, st.yStart + 3.0, railZ);
        const pEnd = new THREE.Vector3(st.xStart + st.direction * openSteps * st.treadRun, st.yStart + openSteps * riserH + 3.0, railZ);
        const railMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, pStart.distanceTo(pEnd)), mats.metalDark);
        railMesh.position.copy(pStart).add(pEnd).multiplyScalar(0.5);
        railMesh.lookAt(pEnd);
        sg.add(railMesh);
        for (let k = 0; k <= openSteps; k += 1) {
          const bx = st.xStart + st.direction * k * st.treadRun;
          const by0 = st.yStart + k * riserH;
          sg.add(makeBox(bx - 0.04, bx + 0.04, by0, by0 + 3.0, railZ - 0.04, railZ + 0.04, mats.metalDark, null, false));
        }
      } else {
        const railX = side === 'left' ? st.x1 + 0.12 : st.x2 - 0.12;
        const pStart = new THREE.Vector3(railX, st.yStart + 3.0, st.zStart);
        const pEnd = new THREE.Vector3(railX, st.yStart + openSteps * riserH + 3.0, st.zStart + st.direction * openSteps * st.treadRun);
        const railMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, pStart.distanceTo(pEnd)), mats.metalDark);
        railMesh.position.copy(pStart).add(pEnd).multiplyScalar(0.5);
        railMesh.lookAt(pEnd);
        sg.add(railMesh);
        for (let k = 0; k <= openSteps; k += 1) {
          const bz = st.zStart + st.direction * k * st.treadRun;
          const by0 = st.yStart + k * riserH;
          sg.add(makeBox(railX - 0.04, railX + 0.04, by0, by0 + 3.0, bz - 0.04, bz + 0.04, mats.metalDark, null, false));
        }
      }
    }
    group.add(sg);
  }
  return group;
}

export function buildRailings(railingsData, mats) {
  const railGroup = new THREE.Group();
  const deckRailGroup = new THREE.Group();

  for (const r of railingsData || []) {
    const target = r.isDeck ? deckRailGroup : railGroup;
    const pts = r.pts;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.05) continue;
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const ang = Math.atan2(-(z2 - z1), x2 - x1);

      const segG = new THREE.Group();
      segG.position.set(cx, r.y, cz);
      segG.rotation.y = ang;

      if (r.kind === 'glassGuard') {
        const gMat = (r.glassMat && mats[r.glassMat]) || mats.balconyGlass;
        if (r.frameless) {
          // Rooftop frameless tempered glass panels clamped on short stub black posts
          segG.add(makeBox(-len / 2 + 0.05, len / 2 - 0.05, 0.14, r.height, -0.025, 0.025, gMat, mats.edgeLight, false));
          const nPosts = Math.max(2, Math.ceil(len / 4.5) + 1);
          for (let k = 0; k < nPosts; k++) {
            const px = -len / 2 + (len * k) / (nPosts - 1);
            segG.add(makeBox(px - 0.06, px + 0.06, 0, 0.55, -0.07, 0.07, mats.metalDark, null, true));
          }
        } else {
          // Framed privacy/balcony glass panels + top/bottom black rails
          segG.add(makeBox(-len / 2, len / 2, r.height - 0.14, r.height, -0.09, 0.09, mats.metalDark, null, true));
          segG.add(makeBox(-len / 2, len / 2, 0.08, 0.22, -0.07, 0.07, mats.metalDark, null, false));
          segG.add(makeBox(-len / 2 + 0.08, len / 2 - 0.08, 0.20, r.height - 0.14, -0.03, 0.03, gMat, null, false));
          const nPosts = Math.max(2, Math.ceil(len / 5.0) + 1);
          for (let k = 0; k < nPosts; k++) {
            const px = -len / 2 + (len * k) / (nPosts - 1);
            segG.add(makeBox(px - 0.08, px + 0.08, 0, r.height, -0.09, 0.09, mats.metalDark, null, true));
          }
        }
      } else {
        // Matte black vertical aluminum pickets @ 4"-5" O.C. + end posts
        segG.add(makeBox(-len / 2, len / 2, r.height - 0.14, r.height, -0.09, 0.09, mats.metalDark, null, true));
        segG.add(makeBox(-len / 2, len / 2, 0.08, 0.22, -0.07, 0.07, mats.metalDark, null, false));
        const step = 0.40;
        for (let px = -len / 2; px <= len / 2 + 0.01; px += step) {
          const w = (Math.abs(px + len / 2) < 0.05 || Math.abs(px - len / 2) < 0.05) ? 0.13 : 0.04;
          segG.add(makeBox(px - w / 2, px + w / 2, 0, r.height, -w / 2, w / 2, mats.metalDark, null, false));
        }
      }
      target.add(segG);
    }
  }
  return { railGroup, deckRailGroup };
}

// =============================================================================
// 6. BUILT-INS (KITCHENS, BATHS, TUBS, FIREPLACES, WINDOW SEATS, APPLIANCES)
// =============================================================================
export function buildBuiltIns(items, mats) {
  const group = new THREE.Group();
  for (const b of items || []) {
    const meta = { inspectType: 'fixture', title: b.label, unit: b.unit, detail: b.kind };
    let mesh = null;

    if (b.kind === 'cabinetCounter') {
      const fg = new THREE.Group();
      const bMat = (b.baseMat && mats[b.baseMat]) || mats.cabinetWood;
      const tMat = (b.topMat && mats[b.topMat]) || mats.counterQuartz;
      const base = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height - 0.12, b.z1, b.z2, bMat, mats.edgeDark);
      const top = makeBox(b.x1 - 0.04, b.x2 + 0.04, b.y1 + b.height - 0.12, b.y1 + b.height, b.z1 - 0.04, b.z2 + 0.04, tMat, mats.edgeDark);
      [base, top].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      if (b.sink) {
        const sk = makeBox(b.sink.x1, b.sink.x2, b.y1 + b.height - 0.03, b.y1 + b.height + 0.015, b.sink.z1, b.sink.z2, mats.applianceSteel, mats.edgeDark, false);
        sk.userData = meta; fg.add(sk);
      }
      mesh = fg;
    } else if (b.kind === 'boxTrim') {
      const m = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, (b.material && mats[b.material]) || mats.walnutSalt, b.noEdge ? null : mats.edgeLight, b.shadow !== false);
      if (m) { m.userData = meta; mesh = m; }
    } else if (b.kind === 'trayCeiling') {
      const fg = new THREE.Group();
      const cMat = mats.ceilingVilla || mats.interior;
      const sMat = mats.oakSlat || mats.woodOak;
      // 4 perimeter drywall soffit bands around recessed wood-slat inlay
      const bands = [
        [b.x1, b.x2, b.z1, b.inZ1], [b.x1, b.x2, b.inZ2, b.z2],
        [b.x1, b.inX1, b.inZ1, b.inZ2], [b.inX2, b.x2, b.inZ1, b.inZ2],
      ];
      for (const [bx1, bx2, bz1, bz2] of bands) {
        const bm = makeBox(bx1, bx2, b.y1, b.y2, bz1, bz2, cMat, mats.edgeLight, false);
        if (bm) { bm.userData = meta; fg.add(bm); }
      }
      // Recessed warm oak acoustic slat ceiling panel
      const slat = makeBox(b.inX1, b.inX2, b.y2 - 0.10, b.y2, b.inZ1, b.inZ2, sMat, mats.edgeDark, false);
      if (slat) { slat.userData = meta; fg.add(slat); }
      mesh = fg;
    } else if (b.kind === 'livingArches') {
      const fg = new THREE.Group();
      const cabMat = mats.cabinetWood;
      const nicheMat = mats.interior;
      // Base cabinet + top counter + 3 open shelves inside recessed flanking niche
      const cab = makeBox(b.x1, b.x2, b.y1, b.y1 + 2.75, b.z1, b.z2, cabMat, mats.edgeDark);
      const back = makeBox(b.x2 - 0.12, b.x2, b.y1 + 2.75, b.y1 + 8.00, b.z1 + 0.25, b.z2 - 0.25, nicheMat, mats.edgeLight, false);
      if (cab) { cab.userData = meta; fg.add(cab); }
      if (back) { back.userData = meta; fg.add(back); }
      for (const sy of [3.95, 5.20, 6.45]) {
        const sh = makeBox(b.x1 + 0.12, b.x2 - 0.10, b.y1 + sy, b.y1 + sy + 0.12, b.z1 + 0.30, b.z2 - 0.30, cabMat, mats.edgeLight, false);
        if (sh) { sh.userData = meta; fg.add(sh); }
      }
      mesh = fg;
    } else if (b.kind === 'wetRoom') {
      const fg = new THREE.Group();
      const tMat = mats.travertine || mats.tileWarm;
      const bMat = mats.brassBrushed || mats.metalDark;
      // Continuous white quartz curb + frameless glass + brass top/side channels
      const curb = makeBox(b.x1, b.x2, b.y1, b.y1 + 0.333, b.z2 - 0.16, b.z2 + 0.16, mats.ceramicWhite, mats.edgeLight);
      const glass = makeBox(b.x1, b.x2, b.y1 + 0.333, b.y1 + 8.00, b.z2 - 0.04, b.z2 + 0.04, mats.showerGlass, null, false);
      const bRail = makeBox(b.x1, b.x2, b.y1 + 7.95, b.y1 + 8.05, b.z2 - 0.06, b.z2 + 0.06, bMat, null, false);
      // Travertine walls (West, Rear, East)
      const wW = makeBox(b.x1, b.x1 + 0.08, b.y1, b.y2, b.z1, b.z2, tMat, null, false);
      const wR = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z1 + 0.08, tMat, null, false);
      const wE = makeBox(b.x2 - 0.08, b.x2, b.y1, b.y2, b.z1, b.z2, tMat, null, false);
      // Built-in travertine shower bench on East wall
      const bench = makeBox(b.x2 - 1.50, b.x2 - 0.08, b.y1, b.y1 + 1.50, b.z1 + 0.08, b.z2 - 0.18, tMat, mats.edgeDark);
      // Freestanding matte white oval soaking tub on West end + brushed brass floor filler
      const tub = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.02, 1.90, 24), mats.tubWhite);
      tub.scale.set(1.0, 1.0, 1.55);
      tub.position.set(b.x1 + 1.45, b.y1 + 0.95, (b.z1 + b.z2) * 0.5);
      tub.castShadow = true; tub.receiveShadow = true;
      const filler = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.75, 10), bMat);
      filler.position.set(b.x1 + 0.55, b.y1 + 1.38, b.z2 - 0.55);
      [curb, glass, bRail, wW, wR, wE, bench, tub, filler].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'mudroomCubbies') {
      const fg = new THREE.Group();
      const wMat = mats.walnutSalt || mats.cabinetWood;
      // Twin 1'-3" tall lockers (front & rear ends) + center 4'-3" bench, open shoe shelf & upper cabinets
      const l1 = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z1 + 1.25, wMat, mats.edgeDark);
      const l2 = makeBox(b.x1, b.x2, b.y1, b.y2, b.z2 - 1.25, b.z2, wMat, mats.edgeDark);
      const back = makeBox(b.x2 - 0.08, b.x2, b.y1, b.y2, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeLight, false);
      const bench = makeBox(b.x1, b.x2, b.y1 + 1.35, b.y1 + 1.55, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeDark);
      const shoe = makeBox(b.x1 + 0.08, b.x2, b.y1 + 0.45, b.y1 + 0.55, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeLight, false);
      const upper = makeBox(b.x1, b.x2, b.y2 - 1.50, b.y2, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeDark);
      [l1, l2, back, bench, shoe, upper].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'windowSeat') {
      const fg = new THREE.Group();
      const base = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height - 0.15, b.z1, b.z2, mats.interior, mats.edgeLight);
      const cap = makeBox(b.x1, b.x2, b.y1 + b.height - 0.15, b.y1 + b.height, b.z1, b.z2, mats.woodOak, mats.edgeDark);
      [base, cap].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'appliance') {
      mesh = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.applianceSteel, mats.edgeDark);
      if (mesh) mesh.userData = meta;
    } else if (b.kind === 'bathtub') {
      const fg = new THREE.Group();
      if (b.shape === 'oval') {
        const w = b.x2 - b.x1, d = b.z2 - b.z1;
        const cx = (b.x1 + b.x2) * 0.5, cz = (b.z1 + b.z2) * 0.5;
        const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.86, b.height, 28), mats.tubWhite);
        outer.scale.set(w * 0.5, 1.0, d * 0.5);
        outer.position.set(cx, b.y1 + b.height * 0.5, cz);
        outer.castShadow = true; outer.receiveShadow = true;
        addEdges(outer, mats.edgeLight, 35);
        const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.08, 24), mats.tileBath);
        basin.scale.set(w * 0.5, 1.0, d * 0.5);
        basin.position.set(cx, b.y1 + b.height - 0.02, cz);
        outer.userData = meta; basin.userData = meta;
        fg.add(outer, basin);
      } else {
        const outer = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.tubWhite, mats.edgeDark);
        const basin = makeBox(b.x1 + 0.35, b.x2 - 0.35, b.y1 + b.height - 0.05, b.y1 + b.height + 0.02, b.z1 + 0.4, b.z2 - 0.4, mats.tileBath, mats.edgeLight, false);
        [outer, basin].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      }
      mesh = fg;
    } else if (b.kind === 'fireplaceChase') {
      const fg = new THREE.Group();
      const chase = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, (b.bodyMat && mats[b.bodyMat]) || mats.interior, mats.edgeDark);
      chase.userData = meta; fg.add(chase);
      const fx = b.faceDir < 0 ? b.x1 - 0.04 : b.x2 + 0.04;
      const box = makeBox(fx - 0.06, fx + 0.06, b.y1 + 1.4, b.y1 + 2.8, b.z1 + 0.65, b.z2 - 0.65, mats.fireplaceBody, mats.edgeDark, false);
      const glow = makeBox(fx + b.faceDir * 0.04, fx + b.faceDir * 0.07, b.y1 + 1.55, b.y1 + 2.45, b.z1 + 0.85, b.z2 - 0.85, mats.fireplaceGlow, null, false);
      box.userData = meta; glow.userData = meta; fg.add(box, glow);
      mesh = fg;
    } else if (b.kind === 'shower') {
      const fg = new THREE.Group();
      const pan = makeBox(b.x1, b.x2, b.y1, b.y1 + 0.22, b.z1, b.z2, (b.panMat && mats[b.panMat]) || mats.ceramicWhite, mats.edgeLight, false);
      const glass = makeBox(b.x1, b.x2, b.y1 + 0.22, b.y1 + 7.0, b.glassZ - 0.04, b.glassZ + 0.04, mats.showerGlass, mats.edgeLight, false);
      pan.userData = meta; glass.userData = meta; fg.add(pan, glass);
      mesh = fg;
    } else if (b.kind === 'vanity') {
      const fg = new THREE.Group();
      const vMat = (b.baseMat && mats[b.baseMat]) || mats.cabinetWood;
      const tMat = (b.topMat && mats[b.topMat]) || mats.counterQuartz;
      const cab = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height - 0.1, b.z1, b.z2, vMat, mats.edgeDark);
      const top = makeBox(b.x1, b.x2, b.y1 + b.height - 0.1, b.y1 + b.height, b.z1, b.z2, tMat, mats.edgeDark);
      const cx = (b.x1 + b.x2) * 0.5, cz = (b.z1 + b.z2) * 0.5;
      const bowl = makeBox(cx - 0.45, cx + 0.45, b.y1 + b.height - 0.03, b.y1 + b.height + 0.03, cz - 0.55, cz + 0.55, mats.ceramicWhite, mats.edgeLight, false);
      [cab, top, bowl].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'toilet') {
      const fg = new THREE.Group();
      fg.position.set(b.x, b.y1, b.z);
      fg.rotation.y = b.rotY || 0;
      const tank = makeBox(-0.90, -0.28, 1.15, 2.55, -0.68, 0.68, mats.ceramicWhite, mats.edgeLight);
      const base = makeBox(-0.80, 0.80, 0, 1.30, -0.55, 0.55, mats.ceramicWhite, mats.edgeLight);
      tank.userData = meta; base.userData = meta; fg.add(tank, base);
      mesh = fg;
    } else if (b.kind === 'mechanical') {
      mesh = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.mechanicalGrey, mats.edgeDark);
      if (mesh) mesh.userData = meta;
    } else if (b.kind === 'cylinder') {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(b.radius, b.radius, b.height, 20), mats.waterHeaterBlue);
      cyl.position.set(b.x, b.y1 + b.height * 0.5, b.z);
      cyl.castShadow = true; cyl.receiveShadow = true;
      addEdges(cyl, mats.edgeDark, 30);
      cyl.userData = meta;
      mesh = cyl;
    } else if (b.kind === 'acCondenser') {
      const fg = new THREE.Group();
      const box = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.acUnit, mats.edgeDark);
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 20), mats.metalDark);
      fan.position.set((b.x1 + b.x2) * 0.5, b.y1 + b.height + 0.04, (b.z1 + b.z2) * 0.5);
      box.userData = meta; fan.userData = meta; fg.add(box, fan);
      mesh = fg;
    } else if (b.kind === 'deckPost') {
      const fg = new THREE.Group();
      const hs = b.size * 0.5;
      const post = makeBox(b.x - hs, b.x + hs, b.y1, b.y2, b.z - hs, b.z + hs, mats.woodPT, mats.edgeDark, true);
      if (post) { post.userData = meta; fg.add(post); }
      // 18" dia concrete pier footing top collar (Sheet A2/A3)
      if (b.pierTopY !== undefined) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.55, 16), mats.concreteLight);
        pier.position.set(b.x, b.pierTopY - 0.25, b.z);
        pier.receiveShadow = true;
        pier.userData = meta;
        fg.add(pier);
      }
      mesh = fg;
    } else if (b.kind === 'deckGirder') {
      const dx = b.p2[0] - b.p1[0], dz = b.p2[1] - b.p1[1];
      const len = Math.hypot(dx, dz);
      const h = b.y2 - b.y1;
      const gMesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, b.width || 0.42), mats.woodPT);
      gMesh.position.set((b.p1[0] + b.p2[0]) * 0.5, (b.y1 + b.y2) * 0.5, (b.p1[1] + b.p2[1]) * 0.5);
      gMesh.rotation.y = Math.atan2(-dz, dx);
      gMesh.castShadow = true; gMesh.receiveShadow = true;
      addEdges(gMesh, mats.edgeDark);
      gMesh.userData = meta;
      mesh = gMesh;
    } else if (b.kind === 'deckDivider') {
      const fg = new THREE.Group();
      const body = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, mats.stuccoWall, mats.edgeDark, true);
      const pad = b.capPad || 0.08;
      const cap = makeBox(b.x1 - pad, b.x2 + pad, b.y2, b.capY2 || (b.y2 + 0.14), b.z1 - pad, b.z2 + pad, mats.metalAccent, mats.edgeDark, true);
      if (body) { body.userData = meta; fg.add(body); }
      if (cap) { cap.userData = meta; fg.add(cap); }
      mesh = fg;
    }
    if (mesh) group.add(mesh);
  }
  return group;
}

// =============================================================================
// 8. PIXEL-REGISTERED PDF VALIDATION OVERLAY SHADER
// =============================================================================
export function buildPdfOverlay(regConfig) {
  const isVertical = !!regConfig.planeAxis || regConfig.orientation === 'vertical';
  // Lightweight 1x1 white placeholder until sheet is toggled visible (instant page load + file:// safe!)
  const placeholder = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  placeholder.needsUpdate = true;

  const uniforms = {
    uMap: { value: placeholder },
    uOpacity: { value: 0.92 },
    uTint: { value: new THREE.Color(0xd90077) },
    uPaperAlpha: { value: 0.0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform sampler2D uMap; uniform float uOpacity; uniform vec3 uTint; uniform float uPaperAlpha;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(uMap, vUv);
        float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        float ink = smoothstep(0.93, 0.45, lum);
        vec3 col = mix(vec3(1.0), uTint, ink);
        float alpha = mix(uPaperAlpha, 1.0, ink) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  let geo, mesh;
  if (isVertical) {
    const uMin = regConfig.bounds?.uMin ?? regConfig.uMin;
    const uMax = regConfig.bounds?.uMax ?? regConfig.uMax;
    const yMin = regConfig.bounds?.yMin ?? regConfig.yMin;
    const yMax = regConfig.bounds?.yMax ?? regConfig.yMax;
    const offset = regConfig.defaultOffset ?? regConfig.planePos;
    geo = new THREE.PlaneGeometry(uMax - uMin, yMax - yMin);
    if (regConfig.flipU) {
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1.0 - uv.getX(i));
      uv.needsUpdate = true;
    }
    mesh = new THREE.Mesh(geo, mat);
    const uMid = (uMin + uMax) * 0.5;
    const yMid = (yMin + yMax) * 0.5;
    if (regConfig.facing === '+z') {
      mesh.rotation.y = 0;
      mesh.position.set(uMid, yMid, offset);
    } else if (regConfig.facing === '-z') {
      mesh.rotation.y = Math.PI;
      mesh.position.set(uMid, yMid, offset);
    } else if (regConfig.facing === '+x') {
      mesh.rotation.y = Math.PI / 2;
      mesh.position.set(offset, yMid, uMid);
    } else {
      mesh.rotation.y = -Math.PI / 2;
      mesh.position.set(offset, yMid, uMid);
    }
  } else {
    const { xMin, xMax, zMin, zMax } = regConfig.bounds;
    geo = new THREE.PlaneGeometry(xMax - xMin, zMax - zMin);
    geo.rotateX(-Math.PI / 2);
    mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((xMin + xMax) * 0.5, regConfig.defaultY, (zMin + zMax) * 0.5);
  }
  mesh.renderOrder = 50;
  mesh.visible = false;

  let loaded = false;
  const ensureLoaded = (onReady = null) => {
    if (loaded) { if (onReady) onReady(); return; }
    loaded = true;
    const inlineMap = typeof window !== 'undefined' ? window.__INLINE_OVERLAYS : null;
    const src = (inlineMap && inlineMap[regConfig.image]) || regConfig.image;
    const img = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      uniforms.uMap.value = tex;
      if (onReady) onReady();
    };
    img.src = src;
  };

  return {
    mesh, uniforms, ensureLoaded, isVertical, regConfig,
    setOffset(val) {
      if (!isVertical) mesh.position.y = val;
      else if (regConfig.planeAxis === 'xy' || regConfig.axis === 'Z') mesh.position.z = val;
      else mesh.position.x = val;
    },
    setTheme(theme) {
      if (theme === 'magenta') { uniforms.uTint.value.setHex(0xd90077); uniforms.uPaperAlpha.value = 0.0; }
      else if (theme === 'cyan') { uniforms.uTint.value.setHex(0x0284c7); uniforms.uPaperAlpha.value = 0.0; }
      else { uniforms.uTint.value.setHex(0x0f172a); uniforms.uPaperAlpha.value = 0.52; }
    },
  };
}

// =============================================================================
// 9. UNIFIED FLOOR LEVEL BUILDER (WORKS FOR BASEMENT, 1ST, 2ND, AND ATTIC!)
// =============================================================================
export function buildFloorLevel(floorData, mats) {
  const root = new THREE.Group();
  root.name = `Level_${floorData.id}`;

  const slabsGroup = new THREE.Group();
  const decksGroup = new THREE.Group();
  for (const s of floorData.slabs || []) {
    const mat = mats[s.material] || mats.concrete;
    let m = null;
    if (s.slopedPolygon) {
      m = makeSlopedPolygonSlab(s.slopedPolygon, s.zFront, s.zRear, s.yFront, s.yRear, s.thickness, mat, mats.edgeLight);
    } else if (s.polygon) {
      m = makePolygonPrism(s.polygon, s.yTop - s.thickness, s.yTop, mat, mats.edgeLight, false);
    } else if (s.yFront !== undefined) {
      m = makeSlopedSlab(s.x1, s.x2, s.z1, s.z2, s.yRear, s.yFront, s.thickness, mat, mats.edgeLight);
    } else {
      m = makeBox(s.x1, s.x2, s.yTop - s.thickness, s.yTop, s.z1, s.z2, mat, mats.edgeLight, !!s.isDeck);
    }
    if (m) {
      m.userData = { inspectType: 'slab', title: s.label, unit: s.unit };
      (s.isDeck ? decksGroup : slabsGroup).add(m);
    }
  }
  root.add(slabsGroup, decksGroup);

  const extWallsGroup = new THREE.Group();
  const intWallsGroup = new THREE.Group();
  for (const w of floorData.walls || []) {
    const wg = buildWallWithOpenings(w, mats);
    const isExt = ['exteriorBrick', 'exteriorHardie', 'hardieShake', 'charcoalTrim', 'metalAccent', 'stuccoWall'].includes(w.kind);
    (isExt ? extWallsGroup : intWallsGroup).add(wg);
  }
  root.add(extWallsGroup, intWallsGroup);

  const { doorsGroup, swingArcsGroup, controllers: doorControllers } = buildDoors(floorData.doors, mats, floorData.id);
  root.add(doorsGroup, swingArcsGroup);

  const { windowsGroup, controllers: windowControllers } = buildWindows(floorData.windows, mats, floorData.id);
  root.add(windowsGroup);

  const stairsGroup = buildStairs(floorData.stairs, mats);
  root.add(stairsGroup);

  const { railGroup, deckRailGroup } = buildRailings(floorData.railings, mats);
  root.add(railGroup, deckRailGroup);

  const builtInsGroup = buildBuiltIns(floorData.builtIns, mats);
  root.add(builtInsGroup);

  const labelsGroup = new THREE.Group();
  for (const r of floorData.rooms || []) {
    const bg = r.unit === 'LWH' ? 'rgba(180,83,9,0.88)'
      : r.unit === 'Suite' ? 'rgba(126,34,120,0.88)'
      : 'rgba(14,116,144,0.88)';
    const sp = makeTextSprite(`${r.name}\n${r.planDim}`, bg, '#ffffff', 20);
    sp.position.set(r.center[0], r.y + 4.4, r.center[1]);
    labelsGroup.add(sp);
  }
  root.add(labelsGroup);

  return {
    id: floorData.id,
    data: floorData,
    root,
    slabsGroup,
    decksGroup,
    extWallsGroup,
    intWallsGroup,
    doorsGroup,
    swingArcsGroup,
    windowsGroup,
    stairsGroup,
    railGroup,
    deckRailGroup,
    builtInsGroup,
    labelsGroup,
    roofGroup: null,
    doorControllers,
    windowControllers,
  };
}
