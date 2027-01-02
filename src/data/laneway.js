/**
 * 1 1/2-Storey Laneway House (LWH) — Main & Upper Floors
 * Derived from 008 WD July 31, 2019 (Sheets A1-A3 LWH, pages 10-12)
 * and verified against as-built photos IMG_07, IMG_08, IMG_40.
 *
 * World Frame (1.0 = 1'-0", right-handed Y-up):
 *   +X = True North (0.00 South clad, 18.58 W/lane North clad, 20.00 E bump North clad)
 *   +Z = True East / Garden (-55.58 West/Lane clad, -38.91 bump step, -33.08 East/Garden clad)
 *   +Y = Up (lwhAvgGrade=-0.90, lwhMainFloor=-0.23, lwhMainCeiling=7.77,
 *            lwhUpperFloor=8.77, lwh7FtLine=15.77, lwhRoofPeak=19.10)
 *
 * As-Built Photo Notes:
 *   - NO enclosed garage & NO garage door (open North crushed-gravel pad in site.js).
 *   - 100% staggered HardieShingle shake (`exteriorHardie`) + low `charcoalTrim` skirt band.
 *   - ALL LWH windows are gridless charcoal frames (`grids: false`).
 *   - Yard entry door (`5068SG`): near-black espresso (`lwhEntryDoor`, #211f1e).
 *   - Storage door (`3068`): dark metal (`fireDoor`, `charcoalTrim`).
 *   - Interior palette INFERRED from Basement Legal Suite (0 confirmed LWH interior photos).
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.lwhMainFloor;      // -0.23' (EL. 203.17')
const Y1 = L.lwhMainCeiling;    //  7.77' (EL. 211.17', 8'-0" clear)
const Y_MID = Y0 + 4.50;        //  4.27' (mid-landing between 7+7 risers)
const Y_SKIRT_TOP = Y0 + 0.45;  //  0.22' (~1.12' above grade / ~0.97' above apron)
const YU = L.lwhUpperFloor;     //  8.77' (EL. 212.17', 9'-0" F-F)
const Y_WALL_BOT = Y0 - 0.50;   // -0.73' (meets foundation/apron cleanly)

// Helper for crisp 6" exterior charcoal window/door trim casings proud of shake cladding
function extCasingX(id, label, x1, x2, y1, y2, zFace, outSign, cw = 0.24, proud = 0.09) {
  const zA = outSign > 0 ? zFace - 0.02 : zFace - proud;
  const zB = outSign > 0 ? zFace + proud : zFace + 0.02;
  return [
    { id: `${id}_l`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: x1 - cw, x2: x1, y1: y1 - cw, y2: y2 + cw, z1: zA, z2: zB },
    { id: `${id}_r`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: x2, x2: x2 + cw, y1: y1 - cw, y2: y2 + cw, z1: zA, z2: zB },
    { id: `${id}_t`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: x1, x2: x2, y1: y2, y2: y2 + cw, z1: zA, z2: zB },
    { id: `${id}_b`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: x1, x2: x2, y1: y1 - cw, y2: y1, z1: zA, z2: zB },
  ];
}

function extCasingZ(id, label, z1, z2, y1, y2, xFace, outSign, cw = 0.24, proud = 0.09) {
  const xA = outSign > 0 ? xFace - 0.02 : xFace - proud;
  const xB = outSign > 0 ? xFace + proud : xFace + 0.02;
  return [
    { id: `${id}_l`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y2 + cw, z1: z1 - cw, z2: z1 },
    { id: `${id}_r`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y2 + cw, z1: z2, z2: z2 + cw },
    { id: `${id}_t`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: xA, x2: xB, y1: y2, y2: y2 + cw, z1: z1, z2: z2 },
    { id: `${id}_b`, kind: 'boxTrim', label, unit: 'LWH', material: 'charcoalTrim', x1: xA, x2: xB, y1: y1 - cw, y2: y1, z1: z1, z2: z2 },
  ];
}

export const LANEWAY_MAIN = {
  id: 'lwh_main',
  name: 'Laneway House — Main Floor (A2 LWH)',
  shortName: 'LWH Main',
  building: 'lwh',
  baseElev: Y0,
  ceilingElev: Y1,
  topElev: YU,

  // =========================================================================
  // 1. FLOOR SLABS & EAST CONCRETE ENTRY APRON
  // =========================================================================
  slabs: [
    // West (Lane) section: 18'-7" × 16'-8" (309.7 sq ft)
    { id: 'lwh_m_slab_w', label: 'LWH Main West Slab (Living/Stair/Kitchen)', unit: 'LWH', material: 'bsmtFloor',
      x1: 0.00, x2: 18.58, z1: -55.58, z2: -38.91, yTop: Y0, thickness: 0.67 },
    // East (Garden) section: 20'-0" × 5'-10" (116.7 sq ft, incl. 1'-5" North bump)
    { id: 'lwh_m_slab_e', label: 'LWH Main East Slab (Dining/Closet/Storage)', unit: 'LWH', material: 'bsmtFloor',
      x1: 0.00, x2: 20.00, z1: -38.91, z2: -33.08, yTop: Y0, thickness: 0.67 },
    // Exterior broom-finish concrete apron outside East entry & Storage doors (IMG_07/IMG_40)
    { id: 'lwh_m_apron_e', label: 'LWH East Concrete Entry Apron', unit: 'LWH', material: 'concrete', isDeck: true,
      x1: 1.00, x2: 19.00, z1: -33.08, z2: -29.50, yTop: L.lwhAvgGrade + 0.15, thickness: 0.35 },
    // Mid-stair landing between Flight 1 (7R) and Flight 2 (7R)
    { id: 'lwh_m_stair_land', label: 'LWH Stair Mid-Landing (7R)', unit: 'LWH', material: 'stairOak',
      x1: 14.55, x2: 17.73, z1: -54.77, z2: -51.60, yTop: Y_MID, thickness: 0.50 },
  ],

  // =========================================================================
  // 2. EXTERIOR WALLS (100% HardieShingle Shake), CHARCOAL SKIRT & PARTITIONS
  // =========================================================================
  walls: [
    // --- West (Lane) exterior wall (Z = -55.58..-54.77) ---
    {
      id: 'lwh_m_ext_w', name: 'LWH Main West (Lane) Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -55.58, z2: -54.77, x1: 0.00, x2: 18.58, y1: Y_WALL_BOT, y2: YU + 0.25,
      openings: [
        // 6040 Living window (6'-0" × 4'-0", sill 2'-8", head 6'-8")
        { id: 'op_lwh_w_6040', a1: 2.33, a2: 8.33, y1: Y0 + 2.67, y2: Y0 + 6.67 },
        // 2030SG Stair window (2'-0" × 3'-0", high landing per IMG_08)
        { id: 'op_lwh_w_2030', a1: 15.25, a2: 17.25, y1: Y0 + 6.17, y2: Y0 + 9.17 },
      ],
    },
    // --- East (Garden) exterior wall (Z = -33.92..-33.08) ---
    {
      id: 'lwh_m_ext_e', name: 'LWH Main East (Garden) Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -33.92, z2: -33.08, x1: 0.00, x2: 20.00, y1: Y_WALL_BOT, y2: YU,
      openings: [
        // 1640SG South sidelite window (1'-6" × 4'-0", sill 2'-8")
        { id: 'op_lwh_e_1640s', a1: 1.25, a2: 2.75, y1: Y0 + 2.67, y2: Y0 + 6.67 },
        // 5068SG Entry door assembly (3'-0" door + flanking 1'-0" sidelites)
        { id: 'op_lwh_e_5068', a1: 2.83, a2: 7.83, y1: Y0, y2: Y0 + 6.67 },
        // 1640SG North sidelite window (1'-6" × 4'-0", sill 2'-8")
        { id: 'op_lwh_e_1640n', a1: 7.91, a2: 9.41, y1: Y0 + 2.67, y2: Y0 + 6.67 },
        // 3068 Storage metal exterior door (3'-0" × 6'-8")
        { id: 'op_lwh_e_3068', a1: 14.35, a2: 17.35, y1: Y0, y2: Y0 + 6.67 },
      ],
    },
    // --- South (1-hr FRR HZ5) exterior wall (X = 0.00..0.81) ---
    {
      id: 'lwh_m_ext_s', name: 'LWH Main South FRR Wall (HZ5)', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 0.00, x2: 0.81, z1: -54.77, z2: -33.92, y1: Y_WALL_BOT, y2: YU,
      openings: [
        // 5010SG Living high clerestory (5'-0" × 1'-0", sill 6'-6", head 7'-6")
        { id: 'op_lwh_s_5010', a1: -53.75, a2: -48.75, y1: Y0 + 6.50, y2: Y0 + 7.50 },
        // 2040SG Dining window (2'-0" × 4'-0", sill 2'-8", head 6'-8")
        { id: 'op_lwh_s_2040', a1: -37.92, a2: -35.92, y1: Y0 + 2.67, y2: Y0 + 6.67 },
      ],
    },
    // --- North-West exterior wall (X = 17.73..18.58, West 16'-8" depth) ---
    {
      id: 'lwh_m_ext_nw', name: 'LWH Main North-West Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 17.73, x2: 18.58, z1: -54.77, z2: -38.91, y1: Y_WALL_BOT, y2: YU,
      openings: [
        // 4015 Frosted Kitchen sink window (4'-0" × 1'-3", sill 3'-6", head 4'-9")
        { id: 'op_lwh_n_4015', a1: -44.04, a2: -40.04, y1: Y0 + 3.50, y2: Y0 + 4.75 },
      ],
    },
    // --- East 1'-5" North bump return wall (Z = -38.91..-38.12) ---
    {
      id: 'lwh_m_ext_nbump_ret', name: 'LWH North Bump Return Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -38.91, z2: -38.12, x1: 17.73, x2: 20.00, y1: Y_WALL_BOT, y2: YU,
    },
    // --- North-East bump exterior wall (X = 19.15..20.00, East 5'-10" depth) ---
    {
      id: 'lwh_m_ext_ne', name: 'LWH Main North-East Bump Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 19.15, x2: 20.00, z1: -38.12, z2: -33.92, y1: Y_WALL_BOT, y2: YU,
    },

    // --- Low Charcoal Foundation Skirt Band (~0.8' visible around base, IMG_07/IMG_08/IMG_40) ---
    {
      id: 'lwh_skirt_w', name: 'LWH West Charcoal Skirt Trim', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'x', z1: -55.66, z2: -55.58, x1: -0.08, x2: 18.66, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP,
    },
    {
      id: 'lwh_skirt_s', name: 'LWH South Charcoal Skirt Trim', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'z', x1: -0.08, x2: 0.00, z1: -55.58, z2: -33.00, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP,
    },
    {
      id: 'lwh_skirt_nw', name: 'LWH North-West Charcoal Skirt Trim', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'z', x1: 18.58, x2: 18.66, z1: -55.58, z2: -38.91, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP,
    },
    {
      id: 'lwh_skirt_nbump', name: 'LWH North Bump Return Skirt Trim', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'x', z1: -38.99, z2: -38.91, x1: 18.58, x2: 20.08, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP,
    },
    {
      id: 'lwh_skirt_ne', name: 'LWH North-East Charcoal Skirt Trim', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'z', x1: 20.00, x2: 20.08, z1: -38.91, z2: -33.00, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP,
    },
    {
      id: 'lwh_skirt_e', name: 'LWH East Charcoal Skirt Trim', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'x', z1: -33.08, z2: -33.00, x1: 0.00, x2: 20.08, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP,
      openings: [
        { id: 'op_skirt_entry', a1: 2.83, a2: 7.83, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP },
        { id: 'op_skirt_stor', a1: 14.35, a2: 17.35, y1: L.lwhAvgGrade - 0.15, y2: Y_SKIRT_TOP },
      ],
    },

    // --- Perimeter Dark Charcoal Belly Band wrapping ALL sides of LWH (Y1..YU) ---
    { id: 'lwh_belly_w', name: 'LWH West Belly Band (Charcoal)', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'x', z1: -55.68, z2: -55.56, x1: -0.09, x2: 18.67, y1: Y1, y2: YU },
    { id: 'lwh_belly_s', name: 'LWH South Belly Band (Charcoal)', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'z', x1: -0.09, x2: 0.03, z1: -55.68, z2: -32.98, y1: Y1, y2: YU },
    { id: 'lwh_belly_nw', name: 'LWH North-West Belly Band (Charcoal)', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'z', x1: 18.55, x2: 18.67, z1: -55.68, z2: -38.91, y1: Y1, y2: YU },
    { id: 'lwh_belly_nbump', name: 'LWH North Bump Return Belly Band (Charcoal)', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'x', z1: -39.01, z2: -38.89, x1: 18.55, x2: 20.09, y1: Y1, y2: YU },
    { id: 'lwh_belly_ne', name: 'LWH North-East Belly Band (Charcoal)', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'z', x1: 19.97, x2: 20.09, z1: -39.01, z2: -32.98, y1: Y1, y2: YU },
    { id: 'lwh_belly_e', name: 'LWH East Belly Band (Charcoal)', kind: 'charcoalTrim', unit: 'LWH',
      axis: 'x', z1: -33.10, z2: -32.98, x1: -0.09, x2: 20.09, y1: Y1, y2: YU },

    // --- Interior Partitions (bsmtWall inferred palette) ---
    // Storage West wall (separates exterior Storage 6'-6"×4'-2" from Kitchen)
    {
      id: 'lwh_m_int_stor_w', name: 'LWH Storage West Wall (FRR)', kind: 'bsmtWall', unit: 'LWH',
      axis: 'x', z1: -38.50, z2: -38.12, x1: 12.25, x2: 19.15, y1: Y0, y2: Y1,
    },
    // Storage South / Dining Closet East dividing wall
    {
      id: 'lwh_m_int_stor_s', name: 'LWH Storage / Closet Wall', kind: 'bsmtWall', unit: 'LWH',
      axis: 'z', x1: 12.25, x2: 12.63, z1: -38.50, z2: -33.92, y1: Y0, y2: Y1,
    },
    // Dining Closet North wall (closes back behind Kitchen range)
    {
      id: 'lwh_m_int_cl_n', name: 'LWH Dining Closet Back Wall', kind: 'bsmtWall', unit: 'LWH',
      axis: 'x', z1: -39.15, z2: -38.80, x1: 9.55, x2: 12.25, y1: Y0, y2: Y1,
    },
    // Dining Closet West wall w/ 3068 closet door facing Dining
    {
      id: 'lwh_m_int_cl_w', name: 'LWH Dining Closet Front Wall', kind: 'bsmtWall', unit: 'LWH',
      axis: 'z', x1: 9.55, x2: 9.88, z1: -38.80, z2: -33.92, y1: Y0, y2: Y1,
      openings: [
        { id: 'op_lwh_cl_3068', a1: -37.20, a2: -34.20, y1: Y0, y2: Y0 + 6.67 },
      ],
    },
    // Low stair/HWT enclosure wall separating HWT alcove from Living
    {
      id: 'lwh_m_int_hwt', name: 'LWH Stair / HWT Alcove Partition', kind: 'bsmtWall', unit: 'LWH',
      axis: 'z', x1: 14.22, x2: 14.55, z1: -51.60, z2: -46.60, y1: Y0, y2: Y1,
    },
  ],

  // =========================================================================
  // 3. DOORS (Entry 5068SG, Storage Metal 3068, Dining Closet 3068)
  // =========================================================================
  doors: [
    // East Garden Entry Door (5068SG center 3'-0"×6'-8" dark espresso leaf + flanking sidelites)
    {
      id: 'DL-E1', name: 'LWH Yard Entry Door (5068SG)', unit: 'LWH', type: 'exteriorEntry',
      callout: '5068SG Entry w/ Flanking Sidelites (Espresso #211f1e)',
      leafMat: 'lwhEntryDoor',
      hinge: [3.83, -33.50], width: 3.00, height: 6.67, sillY: Y0, thickness: 0.167,
      closedAngle: 0, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (-Z) into Dining; flanked by 1\'-0" glazed sidelites',
    },
    // East-North Storage Exterior Metal Door (3068)
    {
      id: 'DL-E2', name: 'LWH Storage Metal Door (3068)', unit: 'LWH', type: 'fireDoor',
      callout: '3068 Exterior Metal Storage Door (Dark Charcoal)',
      leafMat: 'charcoalTrim',
      hinge: [17.35, -33.45], width: 3.00, height: 6.67, sillY: Y0, thickness: 0.167,
      closedAngle: Math.PI, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (+Z) onto East concrete apron beside AC condenser',
    },
    // Dining Closet Interior Door (3068)
    {
      id: 'DL-C1', name: 'LWH Dining Closet Door (3068)', unit: 'LWH', type: 'interior',
      callout: '3068 White Shaker Closet Door',
      hinge: [9.72, -37.20], width: 3.00, height: 6.67, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'Swings outward (-X) into Dining',
    },
  ],

  // =========================================================================
  // 4. WINDOWS (ALL Gridless Charcoal Frames — grids: false per IMG_07/IMG_08!)
  // =========================================================================
  windows: [
    // West (Lane) Living 6040
    { id: 'WL-W1', name: 'LWH Living Lane Window', unit: 'LWH', model: '6040 (Gridless)',
      wallSide: 'rear', axis: 'x', z: -55.18, x1: 2.33, x2: 8.33, sillY: Y0 + 2.67, height: 4.00,
      panes: 2, casement: true, grids: false, note: '6\'-0" × 4\'-0", sill 2\'-8", head 6\'-8" (IMG_08)' },
    // West (Lane) Stair 2030SG
    { id: 'WL-W2', name: 'LWH Stair Lane Window', unit: 'LWH', model: '2030SG (Gridless)',
      wallSide: 'rear', axis: 'x', z: -55.18, x1: 15.25, x2: 17.25, sillY: Y0 + 6.17, height: 3.00,
      panes: 1, casement: true, grids: false, tempered: true, note: '2\'-0" × 3\'-0" mid-stair landing window (IMG_08)' },
    // South (FRR HZ5) Living 5010SG high clerestory
    { id: 'WL-S1', name: 'LWH Living Clerestory Window', unit: 'LWH', model: '5010SG (Gridless)',
      wallSide: 'left', axis: 'z', x: 0.41, z1: -53.75, z2: -48.75, sillY: Y0 + 6.50, height: 1.00,
      panes: 1, casement: false, grids: false, tempered: true, note: '5\'-0" × 1\'-0" high FRR clerestory, sill 6\'-6"' },
    // South (FRR HZ5) Dining 2040SG
    { id: 'WL-S2', name: 'LWH Dining South Window', unit: 'LWH', model: '2040SG (Gridless)',
      wallSide: 'left', axis: 'z', x: 0.41, z1: -37.92, z2: -35.92, sillY: Y0 + 2.67, height: 4.00,
      panes: 1, casement: true, grids: false, tempered: true, note: '2\'-0" × 4\'-0" FRR safety glass, sill 2\'-8"' },
    // North Kitchen sink 4015 frosted
    { id: 'WL-N1', name: 'LWH Kitchen Sink Window (Frosted)', unit: 'LWH', model: '4015 Frosted (Gridless)',
      wallSide: 'right', axis: 'z', x: 18.15, z1: -44.04, z2: -40.04, sillY: Y0 + 3.50, height: 1.25,
      panes: 1, casement: false, grids: false, tempered: true, note: '4\'-0" × 1\'-3" frosted sink backsplash window, sill 3\'-6"' },
    // East Entry Flanking 1'-0" Door Sidelites (inside 5068SG frame)
    { id: 'WL-ESL1', name: 'LWH Entry Left Sidelite', unit: 'LWH', model: '1068SG Sidelite',
      wallSide: 'front', axis: 'x', z: -33.50, x1: 2.83, x2: 3.83, sillY: Y0, height: 6.67,
      panes: 1, casement: false, grids: false, tempered: true, note: '1\'-0" × 6\'-8" entry door sidelite' },
    { id: 'WL-ESL2', name: 'LWH Entry Right Sidelite', unit: 'LWH', model: '1068SG Sidelite',
      wallSide: 'front', axis: 'x', z: -33.50, x1: 6.83, x2: 7.83, sillY: Y0, height: 6.67,
      panes: 1, casement: false, grids: false, tempered: true, note: '1\'-0" × 6\'-8" entry door sidelite' },
    // East (Garden) Flanking 1640SG Sidelite Windows
    { id: 'WL-E1', name: 'LWH Entry South Sidelite Window', unit: 'LWH', model: '1640SG (Gridless)',
      wallSide: 'front', axis: 'x', z: -33.50, x1: 1.25, x2: 2.75, sillY: Y0 + 2.67, height: 4.00,
      panes: 1, casement: true, grids: false, tempered: true, note: '1\'-6" × 4\'-0" flanking 5068SG entry' },
    { id: 'WL-E2', name: 'LWH Entry North Sidelite Window', unit: 'LWH', model: '1640SG (Gridless)',
      wallSide: 'front', axis: 'x', z: -33.50, x1: 7.91, x2: 9.41, sillY: Y0 + 2.67, height: 4.00,
      panes: 1, casement: true, grids: false, tempered: true, note: '1\'-6" × 4\'-0" flanking 5068SG entry' },
  ],

  // =========================================================================
  // 5. STAIRS (14 Risers Total: 7R + Mid-Landing + 7R, Closed Pale Oak)
  // =========================================================================
  stairs: [
    { id: 'lwh_stair_1', name: 'LWH Stair Flight 1 (7R, West→North)', unit: 'LWH',
      axis: 'x', xStart: 9.75, z1: -54.75, z2: -51.60, treadRun: 0.80, risers: 7,
      yStart: Y0, yEnd: Y_MID, direction: +1, railSide: 'right', fullRail: true,
      treadMat: 'stairOak', riserMat: 'stairRiser' },
    { id: 'lwh_stair_2', name: 'LWH Stair Flight 2 (7R, North→East)', unit: 'LWH',
      axis: 'z', x1: 14.55, x2: 17.73, zStart: -51.60, treadRun: 0.8333, risers: 7,
      yStart: Y_MID, yEnd: YU, direction: +1, railSide: 'left', fullRail: true,
      treadMat: 'stairOak', riserMat: 'stairRiser' },
  ],

  // =========================================================================
  // 6. RAILINGS
  // =========================================================================
  railings: [],

  // =========================================================================
  // 7. BUILT-INS (L-Kitchen White Shaker / Quartz, Appliances, HWT, Carrier AC)
  // =========================================================================
  builtIns: [
    // Kitchen East leg (along Storage wall, holds range & dishwasher)
    { id: 'lwh_kit_e', kind: 'cabinetCounter', label: 'LWH Kitchen East Counter (White Shaker)', unit: 'LWH',
      baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 9.95, x2: 15.65, z1: -40.55, z2: -38.52, y1: Y0, height: 3.00 },
    // Kitchen North leg (under 4015 frosted sink window)
    { id: 'lwh_kit_n', kind: 'cabinetCounter', label: 'LWH Kitchen Sink Counter (Quartz)', unit: 'LWH',
      baseMat: 'bsmtKitchen', topMat: 'quartzWaterfall',
      x1: 15.65, x2: 17.73, z1: -44.65, z2: -38.52, y1: Y0, height: 3.00,
      sink: { x1: 16.05, x2: 17.35, z1: -42.95, z2: -41.15 } },
    // Stainless steel appliances
    { id: 'lwh_range', kind: 'appliance', label: 'LWH 4-Burner Range (SS)', unit: 'LWH',
      x1: 10.65, x2: 13.15, z1: -40.65, z2: -38.55, y1: Y0, height: 3.05 },
    { id: 'lwh_dw', kind: 'appliance', label: 'LWH Dishwasher (SS)', unit: 'LWH',
      x1: 13.30, x2: 15.30, z1: -40.58, z2: -38.55, y1: Y0, height: 2.90 },
    { id: 'lwh_fridge', kind: 'appliance', label: 'LWH 24" Refrigerator (SS)', unit: 'LWH',
      x1: 15.55, x2: 17.70, z1: -46.80, z2: -44.70, y1: Y0, height: 5.80 },
    // Small electric HWT tucked under Stair Flight 2
    { id: 'lwh_hwt', kind: 'cylinder', label: 'LWH Electric Hot Water Tank', unit: 'LWH',
      x: 16.10, z: -48.20, radius: 0.85, y1: Y0, height: 3.80 },
    // Carrier heat-pump condenser outside East Storage/Entry wall (IMG_07/IMG_40)
    { id: 'lwh_ac', kind: 'acCondenser', label: 'LWH Carrier Heat Pump Condenser', unit: 'LWH',
      x1: 11.40, x2: 13.80, z1: -32.75, z2: -31.05, y1: L.lwhAvgGrade + 0.15, height: 2.50 },
    // Exterior decorative charcoal trim casings (6" flat proud) — Main Floor (9 openings)
    ...extCasingX('cas_lwh_w1', 'WL-W1 Living Window Casing', 2.33, 8.33, Y0 + 2.67, Y0 + 6.67, -55.58, -1),
    ...extCasingX('cas_lwh_w2', 'WL-W2 Stair Window Casing', 15.25, 17.25, Y0 + 6.17, Y0 + 9.17, -55.58, -1),
    ...extCasingX('cas_lwh_e1', 'WL-E1 Sidelite Window Casing', 1.25, 2.75, Y0 + 2.67, Y0 + 6.67, -33.08, +1),
    ...extCasingX('cas_lwh_entry', 'DL-E1+ESL1/2 Entry Door Casing', 2.83, 7.83, Y0, Y0 + 6.67, -33.08, +1),
    ...extCasingX('cas_lwh_e2', 'WL-E2 Sidelite Window Casing', 7.91, 9.41, Y0 + 2.67, Y0 + 6.67, -33.08, +1),
    ...extCasingX('cas_lwh_stor', 'DL-E2 Storage Door Casing', 14.35, 17.35, Y0, Y0 + 6.67, -33.08, +1),
    ...extCasingZ('cas_lwh_n1', 'WL-N1 Kitchen Window Casing', -44.04, -40.04, Y0 + 3.50, Y0 + 4.75, 18.58, +1),
    ...extCasingZ('cas_lwh_s1', 'WL-S1 Clerestory Window Casing', -53.75, -48.75, Y0 + 6.50, Y0 + 7.50, 0.00, -1),
    ...extCasingZ('cas_lwh_s2', 'WL-S2 Dining Window Casing', -37.92, -35.92, Y0 + 2.67, Y0 + 6.67, 0.00, -1),
  ],

  // =========================================================================
  // 8. ROOM METADATA & LABELS
  // =========================================================================
  rooms: [
    { id: 'lwh_living', name: 'LWH Living', unit: 'LWH', planDim: '13\'-7" × 12\'-6"', center: [7.0, -47.8], y: Y0, ceilingClear: '8\'-0"' },
    { id: 'lwh_dining', name: 'LWH Dining', unit: 'LWH', planDim: '9\'-0" × 8\'-3"', center: [5.2, -37.6], y: Y0, ceilingClear: '8\'-0"' },
    { id: 'lwh_kitchen', name: 'LWH Kitchen', unit: 'LWH', planDim: '7\'-10" × 7\'-10"', center: [13.5, -42.5], y: Y0, ceilingClear: '8\'-0"' },
    { id: 'lwh_storage', name: 'LWH Storage', unit: 'LWH', planDim: '6\'-6" × 4\'-2"', center: [15.9, -36.0], y: Y0, ceilingClear: '8\'-0"' },
  ],
};

export const LANEWAY_UPPER = {
  id: 'lwh_upper',
  name: 'Laneway House — Upper Floor (A2 LWH)',
  shortName: 'LWH Upper',
  building: 'lwh',
  baseElev: YU,
  ceilingElev: L.lwh7FtLine,
  topElev: L.lwhRoofPeak,

  // =========================================================================
  // 1. FLOOR SLABS, RECESSED WEST DECK & DORMER BAYS
  //    (Main footprint 18'-7" × 16'-0" split cleanly around stair opening)
  // =========================================================================
  slabs: [
    // Bedroom + West Shed Dormer main floor (clear of stair opening)
    { id: 'lwh_u_slab_bed', label: 'LWH Upper Bedroom Slab', unit: 'LWH', material: 'bsmtFloor',
      x1: 0.00, x2: 9.90, z1: -52.42, z2: -39.58, yTop: YU, thickness: 1.00 },
    // Under-height floor pocket between stair flights
    { id: 'lwh_u_slab_mid', label: 'LWH Upper Stair Pocket Slab', unit: 'LWH', material: 'bsmtFloor',
      x1: 9.90, x2: 14.55, z1: -51.60, z2: -46.60, yTop: YU, thickness: 1.00 },
    // Upper Landing / Linen Nook / Ensuite Hall
    { id: 'lwh_u_slab_hall', label: 'LWH Upper Landing & Hall Slab', unit: 'LWH', material: 'bsmtFloor',
      x1: 9.90, x2: 18.58, z1: -46.60, z2: -39.58, yTop: YU, thickness: 1.00 },
    // East Gable Dormer Bay (6'-11" × 3'-5" over Ensuite tub alcove)
    { id: 'lwh_u_slab_edorm', label: 'LWH East Gable Dormer Slab (Ensuite)', unit: 'LWH', material: 'tileBath',
      x1: 8.30, x2: 15.25, z1: -39.58, z2: -33.08, yTop: YU, thickness: 1.00 },
  ],

  // =========================================================================
  // 2. GABLE KNEE/SIDE WALLS (Tucked Inside 8.5:12 Roof) + DORMER WALLS
  //    Main ridge runs N-S at Z = -44.33, peak 19.10, slope 8.5:12
  //    Roof height at Z=-49.08 / -39.58 is 15.74' (safely above YU+6.5 = 15.27')
  // =========================================================================
  walls: [
    // --- South (1-hr FRR HZ5) Upper Walls ---
    {
      id: 'lwh_u_ext_s_mid', name: 'LWH Upper South Wall (Bedroom)', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 0.00, x2: 0.81, z1: -49.08, z2: -39.58, y1: YU, y2: YU + 6.50,
      openings: [
        // 3020SG Bedroom South window (3'-0" × 2'-0")
        { id: 'op_lwh_u_s_3020', a1: -45.83, a2: -42.83, y1: YU + 3.00, y2: YU + 5.00 },
      ],
    },
    { id: 'lwh_u_ext_s_knee_w', name: 'LWH Upper South West Knee Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 0.00, x2: 0.81, z1: -52.42, z2: -49.08, y1: YU, y2: YU + 4.40 },
    { id: 'lwh_u_ext_s_deck', name: 'LWH Upper South Deck Cheek Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 0.00, x2: 0.81, z1: -55.58, z2: -52.42, y1: YU, y2: YU + 2.42 },

    // --- North Upper Walls ---
    {
      id: 'lwh_u_ext_n_mid', name: 'LWH Upper North Gable Wall (Stair)', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 17.73, x2: 18.58, z1: -49.08, z2: -39.58, y1: YU, y2: YU + 6.50,
      openings: [
        // 2030SG Stair upper landing window (2'-0" × 3'-0", IMG_08 & p11 North elev)
        { id: 'op_lwh_u_n_2030', a1: -45.35, a2: -43.35, y1: YU + 3.00, y2: YU + 6.00 },
      ],
    },
    { id: 'lwh_u_ext_n_knee_w', name: 'LWH Upper North West Knee Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 17.73, x2: 18.58, z1: -55.58, z2: -49.08, y1: YU, y2: YU + 2.42 },

    // --- West (Lane) Low Eave Wall behind Stair ---
    { id: 'lwh_u_ext_w_stair', name: 'LWH Upper West Stair Eave Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -55.58, z2: -54.77, x1: 9.90, x2: 17.73, y1: YU, y2: YU + 2.42 },

    // --- West Shed Dormer (Bedroom w/ 2-panel horizontal slider window per IMG_08 photo override) ---
    {
      id: 'lwh_u_wdorm_front', name: 'LWH West Shed Dormer Front Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -53.15, z2: -52.42, x1: 0.81, x2: 9.90, y1: YU, y2: YU + 8.31,
      openings: [
        // 6040 2-panel horizontal slider window (photo override IMG_08 — no deck patio door!)
        { id: 'op_lwh_u_6040', a1: 2.33, a2: 8.33, y1: YU + 2.50, y2: YU + 6.30 },
      ],
    },
    { id: 'lwh_u_deck_cheek_n', name: 'LWH Upper North Deck Cheek Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 9.90, x2: 10.65, z1: -55.58, z2: -52.42, y1: YU, y2: YU + 2.42 },
    { id: 'lwh_u_wdorm_cheek_n', name: 'LWH West Shed Dormer North Cheek', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 9.90, x2: 10.65, z1: -52.42, z2: -49.08, y1: YU, y2: YU + 8.31 },

    // --- East Main Knee Walls (flanking East Gable Dormer) ---
    { id: 'lwh_u_ext_e_s', name: 'LWH Upper East South Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -40.35, z2: -39.58, x1: 0.81, x2: 8.30, y1: YU, y2: YU + 6.30 },
    { id: 'lwh_u_ext_e_n', name: 'LWH Upper East North Wall', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -40.35, z2: -39.58, x1: 15.25, x2: 17.73, y1: YU, y2: YU + 6.30 },

    // --- East Gable Dormer (Ensuite Tub Bay, 8:12 gable) ---
    { id: 'lwh_u_edorm_s', name: 'LWH East Dormer South Cheek', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 8.30, x2: 9.10, z1: -39.58, z2: -33.92, y1: YU, y2: YU + 8.01 },
    { id: 'lwh_u_edorm_n', name: 'LWH East Dormer North Cheek', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'z', x1: 14.45, x2: 15.25, z1: -39.58, z2: -33.92, y1: YU, y2: YU + 8.01 },
    {
      id: 'lwh_u_edorm_e', name: 'LWH East Dormer End Wall (Ensuite)', kind: 'exteriorHardie', unit: 'LWH',
      axis: 'x', z1: -33.92, z2: -33.08, x1: 8.30, x2: 15.25, y1: YU, y2: YU + 8.01,
      openings: [
        // 3020SG frosted Ensuite window above tub (3'-0" × 2'-0", IMG_07)
        { id: 'op_lwh_u_e_3020', a1: 10.28, a2: 13.28, y1: YU + 4.65, y2: YU + 6.65 },
      ],
    },

    // --- Interior Partition (Bedroom / Ensuite Divider w/ 2068 door) ---
    {
      id: 'lwh_u_int_ens', name: 'LWH Ensuite Partition Wall', kind: 'bsmtWall', unit: 'LWH',
      axis: 'x', z1: -42.10, z2: -41.78, x1: 0.81, x2: 15.15, y1: YU, y2: YU + 7.00,
      openings: [
        { id: 'op_lwh_ens_2068', a1: 11.40, a2: 13.40, y1: YU, y2: YU + 6.67 },
      ],
    },
  ],

  // =========================================================================
  // 3. DOORS (Ensuite 2068; West dormer uses horizontal slider window per IMG_08)
  // =========================================================================
  doors: [
    // Ensuite Interior Door (2068)
    {
      id: 'DL-U2', name: 'LWH Ensuite Door (2068)', unit: 'LWH', type: 'interior',
      callout: '2068 White Shaker Door',
      hinge: [13.40, -41.94], width: 2.00, height: 6.67, sillY: YU, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (+Z) into Ensuite, clear of vanity & toilet',
    },
  ],

  // =========================================================================
  // 4. WINDOWS (ALL Gridless Charcoal Frames — grids: false)
  // =========================================================================
  windows: [
    // West Shed Dormer 2-panel horizontal slider (photo override IMG_08)
    { id: 'WL-U0', name: 'LWH West Dormer Slider Window', unit: 'LWH', model: '6040 (Gridless)',
      wallSide: 'rear', axis: 'x', z: -52.78, x1: 2.33, x2: 8.33, sillY: YU + 2.50, height: 3.80,
      panes: 2, casement: true, grids: false, tempered: true, note: '2-panel horizontal slider per IMG_08 (no recessed deck)' },
    // South Bedroom 3020SG
    { id: 'WL-U1', name: 'LWH Bedroom South Window', unit: 'LWH', model: '3020SG (Gridless)',
      wallSide: 'left', axis: 'z', x: 0.41, z1: -45.83, z2: -42.83, sillY: YU + 3.00, height: 2.00,
      panes: 1, casement: true, grids: false, tempered: true, note: '3\'-0" × 2\'-0" FRR safety glass' },
    // North Stair Upper Landing 2030SG (IMG_08 & p11 North elev)
    { id: 'WL-U2', name: 'LWH Stair Upper North Window', unit: 'LWH', model: '2030SG (Gridless)',
      wallSide: 'right', axis: 'z', x: 18.15, z1: -45.35, z2: -43.35, sillY: YU + 3.00, height: 3.00,
      panes: 1, casement: true, grids: false, tempered: true, note: '2\'-0" × 3\'-0" North gable stair landing window (IMG_08)' },
    // East Gable Dormer Ensuite 3020SG Frosted (2-panel slider w/ center mullion, IMG_07)
    { id: 'WL-U3', name: 'LWH Ensuite Dormer Window (Frosted)', unit: 'LWH', model: '3020SG Frosted (Gridless)',
      wallSide: 'front', axis: 'x', z: -33.50, x1: 10.28, x2: 13.28, sillY: YU + 4.65, height: 2.00,
      panes: 2, casement: true, grids: false, tempered: true, note: '3\'-0" × 2\'-0" frosted 2-panel slider w/ center mullion (IMG_07)' },
  ],

  // =========================================================================
  // 5. STAIRS (Upper flight resides in LANEWAY_MAIN)
  // =========================================================================
  stairs: [],

  // =========================================================================
  // 6. RAILINGS (Interior Stairwell Guard; exterior West deck railing removed per IMG_08)
  // =========================================================================
  railings: [
    // Interior guardrail around upper stairwell opening
    { id: 'lwh_u_stair_rail', kind: 'pickets',
      pts: [[10.30, -46.65], [14.55, -46.65], [14.55, -51.60]], y: YU, height: 3.00 },
  ],

  // =========================================================================
  // 7. BUILT-INS (Ensuite Tub/Tile/Vanity/WC + Bedroom Linen Nook)
  // =========================================================================
  builtIns: [
    // Ensuite alcove tub/shower in East gable dormer
    { id: 'lwh_ens_tub', kind: 'bathtub', label: 'LWH Ensuite Alcove Tub/Shower', unit: 'LWH',
      x1: 9.20, x2: 14.30, z1: -36.50, z2: -33.98, y1: YU, height: 1.75 },
    // Glossy white stacked tub wall tile panels (left & right dormer cheeks)
    { id: 'lwh_ens_tile_s', kind: 'boxTrim', label: 'LWH Tub Surround Tile (South)', unit: 'LWH',
      material: 'tileBath', noEdge: true, shadow: false,
      x1: 9.15, x2: 9.22, z1: -36.55, z2: -33.92, y1: YU + 1.75, y2: YU + 6.00 },
    { id: 'lwh_ens_tile_n', kind: 'boxTrim', label: 'LWH Tub Surround Tile (North)', unit: 'LWH',
      material: 'tileBath', noEdge: true, shadow: false,
      x1: 14.28, x2: 14.35, z1: -36.55, z2: -33.92, y1: YU + 1.75, y2: YU + 6.00 },
    // Ensuite vanity (greige masterVanity + quartz)
    { id: 'lwh_ens_vanity', kind: 'vanity', label: 'LWH Ensuite Vanity (Greige)', unit: 'LWH',
      baseMat: 'masterVanity', topMat: 'quartzWaterfall',
      x1: 9.18, x2: 11.00, z1: -41.70, z2: -39.10, y1: YU, height: 2.83 },
    // Ensuite toilet (tank against South cheek wall x=9.15, facing North +X)
    { id: 'lwh_ens_wc', kind: 'toilet', label: 'LWH Ensuite Water Closet', unit: 'LWH',
      x: 10.10, z: -37.90, y1: YU, rotY: 0 },
    // Bedroom linen nook (1'-1" deep built-in along stair hall)
    { id: 'lwh_bed_linen', kind: 'boxTrim', label: 'LWH Bedroom Linen Nook (1\'-1"×3\'-0")', unit: 'LWH',
      material: 'bsmtKitchen', x1: 10.80, x2: 13.80, z1: -46.40, z2: -45.32, y1: YU, y2: YU + 6.40 },
    // Exterior decorative charcoal trim casings (6" flat proud) — Upper Floor (4 openings)
    ...extCasingX('cas_lwh_u0', 'WL-U0 West Dormer Window Casing', 2.33, 8.33, YU + 2.50, YU + 6.30, -53.15, -1),
    ...extCasingX('cas_lwh_u3', 'WL-U3 Ensuite Dormer Window Casing', 10.28, 13.28, YU + 4.65, YU + 6.65, -33.08, +1),
    ...extCasingZ('cas_lwh_u2', 'WL-U2 Stair Upper Window Casing', -45.35, -43.35, YU + 3.00, YU + 6.00, 18.58, +1),
    ...extCasingZ('cas_lwh_u1', 'WL-U1 Bedroom South Window Casing', -45.83, -42.83, YU + 3.00, YU + 5.00, 0.00, -1),
  ],

  // =========================================================================
  // 8. ROOM METADATA & LABELS
  // =========================================================================
  rooms: [
    { id: 'lwh_bed', name: 'LWH Bedroom', unit: 'LWH', planDim: '9\'-6" × 10\'-11"', center: [5.4, -46.8], y: YU, ceilingClear: '7\'-0"–10\'-4"' },
    { id: 'lwh_ensuite', name: 'LWH Ensuite', unit: 'LWH', planDim: '5\'-3" × 7\'-7"', center: [11.8, -37.8], y: YU, ceilingClear: '7\'-0"–8\'-9"' },
  ],
};
