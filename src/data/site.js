/**
 * 4365 Prince Albert St, Vancouver, BC V5V 4J8 — Site Plan, Fraserhood Streetscape,
 * Landscaping, Fencing, Retaining Wall & 3×3 Surrounding Residential Shadow-Massing.
 *
 * World Frame (1.0 unit = 1'-0", right-handed Y-up; City Datum EL. 203.40' = Y 0.00):
 *   +X = True North  (South PL X=-3.34, North PL X=+29.51; frontage 32.85')
 *   +Z = True East   (Rear Lane PL Z=-58.58, Front Prince Albert St PL Z=+61.36; depth 119.94')
 *   +Y = Up          (rearLane=-0.80, courtyard=-0.50, frontYard=1.20, streetRoad=0.60)
 */

export const SITE = {
  lot: {
    x1: -3.34,
    x2: 29.51,
    z1: -58.58,
    z2: 61.36,
    yFront: 1.20,
    yRear: -0.50,
    // Compatibility bounds for current builder.js buildSite()
    xMin: -3.34,
    xMax: 29.51,
    zMin: -58.58,
    zMax: 61.36,
  },

  // East (Front) — Prince Albert Street right-of-way
  streetFront: {
    name: 'Prince Albert Street (East · Front)',
    xMin: -140,
    xMax: 165,
    sidewalk: { x1: -140, x2: 165, z1: 61.36, z2: 67.50, y: 1.10, material: 'sidewalk' },
    boulevard: { x1: -140, x2: 165, z1: 67.50, z2: 69.00, y: 1.05, material: 'grass' },
    curb: { x1: -140, x2: 165, z1: 68.70, z2: 69.15, yTop: 1.08, yRoad: 0.60, material: 'concreteLight' },
    road: { x1: -140, x2: 165, z1: 69.00, z2: 99.00, y: 0.60, material: 'asphalt' },
    farCurb: { x1: -140, x2: 165, z1: 99.00, z2: 99.45, yTop: 1.08, yRoad: 0.60, material: 'concreteLight' },
    farBoulevard: { x1: -140, x2: 165, z1: 99.45, z2: 101.00, y: 1.05, material: 'grass' },
    farSidewalk: { x1: -140, x2: 165, z1: 101.00, z2: 107.00, y: 1.10, material: 'sidewalk' },
    utilityPoles: [
      { x: -30.0, z: 68.25, height: 28, armDir: +1 },
      { x: 34.0, z: 68.25, height: 28, armDir: +1 },
      { x: 96.0, z: 68.25, height: 28, armDir: +1 },
      { x: -92.0, z: 68.25, height: 28, armDir: +1 },
    ],
  },

  // West (Rear) — Standard Vancouver 20'-0" paved laneway
  rearLane: {
    name: 'Vancouver 20\' Rear Lane (West)',
    xMin: -140,
    xMax: 165,
    z1: -78.58,
    z2: -58.58,
    y: -0.80,
    material: 'asphalt',
    utilityPoles: [
      { x: -3.8, z: -59.2, height: 26, armDir: -1 },
      { x: 29.8, z: -59.2, height: 26, armDir: -1 },
      { x: -36.5, z: -59.2, height: 26, armDir: -1 },
      { x: 64.5, z: -59.2, height: 26, armDir: -1 },
    ],
  },

  // North side of LWH — Open crushed charcoal-gravel parking pad (NO enclosed garage!)
  parkingPad: {
    label: 'Crushed Charcoal-Gravel Parking Pad (9.4\' × 19.72\')',
    x1: 20.00,
    x2: 29.40,
    z1: -55.58,
    z2: -35.86,
    y: -0.60,
    material: 'crushedGravel',
    apron: {
      label: 'Concrete Lane Apron (3\'-0" transitional strip off lane)',
      x1: 20.00,
      x2: 29.40,
      z1: -58.58,
      z2: -55.58,
      yRear: -0.80,
      yFront: -0.60,
      material: 'concrete',
    },
    gate: {
      label: 'Motorized Matte Black Vertical-Slat Sliding Gate (XP Powertech)',
      x1: 20.00,
      x2: 29.40,
      z: -58.30,
      y1: -0.78,
      y2: 5.22,
      height: 6.0,
      thickness: 0.18,
      manDoor: { x1: 21.80, x2: 24.80, height: 6.0 },
      material: 'blackGate',
    },
    evCharger: {
      label: 'Level-2 EV Charging Station',
      x: 20.10,
      z: -42.00,
      y: -0.60,
      mountY: 3.60,
      width: 0.85,
      height: 1.35,
      depth: 0.45,
      material: 'metalDark',
    },
  },

  // Front yard light-grey interlocking pavers w/ dark charcoal soldier-course border (IMG_03)
  pavers: [
    {
      id: 'front_walk_main',
      label: 'Front Interlocking Paver Walkway',
      x1: 1.80,
      x2: 7.40,
      z1: 45.20,
      z2: 61.36,
      yRear: 1.24,
      yFront: 1.12,
      material: 'paver',
      borderMaterial: 'paverBorder',
      borderWidth: 0.45,
    },
    {
      id: 'front_entry_landing',
      label: 'Front Porch Paver Landing Apron',
      x1: -2.20,
      x2: 10.60,
      z1: 37.42,
      z2: 45.20,
      yRear: 1.28,
      yFront: 1.24,
      material: 'paver',
      borderMaterial: 'paverBorder',
      borderWidth: 0.45,
    },
    {
      id: 'front_window_well_apron',
      label: 'Front Paver Strip (North of Window Well)',
      x1: 10.60,
      x2: 26.20,
      z1: 39.50,
      z2: 45.20,
      yRear: 1.26,
      yFront: 1.24,
      material: 'paver',
      borderMaterial: 'paverBorder',
      borderWidth: 0.45,
    },
  ],

  // Broom-finish concrete walkways, courtyard perimeter strips & rear landing pads
  concreteWalks: [
    {
      id: 'north_side_walk',
      label: 'North Side Concrete Walkway (3\'-0")',
      x1: 26.20,
      x2: 29.20,
      z1: -33.08,
      z2: 36.50,
      yRear: -0.50,
      yFront: 1.05,
      material: 'concrete',
    },
    {
      id: 'courtyard_north_strip',
      label: 'Courtyard Perimeter Strip (Rear Sunken Well)',
      x1: 13.50,
      x2: 26.20,
      z1: -12.80,
      z2: -10.00,
      yRear: -0.50,
      yFront: -0.50,
      material: 'concrete',
    },
    {
      id: 'rear_porch_landing',
      label: 'Rear Deck Footing Concrete Landing Strip',
      x1: 0.00,
      x2: 13.50,
      z1: -7.60,
      z2: -4.50,
      yRear: -0.50,
      yFront: -0.50,
      material: 'concrete',
    },
    {
      id: 'lwh_east_apron',
      label: 'LWH East Apron & Trench Drain Transition',
      x1: 0.00,
      x2: 29.20,
      z1: -35.86,
      z2: -30.58,
      yRear: -0.56,
      yFront: -0.50,
      material: 'concrete',
    },
    {
      id: 'lwh_patio_pad',
      label: 'LWH Courtyard Patio Pad (10\' × 8\')',
      x1: 0.00,
      x2: 10.00,
      z1: -30.58,
      z2: -22.58,
      yRear: -0.50,
      yFront: -0.50,
      material: 'concrete',
    },
    {
      id: 'south_front_gate_pad',
      label: 'South Side Gate Landing Pad',
      x1: -3.20,
      x2: 0.00,
      z1: 35.00,
      z2: 39.00,
      yRear: 1.00,
      yFront: 1.15,
      material: 'concrete',
    },
  ],

  // Stained western red cedar fences & matte black lane man-gate (IMG_03, IMG_06, IMG_07, IMG_08)
  fences: [
    // Rear yard 6'-0" privacy fences (cedar w/ top lattice panel in courtyard)
    { id: 'fence_rear_south', label: 'South Rear 6\' Cedar Privacy Fence', x1: -3.34, x2: -3.14, z1: -58.58, z2: 0.00, y: -0.50, height: 6.0, latticeTop: 1.5, material: 'cedarFence' },
    { id: 'fence_rear_north_yard', label: 'North Courtyard 6\' Cedar Privacy Fence', x1: 29.31, x2: 29.51, z1: -35.86, z2: 0.00, y: -0.50, height: 6.0, latticeTop: 1.5, material: 'cedarFence' },
    { id: 'fence_rear_north_pad', label: 'North Parking Pad 6\' Cedar Fence', x1: 29.31, x2: 29.51, z1: -58.58, z2: -35.86, y: -0.60, height: 6.0, latticeTop: 0.0, material: 'cedarFence' },
    { id: 'fence_lwh_patio_div', label: 'LWH Courtyard Lattice Privacy Screen', x1: 0.00, x2: 9.80, z1: -25.80, z2: -25.60, y: -0.50, height: 6.0, latticeTop: 1.5, material: 'cedarFence' },
    // Front yard 4'-0" solid cedar fences
    { id: 'fence_front_south', label: 'South Front 4\' Cedar Fence', x1: -3.34, x2: -3.14, z1: 36.50, z2: 61.00, y: 1.20, height: 4.0, material: 'cedarFence' },
    { id: 'fence_front_north', label: 'North Front 4\' Cedar Fence', x1: 29.31, x2: 29.51, z1: 36.50, z2: 61.00, y: 1.20, height: 4.0, material: 'cedarFence' },
    // 4'-0" side yard gates + rear lane man-gate
    { id: 'gate_se_front', label: 'SE Front 4\' Side Gate', x1: -3.34, x2: 0.00, z1: 36.40, z2: 36.60, y: 1.05, height: 4.0, isGate: true, material: 'cedarFence' },
    { id: 'gate_ne_front', label: 'NE Front 4\' Side Gate', x1: 26.17, x2: 29.51, z1: 36.40, z2: 36.60, y: 1.05, height: 4.0, isGate: true, material: 'cedarFence' },
    { id: 'gate_sw_rear', label: 'SW Rear 4\' Side Gate', x1: -3.34, x2: 0.00, z1: -0.10, z2: 0.10, y: -0.45, height: 4.0, isGate: true, material: 'cedarFence' },
    { id: 'gate_nw_rear', label: 'NW Rear 4\' Side Gate', x1: 26.17, x2: 29.51, z1: -0.10, z2: 0.10, y: -0.45, height: 4.0, isGate: true, material: 'cedarFence' },
    { id: 'gate_lane_man', label: 'Rear Lane Narrow Man-Gate (Black)', x1: 18.58, x2: 20.00, z1: -58.38, z2: -58.22, y: -0.78, height: 6.0, isGate: true, material: 'blackGate' },
  ],

  // Existing South concrete retaining wall to remain (008 WD Sheet A1)
  retainingWall: [
    {
      id: 'retaining_south_front',
      label: 'Existing South Retaining Wall — Front (TOW 205.3\' / BOW 203.8\')',
      x1: -3.74,
      x2: -3.14,
      z1: 36.50,
      z2: 61.36,
      y1: 0.40,
      y2: 1.90,
      material: 'concretePier',
    },
    {
      id: 'retaining_south_side',
      label: 'Existing South Retaining Wall — Side (TOW 204.7\' / BOW 203.7\')',
      x1: -3.74,
      x2: -3.14,
      z1: 0.00,
      z2: 36.50,
      y1: 0.30,
      y2: 1.30,
      material: 'concretePier',
    },
  ],

  // Retained specimen trees (#1, #2, #3; #5 removed per A1), street trees, hedges & shrubs
  trees: [
    { id: 'tree_1', label: 'Tree #1 (28"-D Street Boulevard — Retained)', x: 2.00, z: 68.25, y: 1.05, trunkH: 10.5, crownR: 9.5, style: 'oak' },
    { id: 'tree_2', label: 'Tree #2 (24"-D Front Yard — Retained)', x: 23.00, z: 54.50, y: 1.20, trunkH: 9.5, crownR: 8.5, style: 'maple' },
    { id: 'tree_3', label: 'Tree #3 (8"-D Front Yard — Retained)', x: 14.50, z: 57.50, y: 1.20, trunkH: 6.5, crownR: 4.5, style: 'maple' },
    // Surrounding Prince Albert St boulevard trees for scale & shadow context
    { id: 'tree_street_n', label: 'Boulevard Tree (North)', x: 52.00, z: 68.25, y: 1.05, trunkH: 10.0, crownR: 9.0, style: 'maple' },
    { id: 'tree_street_s', label: 'Boulevard Tree (South)', x: -24.00, z: 68.25, y: 1.05, trunkH: 9.5, crownR: 8.5, style: 'oak' },
    { id: 'tree_opp_1', label: 'Opposite Boulevard Tree (South)', x: -8.00, z: 100.20, y: 1.05, trunkH: 10.5, crownR: 9.5, style: 'maple' },
    { id: 'tree_opp_2', label: 'Opposite Boulevard Tree (North)', x: 38.00, z: 100.20, y: 1.05, trunkH: 10.0, crownR: 9.0, style: 'oak' },
  ],

  hedges: [
    { x1: -2.80, x2: -1.10, z1: -25.00, z2: -6.00, y: -0.50, height: 5.5, label: 'Courtyard South Privacy Hedge (Req.)' },
    { x1: 10.60, x2: 26.20, z1: 45.40, z2: 47.00, y: 1.20, height: 2.2, label: 'Front Mulch Bed Low Shrubs (IMG_03)' },
  ],

  bushes: [
    { x: 11.8, z: 48.0, y: 1.20, r: 1.2 },
    { x: 15.2, z: 48.0, y: 1.20, r: 1.1 },
    { x: 18.6, z: 48.0, y: 1.20, r: 1.2 },
    { x: 22.0, z: 48.0, y: 1.20, r: 1.1 },
    { x: 25.4, z: 48.0, y: 1.20, r: 1.2 },
    { x: -1.4, z: 49.0, y: 1.20, r: 1.3 },
    { x: 8.8, z: 49.2, y: 1.20, r: 1.0 },
    { x: 2.5, z: -24.5, y: -0.50, r: 1.4 },
    { x: 7.0, z: -24.5, y: -0.50, r: 1.3 },
  ],

  // Compatibility aliases matching current builder.js buildSite() until integrator switches to new keys
  driveways: [
    { id: 'parking_pad', label: 'Crushed Charcoal-Gravel Parking Pad', x1: 20.00, x2: 29.40, z1: -58.58, z2: -35.86, yRear: -0.80, yFront: -0.60 },
  ],
  walkways: [
    { id: 'front_paver_walk', label: 'Front Interlocking Paver Walkway', x1: 1.80, x2: 7.40, z1: 37.42, z2: 61.36, yRear: 1.28, yFront: 1.12 },
    { id: 'north_side_walk', label: 'North Side Concrete Walk (3\'-0")', x1: 26.20, x2: 29.20, z1: -33.08, z2: 36.50, yRear: -0.50, yFront: 1.05 },
  ],
  planters: [
    { id: 'front_mulch_bed', x1: 10.60, x2: 29.00, z1: 45.20, z2: 50.20 },
  ],
  streetscape: {
    xMin: -140,
    xMax: 165,
    nearPlantStrip: { z1: 67.50, z2: 69.00, y: 1.05 },
    nearSidewalk: { z1: 61.36, z2: 67.50, y: 1.10 },
    nearCurb: { z1: 68.70, z2: 69.15, yTop: 1.08, yRoad: 0.60 },
    road: {
      name: 'Prince Albert Street (East · Front)',
      z1: 69.00,
      z2: 99.00,
      y: 0.60,
      dropCurbs: [],
    },
    farCurb: { z1: 99.00, z2: 99.45, yTop: 1.08, yRoad: 0.60 },
    farPlantStrip: { z1: 99.45, z2: 101.00, y: 1.05 },
    farSidewalk: { z1: 101.00, z2: 107.00, y: 1.10 },
    rearRoad: {
      name: 'Vancouver 20\' Rear Lane (West)',
      nearSidewalkZ: [-58.58, -58.58],
      roadZ: [-78.58, -58.58],
      farSidewalkZ: [-78.58, -78.58],
      yRoad: -0.80,
      yWalk: -0.80,
    },
    utilityPoles: [
      { x: -30.0, z: 68.25, height: 28, armDir: +1 },
      { x: 34.0, z: 68.25, height: 28, armDir: +1 },
      { x: 96.0, z: 68.25, height: 28, armDir: +1 },
    ],
  },
  landscaping: {
    trees: [
      { x: 2.00, z: 68.25, y: 1.05, trunkH: 10.5, crownR: 9.5, style: 'oak' },
      { x: 23.00, z: 54.50, y: 1.20, trunkH: 9.5, crownR: 8.5, style: 'maple' },
      { x: 14.50, z: 57.50, y: 1.20, trunkH: 6.5, crownR: 4.5, style: 'maple' },
      { x: 52.00, z: 68.25, y: 1.05, trunkH: 10.0, crownR: 9.0, style: 'maple' },
      { x: -24.00, z: 68.25, y: 1.05, trunkH: 9.5, crownR: 8.5, style: 'oak' },
    ],
    hedges: [
      { x1: -2.80, x2: -1.10, z1: -25.00, z2: -6.00, y: -0.50, height: 5.5, label: 'Courtyard South Privacy Hedge' },
    ],
    bushes: [
      { x: 11.8, z: 48.0, y: 1.20, r: 1.2 },
      { x: 15.2, z: 48.0, y: 1.20, r: 1.1 },
      { x: 18.6, z: 48.0, y: 1.20, r: 1.2 },
      { x: 22.0, z: 48.0, y: 1.20, r: 1.1 },
      { x: 25.4, z: 48.0, y: 1.20, r: 1.2 },
    ],
  },
  easementPolygon: [
    [-3.34, -58.58],
    [29.51, -58.58],
    [29.51, 61.36],
    [-3.34, 61.36],
  ],

  // =========================================================================
  // 3×3 FRASERHOOD VANCOUVER RESIDENTIAL SHADOW-MASSING
  // Exact { name, note, boxes: [{x1,x2,y1,y2,z1,z2}], roofBounds: {x1,x2,z1,z2,eaveY}, roofPeakY }
  // =========================================================================

  // 1. Flanking South & North Houses + Flanking Laneway Houses (Prince Albert St)
  adjacentDwellings: [
    {
      id: 'flank_south_house',
      name: 'Flanking South House (Prince Albert St · Fraserhood)',
      note: '2.5-storey Craftsman character dwelling (~30\' peak, green lap siding in IMG_03/IMG_06).',
      boxes: [{ x1: -36.0, x2: -8.8, y1: -0.5, y2: 21.5, z1: -2.0, z2: 39.0 }],
      roofBounds: { x1: -36.8, x2: -8.0, z1: -2.8, z2: 39.8, eaveY: 21.5 },
      roofPeakY: 30.2,
    },
    {
      id: 'flank_south_lwh',
      name: 'Flanking South Laneway House',
      note: 'Adjacent 1.5-storey laneway house facing rear lane (~19\' peak).',
      boxes: [{ x1: -31.5, x2: -9.5, y1: -0.8, y2: 11.2, z1: -55.5, z2: -33.5 }],
      roofBounds: { x1: -32.5, x2: -8.5, z1: -56.5, z2: -32.5, eaveY: 11.2 },
      roofPeakY: 19.0,
    },
    {
      id: 'flank_north_house',
      name: 'Flanking North House (Prince Albert St · Fraserhood)',
      note: 'Lower 1.5-storey stucco bungalow (~21\' peak in IMG_03).',
      boxes: [{ x1: 35.0, x2: 60.5, y1: -0.5, y2: 13.5, z1: 0.5, z2: 37.5 }],
      roofBounds: { x1: 34.0, x2: 61.5, z1: -0.5, z2: 38.5, eaveY: 13.5 },
      roofPeakY: 21.5,
    },
    {
      id: 'flank_north_lwh',
      name: 'Flanking North Laneway House',
      note: 'Adjacent green-shake 1.5-storey laneway house (IMG_07, ~19.5\' peak).',
      boxes: [{ x1: 36.2, x2: 56.5, y1: -0.8, y2: 11.5, z1: -55.5, z2: -33.0 }],
      roofBounds: { x1: 35.2, x2: 57.5, z1: -56.5, z2: -32.0, eaveY: 11.5 },
      roofPeakY: 19.5,
    },
  ],

  // 2. Three Houses Across Prince Albert St (East — Morning Sun Shadow Context)
  oppositeDwellings: [
    {
      id: 'opposite_south',
      name: 'Across Prince Albert St — South Dwelling',
      note: 'East-side Fraserhood R1-1 residential massing (~28\' peak).',
      boxes: [{ x1: -35.5, x2: -9.5, y1: 0.6, y2: 20.5, z1: 122.0, z2: 162.0 }],
      roofBounds: { x1: -36.5, x2: -8.5, z1: 121.0, z2: 163.0, eaveY: 20.5 },
      roofPeakY: 28.5,
    },
    {
      id: 'opposite_center',
      name: 'Across Prince Albert St — Center Dwelling',
      note: 'Directly opposite 4365 Prince Albert St (~29\' peak).',
      boxes: [{ x1: 0.0, x2: 26.5, y1: 0.6, y2: 21.5, z1: 121.0, z2: 161.0 }],
      roofBounds: { x1: -1.0, x2: 27.5, z1: 120.0, z2: 162.0, eaveY: 21.5 },
      roofPeakY: 29.5,
    },
    {
      id: 'opposite_north',
      name: 'Across Prince Albert St — North Dwelling',
      note: 'East-side Fraserhood R1-1 residential massing (~27\' peak).',
      boxes: [{ x1: 35.5, x2: 61.5, y1: 0.6, y2: 19.5, z1: 123.0, z2: 163.0 }],
      roofBounds: { x1: 34.5, x2: 62.5, z1: 122.0, z2: 164.0, eaveY: 19.5 },
      roofPeakY: 27.5,
    },
  ],

  // 3. Three Houses Across Rear Lane (West — Afternoon/Sunset Shadow Context)
  rearDwellings: [
    {
      id: 'rear_south',
      name: 'Across Rear Lane — South Dwelling (St. Catherines St block)',
      note: 'West-side residential massing behind rear lane (~28\' peak).',
      boxes: [{ x1: -35.5, x2: -9.5, y1: -0.8, y2: 20.0, z1: -158.0, z2: -116.0 }],
      roofBounds: { x1: -36.5, x2: -8.5, z1: -159.0, z2: -115.0, eaveY: 20.0 },
      roofPeakY: 28.0,
    },
    {
      id: 'rear_south_gar',
      name: 'Across Rear Lane — South Garage / LWH',
      note: 'Lane-edge accessory massing across from 4365 PA (~18\' peak).',
      boxes: [{ x1: -31.5, x2: -10.5, y1: -0.8, y2: 10.5, z1: -103.5, z2: -81.5 }],
      roofBounds: { x1: -32.5, x2: -9.5, z1: -104.5, z2: -80.5, eaveY: 10.5 },
      roofPeakY: 18.0,
    },
    {
      id: 'rear_center',
      name: 'Across Rear Lane — Center Dwelling',
      note: 'West-side residence directly behind 4365 PA (~29\' peak).',
      boxes: [{ x1: 0.0, x2: 26.5, y1: -0.8, y2: 21.0, z1: -156.0, z2: -114.0 }],
      roofBounds: { x1: -1.0, x2: 27.5, z1: -157.0, z2: -113.0, eaveY: 21.0 },
      roofPeakY: 29.0,
    },
    {
      id: 'rear_center_lwh',
      name: 'Across Rear Lane — Center Laneway House (IMG_07)',
      note: 'Visible directly behind 4365 PA sliding gate (~19\' peak).',
      boxes: [{ x1: 2.0, x2: 22.0, y1: -0.8, y2: 11.2, z1: -104.0, z2: -82.0 }],
      roofBounds: { x1: 1.0, x2: 23.0, z1: -105.0, z2: -81.0, eaveY: 11.2 },
      roofPeakY: 19.0,
    },
    {
      id: 'rear_north',
      name: 'Across Rear Lane — North Dwelling',
      note: 'West-side residential massing behind rear lane (~28\' peak).',
      boxes: [{ x1: 35.5, x2: 61.5, y1: -0.8, y2: 20.0, z1: -158.0, z2: -116.0 }],
      roofBounds: { x1: 34.5, x2: 62.5, z1: -159.0, z2: -115.0, eaveY: 20.0 },
      roofPeakY: 28.0,
    },
  ],
};
