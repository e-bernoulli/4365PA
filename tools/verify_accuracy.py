#!/usr/bin/env python3
"""
Automated accuracy & structural sanity verification for 4365 Prince Albert St (e-bernoulli/4365PA).
Checks:
  1. Syntax validation (`node --check`) on every JS file in src/.
  2. Standalone bundler export sync & named-export safety (no `export default` or `export {`).
  3. 19 key 008 WD (2019-07-31) dimensional/datum/opening checks within approved tolerances:
       - <= 1.0" envelope, setbacks, datums & roof peaks
       - <= 1.5" major doors/windows
  4. Automated sanity checks across all 6 levels + SITE + roof.js:
       - zero NaN/Infinity/undefined geometry numbers
       - all referenced material keys exist in src/engine/materials.js
       - every wall opening fits cleanly inside its host wall span & Y range
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=ROOT, text=True, capture_output=True)


def extract_material_keys() -> set[str]:
    src = (ROOT / "src" / "engine" / "materials.js").read_text(encoding="utf-8")
    m = re.search(r"return\s*\{([\s\S]*)\};\s*\}\s*$", src)
    if not m:
        raise RuntimeError("Could not parse return block in src/engine/materials.js")
    keys = set(re.findall(r"^\s{4}([A-Za-z_][A-Za-z0-9_]*)\s*:", m.group(1), flags=re.M))
    return keys


def check_syntax_and_exports() -> list[str]:
    errors = []
    js_files = sorted(str(p.relative_to(ROOT)) for p in (ROOT / "src").rglob("*.js"))
    for rel in js_files:
        res = run(["node", "--check", rel])
        if res.returncode != 0:
            errors.append(f"node --check FAIL {rel}: {res.stderr.strip()}")
        txt = (ROOT / rel).read_text(encoding="utf-8")
        if re.search(r"^\s*export\s+default\b", txt, flags=re.M):
            errors.append(f"Standalone bundler forbids `export default` in {rel}")
        if re.search(r"^\s*export\s*\{", txt, flags=re.M):
            errors.append(f"Standalone bundler forbids `export {{...}}` in {rel}")

    sys.path.insert(0, str(ROOT / "tools"))
    import build_standalone

    mod_map = dict(build_standalone.get_modules())
    for rel in js_files:
        txt = (ROOT / rel).read_text(encoding="utf-8")
        actual = set(re.findall(r"^\s*export\s+(?:const|let|var|function|class)\s+([A-Za-z_][A-Za-z0-9_]*)", txt, flags=re.M))
        if rel not in mod_map:
            errors.append(f"Module missing from build_standalone.py: {rel}")
        elif actual != set(mod_map[rel]):
            errors.append(f"Export mismatch in {rel}: actual={sorted(actual)} bundler={sorted(mod_map[rel])}")

    # Check roof.js `mats.<key>` refs exist
    mat_keys = extract_material_keys()
    for engine_rel in ["src/engine/roof.js"]:
        txt = (ROOT / engine_rel).read_text(encoding="utf-8")
        used = set(re.findall(r"\bmats\.([A-Za-z_][A-Za-z0-9_]*)", txt))
        missing = sorted(used - mat_keys)
        if missing:
            errors.append(f"Missing material keys referenced in {engine_rel}: {missing}")

    return errors


def load_scene_data(mat_keys: set[str]) -> dict:
    script = """
import { PROJECT } from './src/data/project.js';
import { SITE } from './src/data/site.js';
import { FLOOR0_BASEMENT } from './src/data/floor0_basement.js';
import { FLOOR1_MAIN } from './src/data/floor1_main.js';
import { FLOOR2_UPPER } from './src/data/floor2_upper.js';
import { FLOOR3_ROOFTOP } from './src/data/floor3_rooftop.js';
import { LANEWAY_MAIN, LANEWAY_UPPER } from './src/data/laneway.js';
console.log(JSON.stringify({
  PROJECT,
  SITE,
  floors: [FLOOR0_BASEMENT, FLOOR1_MAIN, FLOOR2_UPPER, FLOOR3_ROOFTOP, LANEWAY_MAIN, LANEWAY_UPPER],
}));
"""
    res = run(["node", "--input-type=module", "-e", script])
    if res.returncode != 0:
        raise RuntimeError(f"Node ESM load failed:\n{res.stderr}")
    return json.loads(res.stdout)


def check_geometry_sanity(data: dict, mat_keys: set[str]) -> tuple[int, list[str]]:
    errors = []
    checks = 0

    def walk_nums(obj, ctx):
        if isinstance(obj, bool) or obj is None or isinstance(obj, str):
            return
        if isinstance(obj, (int, float)):
            if obj != obj or obj in (float("inf"), float("-inf")):
                errors.append(f"Invalid number ({obj}) at {ctx}")
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                walk_nums(v, f"{ctx}[{i}]")
        elif isinstance(obj, dict):
            for k, v in obj.items():
                walk_nums(v, f"{ctx}.{k}")

    walk_nums(data["SITE"], "SITE")
    mat_fields = ("material", "kind", "baseMat", "topMat", "leafMat", "treadMat", "riserMat", "glassMat", "borderMaterial", "trimMat", "frameMat")

    # Skip structural non-material `kind` strings used by builder.js
    skip_kinds = {
        "glassGuard", "picketGuard", "metalRail", "ponyWall",
        "boxTrim", "cabinetCounter", "vanity", "island", "fridge", "range",
        "fireplace", "tub", "shower", "toilet", "sink", "column", "washerDryer",
        "stair", "bench", "shelf", "bed", "desk", "hvac", "waterHeater", "acPad",
        "grate", "drain", "mirror", "windowSeat", "mantel", "hood", "closet",
        "railing", "post", "casing", "trim", "panel", "step", "steps", "appliance",
        "tv", "rangeHood", "dishwasher", "coffeeCounter", "fireplaceBuiltIn",
        "showerGlass", "bathtub", "doubleVanity", "wc", "pantry", "mudBench",
        "columnPorch", "baseboard", "bellyBand", "sill", "header", "fascia",
        "laundry", "storage", "mechanical", "boiler", "hrv", "subpanel",
    }

    for fl in data["floors"]:
        fid = fl["id"]
        walk_nums(fl, fid)
        for cat in ("slabs", "walls", "doors", "windows", "stairs", "railings", "builtIns"):
            for item in fl.get(cat, []):
                checks += 1
                item_id = item.get("id", item.get("label", "?"))
                for mf in mat_fields:
                    val = item.get(mf)
                    if not isinstance(val, str):
                        continue
                    if mf == "kind" and cat in ("railings", "builtIns"):
                        continue
                    if mf == "kind" and val in skip_kinds:
                        continue
                    if val not in mat_keys:
                        errors.append(f"Unknown material `{val}` ({mf}) in {fid}.{cat}.{item_id}")

        for w in fl.get("walls", []):
            if w.get("polygon") or not w.get("openings"):
                continue
            is_x = w["axis"] == "x"
            s1, s2 = (w["x1"], w["x2"]) if is_x else (w["z1"], w["z2"])
            wy1, wy2 = w["y1"], w["y2"]
            tol = 0.05
            for idx, op in enumerate(w["openings"]):
                checks += 1
                if op["a1"] < s1 - tol or op["a2"] > s2 + tol or op["a1"] >= op["a2"]:
                    errors.append(f"Wall opening span OOB: {fid}.{w['id']}[{idx}] {op} not in [{s1:.2f}, {s2:.2f}]")
                if op["y1"] < wy1 - tol or op["y2"] > wy2 + tol or op["y1"] >= op["y2"]:
                    errors.append(f"Wall opening Y OOB: {fid}.{w['id']}[{idx}] {op} not in [{wy1:.2f}, {wy2:.2f}]")

    return checks, errors


def check_dimensions(data: dict) -> tuple[list[tuple[str, float, float, float, bool]], list[str]]:
    P = data["PROJECT"]
    L = P["levels"]
    floors = {f["id"]: f for f in data["floors"]}

    def find_item(fid, cat, item_id):
        for it in floors[fid].get(cat, []):
            if it.get("id") == item_id:
                return it
        raise KeyError(f"Missing {fid}.{cat}.{item_id}")

    def span_of(it):
        if "width" in it:
            return it["width"]
        if it.get("axis") == "x" or ("x1" in it and "x2" in it and abs(it["x2"] - it["x1"]) > abs(it.get("z2", 0) - it.get("z1", 0))):
            return abs(it["x2"] - it["x1"])
        return abs(it["z2"] - it["z1"])

    results = []
    errors = []

    def expect(name, actual_ft, target_ft, tol_in):
        err_in = abs(actual_ft - target_ft) * 12.0
        ok = err_in <= tol_in + 1e-6
        results.append((name, actual_ft, target_ft, err_in, ok))
        if not ok:
            errors.append(f"DIM FAIL {name}: actual={actual_ft:.3f}' target={target_ft:.3f}' diff={err_in:.2f}\" > {tol_in:.2f}\"")

    # Site & envelope (<= 1.0")
    expect("Lot width (East/West frontage)", P["lot"]["xNorthPL"] - P["lot"]["xSouthPL"], 32.85, 0.5)
    expect("Lot depth (Lane to Front PL)", P["lot"]["zEastPL"] - P["lot"]["zWestPL"], 119.94, 0.5)
    main_north_w = find_item("main", "walls", "f1_ext_ne")["x2"] - find_item("main", "walls", "f1_ext_south")["x1"]
    expect("Main House width (clad S->N)", main_north_w, 26.17, 1.0)
    main_north_d = find_item("main", "walls", "f1_ext_ne")["z2"] - find_item("main", "walls", "f1_ext_nw")["z1"]
    expect("Main House North depth (clad W->E)", main_north_d, 36.50, 1.0)
    rear_setback = find_item("main", "walls", "f1_ext_nw")["z1"] - P["lot"]["zWestPL"]
    expect("Main House rear setback to Lane PL", rear_setback, 58.58, 1.0)
    front_setback = P["lot"]["zEastPL"] - find_item("main", "walls", "f1_ext_ne")["z2"]
    expect("Main House front setback to East PL", front_setback, 24.86, 1.0)
    lwh_east_z = find_item("lwh_main", "walls", "lwh_m_ext_e")["z2"]
    courtyard_d = find_item("main", "walls", "f1_ext_nw")["z1"] - lwh_east_z
    expect("Courtyard spacing (LWH East->Main NW)", courtyard_d, 33.08, 1.0)
    lwh_west_w = find_item("lwh_main", "walls", "lwh_m_ext_w")["x2"] - find_item("lwh_main", "walls", "lwh_m_ext_w")["x1"]
    expect("LWH West-end width (clad S->N)", lwh_west_w, 18.58, 1.0)
    lwh_depth = lwh_east_z - find_item("lwh_main", "walls", "lwh_m_ext_w")["z1"]
    expect("LWH total depth (clad W->E)", lwh_depth, 22.50, 1.0)
    lwh_bump_n = find_item("lwh_main", "walls", "lwh_m_ext_e")["x2"] - find_item("lwh_main", "walls", "lwh_m_ext_w")["x1"]
    expect("LWH East bump-out width (clad)", lwh_bump_n, 20.00, 1.0)

    # Vertical datums & roof peaks (<= 1.0")
    expect("Main Basement clear ceiling", L["basementCeiling"] - L["basementFloor"], 8.00, 0.5)
    expect("Main Floor clear ceiling", L["mainCeiling"] - L["mainFloor"], 9.00, 0.5)
    expect("Main Roof peak (rel. avg grade)", L["roofPeak"], 30.55, 1.0)
    expect("LWH Main clear ceiling", L["lwhMainCeiling"] - L["lwhMainFloor"], 8.00, 0.5)
    expect("LWH Roof peak (above LWH avg grade)", L["lwhRoofPeak"] - L["lwhAvgGrade"], 20.00, 1.0)

    # Major openings (<= 1.5")
    expect("Main 4x2976SG bi-fold door width", span_of(find_item("main", "doors", "D1-PATIO")), 11.00, 1.5)
    expect("Main 8046 kitchen sink window width", span_of(find_item("main", "windows", "W1-W1")), 8.00, 1.5)
    front_door = find_item("main", "doors", "D1-ENTRY")
    expect("Main 3080 front entry door height", front_door["height"], 8.00, 1.5)
    suite_door = find_item("basement", "doors", "door_bsmt_suite_entry")
    expect("Bsmt suite entry door height (6'-8\" fix)", suite_door["height"], 6.67, 1.5)
    lwh_dormer_win = find_item("lwh_upper", "windows", "WL-U0")
    expect("LWH 6040 West dormer slider width (IMG_08)", span_of(lwh_dormer_win), 6.00, 1.5)

    # v1.3 alignment & as-built checks
    w1_e1 = find_item("main", "windows", "W1-E1")
    w1_e2 = find_item("main", "windows", "W1-E2")
    mid_1f_front = (w1_e1["x1"] + w1_e2["x2"]) * 0.5
    bay_east = find_item("upper", "walls", "u_bay_east")
    bay_center_x = (bay_east["x1"] + bay_east["x2"]) * 0.5
    expect("Main 2F bay center X == 1F W1-E1/E2 mid", bay_center_x, mid_1f_front, 0.5)
    expect("Main front entry door width (42\")", front_door["width"], 3.50, 0.5)
    u_stair_s = find_item("upper", "windows", "u_win_stair_s")
    expect("Main South stairwell win u_win_stair_s z1", u_stair_s["z1"], 23.00, 0.5)
    expect("Main South stairwell win u_win_stair_s z2", u_stair_s["z2"], 27.00, 0.5)
    expect("Main South stairwell win u_win_stair_s sillY", u_stair_s["sillY"], 11.32, 0.5)
    expect("Main 1F Living W1-E1 sillY", w1_e1["sillY"], 5.57, 0.2)
    u_bath_e = find_item("upper", "windows", "u_win_bath_e")
    expect("Main 2F Front Bath u_win_bath_e sillY", u_bath_e["sillY"], 18.48, 0.2)
    u_ens_w = find_item("upper", "windows", "u_win_ensuite_w")
    expect("Main 2F Ensuite u_win_ensuite_w x1", u_ens_w["x1"], 19.61, 0.2)
    u_ens_step = find_item("upper", "windows", "u_win_ensuite_step")
    expect("Main 2F Ensuite step u_win_ensuite_step sillY", u_ens_step["sillY"], 18.48, 0.2)
    bsmt_bed1_s = find_item("basement", "windows", "win_bsmt_bed1_s")
    expect("Main Bsmt Bed 1 win_bsmt_bed1_s headY", bsmt_bed1_s["sillY"] + bsmt_bed1_s["height"], 3.15, 0.2)
    wl_w2 = find_item("lwh_main", "windows", "WL-W2")
    expect("LWH West stair window WL-W2 sillY", wl_w2["sillY"], 5.94, 0.5)

    # Phase 2 Main House Roof & Rooftop assertions (source/MAIN_ROOF_SPEC.json)
    spec = json.loads((ROOT / "source" / "MAIN_ROOF_SPEC.json").read_text(encoding="utf-8"))
    vd = spec["verticalDatums"]
    fhr = spec["frontTallSteppedHipRoof"]
    sky = spec["skylight2x4"]
    roof_src = (ROOT / "src" / "engine" / "roof.js").read_text(encoding="utf-8")

    def roof_const(var_name: str) -> float:
        m = re.search(rf"(?:\bconst\s+|,\s*){var_name}\s*=\s*(-?\d+(?:\.\d+)?)\s*[,;]", roof_src)
        if not m:
            raise KeyError(f"Missing const {var_name} in src/engine/roof.js")
        return float(m.group(1))

    expect("Main Roof rear eave Y (9:12 straight)", roof_const("yEaveRear"), vd["rearEaveShingleEdgeY"], 0.2)
    expect("Main Roof front eave Y (tall hip)", roof_const("yEaveFront"), vd["frontEaveShingleEdgeY"], 0.2)
    expect("Main Roof rear soffit/fascia bot Y", roof_const("sofBotRear"), vd["rearEaveFasciaSoffitBottomY"], 0.2)
    expect("Main Roof front soffit/fascia bot Y", roof_const("sofBotFront"), vd["frontEaveFasciaSoffitBottomY"], 0.2)
    expect("Main Roof South eave jog Z", roof_const("zJogS"), vd["southEaveJogZ"], 0.2)
    expect("Main Roof North eave jog Z", roof_const("zJogN"), vd["northEaveJogZ"], 0.2)
    expect("Main Roof front 6:12 skirt break Y", roof_const("yBreak"), vd["frontSkirtBreakY"], 0.2)
    expect("Main Roof peak Y (roof.js exact)", roof_const("yPeak"), vd["roofPeak"], 0.2)
    expect("Main Roof NE hip peak Z", roof_const("zRidgeNE"), fhr["neBumpSection"]["ridgeZ"], 0.2)
    expect("Main Roof NE hip peak X (bay center)", roof_const("rxNE"), fhr["neBumpSection"]["centerX"], 0.2)
    expect("Main Roof SE ridge Z", roof_const("zRidgeSE"), fhr["seFrontSection"]["ridgeZ"], 0.2)
    expect("Main Roof SE hip apex X", roof_const("rxSE"), fhr["seFrontSection"]["ridgeX"][0], 0.2)
    expect("Main Roof valley break X (45-deg)", roof_const("bxStepE"), fhr["stepBreakX"], 0.2)
    expect("Main Roof West rear step X", roof_const("xStepW"), spec["outerEavePolygon_shingleEdge_XZ"][1]["x"], 0.2)
    expect("Main Roof East front step X", roof_const("xStepE"), fhr["stepX"], 0.2)
    m_sky_z = re.search(r"skyGrp\.position\.set\(\s*skyX\s*,\s*skyY\s*\+\s*0\.02\s*,\s*([0-9.]+)\s*\)", roof_src)
    m_sky_d = re.search(r"domeGeo\.scale\(\s*([0-9.]+)\s*\*\s*0\.5\s*,\s*[0-9.]+\s*,\s*([0-9.]+)\s*\*\s*0\.5\s*\)", roof_src)
    if not (m_sky_z and m_sky_d):
        raise KeyError("Missing frameless dome skylight in buildMainRoof")
    expect("Main Roof skylight center Z", float(m_sky_z.group(1)), sky["zCenter"], 0.2)
    expect("Main Roof skylight center Y", roof_const("skyY"), sky["yCenter"], 0.2)
    expect("Main Roof skylight width Z", float(m_sky_d.group(2)), sky["widthAlongZ_ft"], 0.2)

    par_south = find_item("rooftop", "walls", "r_par_south")
    cap_south = find_item("rooftop", "builtIns", "r_cap_south")
    glass_rail = find_item("rooftop", "railings", "r_rail_frameless")
    expect("Rooftop parapet wall top Y", par_south["y2"], vd["rearParapetShingleTopY"], 0.2)
    expect("Rooftop parapet cap top Y", cap_south["y2"], vd["rearParapetCapTopY"], 0.2)
    expect("Rooftop glass guard top Y (42\")", glass_rail["y"] + glass_rail["height"], vd["sectionAARailTopY"], 0.2)

    return results, errors


def main():
    print("=== 4365 Prince Albert St — Accuracy & Sanity Audit ===")
    mat_keys = extract_material_keys()
    print(f"Loaded {len(mat_keys)} material keys from src/engine/materials.js")

    syntax_errs = check_syntax_and_exports()
    data = load_scene_data(mat_keys)
    sanity_count, sanity_errs = check_geometry_sanity(data, mat_keys)
    dim_results, dim_errs = check_dimensions(data)

    print(f"\nDimensional & Datum Checks ({len(dim_results)} checks):")
    for name, actual, target, err_in, ok in dim_results:
        status = "PASS" if ok else "FAIL"
        print(f"  [{status}] {name:<42} actual={actual:7.3f}'  target={target:7.3f}'  diff={err_in:4.2f}\"")

    print(f"\nSanity Checks: {sanity_count} elements/openings checked, {len(sanity_errs)} error(s)")
    print(f"Syntax & Export Sync: {len(syntax_errs)} error(s)")

    all_errs = syntax_errs + sanity_errs + dim_errs
    if all_errs:
        print("\nFAILURES:")
        for e in all_errs:
            print("  -", e)
        sys.exit(1)

    print("\nALL PASS")


if __name__ == "__main__":
    main()
