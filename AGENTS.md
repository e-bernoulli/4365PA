# AGENTS.md — `e-bernoulli/4365PA`

Compact agent guide for the **4365 Prince Albert St, Vancouver, BC V5V 4J8** interactive 3D architectural web viewer.

## Authoritative Inputs (Local Only — Gitignored in `source/`)
- **Primary Drawings:** `source/4365_008_WD_July_31_19.pdf` (plotted `2019-07-31`, 15 Arch-D sheets: `p01–p09` Main House `A1–A9`, `p10–p15` Laneway House `A1–A6 LWH`).
- **Gap-Fill Drawings:** `4365_004_BP.pdf` and `4365_004_LWH_BP.pdf` (`2018-05-23`).
- **As-Built Color & Style Authority:** 87 construction/completed photos in `source/photos/` summarized in `source/STYLE_PALETTE.json` and `source/PHOTO_DISCREPANCIES.md`.
- **Privacy Rule:** Never commit `source/`, `dist/`, `renders/`, or `docs/verification/` to this public repository.

## Unified 3D World Frame (`1.0 unit = 1'-0"`, right-handed Y-up)
- `+X` = **True North** (South PL `-3.34'`, Main/LWH South cladding `0.00'`, Main North cladding `26.17'`, North PL `29.51'`).
- `+Z` = **True East / Front (Prince Albert St)** (Rear Lane PL `-58.58'`, LWH `-55.58..-33.08'`, Main NW `0.00'`, Main NE `36.50'`, Front East PL `61.36'`).
- `+Y` = **Up** (`0.00' = City Datum EL. 203.40'`).
  - Main: Basement `-4.86'`, Main `4.31'`, Upper `14.47'`, Rooftop Deck `24.15'`, Roof Peak `30.55'`.
  - LWH: Avg Grade `-0.90'`, Main `-0.23'`, Upper `8.77'`, Roof Peak `19.10'` (`20'-0"` above LWH avg grade).
- Geographic anchor: `49.24599, -123.08818` (`America/Vancouver`, dynamic `PST/PDT` via `getPacificUtcOffset`).

## Key Modules & Rules
- `src/data/`: `project.js`, `site.js`, `floor0_basement.js` (`basement`), `floor1_main.js` (`main`), `floor2_upper.js` (`upper`), `floor3_rooftop.js` (`rooftop`), `laneway.js` (`lwh_main`, `lwh_upper`).
- `src/engine/`: `materials.js`, `builder.js`, `roof.js` (`MainRoof` + `LwhRoof`), `solar.js`, `camera.js`, `measure.js`, `vehicle.js`.
- **Standalone Bundler Rule:** Use named `export const|let|var|function|class` ONLY (no `export default` or `export { ... }`). Keep `tools/build_standalone.py` `get_modules()` synced with every exported symbol.
- **No External Runtime CDNs:** Three.js is vendored locally in `vendor/three/three.module.min.js`.

## Verification Commands
```bash
python3 tools/verify_accuracy.py     # 20 dimensional/datum checks + syntax + export sync + sanity checks
python3 tools/build_standalone.py    # Outputs dist/4365_Prince_Albert_3D_Model.html
bash tools/capture_renders.sh        # Captures 10 headless WebGL views -> docs/verification/
```

## Approved Tolerances
- Envelope, setbacks, datums, roof peaks: `<= 1.0"`
- Major doors/windows: `<= 1.5"` (interior partitions `<= 2.0"`, built-ins `<= 3.0"`)
- PDF overlay registration: `<= 2.0"`
