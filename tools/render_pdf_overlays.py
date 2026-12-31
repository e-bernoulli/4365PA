#!/usr/bin/env python3
"""
Render crisp, pixel-registered PDF Audit Overlay PNGs into assets/overlays/
directly from authoritative 008 WD AutoCAD vector streams using the exact
tick-center anchors recorded in source/BLUEPRINT_SPEC.json.

All horizontal overlays map 1:1 with upright PlaneGeometry rotated -PI/2 around X:
  - image LEFT  (uMin) -> world X = xMin (South)
  - image RIGHT (uMax) -> world X = xMax (North)
  - image TOP   (vMin) -> world Z = zMin (West / Rear Lane)
  - image BOT   (vMax) -> world Z = zMax (East / Prince Albert St)
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from inspect_pdfs import SimplePDF
from extract_oc_and_crops import build_oc_name_map, parse_page_segments

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "overlays"
OUT.mkdir(parents=True, exist_ok=True)


def render_world_overlay(segs, mb, rotate_ccw90, pt_per_ft, u0_pt, v0_pt, x_bounds, z_bounds, out_path: Path, px_per_ft=24, skip_layers=None):
    """
    u0_pt = upright u (pt) corresponding to world X = 0.000
    v0_pt = upright v (pt) corresponding to world Z = 0.000
    """
    ox, oy, x2, y2 = mb
    rw, rh = x2 - ox, y2 - oy
    x_min, x_max = x_bounds
    z_min, z_max = z_bounds
    W = int(round((x_max - x_min) * px_per_ft))
    H = int(round((z_max - z_min) * px_per_ft))
    img = Image.new("RGB", (W, H), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    excl = set(skip_layers or [])

    u_min = u0_pt + x_min * pt_per_ft
    u_max = u0_pt + x_max * pt_per_ft
    v_min = v0_pt + z_min * pt_per_ft
    v_max = v0_pt + z_max * pt_per_ft

    scale = px_per_ft / pt_per_ft
    drawn = 0
    for x1p, y1p, x2p, y2p, lw_pt, lay in segs:
        if lay in excl:
            continue
        if rotate_ccw90:
            ax1, ay1 = rh - (y1p - oy), rw - (x1p - ox)
            ax2, ay2 = rh - (y2p - oy), rw - (x2p - ox)
        else:
            ax1, ay1 = x1p - ox, rh - (y1p - oy)
            ax2, ay2 = x2p - ox, rh - (y2p - oy)
        if max(ax1, ax2) < u_min or min(ax1, ax2) > u_max or max(ay1, ay2) < v_min or min(ay1, ay2) > v_max:
            continue
        px1, py1 = (ax1 - u_min) * scale, (ay1 - v_min) * scale
        px2, py2 = (ax2 - u_min) * scale, (ay2 - v_min) * scale
        wpx = 2 if (lay == "WALL" or lw_pt >= 0.45) else 1
        draw.line([(px1, py1), (px2, py2)], fill=(18, 18, 22), width=wpx)
        drawn += 1

    # Convert to crisp compact grayscale/palette PNG for tiny repo & fast standalone embed
    gray = img.convert("L").quantize(colors=8, method=Image.Quantize.FASTOCTREE)
    gray.save(out_path, "PNG", optimize=True)
    print(f"  {out_path.name:<28} {W:4d}x{H:4d}  segs={drawn:6d}  {out_path.stat().st_size//1024:3d} KB")


def main():
    pdf = SimplePDF(ROOT / "source" / "4365_008_WD_July_31_19.pdf")
    pages = pdf.find_pages()
    ocg = build_oc_name_map(pdf)

    cache = {}
    def get_page(pno):
        if pno not in cache:
            segs, _ = parse_page_segments(pdf, pages[pno - 1], ocg)
            mb = pages[pno - 1][2].get("mediabox", [0, 0, 1728, 2592])
            cache[pno] = (segs, mb)
        return cache[pno]

    # Exact anchors from BLUEPRINT_SPEC.json mapped to World Frame:
    #   X=0.000 = Main House & LWH South outer cladding (3.34' north of South PL)
    #   Z=0.000 = Main House NW rear outer cladding
    #   (LWH West cladding Z=-55.58, East cladding Z=-33.08, Main NE front Z=+36.50, Front PL Z=+61.36)
    print("Rendering pixel-registered PDF overlays from 008 WD...")

    # 1. Sheet A1 Site Plan (p01, 9 pt/ft): South clad u=1881.92, Main NW v=758.24
    segs, mb = get_page(1)
    render_world_overlay(
        segs, mb, True, 9.0, 1881.92, 758.24,
        (-10.0, 36.0), (-64.0, 68.0),
        OUT / "sheet_a1_site.png", px_per_ft=14,
    )

    # 2. Sheet A2 Basement (p02, 18 pt/ft): South clad above u=545.72, NW ref v=598.28
    segs, mb = get_page(2)
    render_world_overlay(
        segs, mb, True, 18.0, 545.72, 598.28,
        (-5.0, 31.0), (-13.0, 42.0),
        OUT / "sheet_a2_basement.png", px_per_ft=24,
        skip_layers={"WALL HATCH", "WALL-SHADE", "plot1%screen"},
    )

    # 3. Sheet A2 Main Floor (p02, 18 pt/ft): South clad u=1516.88, NW clad v=598.28
    render_world_overlay(
        segs, mb, True, 18.0, 1516.88, 598.28,
        (-5.0, 31.0), (-9.0, 42.0),
        OUT / "sheet_a2_main.png", px_per_ft=24,
        skip_layers={"WALL HATCH", "WALL-SHADE", "plot1%screen"},
    )

    # 4. Sheet A3 Upper Floor (p03, 18 pt/ft): South clad u=1613.72, NW clad v=598.28
    segs, mb = get_page(3)
    render_world_overlay(
        segs, mb, True, 18.0, 1613.72, 598.28,
        (-5.0, 31.0), (-9.0, 42.0),
        OUT / "sheet_a3_upper.png", px_per_ft=24,
    )

    # 5. Sheet A2 LWH Main Floor (p11, 18 pt/ft): South clad u=1808.92, West lane clad v=1044.56 (world Z=-55.58)
    #    => v0_pt = 1044.56 - (-55.58 * 18.0) = 2045.00
    segs, mb = get_page(11)
    render_world_overlay(
        segs, mb, False, 18.0, 1808.92, 1044.56 + 55.58 * 18.0,
        (-4.0, 26.0), (-59.0, -29.0),
        OUT / "sheet_lwh_main.png", px_per_ft=26,
    )

    # 6. Sheet A2 LWH Upper Floor (p11, 18 pt/ft): South clad u=1058.92, West deck v=1044.56 (world Z=-55.58)
    render_world_overlay(
        segs, mb, False, 18.0, 1058.92, 1044.56 + 55.58 * 18.0,
        (-4.0, 26.0), (-59.0, -29.0),
        OUT / "sheet_lwh_upper.png", px_per_ft=26,
    )


if __name__ == "__main__":
    main()
