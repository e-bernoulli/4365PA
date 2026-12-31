/**
 * FLOOR 3: MAIN HOUSE RECESSED ROOFTOP DECK, SHAKE PARAPET, FRAMELESS GLASS & STAIR BULKHEAD
 * Authoritative sources: 008 WD July 31, 2019 (Sheet A3 Roof Deck Plan, Sheet A5 Section A-A)
 * & 87-photo as-built audit (IMG_11–IMG_14, IMG_85–IMG_87).
 * Rooftop Deck = +24.15' (EL. 227.55'), Bulkhead Wall Top = +31.15', Roof Peak = +30.55' (max 31.2').
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.rooftopDeck;   // 24.15' (EL. 227.55')
const Y_PAR = Y0 + 1.50;    // 25.65' (1'-6" shake-clad low parapet)
const Y_CAP = Y_PAR + 0.12; // 25.77' (0.12' charcoal cap flashing)
const Y_BH = Y0 + 5.70;      // 29.85' (bulkhead wall top; roof ridge peaks at L.roofPeak = 30.55')

export const FLOOR3_ROOFTOP = {
  id: 'rooftop',
  name: 'Rooftop Deck & Bulkhead (Sheet A3)',
  shortName: 'Roof Deck',
  building: 'main',
  baseElev: Y0,
  ceilingElev: L.roofPeak,
  topElev: L.roofPeak,

  // 1. L-SHAPED RECESSED ROOFTOP DECK (20'-8" × 16'-0" main + NW bump leg + NE bulkhead landing leg)
  slabs: [
    { id: 'r_deck_main', label: 'Rooftop Deck Main Zone (20\'-8" × 16\'-0")', unit: 'Main', material: 'rooftopDeck', isDeck: true,
      x1: 2.75, x2: 23.42, z1: 4.80, z2: 20.80, yTop: Y0, thickness: 0.35 },
    { id: 'r_deck_nw_leg', label: 'Rooftop Deck NW Leg (18\'-1 1/4" North Length)', unit: 'Main', material: 'rooftopDeck', isDeck: true,
      x1: 13.50, x2: 23.42, z1: 2.70, z2: 4.80, yTop: Y0, thickness: 0.35 },
    { id: 'r_deck_ne_leg', label: 'Rooftop Deck East Landing Leg', unit: 'Main', material: 'rooftopDeck', isDeck: true,
      x1: 12.50, x2: 23.42, z1: 20.80, z2: 25.00, yTop: Y0, thickness: 0.35 },
  ],

  // 2. SHAKE-CLAD LOW PARAPET WALLS (~1'-6") + STAIR BULKHEAD ENCLOSURE
  walls: [
    // Low perimeter parapet walls wrapping recessed L-shaped deck inside hip roof slopes
    { id: 'r_par_south', name: 'Rooftop Parapet (South)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 2.25, x2: 2.75, z1: 4.30, z2: 21.30, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_sw', name: 'Rooftop Parapet (SW Rear)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 4.30, z2: 4.80, x1: 2.75, x2: 13.50, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_nw_step', name: 'Rooftop Parapet (NW Step)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 13.00, x2: 13.50, z1: 2.20, z2: 4.80, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_nw', name: 'Rooftop Parapet (NW Rear)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 2.20, z2: 2.70, x1: 13.50, x2: 23.92, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_north', name: 'Rooftop Parapet (North)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 23.42, x2: 23.92, z1: 2.70, z2: 25.50, y1: Y0 - 0.35, y2: Y_PAR },
    { id: 'r_par_ne', name: 'Rooftop Parapet (NE Front)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 25.00, z2: 25.50, x1: 12.50, x2: 23.42, y1: Y0 - 0.35, y2: Y_PAR },

    // Vaulted Stair Bulkhead Enclosure wrapping stairwell landing opening (aligned w/ roof.js bulkhead roof)
    { id: 'r_bh_west', name: 'Stair Bulkhead West Wall', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 20.80, z2: 21.33, x1: 0.83, x2: 12.50, y1: Y0, y2: Y_BH },
    { id: 'r_bh_south', name: 'Stair Bulkhead South Wall', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 0.83, x2: 1.33, z1: 21.33, z2: 28.33, y1: Y0, y2: Y_BH },
    { id: 'r_bh_east', name: 'Stair Bulkhead East Wall', unit: 'Main', kind: 'exteriorHardie',
      axis: 'x', z1: 28.33, z2: 28.83, x1: 0.83, x2: 12.50, y1: Y0, y2: Y_BH },
    { id: 'r_bh_north', name: 'Stair Bulkhead North Wall (Deck Entry)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 12.00, x2: 12.50, z1: 21.33, z2: 24.45, y1: Y0, y2: Y0 + 6.18,
      openings: [
        { a1: 21.33, a2: 24.33, y1: Y0, y2: Y0 + 6.12 }, // 3068SG door trimmed to clear vaulted roof slope
      ] },
    { id: 'r_bh_north_east', name: 'Stair Bulkhead North Wall (East Return)', unit: 'Main', kind: 'exteriorHardie',
      axis: 'z', x1: 12.00, x2: 12.50, z1: 24.45, z2: 28.33, y1: Y0, y2: Y_BH },
  ],

  // 3. BULKHEAD EXTERIOR DOOR (3068SG full-light door opening onto rooftop deck)
  doors: [
    { id: 'r_door_bulkhead', name: 'Rooftop Bulkhead Door', callout: '3068SG', unit: 'Main',
      type: 'exteriorEntry', leafMat: 'charcoalTrim', width: 3.0, height: 6.12, sillY: Y0,
      hinge: [12.25, 21.33], closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: '3\'-0" full-light fiberglass door opening North onto rooftop deck (clears +30.55\' ridge)' },
  ],

  windows: [],
  stairs: [],

  // 4. CLEAR/SMOKED FRAMELESS GLASS RAILING (2.5' above parapet cap = ~4.1' total guard, IMG_11–IMG_13!)
  railings: [
    { id: 'r_rail_frameless', kind: 'glassGuard', glassMat: 'rooftopGlass', frameless: true,
      isDeck: true, height: 2.5, y: Y_CAP,
      pts: [
        [12.50, 25.25], [23.67, 25.25], [23.67, 2.45],
        [13.25, 2.45], [13.25, 4.55], [2.50, 4.55], [2.50, 20.80],
      ] },
  ],

  // 5. PARAPET CAP FLASHING & WET BAR / COUNTER (2×4 skylight sits on roof.js bulkhead roof)
  builtIns: [
    // Dark charcoal cap flashing atop shake-clad parapet (0.12' tall, 0.06' overhang each side)
    { id: 'r_cap_south', label: 'Parapet Cap Flashing (South)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 2.19, x2: 2.81, z1: 4.24, z2: 21.36, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_sw', label: 'Parapet Cap Flashing (SW Rear)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 2.81, x2: 13.56, z1: 4.24, z2: 4.86, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_nw_step', label: 'Parapet Cap Flashing (NW Step)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 12.94, x2: 13.56, z1: 2.14, z2: 4.86, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_nw', label: 'Parapet Cap Flashing (NW Rear)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 13.56, x2: 23.98, z1: 2.14, z2: 2.76, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_north', label: 'Parapet Cap Flashing (North)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 23.36, x2: 23.98, z1: 2.76, z2: 25.56, y1: Y_PAR, y2: Y_CAP },
    { id: 'r_cap_ne', label: 'Parapet Cap Flashing (NE Front)', unit: 'Main',
      kind: 'boxTrim', material: 'charcoalFascia', x1: 12.44, x2: 23.36, z1: 24.94, z2: 25.56, y1: Y_PAR, y2: Y_CAP },

    // Wet BAR / Counter beside stair bulkhead (Sheet A3 p03)
    { id: 'r_wet_bar', label: 'Rooftop Wet Bar & Prep Sink', unit: 'Main',
      kind: 'cabinetCounter', baseMat: 'charcoalTrim', topMat: 'quartzWaterfall',
      x1: 2.85, x2: 11.85, z1: 18.80, z2: 20.80, y1: Y0, height: 3.0,
      sink: { x1: 10.20, x2: 11.40, z1: 19.25, z2: 20.35 } },
  ],

  // 6. ROOM LABELS
  rooms: [
    { name: 'Rooftop Deck', planDim: '20\'-8" × 16\'-0"', unit: 'Main', center: [13.5, 12.8], y: Y0 },
    { name: 'Stair Bulkhead', planDim: '11\'-8" × 8\'-0"', unit: 'Main', center: [6.7, 24.8], y: Y0 },
  ],
};
