# Build & Verification Workflow — `4365PA`

This repository was built end-to-end in a cloud workspace using pure-Python PDF parsing, automated photo-style auditing, parallel geometry authoring, and headless Chromium WebGL verification.

## Pipeline Overview
1. **PDF Vector Inspection & Overlay Rendering (`tools/`):**
   - `inspect_pdfs.py` — Parses unencrypted AutoCAD PDF streams and `/OC` layers from `008 WD` (`2019-07-31`).
   - `render_pdf_sheets.py` — Renders full-sheet PNGs and an index sheet using stdlib `zlib` + Pillow.
   - `extract_oc_and_crops.py` — Rotates portrait Main House sheets (`p01–p09`) 90° CCW so `+X` = North (right) and `+Z` = East/Front (bottom), exporting architectural line crops.
   - `render_pdf_overlays.py` — Generates the 6 lightweight pixel-registered overlays committed in `assets/overlays/` (`224 KB` total).
2. **Photo Style & As-Built Check:**
   - `make_contact_sheets.py` — Builds tiled contact sheets for all 87 site photos (`source/photos/`, gitignored).
   - Confirmed finishes and as-built deviations are recorded in `src/engine/materials.js` and `PROJECT.verificationLog` (`src/data/project.js`).
3. **Parametric 3D Architecture (`src/`):**
   - Main House (`floor0_basement.js`, `floor1_main.js`, `floor2_upper.js`, `floor3_rooftop.js`, `MainRoof` in `roof.js`).
   - Laneway House (`laneway.js`, `LwhRoof` in `roof.js`).
   - Fraserhood Site & 3×3 Context (`site.js`, `buildSite()` in `builder.js`).
4. **Verification & Delivery:**
   - `python3 tools/verify_accuracy.py` — Syntax, standalone export sync, material keys, wall opening bounds, and 20 key `008 WD` dimensional checks.
   - `python3 tools/build_standalone.py` — Bundles Three.js, modules, Tesla JSON, and 6 base64 overlays into `dist/4365_Prince_Albert_3D_Model.html`.
   - `bash tools/capture_renders.sh` — Captures 10 headless WebGL views under `docs/verification/` (gitignored).
   - GitHub Actions (`.github/workflows/ci-pages-release.yml`) runs `verify_accuracy.py` + `build_standalone.py`, deploys GitHub Pages from `main`, and publishes the standalone HTML artifact on `v*` tags.
