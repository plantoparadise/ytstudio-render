"""More original songs for the aura Shorts, fully synthesized (no samples, no Content ID). Same arrangement as titan_beat.py:
muffled intro -> drop -> near silence (quiet) -> second, bigger drop.
Usage: python tools/songs.py <style> <out.wav> <seconds> <seed> <drop> <quiet> <drop2>    (quiet/drop2 = -1 to skip)
Styles: phonk (cowbell drift) | funk (Brazilian-funk edit) | war (orchestra + taiko) | piano (sad piano + giant 808) | hard (hardstyle, gym)
"""
import sys
import numpy as np, soundfile as sf
from scipy import signal
from aura import SR, put, plate, sos_lp, sos_hp, bl_saw, clap, hat
from titan_beat import bp, boom, stab, choir

T = lambda d: np.arange(int(d * SR)) / SR
edge = lambda t, d, a=0.003, r=0.03: np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)


def cowbell(f, d, r):
    t = T(d); x = np.sign(np.sin(2 * np.pi * f * t)) + 0.8 * np.sign(np.sin(2 * np.pi * f * 1.504 * t))
    return np.tanh(bp(x, f * 0.9, min(9000, f * 7)) * 3) * (0.25 + 0.75 * np.exp(-t / 0.09)) * np.exp(-t / 0.5) * edge(t, d)


def brass(f, d, r):
    n = int(d * SR); t = np.arange(n) / SR; x = sum(bl_saw(f * k, n, r.random() * 6) for k in (0.99, 0.996, 1, 1.005, 1.011)) / 5
    lo, hi = sos_lp(x, min(9000, f * 3)), sos_lp(x, min(12000, f * 12)); e = np.exp(-t / 0.22)
    return np.tanh((lo * (1 - e) + hi * e) * 3) * edge(t, d, 0.018, 0.06)


def strings(f, d, r):
    n = int(d * SR); t = np.arange(n) / SR; x = sum(bl_saw(f * k, n, r.random() * 6) for k in (0.993, 1, 1.006)) / 3
    return bp(x, f * 0.8, min(7000, f * 9)) * (0.3 + 0.7 * np.exp(-t / 0.12)) * edge(t, d, 0.008, 0.04) * 1.6


def piano(f, d, r):
    d = max(d, 1.6); t = T(d)
    x = sum(np.sin(2 * np.pi * f * k * np.sqrt(1 + 0.0004 * k * k) * t + r.random()) * np.exp(-t * (1.1 + 0.75 * k)) / k ** 1.15 for k in range(1, 11) if f * k < 9000)
    return (x + 0.25 * sos_lp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.012)) * edge(t, d, 0.002, 0.2)


def supersaw(f, d, r):
    n = int(d * SR); t = np.arange(n) / SR; x = sum(bl_saw(f * 2 ** (c / 1200), n, r.random() * 6) for c in (-19, -12, -5, 0, 6, 13, 20)) / 3.2 + 0.5 * bl_saw(f / 2, n)
    return np.tanh(sos_hp(x, 180) * 1.6) * edge(t, d, 0.004, 0.04)


def vox(f, d, r):  # chopped robotic "eh": saw through moving vowel formants
    n = int(d * SR); t = np.arange(n) / SR; x = signal.sawtooth(2 * np.pi * np.cumsum(f * (1 + 0.06 * np.exp(-t / 0.03))) / SR)
    return np.tanh((bp(x, 480, 720) * 1.2 + bp(x, 1650, 2100) + 0.5 * bp(x, 2500, 2900)) * 4) * np.exp(-t / 0.16) * edge(t, d)


def taiko(r, f=62, d=0.9):
    t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 1.1 * np.exp(-t / 0.03))) / SR
    return np.tanh((np.sin(ph) * 1.6 + 0.5 * np.sin(ph * 1.59) * np.exp(-t / 0.09)) * np.exp(-t / 0.28) * 1.6 + bp(r.standard_normal(len(t)), 150, 2500) * np.exp(-t / 0.03) * 0.8)


def snare(r, d=0.3, tone=190):
    t = T(d); return np.tanh((np.sin(2 * np.pi * tone * t * (1 + 0.5 * np.exp(-t / 0.01))) * np.exp(-t / 0.07) + sos_hp(r.standard_normal(len(t)), 1400) * np.exp(-t / 0.09) * 0.9) * 1.8)


def hardkick(f, d):  # distorted kick whose tail IS the bassline
    t = T(d); ph = 2 * np.pi * np.cumsum(f + 260 * np.exp(-t / 0.013) + 55 * np.exp(-t / 0.05)) / SR
    x = np.tanh(np.sin(ph) * 9); return (0.75 * np.tanh(np.sin(ph) * 2) + 0.5 * bp(x, 120, 2400) + 0.35 * np.exp(-t / 0.004)) * edge(t, d, 0.001, 0.04) * np.exp(-t / (d * 1.6))


def tom(f, r, d=0.22):
    t = T(d); return np.tanh(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t / 0.025))) / SR) * 2.6) * np.exp(-t / 0.07)


# cells: 16 steps of 1/8 note (2 bars). (step, semitone, length)
PH = [[(0, 12, 1), (1, 12, 1), (2, 15, 1), (3, 12, 1), (4, 10, 1), (5, 12, 1), (6, 7, 2), (8, 12, 1), (9, 12, 1), (10, 17, 1), (11, 15, 1), (12, 12, 1), (13, 10, 1), (14, 8, 2)],
      [(0, 12, 1), (1, 12, 1), (2, 15, 1), (3, 12, 1), (4, 19, 1), (5, 18, 1), (6, 15, 2), (8, 17, 1), (9, 15, 1), (10, 12, 1), (11, 10, 1), (12, 8, 1), (13, 7, 1), (14, 11, 2)]]
FK = [[(0, 12, 1), (3, 12, 1), (5, 13, 1), (6, 12, 1), (8, 12, 1), (11, 15, 1), (13, 13, 1), (14, 10, 1)], [(0, 12, 1), (3, 12, 1), (5, 13, 1), (6, 17, 1), (8, 16, 1), (11, 13, 1), (13, 12, 1), (14, 8, 1)]]
WR = [[(0, 0, 3), (3, 0, 1), (4, 3, 2), (6, 2, 2), (8, 0, 3), (11, 7, 1), (12, 8, 4)], [(0, 12, 3), (3, 10, 1), (4, 8, 2), (6, 7, 2), (8, 5, 2), (10, 3, 2), (12, 2, 2), (14, -1, 2)]]
PN = [[(0, 12, 2), (2, 15, 2), (4, 19, 3), (7, 20, 1), (8, 19, 2), (10, 15, 2), (12, 14, 4)], [(0, 12, 2), (2, 15, 2), (4, 22, 3), (7, 20, 1), (8, 19, 2), (10, 17, 2), (12, 11, 4)]]
HD = [[(0, 12, 2), (2, 12, 1), (3, 15, 2), (5, 14, 1), (6, 12, 2), (8, 8, 2), (10, 8, 1), (11, 12, 2), (13, 10, 1), (14, 7, 2)], [(0, 12, 2), (2, 12, 1), (3, 19, 2), (5, 17, 1), (6, 15, 2), (8, 17, 2), (10, 15, 1), (11, 14, 2), (13, 10, 1), (14, 11, 2)]]
STYLE = {  # bpm, root midi, melody cells, bass roots per cell half, melody instrument + octave, intro instrument
    "phonk": dict(bpm=132, root=29, mel=PH, bass=[(0, -4), (0, -1)], ins=cowbell, oc=36),
    "funk": dict(bpm=130, root=31, mel=FK, bass=[(0, 0), (1, -2)], ins=stab, oc=24),
    "war": dict(bpm=150, root=26, mel=WR, bass=[(0, -4), (-7, -1)], ins=brass, oc=24),
    "piano": dict(bpm=140, root=28, mel=PN, bass=[(0, -4), (-7, -5)], ins=piano, oc=36),
    "hard": dict(bpm=152, root=30, mel=HD, bass=[(0, -4), (3, -5)], ins=supersaw, oc=36),
}


def song(style, secs, seed, drop, quiet=-1, drop2=-1):
    c = STYLE[style]; r = np.random.default_rng(seed); n = int((secs + 3) * SR); ts = np.arange(n) / SR
    BEAT = 60 / c["bpm"]; S8 = BEAT / 2; cell = 16 * S8; root = 440 * 2 ** ((c["root"] + seed % 3 - 69) / 12); st = lambda s: root * 2 ** (s / 12)
    low, mel, drums, intro = (np.zeros(n) for _ in range(4)); cache = {}
    def at(buf, t, key, fn, g):
        if key not in cache: cache[key] = fn()
        put(buf, int(t * SR), cache[key], g)
    ins, oc = c["ins"], c["oc"]

    def melody(buf, t0, t1, k, big, g):
        for s, deg, ln in c["mel"][k % 2]:
            a = t0 + s * S8
            if a >= t1: break
            at(buf, a, ("m", deg, ln), lambda: ins(st(oc + deg), ln * S8 * 0.96, r), g)
            if big: at(buf, a, ("o", deg, ln), lambda: (strings if style in ("war", "piano") else ins)(st(oc + deg + (12 if style != "war" else 24)), ln * S8 * 0.8, r), g * 0.4)

    def beat(t0, t1, k, big):
        f0, f1 = c["bass"][k % 2]
        for s in range(16):
            a = t0 + s * S8
            if a >= t1: break
            f = st(f0 if s < 8 else f1); fk = f0 if s < 8 else f1; q = s % 8
            if style == "phonk":
                if q in (0, 3, 6): at(low, a, ("b", fk, q), lambda: boom(f, (3 if q < 6 else 2) * S8), 1)
                if q in (2, 6): at(drums, a, "clap", lambda: clap(r), 0.75)
                at(drums, a, "h", lambda: hat(r), 0.22); at(drums, a + S8 / 2, "h", None, 0.14)
                if q == 7: at(drums, a, "oh", lambda: hat(r, True), 0.25)
            elif style == "funk":  # the tamborzao-like syncopation: 3-3-4-3-3
                if q in (0, 3, 6): at(low, a, ("b", fk), lambda: boom(f, 2.2 * S8, 1.3), 1)
                for p, tf, g in ((1.5, 150, .5), (2, 210, .5), (4, 150, .6), (5, 260, .45), (5.5, 260, .4), (7, 190, .6), (7.5, 150, .5)):
                    if int(p) == q: at(drums, a + (p % 1) * S8, ("t", tf), lambda: tom(tf, r), g)
                if q in (2, 5): at(drums, a, "clap", lambda: clap(r), 0.7)
                if q in (0, 3, 4, 6): at(drums, a, ("v", q == 4), lambda: vox(st(36 + (3 if q == 4 else 0)), 0.2, r), 0.42)
            elif style == "war":
                if q in (0, 3, 5): at(low, a, ("tk", q == 0), lambda: taiko(r, 58 if q == 0 else 74), 1 if q == 0 else 0.7)
                if q == 0: at(low, a, ("b", fk), lambda: boom(f, 5 * S8), 0.9)
                if q == 4: at(drums, a, "sn", lambda: snare(r, 0.5, 150), 0.9)
                for h in (0, 0.5): at(mel, a + h * S8, ("st", fk, s % 4, h), lambda: strings(st(36 + fk + (0, 7, 3, 7)[s % 4]), S8 * 0.45, r), 0.34)
                if s >= 13: at(drums, a, "rol", lambda: snare(r, 0.15, 220), 0.4); at(drums, a + S8 / 2, "rol", None, 0.45)
            elif style == "piano":
                if q in (0, 5): at(low, a, ("b", fk, q), lambda: boom(f, (5 if q == 0 else 3) * S8, 1.1), 1)
                if q == 4: at(drums, a, "sn", lambda: snare(r, 0.35, 180) + np.pad(clap(r), (0, SR))[:int(0.35 * SR)], 0.8)
                at(drums, a, "h", lambda: hat(r), 0.2)
                if q in (3, 7): [at(drums, a + i * S8 / 3, "h", None, 0.15) for i in (1, 2)]
            else:
                if s % 2 == 0: at(low, a, ("k", fk), lambda: hardkick(f * (2 if f < 36 else 1), BEAT * 0.97), 1)
                if s % 2 == 1: at(drums, a, "oh", lambda: hat(r, True), 0.4)
                if q in (2, 6): at(drums, a, "clap", lambda: clap(r), 0.6)

    def play(a, b, big):
        k, t = 0, a
        while t < b: melody(mel, t, b, k, big or k % 4 >= 2, 1); beat(t, b, k, big); t += cell; k += 1

    k = int(np.ceil(drop / cell)); t = drop - k * cell  # intro = the same melody, muffled, landing exactly on the drop
    for i in range(k):
        for s, deg, ln in c["mel"][i % 2]:
            a = t + i * cell + s * S8
            if 0 <= a < drop - 0.15: at(intro, a, ("m", deg, ln), lambda: ins(st(oc + deg), ln * S8 * 0.96, r), 1)
    end1 = quiet if quiet > 0 else secs + 1; play(drop, end1, False)
    if drop2 > 0: play(drop2, secs + 1, True)
    fx = np.zeros(n)
    for d in [drop] + ([drop2] if drop2 > 0 else []):  # riser + slam
        put(low, int(d * SR), boom(st(0) if st(0) > 32 else st(12), 1.8, 1.6), 0.9); m = T(2.2); put(fx, int(d * SR), sos_hp(r.standard_normal(len(m)), 2000) * np.exp(-m / 0.5), 0.35)
        L = min(1.5, d - 0.05); m = T(L); put(fx, int((d - L) * SR), sos_hp(r.standard_normal(len(m)), 2500) * (m / L) ** 3, 0.2)
    live = ((ts >= drop) & (ts < end1)) | ((drop2 > 0) & (ts >= drop2)); lv = np.clip(sos_lp(live.astype(float), 6), 0, 1)
    pad = choir([st(24), st(27), st(31), st(36)], n, r); pad *= (0.12 + (0.22 if style in ("war", "piano") else 0.1) * lv) / np.abs(pad).max() * np.clip(ts / 1, 0, 1)
    if quiet > 0 and drop2 > 0:
        for b in np.arange(quiet + 0.1, drop2 - 0.7, BEAT * 4): put(low, int(b * SR), boom(55, 0.35, 0.4), 0.4); put(low, int((b + 0.24) * SR), boom(55, 0.3, 0.3), 0.25)
        pad *= 1 - 0.7 * ((ts > quiet) & (ts < drop2)); pad *= ~((ts > drop2 - 0.3) & (ts < drop2))
    env = sos_lp(np.abs(low), 16); duck = 1 - 0.55 * np.clip(env / (env.max() + 1e-9) * 1.6, 0, 1)
    intro = sos_lp(sos_lp(intro, 900), 900) * 1.3 if style != "piano" else intro * 0.9
    norm = lambda x, g: x / (np.percentile(np.abs(x[live]), 99.5) + 1e-9) * g
    g_mel = {"phonk": .5, "funk": .42, "war": .6, "piano": .6, "hard": .55}[style]; scale = g_mel / (np.percentile(np.abs(mel[live]), 99.5) + 1e-9)
    wet = {"piano": (2.6, 0.35), "war": (2.4, 0.35), "hard": (1.6, 0.25)}.get(style, (1.0, 0.18))
    mix = plate((mel * duck + intro * 0.9) * scale, wet[0], wet[1], seed) + plate(norm(drums, 0.42), 0.7, 0.14, seed + 1) + plate(pad * duck, 2.6, 0.5, seed + 2) + plate(fx, 1.4, 0.3, seed + 3)
    lo = norm(low, 0.95); mix = mix + np.stack([lo, lo]); mix = mix[:, :int(secs * SR)]; mix = mix * 0.9 + 0.55 * np.stack([sos_hp(x, 140) for x in mix])
    mix = np.tanh(mix * 1.45); mix *= np.clip((secs - ts[:mix.shape[1]]) / 0.6, 0, 1); return mix / np.abs(mix).max() * 0.95


if __name__ == "__main__":
    style, out = sys.argv[1], sys.argv[2]; a = [float(v) for v in sys.argv[3:]]
    sf.write(out, song(style, a[0], int(a[1]), a[2], a[3], a[4]).T.astype(np.float32), SR); print(style, "->", out)
