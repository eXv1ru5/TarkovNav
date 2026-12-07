import os
import json
import numpy as np
from scipy.optimize import linear_sum_assignment

master_path = os.path.join("Tarkov_Map_Daten", "tarkov_master_maps_pve.json")
ext_path = os.path.join("Tarkov_Map_Daten", "bp_docs_external.json")
if not os.path.exists(ext_path):
    print("No external BP doc images found -> skipped.")
    raise SystemExit(0)
manual_path = os.path.join("Tarkov_Map_Daten", "bp_manual_links.json")

master = json.load(open(master_path, encoding="utf-8"))
ext_data = json.load(open(ext_path, encoding="utf-8"))

MAP_KEY_ALIAS = {
    "the-lab": "lab",
    "the-labyrinth": "labyrinth",
    "streets-of-tarkov": "streets_of_tarkov",
    "ground-zero": "ground_zero",
    "icebreaker": "icebreaker",
}

DOC_CATALOG = {
    "financial": {"id": "6a31807f17005505b70d5827", "name_de": "Financial documents", "name_en": "Financial documents", "shortName_de": "Finances", "shortName_en": "Finances"},
    "blueprints": {"id": "bp_doc_blueprints", "name_de": "Building blueprints", "name_en": "Building blueprints", "shortName_de": "Blueprints", "shortName_en": "Blueprints"},
    "medical": {"id": "bp_doc_medical", "name_de": "Medical documents", "name_en": "Medical documents", "shortName_de": "Medical", "shortName_en": "Medical"},
    "pmc": {"id": "bp_doc_pmc", "name_de": "PMC personnel files", "name_en": "PMC personnel files", "shortName_de": "PMC files", "shortName_en": "PMC files"},
    "project": {"id": "bp_doc_project", "name_de": "Project documentation", "name_en": "Project documentation", "shortName_de": "Project", "shortName_en": "Project"},
    "technical": {"id": "bp_doc_technical", "name_de": "Technical documentation", "name_en": "Technical documentation", "shortName_de": "Technical", "shortName_en": "Technical"},
    "test": {"id": "bp_doc_test", "name_de": "Test protocols", "name_en": "Test protocols", "shortName_de": "Test", "shortName_en": "Test"},
    "user": {"id": "bp_doc_user", "name_de": "User manuals", "name_en": "User manuals", "shortName_de": "User", "shortName_en": "User"},
    "transit": {"id": "bp_doc_transit", "name_de": "Transit documents", "name_en": "Transit documents", "shortName_de": "Transit", "shortName_en": "Transit"},
}

INSET_ANCHORS = {
    "customs": [
        (3350, 4097, 520, 1080, 3450, 1450),
        (2480, 2850, 1820, 2142, 2350, 1710),
        (2050, 2480, 1820, 2142, 1910, 1540),
        (780, 1180, 1600, 2142, 895, 1545),
    ],
    "shoreline": [
        (4650, 6668, 2250, 3700, 2380, 2780),
        (4650, 6668, 200, 1650, 2850, 2780),
        (3200, 4600, 3550, 4567, 2610, 3050),
    ],
    "reserve": [
        (3600, 4701, 1300, 2785, 2100, 1400),
        (0, 1200, 0, 1050, 1750, 1350),
        (3000, 4701, 0, 1050, 2350, 1450),
    ],
    "ground-zero": [
        (4800, 6920, 1500, 5500, 3200, 3400),
        (0, 1400, 2400, 4800, 1550, 4200),
        (4200, 5200, 3200, 4400, 3950, 3950),
    ],
}

PINNED_SPOT_IDS = {
    ("customs", 8): ["financial-5-2-2-1"],
    ("customs", 11): ["financial-5-2-1-1"],
    ("customs", 12): ["financial-5-1-3-1"],
    ("customs", 13): ["financial-5-1-2-1", "project-5-1-2-1"],
    ("customs", 23): ["project-5-2-2-2"],
    ("customs", 25): ["project-2-5-2-1"],
    ("customs", 26): ["project-5-2-2-1"],
}

def get_xy(spot, map_key=""):
    c = spot.get("coords")
    if not (isinstance(c, list) and len(c) >= 2):
        return 0.0, 0.0
    cy, cx = map(float, c[:2])
    for x0, x1, y0, y1, tx, ty in INSET_ANCHORS.get(map_key, []):
        if x0 <= cx <= x1 and y0 <= cy <= y1:
            rx = (cx - (x0 + x1) * 0.5) * 0.06
            ry = (cy - (y0 + y1) * 0.5) * 0.06
            return tx + rx, ty + ry
    return cx, cy
def doc_matches_cat(docs_list, cat):
    if not cat or cat.lower() == "transit":
        return True
    cat_l = cat.lower()
    for d in docs_list:
        txt = (d.get("name_en", "") + " " + d.get("name_de", "") + " " + d.get("shortName_en", "")).lower()
        if cat_l in txt:
            return True
    return False

def infer_floor_hint(desc, map_key="", raw_cx=0.0):
    d = (desc or "").lower()
    if map_key == "the-lab":
        return "underground" if raw_cx < 1100 else ("2" if raw_cx > 2450 else "1")
    if map_key == "interchange":
        return "underground" if raw_cx < 6620 else ("2" if raw_cx > 8280 else "1")
    if any(k in d for k in ("지하", "벙커", "bunker", "basement", "underground", "d2", "주차장")):
        return "underground"
    if "3층" in d or "3rd" in d:
        return "3"
    if "2층" in d or "2nd" in d:
        return "2"
    if "1층" in d or "1st" in d or "ground" in d:
        return "1"
    return None

def floor_compatible(master_floor, hint):
    if not hint or not master_floor:
        return True
    mf = master_floor.lower()
    if hint == "underground":
        return any(k in mf for k in ("bunker", "underground", "basement", "technical", "parking", "level_0", "sub"))
    if hint == "3":
        return "3" in mf or "third" in mf
    if hint == "2":
        return "2" in mf or "second" in mf
    if hint == "1":
        return "ground" in mf or "1" in mf or "first" in mf
    return True

def run_icp(ext_sub, mst_sub, map_key=""):
    ext_raw = np.array([get_xy(s, map_key) for s in ext_sub], dtype=float)
    mst_pts = np.array([[s["px"], s["py"]] for s in mst_sub], dtype=float)

    orientations = [
        lambda p: np.column_stack([p[:, 0], -p[:, 1]]),
        lambda p: np.column_stack([-p[:, 0], p[:, 1]]),
        lambda p: np.column_stack([p[:, 1], p[:, 0]]),
        lambda p: np.column_stack([-p[:, 1], -p[:, 0]]),
    ]

    m_mean = mst_pts.mean(axis=0)
    m_std = np.maximum(mst_pts.std(axis=0), 1.0)
    m_span = np.linalg.norm(mst_pts.max(axis=0) - mst_pts.min(axis=0)) or 1000.0

    n_e, n_m = len(ext_sub), len(mst_sub)
    cat_ok = np.zeros((n_e, n_m), dtype=bool)
    for i, esp in enumerate(ext_sub):
        for j, msp in enumerate(mst_sub):
            cat_ok[i, j] = doc_matches_cat(msp.get("docs", []), esp.get("category", ""))

    best_score = (-1, 1e18)
    best_pred = None

    for idx_o, orient in enumerate(orientations):
        o_pts = orient(ext_raw)
        o_mean = o_pts.mean(axis=0)
        o_std = np.maximum(o_pts.std(axis=0), 1.0)
        sx, sy = m_std / o_std
        tx, ty = m_mean - o_mean * np.array([sx, sy])

        for _ in range(25):
            pred = np.column_stack([o_pts[:, 0] * sx + tx, o_pts[:, 1] * sy + ty])
            BIG = 1e9
            cost = np.full((n_e, n_m), BIG, dtype=float)
            dists = np.linalg.norm(pred[:, None, :] - mst_pts[None, :, :], axis=2)
            valid = cat_ok & (dists < m_span * 0.14)
            cost[valid] = dists[valid]
            r_ind, c_ind = linear_sum_assignment(cost)
            pairs = [(r, c) for r, c in zip(r_ind, c_ind) if cost[r, c] < BIG]
            if len(pairs) < 2:
                break
            src = o_pts[[r for r, _ in pairs]]
            dst = mst_pts[[c for _, c in pairs]]
            sol_x, _, _, _ = np.linalg.lstsq(np.column_stack([src[:, 0], np.ones(len(pairs))]), dst[:, 0], rcond=None)
            sx, tx = sol_x.tolist()
            sol_y, _, _, _ = np.linalg.lstsq(np.column_stack([src[:, 1], np.ones(len(pairs))]), dst[:, 1], rcond=None)
            sy, ty = sol_y.tolist()

        pred = np.column_stack([o_pts[:, 0] * sx + tx, o_pts[:, 1] * sy + ty])
        BIG = 1e9
        cost = np.full((n_e, n_m), BIG, dtype=float)
        dists = np.linalg.norm(pred[:, None, :] - mst_pts[None, :, :], axis=2)
        valid = cat_ok & (dists < m_span * 0.09)
        cost[valid] = dists[valid]
        r_ind, c_ind = linear_sum_assignment(cost)
        hits = sum(1 for r, c in zip(r_ind, c_ind) if cost[r, c] < BIG)
        err = sum(cost[r, c] for r, c in zip(r_ind, c_ind) if cost[r, c] < BIG)
        bonus = 1 if idx_o == 0 else 0
        if (hits + bonus, -err) > best_score:
            best_score = (hits + bonus, -err)
            best_pred = pred

    return best_pred if best_pred is not None else mst_pts
total_matched = 0

for m_key, m_obj in master.items():
    ext_key = MAP_KEY_ALIAS.get(m_key, m_key.replace("-", "_"))
    ext_spots = [s for s in ext_data.get(ext_key, []) if s.get("images")]
    bp_spots = m_obj.get("bpDocs", [])

    if m_key == "icebreaker" and not bp_spots and ext_spots:
        vb_x, vb_y, vb_w, vb_h = [float(x) for x in m_obj.get("viewBox", "0 0 1000 1000").replace(",", " ").split()]
        generated = []
        for esp in ext_spots:
            cx, cy = get_xy(esp)
            mw, mh = esp.get("mw") or 7680.0, esp.get("mh") or 4320.0
            px = round(vb_x + (cx / mw) * vb_w, 2)
            py = round(vb_y + ((mh - cy) / mh) * vb_h, 2)
            doc_info = DOC_CATALOG.get(esp.get("category", "test").lower(), DOC_CATALOG["test"])
            generated.append({"docs": [doc_info], "px": px, "py": py, "sat_px": px, "sat_py": py, "floor": m_obj.get("defaultFloor", "Ground_Level"), "wikiImages": esp["images"]})
        m_obj["bpDocs"] = generated
        total_matched += len(generated)
        print(f"  {m_key:20s}: {len(generated):2d} / {len(generated):2d} Spots direkt mit Fotos angelegt")
        continue

    if not bp_spots or not ext_spots:
        continue

    for sp in bp_spots:
        sp.pop("wikiImages", None)

    ext_by_id = {s.get("id"): s for s in ext_spots if s.get("id")}
    pinned_e_ids, pinned_m_idx = set(), set()
    map_hits = 0

    for (pk_map, m_idx_val), ext_id_list in PINNED_SPOT_IDS.items():
        if pk_map != m_key or m_idx_val >= len(bp_spots):
            continue
        imgs = []
        for eid in ext_id_list:
            if eid in ext_by_id:
                imgs.extend(ext_by_id[eid]["images"])
                pinned_e_ids.add(eid)
        if imgs:
            bp_spots[m_idx_val]["wikiImages"] = list(dict.fromkeys(imgs))
            pinned_m_idx.add(m_idx_val)
            map_hits += 1

    rem_e_all = [i for i, s in enumerate(ext_spots) if s.get("id") not in pinned_e_ids]
    rem_m_all = [j for j in range(len(bp_spots)) if j not in pinned_m_idx]

    floor_groups = [("ALL", rem_e_all, rem_m_all)]
    if m_key in ("the-lab", "interchange"):
        floor_groups = []
        for fl_tag in ("underground", "1", "2"):
            e_idx = [i for i in rem_e_all if infer_floor_hint(ext_spots[i].get("desc", ""), m_key, next(iter(get_xy(ext_spots[i])))) == fl_tag]
            m_idx = [j for j in rem_m_all if floor_compatible(bp_spots[j].get("floor", ""), fl_tag)]
            if e_idx and m_idx:
                floor_groups.append((fl_tag, e_idx, m_idx))

    for fl_tag, e_idx, m_idx in floor_groups:
        if not e_idx or not m_idx:
            continue
        sub_e = [ext_spots[i] for i in e_idx]
        sub_m = [bp_spots[j] for j in m_idx]
        pred = run_icp(sub_e, sub_m, m_key)
        mst_pts = np.array([[s["px"], s["py"]] for s in sub_m], dtype=float)
        m_span = np.linalg.norm(mst_pts.max(axis=0) - mst_pts.min(axis=0)) or 1000.0
        BIG = 1e9
        cost = np.full((len(sub_e), len(sub_m)), BIG, dtype=float)
        for ii, esp in enumerate(sub_e):
            raw_cx, _ = get_xy(esp)
            fl_h = infer_floor_hint(esp.get("desc", ""), m_key, raw_cx)
            for jj, msp in enumerate(sub_m):
                if not doc_matches_cat(msp.get("docs", []), esp.get("category", "")):
                    continue
                d = float(np.linalg.norm(pred[ii] - mst_pts[jj]))
                if not floor_compatible(msp.get("floor", ""), fl_h):
                    d += m_span * 0.04
                if d <= m_span * 0.14:
                    cost[ii, jj] = d
        r_ind, c_ind = linear_sum_assignment(cost)
        for r, c in zip(r_ind, c_ind):
            if cost[r, c] < BIG:
                bp_spots[m_idx[c]]["wikiImages"] = ext_spots[e_idx[r]]["images"]
                map_hits += 1

    total_matched += map_hits
    print(f"  {m_key:20s}: {map_hits:2d} / {len(bp_spots):2d} Spots exakt 1:1 verknüpft")

if os.path.exists(manual_path):
    manual_links = json.load(open(manual_path, encoding="utf-8"))
    for mk, spots_dict in manual_links.items():
        if mk not in master:
            continue
        if "_full_bpDocs" in spots_dict:
            master[mk]["bpDocs"] = spots_dict["_full_bpDocs"]
            continue
        bp_list = master[mk].get("bpDocs", [])
        for idx_str, entry in spots_dict.items():
            if not idx_str.isdigit():
                continue
            idx_i = int(idx_str)
            if 0 <= idx_i < len(bp_list):
                if isinstance(entry, dict):
                    bp_list[idx_i]["wikiImages"] = entry.get("images", [])
                    if "verified" in entry:
                        bp_list[idx_i]["bpVerified"] = entry["verified"]
                    if "floor" in entry:
                        bp_list[idx_i]["floor"] = entry["floor"]
                    if "px" in entry and "py" in entry:
                        bp_list[idx_i]["px"], bp_list[idx_i]["py"] = entry["px"], entry["py"]
                else:
                    bp_list[idx_i]["wikiImages"] = entry

with open(master_path, "w", encoding="utf-8") as f:
    json.dump(master, f, ensure_ascii=False, indent=2)

print(f"\nFertig! Insgesamt {total_matched} Battlepass-Dokument-Spots verknüpft (manuelle Zuordnungen geschützt).")