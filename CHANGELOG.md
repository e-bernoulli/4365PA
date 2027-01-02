# Changelog

All notable changes to `e-bernoulli/4365PA` are documented here.

## v1.3 — 2027-01-01
PDF-authoritative (`008 WD`) precision alignment pass across Main House & Laneway House:
- **Main House East:** Centered 2F bay window symmetrically on 1F front windows (`X = 17.94'`, `u_slab_bed3_bay` trimmed to `thickness: 0.16` so no wood leaks below the cedar soffit), kept the entire protruding bay box dark charcoal (soffits unchanged), upgraded front entry door `D1-ENTRY` to **42" wide (`3.50'`)** centered on `4.88'` (`CONFLICT-04`), refined front hip ridge (`zRidge = 26.75'`, `rx1..rx2 = 8.31..17.85'`).
- **Main House South & Casings:** Extended `W1-S1` (`Y0+0.50..Y0+7.50`, `7.00'` tall), shifted stairwell window `u_win_stair_s` `+1.66'` East (`24.33..28.33`), added 6" proud dark charcoal casings around all basement & upper windows (all 18), kept 2F West frosted glass railing locked.
- **Main House Rooftop (East Half) & Skylight:** Raised & enclosed East-half bulkhead walls (`y2 = 27.71'`) w/ roof cap, trimmed NE deck/parapet/glass to `z <= 24.92'`, rotated South hip `2'×4'` skylight 90° (`z = 28.50'`, `4'` along X slope).
- **Laneway House:** Raised East gable dormer flush w/ main ridge (`yPlate = 16.78'`, `yPeak = 19.10'`, `WL-U3` `sillY = 13.42'`), replaced flat East entry canopy w/ coplanar `8.5:12` sloped extension, raised West shed dormer (`yFront = 17.08'`, ridge `19.10'`), shifted West skylight (`x = 16.25'`), raised West stair window `WL-W2` (`sillY = 5.94'`, `lwh_m_ext_w` `y2 = YU+0.25'`), confirmed dark storage door (`DL-E2`), and added 6" dark charcoal casings to all 13 LWH exterior openings.
- **Header & QA:** Bumped header badge to `v1.3 · 008 WD`; `tools/verify_accuracy.py` expanded to **25 dimensional checks** (`0.00"`) + **638 sanity checks** (`0 errors`).

## v1.2 — 2026-12-31
Header badge alignment, Main House lower perimeter rim band, and vertical elevation PDF audit overlays:
- **Header Version Badge:** Updated `<span class="stage-pill">` in `index.html` and `PROJECT.stage`/`PROJECT.version` in `src/data/project.js` to `v1.2`.
- **Main House Basement↔1st Floor Dark Band:** Added continuous dark charcoal perimeter rim-joist trim (`f1_baseband_*`, `Y_BSMT_CLG..Y0`, `0.06'` proud of outer cladding) around all 4 sides of the Main House in `src/data/floor1_main.js`.
- **Vertical PDF Elevation Overlays (8 Sheets):** Extended `buildPdfOverlay` in `src/engine/builder.js` to support `orientation: 'vertical'`, `axis`, `planePos`, and optional `flipU` while reusing the existing ink-tint/opacity shader. Registered all 8 `008 WD` elevation overlays (`elevMainEast/West/North/South` and `elevLwhEast/West/North/South`) in `src/data/project.js`, added the 8 `Vertical Elevation Audits (008 WD)` buttons to `index.html`, and wired straight-on orthographic elevation audit mode (`audit_elev_*`) + clean restore in `src/main.js`.

## v1.1 — 2026-12-31
Full 8-elevation PDF + as-built photo audit fixes for Main House and Laneway House:
- **Main House Front Hip Roof & Rooftop Access:** Rebuilt the East front roof in `src/engine/roof.js` as a full-width `9:12` hipped roof rising to `ROOF PEAK` (`+30.55'`) that encloses the rooftop stair bulkhead (eliminating the protruding boxy tower), added the South slope `2'×4'` skylight, sloped South fireplace bump-out cap, 5 front eave brackets, 3 bay brackets, and lowered the rooftop glass guard behind the ridge.
- **Dark Trim, Bay Window & Perimeter Belly Bands:** Changed all window inner frames/muntins (`windowTrim`) and the deeper Bed 3 front bay window (`u_bay_*`) to dark charcoal (`#43474c`), added missing dark perimeter belly bands on Main House North/South sides and all around the LWH (`Y1..YU`).
- **Main House Rear Deck & Patio Door:** Removed the picket fence in front of the kitchen windows (`rail_nw_landing`), replaced the rear deck picket railings with 42" shake-clad pony walls w/ charcoal caps, kept frosted glass on the 2F rear balcony, and upgraded `D1-PATIO` (`4×2976SG`) to an animated 4-panel accordion bi-fold door (`bifold4`) that opens fully.
- **Laneway House (Photo Overrides):** Aligned West elevation to `LWHExt_IMG_08.jpg` (removed recessed deck pocket & railing, restored continuous West roof slope/soffit/fascia, replaced `6068SG` patio door with a `6040` 2-panel horizontal slider `WL-U0`), un-occluded North/South upper gable windows by raising `makeXGableWall`, added stepped `3'-0"` East entry overhang canopy, and added center mullion to East dormer `3020SG`.

## v1.0 — 2026-12-30
Initial public release of the interactive 3D architectural viewer for **4365 Prince Albert St, Vancouver, BC V5V 4J8**:
- Modeled full **Main House** (Basement w/ 2BR legal suite, Main Floor, Upper Floor w/ front bay & rear balcony, recessed L-shaped Rooftop Deck w/ vaulted stair bulkhead & 2'×4' skylight) and **1½-storey Laneway House** (Main, Upper w/ West 3:12 shed dormer, East 8:12 gable dormer, West slope skylight & recessed deck).
- Calibrated exterior and interior materials, procedural canvas textures, and as-built features from 87 real construction/completed photos (HardieShingle shake, honey cedar soffits, dual-tone gridded Main windows vs. gridless LWH windows, closed-riser oak stairs, frosted balcony / frameless rooftop glass rails, open crushed-gravel parking pad + motorized black vertical-slat sliding gate).
- Added 6 pixel-registered `008 WD` PDF audit overlays (`assets/overlays/`), dynamic Pacific-time NOAA solar simulator (`PDT`/`PST`), 3×3 Fraserhood neighborhood shadow massing, ESRI Topo/Satellite ground drape, 2-point 3D tape measure, WASD walkthrough, and Tesla Model Y scale reference.
- Resolved documented drawing/photo conflicts in `PROJECT.verificationLog` (`CONFLICT-01` roof overhang `1'-9"`, `CONFLICT-02` basement suite entry door `6'-8"`, `CONFLICT-03` photo overrides, `NOTE-01` no LWH garage, `NOTE-02` inferred LWH interior finishes, `NOTE-03` LWH South HZ5 wall).
- Added pure-Python PDF/overlay pipeline, `tools/verify_accuracy.py` (20 dimensional checks + 524 sanity checks), `tools/build_standalone.py`, portable Linux/macOS `tools/capture_renders.sh`, and GitHub Actions workflow deploying GitHub Pages and `v1.0` standalone HTML release asset.
