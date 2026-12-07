import os
import re
import json

MASTER_PATH = os.path.join("Tarkov_Map_Daten", "tarkov_master_maps_pve.json")
EXT_PATH = os.path.join("Tarkov_Map_Daten", "bp_docs_external.json")

KOR_DICT = [
    ("3층 기숙사", "3-Storey Dorms"), ("2층 기숙사", "2-Storey Dorms"),
    ("가동", "3-Storey Dorms"), ("나동", "2-Storey Dorms"),
    ("서관", "West Wing"), ("동관", "East Wing"), ("북관", "North/Admin Wing"),
    ("백마", "White Knight"), ("흑마", "Black Knight"),
    ("머리동", "Black Pawn"), ("허리동", "White Pawn"), ("꼬리동", "Bishop"),
    ("블랙 비숍", "Black Bishop"), ("화이트 비숍", "White Bishop"), ("킹", "King"),
    ("신골조", "New Construction / Fortress"), ("구골조", "Old Construction"),
    ("인텔방", "Crackhouse (Intel)"), ("빨창", "Big Red"), ("올가", "Old Gas"),
    ("올드가스", "Old Gas"), ("보일러 빌딩", "Boiler Building"), ("판다공장", "Panda / Warehouse"),
    ("웨어하우스", "Warehouse"), ("발전소", "Power Station"), ("기상관측소", "Weather Station"),
    ("라디오 타워", "Radio Tower"), ("라디오타워", "Radio Tower"), ("피어보트", "Pier Boat"),
    ("주유소", "Gas Station"), ("코티지", "Cottage"), ("코테지", "Cottage"),
    ("밀수꾼 캠프", "Smuggler's Camp"), ("버스정류장", "Bus Terminal"), ("전망대", "Observation Tower"),
    ("주차장", "Parking / Basement"), ("지하", "Underground / Keller"), ("벙커", "Bunker"),
    ("가드 데스크", "Guard Desk"), ("책상", "Schreibtisch"), ("선반", "Regal"),
    ("책장", "Bücherregal"), ("침대", "Bett"), ("소파", "Sofa"), ("의자", "Stuhl"),
    ("금고", "Safe"), ("창고", "Lagerhalle"), ("컨테이너", "Container"), ("옥상", "Dach"),
    ("입구", "Eingang"), ("구석", "Ecke"), ("창가", "Fensterbank"), ("방 안", "im Raum"),
]

def translate_kor(text):
    if not text:
        return ""
    res = text.replace("\n", " ").strip()
    for k, v in KOR_DICT:
        res = res.replace(k, v)
    res = re.sub(r"(\d+)\s*층", r"\1. Stock", res)
    res = re.sub(r"(\d+)\s*호", r"Zimmer \1", res)
    return res

ext_data = json.load(open(EXT_PATH, encoding="utf-8")) if os.path.exists(EXT_PATH) else {}
img_to_desc = {}
for spots in ext_data.values():
    for sp in spots:
        raw = (sp.get("desc") or "").replace("\n", " ").strip()
        de_txt = translate_kor(raw)
        for img_path in sp.get("images", []):
            img_to_desc[img_path] = {"de": de_txt, "raw": raw}

master = json.load(open(MASTER_PATH, encoding="utf-8"))
updated = 0
for m in master.values():
    for spot in m.get("bpDocs", []):
        descs = {}
        for img_path in spot.get("wikiImages", []):
            if img_path in img_to_desc:
                descs[img_path] = img_to_desc[img_path]
        if descs:
            spot["imgDescriptions"] = descs
            updated += 1

with open(MASTER_PATH, "w", encoding="utf-8") as f:
    json.dump(master, f, ensure_ascii=False, indent=2)

print(f"Fertig! {updated} BP-Spots mit Bild-Beschreibungen verknüpft.")