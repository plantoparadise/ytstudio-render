"""Original playful beat for the wordless "relatable" Shorts (synthesized, no samples, no Content ID).
  python tools/fun_beat.py <out.wav> <seconds> <seed> <fun|sneaky|tender> [turn_time turn_mood]
Pizzicato + marimba over a round bass, snaps and a soft kick. turn_time: the music changes mood there (e.g. fun -> tender for a warm ending).
"""
import sys
import numpy as np
import soundfile as sf

SR = 48000
MOOD = {  # bpm, chords (semitones from the root), swing, drums, melody notes
    "fun": (116, [(0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)], 0.16, 1.0, [0, 2, 4, 7, 9, 12, 14, 16]),
    "sneaky": (100, [(0, 3, 7), (0, 3, 8), (0, 3, 9), (-1, 2, 7)], 0.2, 0.7, [0, 3, 5, 6, 7, 10, 12, 15]),
    "tender": (84, [(0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)], 0.0, 0.0, [0, 4, 7, 9, 12, 14, 16, 19]),
}


def hz(m): return 440 * 2 ** ((m - 69) / 12)


def pizz(f, d=0.45, g=1.0):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (9 + 5 * k)) for k, a in ((1, 1), (2, 0.55), (3, 0.3), (4, 0.16), (5, 0.08)))
    return x * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.02) * 0.3 * g


def marimba(f, d=0.7, g=1.0):
    t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22) + 0.1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
    return x * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.02) * 0.3 * g


def piano(f, d=2.4, g=1.0):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0003 * k * k) * t) * a * np.exp(-t * (1.4 + 0.9 * k)) for k, a in ((1, 1), (2, 0.5), (3, 0.22), (4, 0.1)))
    return x * np.minimum(1, t / 0.006) * np.minimum(1, (d - t) / 0.3) * 0.22 * g


def bass(f, d=0.32):
    t = np.arange(int(d * SR)) / SR
    x = np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)))
    return x * np.exp(-t * 6) * np.minimum(1, t / 0.006) * np.minimum(1, (d - t) / 0.03) * 0.42


def kick():
    t = np.arange(int(0.25 * SR)) / SR
    return np.sin(2 * np.pi * (50 * t + 90 / 30 * (1 - np.exp(-t * 30)))) * np.exp(-t * 14) * 0.7


def snap(r):
    n = int(0.09 * SR); t = np.arange(n) / SR; x = r.standard_normal(n); x = np.diff(x, prepend=0)
    return x * np.exp(-t * 70) * 0.22 + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 110) * 0.18


def shaker(r):
    n = int(0.05 * SR); x = np.diff(r.standard_normal(n), prepend=0); return x * np.hanning(n) * 0.05


def section(n, mood, seed):
    bpm, chords, swing, drums, scale = MOOD[mood]; r = np.random.default_rng(seed); root = 60 + int(seed) % 5
    L, R = np.zeros(n + SR * 3), np.zeros(n + SR * 3); beat = 60 / bpm
    def put(t, x, pan=0.0):
        a = int(t * SR)
        if 0 <= a < n: L[a:a + len(x)] += x * (1 - max(0, pan)); R[a:a + len(x)] += x * (1 + min(0, pan))
    motif = [int(v) for v in r.integers(0, len(scale), 8)]; rest = r.random(8) < 0.28; rest[0] = False
    bar = 0; t = 0.0
    while t < n / SR:
        ch = chords[bar % len(chords)]
        if mood == "tender":
            for i, k in enumerate((ch[0] - 12, ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[2], ch[1])): put(t + i * beat / 2, piano(hz(root + k), 2.4, 0.9 if i else 1.1), (i % 3 - 1) * 0.25)
            if bar % 2 == 0: put(t, piano(hz(root + 12 + scale[motif[bar % 8]]), 2.8, 0.9), 0.1)
        else:
            for b in range(4):
                put(t + b * beat, bass(hz(root - 24 + (ch[0] if b % 2 == 0 else ch[2] - 12 if ch[2] > 9 else ch[2]))))
                off = t + (b + 0.5 + swing / 2) * beat
                for k in ch: put(off, pizz(hz(root + k), 0.3, 0.5), -0.25)
                if drums: put(t + b * beat, kick() * drums * (0.9 if b % 2 == 0 else 0.0)); put(t + b * beat, snap(r) * drums * (b % 2)); put(off, shaker(r)); put(t + b * beat, shaker(r))
            for i in range(8):
                if rest[i] or (bar % 4 == 3 and i > 4): continue
                k = scale[(motif[i] + (bar % 2) * (i > 4)) % len(scale)]
                put(t + (i / 2 + (swing / 2 if i % 2 else 0)) * beat, (marimba if (bar // 2) % 2 else pizz)(hz(root + 12 + k), 0.55), 0.25)
        t += beat * 4; bar += 1
    return np.stack([L[:n], R[:n]], 1)


def main():
    out, secs, seed, mood = sys.argv[1], float(sys.argv[2]), int(float(sys.argv[3])), sys.argv[4]
    n = int(secs * SR); mix = section(n, mood, seed)
    if len(sys.argv) > 6:
        a = max(0, min(n, int(float(sys.argv[5]) * SR))); f = min(int(0.12 * SR), a); mix[a - f:a] *= np.linspace(1, 0, f)[:, None]
        mix[a:] = section(n - a, sys.argv[6], seed) * 1.15
    for d, g in ((0.031, 0.16), (0.047, 0.12), (0.073, 0.09)):  # small room
        k = int(d * SR); mix[k:] += mix[:-k, ::-1] * g
    mix = np.tanh(mix * 1.3); mix *= 0.9 / np.abs(mix).max(); sf.write(out, mix.astype(np.float32), SR); print(f"fun beat {secs:.0f}s {mood} -> {out}")


if __name__ == "__main__":
    main()
