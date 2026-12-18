"""Hussly signature sound effects, synthesized (no samples, no copyright). 48 kHz stereo float arrays.
  python tools/hussly_sfx.py <outdir>      writes every effect as wav so you can listen
Used by mixaudio.py through props["sfx"] = [[time_s, name, gain], ...].
"""
import os, sys
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def _t(d):
    return np.arange(int(d * SR)) / SR


def _env(n, a, r):  # attack/release envelope in seconds
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def _lp(x, k):  # one-pole low-pass, k in (0,1]; k can be an array (sweep)
    y = np.empty_like(x); acc = 0.0
    k = np.broadcast_to(k, x.shape)
    for i in range(len(x)):
        acc += k[i] * (x[i] - acc); y[i] = acc
    return y


def _st(x, w=0.0):  # mono -> stereo with optional width (tiny delay)
    d = int(w * SR)
    r = np.concatenate([np.zeros(d), x[:len(x) - d]]) if d else x
    return np.stack([x, r], 1).astype(np.float32)


def whoosh(d=0.45):
    n = int(d * SR); t = _t(d)
    k = 0.02 + 0.25 * np.sin(np.pi * t / d) ** 2  # filter opens then closes
    x = _lp(rng.standard_normal(n), k) * np.sin(np.pi * t / d) ** 1.5
    return _st(x / (np.abs(x).max() + 1e-9) * 0.8, 0.006)


def boom(d=1.6):
    t = _t(d)
    f = 70 * np.exp(-t * 2.2) + 32  # pitch drop
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    click = _lp(rng.standard_normal(len(t)), 0.35) * np.exp(-t * 30) * 0.6
    x = np.tanh((sub + click) * 1.8)
    return _st(x / np.abs(x).max() * 0.95)


def hit(d=1.2):  # cinematic impact for the end card: boom + bright crack
    b = boom(d)[:, 0]
    t = _t(d)
    crack = _lp(rng.standard_normal(len(t)), 0.8) * np.exp(-t * 14) * 0.5
    x = np.tanh(b + crack)
    return _st(x / np.abs(x).max() * 0.95, 0.004)


def riser(d=2.6):
    t = _t(d)
    f = 180 * (2 ** (t / d * 3))  # rises 3 octaves
    tone = sum(np.sin(2 * np.pi * np.cumsum(f * m) / SR) / m for m in (1, 1.5, 2.01))
    noise = _lp(rng.standard_normal(len(t)), 0.05 + 0.5 * t / d)
    x = (tone * 0.35 + noise * 0.6) * (t / d) ** 2.2
    x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    return _st(x / np.abs(x).max() * 0.85, 0.008)


def heartbeat(beats=4, bpm=88):
    per = 60 / bpm; d = per * beats
    out = np.zeros(int(d * SR))
    for i in range(beats):
        for off, g in ((0, 1.0), (0.22, 0.7)):
            t = _t(0.25)
            thump = np.sin(2 * np.pi * (55 * np.exp(-t * 8) + 38) * t) * np.exp(-t * 18) * g
            s = int((i * per + off) * SR); out[s:s + len(thump)] += thump[:len(out) - s]
    return _st(np.tanh(out * 1.6) * 0.9)


def tick(d=0.09):
    t = _t(d)
    x = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) + _lp(rng.standard_normal(len(t)), 0.9) * np.exp(-t * 200) * 0.4
    return _st(x * 0.8)


def glitch(d=0.35):
    t = _t(d); x = np.zeros(len(t))
    for i in range(7):
        a, b = int(rng.uniform(0, d - 0.05) * SR), int(rng.uniform(0.02, 0.06) * SR)
        f = rng.uniform(300, 2600)
        x[a:a + b] += np.sign(np.sin(2 * np.pi * f * t[:b])) * rng.uniform(0.3, 0.7)
    return _st(_lp(x, 0.6) * _env(len(t), 0.002, 0.05), 0.01)


def ding(d=1.0):
    t = _t(d)
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * g for f, k, g in ((1320, 4, 1), (2640, 7, 0.35), (3960, 11, 0.15)))
    return _st(x / np.abs(x).max() * 0.6, 0.003)


def pop(d=0.12):  # caption / small appear
    t = _t(d)
    x = np.sin(2 * np.pi * (900 - 600 * t / d) * t) * np.exp(-t * 40)
    return _st(x * 0.6)


SFX = {"whoosh": whoosh, "boom": boom, "hit": hit, "riser": riser, "heartbeat": heartbeat, "tick": tick, "glitch": glitch, "ding": ding, "pop": pop}
_cache = {}


def get(name):
    if name not in _cache:
        _cache[name] = SFX[name]()
    return _cache[name]


def auto_cues(plan, timings, end_t):
    """Signature sound design from the story structure (no manual work):
    whoosh on location changes, boom on big reveals, heartbeat under fear, ticks on countdowns,
    glitch when something impossible appears, riser into the cliffhanger + hit on the end card."""
    beats = plan.get("beats") or []
    says = [s for s in timings.get("segments", []) if s.get("kind") == "say"]
    cues, last_loc = [], None
    for i, b in enumerate(beats[:len(says)]):
        t0 = says[i]["t0"]
        face, shot, do = b.get("face"), b.get("shot"), b.get("do")
        props = {p.get("type") for p in b.get("props") or []}
        if i and b.get("loc") != last_loc:
            cues.append([max(0, t0 - 0.18), "whoosh", 0.35])
        if face in ("shock", "terror", "panic") or shot == "reveal":
            cues.append([t0, "boom", 0.5])
        if do in ("scared", "hide") or face == "terror":
            cues.append([t0, "heartbeat", 0.35])
        if "countdown" in props:
            for k in range(4): cues.append([t0 + 0.2 + k * 0.5, "tick", 0.3])
        if props & {"monster", "creature_crowd", "screen", "machine"}:
            cues.append([t0 + 0.1, "glitch", 0.25])
        last_loc = b.get("loc")
    # thin out: never two booms closer than 3 s (keeps impacts special)
    out, last = [], {}
    for c in sorted(cues):
        if c[1] in ("boom", "heartbeat") and c[0] - last.get(c[1], -99) < 3.0:
            continue
        last[c[1]] = c[0]; out.append(c)
    if end_t > 4:
        out += [[end_t - 2.6, "riser", 0.4], [end_t, "hit", 0.6]]
    return out


if __name__ == "__main__":
    import soundfile as sf
    d = sys.argv[1] if len(sys.argv) > 1 else "sfx_out"
    os.makedirs(d, exist_ok=True)
    for k, fn in SFX.items():
        sf.write(os.path.join(d, k + ".wav"), fn(), SR)
    print("wrote", ", ".join(SFX), "->", d)
