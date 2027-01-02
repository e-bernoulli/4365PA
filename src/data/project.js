/**
 * 4365 Prince Albert St, Vancouver, BC V5V 4J8 — Unified Project Metadata,
 * Geographic Orientation, Vertical Datums (City of Vancouver), 6-Sheet PDF Registration
 * & Verification / As-Built Conflict Log.
 *
 * Authoritative Drawings: 4365 Prince Albert St-008 WD July.31.19.pdf (15 sheets, Arch D)
 *   - Pages 1-9:  Main House (A1-A9)
 *   - Pages 10-15: 1 1/2 Storey Laneway House (A1 LWH - A6 LWH)
 * Color & Style Authority: 87 real construction/completed photos (source/photos/).
 *
 * Unified 3D World Frame (1.0 unit = 1'-0", right-handed Y-up):
 *   +X = True North (South PL X=-3.34, Main/LWH South cladding X=0.00,
 *        Main North cladding X=26.17, North PL X=29.51; lot width 32.85')
 *   +Z = True East / Front — Prince Albert St (Rear Lane PL Z=-58.58,
 *        LWH West Z=-55.58, LWH East Z=-33.08, Main NW rear Z=0.00,
 *        Main NE front Z=36.50, Front East PL Z=61.36; lot depth 119.94')
 *   +Y = Up (Y=0.00 = City Datum EL. 203.40', Main House Avg Existing Grade)
 */

const AZ_X_DEG = 0.0; // +X aligns to True North (Vancouver street grid)
const AZ_X_RAD = AZ_X_DEG * Math.PI / 180;

export const PROJECT = {
  name: '4365 Prince Albert St — Interactive 3D Architectural Model',
  shortName: '4365 Prince Albert St, Vancouver BC',
  address: '4365 Prince Albert Street, Vancouver, BC V5V 4J8',
  blockLot: 'Lot 21, Block 21, Plan VAP1996 (RS-1 / R1-1 · 32.85\' × 119.93\')',
  architect: 'Design Work Group Ltd. — Michael Lu (008 WD, 2019-07-31)',
  surveyor: 'Amray Land Surveying Ltd.',
  builder: 'Anymark Holdings Ltd. (Marco Mrsik)',
  stage: 'v1.4 · Main House + Legal Suite + 1.5-Storey Laneway House',
  version: 'v1.4',
  toleranceInches: 1.0,

  geo: {
    // Anchored to verified corner 791 E 27th Ave (49.24675, -123.08811)
    latitude: 49.24599,
    longitude: -123.08818,
    originLat: 49.24599,
    originLon: -123.08818,
    timezoneOffsetHours: -8, // PST (-7 PDT handled dynamically in solar.js)
    xAxisAzimuthDeg: AZ_X_DEG,
    deedBearingDeg: 0.0,
    // Orthonormal True North (+X) & True East (+Z) unit vectors in world (X, Z)
    northVec: [Math.cos(AZ_X_RAD), -Math.sin(AZ_X_RAD)], // [1, 0]
    eastVec: [Math.sin(AZ_X_RAD), Math.cos(AZ_X_RAD)],   // [0, 1]
    frontFacadeAzimuthDeg: 90.0,   // East — Prince Albert St (morning sun)
    rearFacadeAzimuthDeg: 270.0,   // West — Rear Courtyard / Lane (afternoon/sunset sun)
    leftSideAzimuthDeg: 180.0,     // South — Side Yard (midday sun, HZ5 FRR)
    rightSideAzimuthDeg: 0.0,      // North — Sunken entry & LWH gravel pad (HZ5 FRR)
    googleMapsUrl: 'https://www.google.com/maps/@49.24599,-123.08818,20z/data=!3m1!1e3',
    googleEarthUrl: 'https://earth.google.com/web/@49.24599,-123.08818,75a,180d,35y,90h,45t,0r',
    // Live zoom-19 ESRI tile grid (3x3 tiles = 491.1' x 491.1' centered near 4365 Prince Albert St)
    centerTile: {
      z: 19,
      x: 82883,
      y: 179504,
      centerXZ: [42.01, -55.13],
      tileFt: 163.711,
      gridRadius: 1,
    },
  },

  surveyBaseElev: 203.40,
  lot: {
    xSouthPL: -3.34,
    xNorthPL: 29.51,     // 32.85' frontage (32.83' front / 32.87' rear)
    zWestPL: -58.58,     // Rear lane property line
    zEastPL: 61.36,      // Front Prince Albert St property line (119.94' depth)
    widthFt: 32.85,
    depthFt: 119.94,
  },

  levels: {
    // Site & streetscape grades (relative to City EL. 203.40')
    rearLane: -0.80,         // EL. 202.60'
    courtyard: -0.50,        // EL. 202.90'
    frontYard: 1.20,         // EL. 204.60'
    frontSidewalk: 1.10,     // EL. 204.50'
    streetRoad: 0.60,        // EL. 204.00'

    // Main House vertical datums (008 WD Sheets A4 & A5)
    basementFloor: -4.86,    // EL. 198.54'
    basementCeiling: 3.14,   // EL. 206.54' (8'-0" clear)
    mainFloor: 4.31,         // EL. 207.71' (1'-2" assembly; 9'-2" F-F)
    mainCeiling: 13.31,      // EL. 216.71' (9'-0" clear)
    upperFloor: 14.47,       // EL. 217.87' (1'-2" assembly; 10'-2" F-F)
    upperCeilingRear: 22.48, // EL. 225.88' (8'-0" clear)
    upperCeilingFront: 23.48,// EL. 226.88' (9'-0" clear)
    rooftopDeck: 24.15,      // EL. 227.55' (recessed flat roof deck)
    roofPeak: 30.55,         // EL. 233.95' (30.55' above avg grade; max 31.2')

    // Laneway House vertical datums (008 WD Sheets A2 LWH & A3 LWH)
    lwhAvgGrade: -0.90,      // EL. 202.50'
    lwhMainFloor: -0.23,     // EL. 203.17' (8" above LWH avg grade)
    lwhMainCeiling: 7.77,    // EL. 211.17' (8'-0" clear)
    lwhUpperFloor: 8.77,     // EL. 212.17' (1'-0" assembly; 9'-0" F-F)
    lwh7FtLine: 15.77,       // EL. 219.17'
    lwhRoofPeak: 19.10,      // EL. 222.50' (20'-0" above LWH avg grade)
  },

  pdfRegistration: {
    sourceFile: '4365 Prince Albert St-008 WD July.31.19.pdf (15 sheets, Arch D 36"×24")',
    a1Site: {
      sheet: 'A1 — Site Plan (1/8" = 1\'-0")',
      scale: '1/8" = 1\'-0" (9.0 pt/ft)',
      image: './assets/overlays/sheet_a1_site.png',
      bounds: { xMin: -10.0, xMax: 36.0, zMin: -64.0, zMax: 68.0 },
      defaultY: 1.35,
    },
    a2Basement: {
      sheet: 'A2 — Main House Basement Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a2_basement.png',
      bounds: { xMin: -5.0, xMax: 31.0, zMin: -13.0, zMax: 42.0 },
      defaultY: -4.78,
    },
    a2Main: {
      sheet: 'A2 — Main House Main Floor Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a2_main.png',
      bounds: { xMin: -5.0, xMax: 31.0, zMin: -9.0, zMax: 42.0 },
      defaultY: 4.39,
    },
    a3Upper: {
      sheet: 'A3 — Main House Upper Floor Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a3_upper.png',
      bounds: { xMin: -5.0, xMax: 31.0, zMin: -9.0, zMax: 42.0 },
      defaultY: 14.55,
    },
    lwhMain: {
      sheet: 'A2 LWH — Laneway House Main Floor',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_lwh_main.png',
      bounds: { xMin: -4.0, xMax: 26.0, zMin: -59.0, zMax: -29.0 },
      defaultY: -0.15,
    },
    lwhUpper: {
      sheet: 'A2 LWH — Laneway House Upper Floor',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_lwh_upper.png',
      bounds: { xMin: -4.0, xMax: 26.0, zMin: -59.0, zMax: -29.0 },
      defaultY: 8.85,
    },
    elevMainEast: {
      sheet: 'A4 — Main House East (Front) Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_main_east.png',
      orientation: 'vertical',
      axis: 'Z',
      planeAxis: 'xy',
      facing: '+z',
      bounds: { uMin: -6.00, uMax: 30.96, yMin: -2.49, yMax: 32.32 },
      defaultOffset: 38.60,
      planePos: 38.60,
    },
    elevMainWest: {
      sheet: 'A4 — Main House West (Rear) Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_main_west.png',
      orientation: 'vertical',
      axis: 'Z',
      planeAxis: 'xy',
      facing: '-z',
      bounds: { uMin: -5.38, uMax: 31.59, yMin: -3.13, yMax: 32.32 },
      defaultOffset: -5.20,
      planePos: -5.20,
    },
    elevMainNorth: {
      sheet: 'A5 — Main House North Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_main_north.png',
      orientation: 'vertical',
      axis: 'X',
      planeAxis: 'yz',
      facing: '+x',
      bounds: { uMin: -14.12, uMax: 43.92, yMin: -3.13, yMax: 33.75 },
      defaultOffset: 27.80,
      planePos: 27.80,
    },
    elevMainSouth: {
      sheet: 'A5 — Main House South Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_main_south.png',
      orientation: 'vertical',
      axis: 'X',
      planeAxis: 'yz',
      facing: '-x',
      bounds: { uMin: -11.66, uMax: 46.38, yMin: -2.49, yMax: 32.32 },
      defaultOffset: -2.60,
      planePos: -2.60,
    },
    elevLwhEast: {
      sheet: 'A3 LWH — Laneway House East Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_lwh_east.png',
      orientation: 'vertical',
      axis: 'Z',
      planeAxis: 'xy',
      facing: '+z',
      bounds: { uMin: -3.23, uMax: 23.13, yMin: -3.61, yMax: 20.90 },
      defaultOffset: -29.60,
      planePos: -29.60,
    },
    elevLwhWest: {
      sheet: 'A3 LWH — Laneway House West Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_lwh_west.png',
      orientation: 'vertical',
      axis: 'Z',
      planeAxis: 'xy',
      facing: '-z',
      bounds: { uMin: -4.70, uMax: 22.94, yMin: -3.61, yMax: 22.00 },
      defaultOffset: -57.80,
      planePos: -57.80,
    },
    elevLwhNorth: {
      sheet: 'A3 LWH — Laneway House North Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_lwh_north.png',
      orientation: 'vertical',
      axis: 'X',
      planeAxis: 'yz',
      facing: '+x',
      bounds: { uMin: -59.25, uMax: -27.46, yMin: -3.61, yMax: 20.90 },
      defaultOffset: 22.20,
      planePos: 22.20,
    },
    elevLwhSouth: {
      sheet: 'A3 LWH — Laneway House South Elevation',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/elev_lwh_south.png',
      orientation: 'vertical',
      axis: 'X',
      planeAxis: 'yz',
      facing: '-x',
      bounds: { uMin: -60.00, uMax: -28.40, yMin: -3.61, yMax: 22.00 },
      defaultOffset: -2.20,
      planePos: -2.20,
    },
  },

  verificationLog: [
    {
      id: 'REV-008-WD',
      severity: 'verified',
      sheet: '008 WD (2019-07-31)',
      title: 'Authoritative Working Drawings + 87-Photo As-Built Style Audit',
      resolution: 'All Main House (A1-A9) and 1.5-storey Laneway House (A1-A6 LWH) geometry derived from 008 WD July 31, 2019 (superseding 004 BP & 004 LWH BP). Exterior/interior colors, textures, and confirmed as-built features calibrated from 87 site photos.',
    },
    {
      id: 'CONFLICT-01',
      severity: 'conflict',
      sheet: 'p03 vs p04/p01',
      title: 'Main Roof Overhang: 1\'-9" TYP (p04/p01) vs 28\'-10" label (p03)',
      resolution: 'Modeled at 1\'-9" (1.75\') overhang from cladding (X=-1.75..27.92, total 29\'-8"), matching p04 elevations AND p01 limiting distance (3.34\' - 1.59\' = 1.75\').',
    },
    {
      id: 'CONFLICT-02',
      severity: 'conflict',
      sheet: 'p02 vs IMG_18',
      title: 'Basement Suite Entry Door: Tagged 3080SG inside 8\'-0" Ceiling',
      resolution: 'Modeled at 3\'-0" × 6\'-8" (6.67\' tall) so it clears the 8\'-0" basement ceiling with a framing header, consistent with IMG_18.',
    },
    {
      id: 'CONFLICT-03',
      severity: 'conflict',
      sheet: 'Photos vs 008 WD / spec.md',
      title: 'As-Built Photo Overrides (Shake, Stairs, Glass Rails, LWH Windows)',
      resolution: '1) 100% embossed staggered HardieShingle shake (#abaab0) on ALL exterior walls of both buildings (no lap/stucco/stone). 2) Closed-riser pale white-oak stairs w/ black pickets (overrides spec.md floating stairs). 3) Rooftop deck uses clear/smoked frameless glass atop shake parapet (overrides 008 WD wood handrail); 2nd-flr Master balcony uses frosted privacy glass; rear deck & sunken stairs use black aluminum pickets. 4) Main windows dual-tone gridded; LWH windows charcoal gridless. 5) 008 WD ceilings (9\'/8\') supersede spec.md wishlist (10\'/9\').',
    },
    {
      id: 'CONFLICT-04',
      severity: 'conflict',
      sheet: 'As-Built vs p02',
      title: 'Main Front Entry Door: 42" (3\'-6") As-Built Override vs PDF 36"',
      resolution: 'Modeled D1-ENTRY and op_f1_entry at 42" (3.50\') wide centered on X=4.88\' (a1=3.13\', a2=6.63\'), with exterior casing spanning 2.89\'..6.87\'.',
    },
    {
      id: 'NOTE-01',
      severity: 'info',
      sheet: '008 WD p10 / IMG_08',
      title: 'No Laneway House Garage (Open Crushed-Gravel Pad + Motorized Gate)',
      resolution: 'Both 008 WD and IMG_08/IMG_40/IMG_41 confirm there is no enclosed LWH garage. Lane access is via a matte black vertical-slat motorized sliding gate (with man-door) opening onto a 9.52\'×19.72\' crushed charcoal-gravel parking pad.',
    },
    {
      id: 'NOTE-02',
      severity: 'info',
      sheet: 'Photos (IMG_01–87)',
      title: 'LWH Interior Finishes Inferred (0 Confirmed LWH Interior Photos)',
      resolution: 'IMG_16–IMG_23 are verified Basement Legal Suite photos (IMG_18 shows sunken concrete stairs matching IMG_06). LWH interior materials are inferred to match the white shaker / quartz / blond-oak LVP suite package.',
    },
    {
      id: 'NOTE-03',
      severity: 'verified',
      sheet: 'p01 / p10 / p11',
      title: 'LWH South HZ5 Fire-Rated Wall Typo Resolved',
      resolution: 'p12 Section A-A incorrectly labels East/West as FRR; p01 setback (3.34\' South PL) and p11 delta 7 confirm the South elevation is the 1-hr FRR HZ5 facade.',
    },
  ],
};
