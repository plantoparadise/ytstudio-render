# Builds script.json. Parts p1.py .. p8.py add beats with say(); helpers below describe who is where.
import json, os, glob
HERE = os.path.dirname(os.path.abspath(__file__))
B = []

def K(x, y, s, age, **kw): return dict(t='k', x=x, y=y, s=s, age=age, **kw)
def M(who, x, y, s=1.0, **kw): return dict(t='m', who=who, x=x, y=y, s=s, **kw)
def P(p, x, y, s=1.0, **kw): return dict(t='p', p=p, x=x, y=y, s=s, **kw)
def A(t, **kw): return dict(t=t, **kw)
def C(x, y, z, x2=None, y2=None, z2=None): return [x, y, z, x if x2 is None else x2, y if y2 is None else y2, z * 1.07 if z2 is None else z2]

def say(text, set='black', a=(), cam=None, by=None, hold=None, sfx=None, chapter=None, song=None, **kw):
    b = dict(say=text, set=set, a=list(a))
    if cam: b['cam'] = cam
    for k, v in (('by', by), ('hold', hold), ('chapter', chapter), ('song', song)):
        if v is not None: b[k] = v
    if sfx: b['sfx'] = [dict(n=n, at=float(at), v=v) for n, at, v in sfx]
    b.update(kw); B.append(b)

def knocks(*at, v=.45): return [('stamp', k, v) for k in at]

for f in sorted(glob.glob(os.path.join(HERE, 'p[0-9].py'))):
    exec(open(f, encoding='utf-8').read())

META = json.load(open(os.path.join(HERE, 'meta.json'), encoding='utf-8'))
if B: B[-1]['subscribe'] = True
json.dump({**META, 'beats': B}, open(os.path.join(HERE, 'script.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(B), 'beats', sum(len(b['say'].split()) for b in B), 'words')
