import json, os
B = []
def who(w, x, y, s=1, **k): return dict(t='who', who=w, x=x, y=y, s=s, **k)
def lamp(x, y, s=1, **k): return dict(t='lamp', x=x, y=y, s=s, **k)
def p(name_, x, y, s=1, **k): return dict(t='p', p=name_, x=x, y=y, s=s, **k)
def fx(t, x=0, y=0, **k): return dict(t=t, x=x, y=y, **k)
def S(say, set='sea', a=None, cam=None, o=None, **k):
    b = dict(say=say, set=set, a=a or [])
    if cam: b['cam'] = cam
    if o: b['o'] = o
    b.update(k)
    B.append(b)
    return b
def sfx(*l): return [dict(n=n, at=a, v=v) for n, a, v in l]

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'story.py'), encoding='utf-8').read())

doc = dict(
    title="What If You Secretly Lived at the Bottom of the Ocean for 10 Years?",
    description="", tags=[], hashtags=[], voice="am_michael", speed=1.04,
    cast={"you": ["af_heart", 1.04], "junie": ["af_sarah", 1.06], "tot": ["af_sky", 1.14], "mum": ["af_nicole", 1.05], "pell": ["bm_george", 1.02]},
    song="piano", thumb={"v": 0, "words": "DON'T|TURN AROUND"}, beats=B)
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'meta.json')):
    doc.update(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'meta.json'), encoding='utf-8')))
B[-1]['subscribe'] = True
json.dump(doc, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'script.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(B), 'shots', sum(len(b['say'].split()) for b in B), 'words')
