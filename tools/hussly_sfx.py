"""Hussly signature sound effects, synthesized (no samples, no copyright). 48 kHz stereo float arrays.
  python tools/hussly_sfx.py <outdir>      writes every effect as wav so you can listen
Used by mixaudio.py through props["sfx"] = [[time_s, name, gain], ...].
Two cue names are music moves, not sounds (third value = duration s): "cut" = music drops to dead silence,
"muffle" = music goes low-passed / underwater (tension).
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
        b = min(b, len(x) - a)  # the last blip may run past the end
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


# ---- "anime edit" kit, modelled on the reference reels' sound design (all synthesized) ----
def _box(x, w):  # cheap low-pass: moving average of w samples (vectorised, fast on long music)
    c = np.cumsum(np.concatenate([np.zeros(w), x]))
    return (c[w:] - c[:-w]) / w


def impact(d=1.4):  # anime punch: hard transient + 808 sub + noise burst + short room tail
    t = _t(d)
    sub = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t * 18)) / SR) * np.exp(-t * 2.8)
    snap = rng.standard_normal(len(t)) * np.exp(-t * 60)
    body = _box(rng.standard_normal(len(t)), 6) * np.exp(-t * 9) * 0.7
    tail = _box(rng.standard_normal(len(t)), 3) * np.exp(-t * 4) * 0.12
    x = np.tanh((sub * 1.4 + snap * 0.8 + body + tail) * 1.6)
    return _st(x / np.abs(x).max() * 0.97, 0.003)


def drop(d=2.6):  # the bass slam when the music comes back after a silence cut
    t = _t(d)
    f = 55 * 2 ** (-t * 0.35) + 60 * np.exp(-t * 25)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.1)
    click = rng.standard_normal(len(t)) * np.exp(-t * 80) * 0.5
    x = np.tanh((sub + click) * 2.2)
    x[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    return _st(x / np.abs(x).max() * 0.97)


def reverse(d=0.9):  # reverse cymbal / suck-in that ENDS at the cue time (cue it at t - 0.9)
    t = _t(d)
    n = rng.standard_normal(len(t))
    hi = n - _box(n, 4)  # bright
    x = (hi * np.exp(-t * 4.5))[::-1]
    x[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return _st(x / np.abs(x).max() * 0.7, 0.01)


def swish(d=0.22):  # fast camera rush
    t = _t(d)
    n = rng.standard_normal(len(t))
    x = (n - _box(n, 3)) * 0.5 + _box(n, 8)
    x *= np.sin(np.pi * (t / d) ** 0.6) ** 2
    return _st(x / np.abs(x).max() * 0.75, 0.004)


def rumble(d=2.2):  # debris / ground shake under an aura burst
    t = _t(d)
    x = _box(_box(rng.standard_normal(len(t)), 120), 120) * (1 + 0.5 * np.sin(2 * np.pi * 9 * t))
    x *= _env(len(t), 0.05, 1.2)
    return _st(np.tanh(x / np.abs(x).max() * 1.5) * 0.9, 0.02)


def aura(d=4.5):  # sustained choir-like minor chord with vibrato (the "aura" moment)
    t = _t(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t / 1.2, 0, 1)
    x = np.zeros(len(t))
    for f0, g in ((110, 1), (130.8, .7), (164.8, .8), (220, .6), (261.6, .4)):
        ph = 2 * np.pi * np.cumsum(f0 * vib) / SR
        for h in range(1, 12):  # "aah" vowel: boost harmonics near 700 Hz and 1200 Hz
            fh = f0 * h
            w = np.exp(-((fh - 700) / 260) ** 2) + 0.6 * np.exp(-((fh - 1200) / 300) ** 2) + 0.25 / h
            x += np.sin(h * ph + h * f0) * w * g
    shimmer = (rng.standard_normal(len(t)) - _box(rng.standard_normal(len(t)), 2)) * 0.02
    x = (x + shimmer) * _env(len(t), 0.7, 1.6)
    return _st(x / np.abs(x).max() * 0.8, 0.012)


SFX.update(impact=impact, drop=drop, reverse=reverse, swish=swish, rumble=rumble, aura=aura)


REAL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "video", "public", "sfx", "real")  # real recordings (CC0), used as "real/bite"


def get(name):
    if name not in _cache:
        if name.startswith("real/"):
            import subprocess
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(REAL, name[5:] + ".mp3"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
            _cache[name] = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
        else:
            if name not in SFX:  # a wrong name must never stop a finished Short: same-named recording, else the closest sound
                import difflib
                alt = "real/" + name if os.path.exists(os.path.join(REAL, name + ".mp3")) else (difflib.get_close_matches(name, SFX, 1, 0.5) or ["whoosh"])[0]
                print(f"unknown sound {name!r}: using {alt!r}", flush=True)
                _cache[name] = get(alt)
            else:
                _cache[name] = SFX[name]()
    return _cache[name]


# ---- reference-matched hits: the "shing -> dead silence -> wall" move ----
def shing(d=0.7):  # bright metallic glint (blade catching light): inharmonic partials + shimmer
    t = _t(d)
    x = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * k) * g for i, (f, k, g) in enumerate(((3520, 5, 1), (4987, 7, 0.7), (6240, 9, 0.5), (7905, 12, 0.35), (9310, 15, 0.25))))
    x *= 1 + 0.4 * np.sin(2 * np.pi * 23 * t)
    n = rng.standard_normal(len(t)); air = (n - _box(n, 2)) * np.exp(-t * 18) * 0.25
    x = (x / 2.5 + air) * _env(len(t), 0.003, 0.3)
    return _st(x / np.abs(x).max() * 0.6, 0.009)


def wall(d=2.2):  # the reference "drop": dense full-band explosion + distorted sub, long tail
    t = _t(d)
    sub = np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t * 14)) / SR) * np.exp(-t * 1.3)
    n = rng.standard_normal(len(t))
    body = _box(n, 4) * np.exp(-t * 2.6) * 0.9          # wide crunchy noise (mid band)
    rumble = _box(_box(n, 40), 40) * np.exp(-t * 1.5) * 6  # low rumble
    crack = (n - _box(n, 2)) * np.exp(-t * 35) * 0.8     # bright transient
    x = np.tanh((sub * 1.6 + body + rumble + crack) * 2.0)
    x[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
    return _st(x / np.abs(x).max() * 0.98, 0.012)


SFX.update(shing=shing, wall=wall)


def crack(d=0.9):  # glass/rock shatter layer for big impacts: clustered bright ticks + crunchy crumble
    t = _t(d); x = np.zeros(len(t))
    for i in range(70):
        a = int(abs(rng.normal(0, 0.12)) * SR); ln = int(rng.uniform(0.004, 0.02) * SR)
        if a + ln >= len(t): continue
        g = rng.standard_normal(ln); g = g - _box(g, 2)
        x[a:a + ln] += g * np.exp(-np.arange(ln) / ln * 4) * rng.uniform(0.3, 1.0) * np.exp(-a / SR * 5)
    crumble = _box(rng.standard_normal(len(t)), 12) * np.exp(-t * 4) * (1 + np.sin(2 * np.pi * 31 * t)) * 0.6
    x = np.tanh((x + crumble) * 1.5)
    return _st(x / np.abs(x).max() * 0.85, 0.007)


def step(d=0.22):  # cobblestone footstep: soft thud + small stone clack
    t = _t(d)
    thud = np.sin(2 * np.pi * (90 * np.exp(-t * 20) + 55) * t) * np.exp(-t * 35)
    n = rng.standard_normal(len(t)); clack = (n - _box(n, 3)) * np.exp(-t * 120) * 0.5
    return _st((thud + clack) * 0.6)


SFX.update(crack=crack, step=step)


# ---- everyday sounds for the wordless Shorts ----
def _norm(x, g, w=0.006): return _st(x / (np.abs(x).max() + 1e-9) * g, w)


def _crackle(t, rate, lo, hi, dec):
    x = np.zeros(len(t))
    for _ in range(int(rate * len(t) / SR)):
        a = int(rng.integers(0, len(t))); ln = int(rng.uniform(lo, hi) * SR)
        if a + ln < len(t): g = np.diff(rng.standard_normal(ln + 1)); x[a:a + ln] += g * np.exp(-np.arange(ln) / ln * dec) * rng.uniform(0.2, 1)
    return x


def fire(d=3.0):  # campfire: soft roar + crackles
    t = _t(d); return _norm((_box(rng.standard_normal(len(t)), 30) * 2.2 + _crackle(t, 16, 0.002, 0.012, 5) * 0.8) * _env(len(t), 0.2, 0.6), 0.4)


def sizzle(d=2.2):  # food on something hot
    t = _t(d); n = np.diff(rng.standard_normal(len(t) + 1)); return _norm((n * 0.35 * (1 + 0.3 * np.sin(2 * np.pi * 7 * t)) + _crackle(t, 60, 0.001, 0.005, 4)) * _env(len(t), 0.02, 1.2), 0.4)


def ignite(d=1.0):  # it catches fire: whoomp
    t = _t(d); n = _box(rng.standard_normal(len(t)), 14); return _norm(n * np.exp(-((t - 0.16) / 0.17) ** 2) * 3 + np.sin(2 * np.pi * (60 + 50 * np.exp(-t * 9)) * t) * np.exp(-t * 6) * 0.8 + _crackle(t, 20, 0.002, 0.01, 5) * 0.3, 0.8)


def bite(d=0.3):  # soft bite
    t = _t(d); return _norm(_box(_crackle(t, 70, 0.004, 0.02, 4), 3) * np.exp(-t * 14) + np.sin(2 * np.pi * 160 * t) * np.exp(-t * 40) * 0.5, 0.6)


def crunch(d=0.45):  # burnt / crispy bite
    t = _t(d); return _norm(_crackle(t, 260, 0.002, 0.012, 4) * (np.exp(-t * 16) + 0.7 * np.exp(-np.maximum(0, t - 0.14) * 18) * (t > 0.14)), 0.8)


def boing(d=0.6):
    t = _t(d); f = 190 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5); p = 2 * np.pi * np.cumsum(f) / SR; return _norm((np.sin(p) + 0.4 * np.sin(2 * p)) * np.exp(-t * 6) * _env(len(t), 0.004, 0.1), 0.6)


def splat(d=0.35):
    t = _t(d); return _norm(_box(rng.standard_normal(len(t)), 7) * np.exp(-t * 18) + np.sin(2 * np.pi * (240 * np.exp(-t * 22) + 70) * t) * np.exp(-t * 18), 0.7)


def poof(d=0.6):  # crumbles to dust
    t = _t(d); return _norm(_box(rng.standard_normal(len(t)), 9) * np.minimum(1, t / 0.02) * np.exp(-t * 7), 0.55)


def blow(d=0.7):  # blowing air
    t = _t(d); n = rng.standard_normal(len(t)); return _norm((_box(n, 5) - _box(n, 26)) * np.sin(np.pi * t / d) ** 1.3, 0.45)


def sparkle(d=1.3):  # magic / "delicious"
    t = _t(d); x = np.zeros(len(t))
    for i, f in enumerate((1568, 1976, 2349, 3136, 3951)):
        a = int(i * 0.07 * SR); q = t[:len(t) - a]; x[a:] += np.sin(2 * np.pi * f * q) * np.exp(-q * 5)
    return _norm(x, 0.4, 0.011)


def sadhorn(d=1.5):  # two falling notes: it went wrong
    t = _t(d); f = np.where(t < 0.42, 233, 185 - 14 * np.clip((t - 0.6) / 0.8, 0, 1)) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t)); p = 2 * np.pi * np.cumsum(f) / SR
    e = np.where(t < 0.42, np.minimum(1, t / 0.03) * np.clip((0.4 - t) / 0.05, 0, 1), np.minimum(1, np.maximum(0, t - 0.42) / 0.03) * np.exp(-np.maximum(0, t - 0.7) * 3))
    return _norm(sum(np.sin(k * p) / k ** 1.3 for k in range(1, 7)) * e, 0.45)


SFX.update(fire=fire, sizzle=sizzle, ignite=ignite, bite=bite, crunch=crunch, boing=boing, splat=splat, poof=poof, blow=blow, sparkle=sparkle, sadhorn=sadhorn)


def ambience(dur, seed=4):  # quiet night-town bed: wind + distant murmur, very low under everything
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    wind = _box(_box(r.standard_normal(n), 60), 60) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t + 1))
    mur = _box(r.standard_normal(n), 9) - _box(r.standard_normal(n), 30)
    mur *= 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 0.23 * t + 2))
    x = wind / (np.abs(wind).max() + 1e-9) + mur / (np.abs(mur).max() + 1e-9) * 0.35
    return _st(x / np.abs(x).max() * 0.5, 0.015)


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
        if do in ("scared", "hide", "whisper", "sneak") or face == "terror":
            cues.append([max(0, t0 - 0.2), "muffle", says[i]["t1"] - t0 + 0.5])
        if "countdown" in props:
            for k in range(4): cues.append([t0 + 0.2 + k * 0.5, "tick", 0.3])
        if props & {"monster", "creature_crowd", "screen", "machine"}:
            cues.append([t0 + 0.1, "glitch", 0.25])
        if shot in ("push", "rush", "crash") or b.get("cam") in ("push", "rush"):
            cues.append([max(0, t0 - 0.12), "swish", 0.4])
        if do in ("aura", "power", "steps_back") or "aura" in props:
            cues += [[t0, "aura", 0.45], [t0, "rumble", 0.35]]
        last_loc = b.get("loc")
    # the signature move: music cuts to dead silence before the biggest line, then slams back
    score = lambda b: 3 * bool(b.get("punch")) + (b.get("shot") in ("reveal", "push")) + (b.get("face") in ("angry", "shock"))
    ranked = sorted((i for i, b in enumerate(beats[:len(says)]) if i and score(b) >= 2), key=lambda i: (-score(beats[i]), -i))
    big = []
    for i in ranked:  # max 3, at least 12 s apart, so each one hits hard
        if len(big) < 3 and all(abs(says[i]["t0"] - says[j]["t0"]) >= 12 for j in big):
            big.append(i)
    for i in big:
        t0 = says[i]["t0"]
        gap = min(0.9, max(0.45, t0 - (says[i - 1]["t1"] if i else 0)))
        cues += [[t0 - gap - 0.35, "shing", 0.35], [t0 - gap, "cut", gap + 0.05], [t0, "wall", 0.7], [t0, "crack", 0.4], [says[i]["t1"], "drop", 0.45]]
    # the big moves own their moment: no boom near an impact/drop, no whoosh on top of a swish
    keys = [c[0] for c in cues if c[1] in ("impact", "drop", "wall")]
    sw = [c[0] for c in cues if c[1] == "swish"]
    cues = [c for c in cues if not (c[1] == "boom" and any(abs(c[0] - k) < 1.5 for k in keys))
            and not (c[1] == "whoosh" and any(abs(c[0] - k) < 0.4 for k in sw))]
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
