/**
 * FLOOR 0: MAIN HOUSE — BASEMENT & 2BR LEGAL SUITE (Sheet A2)
 * Authoritative Geometry: 4365 Prince Albert St — 008 WD (2019-07-31, Sheet A2 p02)
 * CAD Vector Extraction: source/dumps/p02_arch_segs.json (1/4" = 1'-0" -> 18.0 pt/ft)
 * Finishes Authority: IMG_03, IMG_06, IMG_16–IMG_23 (source/STYLE_PALETTE.json)
 *
 * World Frame (1.0 unit = 1'-0", right-handed Y-up):
 *   +X = North (Main cladding 0.00..26.17; Basement concrete 0.125..26.042 = 25'-11")
 *   +Z = East/Front (NW rear 0.00; NE front 36.50; concrete 0.00..36.42 + SW bump -3.00..0.00)
 *   +Y = Up (basementFloor=-4.86, basementCeiling=3.14 [8'-0" clr], mainFloor=4.31)
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.basementFloor;     // -4.86 (EL. 198.54')
const Y_CLG = L.basementCeiling;//  3.14 (EL. 206.54', 8'-0" clear)
const Y_TOP = L.mainFloor;      //  4.31 (EL. 207.71')
const Y_CY = L.courtyard;       // -0.50 (EL. 202.90')
const Y_FY = L.frontYard;       //  1.20 (EL. 204.60')
const Y_MID = -0.58;            // Mid-landing between lower (7R) & upper (8R) flights

// Helper for crisp 6" exterior charcoal window trim casings proud of cladding/concrete
function extCasingX(id, label, unit, x1, x2, y1, y2, zFace, outSign, cw = 0.24, proud = 0.09, maxTop = Infinity) {
  const zA = outSign > 0 ? zFace - 0.02 : zFace - proud;
  const zB = outSign > 0 ? zFace + proud : zFace + 0.02;
  const yTop = Math.min(y2 + cw, maxTop);
  return [
    { id: `${id}_l`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: x1 - cw, x2: x1, y1: y1 - cw, y2: yTop, z1: zA, z2: zB },
    { id: `${id}_r`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: x2, x2: x2 + cw, y1: y1 - cw, y2: yTop, z1: zA, z2: zB },
    ...(yTop > y2 ? [{ id: `${id}_t`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: x1, x2: x2, y1: y2, y2: yTop, z1: zA, z2: zB }] : []),
    { id: `${id}_b`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: x1, x2: x2, y1: y1 - cw, y2: y1, z1: zA, z2: zB },
  ];
}

function extCasingZ(id, label, unit, z1, z2, y1, y2, xFace, outSign, cw = 0.24, proud = 0.09, maxTop = Infinity) {
  const xA = outSign > 0 ? xFace - 0.02 : xFace - proud;
  const xB = outSign > 0 ? xFace + proud : xFace + 0.02;
  const yTop = Math.min(y2 + cw, maxTop);
  return [
    { id: `${id}_l`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: yTop, z1: z1 - cw, z2: z1 },
    { id: `${id}_r`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: yTop, z1: z2, z2: z2 + cw },
    ...(yTop > y2 ? [{ id: `${id}_t`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: xA, x2: xB, y1: y2, y2: yTop, z1: z1, z2: z2 }] : []),
    { id: `${id}_b`, kind: 'boxTrim', label, unit, material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y1, z1: z1, z2: z2 },
  ];
}

export const FLOOR0_BASEMENT = {
  id: 'basement',
  name: 'Main House — Basement & Legal Suite (Sheet A2)',
  shortName: 'Basement',
  building: 'main',
  baseElev: Y0,
  ceilingElev: Y_CLG,
  topElev: Y_TOP,

  // =========================================================================
  // 1. FLOOR SLABS, TILE OVERLAYS, SUNKEN PATIO & FRONT WINDOW WELL
  // =========================================================================
  slabs: [
    // Main House Basement & Legal Suite Floor (blond-oak LVP #d2bea6, IMG_23)
    {
      id: 'slab_bsmt_main',
      label: 'Basement & Legal Suite Floor Slab (LVP)',
      unit: 'common',
      material: 'bsmtFloor',
      x1: 0.125, x2: 26.042, z1: 0.00, z2: 36.42,
      yTop: Y0, thickness: 0.5,
    },
    // SW Rear Bump Extension (14'-2" × 3'-0")
    {
      id: 'slab_bsmt_sw_bump',
      label: 'Suite Bed 1 SW Bump Slab',
      unit: 'Suite',
      material: 'bsmtFloor',
      x1: 0.125, x2: 14.33, z1: -3.00, z2: 0.00,
      yTop: Y0, thickness: 0.5,
    },
    // Thin interior finish overlays (tile & exposed utility concrete)
    {
      id: 'slab_suite_bath_tile',
      label: 'Suite Bathroom Porcelain Tile',
      unit: 'Suite',
      material: 'tileBath',
      x1: 15.14, x2: 25.38, z1: 15.56, z2: 20.94,
      yTop: Y0 + 0.02, thickness: 0.04,
    },
    {
      id: 'slab_main_bath_tile',
      label: 'Main Bath / Powder Tile',
      unit: 'Main',
      material: 'otherBathFloor',
      x1: 0.79, x2: 8.06, z1: 28.64, z2: 35.75,
      yTop: Y0 + 0.02, thickness: 0.04,
    },
    {
      id: 'slab_utility_conc',
      label: 'Main Utility Concrete Floor',
      unit: 'Main',
      material: 'concrete',
      x1: 0.79, x2: 10.83, z1: 21.44, z2: 28.46,
      yTop: Y0 + 0.02, thickness: 0.04,
    },
    // Basement -> Main Switchback Stair Mid-Landing (3'-4" deep at South wall)
    {
      id: 'slab_bsmt_stair_landing',
      label: 'Basement Stair Mid-Landing (3\'-4")',
      unit: 'Main',
      material: 'stairOak',
      x1: 0.79, x2: 4.67, z1: 21.35, z2: 28.46,
      yTop: Y_MID, thickness: 0.45,
    },
    // NW Sunken Concrete Entry Patio (12'-5" × 10'-0", Sheet A2 & IMG_06)
    {
      id: 'slab_nw_sunken_patio',
      label: 'NW Sunken Entry Concrete Patio (12\'-5" × 10\'-0")',
      unit: 'Suite',
      material: 'concrete',
      isDeck: true,
      x1: 13.50, x2: 25.92, z1: -10.00, z2: 0.25,
      yTop: Y0, thickness: 0.5,
    },
    // Upper concrete landing at top of NW sunken stairs (meets North courtyard grade)
    {
      id: 'slab_nw_stair_top_landing',
      label: 'NW Sunken Stair Top Landing',
      unit: 'Suite',
      material: 'concrete',
      isDeck: true,
      x1: 22.29, x2: 25.38, z1: -9.33, z2: -6.31,
      yTop: Y_CY, thickness: 0.5,
    },
    // Front Window Well — gravel bottom + flat glazed well cover (IMG_03)
    {
      id: 'slab_front_well_gravel',
      label: 'Front Window Well Crushed Gravel Base',
      unit: 'Main',
      material: 'crushedGravel',
      isDeck: true,
      x1: 13.50, x2: 23.00, z1: 36.42, z2: 38.92,
      yTop: -2.25, thickness: 0.5,
    },
    {
      id: 'slab_front_well_cover',
      label: 'Front Window Well Glazed Cover (IMG_03)',
      unit: 'Main',
      material: 'rooftopGlass',
      isDeck: true,
      x1: 13.20, x2: 23.30, z1: 36.42, z2: 39.22,
      yTop: 1.25, thickness: 0.06,
    },
  ],

  // =========================================================================
  // 2. WALLS (Exterior Concrete / Hardie Shake, Interior Light Grey, Firewall)
  // =========================================================================
  walls: [
    // --- South Perimeter (X = 0.125..0.792, 8" concrete below grade / shake above) ---
    {
      id: 'wall_bsmt_south_low',
      name: 'South Foundation Wall (Below Grade)',
      unit: 'common',
      kind: 'concrete',
      axis: 'z',
      x1: 0.125, x2: 0.792, z1: -3.00, z2: 36.42,
      y1: Y0, y2: Y_CY,
    },
    {
      id: 'wall_bsmt_south_high',
      name: 'South Exterior Wall (HZ5 Shake)',
      unit: 'common',
      kind: 'exteriorHardie',
      axis: 'z',
      x1: 0.125, x2: 0.792, z1: -3.00, z2: 36.42,
      y1: Y_CY, y2: Y_TOP,
      openings: [
        { a1: 0.893, a2: 4.893, y1: 1.15, y2: 3.15 },   // Bed 1 4016 (2'-0" tall, 6'-0"..8'-0" AFF)
        { a1: 14.627, a2: 18.627, y1: 1.65, y2: 3.15 }, // Bed 2 4016 (1'-6" tall, 6'-6"..8'-0" AFF)
        { a1: 32.247, a2: 34.247, y1: 1.65, y2: 3.15 }, // Main Bath 2010SG frosted (1'-6" tall)
      ],
    },

    // --- North Perimeter (X = 25.375..26.042, 8" concrete below grade / shake above) ---
    {
      id: 'wall_bsmt_north_low',
      name: 'North Foundation Wall (Below Grade)',
      unit: 'common',
      kind: 'concrete',
      axis: 'z',
      x1: 25.375, x2: 26.042, z1: 0.15, z2: 36.42,
      y1: Y0, y2: Y_CY,
    },
    {
      id: 'wall_bsmt_north_high',
      name: 'North Exterior Wall (HZ5 Shake)',
      unit: 'common',
      kind: 'exteriorHardie',
      axis: 'z',
      x1: 25.375, x2: 26.042, z1: 0.15, z2: 36.42,
      y1: Y_CY, y2: Y_TOP,
      openings: [
        { a1: 3.793, a2: 7.793, y1: 1.65, y2: 3.15 },   // Suite Living 4016 (1'-6" tall, 6'-6"..8'-0" AFF)
        { a1: 17.373, a2: 19.373, y1: 1.65, y2: 3.15 }, // Suite Bath 2016SG frosted (1'-6" tall)
        { a1: 28.247, a2: 32.247, y1: 1.65, y2: 3.15 }, // Main Rec 4016 (1'-6" tall, 6'-6"..8'-0" AFF)
      ],
    },

    // --- SW Rear Bump Walls (Z = -3.00..-2.33, X = 0.792..14.17) ---
    {
      id: 'wall_bsmt_sw_rear_low',
      name: 'SW Rear Bump Foundation (Below Grade)',
      unit: 'Suite',
      kind: 'concrete',
      axis: 'x',
      x1: 0.792, x2: 14.17, z1: -3.00, z2: -2.33,
      y1: Y0, y2: Y_CY,
    },
    {
      id: 'wall_bsmt_sw_rear_high',
      name: 'SW Rear Bump Wall (Shake)',
      unit: 'Suite',
      kind: 'exteriorHardie',
      axis: 'x',
      x1: 0.792, x2: 14.17, z1: -3.00, z2: -2.33,
      y1: Y_CY, y2: Y_TOP,
    },
    // SW Bump North return wall separating Suite Bed 1 / Closet from Sunken Entry
    {
      id: 'wall_bsmt_sw_return_low',
      name: 'SW Bump Return Foundation',
      unit: 'Suite',
      kind: 'concrete',
      axis: 'z',
      x1: 13.50, x2: 14.17, z1: -2.33, z2: 0.85,
      y1: Y0, y2: Y_CY,
    },
    {
      id: 'wall_bsmt_sw_return_high',
      name: 'SW Bump Return Wall (Shake)',
      unit: 'Suite',
      kind: 'exteriorHardie',
      axis: 'z',
      x1: 13.50, x2: 14.17, z1: -2.33, z2: 0.85,
      y1: Y_CY, y2: Y_TOP,
    },
    // SW 3.7' HT Exterior Under-Porch Storage Cheek Wall & Porch Piers
    {
      id: 'wall_bsmt_sw_storage_cheek',
      name: 'SW Under-Porch Storage Cheek Wall (3.7\' HT)',
      unit: 'common',
      kind: 'concrete',
      axis: 'x',
      x1: 0.46, x2: 13.83, z1: -4.02, z2: -3.52,
      y1: Y_CY, y2: Y_CY + 3.70,
    },
    {
      id: 'wall_bsmt_sw_storage_west',
      name: 'SW Under-Porch Storage Side Wall',
      unit: 'common',
      kind: 'concrete',
      axis: 'z',
      x1: 0.46, x2: 0.96, z1: -3.52, z2: -3.00,
      y1: Y_CY, y2: Y_CY + 3.70,
    },
    {
      id: 'wall_bsmt_sw_storage_north',
      name: 'SW Under-Porch Storage Return Wall',
      unit: 'common',
      kind: 'concrete',
      axis: 'z',
      x1: 13.33, x2: 13.83, z1: -3.52, z2: -3.00,
      y1: Y_CY, y2: Y_CY + 3.70,
    },

    // --- NW Sunken Entry Rear Wall (full-height concrete so 6650SG & 3068 stay unsplit) ---
    {
      id: 'wall_bsmt_nw_entry',
      name: 'NW Sunken Entry Foundation Wall',
      unit: 'Suite',
      kind: 'concrete',
      axis: 'x',
      x1: 14.17, x2: 25.375, z1: 0.15, z2: 0.85,
      y1: Y0, y2: Y_TOP,
      openings: [
        { a1: 15.18, a2: 21.68, y1: -2.123, y2: 3.15 }, // 6650SG (Y=-2.123..3.15, head 8'-0" AFF)
        { a1: 21.68, a2: 24.68, y1: Y0, y2: Y0 + 6.67 }, // CONFLICT-02: 3'-0" × 6'-8" (NOT 8'-0"!)
      ],
    },

    // --- NW Sunken Entry Concrete Retaining Walls (y1: Y0 .. y2: Y_CY + 0.20) ---
    {
      id: 'wall_bsmt_sunken_west',
      name: 'NW Sunken Entry West Retaining Wall',
      unit: 'Suite',
      kind: 'concrete',
      axis: 'x',
      x1: 13.50, x2: 26.042, z1: -10.00, z2: -9.333,
      y1: Y0, y2: Y_CY + 0.20,
    },
    {
      id: 'wall_bsmt_sunken_north',
      name: 'NW Sunken Entry North Retaining Wall',
      unit: 'Suite',
      kind: 'concrete',
      axis: 'z',
      x1: 25.375, x2: 26.042, z1: -9.333, z2: 0.15,
      y1: Y0, y2: Y_CY + 0.20,
    },
    {
      id: 'wall_bsmt_sunken_south',
      name: 'NW Sunken Entry South Cheek Retaining Wall',
      unit: 'Suite',
      kind: 'concrete',
      axis: 'z',
      x1: 13.50, x2: 14.17, z1: -9.333, z2: -3.00,
      y1: Y0, y2: Y_CY + 0.20,
    },

    // --- East Front Foundation Wall (Z = 35.75..36.42, full-height for 3× 2640 well windows) ---
    {
      id: 'wall_bsmt_east_front',
      name: 'East Front Foundation Wall (3× 2640)',
      unit: 'Main',
      kind: 'concrete',
      axis: 'x',
      x1: 0.792, x2: 25.375, z1: 35.75, z2: 36.42,
      y1: Y0, y2: Y_TOP,
      openings: [
        { a1: 13.853, a2: 16.353, y1: -0.85, y2: 3.15 }, // 2640 #1 (4'-0"..8'-0" AFF)
        { a1: 16.687, a2: 19.187, y1: -0.85, y2: 3.15 }, // 2640 #2
        { a1: 19.52, a2: 22.02, y1: -0.85, y2: 3.15 },   // 2640 #3
      ],
    },
    // Thin front HardieShingle skirt above grade flanking & above window well (IMG_03)
    {
      id: 'wall_bsmt_east_cladding_south',
      name: 'Front Skirt Shake Cladding (South)',
      unit: 'Main',
      kind: 'exteriorHardie',
      axis: 'x',
      x1: 0.00, x2: 13.00, z1: 36.42, z2: 36.50,
      y1: Y_FY, y2: Y_TOP,
    },
    {
      id: 'wall_bsmt_east_cladding_north',
      name: 'Front Skirt Shake Cladding (North)',
      unit: 'Main',
      kind: 'exteriorHardie',
      axis: 'x',
      x1: 23.50, x2: 26.17, z1: 36.42, z2: 36.50,
      y1: Y_FY, y2: Y_TOP,
    },
    {
      id: 'wall_bsmt_east_cladding_header',
      name: 'Front Skirt Shake Header (Above Well)',
      unit: 'Main',
      kind: 'exteriorHardie',
      axis: 'x',
      x1: 13.00, x2: 23.50, z1: 36.42, z2: 36.50,
      y1: 3.15, y2: Y_TOP,
    },

    // --- Front Window Well Concrete Retaining Curb Walls (rising to frontYard +1.20) ---
    {
      id: 'wall_bsmt_well_south',
      name: 'Front Window Well South Curb',
      unit: 'Main',
      kind: 'concrete',
      axis: 'z',
      x1: 13.00, x2: 13.50, z1: 36.42, z2: 39.42,
      y1: -2.60, y2: Y_FY,
    },
    {
      id: 'wall_bsmt_well_north',
      name: 'Front Window Well North Curb',
      unit: 'Main',
      kind: 'concrete',
      axis: 'z',
      x1: 23.00, x2: 23.50, z1: 36.42, z2: 39.42,
      y1: -2.60, y2: Y_FY,
    },
    {
      id: 'wall_bsmt_well_east',
      name: 'Front Window Well East Retaining Wall',
      unit: 'Main',
      kind: 'concrete',
      axis: 'x',
      x1: 13.50, x2: 23.00, z1: 38.92, z2: 39.42,
      y1: -2.60, y2: Y_FY,
    },

    // --- 1-HR FRR SUITE / MAIN FIRE SEPARATION WALL (0.50' thick!) ---
    {
      id: 'wall_bsmt_firewall',
      name: 'Suite / Main 1-hr FRR Fire Separation Wall',
      unit: 'common',
      kind: 'fireWall',
      axis: 'x',
      x1: 0.792, x2: 25.375, z1: 20.94, z2: 21.44,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 12.00, a2: 14.00, y1: Y0, y2: Y0 + 6.67 }, // 45-min FRR self-closing 2068 fire door
      ],
    },

    // --- Interior Partitions (cool light grey #d2d3d6, IMG_23) ---
    // Suite Bed 1 East wall (with 2×1668 closet + 21068 entry door)
    {
      id: 'wall_bsmt_bed1_east',
      name: 'Suite Bed 1 East Partition',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 10.83, x2: 11.21, z1: -2.33, z2: 9.00,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: -1.28, a2: 1.72, y1: Y0, y2: Y0 + 6.67 }, // 2×1668 Bed 1 closet
        { a1: 4.96, a2: 7.79, y1: Y0, y2: Y0 + 6.67 },  // 21068 Bed 1 entry door
      ],
    },
    // Suite Bed 1 Closet & Linen Closet enclosure (back wall + divider + hall door)
    {
      id: 'wall_bsmt_bed1_closet_back',
      name: 'Suite Closets Back Partition',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 13.46, x2: 13.83, z1: -2.33, z2: 5.00,
      y1: Y0, y2: Y_CLG,
    },
    {
      id: 'wall_bsmt_bed1_closet_div',
      name: 'Bed 1 / Linen Closet Divider',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 11.21, x2: 13.46, z1: 1.87, z2: 2.25,
      y1: Y0, y2: Y_CLG,
    },
    {
      id: 'wall_bsmt_linen_front',
      name: 'Suite Linen Closet Front Partition',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 11.21, x2: 13.83, z1: 4.63, z2: 5.00,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 11.46, a2: 13.46, y1: Y0, y2: Y0 + 6.67 }, // 2068 linen closet door
      ],
    },
    // Suite Bed 1 / Closet South-Mid partition (Z = 9.00..9.37)
    {
      id: 'wall_bsmt_bed1_north',
      name: 'Suite Bed 1 / Closet Divider Wall',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 0.792, x2: 8.25, z1: 9.00, z2: 9.37,
      y1: Y0, y2: Y_CLG,
    },
    // Suite Bed 2 Closet vs Stacked W/D Closet
    {
      id: 'wall_bsmt_wd_back',
      name: 'Stacked W/D Closet Rear Wall',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 7.87, x2: 11.21, z1: 8.13, z2: 8.50,
      y1: Y0, y2: Y_CLG,
    },
    {
      id: 'wall_bsmt_wd_side',
      name: 'Bed 2 Closet / W/D Divider',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 7.87, x2: 8.25, z1: 8.50, z2: 11.37,
      y1: Y0, y2: Y_CLG,
    },
    {
      id: 'wall_bsmt_wd_front',
      name: 'Stacked W/D Closet Front (Louvered Door)',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 10.83, x2: 11.21, z1: 8.50, z2: 11.37,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 8.79, a2: 11.13, y1: Y0, y2: Y0 + 6.67 }, // 2468 louvered W/D door
      ],
    },
    // Suite Bed 2 Closet front (2×2668 double doors facing Bed 2)
    {
      id: 'wall_bsmt_bed2_closet_front',
      name: 'Suite Bed 2 Closet Front Partition',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 0.792, x2: 11.21, z1: 11.37, z2: 11.75,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 2.58, a2: 7.58, y1: Y0, y2: Y0 + 6.67 }, // 2×2668 double closet doors
      ],
    },
    // Suite Bed 2 East wall (21068 entry door)
    {
      id: 'wall_bsmt_bed2_east',
      name: 'Suite Bed 2 East Partition',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 10.83, x2: 11.21, z1: 11.75, z2: 20.94,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 12.09, a2: 14.92, y1: Y0, y2: Y0 + 6.67 }, // 21068 Bed 2 entry door
      ],
    },
    // Suite Bathroom walls (separating from Suite Kitchen & Corridor)
    {
      id: 'wall_bsmt_suite_bath_west',
      name: 'Suite Bath / Kitchen Wall',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 14.96, x2: 25.375, z1: 15.37, z2: 15.75,
      y1: Y0, y2: Y_CLG,
    },
    {
      id: 'wall_bsmt_suite_bath_south',
      name: 'Suite Bath Entry Partition',
      unit: 'Suite',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 14.96, x2: 15.33, z1: 15.75, z2: 20.94,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 16.09, a2: 18.09, y1: Y0, y2: Y0 + 6.67 }, // 2068 Suite Bath door
      ],
    },

    // --- Main House Interior Partitions (Utility, Stair, Main Bath, Storage) ---
    {
      id: 'wall_bsmt_utility_east',
      name: 'Main Utility East Partition',
      unit: 'Main',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 10.83, x2: 11.21, z1: 21.44, z2: 25.37,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 21.80, a2: 24.30, y1: Y0, y2: Y0 + 6.67 }, // 2'-6" Utility door
      ],
    },
    // Divider wall between lower and upper flights of Basement -> Main stair
    {
      id: 'wall_bsmt_stair_center',
      name: 'Basement Stair Center Partition',
      unit: 'Main',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 4.67, x2: 11.21, z1: 24.44, z2: 25.37,
      y1: Y0, y2: Y_CLG,
    },
    // Stair / Main Bath shared wall (Z = 28.46..28.83)
    {
      id: 'wall_bsmt_stair_south',
      name: 'Stair / Main Bath Divider Wall',
      unit: 'Main',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 0.792, x2: 11.21, z1: 28.46, z2: 28.83,
      y1: Y0, y2: Y_CLG,
    },
    // Main Bath / Powder East partition (2068 door)
    {
      id: 'wall_bsmt_main_bath_east',
      name: 'Main Bath / Powder East Partition',
      unit: 'Main',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 7.87, x2: 8.25, z1: 28.83, z2: 35.75,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 29.17, a2: 31.17, y1: Y0, y2: Y0 + 6.67 }, // 2068 Main Bath door
      ],
    },
    // Under-stair Storage enclosure (adjacent to Main Bath, 2468 door)
    {
      id: 'wall_bsmt_storage_east',
      name: 'Under-Stair Storage Side Wall',
      unit: 'Main',
      kind: 'bsmtWall',
      axis: 'z',
      x1: 10.83, x2: 11.21, z1: 28.83, z2: 32.33,
      y1: Y0, y2: Y_CLG,
    },
    {
      id: 'wall_bsmt_storage_front',
      name: 'Under-Stair Storage Front (2468)',
      unit: 'Main',
      kind: 'bsmtWall',
      axis: 'x',
      x1: 8.25, x2: 11.21, z1: 32.33, z2: 32.71,
      y1: Y0, y2: Y_CLG,
      openings: [
        { a1: 8.50, a2: 10.83, y1: Y0, y2: Y0 + 6.67 }, // 2468 under-stair storage door
      ],
    },
  ],

  // =========================================================================
  // 3. ANIMATED DOORS (Exact buildSwingDoor schema; CONFLICT-02 3'-0" × 6'-8")
  // =========================================================================
  doors: [
    {
      id: 'door_bsmt_suite_entry',
      name: 'Legal Suite Exterior Entry Door (CONFLICT-02)',
      callout: '3068SG',
      unit: 'Suite',
      type: 'exteriorEntry',
      leafMat: 'lwhEntryDoor',
      hinge: [24.68, 0.50],
      sillY: Y0,
      width: 3.00,
      height: 6.67,
      thickness: 0.16,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2,
      swingNote: '3\'-0" × 6\'-8" full-lite door (clears 8\'-0" ceiling; Sheet A2 3080SG conflict resolved)',
    },
    {
      id: 'door_bsmt_fire',
      name: 'Suite / Main 45-min FRR Self-Closing Fire Door',
      callout: '2068 FRR',
      unit: 'common',
      type: 'fireDoor',
      hinge: [12.00, 21.19],
      sillY: Y0,
      width: 2.00,
      height: 6.67,
      closedAngle: 0,
      swingDelta: -Math.PI / 2,
      swingNote: '45-min fire-rated self-closing door between Suite & Main Rec hall',
    },
    {
      id: 'door_bsmt_bed1',
      name: 'Suite Bedroom 1 Door',
      callout: '21068',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [11.02, 7.79],
      sillY: Y0,
      width: 2.833,
      height: 6.67,
      closedAngle: Math.PI / 2,
      swingDelta: Math.PI / 2,
      swingNote: '2\'-10" × 6\'-8" white 2-panel shaker swing into Bed 1',
    },
    {
      id: 'door_bsmt_bed1_closet_a',
      name: 'Suite Bed 1 Closet Door (Rear Leaf)',
      callout: '1668',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [11.02, -1.28],
      sillY: Y0,
      width: 1.50,
      height: 6.67,
      closedAngle: -Math.PI / 2,
      swingDelta: -Math.PI / 2,
      swingNote: 'Double closet pair (2×1668)',
    },
    {
      id: 'door_bsmt_bed1_closet_b',
      name: 'Suite Bed 1 Closet Door (Front Leaf)',
      callout: '1668',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [11.02, 1.72],
      sillY: Y0,
      width: 1.50,
      height: 6.67,
      closedAngle: Math.PI / 2,
      swingDelta: Math.PI / 2,
      swingNote: 'Double closet pair (2×1668)',
    },
    {
      id: 'door_bsmt_linen_closet',
      name: 'Suite Hall Linen Closet Door',
      callout: '2068',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [11.46, 4.82],
      sillY: Y0,
      width: 2.00,
      height: 6.67,
      closedAngle: 0,
      swingDelta: -Math.PI / 2,
      swingNote: '2\'-0" × 6\'-8" white shaker closet door',
    },
    {
      id: 'door_bsmt_wd',
      name: 'Suite Stacked W/D Closet Louvered Door',
      callout: '2468 LVR',
      unit: 'Suite',
      type: 'louvered',
      hinge: [11.02, 8.79],
      sillY: Y0,
      width: 2.34,
      height: 6.67,
      closedAngle: -Math.PI / 2,
      swingDelta: Math.PI / 2,
      swingNote: 'Vented louvered door for stacked washer/dryer closet',
    },
    {
      id: 'door_bsmt_bed2_closet_a',
      name: 'Suite Bed 2 Closet Door (Left Leaf)',
      callout: '2668',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [2.58, 11.56],
      sillY: Y0,
      width: 2.50,
      height: 6.67,
      closedAngle: 0,
      swingDelta: -Math.PI / 2,
      swingNote: 'Double closet pair (2×2668) opening into Bed 2',
    },
    {
      id: 'door_bsmt_bed2_closet_b',
      name: 'Suite Bed 2 Closet Door (Right Leaf)',
      callout: '2668',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [7.58, 11.56],
      sillY: Y0,
      width: 2.50,
      height: 6.67,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2,
      swingNote: 'Double closet pair (2×2668) opening into Bed 2',
    },
    {
      id: 'door_bsmt_bed2',
      name: 'Suite Bedroom 2 Door',
      callout: '21068',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [11.02, 12.09],
      sillY: Y0,
      width: 2.833,
      height: 6.67,
      closedAngle: -Math.PI / 2,
      swingDelta: -Math.PI / 2,
      swingNote: '2\'-10" × 6\'-8" white 2-panel shaker swing into Bed 2',
    },
    {
      id: 'door_bsmt_suite_bath',
      name: 'Suite Bathroom Door',
      callout: '2068',
      unit: 'Suite',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [15.14, 16.09],
      sillY: Y0,
      width: 2.00,
      height: 6.67,
      closedAngle: -Math.PI / 2,
      swingDelta: Math.PI / 2,
      swingNote: '2\'-0" × 6\'-8" white shaker swing into Suite Bath',
    },
    {
      id: 'door_bsmt_utility',
      name: 'Main Utility Room Door',
      callout: '2668',
      unit: 'Main',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [11.02, 24.30],
      sillY: Y0,
      width: 2.50,
      height: 6.67,
      closedAngle: Math.PI / 2,
      swingDelta: -Math.PI / 2,
      swingNote: '2\'-6" × 6\'-8" utility room door swinging out into Rec hall',
    },
    {
      id: 'door_bsmt_main_bath',
      name: 'Main Bath / Powder Room Door',
      callout: '2068',
      unit: 'Main',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [8.06, 29.17],
      sillY: Y0,
      width: 2.00,
      height: 6.67,
      closedAngle: -Math.PI / 2,
      swingDelta: -Math.PI / 2,
      swingNote: '2\'-0" × 6\'-8" white shaker swing into Main Bath',
    },
    {
      id: 'door_bsmt_storage',
      name: 'Under-Stair Storage Door',
      callout: '2468',
      unit: 'Main',
      type: 'swing',
      leafMat: 'doorInterior',
      hinge: [10.83, 32.52],
      sillY: Y0,
      width: 2.33,
      height: 6.67,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2,
      swingNote: '2\'-4" × 6\'-8" under-stair storage door facing Rec Room',
    },
  ],

  // =========================================================================
  // 4. WINDOWS (Dual-Tone Gridded Vinyl; Tempered Frosted on Bath Clerestories)
  // =========================================================================
  windows: [
    // South Wall (wallSide: 'left', outSign = -1)
    {
      id: 'win_bsmt_bed1_s',
      name: 'Suite Bed 1 South Clerestory',
      model: '4016',
      unit: 'Suite',
      axis: 'z',
      x: 0.458, z1: 0.893, z2: 4.893,
      sillY: 1.15, height: 2.00,
      wallSide: 'left', panes: 2, grids: true,
      note: '4\'-0" × 2\'-0" high clerestory (Y=1.15..3.15, 6\'-0"..8\'-0" AFF, HZ5 safety glass)',
    },
    {
      id: 'win_bsmt_bed2_s',
      name: 'Suite Bed 2 South Clerestory',
      model: '4016',
      unit: 'Suite',
      axis: 'z',
      x: 0.458, z1: 14.627, z2: 18.627,
      sillY: 1.65, height: 1.50,
      wallSide: 'left', panes: 2, grids: true,
      note: '4\'-0" × 1\'-6" high clerestory (Y=1.65..3.15, 6\'-6"..8\'-0" AFF, HZ5 safety glass)',
    },
    {
      id: 'win_bsmt_main_bath_s',
      name: 'Main Bath Frosted Clerestory',
      model: '2010SG',
      unit: 'Main',
      axis: 'z',
      x: 0.458, z1: 32.247, z2: 34.247,
      sillY: 1.65, height: 1.50,
      wallSide: 'left', panes: 1, grids: true, tempered: true,
      note: '2\'-0" × 1\'-6" tempered frosted privacy window (Y=1.65..3.15)',
    },

    // North Wall (wallSide: 'right', outSign = +1)
    {
      id: 'win_bsmt_suite_n',
      name: 'Suite Living North Clerestory',
      model: '4016',
      unit: 'Suite',
      axis: 'z',
      x: 25.708, z1: 3.793, z2: 7.793,
      sillY: 1.65, height: 1.50,
      wallSide: 'right', panes: 2, grids: true,
      note: '4\'-0" × 1\'-6" high clerestory (Y=1.65..3.15, 6\'-6"..8\'-0" AFF)',
    },
    {
      id: 'win_bsmt_suite_bath_n',
      name: 'Suite Bath Frosted Clerestory',
      model: '2016SG',
      unit: 'Suite',
      axis: 'z',
      x: 25.708, z1: 17.373, z2: 19.373,
      sillY: 1.65, height: 1.50,
      wallSide: 'right', panes: 1, grids: true, tempered: true,
      note: '2\'-0" × 1\'-6" tempered frosted privacy window (Y=1.65..3.15)',
    },
    {
      id: 'win_bsmt_rec_n',
      name: 'Main Rec North Clerestory',
      model: '4016',
      unit: 'Main',
      axis: 'z',
      x: 25.708, z1: 28.247, z2: 32.247,
      sillY: 1.65, height: 1.50,
      wallSide: 'right', panes: 2, grids: true,
      note: '4\'-0" × 1\'-6" high clerestory (Y=1.65..3.15, IMG_23)',
    },

    // West / NW Sunken Patio Wall (wallSide: 'rear', outSign = -1)
    {
      id: 'win_bsmt_suite_w',
      name: 'Suite Living/Kitchen Rear Window',
      model: '6650SG',
      unit: 'Suite',
      axis: 'x',
      z: 0.50, x1: 15.18, x2: 21.68,
      sillY: -2.123, height: 5.273,
      wallSide: 'rear', panes: 2, grids: true, gridCols: 2, gridRows: 3,
      note: '6\'-6" × 5\'-3" patio picture/slider window (Y=-2.123..3.15, head 8\'-0" AFF, IMG_06)',
    },

    // East Front Window Well (wallSide: 'front', outSign = +1, IMG_03 & IMG_23)
    {
      id: 'win_bsmt_rec_e1',
      name: 'Main Rec Front Well Window (South)',
      model: '2640',
      unit: 'Main',
      axis: 'x',
      z: 36.085, x1: 13.853, x2: 16.353,
      sillY: -0.85, height: 4.00,
      wallSide: 'front', panes: 1, grids: true, gridCols: 2, gridRows: 2,
      note: '2\'-6" × 4\'-0" egress window inside 3\'-0" front well (Y=-0.85..3.15, 4\'-0"..8\'-0" AFF)',
    },
    {
      id: 'win_bsmt_rec_e2',
      name: 'Main Rec Front Well Window (Center)',
      model: '2640',
      unit: 'Main',
      axis: 'x',
      z: 36.085, x1: 16.687, x2: 19.187,
      sillY: -0.85, height: 4.00,
      wallSide: 'front', panes: 1, grids: true, gridCols: 2, gridRows: 2,
      note: '2\'-6" × 4\'-0" egress window inside 3\'-0" front well (Y=-0.85..3.15, 4\'-0"..8\'-0" AFF)',
    },
    {
      id: 'win_bsmt_rec_e3',
      name: 'Main Rec Front Well Window (North)',
      model: '2640',
      unit: 'Main',
      axis: 'x',
      z: 36.085, x1: 19.52, x2: 22.02,
      sillY: -0.85, height: 4.00,
      wallSide: 'front', panes: 1, grids: true, gridCols: 2, gridRows: 2,
      note: '2\'-6" × 4\'-0" egress window inside 3\'-0" front well (Y=-0.85..3.15, 4\'-0"..8\'-0" AFF)',
    },
  ],

  // =========================================================================
  // 5. STAIRS (Closed-Riser Pale Oak Main Stair + Concrete Sunken Entry Stair)
  // =========================================================================
  stairs: [
    // Basement -> Main (Switchback: 7R lower flight + mid-landing + 8R upper = 15R @ 7.33")
    {
      id: 'stair_bsmt_lower',
      name: 'Main Stair Lower Flight (Basement → Mid-Landing)',
      unit: 'Main',
      axis: 'x',
      xStart: 9.67, direction: -1,
      z1: 25.37, z2: 28.46,
      risers: 7, treadRun: 0.833,
      yStart: Y0, yEnd: Y_MID,
      treadMat: 'stairOak', riserMat: 'stairRiser',
      railSide: 'left', fullRail: true,
    },
    {
      id: 'stair_bsmt_upper',
      name: 'Main Stair Upper Flight (Mid-Landing → Main Floor)',
      unit: 'Main',
      axis: 'x',
      xStart: 4.67, direction: 1,
      z1: 21.35, z2: 24.44,
      risers: 8, treadRun: 0.833,
      yStart: Y_MID, yEnd: Y_TOP,
      treadMat: 'stairOak', riserMat: 'stairRiser',
      railSide: 'right', fullRail: true,
    },
    // NW Sunken Entry Exterior Concrete Stairs (7R rising to courtyard grade -0.50)
    {
      id: 'stair_nw_sunken',
      name: 'NW Sunken Entry Exterior Concrete Stairs',
      unit: 'Suite',
      axis: 'x',
      xStart: 17.29, direction: 1,
      z1: -9.33, z2: -6.31,
      risers: 7, treadRun: 0.833,
      yStart: Y0, yEnd: Y_CY,
      treadMat: 'concrete', riserMat: 'concrete',
      railSide: 'right', fullRail: true,
    },
  ],

  // =========================================================================
  // 6. RAILINGS (Matte Black Aluminum Pickets @ Courtyard Grade, IMG_06)
  // =========================================================================
  railings: [
    {
      id: 'rail_sunken_west_south',
      kind: 'pickets',
      isDeck: true,
      y: Y_CY + 0.20,
      height: 3.5,
      pts: [
        [13.83, -3.00],
        [13.83, -9.67],
        [25.71, -9.67],
      ],
    },
    {
      id: 'rail_sunken_north',
      kind: 'pickets',
      isDeck: true,
      y: Y_CY + 0.20,
      height: 3.5,
      pts: [
        [25.71, -6.31],
        [25.71, 0.00],
      ],
    },
  ],

  // =========================================================================
  // 7. BUILT-INS (Suite White Shaker L-Kitchen, Baths, Utility Mechanical)
  // =========================================================================
  builtIns: [
    // --- Legal Suite Single-Tone White Shaker L-Shaped Kitchen (IMG_20) ---
    {
      kind: 'cabinetCounter', label: 'Suite Kitchen North Base Counter (Rear of Range)',
      unit: 'Suite', baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 23.00, x2: 25.35, z1: 9.00, z2: 10.60, y1: Y0, height: 3.00,
    },
    {
      kind: 'appliance', label: 'Suite Stainless Electric Range (IMG_20)',
      unit: 'Suite',
      x1: 23.00, x2: 25.35, z1: 10.60, z2: 13.10, y1: Y0, height: 3.00,
    },
    {
      kind: 'cabinetCounter', label: 'Suite Kitchen NE Corner Base Counter',
      unit: 'Suite', baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 23.00, x2: 25.35, z1: 13.10, z2: 15.35, y1: Y0, height: 3.00,
    },
    {
      kind: 'appliance', label: 'Suite Stainless Dishwasher',
      unit: 'Suite',
      x1: 20.80, x2: 22.85, z1: 13.10, z2: 15.35, y1: Y0, height: 2.88,
    },
    {
      kind: 'boxTrim', label: 'Suite Kitchen Quartz Countertop over DW',
      unit: 'Suite', material: 'quartzWaterfall',
      x1: 20.76, x2: 23.04, z1: 13.06, z2: 15.35, y1: Y0 + 2.88, y2: Y0 + 3.00,
    },
    {
      kind: 'cabinetCounter', label: 'Suite Kitchen Sink Base Counter',
      unit: 'Suite', baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 17.80, x2: 20.80, z1: 13.10, z2: 15.35, y1: Y0, height: 3.00,
      sink: { x1: 18.60, x2: 20.20, z1: 13.55, z2: 14.85 },
    },
    {
      kind: 'appliance', label: 'Suite Stainless LG Refrigerator',
      unit: 'Suite',
      x1: 15.10, x2: 17.75, z1: 12.90, z2: 15.35, y1: Y0, height: 5.85,
    },
    {
      kind: 'boxTrim', label: 'Suite Kitchen Fridge Upper Cabinet',
      unit: 'Suite', material: 'bsmtKitchen',
      x1: 15.10, x2: 17.75, z1: 13.10, z2: 15.35, y1: Y0 + 5.88, y2: Y0 + 7.20,
    },
    {
      kind: 'boxTrim', label: 'Suite Kitchen North Upper Cabinets',
      unit: 'Suite', material: 'bsmtKitchen',
      x1: 24.30, x2: 25.35, z1: 9.00, z2: 15.35, y1: Y0 + 4.50, y2: Y0 + 7.20,
    },
    {
      kind: 'appliance', label: 'Suite OTR Stainless Microwave',
      unit: 'Suite',
      x1: 24.05, x2: 25.35, z1: 10.60, z2: 13.10, y1: Y0 + 4.45, height: 1.40,
    },
    {
      kind: 'boxTrim', label: 'Suite Kitchen East Upper Cabinets',
      unit: 'Suite', material: 'bsmtKitchen',
      x1: 17.80, x2: 24.30, z1: 14.30, z2: 15.35, y1: Y0 + 4.50, y2: Y0 + 7.20,
    },
    {
      kind: 'boxTrim', label: 'Suite Kitchen White Subway Backsplash (N)',
      unit: 'Suite', material: 'subwayWhite', noEdge: true, shadow: false,
      x1: 25.27, x2: 25.37, z1: 9.00, z2: 15.35, y1: Y0 + 3.00, y2: Y0 + 4.50,
    },
    {
      kind: 'boxTrim', label: 'Suite Kitchen White Subway Backsplash (E)',
      unit: 'Suite', material: 'subwayWhite', noEdge: true, shadow: false,
      x1: 17.80, x2: 25.35, z1: 15.27, z2: 15.37, y1: Y0 + 3.00, y2: Y0 + 4.50,
    },

    // --- Suite Bathroom Fixtures (IMG_16) ---
    {
      kind: 'bathtub', label: 'Suite Bath Alcove Tub',
      unit: 'Suite',
      x1: 22.80, x2: 25.35, z1: 15.78, z2: 20.90, y1: Y0, height: 1.75,
    },
    {
      kind: 'toilet', label: 'Suite Bath Toilet',
      unit: 'Suite',
      x: 21.00, z: 19.75, y1: Y0, rotY: Math.PI / 2,
    },
    {
      kind: 'vanity', label: 'Suite Bath White Shaker Vanity',
      unit: 'Suite', baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 16.50, x2: 19.70, z1: 19.15, z2: 20.90, y1: Y0, height: 2.85,
    },

    // --- Main House Basement Bath / Powder Fixtures ---
    {
      kind: 'shower', label: 'Main Bath Corner Glass Shower',
      unit: 'Main', panMat: 'ceramicWhite',
      x1: 0.82, x2: 4.10, z1: 32.55, z2: 35.72, y1: Y0, glassZ: 32.55,
    },
    {
      kind: 'toilet', label: 'Main Bath Toilet',
      unit: 'Main',
      x: 5.80, z: 34.55, y1: Y0, rotY: Math.PI / 2,
    },
    {
      kind: 'vanity', label: 'Main Bath Vanity',
      unit: 'Main', baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 0.82, x2: 2.55, z1: 29.30, z2: 32.00, y1: Y0, height: 2.85,
    },

    // --- Main Utility Room Mechanical Equipment ---
    {
      kind: 'mechanical', label: 'High-Efficiency Hydronic Boiler',
      unit: 'Main',
      x1: 1.05, x2: 3.45, z1: 21.65, z2: 23.45, y1: Y0, height: 3.70,
    },
    {
      kind: 'mechanical', label: 'HRV Unit & Sub-Electrical Panel',
      unit: 'Main',
      x1: 1.05, x2: 2.85, z1: 25.40, z2: 27.60, y1: Y0, height: 3.40,
    },
    {
      kind: 'cylinder', label: 'Hot Water Storage Tank (HWT)',
      unit: 'Main',
      x: 9.20, z: 22.80, y1: Y0, radius: 0.85, height: 5.00,
    },

    // --- EXTERIOR WINDOW CASINGS (6" proud charcoal trim, clamped <= 3.15 to align cleanly with f1_baseband) ---
    ...extCasingZ('cas_bsmt_bed1_s', '4016 Bed 1 South Clerestory Casing', 'Suite', 0.893, 4.893, 1.15, 3.15, 0.125, -1, 0.24, 0.09, 3.15),
    ...extCasingZ('cas_bsmt_bed2_s', '4016 Bed 2 South Clerestory Casing', 'Suite', 14.627, 18.627, 1.65, 3.15, 0.125, -1, 0.24, 0.09, 3.15),
    ...extCasingZ('cas_bsmt_main_bath_s', '2010SG Main Bath South Clerestory Casing', 'Main', 32.247, 34.247, 1.65, 3.15, 0.125, -1, 0.24, 0.09, 3.15),
    ...extCasingZ('cas_bsmt_suite_n', '4016 Suite Living North Clerestory Casing', 'Suite', 3.793, 7.793, 1.65, 3.15, 26.042, +1, 0.24, 0.09, 3.15),
    ...extCasingZ('cas_bsmt_suite_bath_n', '2016SG Suite Bath North Clerestory Casing', 'Suite', 17.373, 19.373, 1.65, 3.15, 26.042, +1, 0.24, 0.09, 3.15),
    ...extCasingZ('cas_bsmt_rec_n', '4016 Main Rec North Clerestory Casing', 'Main', 28.247, 32.247, 1.65, 3.15, 26.042, +1, 0.24, 0.09, 3.15),
    ...extCasingX('cas_bsmt_suite_w', '6650SG Suite Rear Window Casing', 'Suite', 15.18, 21.68, -2.123, 3.15, 0.15, -1, 0.24, 0.09, 3.15),
    ...extCasingX('cas_bsmt_rec_e1', '2640 Front Well Window South Casing', 'Main', 13.853, 16.353, -0.85, 3.15, 36.42, +1, 0.24, 0.09, 3.15),
    ...extCasingX('cas_bsmt_rec_e2', '2640 Front Well Window Center Casing', 'Main', 16.687, 19.187, -0.85, 3.15, 36.42, +1, 0.24, 0.09, 3.15),
    ...extCasingX('cas_bsmt_rec_e3', '2640 Front Well Window North Casing', 'Main', 19.52, 22.02, -0.85, 3.15, 36.42, +1, 0.24, 0.09, 3.15),
  ],

  // =========================================================================
  // 8. ROOM LABELS (7 Basement & Legal Suite Rooms)
  // =========================================================================
  rooms: [
    { name: 'Suite Bedroom 1', planDim: "9'-6\" × 10'-9\"", unit: 'Suite', center: [5.8, 3.3], y: Y0 },
    { name: 'Suite Bedroom 2', planDim: "9'-6\" × 9'-3\"", unit: 'Suite', center: [5.8, 16.3], y: Y0 },
    { name: 'Suite Living / Kitchen', planDim: "13'-8\" × 14'-6\"", unit: 'Suite', center: [19.4, 7.2], y: Y0 },
    { name: 'Suite Bathroom', planDim: "9'-6\" × 5'-3\"", unit: 'Suite', center: [20.2, 18.3], y: Y0 },
    { name: 'Main Utility', planDim: "9'-6\" × 9'-3\"", unit: 'Main', center: [5.8, 25.0], y: Y0 },
    { name: 'Main Rec Room', planDim: "13'-8\" × 13'-7\"", unit: 'Main', center: [18.2, 28.5], y: Y0 },
    { name: 'Main Bath / Powder', planDim: "6'-6\" × 6'-4\"", unit: 'Main', center: [4.3, 32.3], y: Y0 },
  ],
};
