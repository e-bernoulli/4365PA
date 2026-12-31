/**
 * 4365 Prince Albert St, Vancouver, BC V5V 4J8 — Complete Interactive 3D Architectural Model
 * Application Controller:
 *  - Main House (Basement w/ 2BR Legal Suite, Main, Upper, Recessed Rooftop Deck + Flared Hip Roof)
 *  - 1.5-Storey Laneway House (Main, Upper + 8.5:12 Gable Roof w/ Shed & Gable Dormers; NO Garage)
 *  - Live Map View (ESRI Topo) & Earth View (ESRI Satellite) draped under the 3D model
 *  - 6 Pixel-Registered PDF Validation Overlays (Site A1, Bsmt/Main A2, Upper A3, LWH Main/Upper)
 *  - 24h Day/Night & Day-of-Year NOAA Solar Simulator (Pacific Time PDT/PST)
 */

import * as THREE from 'three';
import { PROJECT } from './data/project.js';
import { FLOOR0_BASEMENT } from './data/floor0_basement.js';
import { FLOOR1_MAIN } from './data/floor1_main.js';
import { FLOOR2_UPPER } from './data/floor2_upper.js';
import { FLOOR3_ROOFTOP } from './data/floor3_rooftop.js';
import { LANEWAY_MAIN, LANEWAY_UPPER } from './data/laneway.js';
import { createMaterials } from './engine/materials.js';
import { CameraController } from './engine/camera.js';
import { computeSunPosition, computeSolarArcPoints, formatHour, dayOfYear, monthDayFromDoy } from './engine/solar.js';
import { buildSite, buildGeoGround, buildFloorLevel, buildPdfOverlay } from './engine/builder.js';
import { buildRoof } from './engine/roof.js';
import { buildTeslaModelY } from './engine/vehicle.js';
import { MeasureTool, formatFeetInches } from './engine/measure.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FLOOR_DATA = [FLOOR0_BASEMENT, FLOOR1_MAIN, FLOOR2_UPPER, FLOOR3_ROOFTOP, LANEWAY_MAIN, LANEWAY_UPPER];

const OV_CHECK_MAP = {
  a1Site:     'chk-pdf-a1',
  a2Basement: 'chk-pdf-a2b',
  a2Main:     'chk-pdf-a2m',
  a3Upper:    'chk-pdf-a3u',
  lwhMain:    'chk-pdf-lwh0',
  lwhUpper:   'chk-pdf-lwh1',
};

class App {
  constructor() {
    this.canvas = document.getElementById('gl');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.localClippingEnabled = true;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbe8f4);
    this.scene.fog = new THREE.FogExp2(0xdbe8f4, 0.0012);

    this.perspCamera = new THREE.PerspectiveCamera(45, 1, 0.25, 950);
    this.orthoCamera = new THREE.OrthographicCamera(-40, 40, 30, -30, 0.25, 950);
    this.camCtrl = new CameraController(this.perspCamera, this.orthoCamera, this.canvas);

    // Horizontal section cut plane (clips building geometry above cutY; site/street/neighbors stay untouched)
    this.clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 999);
    this.mats = createMaterials();
    this._attachClipping(this.mats);

    this._setupLights();
    this._setupEnvMap();

    // Build Site, Prince Albert St + Rear Lane, Parking Pad, Pavers, Fences, Compass & 3×3 Neighborhood
    this.site = buildSite(this.mats);
    this.scene.add(
      this.site.lotGroup,
      this.site.streetGroup,
      this.site.landscapeGroup,
      this.site.easementGroup,
      this.site.neighborsGroup,
      this.site.oppositeGroup,
      this.site.rearNeighborsGroup,
      this.site.compassGroup
    );

    // Build Live Satellite (Earth) & Street Map Ground Layer (zoom-19 ESRI tiles)
    this.geoGround = buildGeoGround();
    this.scene.add(this.geoGround.group);
    this.geoMode = 'ground';

    // Build To-Scale White Tesla Model Y (North Crushed-Gravel Parking Pad by default!)
    this.refCar = buildTeslaModelY();
    this.carLoc = 'pad';
    this.scene.add(this.refCar);
    this.setCarLocation('pad');

    // Build Main House (4 levels + MainRoof) & Laneway House (2 levels + LwhRoof)
    this.buildingGroup = new THREE.Group();
    this.buildingGroup.name = 'BuildingAllLevels';
    this.mainGroup = new THREE.Group();
    this.mainGroup.name = 'MainHouseGroup';
    this.lwhGroup = new THREE.Group();
    this.lwhGroup.name = 'LanewayHouseGroup';
    this.buildingGroup.add(this.mainGroup, this.lwhGroup);

    this.floors = {};
    this.allDoorControllers = [];
    this.allWindowControllers = [];

    for (const fd of FLOOR_DATA) {
      const lvl = buildFloorLevel(fd, this.mats);
      lvl.labelsGroup.visible = false;
      this.floors[fd.id] = lvl;
      if (fd.building === 'lwh') this.lwhGroup.add(lvl.root);
      else this.mainGroup.add(lvl.root);
      this.allDoorControllers.push(...lvl.doorControllers);
      this.allWindowControllers.push(...lvl.windowControllers);
    }

    const roofAssembly = buildRoof(null, this.mats);
    this.mainRoofGroup = roofAssembly.getObjectByName('MainRoof');
    this.lwhRoofGroup = roofAssembly.getObjectByName('LwhRoof');
    if (this.mainRoofGroup) this.mainGroup.add(this.mainRoofGroup);
    if (this.lwhRoofGroup) this.lwhGroup.add(this.lwhRoofGroup);

    this.scene.add(this.buildingGroup);

    // Build All 6 Plan + 8 Vertical Elevation Pixel-Registered PDF Validation Overlays
    const pr = PROJECT.pdfRegistration;
    this.overlays = {
      a1Site:        buildPdfOverlay(pr.a1Site),
      a2Basement:    buildPdfOverlay(pr.a2Basement),
      a2Main:        buildPdfOverlay(pr.a2Main),
      a3Upper:       buildPdfOverlay(pr.a3Upper),
      lwhMain:       buildPdfOverlay(pr.lwhMain),
      lwhUpper:      buildPdfOverlay(pr.lwhUpper),
      elevMainEast:  buildPdfOverlay(pr.elevMainEast),
      elevMainWest:  buildPdfOverlay(pr.elevMainWest),
      elevMainNorth: buildPdfOverlay(pr.elevMainNorth),
      elevMainSouth: buildPdfOverlay(pr.elevMainSouth),
      elevLwhEast:   buildPdfOverlay(pr.elevLwhEast),
      elevLwhWest:   buildPdfOverlay(pr.elevLwhWest),
      elevLwhNorth:  buildPdfOverlay(pr.elevLwhNorth),
      elevLwhSouth:  buildPdfOverlay(pr.elevLwhSouth),
    };
    for (const ov of Object.values(this.overlays)) {
      ov.mesh.visible = false;
      this.scene.add(ov.mesh);
    }

    this.measure = new MeasureTool(this.scene, info => this._renderMeasureReadout(info));

    this.solar = { month: 6, day: 21, hour: 10.5, playing: false, speed: 1.8 };
    this._lastArcKey = '';
    this.doorAnimDemo = false;
    this.demoPhase = 0;
    this.dwFilter = 'all';

    // Default pose: exterior/sliding doors closed, interior swing doors open 40°
    this.allDoorControllers.forEach(c => {
      const isExt = c.data.type === 'overhead' || c.data.type === 'slider' || c.data.type === 'exteriorEntry' || c.data.type === 'bifold';
      c.setTarget(isExt ? 0.0 : 0.40);
      c.currentOpen = c.targetOpen;
      c.update(1.0);
    });

    // Opening camera: SE-East front 3/4 view matching IMG_03
    this.camCtrl.setImmediate([13, 12, 30], 56, 1.40, -0.14, false);

    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = { x: 0, y: 0 };
    this._setupPicking();
    this._setupUI();
    this._syncDateUI();
    this._updateSolar();

    this.resize();
    window.addEventListener('resize', () => this.resize());

    window.__app = this;
    const q = new URLSearchParams(window.location.search);
    this.snapMode = q.get('snap') === '1';
    this._applyUrlParams();

    this.lastTime = performance.now();
    if (this.snapMode) {
      const renderOnce = () => {
        this.camCtrl.update(0);
        this.renderer.render(this.scene, this.camCtrl.camera);
      };
      renderOnce();
      requestAnimationFrame(renderOnce);
      setInterval(() => requestAnimationFrame(renderOnce), 350);
      THREE.DefaultLoadingManager.onLoad = () => { renderOnce(); requestAnimationFrame(renderOnce); };
    } else {
      this._loop(this.lastTime);
    }
  }

  _attachClipping(mats) {
    const clipKeys = [
      'exteriorHardie', 'exteriorHardieXray', 'exteriorBrick', 'exteriorBrickXray', 'hardieShake', 'stuccoWall',
      'charcoalTrim', 'charcoalFascia', 'metalAccent', 'cedarSoffit', 'lwhSoffit', 'gutterGrey', 'concretePier',
      'roofShingle', 'roofMembrane', 'deckComposite', 'rooftopDeck', 'balconyDeck', 'balconyGlass', 'rooftopGlass',
      'concrete', 'concreteLight', 'concretePatio', 'paver', 'paverBorder', 'crushedGravel', 'cedarFence', 'blackGate',
      'doorExterior', 'frontDoorEspresso', 'lwhEntryDoor', 'doorFire', 'doorInterior', 'doorLouver', 'doorGarage',
      'doorGarageGlass', 'doorHardware', 'blackHardware', 'windowFrame', 'windowTrim', 'windowGlass', 'windowGlassTempered',
      'interior', 'ceilingVilla', 'partyWall', 'fireWall', 'woodFloor', 'stairOak', 'woodOak', 'stairRiser', 'metalDark', 'woodPT',
      'cabinetWood', 'kitchenWhite', 'kitchenGreigeIsland', 'walnutSalt', 'walnutDark', 'counterQuartz', 'quartzWaterfall',
      'marbleHexBacksplash', 'subwayWhite', 'fireplaceConcreteTile', 'fireplaceBody', 'fireplaceGlow',
      'applianceSteel', 'tubWhite', 'ceramicWhite', 'tileLight', 'tileWarm', 'tileBath', 'tileMasterFloor',
      'masterBathWall', 'masterVanity', 'otherBathFloor', 'showerGlass', 'brassBrushed',
      'bsmtFloor', 'bsmtKitchen', 'bsmtWall', 'mechanicalGrey', 'waterHeaterBlue', 'acUnit',
    ];
    for (const k of clipKeys) {
      if (mats[k]) mats[k].clippingPlanes = [this.clipPlane];
    }
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x7c7468, 0.78);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 2.15);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 520;
    const d = 195;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.05;
    this.sunLight.target.position.set(13, 10, -4);
    this.scene.add(this.sunLight, this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(0xc2dcf5, 0.38);
    this.fillLight.position.set(-45, 65, 45);
    this.scene.add(this.fillLight);

    this.solarVizGroup = new THREE.Group();
    this.sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    this.solarVizGroup.add(this.sunOrb);

    this.sunRayLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 2.8, gapSize: 1.8, transparent: true, opacity: 0.7 })
    );
    this.solarVizGroup.add(this.sunRayLine);

    this.sunArcLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.75 })
    );
    this.solarVizGroup.add(this.sunArcLine);
    this.scene.add(this.solarVizGroup);
  }

  _setupEnvMap() {
    if (!THREE.PMREMGenerator) return;
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0xc8dcf0);
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(20, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xeaf4ff, side: THREE.BackSide })
      );
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 40),
        new THREE.MeshBasicMaterial({ color: 0xbab4aa, side: THREE.DoubleSide })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -4;
      const warmPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff5e0, side: THREE.DoubleSide })
      );
      warmPanel.position.set(8, 6, 8);
      warmPanel.lookAt(0, 0, 0);
      envScene.add(top, floor, warmPanel);
      this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
    } catch (_) {
      // Headless fallback: rely on directional + hemisphere lighting
    }
  }

  setGeoMode(mode) {
    this.geoMode = mode;
    const isGeo = mode === 'map' || mode === 'earth';
    this.geoGround.mapLayer.mesh.visible = (mode === 'map');
    this.geoGround.earthLayer.mesh.visible = (mode === 'earth');

    this.site.lotGroup.visible = !isGeo;
    this.site.streetGroup.visible = !isGeo;
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
    setChk('chk-lot', !isGeo);
    setChk('chk-street', !isGeo);

    document.querySelectorAll('#geo-mode-bar button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.geo === mode);
    });

    const elStatus = document.getElementById('geo-status');
    const triggerSnap = () => {
      if (this.snapMode) {
        requestAnimationFrame(() => {
          this.camCtrl.update(0);
          this.renderer.render(this.scene, this.camCtrl.camera);
        });
      }
    };

    if (mode === 'ground') {
      if (elStatus) elStatus.textContent = '3D Ground';
    } else if (mode === 'map') {
      if (elStatus) elStatus.textContent = 'Map Overlay';
      this.geoGround.mapLayer.ensureLoaded(msg => { if (elStatus) elStatus.textContent = msg; }, triggerSnap);
    } else if (mode === 'earth') {
      if (elStatus) elStatus.textContent = 'Satellite Overlay';
      this.geoGround.earthLayer.ensureLoaded(msg => { if (elStatus) elStatus.textContent = msg; }, triggerSnap);
    }
    triggerSnap();
  }

  setCarLocation(loc) {
    this.carLoc = loc === 'street' ? 'street' : 'pad';
    if (!this.refCar) return;
    if (this.carLoc === 'street') {
      this.refCar.position.set(13.0, 0.60, 74.0);
      this.refCar.rotation.set(0, Math.PI / 2, 0);
    } else {
      // North Crushed-Gravel Parking Pad beside LWH (X: 20.00..29.40, Z: -55.58..-35.86, Y: -0.60)
      this.refCar.position.set(24.70, -0.58, -45.72);
      this.refCar.rotation.set(0, Math.PI, 0);
    }
    document.querySelectorAll('#car-loc-bar button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.carLoc === this.carLoc);
    });
  }

  _syncDateUI() {
    const doy = dayOfYear(this.solar.month, this.solar.day);
    const elDoy = document.getElementById('sun-doy');
    const elDoyVal = document.getElementById('doy-val');
    const elM = document.getElementById('sun-month');
    const elD = document.getElementById('sun-day');
    if (elDoy) elDoy.value = String(doy);
    if (elDoyVal) elDoyVal.textContent = `Day ${doy} · ${MONTHS[this.solar.month - 1]} ${this.solar.day}`;
    if (elM) elM.value = String(this.solar.month);
    if (elD) elD.value = String(this.solar.day);
  }

  _updateDayNightSliderTrack(pos) {
    const track = document.getElementById('daynight-track');
    const mkRise = document.getElementById('marker-rise');
    const mkSet = document.getElementById('marker-set');
    const lblRise = document.getElementById('lbl-rise');
    const lblSet = document.getElementById('lbl-set');
    const elDayLen = document.getElementById('daylen-val');
    const pill = document.getElementById('sun-phase-pill');

    const risePct = Math.max(0, Math.min(100, (pos.sunriseHour / 24) * 100));
    const setPct = Math.max(0, Math.min(100, (pos.sunsetHour / 24) * 100));
    const dawnStart = Math.max(0, risePct - 3.6);
    const dawnEnd = Math.min(50, risePct + 2.4);
    const noonPct = (risePct + setPct) * 0.5;
    const duskStart = Math.max(50, setPct - 2.4);
    const duskEnd = Math.min(100, setPct + 3.6);

    if (track) {
      track.style.background =
        `linear-gradient(90deg, ` +
        `#0f1b38 0%, #172554 ${dawnStart.toFixed(1)}%, ` +
        `#ea580c ${risePct.toFixed(1)}%, #38bdf8 ${dawnEnd.toFixed(1)}%, ` +
        `#fde047 ${noonPct.toFixed(1)}%, ` +
        `#38bdf8 ${duskStart.toFixed(1)}%, #ea580c ${setPct.toFixed(1)}%, ` +
        `#172554 ${duskEnd.toFixed(1)}%, #0f1b38 100%)`;
    }
    if (mkRise) mkRise.style.left = `${risePct.toFixed(2)}%`;
    if (mkSet) mkSet.style.left = `${setPct.toFixed(2)}%`;
    if (lblRise) lblRise.textContent = `☀ ${formatHour(pos.sunriseHour)}`;
    if (lblSet) lblSet.textContent = `☾ ${formatHour(pos.sunsetHour)}`;

    const dayHrs = Math.max(0, pos.sunsetHour - pos.sunriseHour);
    const dh = Math.floor(dayHrs);
    const dm = Math.round((dayHrs - dh) * 60);
    if (elDayLen) elDayLen.textContent = `${dh}h ${String(dm).padStart(2, '0')}m Daylight`;

    if (pill) {
      pill.classList.remove('day', 'twilight', 'night');
      if (pos.altitudeDeg > 4) {
        pill.classList.add('day'); pill.textContent = 'Daylight';
      } else if (pos.altitudeDeg > -6) {
        pill.classList.add('twilight'); pill.textContent = this.solar.hour < 12 ? 'Dawn / Sunrise' : 'Sunset / Dusk';
      } else {
        pill.classList.add('night'); pill.textContent = 'Nighttime';
      }
    }
  }

  _updateSolar() {
    const pos = computeSunPosition(this.solar.month, this.solar.day, this.solar.hour);
    const center = new THREE.Vector3(13, 10, -4.0);
    const sunDist = 210;
    const sunPos = center.clone().addScaledVector(pos.direction, sunDist);

    this.sunLight.position.copy(sunPos);

    const alt = pos.altitudeDeg;
    const above = alt > 0;
    this.sunLight.visible = above;
    if (above) {
      const t = Math.min(1, alt / 25);
      this.sunLight.intensity = 0.55 + 1.80 * t;
      this.sunLight.color.setHSL(0.09 + 0.03 * t, 0.72 - 0.52 * t, 0.88 + 0.10 * t);
      this.hemiLight.intensity = 0.44 + 0.38 * t;
      const skyCol = new THREE.Color().setHSL(0.57, 0.45 - 0.1 * (1 - t), 0.72 + 0.18 * t);
      this.scene.background.copy(skyCol);
      this.scene.fog.color.copy(skyCol);
      this.mats.lampGlow.emissiveIntensity = 0.15;
    } else if (alt > -7) {
      const tw = (alt + 7) / 7;
      this.hemiLight.intensity = 0.24 + 0.18 * tw;
      const skyCol = new THREE.Color().setHSL(0.62, 0.42, 0.14 + 0.22 * tw);
      this.scene.background.copy(skyCol);
      this.scene.fog.color.copy(skyCol);
      this.mats.lampGlow.emissiveIntensity = 0.85;
    } else {
      this.hemiLight.intensity = 0.22;
      this.scene.background.setHex(0x0f172a);
      this.scene.fog.color.setHex(0x0f172a);
      this.mats.lampGlow.emissiveIntensity = 1.4;
    }

    const arcRadius = 128;
    const orbPos = center.clone().addScaledVector(pos.direction, arcRadius);
    this.sunOrb.position.copy(orbPos);
    this.sunOrb.visible = above;

    this.sunRayLine.visible = above;
    if (above) {
      const posAttr = this.sunRayLine.geometry.getAttribute('position');
      if (posAttr && posAttr.count === 2) {
        posAttr.setXYZ(0, center.x, center.y, center.z);
        posAttr.setXYZ(1, orbPos.x, orbPos.y, orbPos.z);
        posAttr.needsUpdate = true;
        this.sunRayLine.geometry.computeBoundingSphere();
      } else {
        this.sunRayLine.geometry.dispose();
        this.sunRayLine.geometry = new THREE.BufferGeometry().setFromPoints([center, orbPos]);
      }
      this.sunRayLine.computeLineDistances();
    }

    const arcKey = `${this.solar.month}-${this.solar.day}`;
    if (arcKey !== this._lastArcKey) {
      this._lastArcKey = arcKey;
      const arcPts = computeSolarArcPoints(this.solar.month, this.solar.day, arcRadius, center);
      this.sunArcLine.geometry.dispose();
      this.sunArcLine.geometry = new THREE.BufferGeometry().setFromPoints(arcPts);
    }

    this._updateDayNightSliderTrack(pos);

    const elTime = document.getElementById('sun-time-readout');
    const elMeta = document.getElementById('sun-meta-readout');
    if (elTime) elTime.textContent = `${MONTHS[this.solar.month - 1]} ${this.solar.day} · ${formatHour(this.solar.hour)} ${pos.tzLabel}`;
    if (elMeta) {
      elMeta.textContent = above
        ? `Alt ${pos.altitudeDeg.toFixed(1)}° · Az ${pos.azimuthDeg.toFixed(1)}° (${pos.compassLabel}) · Rise ${formatHour(pos.sunriseHour)} · Set ${formatHour(pos.sunsetHour)}`
        : `Below horizon (Alt ${pos.altitudeDeg.toFixed(1)}°) · Sunrise ${formatHour(pos.sunriseHour)} · Sunset ${formatHour(pos.sunsetHour)}`;
    }
  }

  setFloorPeel(mode) {
    const map = {
      basement: { b: true,  m: false, u: false, r: false, mr: false, label: 'Basement Only' },
      main:     { b: true,  m: true,  u: false, r: false, mr: false, label: 'Up to Main Floor' },
      upper:    { b: true,  m: true,  u: true,  r: false, mr: false, label: 'Up to Upper Floor' },
      rooftop:  { b: true,  m: true,  u: true,  r: true,  mr: false, label: 'Roof Deck (No Roof)' },
      full:     { b: true,  m: true,  u: true,  r: true,  mr: true,  label: 'Full Exterior' },
    };
    const s = map[mode] || map.full;
    this.floors.basement.root.visible = s.b;
    this.floors.main.root.visible = s.m;
    this.floors.upper.root.visible = s.u;
    this.floors.rooftop.root.visible = s.r;
    if (this.mainRoofGroup) this.mainRoofGroup.visible = s.mr;

    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
    setChk('chk-lvl-basement', s.b);
    setChk('chk-lvl-main', s.m);
    setChk('chk-lvl-upper', s.u);
    setChk('chk-lvl-rooftop', s.r);
    setChk('chk-lvl-mainroof', s.mr);

    document.querySelectorAll('#floor-peel-bar button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.peel === mode);
    });
    const elVal = document.getElementById('peel-val');
    if (elVal) elVal.textContent = s.label;

    this._applyCut(36.0);
  }

  _applyCut(ft) {
    const cutSlider = document.getElementById('cut-slider');
    const cutVal = document.getElementById('cut-val');
    if (cutSlider) cutSlider.value = String(ft);
    if (ft >= 35.9) {
      this.clipPlane.constant = 999;
      if (cutVal) cutVal.textContent = 'Full Height';
    } else {
      this.clipPlane.constant = ft;
      if (cutVal) cutVal.textContent = formatFeetInches(ft);
    }
  }

  _setOnlyOverlay(ovKey) {
    for (const [k, ov] of Object.entries(this.overlays)) {
      const active = k === ovKey;
      ov.mesh.visible = active;
      const el = document.getElementById(OV_CHECK_MAP[k]);
      if (el) el.checked = active;
    }
  }

  launchAuditMode(targetId, immediate = false) {
    const planCfg = {
      site:      { building: 'both', peel: 'main',     lwhMain: true,  lwhUpper: false, lwhRoof: false, ovKey: 'a1Site',     cutY: 10.0,  ovY: 10.1,  tx: 13.0, tz: 2.0,   r: 142 },
      basement:  { building: 'main', peel: 'basement', lwhMain: false, lwhUpper: false, lwhRoof: false, ovKey: 'a2Basement', cutY: -0.35, ovY: -0.25, tx: 13.0, tz: 14.5,  r: 62 },
      main:      { building: 'main', peel: 'main',     lwhMain: false, lwhUpper: false, lwhRoof: false, ovKey: 'a2Main',     cutY: 8.85,  ovY: 8.95,  tx: 13.0, tz: 16.5,  r: 62 },
      upper:     { building: 'main', peel: 'upper',    lwhMain: false, lwhUpper: false, lwhRoof: false, ovKey: 'a3Upper',    cutY: 19.00, ovY: 19.10, tx: 13.0, tz: 16.5,  r: 62 },
      lwh_main:  { building: 'lwh',  peel: 'full',     lwhMain: true,  lwhUpper: false, lwhRoof: false, ovKey: 'lwhMain',    cutY: 4.30,  ovY: 4.40,  tx: 11.0, tz: -44.0, r: 42 },
      lwh_upper: { building: 'lwh',  peel: 'full',     lwhMain: true,  lwhUpper: true,  lwhRoof: false, ovKey: 'lwhUpper',   cutY: 13.30, ovY: 13.40, tx: 11.0, tz: -44.0, r: 42 },
    }[targetId];

    const elevCfg = {
      elev_main_east:  { building: 'main', ovKey: 'elevMainEast',  t: [12.48, 14.92, 18.25], r: 58, theta: 0 },
      elev_main_west:  { building: 'main', ovKey: 'elevMainWest',  t: [13.11, 14.60, 18.25], r: 58, theta: Math.PI },
      elev_main_north: { building: 'main', ovKey: 'elevMainNorth', t: [13.08, 15.31, 14.90], r: 60, theta: Math.PI / 2 },
      elev_main_south: { building: 'main', ovKey: 'elevMainSouth', t: [13.08, 14.92, 17.36], r: 60, theta: -Math.PI / 2 },
      elev_lwh_east:   { building: 'lwh',  ovKey: 'elevLwhEast',   t: [9.95,  8.65, -44.33], r: 42, theta: 0 },
      elev_lwh_west:   { building: 'lwh',  ovKey: 'elevLwhWest',   t: [9.12,  9.20, -44.33], r: 42, theta: Math.PI },
      elev_lwh_north:  { building: 'lwh',  ovKey: 'elevLwhNorth',  t: [10.00, 8.65, -43.36], r: 42, theta: Math.PI / 2 },
      elev_lwh_south:  { building: 'lwh',  ovKey: 'elevLwhSouth',  t: [10.00, 9.20, -44.20], r: 42, theta: -Math.PI / 2 },
    }[targetId];

    const cfg = planCfg || elevCfg;
    if (!cfg) return;

    this.setGeoMode('ground');
    this.mainGroup.visible = cfg.building === 'main' || cfg.building === 'both';
    this.lwhGroup.visible = cfg.building === 'lwh' || cfg.building === 'both';
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
    setChk('chk-grp-main', this.mainGroup.visible);
    setChk('chk-grp-lwh', this.lwhGroup.visible);

    if (elevCfg) {
      this.setFloorPeel('full');
      this.floors.lwh_main.root.visible = elevCfg.building === 'lwh';
      this.floors.lwh_upper.root.visible = elevCfg.building === 'lwh';
      if (this.lwhRoofGroup) this.lwhRoofGroup.visible = elevCfg.building === 'lwh';
      setChk('chk-lvl-lwh-main', elevCfg.building === 'lwh');
      setChk('chk-lvl-lwh-upper', elevCfg.building === 'lwh');
      setChk('chk-lvl-lwh-roof', elevCfg.building === 'lwh');
      this._applyCut(36.0);
    } else {
      this.setFloorPeel(planCfg.peel);
      this.floors.lwh_main.root.visible = planCfg.lwhMain;
      this.floors.lwh_upper.root.visible = planCfg.lwhUpper;
      if (this.lwhRoofGroup) this.lwhRoofGroup.visible = planCfg.lwhRoof;
      setChk('chk-lvl-lwh-main', planCfg.lwhMain);
      setChk('chk-lvl-lwh-upper', planCfg.lwhUpper);
      setChk('chk-lvl-lwh-roof', planCfg.lwhRoof);
      this._applyCut(planCfg.cutY);
    }

    this._setOnlyOverlay(cfg.ovKey);

    const activeOv = this.overlays[cfg.ovKey];
    activeOv.ensureLoaded(() => {
      if (this.snapMode) {
        requestAnimationFrame(() => {
          this.camCtrl.update(0);
          this.renderer.render(this.scene, this.camCtrl.camera);
        });
      }
    });
    if (elevCfg) {
      activeOv.setOffset(activeOv.regConfig.defaultOffset ?? activeOv.regConfig.planePos);
    } else {
      activeOv.mesh.position.y = planCfg.ovY;
    }
    const opEl = document.getElementById('pdf-opacity');
    if (opEl) activeOv.uniforms.uOpacity.value = parseFloat(opEl.value);
    activeOv.setTheme(document.getElementById('pdf-theme')?.value || 'magenta');

    for (const lvl of Object.values(this.floors)) lvl.labelsGroup.visible = false;
    this.site.neighborsGroup.visible = false;
    this.site.oppositeGroup.visible = false;
    this.site.rearNeighborsGroup.visible = false;
    this.site.landscapeGroup.visible = false;
    if (elevCfg) {
      this.site.streetGroup.visible = false;
      this.site.compassGroup.visible = false;
      this.solarVizGroup.visible = false;
      if (this.refCar) this.refCar.visible = false;
      ['chk-street', 'chk-compass', 'chk-car'].forEach(id => setChk(id, false));
    }
    ['chk-labels', 'chk-neighbors', 'chk-opposite', 'chk-rear-neighbors', 'chk-trees'].forEach(id => setChk(id, false));

    if (elevCfg) {
      if (immediate) this.camCtrl.setImmediate(elevCfg.t, elevCfg.r, Math.PI / 2, elevCfg.theta, true);
      else this.camCtrl.flyTo(elevCfg.t, elevCfg.r, Math.PI / 2, elevCfg.theta, true);
      return;
    }

    const fl = this.floors[targetId];
    if (fl) {
      fl.doorControllers.forEach(c => {
        const isExt = c.data.type === 'overhead' || c.data.type === 'slider' || c.data.type === 'bifold';
        c.setTarget(isExt ? 0 : 1.0);
        if (immediate) { c.currentOpen = c.targetOpen; c.update(1.0); }
      });
    }

    if (immediate) this.camCtrl.setImmediate([planCfg.tx, planCfg.cutY - 3, planCfg.tz], planCfg.r, 0.002, 0.0, true);
    else this.camCtrl.flyTo([planCfg.tx, planCfg.cutY - 3, planCfg.tz], planCfg.r, 0.002, 0.0, true);
  }

  exitAuditMode() {
    this._setOnlyOverlay(null);
    this.mainGroup.visible = true;
    this.lwhGroup.visible = true;
    this.floors.lwh_main.root.visible = true;
    this.floors.lwh_upper.root.visible = true;
    if (this.lwhRoofGroup) this.lwhRoofGroup.visible = true;
    this.site.neighborsGroup.visible = true;
    this.site.oppositeGroup.visible = true;
    this.site.rearNeighborsGroup.visible = true;
    this.site.landscapeGroup.visible = true;
    this.site.streetGroup.visible = (this.geoMode === 'ground');
    this.site.compassGroup.visible = true;
    this.solarVizGroup.visible = true;
    if (this.refCar) this.refCar.visible = true;
    ['chk-grp-main', 'chk-grp-lwh', 'chk-lvl-lwh-main', 'chk-lvl-lwh-upper', 'chk-lvl-lwh-roof',
      'chk-neighbors', 'chk-opposite', 'chk-rear-neighbors', 'chk-trees', 'chk-compass', 'chk-car'].forEach(id => {
      const el = document.getElementById(id); if (el) el.checked = true;
    });
    const stChk = document.getElementById('chk-street');
    if (stChk) stChk.checked = (this.geoMode === 'ground');
    this.setFloorPeel('full');
    this.setCameraPreset('iso');
  }

  _applyUrlParams() {
    const q = new URLSearchParams(window.location.search);
    const view = q.get('view');
    if (!view) return;

    if (view === 'audit_site') {
      this.launchAuditMode('site', true);
    } else if (view === 'audit_f0' || view === 'audit') {
      this.launchAuditMode('basement', true);
    } else if (view === 'audit_f1') {
      this.launchAuditMode('main', true);
    } else if (view === 'audit_f2') {
      this.launchAuditMode('upper', true);
    } else if (view === 'audit_lwh0') {
      this.launchAuditMode('lwh_main', true);
    } else if (view === 'audit_lwh1') {
      this.launchAuditMode('lwh_upper', true);
    } else if (view.startsWith('audit_elev_')) {
      this.launchAuditMode(view.replace(/^audit_/, ''), true);
    } else if (view === 'block3x3') {
      this.solar = { month: 6, day: 21, hour: 15.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([13, 8, -4], 235, 0.92, -0.45, false);
    } else if (view === 'earth') {
      this.setGeoMode('earth');
      this.solar = { month: 6, day: 21, hour: 14.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([13, 8, -4], 185, 0.78, -0.42, false);
    } else if (view === 'map') {
      this.setGeoMode('map');
      this.solar = { month: 6, day: 21, hour: 11.0, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      const [nx, nz] = PROJECT.geo.northVec;
      this.camCtrl.setImmediate([13, 8, -4], 260, 0.002, Math.atan2(-nx, -nz), true);
    } else if (view === 'street') {
      this.solar = { month: 6, day: 21, hour: 9.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.site.landscapeGroup.visible = false;
      const elT = document.getElementById('chk-trees'); if (elT) elT.checked = false;
      this.camCtrl.setImmediate([13, 12, 30], 56, 1.40, -0.14, false);
    } else if (view === 'rear') {
      this.solar = { month: 6, day: 21, hour: 16.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([14, 7.5, -45], 44, 1.36, Math.PI - 0.38, false);
    } else if (view === 'courtyard') {
      this.solar = { month: 6, day: 21, hour: 15.2, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([11, 10, -14], 58, 1.22, -2.05, false);
    } else if (view === 'rooftop') {
      this.solar = { month: 6, day: 21, hour: 14.0, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([12, 26, 16], 42, 1.12, 0.52, false);
    } else if (view === 'lwh') {
      this.solar = { month: 6, day: 21, hour: 15.0, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([10, 8, -42], 48, 1.24, 0.55, false);
    } else if (view === 'kitchen') {
      this.setFloorPeel('main');
      this.lwhGroup.visible = false;
      this._applyCut(12.6);
      this.solar = { month: 6, day: 21, hour: 14.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([18.5, 7.2, 8.8], 20, 1.05, 0.35, false);
    } else if (view === 'master_bath') {
      this.setFloorPeel('upper');
      this.lwhGroup.visible = false;
      this._applyCut(21.0);
      this.solar = { month: 6, day: 21, hour: 14.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([19.8, 17.0, 4.8], 15, 0.88, 2.30, false);
    } else if (view === 'side') {
      this.solar = { month: 6, day: 21, hour: 13.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([13, 11, -8], 118, 1.22, Math.PI / 2, false);
    } else if (view === 'sun_ui') {
      document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'sun'));
      document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-sun'));
      this.solar = { month: 6, day: 21, hour: 15.5, playing: false, speed: 1.8 };
      this._syncDateUI();
      const hEl = document.getElementById('sun-hour'); if (hEl) hEl.value = '15.5';
      this._updateSolar();
      this.camCtrl.setImmediate([13, 11, -6], 118, 1.12, -0.58, false);
    }
  }

  _setupPicking() {
    this.canvas.addEventListener('pointerdown', e => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', e => {
      if (e.button !== 0) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 5) return;

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camCtrl.camera);

      const isVisible = obj => {
        let cur = obj;
        while (cur) { if (!cur.visible) return false; cur = cur.parent; }
        return true;
      };

      if (this.measure.active) {
        const targets = [this.buildingGroup, this.site.lotGroup, this.site.streetGroup, this.geoGround.group];
        for (const ov of Object.values(this.overlays)) if (ov.mesh.visible) targets.unshift(ov.mesh);
        const hits = this.raycaster.intersectObjects(targets, true)
          .filter(h => h.object.isMesh && isVisible(h.object) && h.point.y <= this.clipPlane.constant + 0.05);
        if (hits.length) this.measure.addPoint(hits[0].point);
        return;
      }

      const targets = [
        this.buildingGroup, this.site.lotGroup, this.site.streetGroup,
        this.site.neighborsGroup, this.site.oppositeGroup, this.site.rearNeighborsGroup,
      ];
      const hits = this.raycaster.intersectObjects(targets, true)
        .filter(h => isVisible(h.object) && h.object.userData?.inspectType && h.point.y <= this.clipPlane.constant + 0.05);

      if (!hits.length) return;
      const u = hits[0].object.userData;

      if (u.inspectType === 'door') {
        const ctrl = this.allDoorControllers.find(c => c.id === u.doorId);
        if (ctrl) {
          const state = ctrl.toggle();
          this._showInspector(u.title, `${u.callout || ''}\n${u.detail || ''}\nState: ${state > 0.5 ? 'OPEN (click to close)' : 'CLOSED (click to open)'}`);
        }
      } else if (u.inspectType === 'window') {
        const ctrl = this.allWindowControllers.find(c => c.id === u.windowId);
        if (ctrl) {
          const state = ctrl.toggle();
          this._showInspector(u.title, `${u.detail || ''}\nWindow: ${state > 0.5 ? 'OPEN' : 'CLOSED'}`);
        }
      } else if (u.inspectType === 'wall') {
        const thk = u.thickness ? ` · Thickness ${(u.thickness * 12).toFixed(1)}"` : '';
        this._showInspector(u.title, `${u.unit || 'Main'} · Assembly: ${u.kind}${thk}`);
      } else {
        this._showInspector(u.title || 'Element', u.detail || '');
      }
    });
  }

  _showInspector(title, body) {
    const box = document.getElementById('inspector-toast');
    if (!box) return;
    box.querySelector('.it-title').textContent = title;
    box.querySelector('.it-body').textContent = body;
    box.classList.add('show');
  }

  _renderMeasureReadout(info) {
    const el = document.getElementById('measure-readout');
    if (!el) return;
    if (!info) {
      el.textContent = this.measure.active ? 'Click 1st point on model or PDF overlay…' : 'Measure tool off';
      return;
    }
    if (info.stage === 'p1') {
      el.textContent = `P1: (${formatFeetInches(info.p1.x)}, ${formatFeetInches(info.p1.z)}) — Click 2nd point…`;
    } else {
      el.innerHTML = `<b>Dist:</b> ${info.text3d}<br><b>Plan:</b> ${info.textHoriz} &nbsp;|&nbsp; ΔX ${formatFeetInches(info.dx)} · ΔZ ${formatFeetInches(info.dz)} · ΔY ${formatFeetInches(info.dy)}`;
    }
  }

  setCameraPreset(key) {
    const [nx, nz] = PROJECT.geo.northVec;
    const northTheta = Math.atan2(-nx, -nz);
    const presets = {
      iso:       { t: [13, 12, 30],  r: 56,  phi: 1.40, theta: -0.14 },
      block3x3:  { t: [13, 8, -4],   r: 235, phi: 0.92, theta: -0.45 },
      street:    { t: [13, 12, 30],  r: 56,  phi: 1.40, theta: -0.14 },
      rear:      { t: [14, 7.5, -45],r: 44,  phi: 1.36, theta: Math.PI - 0.38 },
      courtyard: { t: [11, 10, -14], r: 58,  phi: 1.22, theta: -2.05 },
      rooftop:   { t: [12, 26, 16],  r: 42,  phi: 1.12, theta: 0.52 },
      lwh:       { t: [10, 8, -42],  r: 48,  phi: 1.24, theta: 0.55 },
      side:      { t: [13, 11, -8],  r: 118, phi: 1.22, theta: Math.PI / 2 },
      plan:      { t: [13, 10, -4],  r: 132, phi: 0.002, theta: 0.0, ortho: true },
      northUp:   { t: [13, 10, -4],  r: 240, phi: 0.002, theta: northTheta, ortho: true },
    };
    const p = presets[key];
    if (p) this.camCtrl.flyTo(p.t, p.r, p.phi, p.theta, !!p.ortho);
  }

  _getFilteredDoors() {
    if (this.dwFilter === 'all') return this.allDoorControllers;
    if (this.dwFilter === 'lwh') return this.allDoorControllers.filter(c => c.floorId === 'lwh_main' || c.floorId === 'lwh_upper');
    return this.allDoorControllers.filter(c => c.floorId === this.dwFilter);
  }

  _getFilteredWindows() {
    if (this.dwFilter === 'all') return this.allWindowControllers;
    if (this.dwFilter === 'lwh') return this.allWindowControllers.filter(w => w.floorId === 'lwh_main' || w.floorId === 'lwh_upper');
    return this.allWindowControllers.filter(w => w.floorId === this.dwFilter);
  }

  _renderDoorWindowSchedule() {
    const dwList = document.getElementById('door-window-list');
    const heading = document.getElementById('dw-sched-heading');
    if (!dwList) return;
    dwList.innerHTML = '';
    const doors = this._getFilteredDoors();
    const wins = this._getFilteredWindows();
    if (heading) {
      const lbl = this.dwFilter === 'all' ? 'Full Property' : this.dwFilter === 'lwh' ? 'Laneway House' : (this.floors[this.dwFilter]?.data.shortName || this.dwFilter);
      heading.textContent = `${lbl} (${doors.length} Doors · ${wins.length} Windows)`;
    }

    doors.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'sched-item';
      const cls = c.data.unit === 'LWH' ? 'ub' : 'ua';
      btn.innerHTML = `<span class="tag ${cls}">${c.id}</span><span><b>${c.data.name}</b><br><small>${c.data.callout || c.data.type}</small></span>`;
      btn.addEventListener('click', () => {
        const st = c.toggle();
        this._showInspector(c.data.name, `${c.data.callout || ''}\n${c.data.swingNote || ''}\nState: ${st > 0.5 ? 'OPEN' : 'CLOSED'}`);
      });
      dwList.appendChild(btn);
    });

    wins.forEach(w => {
      const btn = document.createElement('button');
      btn.className = 'sched-item';
      btn.innerHTML = `<span class="tag win">${w.id}</span><span><b>${w.data.name}</b><br><small>${w.data.model || ''}</small></span>`;
      btn.addEventListener('click', () => {
        const st = w.toggle();
        this._showInspector(`${w.data.name} — ${w.data.model || ''}`, `${w.data.note || ''}\nWindow: ${st > 0.5 ? 'OPEN' : 'CLOSED'}`);
      });
      dwList.appendChild(btn);
    });
  }

  _setupUI() {
    document.getElementById('btn-hide-sidebar')?.addEventListener('click', () => document.body.classList.add('sidebar-hidden'));
    document.getElementById('btn-show-sidebar')?.addEventListener('click', () => document.body.classList.remove('sidebar-hidden'));

    document.querySelectorAll('#tabs button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tabs button').forEach(b => b.classList.remove('on'));
        document.querySelectorAll('.pane').forEach(p => p.classList.remove('on'));
        btn.classList.add('on');
        document.getElementById(`pane-${btn.dataset.tab}`).classList.add('on');
      });
    });

    document.querySelectorAll('#geo-mode-bar button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setGeoMode(btn.dataset.geo);
        if (btn.dataset.geo === 'map') this.setCameraPreset('northUp');
        else if (btn.dataset.geo === 'earth') this.setCameraPreset('block3x3');
      });
    });

    document.querySelectorAll('#floor-peel-bar button').forEach(btn => {
      btn.addEventListener('click', () => this.setFloorPeel(btn.dataset.peel));
    });

    document.querySelectorAll('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => this.setCameraPreset(btn.dataset.cam));
    });

    document.getElementById('btn-layers-expand')?.addEventListener('click', () => {
      document.querySelectorAll('#pane-view .layer-cat').forEach(d => { d.open = true; });
    });
    document.getElementById('btn-layers-collapse')?.addEventListener('click', () => {
      document.querySelectorAll('#pane-view .layer-cat').forEach(d => { d.open = false; });
    });

    const walkBtn = document.getElementById('btn-walk-mode');
    const walkGuide = document.getElementById('walk-guide');
    const hintBar = document.getElementById('hint-bar');
    const syncWalkUI = mode => {
      const isWalk = mode === 'walk';
      if (walkBtn) {
        walkBtn.classList.toggle('on', isWalk);
        walkBtn.textContent = isWalk ? 'Exit Walkthrough (Esc)' : 'Walkthrough (WASD)';
      }
      if (walkGuide) walkGuide.classList.toggle('show', isWalk);
      if (hintBar) {
        hintBar.innerHTML = isWalk
          ? 'WASD: Move &nbsp;·&nbsp; Q / E: Down / Up &nbsp;·&nbsp; Shift: 2× Speed &nbsp;·&nbsp; Drag: Look &nbsp;·&nbsp; Esc: Exit'
          : 'Left-drag: Orbit &nbsp;·&nbsp; Right-drag / Shift-drag: Pan &nbsp;·&nbsp; Scroll / Pinch: Zoom &nbsp;·&nbsp; Click any Door or Window to animate';
      }
      if (!isWalk && walkGuide) walkGuide.querySelectorAll('.kbd.active').forEach(k => k.classList.remove('active'));
    };
    this.camCtrl.onModeChange = syncWalkUI;
    this.camCtrl.onKeysChange = keys => {
      if (!walkGuide) return;
      const keyMap = {
        KeyW: keys.has('KeyW') || keys.has('ArrowUp'),
        KeyS: keys.has('KeyS') || keys.has('ArrowDown'),
        KeyA: keys.has('KeyA') || keys.has('ArrowLeft'),
        KeyD: keys.has('KeyD') || keys.has('ArrowRight'),
        KeyQ: keys.has('KeyQ'),
        KeyE: keys.has('KeyE'),
        ShiftLeft: keys.has('ShiftLeft') || keys.has('ShiftRight'),
      };
      for (const [code, pressed] of Object.entries(keyMap)) {
        walkGuide.querySelector(`.kbd[data-key="${code}"]`)?.classList.toggle('active', pressed);
      }
    };
    document.getElementById('btn-walk-exit-hud')?.addEventListener('click', () => this.camCtrl.setMode('orbit'));

    walkBtn?.addEventListener('click', () => {
      if (this.camCtrl.mode === 'orbit') {
        this.camCtrl.setMode('walk', { pos: [4.6, 6.2, 54.0], yaw: 0, pitch: 0.08 });
      } else {
        this.camCtrl.setMode('orbit');
      }
    });

    document.querySelectorAll('[data-teleport]').forEach(btn => {
      btn.addEventListener('click', () => {
        const spots = {
          street:    { pos: [4.6, 6.2, 58.0],   yaw: 0, pitch: 0.12 },
          kitchen:   { pos: [19.0, 9.6, 17.5],  yaw: Math.PI * 0.15, pitch: -0.04 },
          courtyard: { pos: [14.0, 5.2, -19.0], yaw: Math.PI, pitch: 0.04 },
          rooftop:   { pos: [18.5, 29.4, 10.0], yaw: 0.7, pitch: -0.08 },
          master:    { pos: [7.0, 19.6, 9.5],   yaw: 0, pitch: -0.04 },
          lwh:       { pos: [11.0, 5.0, -45.0], yaw: Math.PI * 0.5, pitch: -0.02 },
        };
        const sp = spots[btn.dataset.teleport];
        if (sp) this.camCtrl.setMode('walk', sp);
      });
    });

    document.getElementById('cut-slider')?.addEventListener('input', e => this._applyCut(parseFloat(e.target.value)));
    document.querySelectorAll('[data-cut]').forEach(btn => {
      btn.addEventListener('click', () => this._applyCut(parseFloat(btn.dataset.cut)));
    });

    const bindChk = (id, fn) => document.getElementById(id)?.addEventListener('change', e => fn(e.target.checked));
    const allLevels = () => Object.values(this.floors);

    // Building Group Toggles (Main House vs Laneway House)
    bindChk('chk-grp-main',      on => { this.mainGroup.visible = on; });
    bindChk('chk-grp-lwh',       on => { this.lwhGroup.visible = on; });

    // Individual Levels & Roofs
    bindChk('chk-lvl-basement',  on => { this.floors.basement.root.visible = on; });
    bindChk('chk-lvl-main',      on => { this.floors.main.root.visible = on; });
    bindChk('chk-lvl-upper',     on => { this.floors.upper.root.visible = on; });
    bindChk('chk-lvl-rooftop',   on => { this.floors.rooftop.root.visible = on; });
    bindChk('chk-lvl-mainroof',  on => { if (this.mainRoofGroup) this.mainRoofGroup.visible = on; });
    bindChk('chk-lvl-lwh-main',  on => { this.floors.lwh_main.root.visible = on; });
    bindChk('chk-lvl-lwh-upper', on => { this.floors.lwh_upper.root.visible = on; });
    bindChk('chk-lvl-lwh-roof',  on => { if (this.lwhRoofGroup) this.lwhRoofGroup.visible = on; });

    // Architectural Elements
    bindChk('chk-ext-xray', on => {
      for (const lvl of allLevels()) {
        lvl.extWallsGroup.traverse(o => {
          if (!o.isMesh) return;
          const k = o.userData?.kind;
          if (k === 'exteriorHardie' || k === 'hardieShake' || k === 'exteriorBrick' || k === 'stuccoWall') {
            if (!o.userData._origMat) o.userData._origMat = o.material;
            o.material = on ? this.mats.exteriorHardieXray : o.userData._origMat;
          }
        });
      }
    });
    bindChk('chk-int-walls', on => { allLevels().forEach(l => { l.intWallsGroup.visible = on; }); });
    bindChk('chk-doors',     on => { allLevels().forEach(l => { l.doorsGroup.visible = on; }); });
    bindChk('chk-windows',   on => { allLevels().forEach(l => { l.windowsGroup.visible = on; }); });
    bindChk('chk-stairs',    on => { allLevels().forEach(l => { l.stairsGroup.visible = on; l.railGroup.visible = on; }); });
    bindChk('chk-decks',     on => { allLevels().forEach(l => { l.decksGroup.visible = on; l.deckRailGroup.visible = on; }); });
    bindChk('chk-builtins',  on => { allLevels().forEach(l => { l.builtInsGroup.visible = on; }); });

    // Site & Neighborhood
    bindChk('chk-lot',            on => { this.site.lotGroup.visible = on; });
    bindChk('chk-street',         on => { this.site.streetGroup.visible = on; });
    bindChk('chk-trees',          on => { this.site.landscapeGroup.visible = on; });
    bindChk('chk-car',            on => { if (this.refCar) this.refCar.visible = on; });
    document.querySelectorAll('#car-loc-bar button').forEach(btn => {
      btn.addEventListener('click', () => this.setCarLocation(btn.dataset.carLoc));
    });
    bindChk('chk-neighbors',      on => { this.site.neighborsGroup.visible = on; });
    bindChk('chk-opposite',       on => { this.site.oppositeGroup.visible = on; });
    bindChk('chk-rear-neighbors', on => { this.site.rearNeighborsGroup.visible = on; });
    bindChk('chk-lot-line',       on => { this.site.easementGroup.visible = on; });

    // Annotations & Lighting
    bindChk('chk-swings',  on => { allLevels().forEach(l => { l.swingArcsGroup.visible = on; }); });
    bindChk('chk-compass', on => { this.site.compassGroup.visible = on; this.solarVizGroup.visible = on; });
    bindChk('chk-labels',  on => { allLevels().forEach(l => { l.labelsGroup.visible = on; }); });
    bindChk('chk-shadows', on => { this.renderer.shadowMap.enabled = on; this.sunLight.castShadow = on; });

    // Solar Controls
    const doySlider = document.getElementById('sun-doy');
    const hourSlider = document.getElementById('sun-hour');
    const monthSelect = document.getElementById('sun-month');
    const dayInput = document.getElementById('sun-day');
    const playBtn = document.getElementById('btn-sun-play');

    const highlightSeason = (m, d) => {
      const map = { winter: [12, 21], spring: [3, 20], summer: [6, 21], fall: [9, 22] };
      document.querySelectorAll('[data-season]').forEach(b => {
        const [sm, sd] = map[b.dataset.season];
        b.classList.toggle('on', sm === m && sd === d);
      });
    };
    const clampDay = (m, d) => {
      const maxD = new Date(Date.UTC(2026, m, 0)).getUTCDate();
      return Math.max(1, Math.min(maxD, d));
    };
    const onDoyChange = e => {
      const { month, day } = monthDayFromDoy(parseInt(e.target.value, 10));
      this.solar.month = month; this.solar.day = day;
      this._syncDateUI(); highlightSeason(month, day); this._updateSolar();
    };
    doySlider?.addEventListener('input', onDoyChange);
    doySlider?.addEventListener('change', onDoyChange);
    monthSelect?.addEventListener('change', e => {
      this.solar.month = parseInt(e.target.value, 10);
      this.solar.day = clampDay(this.solar.month, this.solar.day);
      this._syncDateUI(); highlightSeason(this.solar.month, this.solar.day); this._updateSolar();
    });
    dayInput?.addEventListener('change', e => {
      this.solar.day = clampDay(this.solar.month, parseInt(e.target.value, 10) || 21);
      this._syncDateUI(); highlightSeason(this.solar.month, this.solar.day); this._updateSolar();
    });
    document.querySelectorAll('[data-season]').forEach(btn => {
      btn.addEventListener('click', () => {
        const map = { winter: [12, 21], spring: [3, 20], summer: [6, 21], fall: [9, 22] };
        const [m, d] = map[btn.dataset.season];
        this.solar.month = m; this.solar.day = d;
        this._syncDateUI(); highlightSeason(m, d); this._updateSolar();
      });
    });
    hourSlider?.addEventListener('input', e => {
      this.solar.hour = parseFloat(e.target.value); this._updateSolar();
    });
    playBtn?.addEventListener('click', () => {
      this.solar.playing = !this.solar.playing;
      if (this.solar.playing) {
        const p = computeSunPosition(this.solar.month, this.solar.day, this.solar.hour);
        if (p.altitudeDeg < -6) {
          this.solar.hour = Math.max(0, p.sunriseHour - 0.35);
          if (hourSlider) hourSlider.value = this.solar.hour.toFixed(1);
          this._updateSolar();
        }
      }
      playBtn.classList.toggle('on', this.solar.playing);
      playBtn.textContent = this.solar.playing ? 'Pause Sun Cycle' : 'Play 24h Sun Cycle';
    });

    // Doors & Windows
    document.querySelectorAll('#dw-floor-filter button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.dwFilter = btn.dataset.dwFloor;
        document.querySelectorAll('#dw-floor-filter button').forEach(b => b.classList.toggle('on', b === btn));
        this._renderDoorWindowSchedule();
      });
    });
    this._renderDoorWindowSchedule();

    document.getElementById('btn-doors-open')?.addEventListener('click', () => {
      this.doorAnimDemo = false; this._getFilteredDoors().forEach(c => c.setTarget(1.0));
    });
    document.getElementById('btn-doors-plan')?.addEventListener('click', () => {
      this.doorAnimDemo = false;
      this._getFilteredDoors().forEach(c => c.setTarget(c.data.type === 'overhead' || c.data.type === 'slider' ? 0 : 1.0));
    });
    document.getElementById('btn-doors-close')?.addEventListener('click', () => {
      this.doorAnimDemo = false; this._getFilteredDoors().forEach(c => c.setTarget(0.0));
    });
    document.getElementById('btn-doors-demo')?.addEventListener('click', e => {
      this.doorAnimDemo = !this.doorAnimDemo; e.target.classList.toggle('on', this.doorAnimDemo);
    });
    document.getElementById('btn-wins-toggle')?.addEventListener('click', () => {
      const list = this._getFilteredWindows();
      const anyClosed = list.some(w => w.targetOpen < 0.5);
      list.forEach(w => w.setTarget(anyClosed ? 1 : 0));
    });

    // PDF Audit Controls (6 Sheets)
    document.querySelectorAll('[data-audit]').forEach(btn => {
      btn.addEventListener('click', () => this.launchAuditMode(btn.dataset.audit, false));
    });
    document.getElementById('btn-exit-audit')?.addEventListener('click', () => this.exitAuditMode());

    for (const [ovKey, chkId] of Object.entries(OV_CHECK_MAP)) {
      bindChk(chkId, on => {
        const ov = this.overlays[ovKey];
        if (on) ov.ensureLoaded();
        ov.mesh.visible = on;
      });
    }

    document.getElementById('pdf-opacity')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      for (const ov of Object.values(this.overlays)) ov.uniforms.uOpacity.value = v;
    });
    document.getElementById('pdf-theme')?.addEventListener('change', e => {
      for (const ov of Object.values(this.overlays)) ov.setTheme(e.target.value);
    });
    document.getElementById('pdf-elev')?.addEventListener('change', e => {
      const mode = e.target.value;
      const offset = mode === 'floor' ? 0.08 : mode === 'mid' ? 4.55 : 7.80;
      const L = PROJECT.levels;
      this.overlays.a2Basement.mesh.position.y = L.basementFloor + offset;
      this.overlays.a2Main.mesh.position.y = L.mainFloor + offset;
      this.overlays.a3Upper.mesh.position.y = L.upperFloor + offset;
      this.overlays.lwhMain.mesh.position.y = L.lwhMainFloor + offset;
      this.overlays.lwhUpper.mesh.position.y = L.lwhUpperFloor + Math.min(offset, 6.8);
    });

    // Tape Measure
    const measBtn = document.getElementById('btn-measure');
    measBtn?.addEventListener('click', () => {
      const next = !this.measure.active;
      this.measure.setActive(next);
      measBtn.classList.toggle('on', next);
      measBtn.textContent = next ? 'Stop Measuring' : 'Tape Measure (2-Point)';
      this._renderMeasureReadout(null);
    });

    // Verification & Conflict Log
    const vlog = document.getElementById('verify-log');
    if (vlog) {
      for (const item of PROJECT.verificationLog) {
        const div = document.createElement('div');
        div.className = `vlog-card ${item.severity}`;
        div.innerHTML = `<div class="vlog-hdr"><span class="vbadge ${item.severity}">${item.id}</span><span class="vsheet">${item.sheet}</span></div><div class="vlog-title">${item.title}</div><div class="vlog-body">${item.resolution}</div>`;
        vlog.appendChild(div);
      }
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.perspCamera.aspect = w / h;
    this.perspCamera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.camCtrl.update(0);
  }

  _loop(now) {
    requestAnimationFrame(t => this._loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.solar.playing) {
      const curPos = computeSunPosition(this.solar.month, this.solar.day, this.solar.hour);
      const mult = curPos.altitudeDeg < -6 ? 3.5 : 1.0;
      this.solar.hour = (this.solar.hour + dt * this.solar.speed * mult) % 24.0;
      const slider = document.getElementById('sun-hour');
      if (slider) slider.value = this.solar.hour.toFixed(1);
      this._updateSolar();
    }

    if (this.doorAnimDemo) {
      this.demoPhase += dt * 1.1;
      this._getFilteredDoors().forEach((c, idx) => {
        const local = 0.5 - 0.5 * Math.cos(this.demoPhase + idx * 0.2);
        c.setTarget(local);
      });
    }

    for (const c of this.allDoorControllers) c.update(dt);
    for (const w of this.allWindowControllers) w.update(dt);

    this.camCtrl.update(dt);
    this.renderer.render(this.scene, this.camCtrl.camera);
  }
}

const bootApp = () => { if (!window.__app) new App(); };
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootApp);
else bootApp();
