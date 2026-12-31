#!/usr/bin/env python3
"""
Fast pure-Python AutoCAD vector PDF page renderer using Pillow.
Handles q/Q/cm/w/RG/G/m/l/c/re/h/S/s/B/b/f/F/f* and renders crisp PNG sheets
plus saves optional-content layer names if present.
"""
import math
import re
import sys
import time
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from inspect_pdfs import SimplePDF

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "source" / "pdf_pages"
OUT_DIR.mkdir(parents=True, exist_ok=True)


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


def render_page_png(pdf: SimplePDF, pno: int, page_obj, out_path: Path, max_dim=1800, skip_hatch=False):
    oid, d, info = page_obj
    mb = info.get("mediabox", [0, 0, 1728, 2592])
    pw, ph = mb[2] - mb[0], mb[3] - mb[1]
    scale = max_dim / max(pw, ph)
    W = max(1, int(round(pw * scale)))
    H = max(1, int(round(ph * scale)))

    mc_arr = re.search(rb"/Contents\s*\[([^\]]*)\]", d)
    mc_one = re.search(rb"/Contents\s+(\d+)\s+\d+\s+R", d)
    cids = [int(x) for x in re.findall(rb"(\d+)\s+\d+\s+R", mc_arr.group(1))] if mc_arr else ([int(mc_one.group(1))] if mc_one else [])
    raw = b"\n".join(pdf.get_stream(c) for c in cids).decode("latin1", "ignore")

    img = Image.new("RGB", (W, H), (255, 255, 255))
    draw = ImageDraw.Draw(img)

    # Fast line parser tailored to AutoCAD PDF streams (avoids slow regex tokenization on huge files)
    ctm = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    stack_ctm = []
    color = (0, 0, 0)
    stroke_w = 1
    segs_drawn = 0
    ox, oy = mb[0], mb[1]

    def to_px(x, y):
        tx = ctm[0] * x + ctm[2] * y + ctm[4]
        ty = ctm[1] * x + ctm[3] * y + ctm[5]
        return ((tx - ox) * scale, H - (ty - oy) * scale)

    cur_x = cur_y = start_x = start_y = None
    pts = []
    nums = []
    in_white = False

    # Tokenize by line where possible — AutoCAD outputs 1 operator per line!
    for line in raw.splitlines():
        s = line.strip()
        if not s:
            continue
        # Strip inline /OC ... BDC or EMC tags quickly
        if "/OC" in s or "EMC" in s or "BDC" in s:
            s = re.sub(r"/OC\s+/\S+\s+BDC|EMC", "", s).strip()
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
                    for x1, y1, x2, y2 in pts:
                        p1 = to_px(x1, y1)
                        p2 = to_px(x2, y2)
                        if skip_hatch and abs(p2[0] - p1[0]) + abs(p2[1] - p1[1]) < 1.0:
                            continue
                        draw.line([p1, p2], fill=color, width=stroke_w)
                        segs_drawn += 1
                pts.clear()
                cur_x = cur_y = None
                nums.clear()
            elif t in ("n", "f", "F", "f*"):
                pts.clear()
                cur_x = cur_y = None
                nums.clear()
            elif t == "q":
                stack_ctm.append((ctm, color, stroke_w, in_white))
                nums.clear()
            elif t == "Q":
                if stack_ctm:
                    ctm, color, stroke_w, in_white = stack_ctm.pop()
                nums.clear()
            elif t == "cm" and len(nums) >= 6:
                m = tuple(nums[-6:])
                nums.clear()
                ctm = mat_mul(ctm, m)
            elif t == "w" and nums:
                lw_pt = nums[-1] * math.hypot(ctm[0], ctm[1])
                stroke_w = max(1, min(3, int(round(lw_pt * scale))))
                nums.clear()
            elif t in ("RG", "SC") and len(nums) >= 3:
                r, g, b = [max(0, min(255, int(round(v * 255)))) for v in nums[-3:]]
                color = (r, g, b)
                in_white = (r > 248 and g > 248 and b > 248)
                nums.clear()
            elif t == "G" and nums:
                g = max(0, min(255, int(round(nums[-1] * 255))))
                color = (g, g, g)
                in_white = (g > 248)
                nums.clear()
            elif t in ("rg", "g", "W", "CS", "cs", "j", "J", "M", "d", "gs"):
                nums.clear()
            else:
                if t.startswith("/"):
                    continue
                nums.clear()

    img.save(out_path, "PNG", optimize=True)
    return W, H, segs_drawn


def main():
    pdf_path = ROOT / "source" / "4365_008_WD_July_31_19.pdf"
    pdf = SimplePDF(pdf_path)
    pages = pdf.find_pages()
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else list(range(1, len(pages) + 1))
    max_dim = 1800
    for pno in targets:
        t0 = time.time()
        out = OUT_DIR / f"wd_p{pno:02d}.png"
        W, H, segs = render_page_png(pdf, pno, pages[pno - 1], out, max_dim=max_dim, skip_hatch=False)
        print(f"p{pno:02d} -> {out.name} ({W}x{H}, {segs} segs, {out.stat().st_size//1024} KB, {time.time()-t0:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
