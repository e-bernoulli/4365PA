#!/usr/bin/env python3
"""
Pure-Python PDF inventory inspector (no external PDF libs needed).
Parses classic xref tables, PDF 1.5+ xref streams & /ObjStm object streams,
page /MediaBox, /Contents streams, Form /XObject refs, Image XObjects,
vector operator counts, and readable text snippets (sheet titles, scales, units).
"""
import json
import re
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "source"

PDFS = [
    ("008_WD", SRC / "4365_008_WD_July_31_19.pdf"),
    ("004_BP", SRC / "4365_004_BP.pdf"),
    ("004_LWH_BP", SRC / "4365_004_LWH_BP.pdf"),
]


class SimplePDF:
    def __init__(self, path: Path):
        self.path = path
        self.data = path.read_bytes()
        self.objs = {}  # obj_num -> (dict_bytes, stream_bytes_or_None)
        self.objstm_cache = {}
        self._index_classic_objs()
        self._index_objstms()

    def _index_classic_objs(self):
        # Fast scan for top-level "N G obj ... endobj"
        pat = re.compile(rb"(?:^|[\r\n])(\d+)\s+(\d+)\s+obj\b(.*?)endobj", re.S)
        for m in pat.finditer(self.data):
            onum = int(m.group(1))
            body = m.group(3)
            sm = re.search(rb"\bstream\r?\n", body)
            if sm:
                dict_b = body[: sm.start()]
                s_start = sm.end()
                e_idx = body.rfind(b"endstream")
                raw_s = body[s_start:e_idx] if e_idx != -1 else body[s_start:]
                raw_s = raw_s.rstrip(b"\r\n")
                self.objs[onum] = (dict_b, raw_s)
            else:
                self.objs[onum] = (body, None)

    def _decompress(self, dict_b: bytes, raw_s: bytes) -> bytes:
        if raw_s is None:
            return b""
        if b"/FlateDecode" in dict_b or b"/Fl " in dict_b:
            try:
                return zlib.decompress(raw_s)
            except Exception:
                # Sometimes trailing bytes or missing header
                for wbits in (15, -15, 47):
                    try:
                        return zlib.decompress(raw_s, wbits)
                    except Exception:
                        pass
                return raw_s
        return raw_s

    def _index_objstms(self):
        for onum, (dict_b, raw_s) in list(self.objs.items()):
            if raw_s is None or b"/Type/ObjStm" not in dict_b.replace(b" ", b""):
                continue
            m_n = re.search(rb"/N\s+(\d+)", dict_b)
            m_first = re.search(rb"/First\s+(\d+)", dict_b)
            if not (m_n and m_first):
                continue
            n = int(m_n.group(1))
            first = int(m_first.group(1))
            dec = self._decompress(dict_b, raw_s)
            hdr = dec[:first].decode("latin1", "ignore").split()
            pairs = []
            for i in range(0, min(len(hdr), 2 * n), 2):
                try:
                    pairs.append((int(hdr[i]), int(hdr[i + 1])))
                except Exception:
                    break
            for i, (sub_id, off) in enumerate(pairs):
                s = first + off
                e = first + pairs[i + 1][1] if i + 1 < len(pairs) else len(dec)
                if sub_id not in self.objs:
                    self.objs[sub_id] = (dec[s:e], None)

    def get_dict(self, onum: int) -> bytes:
        return self.objs.get(onum, (b"", None))[0]

    def get_stream(self, onum: int) -> bytes:
        d, raw = self.objs.get(onum, (b"", None))
        if raw is None:
            return b""
        return self._decompress(d, raw)

    def find_pages(self):
        # Walk /Type /Pages root via /Catalog
        root_id = None
        for onum, (d, _) in self.objs.items():
            if b"/Type/Catalog" in d.replace(b" ", b""):
                m = re.search(rb"/Pages\s+(\d+)\s+\d+\s+R", d)
                if m:
                    root_id = int(m.group(1))
                    break
        pages = []

        def walk(oid, inherited=None):
            d = self.get_dict(oid)
            comp = d.replace(b" ", b"")
            info = dict(inherited or {})
            mb = re.search(rb"/MediaBox\s*\[\s*([^\]]+)\]", d)
            if mb:
                info["mediabox"] = [float(x) for x in mb.group(1).split()]
            res = re.search(rb"/Resources\s+(\d+)\s+\d+\s+R", d)
            if res:
                info["res_ref"] = int(res.group(1))
            if b"/Type/Pages" in comp:
                km = re.search(rb"/Kids\s*\[([^\]]*)\]", d)
                if km:
                    for k in re.findall(rb"(\d+)\s+\d+\s+R", km.group(1)):
                        walk(int(k), info)
            elif b"/Type/Page" in comp:
                pages.append((oid, d, info))

        if root_id is not None:
            walk(root_id)
        if not pages:
            for onum, (d, _) in sorted(self.objs.items()):
                comp = d.replace(b" ", b"")
                if b"/Type/Page" in comp and b"/Type/Pages" not in comp:
                    pages.append((onum, d, {}))
        return pages

    def extract_text_snippets(self, stream_b: bytes):
        # Extract literal strings (...) and TJ arrays [...] inside BT..ET
        texts = []
        txt = stream_b.decode("latin1", "ignore")
        for s in re.findall(r"\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj", txt):
            clean = re.sub(r"\\([()\\])", r"\1", s).strip()
            if clean:
                texts.append(clean)
        for arr in re.findall(r"\[([^\]]{1,400})\]\s*TJ", txt):
            parts = re.findall(r"\(([^()\\]*(?:\\.[^()\\]*)*)\)", arr)
            clean = "".join(re.sub(r"\\([()\\])", r"\1", p) for p in parts).strip()
            if clean:
                texts.append(clean)
        return texts

    def count_ops_and_xobjects(self, page_d: bytes, info: dict):
        # Content streams
        c_ids = []
        mc_arr = re.search(rb"/Contents\s*\[([^\]]*)\]", page_d)
        mc_one = re.search(rb"/Contents\s+(\d+)\s+\d+\s+R", page_d)
        if mc_arr:
            c_ids = [int(x) for x in re.findall(rb"(\d+)\s+\d+\s+R", mc_arr.group(1))]
        elif mc_one:
            c_ids = [int(mc_one.group(1))]

        # Check resources for XObjects (inline or ref)
        res_d = page_d
        m_res = re.search(rb"/Resources\s+(\d+)\s+\d+\s+R", page_d)
        if m_res:
            res_d = self.get_dict(int(m_res.group(1)))
        elif "res_ref" in info:
            res_d = self.get_dict(info["res_ref"])

        xobj_d = res_d
        m_xo_ref = re.search(rb"/XObject\s+(\d+)\s+\d+\s+R", res_d)
        if m_xo_ref:
            xobj_d = self.get_dict(int(m_xo_ref.group(1)))
        else:
            m_xo_in = re.search(rb"/XObject\s*<<(.*?)>>", res_d, re.S)
            if m_xo_in:
                xobj_d = m_xo_in.group(1)

        img_count = 0
        form_ids = []
        for oid_b in re.findall(rb"(\d+)\s+\d+\s+R", xobj_d):
            oid = int(oid_b)
            od = self.get_dict(oid).replace(b" ", b"")
            if b"/Subtype/Image" in od:
                img_count += 1
            elif b"/Subtype/Form" in od:
                form_ids.append(oid)

        all_stream = b"\n".join(self.get_stream(cid) for cid in c_ids)
        for fid in form_ids[:10]:
            all_stream += b"\n" + self.get_stream(fid)

        # Count vector drawing operators
        path_ops = len(re.findall(rb"(?:^|[\s\r\n])(?:m|l|re|c)(?:$|[\s\r\n])", all_stream))
        stroke_ops = len(re.findall(rb"(?:^|[\s\r\n])(?:S|s|B|b|f|F|f\*)(?:$|[\s\r\n])", all_stream))
        texts = self.extract_text_snippets(all_stream)

        # Check for compressed filters we didn't decode
        raw_enc = []
        for cid in c_ids[:1]:
            cd = self.get_dict(cid)
            for flt in (b"/CCITTFaxDecode", b"/DCTDecode", b"/JPXDecode", b"/ASCIIHexDecode", b"/ASCII85Decode", b"/LZWDecode"):
                if flt in cd:
                    raw_enc.append(flt.decode())

        joined = " ".join(texts)
        has_metric = bool(re.search(r"\b\d{3,5}\s*mm\b|\b1\s*:\s*(?:50|100|200|25|20|75|150)\b|METRIC", joined, re.I))
        has_imp = bool(re.search(r"\d+'\s*-?\s*\d+\"?|1/4\"\s*=\s*1'|1/8\"\s*=\s*1'|3/16\"\s*=\s*1'", joined))
        # Sheet IDs like A-1, A01, A1.0, S-1, LWH-1
        sheet_hits = sorted(set(re.findall(r"\b(?:A|S|L|M|E|P|LWH|WD|BP)[- ]?\d+(?:\.\d+)?\b", joined)))[:12]
        scale_hits = sorted(set(re.findall(r"(?:1:\d+|(?:1/4|1/8|3/16|3/8|1/2|1)\s*\"?\s*=\s*1'[- ]?0?\"?)", joined)))[:8]

        # Collect informative title-ish text
        keywords = re.compile(r"FLOOR|PLAN|ELEV|SECTION|SITE|ROOF|LANEWAY|LWH|BASEMENT|MAIN|UPPER|SECOND|FIRST|FOUNDATION|STAIR|DETAIL|SCALE|SHEET|PRINCE ALBERT|DECK|GARAGE|KITCHEN|BATH|NORTH|SOUTH|EAST|WEST|FRONT|REAR", re.I)
        title_texts = []
        seen = set()
        for t in texts:
            if len(t) >= 3 and len(t) <= 80 and keywords.search(t) and t not in seen:
                seen.add(t)
                title_texts.append(t)
                if len(title_texts) >= 12:
                    break

        return {
            "content_ids": c_ids,
            "content_bytes": len(all_stream),
            "form_xobjs": len(form_ids),
            "image_xobjs": img_count,
            "path_ops": path_ops,
            "stroke_ops": stroke_ops,
            "text_count": len(texts),
            "unhandled_filters": raw_enc,
            "units_hint": ("both" if (has_metric and has_imp) else ("metric" if has_metric else ("imperial" if has_imp else "unknown"))),
            "sheet_hints": sheet_hits,
            "scale_hints": scale_hits,
            "title_texts": title_texts,
        }


def inspect_all():
    inv = {}
    for label, path in PDFS:
        if not path.exists():
            print(f"[MISSING] {label}: {path}")
            continue
        raw = path.read_bytes()
        is_enc = b"/Encrypt" in raw[:50000] or b"/Encrypt " in raw[-50000:]
        pdf = SimplePDF(path)
        pages = pdf.find_pages()
        print(f"\n==================== {label} ({path.name}, {len(raw)/1024/1024:.2f} MB, objs={len(pdf.objs)}, pages={len(pages)}, encrypt={is_enc}) ====================")
        rows = []
        for idx, (oid, d, info) in enumerate(pages, 1):
            mb = info.get("mediabox", [])
            if not mb:
                m = re.search(rb"/MediaBox\s*\[\s*([^\]]+)\]", d)
                if m:
                    mb = [float(x) for x in m.group(1).split()]
            stats = pdf.count_ops_and_xobjects(d, info)
            row = {"page": idx, "obj": oid, "mediabox": mb, **stats}
            rows.append(row)
            w = round(mb[2] - mb[0], 1) if len(mb) == 4 else 0
            h = round(mb[3] - mb[1], 1) if len(mb) == 4 else 0
            kind = "VECTOR" if stats["path_ops"] >= 200 else ("RASTER?" if stats["image_xobjs"] > 0 else "SPARSE")
            print(f"  p{idx:02d} | {w:6.1f}x{h:6.1f}pt | {kind:7s} | paths={stats['path_ops']:6d} imgs={stats['image_xobjs']:2d} forms={stats['form_xobjs']:2d} txts={stats['text_count']:4d} | {stats['units_hint']:8s} | sheets={stats['sheet_hints'][:4]} | scales={stats['scale_hints'][:3]} | titles={stats['title_texts'][:4]}")
        inv[label] = {"file": path.name, "size_bytes": len(raw), "encrypted": is_enc, "page_count": len(rows), "pages": rows}
    out = SRC / "pdf_inventory.json"
    out.write_text(json.dumps(inv, indent=2))
    print(f"\nSaved inventory to {out}")


if __name__ == "__main__":
    inspect_all()
