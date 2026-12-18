"""Hussly "aura" track: dark choir chords + music-box bells + gliding 808 + trap drums. Fully synthesized (no samples,
no Content ID). Quiet intro (pad + bells) until the drop, then everything slams in on the power moment.
Usage: python tools/aura.py <out.wav> <seconds> [seed] [drop_at_seconds]
"""
import sys
import numpy as np
import soundfile as sf

SR = 48000


def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:min(na, n)] = np.linspace(0, 1, min(na, n))
    if nr and nr < n: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def reverb(x, secs=2.4, mix=0.35, seed=3):
    r = np.random.default_rng(seed)
    n = int(secs * SR); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 6.9 / secs)
    ir[:int(0.012 * SR)] = 0
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir / np.sqrt(np.sum(ir ** 2)), F), F)[:len(x)]
    return x * (1 - mix) + wet * mix * 0.6


def choir(freqs, d, vib=5.2):
    t = np.arange(int(d * SR)) / SR; x = np.zeros(len(t))
    for j, f0 in enumerate(freqs):
        v = 1 + 0.005 * np.sin(2 * np.pi * (vib + j * 0.13) * t + j)
        for det in (-0.004, 0.0, 0.0045):  # three voices per note = ensemble
            ph = 2 * np.pi * np.cumsum(f0 * (1 + det) * v) / SR
            for h in range(1, 14):
                fh = f0 * h
                w = np.exp(-((fh - 650) / 230) ** 2) + 0.7 * np.exp(-((fh - 1100) / 280) ** 2) + 0.2 * np.exp(-((fh - 2600) / 400) ** 2) + 0.3 / h
                x += np.sin(h * ph + h * j) * w
    return x * env(len(t), 0.35, 0.5)


def bell(f, d=1.6):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) * g for m, k, g in ((1, 3.2, 1), (2.76, 6, 0.4), (5.4, 9, 0.2), (8.93, 14, 0.1)))
    return x * env(len(t), 0.002, 0.2)


def k808(f, d, glide_to=None):
    t = np.arange(int(d * SR)) / SR
    fr = f + (0 if glide_to is None else (glide_to - f) * np.clip((t - d * 0.6) / (d * 0.3), 0, 1))
    fr = fr * (1 + 1.8 * np.exp(-t * 40))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 0.9)
    return np.tanh(x * 2.2) * env(len(t), 0.003, 0.08)


def kick(d=0.4):
    t = np.arange(int(d * SR)) / SR
    return np.tanh(np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-t * 30)) / SR) * np.exp(-t * 7) * 2.5)


def clap(r, d=0.3):
    t = np.arange(int(d * SR)) / SR; n = r.standard_normal(len(t))
    hp = n - np.convolve(n, np.ones(6) / 6, "same")
    e = sum(np.exp(-np.clip(t - o, 0, None) * 60) * (t >= o) for o in (0, 0.011, 0.022)) * 0.5 + np.exp(-t * 14) * 0.6
    return hp * e


def hat(r, d=0.05):
    t = np.arange(int(d * SR)) / SR; n = r.standard_normal(len(t))
    return (n - np.convolve(n, np.ones(3) / 3, "same")) * np.exp(-t * 90)


def put(buf, a, y, g=1.0):  # add y into buf at sample a, clipped to the buffer
    if a >= len(buf) or a < 0:
        return
    m = min(len(y), len(buf) - a); buf[a:a + m] += y[:m] * g


def main():
    out, secs = sys.argv[1], float(sys.argv[2])
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    drop = float(sys.argv[4]) if len(sys.argv) > 4 else min(8.0, secs / 3)
    r = np.random.default_rng(seed)
    bpm = 140 + (seed % 3) * 4; beat = 60 / bpm; bar = beat * 4
    root = 36.71 * 2 ** ((seed % 4) / 12)  # D1 (+ a few semitones per seed)
    st = lambda s: root * 2 ** (s / 12)
    prog = [(0, [0, 3, 7]), (-4, [-4, 0, 3]), (3, [3, 7, 10]), (-2, [-2, 2, 5])]  # i - VI - III - VII
    if seed % 2: prog = [prog[0], prog[2], prog[1], prog[3]]
    n = int((secs + 3) * SR)
    pad, bells, bass, drums = (np.zeros(n) for _ in range(4))
    melody = [12, 15, 19, 17, 15, 14, 12, 10]
    melody = [melody[(i * (1 + seed % 3)) % 8] for i in range(8)]
    b = 0; t = 0.0
    while t < secs + 2:
        rt, chord = prog[b % 4]
        a = int(t * SR)
        x = choir([st(24 + c) for c in chord] + [st(36 + chord[0])], bar + 0.4)
        pad[a:a + len(x)] += x[:n - a] / 9
        for i in range(8):  # music box: 8ths, sparse, one octave up
            if (i + b) % 3 == 0 or i == 0:
                bt = t + i * beat / 2; ai = int(bt * SR)
                y = bell(st(48 + melody[(i + b) % 8] + (rt if i % 4 == 0 else 0) * 0), 1.4)
                put(bells, ai, y, (0.35 if i else 0.5))
        if t >= drop - 0.01:
            nxt = prog[(b + 1) % 4][0]
            for o, d, gl in ((0, beat * 2.5, None), (beat * 2.5, beat * 1.5, st(nxt))):
                ai = int((t + o) * SR); y = k808(st(rt + 12), d, gl)
                put(bass, ai, y)
            for i in range(4):
                bt = t + i * beat
                if i in (0,) or (i == 2 and b % 2): y = kick(); ai = int(bt * SR); put(drums, ai, y, 0.9)
                if i == 2: y = clap(r); ai = int(bt * SR); put(drums, ai, y, 0.55)
                rolls = 3 if (i == 3 and b % 2) else 2
                for k in range(rolls * (2 if (i == 3 and b % 4 == 3) else 1)):
                    sub = beat / (rolls * (2 if (i == 3 and b % 4 == 3) else 1))
                    y = hat(r); ai = int((bt + k * sub) * SR); put(drums, ai, y, 0.22)
        t += bar; b += 1
    ts = np.arange(n) / SR
    pre = np.clip((ts - 0) / 1.5, 0, 1)
    pad_g = np.where(ts < drop, 0.55, 1.0) * pre
    bell_g = np.where(ts < drop, 0.8, 0.6)
    mix = reverb(pad * pad_g + bells * bell_g, 2.6, 0.45, seed) + bass * 0.55 + reverb(drums, 0.8, 0.12, seed + 1)
    # riser into the drop (filtered noise swell)
    a = int(max(0, drop - 2.0) * SR); m = int(drop * SR) - a
    if m > 0:
        nz = r.standard_normal(m); nz = nz - np.convolve(nz, np.ones(4) / 4, "same")
        mix[a:a + m] += nz * np.linspace(0, 1, m) ** 3 * 0.12
    mix = mix[:int(secs * SR)]
    mix *= env(len(mix), 0.01, 1.2)
    mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.4) * 0.89
    sf.write(out, np.stack([mix, np.roll(mix, 240)], 1).astype(np.float32), SR)
    print(f"aura {secs:.0f}s drop@{drop:.1f}s bpm {bpm} -> {out}")


if __name__ == "__main__":
    main()
