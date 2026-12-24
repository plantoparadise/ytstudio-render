# Writes script.json. Each B(...) is one spoken line = one shot.
import json, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
beats = []
def B(say, k='close', **kw):
    b = dict(say=say, k=k, **kw); beats.append(b); return b
def A(who, x, y=930, s=2.4, **kw): return dict(who=who, x=x, y=y, s=s, **kw)
def bush(x, n, y=800, s=1.6, **kw): return dict(x=x, n=n, y=y, s=s, **kw)
def sfx(n, at=0.0, v=0.2): return dict(n=n, at=float(at), v=v)
for part in sorted(glob.glob(os.path.join(HERE, 'part*.py'))):
    exec(open(part, encoding='utf-8').read())
script = dict(
    title="They Escaped the Greedy Ones. Then One Washed Ashore.",
    description="We built four islands of tiny creatures, let them evolve, and never touched them again. Out of thousands of runs, we filmed the most dramatic one. One family got away from the hungry ones and built a paradise. Then a stranger washed up on the beach.\n\nWhich family would you have bet on?\n\nSources:\nOur own simulation: four islands, 3,018 creatures, then 1,000 repeat runs.\nhttps://en.wikipedia.org/wiki/St._Matthew_Island\nhttps://en.wikipedia.org/wiki/Evolutionary_suicide",
    tags=["evolution", "evolution simulator", "natural selection", "simulation", "tragedy of the commons", "science story", "nature documentary", "genetics", "survival", "artificial life"],
    hashtags=["#evolution", "#simulation", "#science"],
    voice="bm_george", speed=1.04,
    cast={"moss": ["am_puck", 0.94], "pip": ["af_sky", 1.1], "rusty": ["am_fenrir", 1.08], "biggs": ["am_onyx", 0.9], "last": ["af_heart", 0.95], "hermit": ["am_onyx", 1.0], "red": ["am_echo", 1.12], "three": ["af_bella", 1.12]},
    song="sneaky", thumb={"v": 1}, beats=beats)
json.dump(script, open(os.path.join(HERE, 'script.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(beats), 'shots,', sum(len(b['say'].split()) for b in beats), 'words')
