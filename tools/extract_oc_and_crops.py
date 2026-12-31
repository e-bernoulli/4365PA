#!/usr/bin/env python3
"""
Extract AutoCAD Optional Content (/OC) layer maps + render crisp upright
layer-colorized high-resolution crops of 008 WD sheets into source/pdf_pages/.
Also writes vector segment dumps filtered to architectural layers into source/dumps/.
"""
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from inspect_pdfs import SimplePDF

ROOT = Path(__file__).resolve().parent.parent
OUT_PNG = ROOT / "source" / "pdf_pages"
OUT_DUMP = ROOT / "source" / "dumps"
OUT_PNG.mkdir(parents=True, exist_ok=True)
OUT_DUMP.mkdir(parents=True, exist_ok=True)

# Layer color palette for crisp readable crops
LAYER_COLORS = {
    "WALL": (0, 0, 0),
    "WALL HATCH": (170, 170, 170),
    "WALL-SHADE": (190, 190, 190),
    "A-HATCH-W": (180, 180, 180),
    "DOOR": (0, 90, 220),
    "A-DOOR": (0, 90, 220),
    "Door size": (0, 70, 170),
    "WINDOW": (0, 165, 195),
    "STAIR": (20, 145, 65),
    "MILL": (215, 110, 0),
    "MILL-HIDDEN": (215, 155, 80),
    "ROOF-ABOVE": (130, 60, 170),
    "ABOVE": (140, 100, 165),
    "A-above": (140, 100, 165),
    "DIM": (200, 35, 35),
    "A-DIM": (200, 35, 35),
    "ROOMNAME": (110, 40, 20),
    "SITE": (35, 120, 75),
    "plumb": (90, 130, 160),
    "plumbing": (90, 130, 160),
    "FURN": (185, 185, 195),
    "EQUIP": (165, 135, 95),
}


def build_oc_name_map(pdf: SimplePDF):
    """Map object id -> layer name string."""
    ocg = {}
    for oid, (d, _) in pdf.objs.items():
        if b"/Type/OCG" in d.replace(b" ", b""):
            m = re.search(rb"/Name\s*\(([^)]+)\)", d)
            if m:
                ocg[oid] = m.group(1).decode("latin1", "ignore")
    return ocg


def get_page_oc_map(pdf: SimplePDF, page_d: bytes, ocg_names: dict):
    """Map /ocX token -> layer name for a given page."""
    m_res = re.search(rb"/Resources\s+(\d+)\s+\d+\s+R", page_d)
    res_d = pdf.get_dict(int(m_res.group(1))) if m_res else page_d
    # Look for /Properties ref or inline
    props_d = res_d
    m_p = re.search(rb"/Properties\s+(\d+)\s+\d+\s+R", res_d)
    if m_p:
        props_d = pdf.get_dict(int(m_p.group(1)))
    else:
        m_pin = re.search(rb"/Properties\s*<<(.*?)>>", res_d, re.S)
        if m_pin:
            props_d = m_pin.group(1)
    mp = {}
    for tok, oid_b in re.findall(rb"/(oc\d+)\s+(\d+)\s+\d+\s+R", props_d):
        oid = int(oid_b)
        mp[tok.decode()] = ocg_names.get(oid, tok.decode())
    return mp


def mat_mul(m1, m2):
    a1, b1, c1, d1, e1, f1 = m1
    a2, b2, c2, d2, e2, f2 = m2
    return (
        a1 * a2 + c1 * b2,
        b1 * a2 + d1 * b2,
        a1 * c2 + c1 * d2,
        b1 * c2 + d1 * d2,
        a1 * e2 + c1 * f2 + e1,
        b1 * e2 + d1 * f2 + f1,
    )


def parse_page_segments(pdf: SimplePDF, page_obj, ocg_names: dict):
    """Return list of (x1, y1, x2, y2, lw_pt, layer_name) in PDF points (MediaBox coords)."""
    oid, d, info = page_obj
    oc_map = get_page_oc_map(pdf, d, ocg_names)
    mc_arr = re.search(rb"/Contents\s*\[([^\]]*)\]", d)
    mc_one = re.search(rb"/Contents\s+(\d+)\s+\d+\s+R", d)
    cids = [int(x) for x in re.findall(rb"(\d+)\s+\d+\s+R", mc_arr.group(1))] if mc_arr else ([int(mc_one.group(1))] if mc_one else [])
    raw = b"\n".join(pdf.get_stream(c) for c in cids).decode("latin1", "ignore")

    ctm = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    stack_ctm = []
    lw_pt = 0.5
    in_white = False
    oc_stack = ["0"]
    segs = []
    cur_x = cur_y = start_x = start_y = None
    pts = []
    nums = []

    def tf(x, y):
        return (ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5])

    for line in raw.splitlines():
        s = line.strip()
        if not s:
            continue
        parts = s.split()
        i = 0
        n = len(parts)
        while i < n:
            t = parts[i]
            i += 1
            ch = t[0]
            if ch in "-0123456789.":
                try:
                    nums.append(float(t))
                except ValueError:
                    pass
                continue
            if t == "l" and len(nums) >= 2:
                x, y = nums[-2], nums[-1]
                nums.clear()
                if cur_x is not None:
                    pts.append((cur_x, cur_y, x, y))
                cur_x, cur_y = x, y
            elif t == "m" and len(nums) >= 2:
                cur_x, cur_y = nums[-2], nums[-1]
                start_x, start_y = cur_x, cur_y
                nums.clear()
            elif t == "c" and len(nums) >= 6:
                x, y = nums[-2], nums[-1]
                nums.clear()
                if cur_x is not None:
                    pts.append((cur_x, cur_y, x, y))
                cur_x, cur_y = x, y
            elif t == "re" and len(nums) >= 4:
                rx, ry, rw, rh = nums[-4:]
                nums.clear()
                pts.extend([
                    (rx, ry, rx + rw, ry),
                    (rx + rw, ry, rx + rw, ry + rh),
                    (rx + rw, ry + rh, rx, ry + rh),
                    (rx, ry + rh, rx, ry),
                ])
                cur_x, cur_y = rx, ry
                start_x, start_y = rx, ry
            elif t == "h":
                if cur_x is not None and start_x is not None:
                    pts.append((cur_x, cur_y, start_x, start_y))
                    cur_x, cur_y = start_x, start_y
                nums.clear()
            elif t in ("S", "s", "B", "b", "B*", "b*"):
                if t in ("s", "b", "b*") and cur_x is not None and start_x is not None:
                    pts.append((cur_x, cur_y, start_x, start_y))
                if not in_white and pts:
                    lay = oc_stack[-1] if oc_stack else "0"
                    for x1, y1, x2, y2 in pts:
                        p1 = tf(x1, y1)
                        p2 = tf(x2, y2)
                        segs.append((p1[0], p1[1], p2[0], p2[1], lw_pt, lay))
                pts.clear()
                cur_x = cur_y = None
                nums.clear()
            elif t in ("n", "f", "F", "f*"):
                pts.clear()
                cur_x = cur_y = None
                nums.clear()
            elif t == "q":
                stack_ctm.append((ctm, lw_pt, in_white))
                nums.clear()
            elif t == "Q":
                if stack_ctm:
                    ctm, lw_pt, in_white = stack_ctm.pop()
                nums.clear()
            elif t == "cm" and len(nums) >= 6:
                ctm = mat_mul(ctm, tuple(nums[-6:]))
                nums.clear()
            elif t == "w" and nums:
                lw_pt = nums[-1] * math.hypot(ctm[0], ctm[1])
                nums.clear()
            elif t in ("RG", "SC") and len(nums) >= 3:
                r, g, b = nums[-3:]
                in_white = (r > 0.97 and g > 0.97 and b > 0.97)
                nums.clear()
            elif t == "G" and nums:
                in_white = (nums[-1] > 0.97)
                nums.clear()
            elif t == "BDC":
                # Previous /ocX token in parts
                if i >= 2 and parts[i - 2].startswith("/oc"):
                    key = parts[i - 2][1:]
                    oc_stack.append(oc_map.get(key, key))
                else:
                    oc_stack.append(oc_stack[-1] if oc_stack else "0")
                nums.clear()
            elif t == "EMC":
                if len(oc_stack) > 1:
                    oc_stack.pop()
                nums.clear()
            else:
                if t.startswith("/"):
                    continue
                nums.clear()
    return segs, oc_map


def render_crop_upright(segs, mb, crop_norm_upright, rotate_cw90: bool, out_path: Path, max_dim=2600, colorize=True, exclude_layers=None):
    """
    crop_norm_upright: (u1, v1, u2, v2) normalized [0,1] from TOP-LEFT of the UPRIGHT image.
    If rotate_cw90=True, raw PDF portrait (W=1728, H=2592) is rotated 90° CW -> upright (W=2592, H=1728):
      u_pt = (H_raw - y_pdf)    where y_pdf in [0, H_raw]
      v_pt = (W_raw - x_pdf)    Wait! Rotate 90° CW of screen image (x_scr=x_pdf, y_scr=H_raw-y_pdf):
        x_new = H_raw - y_scr = y_pdf
        y_new = x_scr = x_pdf (from top!) -> Wait: PIL rotate(-90, expand=True) maps (x_scr, y_scr) -> (H_raw - 1 - y_scr, x_scr) = (y_pdf, W_raw - x_pdf? no: x_scr = x_pdf, so y_new_from_top = x_pdf!)
        Let's verify: top-left of portrait (x=0, y=H_raw) -> y_scr=0 -> after 90° CW is top-right (x_new=H_raw, y_new=0). Matches!
        Bottom-left of portrait (x=0, y=0) -> after 90° CW is top-left (x_new=0, y_new=0). Matches!
    """
    ox, oy, x2, y2 = mb
    rw, rh = x2 - ox, y2 - oy
    if rotate_cw90:
        uw, uh = rh, rw
    else:
        uw, uh = rw, rh

    u1, v1, u2, v2 = crop_norm_upright
    cu1, cu2 = u1 * uw, u2 * uw
    cv1, cv2 = v1 * uh, v2 * uh
    cw_pt, ch_pt = cu2 - cu1, cv2 - cv1
    scale = max_dim / max(cw_pt, ch_pt)
    W, H = max(1, int(round(cw_pt * scale))), max(1, int(round(ch_pt * scale)))

    img = Image.new("RGB", (W, H), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    excl = set(exclude_layers or [])

    for x1p, y1p, x2p, y2p, lw_pt, lay in segs:
        if lay in excl:
            continue
        if rotate_cw90:
            # 90° CCW maps raw top-right (PROPOSED title) to top-left, bottom-left (site plan) to bottom-right
            ax1, ay1 = rh - (y1p - oy), rw - (x1p - ox)
            ax2, ay2 = rh - (y2p - oy), rw - (x2p - ox)
        else:
            ax1, ay1 = x1p - ox, rh - (y1p - oy)
            ax2, ay2 = x2p - ox, rh - (y2p - oy)
        if max(ax1, ax2) < cu1 or min(ax1, ax2) > cu2 or max(ay1, ay2) < cv1 or min(ay1, ay2) > cv2:
            continue
        col = LAYER_COLORS.get(lay, (40, 40, 40)) if colorize else (0, 0, 0)
        wpx = 2 if (lay == "WALL" and lw_pt >= 0.45) else (2 if lw_pt >= 0.85 else 1)
        px1, py1 = (ax1 - cu1) * scale, (ay1 - cv1) * scale
        px2, py2 = (ax2 - cu1) * scale, (ay2 - cv1) * scale
        draw.line([(px1, py1), (px2, py2)], fill=col, width=wpx)

    img.save(out_path, "PNG", optimize=True)
    return W, H


def save_layer_summary(pno, segs, oc_map):
    cnt = Counter(s[5] for s in segs)
    print(f"  p{pno:02d} layers ({len(oc_map)} oc mapped): " + ", ".join(f"{k}:{v}" for k, v in cnt.most_common(12)))


def main():
    pdf = SimplePDF(ROOT / "source" / "4365_008_WD_July_31_19.pdf")
    pages = pdf.find_pages()
    ocg = build_oc_name_map(pdf)
    print(f"Total OCG names: {len(ocg)} -> {sorted(set(ocg.values()))[:30]}")

    jobs = [
        # (page_no, rotate_ccw90, crop_norm_upright, filename, max_dim, dump_json)
        (1, True, (0.50, 0.02, 0.99, 0.98), "p01_site.png", 2600, True),
        (2, True, (0.02, 0.02, 0.98, 0.98), "p02_both_plans.png", 3200, True),
        (3, True, (0.02, 0.02, 0.98, 0.98), "p03_upper_roof.png", 3200, True),
        (4, True, (0.02, 0.02, 0.98, 0.98), "p04_elevations.png", 3200, True),
        (5, True, (0.02, 0.02, 0.98, 0.98), "p05_sections.png", 2800, True),
        (9, True, (0.02, 0.02, 0.98, 0.98), "p09_fsr.png", 2400, True),
        (10, False, (0.02, 0.02, 0.98, 0.98), "p10_lwh_site.png", 2400, True),
        (11, False, (0.02, 0.02, 0.98, 0.48), "p11_lwh_elevations.png", 3000, True),
        (11, False, (0.02, 0.46, 0.98, 0.98), "p11_lwh_plans.png", 3000, True),
        (12, False, (0.02, 0.02, 0.98, 0.98), "p12_lwh_sections_fsr.png", 2800, True),
    ]

    cache = {}
    for pno, rot, crop, fname, mdim, do_dump in jobs:
        if pno not in cache:
            segs, oc_map = parse_page_segments(pdf, pages[pno - 1], ocg)
            mb = pages[pno - 1][2].get("mediabox", [0, 0, 1728, 2592])
            cache[pno] = (segs, mb, oc_map)
            save_layer_summary(pno, segs, oc_map)
            if do_dump:
                # Save compact normalized architectural segments (WALL, DOOR, WINDOW, STAIR, ROOF-ABOVE, MILL, SITE)
                keep = {"WALL", "DOOR", "A-DOOR", "WINDOW", "STAIR", "ROOF-ABOVE", "ABOVE", "A-above", "MILL", "SITE"}
                filtered = [
                    [round(s[0], 2), round(s[1], 2), round(s[2], 2), round(s[3], 2), round(s[4], 2), s[5]]
                    for s in segs
                    if s[5] in keep and math.hypot(s[2] - s[0], s[3] - s[1]) >= 1.0
                ]
                out_j = OUT_DUMP / f"p{pno:02d}_arch_segs.json"
                out_j.write_text(json.dumps({"page": pno, "mediabox": mb, "rotate_cw90": rot, "oc_map": oc_map, "segs": filtered}))
                print(f"    -> saved {len(filtered)} arch segs to {out_j.name}")
        segs, mb, _ = cache[pno]
        W, H = render_crop_upright(segs, mb, crop, rot, OUT_PNG / fname, max_dim=mdim, colorize=True)
        print(f"    -> {fname} ({W}x{H}, {(OUT_PNG / fname).stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
