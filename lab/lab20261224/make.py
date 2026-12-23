"""Writes script.json. Chapters are in part1.py, part2.py, ... (one list of beats each)."""
import json, glob, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
from kit import *  # noqa
beats = []
for p in sorted(glob.glob(os.path.join(HERE, "part*.py"))):
    ns = {}
    exec("from kit import *\n" + open(p, encoding="utf-8").read(), ns)
    beats += ns["B"]
meta = json.load(open(os.path.join(HERE, "meta.json"), encoding="utf-8"))
meta["beats"] = beats
json.dump(meta, open(os.path.join(HERE, "script.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(beats), "shots", sum(len(b["say"].split()) for b in beats), "words", sum(1 for b in beats if b.get("by")), "spoken by characters")
