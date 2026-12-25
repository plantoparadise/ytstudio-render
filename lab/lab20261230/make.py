import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
B = []

def S(say, set_, a=(), cam=None, **kw):
    b = {"say": say, "set": set_, "a": list(a)}
    if cam: b["cam"] = cam
    b.update(kw); B.append(b); return b

def H(x, y, s=1.0, build="big", **kw): return {"t": "h", "x": x, "y": y, "s": s, "build": build, **kw}
def G(x, y, s=1.0, **kw): return {"t": "g", "x": x, "y": y, "s": s, **kw}
def P(p, x=0, y=0, s=1.0, **kw): return {"t": "p", "p": p, "x": x, "y": y, "s": s, **kw}
def sfx(n, at=0.0, v=0.2): return {"n": n, "at": float(at), "v": v}

exec(open(os.path.join(HERE, "story.py"), encoding="utf-8").read())

json.dump({
    "title": TITLE, "description": DESC, "tags": TAGS, "hashtags": HASH,
    "voice": "am_michael", "speed": 1.04,
    "cast": {"you": ["am_puck", 1.02], "grandpa": ["bm_lewis", 0.96], "room": ["af_kore", 1.02]},
    "song": "sneaky", "thumb": {"words": "oops."}, "beats": B,
}, open(os.path.join(HERE, "script.json"), "w", encoding="utf-8"), indent=1)
print(len(B), sum(len(b["say"].split()) for b in B))
