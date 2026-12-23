"""Short helpers for the shot data."""
def _b(say, kw):
    d = {"say": say}
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def st(say, *cast, **kw):      # street
    return _b(say, dict(k="street", cast=list(cast), **kw))
def room(say, **kw): return _b(say, dict(k="room", **kw))
def store(say, **kw): return _b(say, dict(k="store", **kw))
def mp(say, **kw): return _b(say, dict(k="map", **kw))
def fly(say, **kw): return _b(say, dict(k="flight", **kw))
def chart(say, bars, **kw): return _b(say, dict(k="chart", bars=bars, **kw))
def W(c, x, **kw): return dict(c=c, x=x, **kw)          # a building
def BL(x, **kw): kw.setdefault("hat", "captain"); return W("blue", x, **kw)
def RD(x, **kw): return W("red", x, **kw)
def P(p, x, y, **kw): return dict(p=p, x=x, y=y, **kw)  # a prop
def D(x, **kw): return dict(x=x, **kw)                  # the debt creature
def Pe(x, **kw): return dict(x=x, **kw)                 # a person
def fx(n, at=0.0, v=0.22): return {"n": n, "at": float(at), "v": v}
def cam(x, y, z): return [x, y, z]
def face(x, z=1.9, y=600): return [x, y, z]
