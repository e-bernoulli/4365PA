/**
 * FLOOR 2: MAIN HOUSE UPPER FLOOR (MASTER SUITE, WIC, LAUNDRY, BED 2, BED 3 BAY, BATH, BALCONY)
 * Authoritative sources: 008 WD July 31, 2019 (Sheet A3 Upper, Sheet A4, Sheet A5, Sheet A9 FSR)
 * & 87-photo as-built audit (IMG_06, IMG_10, IMG_65–IMG_75).
 * Finished Floor = +14.47' (EL. 217.87'), Clear Ceiling = 8'-0" rear (+22.48') / 9'-0" front (+23.48').
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y_MAIN_CLG = L.mainCeiling;       // 13.31' (extends exterior walls down across rim joist)
const Y0 = L.upperFloor;                // 14.47' (EL. 217.87')
const Y1_REAR = L.upperCeilingRear;     // 22.48' (8'-0" clear)
const Y1_FRONT = L.upperCeilingFront;   // 23.48' (9'-0" clear)
const Y_ROOF = L.rooftopDeck;           // 24.15'
const HDR = 7.0;                        // 7'-0" standard upper window/door header height
const MID_LAND_Y = Y0 + (Y_ROOF - Y0) * (5 / 15); // 17.70' (5R up from Upper Floor)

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

export const FLOOR2_UPPER = {
  id: 'upper',
  name: 'Upper Floor (Sheet A3)',
  shortName: 'Upper',
  building: 'main',
  baseElev: Y0,
  ceilingElev: Y1_REAR,
  topElev: Y_ROOF,

  // 1. FLOOR SLABS (1'-2" assembly down to mainCeiling; stairwell cutout open, tile overlays & rear balcony)
  slabs: [
    // Main Upper Floor pale white-oak deck (split cleanly around stairwell x=0.83..10.50, z=21.33..28.42)
    { id: 'u_slab_rear', label: 'Upper Floor Oak Deck (Rear & Mid)', unit: 'Main', material: 'woodFloor',
      x1: 0.06, x2: 26.11, z1: 2.06, z2: 21.33, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_nw_bump', label: 'Upper Floor NW Bump (Master Ensuite)', unit: 'Main', material: 'woodFloor',
      x1: 13.50, x2: 26.11, z1: 0.06, z2: 2.06, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_hall_stair', label: 'Upper Floor Hall, Bed 2 & Bed 3', unit: 'Main', material: 'woodFloor',
      x1: 10.50, x2: 26.11, z1: 21.33, z2: 28.42, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_stair_entry', label: 'Upper Stair Landing Entry (To Rooftop)', unit: 'Main', material: 'woodFloor',
      x1: 8.50, x2: 10.50, z1: 24.42, z2: 28.42, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_stair_south_edge', label: 'Upper South Wall Bearing Strip', unit: 'Main', material: 'woodFloor',
      x1: 0.06, x2: 0.83, z1: 21.33, z2: 28.42, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_front', label: 'Upper Floor Front (5" SE Cantilever)', unit: 'Main', material: 'woodFloor',
      x1: 0.06, x2: 26.11, z1: 28.42, z2: 34.77, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_ne_bump', label: 'Upper Floor NE Front Bump (16\'-5" × 1\'-8")', unit: 'Main', material: 'woodFloor',
      x1: 9.75, x2: 26.11, z1: 34.77, z2: 36.44, yTop: Y0, thickness: 1.16 },
    { id: 'u_slab_bed3_bay', label: 'Bed 3 Front Bay Cantilever Floor', unit: 'Main', material: 'woodFloor',
      x1: 13.63, x2: 22.25, z1: 36.44, z2: 37.95, yTop: Y0, thickness: 0.16 },

    // U-turn mid-landing inside Upper→Rooftop stairwell shaft (5R up, 10R remaining)
    { id: 'u_stair_roof_landing', label: 'Rooftop Stair Mid-Landing (Under 2×4 Skylight)', unit: 'Main', material: 'stairOak',
      x1: 0.83, x2: 5.50, z1: 21.33, z2: 28.42, yTop: MID_LAND_Y, thickness: 0.55 },

    // Wet-area porcelain tile overlays (+0.02' proud of oak)
    { id: 'u_tile_ensuite', label: 'Master Ensuite Floor Tile (Warm Greige)', unit: 'Main', material: 'tileMasterFloor',
      x1: 14.33, x2: 25.33, z1: 0.83, z2: 9.17, yTop: Y0 + 0.02, thickness: 0.06 },
    { id: 'u_tile_frontbath', label: 'Front Bathroom Floor Tile', unit: 'Main', material: 'otherBathFloor',
      x1: 0.83, x2: 11.58, z1: 28.83, z2: 34.00, yTop: Y0 + 0.02, thickness: 0.06 },
    { id: 'u_tile_laundry', label: 'Laundry Room Floor Tile', unit: 'Main', material: 'tileLight',
      x1: 0.83, x2: 10.17, z1: 15.42, z2: 21.00, yTop: Y0 + 0.02, thickness: 0.06 },

    // SW Rear Upper Balcony (13'-6" × 6'-6" composite deck over Main rear covered porch, IMG_10)
    { id: 'u_deck_rear', label: 'Master SW Rear Balcony (13\'-6" × 6\'-6")', unit: 'Main', material: 'deckComposite', isDeck: true,
      x1: 0.00, x2: 13.50, z1: -4.50, z2: 2.00, yTop: Y0 - 0.17, thickness: 0.90 },
  ],

  // 2. WALLS (Exterior HardieShingle Shake from mainCeiling to upperCeiling; interior drywall partitions)
  walls: [
    // --- EXTERIOR HARDIESHINGLE SHAKE WALLS (zero rim-joist gaps) ---
    { id: 'u_ext_sw_rear', name: 'SW Rear Wall (Master Deck)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 2.00, z2: 2.83, x1: 0.00, x2: 14.33, y1: Y_MAIN_CLG, y2: Y1_REAR,
      openings: [
        { a1: 1.50, a2: 11.50, y1: Y0, y2: Y0 + HDR }, // 2670SG + 2x2670SG + 2670SG rear balcony slider
      ] },
    { id: 'u_ext_nw_step', name: 'NW Rear Step Wall', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 13.50, x2: 14.33, z1: 0.00, z2: 2.83, y1: Y_MAIN_CLG, y2: Y1_REAR,
      openings: [
        { a1: 0.83, a2: 1.83, y1: 18.48, y2: 21.48 }, // 1030 Master Ensuite step window
      ] },
    { id: 'u_ext_nw_rear', name: 'NW Rear Wall (Master Ensuite)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 0.00, z2: 0.83, x1: 13.50, x2: 26.17, y1: Y_MAIN_CLG, y2: Y1_REAR,
      openings: [
        { a1: 19.61, a2: 24.61, y1: 17.98, y2: 21.48 }, // 5036SG over tub
      ] },
    { id: 'u_ext_north_rear', name: 'North HZ5 Wall (Rear/Mid)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 25.33, x2: 26.17, z1: 0.83, z2: 28.83, y1: Y_MAIN_CLG, y2: Y1_REAR,
      openings: [
        { a1: 15.50, a2: 17.50, y1: Y0 + 3.5, y2: Y0 + HDR }, // 2036 Bed 2 West
        { a1: 22.50, a2: 24.50, y1: Y0 + 3.5, y2: Y0 + HDR }, // 2036 Bed 2 East
      ] },
    { id: 'u_ext_north_front', name: 'North HZ5 Wall (Bed 3 Front)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 25.33, x2: 26.17, z1: 28.83, z2: 36.50, y1: Y_MAIN_CLG, y2: Y1_FRONT },
    { id: 'u_ext_south_rear', name: 'South HZ5 Wall (Rear/Stair)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 0.00, x2: 0.83, z1: 2.00, z2: 28.83, y1: Y_MAIN_CLG, y2: Y1_REAR,
      openings: [
        { a1: 18.33, a2: 20.33, y1: Y0 + 3.5, y2: Y0 + HDR },     // 2036 Laundry
        { a1: 23.00, a2: 27.00, y1: Y_MAIN_CLG, y2: 16.32 },     // 4050SG Mid-landing Stairwell (upper half)
      ] },
    { id: 'u_ext_south_front', name: 'South HZ5 Wall (Front Bath)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 0.00, x2: 0.83, z1: 28.83, z2: 34.83, y1: Y_MAIN_CLG, y2: Y1_FRONT },
    { id: 'u_ext_se_front', name: 'SE Front Wall (Front Bath, 5" Cantilever)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 34.00, z2: 34.83, x1: 0.00, x2: 10.58, y1: Y_MAIN_CLG, y2: Y1_FRONT,
      openings: [
        { a1: 3.63, a2: 6.13, y1: 18.48, y2: 22.48 }, // 2640SG Front Bath (4'-0"..8'-0" AFF)
      ] },
    { id: 'u_ext_ne_step', name: 'NE Front Bump Step Wall', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 9.75, x2: 10.58, z1: 34.00, z2: 36.50, y1: Y_MAIN_CLG, y2: Y1_FRONT },
    { id: 'u_ext_ne_front', name: 'NE Front Bump Wall (Bed 3)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 35.67, z2: 36.50, x1: 9.75, x2: 26.17, y1: Y_MAIN_CLG, y2: Y1_FRONT,
      openings: [
        { a1: 13.63, a2: 22.25, y1: Y0 + 2.0, y2: Y0 + 8.0 }, // 8'-7.5" bay window opening centered on 17.94'
      ] },

    // Bed 3 Front Bay Window Box (projecting 1'-6" East past NE front wall to z=38.00, dark charcoal per user request)
    { id: 'u_bay_south', name: 'Bed 3 Bay Window South Cheek', unit: 'Main', kind: 'charcoalTrim',
      axis: 'z', x1: 13.63, x2: 14.30, z1: 36.50, z2: 38.00, y1: Y0 + 0.0, y2: Y1_FRONT },
    { id: 'u_bay_north', name: 'Bed 3 Bay Window North Cheek', unit: 'Main', kind: 'charcoalTrim',
      axis: 'z', x1: 21.58, x2: 22.25, z1: 36.50, z2: 38.00, y1: Y0 + 0.0, y2: Y1_FRONT },
    { id: 'u_bay_east', name: 'Bed 3 Bay Window Front Wall (2× 3260)', unit: 'Main', kind: 'charcoalTrim',
      axis: 'x', z1: 37.33, z2: 38.00, x1: 13.63, x2: 22.25, y1: Y0 + 0.0, y2: Y1_FRONT,
      openings: [
        { a1: 14.59, a2: 17.76, y1: Y0 + 2.0, y2: Y0 + 8.0 }, // 3260 Left
        { a1: 18.13, a2: 21.30, y1: Y0 + 2.0, y2: Y0 + 8.0 }, // 3260 Right (4.5" mullion)
      ] },

    // --- INTERIOR DRYWALL PARTITIONS ---
    { id: 'u_int_spine_rear', name: 'Upper Spine Wall (Rear/Mid)', unit: 'Main', kind: 'interior',
      axis: 'z', x1: 14.00, x2: 14.33, z1: 0.83, z2: 28.83, y1: Y0, y2: Y1_REAR,
      openings: [
        { a1: 4.80, a2: 7.63, y1: Y0, y2: Y0 + 6.67 },   // 21068 Master Ensuite
        { a1: 11.40, a2: 13.40, y1: Y0, y2: Y0 + 6.67 }, // 2068 WIC
        { a1: 22.40, a2: 24.40, y1: Y0, y2: Y0 + 6.67 }, // 2068 Bed 2
        { a1: 26.00, a2: 28.00, y1: Y0, y2: Y0 + 6.67 }, // 2068 Bed 3
      ] },
    { id: 'u_int_spine_front', name: 'Upper Spine Wall (Front Linen/Bed 3)', unit: 'Main', kind: 'interior',
      axis: 'z', x1: 14.00, x2: 14.33, z1: 28.83, z2: 35.67, y1: Y0, y2: Y1_FRONT },
    { id: 'u_int_ens_wic', name: 'Ensuite / WIC Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 9.17, z2: 9.50, x1: 14.33, x2: 25.33, y1: Y0, y2: Y1_REAR },
    { id: 'u_int_wic_bed2', name: 'WIC / Bed 2 Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 14.58, z2: 14.92, x1: 14.33, x2: 25.33, y1: Y0, y2: Y1_REAR },
    { id: 'u_int_bed2_bed3', name: 'Bed 2 / Bed 3 Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 24.92, z2: 25.29, x1: 14.33, x2: 25.33, y1: Y0, y2: Y1_REAR },
    { id: 'u_int_master_laun', name: 'Master / Laundry Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 15.08, z2: 15.42, x1: 0.83, x2: 10.50, y1: Y0, y2: Y1_REAR },
    { id: 'u_int_laun_east', name: 'Laundry Hall Wall', unit: 'Main', kind: 'interior',
      axis: 'z', x1: 10.17, x2: 10.50, z1: 15.42, z2: 21.00, y1: Y0, y2: Y1_REAR,
      openings: [
        { a1: 16.80, a2: 18.80, y1: Y0, y2: Y0 + 6.67 }, // 2068 Laundry
      ] },
    { id: 'u_int_laun_stair', name: 'Laundry / Stairwell Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 21.00, z2: 21.33, x1: 0.83, x2: 10.50, y1: Y0, y2: Y1_REAR },
    { id: 'u_int_stair_mid', name: 'Stairwell Center Divider Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 24.42, z2: 25.29, x1: 5.50, x2: 10.50, y1: Y0, y2: Y1_REAR },
    { id: 'u_int_stair_bath', name: 'Stairwell / Front Bath Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 28.42, z2: 28.83, x1: 0.83, x2: 14.00, y1: Y0, y2: Y1_FRONT,
      openings: [
        { a1: 8.50, a2: 11.33, y1: Y0, y2: Y0 + 6.67 }, // 21068 Front Bath
      ] },
    { id: 'u_int_bath_linen', name: 'Front Bath / AC Linen Closet Wall', unit: 'Main', kind: 'interior',
      axis: 'z', x1: 11.58, x2: 11.92, z1: 28.83, z2: 34.00, y1: Y0, y2: Y1_FRONT },
    { id: 'u_int_linen_front', name: 'Front Linen Return Wall', unit: 'Main', kind: 'interior',
      axis: 'x', z1: 34.00, z2: 34.33, x1: 10.58, x2: 14.00, y1: Y0, y2: Y1_FRONT },
  ],

  // 3. DOORS (Exterior Master balcony slider + white 2-panel shaker interior doors)
  doors: [
    { id: 'u_door_balcony', name: 'Master Rear Balcony Doors', callout: '2670SG + 2×2670SG + 2670SG', unit: 'Main',
      type: 'slider', x1: 1.50, x2: 11.50, z: 2.42, sillY: Y0, height: 7.0, activeSide: 'right', slideDir: -1,
      swingNote: '10\'-0" × 7\'-0" glazed door group to 13\'-6" × 6\'-6" SW rear balcony (IMG_10, IMG_69)' },
    { id: 'u_door_ensuite', name: 'Master Ensuite Door', callout: '21068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior', width: 2.83, height: 6.67, sillY: Y0,
      hinge: [14.17, 4.80], closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'White 2-panel shaker, swings inward to Master Ensuite' },
    { id: 'u_door_wic', name: 'WIC Door', callout: '2068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior', width: 2.00, height: 6.67, sillY: Y0,
      hinge: [14.17, 13.40], closedAngle: Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'White 2-panel shaker, swings inward to WIC' },
    { id: 'u_door_laundry', name: 'Laundry Door', callout: '2068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior', width: 2.00, height: 6.67, sillY: Y0,
      hinge: [10.33, 18.80], closedAngle: Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'White 2-panel shaker, swings inward to Laundry' },
    { id: 'u_door_bed2', name: 'Bedroom 2 Door', callout: '2068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior', width: 2.00, height: 6.67, sillY: Y0,
      hinge: [14.17, 24.40], closedAngle: Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'White 2-panel shaker, swings inward to Bed 2' },
    { id: 'u_door_bed3', name: 'Bedroom 3 Door', callout: '2068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior', width: 2.00, height: 6.67, sillY: Y0,
      hinge: [14.17, 26.00], closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'White 2-panel shaker, swings inward to Bed 3' },
    { id: 'u_door_bath', name: 'Front Bathroom Door', callout: '21068', unit: 'Main',
      type: 'interior', leafMat: 'doorInterior', width: 2.83, height: 6.67, sillY: Y0,
      hinge: [11.33, 28.62], closedAngle: Math.PI, swingDelta: -Math.PI / 2,
      swingNote: 'White 2-panel shaker, swings inward to Front Bathroom' },
  ],

  // 4. WINDOWS (Dual-tone charcoal ext / white int w/ colonial muntin grids on ALL Main House windows)
  windows: [
    { id: 'u_win_ensuite_w', name: 'Master Ensuite Rear Window', model: '5036SG', unit: 'Main',
      axis: 'x', x1: 19.61, x2: 24.61, z: 0.42, sillY: 17.98, height: 3.50, wallSide: 'rear',
      panes: 2, grids: true, gridCols: 2, gridRows: 2, note: 'Tempered glass over freestanding oval tub (IMG_65)' },
    { id: 'u_win_ensuite_step', name: 'Master Ensuite Step Window', model: '1030', unit: 'Main',
      axis: 'z', z1: 0.83, z2: 1.83, x: 13.915, sillY: 18.48, height: 3.00, wallSide: 'left',
      panes: 1, grids: true, gridCols: 1, gridRows: 2, note: '1\'-0" × 3\'-0" shower step window facing South over SW balcony' },
    { id: 'u_win_bed2_n1', name: 'Bedroom 2 North Window (West)', model: '2036', unit: 'Main',
      axis: 'z', z1: 15.50, z2: 17.50, x: 25.75, sillY: Y0 + 3.5, height: 3.5, wallSide: 'right',
      panes: 1, grids: true, gridCols: 2, gridRows: 2, note: 'HZ5 FRR side wall, 2\'-0" × 3\'-6"' },
    { id: 'u_win_bed2_n2', name: 'Bedroom 2 North Window (East)', model: '2036', unit: 'Main',
      axis: 'z', z1: 22.50, z2: 24.50, x: 25.75, sillY: Y0 + 3.5, height: 3.5, wallSide: 'right',
      panes: 1, grids: true, gridCols: 2, gridRows: 2, note: 'HZ5 FRR side wall, 2\'-0" × 3\'-6"' },
    { id: 'u_win_laundry_s', name: 'Laundry South Window', model: '2036', unit: 'Main',
      axis: 'z', z1: 18.33, z2: 20.33, x: 0.42, sillY: Y0 + 3.5, height: 3.5, wallSide: 'left',
      panes: 1, grids: true, gridCols: 2, gridRows: 2, note: 'HZ5 FRR side wall, 2\'-0" × 3\'-6"' },
    { id: 'u_win_stair_s', name: 'Stairwell South Window', model: '4050SG', unit: 'Main',
      axis: 'z', z1: 23.00, z2: 27.00, x: 0.42, sillY: 11.32, height: 5.00, wallSide: 'left',
      panes: 2, grids: true, gridCols: 2, gridRows: 2, tempered: false, note: 'Tempered safety glass illuminating mid-landing (Y=11.32..16.32)' },
    { id: 'u_win_bath_e', name: 'Front Bathroom East Window', model: '2640SG', unit: 'Main',
      axis: 'x', x1: 3.63, x2: 6.13, z: 34.42, sillY: 18.48, height: 4.00, wallSide: 'front',
      panes: 1, grids: true, gridCols: 2, gridRows: 2, note: '2\'-6" × 4\'-0" frosted privacy glass (Y=18.48..22.48, IMG_74)' },
    { id: 'u_win_bay_l', name: 'Bed 3 Bay Window (Left)', model: '3260', unit: 'Main',
      axis: 'x', x1: 14.59, x2: 17.76, z: 37.66, sillY: Y0 + 2.0, height: 6.0, wallSide: 'front',
      panes: 1, grids: true, gridCols: 2, gridRows: 3, note: '3\'-2" × 6\'-0" over 24" AFF bay window seat (IMG_72)' },
    { id: 'u_win_bay_r', name: 'Bed 3 Bay Window (Right)', model: '3260', unit: 'Main',
      axis: 'x', x1: 18.13, x2: 21.30, z: 37.66, sillY: Y0 + 2.0, height: 6.0, wallSide: 'front',
      panes: 1, grids: true, gridCols: 2, gridRows: 3, note: '3\'-2" × 6\'-0" over 24" AFF bay window seat (IMG_72)' },
  ],

  // 5. STAIR (Closed-riser pale oak U-turn stair Upper → Rooftop Deck, 15R total enclosed in drywall shaft)
  stairs: [
    { id: 'u_stair_roof_lower', name: 'Upper → Rooftop Stair (Lower 5R)', unit: 'Main',
      axis: 'x', direction: -1, xStart: 8.50, z1: 25.29, z2: 28.42,
      yStart: Y0, yEnd: MID_LAND_Y, risers: 5, treadRun: 0.75,
      treadMat: 'stairOak', riserMat: 'stairRiser', railSide: 'none' },
    { id: 'u_stair_roof_upper', name: 'Upper → Rooftop Stair (Upper 10R)', unit: 'Main',
      axis: 'x', direction: 1, xStart: 5.42, z1: 21.33, z2: 24.42,
      yStart: MID_LAND_Y, yEnd: Y_ROOF, risers: 10, treadRun: 0.66,
      treadMat: 'stairOak', riserMat: 'stairRiser', railSide: 'none' },
  ],

  // 6. RAILINGS (SW Rear Balcony: FROSTED translucent privacy glass in matte black frame — IMG_10!)
  railings: [
    { id: 'u_rail_rear_balcony', kind: 'glassGuard', glassMat: 'balconyGlass', frameless: false,
      isDeck: true, height: 3.5, y: Y0 - 0.17,
      pts: [[0.10, 1.90], [0.10, -4.40], [13.40, -4.40], [13.40, 1.90]] },
  ],

  // 7. BUILT-INS (Master Ensuite IMG_65–68, Front Bath IMG_74, Laundry, Bed 3 Bay Seat IMG_72)
  builtIns: [
    // Master Ensuite accent wall tile panels (warm greige-taupe matte large-format)
    { id: 'u_ens_wall_vanity', label: 'Master Ensuite Vanity Accent Wall Tile', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 14.33, x2: 25.33, y1: Y0, y2: Y1_REAR, z1: 9.09, z2: 9.17, shadow: false },
    { id: 'u_ens_wall_north', label: 'Master Ensuite North Wall Tile', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 25.25, x2: 25.33, y1: Y0, y2: Y1_REAR, z1: 0.83, z2: 9.09, shadow: false },
    // Master Ensuite Shower Tile Panel notched around 1030 step window (z=0.83..1.83, y=18.48..21.48)
    { id: 'u_ens_wall_shower_low', label: 'Master Ensuite Shower Tile (Below 1030)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 14.33, x2: 14.41, y1: Y0, y2: 18.48, z1: 0.83, z2: 1.83, shadow: false },
    { id: 'u_ens_wall_shower_hdr', label: 'Master Ensuite Shower Tile (Above 1030)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 14.33, x2: 14.41, y1: 21.48, y2: Y1_REAR, z1: 0.83, z2: 1.83, shadow: false },
    { id: 'u_ens_wall_shower_e', label: 'Master Ensuite Shower Tile (East of 1030)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 14.33, x2: 14.41, y1: Y0, y2: Y1_REAR, z1: 1.83, z2: 4.10, shadow: false },
    { id: 'u_ens_wall_west_low', label: 'Master Ensuite West Tile (Below 5036SG)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 14.33, x2: 25.33, y1: Y0, y2: 17.98, z1: 0.83, z2: 0.91, shadow: false },
    { id: 'u_ens_wall_west_l', label: 'Master Ensuite West Tile (Left of 5036SG)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 14.33, x2: 19.61, y1: 17.98, y2: Y1_REAR, z1: 0.83, z2: 0.91, shadow: false },
    { id: 'u_ens_wall_west_r', label: 'Master Ensuite West Tile (Right of 5036SG)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 24.61, x2: 25.33, y1: 17.98, y2: Y1_REAR, z1: 0.83, z2: 0.91, shadow: false },
    { id: 'u_ens_wall_west_hdr', label: 'Master Ensuite West Tile (Above 5036SG)', unit: 'Main',
      kind: 'boxTrim', material: 'masterBathWall', x1: 19.61, x2: 24.61, y1: 21.48, y2: Y1_REAR, z1: 0.83, z2: 0.91, shadow: false },

    // Master Ensuite dual-sink greige slab vanity w/ makeup station bridge + white quartz top
    { id: 'u_ens_vanity_l', label: 'Master Ensuite Vanity (Left Sink)', unit: 'Main',
      kind: 'vanity', baseMat: 'masterVanity', topMat: 'counterQuartz',
      x1: 15.30, x2: 18.20, z1: 7.05, z2: 9.08, y1: Y0, height: 2.9 },
    { id: 'u_ens_makeup_top', label: 'Master Ensuite Makeup Counter', unit: 'Main',
      kind: 'boxTrim', material: 'counterQuartz',
      x1: 18.20, x2: 20.30, z1: 7.05, z2: 9.08, y1: Y0 + 2.72, y2: Y0 + 2.90 },
    { id: 'u_ens_vanity_r', label: 'Master Ensuite Vanity (Right Sink)', unit: 'Main',
      kind: 'vanity', baseMat: 'masterVanity', topMat: 'counterQuartz',
      x1: 20.30, x2: 23.20, z1: 7.05, z2: 9.08, y1: Y0, height: 2.9 },

    // Master Ensuite freestanding white oval tub under 5036SG window
    { id: 'u_ens_tub', label: 'Master Ensuite Freestanding Soaking Tub', unit: 'Main',
      kind: 'bathtub', shape: 'oval', x1: 19.00, x2: 24.40, z1: 1.05, z2: 3.45, y1: Y0, height: 2.0 },

    // Master Ensuite corner frameless shower (54"×39")
    { id: 'u_ens_shower', label: 'Master Ensuite Corner Shower (54"×39")', unit: 'Main',
      kind: 'shower', panMat: 'ceramicWhite',
      x1: 14.33, x2: 18.83, z1: 0.83, z2: 4.08, glassZ: 4.08, y1: Y0 },
    { id: 'u_ens_shower_side_glass', label: 'Master Ensuite Shower Glass Return', unit: 'Main',
      kind: 'boxTrim', material: 'showerGlass', noEdge: true, shadow: false,
      x1: 18.79, x2: 18.85, z1: 0.83, z2: 4.08, y1: Y0 + 0.22, y2: Y0 + 7.0 },

    // Master Ensuite toilet
    { id: 'u_ens_toilet', label: 'Master Ensuite Toilet', unit: 'Main',
      kind: 'toilet', x: 24.15, z: 7.90, y1: Y0, rotY: Math.PI / 2 },

    // Front Bathroom (IMG_74): greige vanity, glossy white stacked tub surround, toilet
    { id: 'u_bath_tub', label: 'Front Bathroom Tub (32"×62")', unit: 'Main',
      kind: 'bathtub', x1: 0.85, x2: 3.50, z1: 28.90, z2: 33.95, y1: Y0, height: 1.85 },
    { id: 'u_bath_tub_wall_w', label: 'Front Bath Glossy White Tub Tile (South)', unit: 'Main',
      kind: 'boxTrim', material: 'tileBath', x1: 0.83, x2: 0.91, y1: Y0, y2: Y0 + 7.5, z1: 28.83, z2: 34.00, shadow: false },
    { id: 'u_bath_tub_wall_n', label: 'Front Bath Glossy White Tub Tile (West)', unit: 'Main',
      kind: 'boxTrim', material: 'tileBath', x1: 0.83, x2: 3.60, y1: Y0, y2: Y0 + 7.5, z1: 28.83, z2: 28.91, shadow: false },
    { id: 'u_bath_toilet', label: 'Front Bathroom Toilet', unit: 'Main',
      kind: 'toilet', x: 4.65, z: 32.85, y1: Y0, rotY: Math.PI / 2 },
    { id: 'u_bath_vanity', label: 'Front Bathroom Dual Vanity', unit: 'Main',
      kind: 'vanity', baseMat: 'masterVanity', topMat: 'counterQuartz',
      x1: 5.80, x2: 11.40, z1: 32.10, z2: 33.95, y1: Y0, height: 2.9 },

    // Laundry: Dryer, Washer, Sink Counter, Full-Height Cabinet
    { id: 'u_laun_dryer', label: 'Laundry Dryer', unit: 'Main',
      kind: 'appliance', x1: 1.05, x2: 3.35, z1: 15.50, z2: 17.90, y1: Y0, height: 3.1 },
    { id: 'u_laun_washer', label: 'Laundry Washer', unit: 'Main',
      kind: 'appliance', x1: 3.50, x2: 5.80, z1: 15.50, z2: 17.90, y1: Y0, height: 3.1 },
    { id: 'u_laun_sink', label: 'Laundry Sink Cabinet', unit: 'Main',
      kind: 'cabinetCounter', baseMat: 'cabinetWood', topMat: 'counterQuartz',
      x1: 5.95, x2: 8.50, z1: 15.50, z2: 17.70, y1: Y0, height: 3.0,
      sink: { x1: 6.55, x2: 7.90, z1: 15.95, z2: 17.25 } },
    { id: 'u_laun_cab', label: 'Laundry Full-Height Cabinet', unit: 'Main',
      kind: 'boxTrim', material: 'cabinetWood',
      x1: 8.55, x2: 10.10, z1: 15.50, z2: 17.70, y1: Y0, y2: Y0 + 7.5 },

    // Bed 3 Front Bay Window Seat @ 24" AFF (IMG_72)
    { id: 'u_bed3_winseat', label: 'Bed 3 Bay Window Seat (24" AFF)', unit: 'Main',
      kind: 'windowSeat', x1: 13.63, x2: 22.25, z1: 35.15, z2: 36.83, y1: Y0, height: 2.0 },

    // --- EXTERIOR WINDOW CASINGS (6" proud charcoal trim matching floor1_main.js) ---
    ...extCasingX('cas_u_ensuite_w', '5036SG Master Ensuite Window Casing', 19.61, 24.61, 17.98, 21.48, 0.00, -1),
    ...extCasingZ('cas_u_ensuite_step', '1030 Master Ensuite Step Window Casing', 0.83, 1.83, 18.48, 21.48, 13.50, -1),
    ...extCasingZ('cas_u_bed2_n1', '2036 Bed 2 West Window Casing', 15.50, 17.50, Y0 + 3.5, Y0 + HDR, 26.17, +1),
    ...extCasingZ('cas_u_bed2_n2', '2036 Bed 2 East Window Casing', 22.50, 24.50, Y0 + 3.5, Y0 + HDR, 26.17, +1),
    ...extCasingZ('cas_u_laundry_s', '2036 Laundry Window Casing', 18.33, 20.33, Y0 + 3.5, Y0 + HDR, 0.00, -1),
    ...extCasingZ('cas_u_stair_s', '4050SG Stairwell Window Casing', 23.00, 27.00, 11.32, 16.32, 0.00, -1),
    ...extCasingX('cas_u_bath_e', '2640SG Front Bath Window Casing', 3.63, 6.13, 18.48, 22.48, 34.83, +1),
    ...extCasingX('cas_u_bay_l', '3260 Bay Left Window Casing', 14.59, 17.76, Y0 + 2.0, Y0 + 8.0, 38.00, +1),
    ...extCasingX('cas_u_bay_r', '3260 Bay Right Window Casing', 18.13, 21.30, Y0 + 2.0, Y0 + 8.0, 38.00, +1),
  ],

  // 8. ROOM LABELS
  rooms: [
    { name: 'Master Bedroom', planDim: '13\'-2" × 12\'-3"', unit: 'Main', center: [7.4, 8.9], y: Y0 },
    { name: 'Master Ensuite', planDim: '11\'-0" × 8\'-4"', unit: 'Main', center: [19.8, 5.0], y: Y0 },
    { name: 'WIC', planDim: '11\'-0" × 5\'-1"', unit: 'Main', center: [19.8, 12.0], y: Y0 },
    { name: 'Laundry', planDim: '9\'-4" × 5\'-7"', unit: 'Main', center: [5.5, 18.2], y: Y0 },
    { name: 'Bedroom 2', planDim: '11\'-0" × 10\'-0"', unit: 'Main', center: [19.8, 19.9], y: Y0 },
    { name: 'Bedroom 3', planDim: '11\'-0" × 10\'-4"', unit: 'Main', center: [19.8, 30.8], y: Y0 },
    { name: 'Bathroom', planDim: '10\'-9" × 5\'-2"', unit: 'Main', center: [6.2, 31.4], y: Y0 },
  ],
};
