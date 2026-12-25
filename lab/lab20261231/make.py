import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
B = []
def S(say, set_, a=(), cam=None, **kw):
    b = {"say": say, "set": set_, "a": list(a)}
    if cam: b["cam"] = cam
    b.update(kw); B.append(b); return b
def I(t, x=0, y=0, s=1.0, **kw): return {"t": t, "x": x, "y": y, "s": s, **kw}
def D(x=700, y=900, s=1.0, **kw): return I("d", x, y, s, **kw)
def K(x, y=900, age=16, s=1.0, **kw): return I("k", x, y, s, age=age, **kw)
def F(x, y=900, who="a", s=1.0, **kw): return I("f", x, y, s, who=who, **kw)
def sfx(n, at=0.0, v=0.2): return {"n": n, "at": float(at), "v": v}
for f in sorted(x for x in os.listdir(HERE) if x.startswith("part") and x.endswith(".py")):
    exec(open(os.path.join(HERE, f), encoding="utf-8").read())
json.dump({
    "title": TITLE, "description": DESC, "tags": TAGS, "hashtags": HASH,
    "voice": "am_michael", "speed": 1.04,
    "cast": {"you": ["af_heart", 1.02], "orrin": ["bm_george", 0.96], "bren": ["af_sarah", 1.04]},
    "song": "piano", "thumb": {"words": "NOT HER."}, "beats": B,
}, open(os.path.join(HERE, "script.json"), "w", encoding="utf-8"), indent=1)
print(len(B), sum(len(b["say"].split()) for b in B))
