/**
 * FLOOR 3: MAIN HOUSE RECESSED ROOFTOP DECK, PARAPET, FRAMELESS GLASS & OPEN STAIRWELL
 * Authoritative sources: 008 WD July 31, 2019 (Sheets A3, A4, A5 — source/MAIN_ROOF_SPEC.json)
 * Rooftop Deck = +24.15' (EL. 227.55'), Parapet Top = +26.150', Cap = +26.483',
 * Glass Guard Top = +27.657' (42" above deck), Roof Peak = +30.563' (callout 30.55').
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.rooftopDeck;   // 24.15' (EL. 227.55')
const Y_PAR = 26.150;       // exact rearParapetShingleTopY (straight 9:12 from rear eave 23.403')
const Y_CAP = 26.483;       // exact rearParapetCapTopY (4" charcoal cap flashing)
const Y_RAIL_TOP = 27.657;  // exact sectionAARailTopY (42" HT. RAIL above deck)
const RAIL_H = +(Y_RAIL_TOP - Y_CAP).toFixed(3); // 1.174' above cap flashing

export const FLOOR3_ROOFTOP = {
  id: 'rooftop',
  name: 'Rooftop Deck & Open Stairwell (Sheet A3)',
  shortName: 'Roof Deck',
  building: 'main',
  baseElev: Y0,
  ceilingElev: L.roofPeak,
  topElev: L.roofPeak,

  // 1. L-SHAPED RECESSED ROOFTOP DECK (exact deckInnerEdgeXZ: S=3.167, N=23.000, SW=5.167, NW=3.167)
  slabs: [
    { id: 'r_deck_main', label: 'Rooftop Deck Main Zone', unit: 'Main', material: 'rooftopDeck', isDeck: true,
      x1: 3.167, x2: 23.000, z1: 5.167, z2: 20.80, yTop: Y0, thickness: 0.35 },
    { id: 'r_deck_nw_leg', label: 'Rooftop Deck NW Leg', unit: 'Main', material: 'rooftopDeck', isDeck: true,
      x1: 13.833, x2: 23.000, z1: 3.167, z2: 5.167, yTop: Y0, thickness: 0.35 },
    { id: 'r_deck_ne_leg', label: 'Rooftop Deck East Landing Leg', unit: 'Main', material: 'rooftopDeck', isDeck: true,
      x1: 12.02, x2: 23.000, z1: 20.80, z2: 24.42, yTop: Y0, thickness: 0.35 },
  ],

  // 2. SHAKE-CLAD LOW PARAPET WALLS (0.833' = 10" thick, outerShingleTopXZ -> deckInnerEdgeXZ, y2 = 26.150')
  //    NO invented 3.56'-tall stub bulkhead wall or flat cap at X=12.50!
  walls: [
    { id: 'r_par_south', name: 'Rooftop Parapet (South)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 2.333, x2: 3.167, z1: 4.333, z2: 25.940, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_sw', name: 'Rooftop Parapet (SW Rear)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 4.333, z2: 5.167, x1: 3.167, x2: 13.833, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_nw_step', name: 'Rooftop Parapet (NW Step)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 13.000, x2: 13.833, z1: 2.333, z2: 5.167, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_nw', name: 'Rooftop Parapet (NW Rear)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 2.333, z2: 3.167, x1: 13.833, x2: 23.833, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_north', name: 'Rooftop Parapet (North)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 23.000, x2: 23.833, z1: 3.167, z2: 26.313, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_ne', name: 'Rooftop Parapet / Flat Roof Curb (NE Front)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 24.440, z2: 26.313, x1: 8.207, x2: 23.000, y1: Y0 - 0.35, y2: Y_PAR },
  ],

  // 3. 3068SG FULL-LIGHT FIBREGLASS DOOR at South stairwell mid-landing (008 WD p05 Section A-A & p03 delta-1)
  //    X = 1.42..4.42 (3'-0" wide), sill Y = 17.53', rough height = 7.00' (head Y = 24.53')
  //    Covered by the 9:12 vaulted stairwell enclosure in roof.js (NOT sticking through a flat roof cap!)
  doors: [
    { id: 'r_door_bulkhead', name: 'Stairwell Landing Door', callout: '3068SG', unit: 'Main',
      type: 'exteriorEntry', leafMat: 'charcoalTrim', width: 3.00, height: 7.00, sillY: 17.53,
      hinge: [4.42, 24.42], closedAngle: Math.PI, swingDelta: Math.PI / 2,
      swingNote: '3\'-0" × 7\'-0" full-light fiberglass door at South stairwell mid-landing (X=1.42..4.42, sillY=17.53\', swinging North/out toward deck)' },
  ],

  windows: [],
  stairs: [],

  // 4. FRAMELESS GLASS GUARD (North/West/South only — East segment removed per user request)
  railings: [
    { id: 'r_rail_frameless', kind: 'glassGuard', glassMat: 'rooftopGlass', frameless: true,
      isDeck: true, height: RAIL_H, y: Y_CAP,
      pts: [
        [23.417, 24.50], [23.417, 2.75],
        [13.417, 2.75], [13.417, 4.75], [2.75, 4.75], [2.75, 20.80],
      ] },
  ],

  // 5. PARAPET CAP FLASHING (y1=26.150' -> y2=26.483') & 42" STAIRWELL PONY WALL (wet bar omitted as-built)
  builtIns: [
    { id: 'r_cap_south', label: 'Parapet Cap Flashing (South)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 2.273, x2: 3.227, z1: 4.273, z2: 25.940, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_sw', label: 'Parapet Cap Flashing (SW Rear)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 3.227, x2: 13.893, z1: 4.273, z2: 5.227, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_nw_step', label: 'Parapet Cap Flashing (NW Step)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 12.940, x2: 13.893, z1: 2.273, z2: 5.227, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_nw', label: 'Parapet Cap Flashing (NW Rear)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 13.893, x2: 23.893, z1: 2.273, z2: 3.227, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_north', label: 'Parapet Cap Flashing (North)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 22.940, x2: 23.893, z1: 3.227, z2: 26.313, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_ne', label: 'Parapet Cap Flashing (NE Front)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 8.147, x2: 22.940, z1: 24.380, z2: 26.313, y1: Y_PAR, y2: Y_CAP },

    // 42" (3.50') Stairwell Pony Wall (replaces fence, ends at X=11.85' in middle of rooftop; wet bar removed)
    { id: 'r_stair_pony_main', label: 'Rooftop Stairwell Pony Wall (42")', unit: 'Main',
      kind: 'boxTrim', material: 'exteriorHardie', x1: 3.25, x2: 11.85, z1: 20.95, z2: 21.45, y1: Y0, y2: Y0 + 3.50 },
    { id: 'r_stair_pony_cap', label: 'Rooftop Stairwell Pony Wall Cap', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 3.19, x2: 11.91, z1: 20.89, z2: 21.51, y1: Y0 + 3.50, y2: Y0 + 3.64 },
  ],

  // 6. ROOM LABELS
  rooms: [
    { name: 'Rooftop Deck', planDim: '19\'-10" × 15\'-8"', unit: 'Main', center: [13.5, 12.8], y: Y0 },
    { name: 'Open Stairwell', planDim: '3\'-11" wide · DN 15R', unit: 'Main', center: [7.5, 22.9], y: Y0 },
  ],
};
