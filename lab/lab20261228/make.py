import json, os
B = []
def add(say, k="home", by=None, **kw):
    b = {"say": say, "k": k, **kw}
    if by: b["by"] = by
    B.append(b); return b
def C(w, x=960, y=940, s=1.0, **kw): return {"w": w, "x": x, "y": y, "s": s, **kw}
def P(n, x=960, y=900, s=1.0, **kw): return {"n": n, "x": x, "y": y, "s": s, **kw}
def F(c, lon, lat, s=1.0, **kw): return {"c": c, "lon": lon, "lat": lat, "s": s, **kw}
def sfx(*a): return [{"n": n, "at": t, "v": v} for n, t, v in a]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "story.py")).read())
B[-1]["subscribe"] = True
json.dump({**META, "beats": B}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "script.json"), "w"), indent=0)
print(len(B), "shots", sum(len(b["say"].split()) for b in B), "words")
