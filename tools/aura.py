"""Hussly "aura" phonk: gated vocal-saw lead creeping up by semitones, huge distorted 808 sub, half-time clap,
rattling hats. Modelled on the reference reels' recipe (key G# minor-ish, ~84 bpm half-time, bass louder than
anything else), fully synthesized: no samples, no Content ID.
Quiet intro (filtered lead + sub hum) until the drop, then everything slams in on the power moment.
Usage: python tools/aura.py <out.wav> <seconds> [seed] [drop_at_seconds]
"""
import sys
import numpy as np
import soundfile as sf

SR = 48000


def put(buf, a, y, g=1.0):
    if a >= len(buf) or a < 0:
        return
    m = min(len(y), len(buf) - a); buf[a:a + m] += y[:m] * g


def env(n, a, r):
    e = np.ones(n); na, nr = min(int(a * SR), n), min(int(r * SR), n)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def lp(x, w):  # moving-average low-pass (w samples)
    if w <= 1: return x
    c = np.cumsum(np.concatenate([np.zeros(w), x])); return (c[w:] - c[:-w]) / w


def reverb(x, secs=1.6, mix=0.25, seed=3):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 6.9 / secs); ir[:int(0.01 * SR)] = 0
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir / np.sqrt(np.sum(ir ** 2)), F), F)[:len(x)]
    return x * (1 - mix) + wet * mix * 0.6


def vox(f0, d):  # buzzy vocal-saw: 3 detuned saws through "aah" formants, tiny pitch scoop
    t = np.arange(int(d * SR)) / SR
    scoop = 1 - 0.03 * np.exp(-t * 40)
    x = np.zeros(len(t))
    for det in (-0.006, 0.0, 0.0065):
        ph = 2 * np.pi * np.cumsum(f0 * (1 + det) * scoop) / SR
        for h in range(1, int(5000 / f0)):
            fh = f0 * h
            w = (1.0 / h) * (1 + 2.2 * np.exp(-((fh - 760) / 260) ** 2) + 1.4 * np.exp(-((fh - 1250) / 320) ** 2) + 0.8 * np.exp(-((fh - 2700) / 500) ** 2))
            x += np.sin(h * ph) * w
    return np.tanh(x * 0.9) * env(len(t), 0.004, 0.035)


def k808(f, d, to=None):
    t = np.arange(int(d * SR)) / SR
    fr = np.full(len(t), f) if to is None else f + (to - f) * np.clip((t - d * 0.45) / (d * 0.35), 0, 1)
    fr = fr * (1 + 2.5 * np.exp(-t * 45))  # punchy pitch drop at the start = the kick
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    x = np.tanh(x * 2.6) * 0.85 + np.sin(2 * np.pi * np.cumsum(fr * 2) / SR) * 0.5  # distortion harmonics + a touch of octave-up so phones hear it
    return x * np.exp(-t * 0.55) * env(len(t), 0.002, 0.06)


def clap(r, d=0.35):
    t = np.arange(int(d * SR)) / SR; n = r.standard_normal(len(t)); hp = n - lp(n, 5)
    e = sum(np.exp(-np.clip(t - o, 0, None) * 70) * (t >= o) for o in (0, 0.009, 0.019, 0.03)) * 0.45 + np.exp(-t * 11) * 0.6
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return (hp * e + body) * 0.9


def hat(r, d=0.045, open_=False):
    d = 0.22 if open_ else d
    t = np.arange(int(d * SR)) / SR; n = r.standard_normal(len(t))
    return (n - lp(n, 2)) * np.exp(-t * (14 if open_ else 110))


def main():
    out, secs = sys.argv[1], float(sys.argv[2])
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    drop = float(sys.argv[4]) if len(sys.argv) > 4 else min(8.0, secs / 3)
    r = np.random.default_rng(seed)
    bpm = 84 + (seed % 3) * 2; beat = 60 / bpm; s16 = beat / 4; bar = beat * 4
    root = 25.96 * 2 ** (((seed % 5) - 2) / 12)  # G#0 +-2 semitones per seed
    st = lambda s: root * 2 ** (s / 12)
    n = int((secs + 3) * SR)
    lead, bass, drums = np.zeros(n), np.zeros(n), np.zeros(n)
    gates = [[1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0], [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1]]
    # lead line: mostly the root, creeping up a semitone at a time at the end of each bar (the menace)
    lines = [[0] * 12 + [1, 1, 2, 2], [0] * 8 + [-5] * 4 + [-4, -4, -3, 1], [0] * 12 + [2, 1, 2, 3], [7] * 8 + [5] * 4 + [3, 3, 1, 1]]
    k808_pat = [(0, 0, 5), (6, 0, 4), (10, 0, 3), (13, -2, 3)] if seed % 2 else [(0, 0, 6), (7, 0, 3), (10, 3, 3), (14, -2, 2)]
    vc = {}
    b, t = 0, 0.0
    while t < secs + 2:
        gate, line = gates[b % 2], lines[b % 4]
        for i in range(16):
            if gate[i]:
                semi = 36 + line[i]
                if semi not in vc: vc[semi] = vox(st(semi), s16 * 0.92)
                put(lead, int((t + i * s16) * SR), vc[semi], 1.0 if i % 4 == 0 else 0.8)
        if t >= drop - 0.01:
            for (step, semi, length) in k808_pat:
                nxt = None if step != 13 and step != 14 else st(0)
                put(bass, int((t + step * s16) * SR), k808(st(semi), length * s16 + 0.05, nxt))
            put(drums, int((t + 8 * s16) * SR), clap(r), 0.8)  # half-time clap on 3
            for i in range(16):
                acc = 0.22 if i % 2 == 0 else 0.12
                if (i == 14 or i == 15) and b % 2:  # rattling rolls into the next bar
                    for k in range(3): put(drums, int((t + (i + k / 3) * s16) * SR), hat(r), acc)
                else:
                    put(drums, int((t + i * s16) * SR), hat(r, open_=(i == 6 and b % 4 == 3)), acc)
        t += bar; b += 1
    ts = np.arange(n) / SR
    pre = ts < drop
    lead_pre = lp(lead, 14)  # filtered (muffled) lead before the drop
    lead_mix = np.where(pre, lead_pre * 1.0, lead * 0.95)
    hum = np.sin(2 * np.pi * st(0) * ts) * 0.18 * np.clip(ts / 2, 0, 1) * pre  # sub hum under the intro
    mix = reverb(lead_mix, 1.4, 0.22, seed) + bass * 0.95 + hum + reverb(drums, 0.5, 0.08, seed + 1)
    a = int(max(0, drop - 1.6) * SR); m = int(drop * SR) - a  # noise riser into the drop
    if m > 0:
        nz = r.standard_normal(m); nz = nz - lp(nz, 3)
        mix[a:a + m] += nz * np.linspace(0, 1, m) ** 3 * 0.1
    mix = mix[:int(secs * SR)]
    mix *= env(len(mix), 0.01, 1.0)
    mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.6) * 0.9  # loud, glued, a bit crushed (phonk)
    sf.write(out, np.stack([mix, np.roll(mix, 220)], 1).astype(np.float32), SR)
    print(f"aura {secs:.0f}s drop@{drop:.1f}s bpm {bpm} -> {out}")


if __name__ == "__main__":
    main()
