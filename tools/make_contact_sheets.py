#!/usr/bin/env python3
"""Generate numbered 4x5 contact sheets from source/photos/*.jpg for token-efficient photo triage."""
import math
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "source" / "photos"
OUT = ROOT / "source" / "photo_triage"
OUT.mkdir(parents=True, exist_ok=True)


def img_num(p: Path):
    m = re.search(r"(\d+)", p.name)
    return int(m.group(1)) if m else 9999


def main():
    files = sorted(PHOTOS.glob("*.jpg"), key=img_num)
    if not files:
        print("No photos found in", PHOTOS)
        return
    cols, rows = 4, 5
    per_sheet = cols * rows
    cell_w, cell_h = 400, 260
    header_h = 26
    sheet_w = cols * cell_w
    sheet_h = rows * (cell_h + header_h)

    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except Exception:
        font = ImageFont.load_default()

    # Clear old contact sheets
    for old in OUT.glob("contact_*.jpg"):
        old.unlink()

    num_sheets = math.ceil(len(files) / per_sheet)
    for si in range(num_sheets):
        batch = files[si * per_sheet : (si + 1) * per_sheet]
        canvas = Image.new("RGB", (sheet_w, sheet_h), (24, 26, 30))
        draw = ImageDraw.Draw(canvas)
        for bi, fp in enumerate(batch):
            r, c = divmod(bi, cols)
            x0, y0 = c * cell_w, r * (cell_h + header_h)
            draw.rectangle([x0, y0, x0 + cell_w - 2, y0 + header_h], fill=(38, 43, 52))
            draw.text((x0 + 8, y0 + 4), fp.stem, fill=(240, 244, 248), font=font)
            try:
                with Image.open(fp) as im:
                    im = ImageOps.exif_transpose(im).convert("RGB")
                    im.thumbnail((cell_w - 6, cell_h - 6), Image.Resampling.LANCZOS)
                    px = x0 + (cell_w - im.width) // 2
                    py = y0 + header_h + (cell_h - im.height) // 2
                    canvas.paste(im, (px, py))
            except Exception as e:
                draw.text((x0 + 10, y0 + header_h + 20), f"ERR: {e}", fill=(255, 100, 100), font=font)
        out_path = OUT / f"contact_{si + 1}.jpg"
        canvas.save(out_path, "JPEG", quality=82, optimize=True)
        print(f"Wrote {out_path} ({len(batch)} photos, {out_path.stat().st_size//1024} KB)")


if __name__ == "__main__":
    main()
