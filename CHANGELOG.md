# Changelog

All notable changes to `e-bernoulli/4365PA` are documented here.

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
