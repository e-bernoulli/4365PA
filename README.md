# 4365 Prince Albert St — Interactive 3D Architectural Model

Interactive, zero-dependency WebGL 3D viewer of **4365 Prince Albert St, Vancouver, BC V5V 4J8**, featuring both the **Main House** (full basement with 2BR legal suite, main floor, upper floor, recessed L-shaped rooftop deck, and flared hip roof) and the **1½-storey Laneway House** (open crushed-gravel parking pad and motorized vertical-slat sliding gate — no enclosed garage).

- **Live Hosted Viewer:** https://e-bernoulli.github.io/4365PA/
- **Offline Single-File Bundle:** Download `4365_Prince_Albert_3D_Model.html` from the [Releases](https://github.com/e-bernoulli/4365PA/releases) page and open directly in any modern browser.

## Highlights
- **Authoritative Drawings:** Modeled from the July 31, 2019 working drawings (`008 WD`, Sheets `A1–A9` Main House & `A1–A6 LWH` Laneway House).
- **Photo-Calibrated Styling:** Exterior and interior PBR colors, procedural textures, railings, stairs, windows, and site finishes matched to 87 construction/completed site photos:
  - 100% embossed staggered HardieShingle shake (`#abaab0`) across both buildings with charcoal fascia/trim (`#424549`–`#45494e`) and honey cedar T&G soffits (`#9b6b3a`).
  - Rear 3-level stack: sunken concrete basement stairs → covered composite deck (`4×2976SG` bi-fold eclipse doors, black pickets) → 2nd-floor frosted glass balcony → rooftop frameless clear/smoked glass parapet guard.
  - Closed-riser pale white-oak stairs with matte black vertical pickets; dual-tone gridded Main House windows vs. gridless charcoal LWH windows.
  - Open rear parking pad with crushed charcoal gravel, concrete lane apron, EV charger, and matte black vertical-slat sliding gate.
- **Interactive Controls:**
  - Independent toggles for **Main House** and **Laneway House** (each with its own roof assembly and floor-by-floor visibility), floor peeler, horizontal section cut slider, X-Ray exterior shake, and WASD first-person walkthrough.
  - **24-Hour NOAA Solar Simulator** in Pacific Time (`PDT`/`PST`), calibrated to `49.24599° N, 123.08818° W` with 3×3 surrounding Fraserhood shadow-massing and optional live ESRI Street Map / Satellite ground drape.
  - **6 Pixel-Registered PDF Audit Overlays** (`A1 Site`, `A2 Basement`, `A2 Main`, `A3 Upper`, `A2 LWH Main`, `A2 LWH Upper`) with magenta/cyan/paper ink modes and a 2-point 3D tape measure.
  - Clickable doors, sliders, and windows with live callouts and swing clearance arcs, plus a to-scale Tesla Model Y parked on the rear gravel pad (toggleable to Prince Albert St curb).

## Local Development & Verification
Requires only Python 3.11+ and Node.js 20+ (no `npm install` needed; Three.js is vendored).

```bash
python3 serve.py                     # Opens local dev server
python3 tools/verify_accuracy.py     # Dimensional/datum/material/opening audit
python3 tools/build_standalone.py    # Builds dist/4365_Prince_Albert_3D_Model.html
bash tools/capture_renders.sh        # Captures 10 headless WebGL verification views
```

## Privacy & Repository Scope
Raw architectural PDFs, site photographs, built HTML bundles (`dist/`), and headless verification renders (`docs/verification/`) are intentionally excluded via `.gitignore` and never committed to this public repository.
