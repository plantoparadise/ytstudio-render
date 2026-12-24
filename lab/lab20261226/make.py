# Writes script.json. Each B(...) is one spoken line = one shot. The story is in part*.py.
import json, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
beats = []
def B(say, set='yard', act=(), by=None, **kw):
    b = dict(say=say, set=set, act=[a for a in act if a], **kw)
    if by: b['by'] = by
    beats.append(b); return b
def R(age, x, y, s, **kw): return dict(r=1, age=age, x=x, y=y, s=s, **kw)          # Gary
def H(age, x, y, s, **kw): return dict(h=1, age=age, x=x, y=y, s=s, **kw)          # huge head
def M(who, x, y=930, s=1.0, **kw): return dict(m=who, x=x, y=y, s=s, **kw)         # a person
def G(x, y, s=1.0, **kw): return dict(g=1, x=x, y=y, s=s, **kw)                    # the pigeon
def P(p, x, y, s=1.0, **kw): return dict(p=p, x=x, y=y, s=s, **kw)                 # a thing
def sfx(n, at=0.0, v=0.2): return dict(n=n, at=float(at), v=v)
for part in sorted(glob.glob(os.path.join(HERE, 'part*.py'))):
    exec(open(part, encoding='utf-8').read())
exec(open(os.path.join(HERE, 'meta.py'), encoding='utf-8').read())
json.dump(script, open(os.path.join(HERE, 'script.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(beats), 'shots,', sum(len(b['say'].split()) for b in beats), 'words,', sum(len(b['say'].split()) for b in beats if b.get('by')), 'spoken by characters')
