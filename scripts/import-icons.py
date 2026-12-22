#!/usr/bin/env python3
"""匯入使用者手動下載的 256px 數碼獸圖示（檔名 <name>-icon.png/.webp）到 client/public/digimon/<slug>.webp。
用法：python3 scripts/import-icons.py <解壓資料夾> [--dry]
依英文名比對 slug（忽略大小寫、空格、連字號、標點），比對不到的會列出來。
"""
import json, re, sys, os, glob
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(f"{root}/client/src/data/digimon.json"))
mons = list(d.values()) if isinstance(d, dict) else d
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
by = {}
for m in mons:
    by[norm(m["en"])] = m["slug"]; by[norm(m["slug"])] = m["slug"]
ALIASES = {
    "bacchusmon-dm": "bacchusmon-drunk-mode", "beelzemon-bm": "beelzemon-blast-mode",
    "belphemon-rm": "belphemon-rage-mode", "belphemon-sm": "belphemon-sleep-mode",
    "chronomon-dm": "chronomon-destroy-mode", "chronomon-hm": "chronomon-holy-mode",
    "craniamon-plus-enbarrmon": "craniamon-enbarrmon", "gallantmon-cm": "gallantmon-crimson-mode",
    "imperialdramon-dm": "imperialdramon-dragon-mode", "imperialdramon-fm": "imperialdramon-fighter-mode",
    "imperialdramon-pm": "imperialdramon-paladin-mode", "junomon-hm": "junomon-hysteric-mode",
    "jupitermon-wm": "jupitermon-wrath-mode", "leopardmon-lm": "leopardmon-leopard-mode",
    "lucemon-cm": "lucemon-falldown-mode", "lucemon-sm": "lucemon-satan-mode",
    "miragegaogamon-bm": "miragegaogamon-burst-mode", "omnimon-mm": "omnimon-merciful-mode",
    "ravemon-bm": "ravemon-burst-mode", "rosemon-bm": "rosemon-burst-mode",
    "shinegreymon-bm": "shinegreymon-burst-mode", "titamon-plus-skullbaluchimon": "titamon-skullbaluchimon",
    "cerberusmon-wm": "cerberusmon-werewolf-mode",
}
src = sys.argv[1]; dry = "--dry" in sys.argv
files = [f for f in glob.glob(f"{src}/**/*", recursive=True) if os.path.isfile(f) and "/__MACOSX/" not in f and not os.path.basename(f).startswith("._")]
ok, miss = [], []
for f in sorted(files):
    raw = os.path.basename(f).split("-icon")[0].lower().replace("_", "-")
    n = norm(raw)
    s = ALIASES.get(raw) or by.get(n)
    if not s: miss.append(os.path.basename(f)); continue
    if not dry:
        im = Image.open(f).convert("RGBA")
        if max(im.size) > 256: im.thumbnail((256, 256), Image.LANCZOS)
        im.save(f"{root}/client/public/digimon/{s}.webp", "WEBP", quality=92, method=4)
    ok.append((os.path.basename(f), s))
print(f"ok {len(ok)}  miss {len(miss)}")
for a, b in ok: print("  ", a, "->", b)
for a in miss: print("  MISS", a)
