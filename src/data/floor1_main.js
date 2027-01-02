/**
 * FLOOR 1: MAIN FLOOR — 4365 Prince Albert St, Vancouver, BC V5V 4J8
 * Authoritative Drawings: 008 WD (2019-07-31) Sheet A2 (1/4"=1'-0", AutoCAD p02 vectors)
 * Style Authority: 87 Site Photos (IMG_02, IMG_03, IMG_06, IMG_09, IMG_28, IMG_42, IMG_43, IMG_55, IMG_59, IMG_63, IMG_64)
 *
 * World Frame (1.0 unit = 1'-0", right-handed Y-up):
 *   +X = True North (0.00 = South outer cladding, 26.17 = North outer cladding)
 *   +Z = True East/Front (0.00 = NW rear cladding, 2.00 = SW rear cladding, 34.42 = SE front cladding,
 *        36.50 = NE front bump cladding, 37.42 = SE front porch edge, -4.50 = SW rear deck edge)
 *   Y: L = PROJECT.levels (basementCeiling = 3.14, mainFloor = 4.31, mainCeiling = 13.31, upperFloor = 14.47)
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.mainFloor;       // +4.31' (EL. 207.71')
const Y1 = L.mainCeiling;     // +13.31' (EL. 216.71', 9'-0" clear)
const Y_TOP = L.upperFloor;   // +14.47' (EL. 217.87', 1'-2" assembly)
const Y_BSMT_CLG = L.basementCeiling; // +3.14' (EL. 206.54')
const SLAB_T = Y0 - Y_BSMT_CLG;       // 1.17' (1'-2" structural assembly)
const PORCH_Y = Y0 - 0.15;    // +4.16' (SE smooth cast concrete porch)
const DECK_Y = Y0 - 0.17;     // +4.14' (SW composite rear deck & NW landing)
const MID_LANDING_Y = (Y0 + Y_TOP) * 0.5; // +9.39' (8R switchback mid-landing)

// Helper for crisp 6" exterior charcoal window/door trim casings proud of shake cladding
function extCasingX(id, label, x1, x2, y1, y2, zFace, outSign, cw = 0.24, proud = 0.09) {
  const zA = outSign > 0 ? zFace - 0.02 : zFace - proud;
  const zB = outSign > 0 ? zFace + proud : zFace + 0.02;
  return [
    { id: `${id}_l`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: x1 - cw, x2: x1, y1: y1 - cw, y2: y2 + cw, z1: zA, z2: zB },
    { id: `${id}_r`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: x2, x2: x2 + cw, y1: y1 - cw, y2: y2 + cw, z1: zA, z2: zB },
    { id: `${id}_t`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: x1, x2: x2, y1: y2, y2: y2 + cw, z1: zA, z2: zB },
    { id: `${id}_b`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: x1, x2: x2, y1: y1 - cw, y2: y1, z1: zA, z2: zB },
  ];
}

function extCasingZ(id, label, z1, z2, y1, y2, xFace, outSign, cw = 0.24, proud = 0.09) {
  const xA = outSign > 0 ? xFace - 0.02 : xFace - proud;
  const xB = outSign > 0 ? xFace + proud : xFace + 0.02;
  return [
    { id: `${id}_l`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y2 + cw, z1: z1 - cw, z2: z1 },
    { id: `${id}_r`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y2 + cw, z1: z2, z2: z2 + cw },
    { id: `${id}_t`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: xA, x2: xB, y1: y2, y2: y2 + cw, z1: z1, z2: z2 },
    { id: `${id}_b`, kind: 'boxTrim', label, unit: 'Main', material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y1, z1: z1, z2: z2 },
  ];
}

export const FLOOR1_MAIN = {
  id: 'main',
  name: 'Main Floor (Sheet A2)',
  shortName: 'Main Floor',
  building: 'main',
  baseElev: Y0,
  ceilingElev: Y1,
  topElev: Y_TOP,

  // 1. FLOOR SLABS (Bleached wide-plank white oak + Powder tile + SE concrete porch + SW composite deck + NW landing)
  slabs: [
    // Interior Main Floor — split cleanly around Basement stair cutout (x=0.83..10.51, z=21.35..24.44)
    { id: 'f1_slab_nw_bump', label: 'Kitchen NW Bump Slab (2\'-0")', unit: 'Main', material: 'woodFloor',
      x1: 13.51, x2: 25.34, z1: 0.83, z2: 2.83, yTop: Y0, thickness: SLAB_T },
    { id: 'f1_slab_rear_mid', label: 'Family, Kitchen & Dining White-Oak Floor', unit: 'Main', material: 'woodFloor',
      x1: 0.83, x2: 25.34, z1: 2.83, z2: 21.35, yTop: Y0, thickness: SLAB_T },
    { id: 'f1_slab_north_hall', label: 'Living & Stair Hall White-Oak Floor', unit: 'Main', material: 'woodFloor',
      x1: 10.51, x2: 25.34, z1: 21.35, z2: 33.58, yTop: Y0, thickness: SLAB_T },
    { id: 'f1_slab_foyer_stair', label: 'Foyer & Stair Landing Floor', unit: 'Main', material: 'woodFloor',
      x1: 0.83, x2: 10.51, z1: 24.44, z2: 33.58, yTop: Y0, thickness: SLAB_T },
    { id: 'f1_slab_ne_bump', label: 'Living & Closet NE Bump Slab (2\'-1")', unit: 'Main', material: 'woodFloor',
      x1: 8.67, x2: 25.34, z1: 33.58, z2: 35.67, yTop: Y0, thickness: SLAB_T },

    // Powder Room Warm Greige Tile Inlay (IMG_42)
    { id: 'f1_slab_powder_tile', label: 'Powder Room Tile Floor (Warm Greige)', unit: 'Main', material: 'tileWarm',
      x1: 0.83, x2: 6.00, z1: 15.61, z2: 20.98, yTop: Y0 + 0.02, thickness: 0.06 },

    // Switchback Stair Mid-Landing (Main -> Upper, 8R halfway between Y0 and upperFloor)
    { id: 'f1_slab_stair_landing', label: 'Main→Upper Stair Mid-Landing (Oak)', unit: 'Main', material: 'stairOak',
      x1: 0.83, x2: 5.26, z1: 21.35, z2: 28.44, yTop: MID_LANDING_Y, thickness: 0.55 },

    // Front Covered Porch (SE 9'-9" × 3'-0", smooth cast concrete slab extending into front grade)
    { id: 'f1_porch_front', label: 'SE Front Covered Porch (Cast Concrete, 9\'-9" × 3\'-0")', unit: 'Main', material: 'concretePier',
      x1: -0.20, x2: 9.55, z1: 34.42, z2: 37.42, yTop: PORCH_Y, thickness: 3.15 },

    // Rear Covered Porch (SW 14'-4" × 6'-6", weathered grey-brown composite decking)
    { id: 'f1_porch_rear', label: 'SW Rear Covered Porch (Composite Deck, 14\'-4" × 6\'-6")', unit: 'Main', material: 'deckComposite', isDeck: true,
      x1: 0.00, x2: 14.33, z1: -4.50, z2: 2.00, yTop: DECK_Y, thickness: 0.85 },

    // NW Rear Concrete Landing (z: -3.00..0.00, x: 13.5..26.0, connecting over sunken basement entry IMG_06)
    { id: 'f1_landing_nw', label: 'NW Rear Concrete Landing (3\'-0" Overhang / Steps Down)', unit: 'Main', material: 'concrete',
      x1: 13.50, x2: 26.00, z1: -3.00, z2: 0.00, yTop: DECK_Y, thickness: 0.72 },
  ],

  // 2. WALLS WITH TRUE PUNCHED OPENINGS (100% staggered HardieShingle exterior shake #abaab0!)
  walls: [
    // --- EXTERIOR REAR (WEST) ---
    {
      id: 'f1_ext_nw', name: 'Main NW Rear Wall (Kitchen Bump)', kind: 'exteriorHardie', unit: 'Main',
      axis: 'x', z1: 0.00, z2: 0.83, x1: 13.51, x2: 26.17, y1: Y_BSMT_CLG, y2: Y1,
      openings: [
        // 8046 Kitchen Sink Window (8'-0" × 4'-6", sill 3'-0", head 7'-6")
        { id: 'op_f1_8046', a1: 15.34, a2: 23.34, y1: Y0 + 3.00, y2: Y0 + 7.50 },
      ],
    },
    {
      id: 'f1_ext_nw_cheek', name: 'Main NW Bump South Cheek Wall', kind: 'exteriorHardie', unit: 'Main',
      axis: 'z', x1: 13.51, x2: 14.34, z1: 0.00, z2: 2.83, y1: Y_BSMT_CLG, y2: Y_TOP,
      openings: [
        // 1046 NW Bump Window facing SW covered porch (1'-0" × 4'-6", sill 3'-0", head 7'-6")
        { id: 'op_f1_1046', a1: 0.93, a2: 1.93, y1: Y0 + 3.00, y2: Y0 + 7.50 },
      ],
    },
    {
      id: 'f1_ext_sw', name: 'Main SW Rear Wall (Family Room)', kind: 'exteriorHardie', unit: 'Main',
      axis: 'x', z1: 2.00, z2: 2.83, x1: 0.00, x2: 13.51, y1: Y_BSMT_CLG, y2: Y1,
      openings: [
        // 4×2976SG 4-panel bi-fold / eclipse patio door (11'-0" × 7'-6", sill 0'-0", head 7'-6")
        { id: 'op_f1_patio', a1: 1.50, a2: 12.50, y1: Y0, y2: Y0 + 7.50 },
      ],
    },

    // --- EXTERIOR SOUTH (HZ5 FIRE-RATED, x = 0.00..0.83) ---
    {
      id: 'f1_ext_south', name: 'Main South Exterior Wall (HZ5 Shake)', kind: 'exteriorHardie', unit: 'Main',
      axis: 'z', x1: 0.00, x2: 0.83, z1: 2.00, z2: 34.42, y1: Y_BSMT_CLG, y2: Y_TOP,
      openings: [
        // Fireplace cantilever bump recess
        { id: 'op_f1_fp', a1: 6.24, a2: 11.82, y1: Y0, y2: Y1 },
        // 1610SG Powder Room frosted tempered window (extended to sill 0'-6", head 7'-6")
        { id: 'op_f1_1610sg', a1: 18.89, a2: 20.39, y1: Y0 + 0.50, y2: Y0 + 7.50 },
        // 4050SG Mid-landing Stairwell window lower half (straddles Main & Upper floors, Y=11.32..16.32)
        { id: 'op_f1_stair_s', a1: 23.00, a2: 27.00, y1: 11.32, y2: Y_TOP },
      ],
    },
    // Fireplace outer South cantilever bump (1'-9" projection: x = -1.75..0.00)
    {
      id: 'f1_fp_bump_outer', name: 'Fireplace Outer South Cantilever Back', kind: 'exteriorHardie', unit: 'Main',
      axis: 'z', x1: -1.75, x2: -1.25, z1: 6.24, z2: 11.82, y1: Y_BSMT_CLG, y2: Y_TOP, openings: [],
    },
    {
      id: 'f1_fp_bump_w', name: 'Fireplace Outer Bump West Cheek', kind: 'exteriorHardie', unit: 'Main',
      axis: 'x', x1: -1.75, x2: 0.13, z1: 6.24, z2: 6.74, y1: Y_BSMT_CLG, y2: Y_TOP, openings: [],
    },
    {
      id: 'f1_fp_bump_e', name: 'Fireplace Outer Bump East Cheek', kind: 'exteriorHardie', unit: 'Main',
      axis: 'x', x1: -1.75, x2: 0.13, z1: 11.32, z2: 11.82, y1: Y_BSMT_CLG, y2: Y_TOP, openings: [],
    },

    // --- EXTERIOR FRONT (EAST — PRINCE ALBERT ST) ---
    {
      id: 'f1_ext_se', name: 'Main SE Front Wall (Foyer Entry)', kind: 'exteriorHardie', unit: 'Main',
      axis: 'x', z1: 33.58, z2: 34.42, x1: 0.00, x2: 8.67, y1: Y_BSMT_CLG, y2: Y1,
      openings: [
        // 42" Solid Espresso Wood Front Entry Door (3'-6" × 8'-0", centered on 4.88')
        { id: 'op_f1_entry', a1: 3.13, a2: 6.63, y1: Y0, y2: Y0 + 8.00 },
      ],
    },
    {
      id: 'f1_ext_ne_cheek', name: 'Main NE Front Bump South Cheek', kind: 'exteriorHardie', unit: 'Main',
      axis: 'z', x1: 7.88, x2: 8.67, z1: 34.42, z2: 36.50, y1: Y_BSMT_CLG, y2: Y_TOP, openings: [],
    },
    {
      id: 'f1_ext_ne', name: 'Main NE Front Wall (Living Room)', kind: 'exteriorHardie', unit: 'Main',
      axis: 'x', z1: 35.67, z2: 36.50, x1: 7.88, x2: 26.17, y1: Y_BSMT_CLG, y2: Y1,
      openings: [
        // 2× 5470 Front Living Windows (5'-4" × 7'-0", Y=5.57..12.57, 1'-3"..8'-3" AFF, 8" mullion)
        { id: 'op_f1_5470_s', a1: 12.273, a2: 17.607, y1: 5.57, y2: 12.57 },
        { id: 'op_f1_5470_n', a1: 18.273, a2: 23.607, y1: 5.57, y2: 12.57 },
      ],
    },

    // --- EXTERIOR NORTH (HZ5 FIRE-RATED, x = 25.34..26.17) ---
    {
      id: 'f1_ext_north', name: 'Main North Exterior Wall (HZ5 Shake)', kind: 'exteriorHardie', unit: 'Main',
      axis: 'z', x1: 25.34, x2: 26.17, z1: 0.00, z2: 36.50, y1: Y_BSMT_CLG, y2: Y_TOP,
      openings: [
        // 5020 TO CLNG Dining Clerestory (5'-0" × 2'-0", Y=11.52..13.52)
        { id: 'op_f1_5020', a1: 19.22, a2: 24.22, y1: 11.52, y2: 13.52 },
        // 2× 2040 Living Side Windows (2'-0" × 4'-0", sill 3'-6", head 7'-6")
        { id: 'op_f1_2040_w', a1: 26.17, a2: 28.17, y1: Y0 + 3.50, y2: Y0 + 7.50 },
        { id: 'op_f1_2040_e', a1: 33.17, a2: 35.17, y1: Y0 + 3.50, y2: Y0 + 7.50 },
      ],
    },

    // --- INTERIOR PARTITIONS (Soft light greige #d9dbde) ---
    // Powder Room (5'-2" × 5'-5")
    {
      id: 'f1_int_pwd_w', name: 'Powder Room West Wall', kind: 'interior', unit: 'Main',
      axis: 'x', z1: 15.23, z2: 15.61, x1: 0.83, x2: 6.38, y1: Y0, y2: Y1, openings: [],
    },
    {
      id: 'f1_int_pwd_e', name: 'Powder Room East Wall (Stairwell)', kind: 'interior', unit: 'Main',
      axis: 'x', z1: 20.98, z2: 21.35, x1: 0.83, x2: 6.38, y1: Y0, y2: Y1, openings: [],
    },
    {
      id: 'f1_int_pwd_n', name: 'Powder Room North Wall', kind: 'interior', unit: 'Main',
      axis: 'z', x1: 6.00, x2: 6.38, z1: 15.23, z2: 21.35, y1: Y0, y2: Y1,
      openings: [
        // 2068 / 2'-10" rough opening matching AutoCAD DOOR arc
        { id: 'op_f1_pwd_d', a1: 17.89, a2: 20.73, y1: Y0, y2: Y0 + 6.67 },
      ],
    },

    // Stairwell Partial Enclosures (open above stringer on Foyer East edge x=6.23..10.51)
    {
      id: 'f1_int_stair_e', name: 'Stairwell East Solid Wall (Foyer)', kind: 'interior', unit: 'Main',
      axis: 'x', z1: 28.44, z2: 28.81, x1: 0.83, x2: 6.23, y1: Y0, y2: Y1, openings: [],
    },
    {
      id: 'f1_int_stair_mid_s', name: 'Stairwell Center Divider (South End)', kind: 'interior', unit: 'Main',
      axis: 'x', z1: 24.44, z2: 25.35, x1: 0.83, x2: 1.59, y1: Y0, y2: Y1, openings: [],
    },
    {
      id: 'f1_int_stair_mid_n', name: 'Stairwell Center Divider (Between Flights)', kind: 'interior', unit: 'Main',
      axis: 'x', z1: 24.44, z2: 25.35, x1: 4.42, x2: 10.51, y1: Y0, y2: Y_TOP, openings: [],
    },

    // Foyer Coat Closet (NE bump south alcove x = 8.67..11.84, z = 33.58..35.67)
    {
      id: 'f1_int_closet_e', name: 'Foyer Closet North End Wall', kind: 'interior', unit: 'Main',
      axis: 'z', x1: 11.46, x2: 11.84, z1: 33.58, z2: 35.67, y1: Y0, y2: Y1, openings: [],
    },
    {
      id: 'f1_int_closet_f', name: 'Foyer Closet Front Partition', kind: 'interior', unit: 'Main',
      axis: 'x', z1: 33.58, z2: 33.92, x1: 8.67, x2: 11.84, y1: Y0, y2: Y1,
      openings: [
        { id: 'op_f1_closet', a1: 8.92, a2: 11.25, y1: Y0, y2: Y0 + 6.67 },
      ],
    },
  ],

  // 3. ANIMATED DOORS (Espresso 6-lite entry + 4-panel eclipse slider + 2-panel shaker interiors)
  doors: [
    // Front Entry Door 3080 (Espresso 6-lite stained wood, IMG_03)
    {
      id: 'D1-ENTRY', name: 'Front Entry Door (Espresso 6-Lite)', callout: '3680', unit: 'Main',
      type: 'exteriorEntry', leafMat: 'frontDoorEspresso',
      hinge: [3.13, 33.95], width: 3.50, height: 8.00, thickness: 0.18, sillY: Y0,
      closedAngle: 0, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (-Z) into Foyer',
    },
    // Rear 4×2976SG 4-Panel Accordion / Bi-Fold Patio Door (11'-0" × 7'-6", opens fully!)
    {
      id: 'D1-PATIO', name: 'Family Rear 4-Panel Accordion Doors (4×2976SG)', callout: '4×2976SG', unit: 'Main',
      type: 'bifold4',
      x1: 1.50, x2: 12.50, z: 2.40, sillY: Y0, height: 7.50,
      swingNote: '11\'-0" × 7\'-6" 4-panel accordion bi-fold door opening fully onto SW composite deck',
    },
    // Powder Room Door (White 2-panel shaker)
    {
      id: 'D1-PWD', name: 'Powder Room Door', callout: '2068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior',
      hinge: [6.19, 20.73], width: 2.84, height: 6.67, sillY: Y0,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (-X) into Powder Room',
    },
    // Foyer Coat Closet Door
    {
      id: 'D1-CLOSET', name: 'Foyer Coat Closet Door', callout: '2468', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior',
      hinge: [8.92, 33.75], width: 2.33, height: 6.67, sillY: Y0,
      closedAngle: 0, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (-Z) into Foyer',
    },
  ],

  // 4. WINDOWS (Dual-tone charcoal ext / white int w/ divided-lite grids: grids: true on ALL Main windows!)
  windows: [
    // East Front — 2× 5470 (Living Room, 5'-4" × 7'-0", Y=5.57..12.57, 1'-3"..8'-3" AFF, 2×3 grids IMG_03)
    {
      id: 'W1-E1', name: 'Living Room Front Window (South)', unit: 'Main', model: '5470',
      wallSide: 'front', axis: 'x', z: 36.12, x1: 12.273, x2: 17.607, sillY: 5.57, height: 7.00,
      panes: 2, casement: true, grids: true, gridCols: 2, gridRows: 3,
      note: '5\'-4" × 7\'-0" dual-tone divided-lite, Y=5.57..12.57 (1\'-3"..8\'-3" AFF)',
    },
    {
      id: 'W1-E2', name: 'Living Room Front Window (North)', unit: 'Main', model: '5470',
      wallSide: 'front', axis: 'x', z: 36.12, x1: 18.273, x2: 23.607, sillY: 5.57, height: 7.00,
      panes: 2, casement: true, grids: true, gridCols: 2, gridRows: 3,
      note: '5\'-4" × 7\'-0" dual-tone divided-lite, 8" mullion, Y=5.57..12.57 (1\'-3"..8\'-3" AFF)',
    },

    // North Side (HZ5 wall) — 5020 TO CLNG + 2× 2040
    {
      id: 'W1-N1', name: 'Dining Clerestory Window', unit: 'Main', model: '5020 TO CLNG',
      wallSide: 'right', axis: 'z', x: 25.75, z1: 19.22, z2: 24.22, sillY: 11.52, height: 2.00,
      panes: 2, casement: false, grids: true, gridCols: 2, gridRows: 1,
      note: '5\'-0" × 2\'-0" clerestory, Y=11.52..13.52',
    },
    {
      id: 'W1-N2', name: 'Living North Window (West)', unit: 'Main', model: '2040',
      wallSide: 'right', axis: 'z', x: 25.75, z1: 26.17, z2: 28.17, sillY: Y0 + 3.50, height: 4.00,
      panes: 1, casement: true, grids: true, gridCols: 2, gridRows: 2,
      note: '2\'-0" × 4\'-0" dual-tone divided-lite, sill 3\'-6", head 7\'-6"',
    },
    {
      id: 'W1-N3', name: 'Living North Window (East)', unit: 'Main', model: '2040',
      wallSide: 'right', axis: 'z', x: 25.75, z1: 33.17, z2: 35.17, sillY: Y0 + 3.50, height: 4.00,
      panes: 1, casement: true, grids: true, gridCols: 2, gridRows: 2,
      note: '2\'-0" × 4\'-0" dual-tone divided-lite, sill 3\'-6", head 7\'-6"',
    },

    // NW Bump South Cheek — 1046 (1'-0" × 4'-6", sill 3'-0")
    {
      id: 'W1-NW1', name: 'Kitchen NW Bump Return Window', unit: 'Main', model: '1046',
      wallSide: 'left', axis: 'z', x: 13.88, z1: 0.93, z2: 1.93, sillY: Y0 + 3.00, height: 4.50,
      panes: 1, casement: true, grids: true,
      note: '1\'-0" × 4\'-6" facing SW covered porch, sill 3\'-0", head 7\'-6"',
    },

    // West Rear — 8046 Kitchen Sink Window (8'-0" × 4'-6", 3-pane, sill 3'-0", head 7'-6", IMG_06/IMG_55)
    {
      id: 'W1-W1', name: 'Kitchen Sink Rear Window', unit: 'Main', model: '8046',
      wallSide: 'rear', axis: 'x', z: 0.38, x1: 15.34, x2: 23.34, sillY: Y0 + 3.00, height: 4.50,
      panes: 3, casement: true, grids: true, gridCols: 2, gridRows: 2,
      note: '8\'-0" × 4\'-6" triple pane (casement + picture + casement), sill 3\'-0", head 7\'-6"',
    },

    // South Side — 1610SG Powder Room Frosted Tempered (extended to sill 0'-6", height 7'-0")
    {
      id: 'W1-S1', name: 'Powder Room Frosted Window', unit: 'Main', model: '1610SG',
      wallSide: 'left', axis: 'z', x: 0.40, z1: 18.89, z2: 20.39, sillY: Y0 + 0.50, height: 7.00,
      panes: 1, casement: false, tempered: true, grids: true,
      note: '1\'-6" × 7\'-0" tempered frosted glass, sill 0\'-6", head 7\'-6"',
    },
  ],

  // 5. STAIRS (Closed-riser pale white-oak Main->Upper 16R @ 7.625" + Front Concrete Steps + Rear Deck Steps)
  stairs: [
    // Main -> Upper Flight 1 (8R @ 7.625", 9" treads, rising South from Foyer side to mid-landing)
    {
      id: 'f1_stair_up_1', name: 'Main→Upper Stair — Lower Flight (8R of 16R @ 7.625")', unit: 'Main',
      axis: 'x', xStart: 10.51, z1: 25.35, z2: 28.44, treadRun: 0.75, risers: 8,
      yStart: Y0, yEnd: MID_LANDING_Y, direction: -1,
      treadMat: 'stairOak', riserMat: 'stairRiser', railSide: 'right', fullRail: true,
    },
    // Main -> Upper Flight 2 (8R @ 7.625", 9" treads, rising North from mid-landing to Upper Floor)
    {
      id: 'f1_stair_up_2', name: 'Main→Upper Stair — Upper Flight (8R of 16R @ 7.625")', unit: 'Main',
      axis: 'x', xStart: 5.26, z1: 21.35, z2: 24.44, treadRun: 0.75, risers: 8,
      yStart: MID_LANDING_Y, yEnd: Y_TOP, direction: 1,
      treadMat: 'stairOak', riserMat: 'stairRiser', railSide: 'right', fullRail: true,
    },
    // SE Front Concrete Porch Steps descending East toward walkway (z: 37.42..41.0)
    {
      id: 'f1_steps_front', name: 'SE Front Porch Concrete Steps', unit: 'Main',
      axis: 'z', x1: 1.80, x2: 7.88, zStart: 41.00, treadRun: 0.895, risers: 5,
      yStart: L.frontYard, yEnd: PORCH_Y, direction: -1,
      treadMat: 'concretePier', riserMat: 'concretePier', railSide: 'none',
    },
    // SW Rear Deck Stairs stepping down West to courtyard (z: -4.50..-9.50)
    {
      id: 'f1_steps_rear_deck', name: 'SW Rear Deck Composite Stairs to Courtyard', unit: 'Main',
      axis: 'z', x1: 1.40, x2: 12.90, zStart: -9.50, treadRun: 0.833, risers: 7,
      yStart: L.courtyard, yEnd: DECK_Y, direction: 1,
      treadMat: 'deckComposite', riserMat: 'charcoalTrim', railSide: 'both', fullRail: true,
    },
  ],

  // 6. RAILINGS (Rear deck uses 42" shake pony walls; NW kitchen-window fence removed per user request)
  railings: [
    // Interior Stairwell Open Edge Guardrails ("42" HT. RAIL" on Sheet A2!)
    { id: 'rail_f1_stair_n', kind: 'pickets', pts: [[6.38, 21.17], [10.51, 21.17]], y: Y0, height: 3.5 },
    { id: 'rail_f1_stair_e', kind: 'pickets', pts: [[6.23, 28.62], [10.51, 28.62]], y: Y0, height: 3.2 },
  ],

  // 7. BUILT-INS, TRIM, COLUMNS, DUAL-TONE KITCHEN, FIREPLACE, POWDER & FOYER
  builtIns: [
    // --- EXTERIOR BELLY BAND (Full dark charcoal perimeter rim-joist band: front, rear & BOTH SIDES!) ---
    { id: 'f1_band_nw', kind: 'boxTrim', label: 'NW Rim Joist Belly Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: 13.45, x2: 26.22, y1: Y1, y2: Y_TOP, z1: -0.06, z2: 0.85 },
    { id: 'f1_band_sw', kind: 'boxTrim', label: 'SW Rim Joist Belly Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.06, x2: 13.55, y1: Y1, y2: Y_TOP, z1: 1.94, z2: 2.85 },
    { id: 'f1_band_se', kind: 'boxTrim', label: 'SE Rim Joist Belly Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.06, x2: 8.70, y1: Y1, y2: Y_TOP, z1: 33.58, z2: 34.48 },
    { id: 'f1_band_ne', kind: 'boxTrim', label: 'NE Rim Joist Belly Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: 7.82, x2: 26.22, y1: Y1, y2: Y_TOP, z1: 35.67, z2: 36.56 },
    // Split South belly band around mid-landing stairwell window u_win_stair_s (z=23.00..27.00)
    { id: 'f1_band_south_w', kind: 'boxTrim', label: 'South Side Rim Joist Belly Band (West of Stair Window)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.08, x2: 0.04, y1: Y1, y2: Y_TOP, z1: 1.94, z2: 23.00 },
    { id: 'f1_band_south_e', kind: 'boxTrim', label: 'South Side Rim Joist Belly Band (East of Stair Window)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.08, x2: 0.04, y1: Y1, y2: Y_TOP, z1: 27.00, z2: 34.48 },
    // Notch North belly band around raised W1-N1 clerestory (z=19.22..24.22, headY=13.52)
    { id: 'f1_band_north_w', kind: 'boxTrim', label: 'North Side Rim Joist Belly Band (West of 5020)', unit: 'Main', material: 'charcoalTrim',
      x1: 26.13, x2: 26.25, y1: Y1, y2: Y_TOP, z1: -0.06, z2: 19.22 },
    { id: 'f1_band_north_over', kind: 'boxTrim', label: 'North Side Rim Joist Belly Band (Above 5020)', unit: 'Main', material: 'charcoalTrim',
      x1: 26.13, x2: 26.25, y1: 13.52, y2: Y_TOP, z1: 19.22, z2: 24.22 },
    { id: 'f1_band_north_e', kind: 'boxTrim', label: 'North Side Rim Joist Belly Band (East of 5020)', unit: 'Main', material: 'charcoalTrim',
      x1: 26.13, x2: 26.25, y1: Y1, y2: Y_TOP, z1: 24.22, z2: 36.56 },

    // --- EXTERIOR BASEMENT↔MAIN PERIMETER BAND (Charcoal rim-joist band: front, rear & BOTH SIDES) ---
    { id: 'f1_baseband_nw', kind: 'boxTrim', label: 'NW Basement-Main Base Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: 13.45, x2: 26.22, y1: Y_BSMT_CLG, y2: Y0, z1: -0.06, z2: 0.04 },
    { id: 'f1_baseband_sw', kind: 'boxTrim', label: 'SW Basement-Main Base Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.06, x2: 13.55, y1: Y_BSMT_CLG, y2: Y0, z1: 1.94, z2: 2.04 },
    { id: 'f1_baseband_se', kind: 'boxTrim', label: 'SE Basement-Main Base Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.06, x2: 8.70, y1: Y_BSMT_CLG, y2: Y0, z1: 34.38, z2: 34.48 },
    { id: 'f1_baseband_ne', kind: 'boxTrim', label: 'NE Basement-Main Base Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: 7.82, x2: 26.22, y1: Y_BSMT_CLG, y2: Y0, z1: 36.46, z2: 36.56 },
    { id: 'f1_baseband_south', kind: 'boxTrim', label: 'South Side Basement-Main Base Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: -0.08, x2: 0.04, y1: Y_BSMT_CLG, y2: Y0, z1: 1.94, z2: 34.48 },
    { id: 'f1_baseband_north', kind: 'boxTrim', label: 'North Side Basement-Main Base Band (Charcoal)', unit: 'Main', material: 'charcoalTrim',
      x1: 26.13, x2: 26.25, y1: Y_BSMT_CLG, y2: Y0, z1: -0.06, z2: 36.56 },

    // --- SW REAR DECK 42" (3.50') HIGH SHAKE PONY WALLS (replaces picket fences per user request) ---
    { id: 'f1_pony_s_side', kind: 'boxTrim', label: 'Rear Deck South Pony Wall (42")', unit: 'Main', material: 'exteriorHardie',
      x1: 0.00, x2: 0.45, y1: DECK_Y, y2: DECK_Y + 3.50, z1: -4.50, z2: 2.00 },
    { id: 'f1_pony_s_front', kind: 'boxTrim', label: 'Rear Deck South Return Pony Wall (42")', unit: 'Main', material: 'exteriorHardie',
      x1: 0.00, x2: 1.40, y1: DECK_Y, y2: DECK_Y + 3.50, z1: -4.50, z2: -4.05 },
    { id: 'f1_pony_s_cap1', kind: 'boxTrim', label: 'Rear Deck South Pony Cap', unit: 'Main', material: 'charcoalTrim',
      x1: -0.06, x2: 0.51, y1: DECK_Y + 3.50, y2: DECK_Y + 3.64, z1: -4.56, z2: 2.00 },
    { id: 'f1_pony_s_cap2', kind: 'boxTrim', label: 'Rear Deck South Return Pony Cap', unit: 'Main', material: 'charcoalTrim',
      x1: -0.06, x2: 1.46, y1: DECK_Y + 3.50, y2: DECK_Y + 3.64, z1: -4.56, z2: -3.99 },
    { id: 'f1_pony_n_side', kind: 'boxTrim', label: 'Rear Deck North Pony Wall (42")', unit: 'Main', material: 'exteriorHardie',
      x1: 13.88, x2: 14.33, y1: DECK_Y, y2: DECK_Y + 3.50, z1: -4.50, z2: 2.00 },
    { id: 'f1_pony_n_front', kind: 'boxTrim', label: 'Rear Deck North Return Pony Wall (42")', unit: 'Main', material: 'exteriorHardie',
      x1: 12.90, x2: 14.33, y1: DECK_Y, y2: DECK_Y + 3.50, z1: -4.50, z2: -4.05 },
    { id: 'f1_pony_n_cap1', kind: 'boxTrim', label: 'Rear Deck North Pony Cap', unit: 'Main', material: 'charcoalTrim',
      x1: 13.82, x2: 14.39, y1: DECK_Y + 3.50, y2: DECK_Y + 3.64, z1: -4.56, z2: 2.00 },
    { id: 'f1_pony_n_cap2', kind: 'boxTrim', label: 'Rear Deck North Return Pony Cap', unit: 'Main', material: 'charcoalTrim',
      x1: 12.84, x2: 14.39, y1: DECK_Y + 3.50, y2: DECK_Y + 3.64, z1: -4.56, z2: -3.99 },

    // --- EXTERIOR CORNER TRIM PILASTERS (Charcoal vertical boards) ---
    { id: 'f1_pil_se', kind: 'boxTrim', label: 'SE Corner Trim Pilaster', unit: 'Main', material: 'charcoalTrim',
      x1: -0.05, x2: 0.22, y1: Y_BSMT_CLG, y2: Y_TOP, z1: 34.25, z2: 34.50 },
    { id: 'f1_pil_ne_bump', kind: 'boxTrim', label: 'NE Bump South Corner Pilaster', unit: 'Main', material: 'charcoalTrim',
      x1: 7.82, x2: 8.08, y1: Y_BSMT_CLG, y2: Y_TOP, z1: 36.32, z2: 36.56 },
    { id: 'f1_pil_ne', kind: 'boxTrim', label: 'NE Corner Trim Pilaster', unit: 'Main', material: 'charcoalTrim',
      x1: 25.95, x2: 26.22, y1: Y_BSMT_CLG, y2: Y_TOP, z1: 36.32, z2: 36.56 },
    { id: 'f1_pil_nw', kind: 'boxTrim', label: 'NW Corner Trim Pilaster', unit: 'Main', material: 'charcoalTrim',
      x1: 25.95, x2: 26.22, y1: Y_BSMT_CLG, y2: Y_TOP, z1: -0.06, z2: 0.20 },
    { id: 'f1_pil_sw', kind: 'boxTrim', label: 'SW Corner Trim Pilaster', unit: 'Main', material: 'charcoalTrim',
      x1: -0.05, x2: 0.22, y1: Y_BSMT_CLG, y2: Y_TOP, z1: 1.94, z2: 2.20 },

    // --- EXTERIOR WINDOW & DOOR CASINGS (6" proud charcoal trim matching IMG_03/IMG_06) ---
    ...extCasingX('cas_entry', 'Front Door Charcoal Casing', 3.13, 6.63, Y0, Y0 + 8.00, 34.42, +1),
    ...extCasingX('cas_5470_s', '5470 Front Window Casing', 12.273, 17.607, 5.57, 12.57, 36.50, +1),
    ...extCasingX('cas_5470_n', '5470 Front Window Casing', 18.273, 23.607, 5.57, 12.57, 36.50, +1),
    ...extCasingX('cas_8046', '8046 Kitchen Window Casing', 15.34, 23.34, Y0 + 3.00, Y0 + 7.50, 0.00, -1),
    ...extCasingX('cas_patio', '4×2976SG Patio Door Casing', 1.50, 12.50, Y0, Y0 + 7.50, 2.00, -1),
    ...extCasingZ('cas_5020', '5020 Clerestory Casing', 19.22, 24.22, 11.52, 13.52, 26.17, +1),
    ...extCasingZ('cas_2040_w', '2040 Window Casing', 26.17, 28.17, Y0 + 3.50, Y0 + 7.50, 26.17, +1),
    ...extCasingZ('cas_2040_e', '2040 Window Casing', 33.17, 35.17, Y0 + 3.50, Y0 + 7.50, 26.17, +1),
    ...extCasingZ('cas_1046', '1046 Bump Window Casing', 0.93, 1.93, Y0 + 3.00, Y0 + 7.50, 13.51, -1),
    ...extCasingZ('cas_1610', '1610SG Powder Window Casing', 18.89, 20.39, Y0 + 0.50, Y0 + 7.50, 0.00, -1),

    // --- SE FRONT COVERED PORCH: Cast concrete flanking planter piers beside front steps (IMG_03) ---
    // (Twin shake pilasters, arched eyebrow canopy & cedar soffit are owned by src/engine/roof.js)
    { id: 'f1_fstep_pier_s', kind: 'boxTrim', label: 'Front Steps South Concrete Pier', unit: 'Main', material: 'concretePier',
      x1: 0.15, x2: 1.80, y1: L.frontYard - 0.20, y2: PORCH_Y + 0.55, z1: 37.42, z2: 39.20 },
    { id: 'f1_fstep_pier_scap', kind: 'boxTrim', label: 'Front Steps South Pier Cap', unit: 'Main', material: 'concretePier',
      x1: 0.05, x2: 1.90, y1: PORCH_Y + 0.55, y2: PORCH_Y + 0.78, z1: 37.32, z2: 39.30 },
    { id: 'f1_fstep_pier_n', kind: 'boxTrim', label: 'Front Steps North Concrete Pier', unit: 'Main', material: 'concretePier',
      x1: 7.88, x2: 9.53, y1: L.frontYard - 0.20, y2: PORCH_Y + 0.55, z1: 37.42, z2: 39.20 },
    { id: 'f1_fstep_pier_ncap', kind: 'boxTrim', label: 'Front Steps North Pier Cap', unit: 'Main', material: 'concretePier',
      x1: 7.78, x2: 9.63, y1: PORCH_Y + 0.55, y2: PORCH_Y + 0.78, z1: 37.32, z2: 39.30 },
    { id: 'f1_fstep_fill_1', kind: 'boxTrim', label: 'Front Steps Solid Concrete Base (Upper)', unit: 'Main', material: 'concretePier',
      x1: 1.80, x2: 7.88, y1: L.frontYard - 0.20, y2: 2.98, z1: 37.42, z2: 39.20 },
    { id: 'f1_fstep_fill_2', kind: 'boxTrim', label: 'Front Steps Solid Concrete Base (Lower)', unit: 'Main', material: 'concretePier',
      x1: 1.80, x2: 7.88, y1: L.frontYard - 0.20, y2: 2.38, z1: 39.20, z2: 40.10 },

    // --- SW REAR COVERED PORCH: 2 Wrapped Columns, Cedar Soffit & Deck Skirt (IMG_06) ---
    // South rear porch column (x=0.22..1.20, z=-4.30..-3.32)
    { id: 'f1_rcol_s_base', kind: 'boxTrim', label: 'Rear Porch South Column Base', unit: 'Main', material: 'charcoalTrim',
      x1: 0.14, x2: 1.28, y1: DECK_Y, y2: DECK_Y + 0.55, z1: -4.38, z2: -3.24 },
    { id: 'f1_rcol_s_shaft', kind: 'boxTrim', label: 'Rear Porch South Column (Shake Wrap)', unit: 'Main', material: 'exteriorHardie',
      x1: 0.24, x2: 1.18, y1: DECK_Y + 0.55, y2: Y1 - 0.15, z1: -4.28, z2: -3.34 },
    { id: 'f1_rcol_s_cap', kind: 'boxTrim', label: 'Rear Porch South Column Cap', unit: 'Main', material: 'charcoalTrim',
      x1: 0.12, x2: 1.30, y1: Y1 - 0.15, y2: Y1 + 0.35, z1: -4.40, z2: -3.22 },
    // North rear porch column (x=13.08..14.06, z=-4.30..-3.32)
    { id: 'f1_rcol_n_base', kind: 'boxTrim', label: 'Rear Porch North Column Base', unit: 'Main', material: 'charcoalTrim',
      x1: 13.00, x2: 14.14, y1: DECK_Y, y2: DECK_Y + 0.55, z1: -4.38, z2: -3.24 },
    { id: 'f1_rcol_n_shaft', kind: 'boxTrim', label: 'Rear Porch North Column (Shake Wrap)', unit: 'Main', material: 'exteriorHardie',
      x1: 13.10, x2: 14.04, y1: DECK_Y + 0.55, y2: Y1 - 0.15, z1: -4.28, z2: -3.34 },
    { id: 'f1_rcol_n_cap', kind: 'boxTrim', label: 'Rear Porch North Column Cap', unit: 'Main', material: 'charcoalTrim',
      x1: 12.98, x2: 14.16, y1: Y1 - 0.15, y2: Y1 + 0.35, z1: -4.40, z2: -3.22 },
    // Rear porch cedar soffit & charcoal fascia
    { id: 'f1_rporch_soffit', kind: 'boxTrim', label: 'Rear Covered Porch Cedar T&G Soffit', unit: 'Main', material: 'cedarSoffit', noEdge: true,
      x1: 0.05, x2: 14.28, y1: Y1 - 0.12, y2: Y1 + 0.05, z1: -4.45, z2: 2.00 },
    { id: 'f1_rporch_fascia_w', kind: 'boxTrim', label: 'Rear Porch West Fascia Rim', unit: 'Main', material: 'charcoalFascia',
      x1: -0.05, x2: 14.38, y1: Y1 - 0.20, y2: Y_TOP - 0.05, z1: -4.55, z2: -4.35 },
    // Deck edge skirt fascia (charcoal rim around composite deck)
    { id: 'f1_rporch_skirt', kind: 'boxTrim', label: 'Rear Porch Deck Rim Skirt', unit: 'Main', material: 'charcoalTrim',
      x1: -0.02, x2: 14.35, y1: DECK_Y - 0.85, y2: DECK_Y, z1: -4.55, z2: -4.42 },

    // --- DUAL-TONE KITCHEN (NW 11'-0" × 16'-11", IMG_55 / IMG_59) ---
    // West wall perimeter cabinets (under 8046 window + D/W + coffee counter)
    { id: 'f1_kit_w_base', kind: 'cabinetCounter', label: 'Kitchen West White Shaker Base & Sink (8046)', unit: 'Main',
      baseMat: 'kitchenWhite', topMat: 'quartzWaterfall',
      x1: 14.34, x2: 23.34, z1: 0.83, z2: 2.83, y1: Y0, height: 3.00,
      sink: { x1: 18.00, x2: 20.60, z1: 1.15, z2: 2.55 } },
    { id: 'f1_kit_dw', kind: 'appliance', label: 'Kitchen Built-In Dishwasher (SS)', unit: 'Main',
      x1: 21.00, x2: 23.00, z1: 0.88, z2: 2.87, y1: Y0 + 0.05, height: 2.82 },
    { id: 'f1_kit_coffee', kind: 'cabinetCounter', label: 'Kitchen Coffee Counter & Base', unit: 'Main',
      baseMat: 'kitchenWhite', topMat: 'quartzWaterfall',
      x1: 23.34, x2: 25.34, z1: 0.83, z2: 2.83, y1: Y0, height: 3.00 },
    { id: 'f1_kit_coffee_up', kind: 'boxTrim', label: 'Kitchen Coffee Upper Cabinets', unit: 'Main', material: 'kitchenWhite',
      x1: 23.34, x2: 25.34, y1: Y0 + 4.75, y2: Y1, z1: 0.83, z2: 1.95 },

    // Marble Small Hex Mosaic Backsplash (West wall around/over 8046 window + North wall behind range)
    { id: 'f1_kit_hex_wl', kind: 'boxTrim', label: 'Marble Hex Mosaic Backsplash (W-Left)', unit: 'Main', material: 'marbleHexBacksplash', noEdge: true, shadow: false,
      x1: 14.34, x2: 15.34, y1: Y0 + 3.00, y2: Y1, z1: 0.83, z2: 0.90 },
    { id: 'f1_kit_hex_wr', kind: 'boxTrim', label: 'Marble Hex Mosaic Backsplash (W-Right)', unit: 'Main', material: 'marbleHexBacksplash', noEdge: true, shadow: false,
      x1: 23.34, x2: 25.34, y1: Y0 + 3.00, y2: Y1, z1: 0.83, z2: 0.90 },
    { id: 'f1_kit_hex_wt', kind: 'boxTrim', label: 'Marble Hex Mosaic Backsplash (Over 8046)', unit: 'Main', material: 'marbleHexBacksplash', noEdge: true, shadow: false,
      x1: 15.34, x2: 23.34, y1: Y0 + 7.50, y2: Y1, z1: 0.83, z2: 0.90 },
    { id: 'f1_kit_hex_n', kind: 'boxTrim', label: 'Marble Hex Mosaic Backsplash (North/Range)', unit: 'Main', material: 'marbleHexBacksplash', noEdge: true, shadow: false,
      x1: 25.27, x2: 25.34, y1: Y0 + 3.00, y2: Y1, z1: 2.83, z2: 12.56 },

    // North wall perimeter cabinets + 36" SS Range/Hood + Tall Paneled Fridge Column
    { id: 'f1_kit_n_base1', kind: 'cabinetCounter', label: 'Kitchen North White Shaker Base (West of Range)', unit: 'Main',
      baseMat: 'kitchenWhite', topMat: 'quartzWaterfall',
      x1: 23.34, x2: 25.34, z1: 2.83, z2: 6.80, y1: Y0, height: 3.00 },
    { id: 'f1_kit_n_up1', kind: 'boxTrim', label: 'Kitchen North Upper Cabinets (West)', unit: 'Main', material: 'kitchenWhite',
      x1: 24.20, x2: 25.34, y1: Y0 + 4.75, y2: Y1, z1: 2.83, z2: 6.80 },
    { id: 'f1_kit_range', kind: 'appliance', label: 'Kitchen 36" Gas Range (SS)', unit: 'Main',
      x1: 23.15, x2: 25.34, z1: 6.80, z2: 9.80, y1: Y0, height: 3.05 },
    { id: 'f1_kit_hood', kind: 'boxTrim', label: 'Kitchen Range Chimney Hood', unit: 'Main', material: 'applianceSteel',
      x1: 23.60, x2: 25.34, y1: Y0 + 5.55, y2: Y1, z1: 6.80, z2: 9.80 },
    { id: 'f1_kit_n_base2', kind: 'cabinetCounter', label: 'Kitchen North White Shaker Base (East of Range)', unit: 'Main',
      baseMat: 'kitchenWhite', topMat: 'quartzWaterfall',
      x1: 23.34, x2: 25.34, z1: 9.80, z2: 12.56, y1: Y0, height: 3.00 },
    { id: 'f1_kit_n_up2', kind: 'boxTrim', label: 'Kitchen North Upper Cabinets (East)', unit: 'Main', material: 'kitchenWhite',
      x1: 24.20, x2: 25.34, y1: Y0 + 4.75, y2: Y1, z1: 9.80, z2: 12.56 },
    // Tall Pantry + Integrated Paneled 36" Fridge Column (MILL z=12.56..17.54)
    { id: 'f1_kit_pantry', kind: 'boxTrim', label: 'Kitchen Tall Pantry Cabinet', unit: 'Main', material: 'kitchenWhite',
      x1: 23.34, x2: 25.34, y1: Y0, y2: Y1, z1: 12.56, z2: 13.56 },
    { id: 'f1_kit_fridge', kind: 'boxTrim', label: 'Kitchen Tall Paneled Fridge Column (36")', unit: 'Main', material: 'kitchenWhite',
      x1: 23.22, x2: 25.34, y1: Y0, y2: Y0 + 7.20, z1: 13.56, z2: 16.54 },
    { id: 'f1_kit_fridge_up', kind: 'boxTrim', label: 'Kitchen Over-Fridge Cabinet', unit: 'Main', material: 'kitchenWhite',
      x1: 23.22, x2: 25.34, y1: Y0 + 7.20, y2: Y1, z1: 13.56, z2: 16.54 },
    { id: 'f1_kit_tall_e', kind: 'boxTrim', label: 'Kitchen Tall End Cabinet', unit: 'Main', material: 'kitchenWhite',
      x1: 23.34, x2: 25.34, y1: Y0, y2: Y1, z1: 16.54, z2: 17.54 },

    // Dual-Tone Kitchen Island (9'-6" × 4'-2", greige #a89f99 + veined quartz w/ waterfall ends + prep sink + wine fridge!)
    { id: 'f1_kit_island', kind: 'cabinetCounter', label: 'Kitchen Island (9\'-6" × 4\'-2", Greige Shaker + Waterfall Quartz)', unit: 'Main',
      baseMat: 'kitchenGreigeIsland', topMat: 'quartzWaterfall',
      x1: 15.01, x2: 19.17, z1: 5.94, z2: 15.44, y1: Y0, height: 3.00,
      sink: { x1: 17.45, x2: 18.85, z1: 9.20, z2: 11.20 } },
    { id: 'f1_kit_isl_wf_w', kind: 'boxTrim', label: 'Island Waterfall Quartz Panel (West)', unit: 'Main', material: 'quartzWaterfall',
      x1: 14.97, x2: 19.21, y1: Y0, y2: Y0 + 3.00, z1: 5.83, z2: 5.98 },
    { id: 'f1_kit_isl_wf_e', kind: 'boxTrim', label: 'Island Waterfall Quartz Panel (East)', unit: 'Main', material: 'quartzWaterfall',
      x1: 14.97, x2: 19.21, y1: Y0, y2: Y0 + 3.00, z1: 15.40, z2: 15.55 },
    { id: 'f1_kit_wine_fridge', kind: 'appliance', label: 'Island Wine Cooler (Dining Side)', unit: 'Main',
      x1: 14.95, x2: 15.42, z1: 6.20, z2: 8.15, y1: Y0, height: 2.86 },

    // --- FAMILY ROOM FIREPLACE & FLANKING WHITE BUILT-INS (IMG_28 / IMG_64) ---
    // Flush hearthless concrete-tile gas fireplace surround + black firebox + glow + thick dark walnut mantel
    { id: 'f1_fam_fp', kind: 'fireplaceChase', label: 'Family Gas Fireplace (Concrete-Tile Surround)', unit: 'Main',
      bodyMat: 'fireplaceConcreteTile',
      x1: 0.13, x2: 0.92, z1: 6.95, z2: 11.11, y1: Y0, y2: Y1, faceDir: +1 },
    { id: 'f1_fam_fp_mantel', kind: 'boxTrim', label: 'Fireplace Floating Dark Walnut Mantel', unit: 'Main', material: 'walnutDark',
      x1: 0.88, x2: 1.55, y1: Y0 + 3.70, y2: Y0 + 4.18, z1: 6.90, z2: 11.16 },
    // Flanking crisp white architectural built-ins (left clear of 4×2976SG patio door at x=1.50!)
    { id: 'f1_fam_bi_w', kind: 'boxTrim', label: 'Family West White Built-In Cabinet', unit: 'Main', material: 'kitchenWhite',
      x1: 0.83, x2: 1.48, y1: Y0, y2: Y0 + 8.60, z1: 2.83, z2: 6.95 },
    { id: 'f1_fam_bi_e', kind: 'boxTrim', label: 'Family East White Built-In Cabinet', unit: 'Main', material: 'kitchenWhite',
      x1: 0.83, x2: 2.00, y1: Y0, y2: Y0 + 8.60, z1: 11.11, z2: 15.23 },

    // --- POWDER ROOM (Warm greige wall tile + vanity + toilet, IMG_42) ---
    { id: 'f1_pwd_tile_s1', kind: 'boxTrim', label: 'Powder Room Tile Wall (South Lower)', unit: 'Main', material: 'masterBathWall', noEdge: true, shadow: false,
      x1: 0.83, x2: 0.89, y1: Y0, y2: Y0 + 0.50, z1: 15.61, z2: 20.98 },
    { id: 'f1_pwd_tile_s2', kind: 'boxTrim', label: 'Powder Room Tile Wall (South Upper)', unit: 'Main', material: 'masterBathWall', noEdge: true, shadow: false,
      x1: 0.83, x2: 0.89, y1: Y0 + 7.50, y2: Y1, z1: 15.61, z2: 20.98 },
    { id: 'f1_pwd_tile_s3', kind: 'boxTrim', label: 'Powder Room Tile Wall (South West of 1610SG)', unit: 'Main', material: 'masterBathWall', noEdge: true, shadow: false,
      x1: 0.83, x2: 0.89, y1: Y0 + 0.50, y2: Y0 + 7.50, z1: 15.61, z2: 18.89 },
    { id: 'f1_pwd_tile_s4', kind: 'boxTrim', label: 'Powder Room Tile Wall (South East of 1610SG)', unit: 'Main', material: 'masterBathWall', noEdge: true, shadow: false,
      x1: 0.83, x2: 0.89, y1: Y0 + 0.50, y2: Y0 + 7.50, z1: 20.39, z2: 20.98 },
    { id: 'f1_pwd_tile_w', kind: 'boxTrim', label: 'Powder Room Tile Wall (West)', unit: 'Main', material: 'masterBathWall', noEdge: true, shadow: false,
      x1: 0.83, x2: 6.00, y1: Y0, y2: Y1, z1: 15.61, z2: 15.67 },
    { id: 'f1_pwd_tile_e', kind: 'boxTrim', label: 'Powder Room Tile Wall (East)', unit: 'Main', material: 'masterBathWall', noEdge: true, shadow: false,
      x1: 0.83, x2: 6.00, y1: Y0, y2: Y1, z1: 20.92, z2: 20.98 },
    { id: 'f1_pwd_vanity', kind: 'vanity', label: 'Powder Room Vanity & Sink', unit: 'Main',
      baseMat: 'kitchenWhite', topMat: 'quartzWaterfall',
      x1: 3.20, x2: 5.55, z1: 15.67, z2: 17.25, y1: Y0, height: 2.83 },
    { id: 'f1_pwd_wc', kind: 'toilet', label: 'Powder Room Toilet', unit: 'Main',
      x: 2.20, z: 16.65, y1: Y0, rotY: -Math.PI / 2 },

    // --- FOYER BUILT-IN BENCH (SE front, MILL x=0.83..2.67, z=28.81..33.57) ---
    { id: 'f1_foyer_bench_base', kind: 'boxTrim', label: 'Foyer Built-In Bench Base', unit: 'Main', material: 'kitchenWhite',
      x1: 0.83, x2: 2.67, y1: Y0, y2: Y0 + 1.38, z1: 28.81, z2: 33.57 },
    { id: 'f1_foyer_bench_cap', kind: 'boxTrim', label: 'Foyer Built-In Bench Seat (White Oak)', unit: 'Main', material: 'woodOak',
      x1: 0.83, x2: 2.75, y1: Y0 + 1.38, y2: Y0 + 1.54, z1: 28.81, z2: 33.57 },
  ],

  // 8. ROOM LABELS
  rooms: [
    { id: 'f1_rm_fam', name: 'Family Room', unit: 'Main', planDim: '13\'-6" × 12\'-5"', center: [7.5, 8.8], y: Y0 },
    { id: 'f1_rm_kit', name: 'Kitchen', unit: 'Main', planDim: '11\'-0" × 16\'-11"', center: [19.2, 10.5], y: Y0 },
    { id: 'f1_rm_din', name: 'Dining', unit: 'Main', planDim: '13\'-6" × 7\'-11"', center: [18.5, 21.5], y: Y0 },
    { id: 'f1_rm_liv', name: 'Living Room', unit: 'Main', planDim: '13\'-6" × 10\'-0"', center: [18.5, 30.8], y: Y0 },
    { id: 'f1_rm_pwd', name: 'Powder', unit: 'Main', planDim: '5\'-2" × 5\'-5"', center: [3.4, 18.3], y: Y0 },
    { id: 'f1_rm_foy', name: 'Foyer', unit: 'Main', planDim: '11\'-0" × 4\'-10"', center: [6.0, 31.2], y: Y0 },
  ],
};
