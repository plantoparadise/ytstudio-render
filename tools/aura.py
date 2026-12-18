"""Hussly "aura" phonk v3, produced properly: band-limited supersaw "aah" lead chopped in 16ths, distorted 808 on
G#0 that glides, punchy kick + layered clap + rattling hats, kick-driven sidechain pump, plate reverb, glue
compression and a limiter. Modelled on the reference reels' recipe (G# minor, ~84 bpm half-time, sub louder than
everything). Fully synthesized: no samples, no Content ID.
Usage: python tools/aura.py <out.wav> <seconds> [seed] [drop_at_seconds]
"""
import sys
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000


def put(buf, a, y, g=1.0):
    if a >= len(buf) or a < 0: return
    m = min(len(y), len(buf) - a); buf[a:a + m] += y[:m] * g


def adsr(n, a, d, s, r):
    e = np.full(n, s, float); na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n)
    if na: e[:na] = np.linspace(0, 1, na)
    nd = min(nd, n - na)
    if nd: e[na:na + nd] = np.linspace(1, s, nd)
    if nr and nr < n: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def bl_saw(f, n, phase0=0.0):  # band-limited saw via additive partials (no aliasing fizz)
    t = np.arange(n) / SR; x = np.zeros(n)
    for h in range(1, int(9000 / f)):
        x += np.sin(2 * np.pi * f * h * t + phase0 * h) / h
    return x * (2 / np.pi)


def sos_lp(x, fc):
    return signal.sosfilt(signal.butter(2, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)


def sos_hp(x, fc):
    return signal.sosfilt(signal.butter(2, fc / (SR / 2), "high", output="sos"), x)


def peak(x, fc, gain_db, q=1.2):  # RBJ peaking EQ
    A = 10 ** (gain_db / 40); w = 2 * np.pi * fc / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


def plate(x, secs=1.8, mix=0.25, seed=5, hp=250):  # stereo plate-ish reverb (decorrelated noise IRs)
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    ir = r.standard_normal((2, n)) * np.exp(-t * 6.9 / secs); ir[:, :int(0.008 * SR)] = 0
    ir = np.stack([sos_lp(i, 7000) for i in ir])
    xs = sos_hp(x, hp); L = len(x) + n; F = 1 << (L - 1).bit_length()
    X = np.fft.rfft(xs, F)
    wet = np.stack([np.fft.irfft(X * np.fft.rfft(i / np.sqrt((i ** 2).sum()), F), F)[:len(x)] for i in ir])
    return np.stack([x, x]) * (1 - mix) + wet * mix * 0.7


# ---------------- instruments ----------------
def lead_note(f, d):  # phonk lead: overdriven cowbell (square + square a fifth up, band-passed, hard-clipped) on a short brass body
    n = int(d * SR); t = np.arange(n) / SR
    sq = lambda fr: np.sign(np.sin(2 * np.pi * fr * t)) * 0.5 + 0.5 * signal.sawtooth(2 * np.pi * fr * t, 0.5)
    bell = sq(f * 2) + 0.8 * sq(f * 2 * 1.4983)
    bell = signal.sosfilt(signal.butter(2, [1100 / (SR / 2), 3200 / (SR / 2)], "band", output="sos"), bell)
    bell = np.clip(bell * 6, -1, 1) * np.exp(-t * 9) * 0.9                        # ~180 ms decay, clipped hard
    brass = sum(bl_saw(f * (1 + det), n, ph) for det, ph in ((-0.006, 0.4), (0.0, 0.0), (0.006, 2.2))) / 2
    brass = sos_lp(peak(brass, 900, 6, 1.5), 2600) * np.exp(-t * 5)
    x = np.tanh((bell + brass * 0.7) * 1.8)
    x[: int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
    return x * adsr(n, 0.001, 0.0, 1.0, 0.04)


def k808(f, d, glide=None):
    n = int(d * SR); t = np.arange(n) / SR
    fr = np.full(n, f) if glide is None else f * (glide / f) ** np.clip((t - d * 0.5) / (d * 0.3), 0, 1)
    fr = fr * (1 + 3.0 * np.exp(-t * 55))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    x = np.tanh(x * 3.0) + 0.25 * np.tanh(np.sin(2 * np.pi * np.cumsum(fr * 2) / SR) * 2)  # grit you hear on phones
    return sos_lp(x, 900) * adsr(n, 0.002, 0.25, 0.8, 0.05)


def kick():
    n = int(0.32 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(48 + 160 * np.exp(-t * 38)) / SR) * np.exp(-t * 9)
    click = sos_hp(np.random.default_rng(1).standard_normal(n), 2500) * np.exp(-t * 300) * 0.4
    return np.tanh((x + click) * 2.4)


def clap(r):
    n = int(0.45 * SR); t = np.arange(n) / SR; nz = r.standard_normal(n)
    bp = signal.sosfilt(signal.butter(2, [900 / (SR / 2), 5200 / (SR / 2)], "band", output="sos"), nz)
    e = sum(np.exp(-np.clip(t - o, 0, None) * 85) * (t >= o) for o in (0, 0.008, 0.017, 0.027)) * 0.5 + np.exp(-t * 13) * 0.55
    snare = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 28) * 0.35
    return np.tanh((bp * e + snare) * 1.8)


def hat(r, open_=False):
    n = int((0.25 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return sos_hp(r.standard_normal(n), 7500) * np.exp(-t * (13 if open_ else 95))


# ---------------- song ----------------
def main():
    out, secs = sys.argv[1], float(sys.argv[2])
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    drop = float(sys.argv[4]) if len(sys.argv) > 4 else min(8.0, secs / 3)
    r = np.random.default_rng(seed)
    bpm = 84 + (seed % 3) * 2; beat = 60 / bpm; s16 = beat / 4; bar = beat * 4
    root = 25.96 * 2 ** (((seed % 5) - 2) / 12)  # G#0, shifted a little per seed
    st = lambda s: root * 2 ** (s / 12)
    n = int((secs + 3) * SR)
    lead, bass, kicks, perc = (np.zeros(n) for _ in range(4))
    gate = [[1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1], [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1]]
    line = [[0] * 12 + [1, 1, 2, 2], [0] * 8 + [-2] * 4 + [-1, -1, 0, 1], [0] * 10 + [3, 3, 2, 2, 1, 1], [-4] * 8 + [-5] * 4 + [-2, -2, 1, 1]]
    if seed % 2: line = [line[0], line[2], line[1], line[3]]
    bass_pat = [(0, 0, 5, None), (6, 0, 2, None), (10, 0, 3, -2), (14, -2, 2, 0)]
    cache = {}
    k0 = int(np.ceil(drop / bar)); b, t = 0, drop - k0 * bar  # bar grid aligned so a bar starts exactly on the drop
    while t < secs + 2:
        for i in range(16):
            if gate[b % 2][i]:
                semi = 36 + line[b % 4][i]
                if semi not in cache: cache[semi] = lead_note(st(semi), s16 * 0.9)
                put(lead, int(max(0, t + i * s16) * SR) if t + i * s16 >= 0 else -1, cache[semi], 1.0 if i % 4 == 0 else 0.82)
        if t >= drop - 0.01 and t >= 0:
            for step, semi, ln, gl in bass_pat:
                put(bass, int((t + step * s16) * SR), k808(st(semi), ln * s16 + 0.04, None if gl is None else st(gl)))
            for step in ((0, 10) if b % 2 else (0, 7, 10)):
                put(kicks, int((t + step * s16) * SR), kick(), 0.9)
            put(perc, int((t + 8 * s16) * SR), clap(r), 0.75)
            for i in range(16):
                g = 0.2 if i % 2 == 0 else 0.11
                if i >= 14 and b % 2:
                    for k in range(3): put(perc, int((t + (i + k / 3) * s16) * SR), hat(r), g * 1.1)
                elif i == 6 and b % 4 == 3:
                    put(perc, int((t + i * s16) * SR), hat(r, True), 0.16)
                else:
                    put(perc, int((t + i * s16) * SR), hat(r), g)
        t += bar; b += 1
    ts = np.arange(n) / SR
    # sidechain: lead/bass/hats duck on each kick (the "pump")
    env_k = sos_lp(np.abs(kicks), 12); duck = 1 - 0.45 * np.clip(env_k / (env_k.max() + 1e-9) * 1.6, 0, 1)
    pre = ts < drop
    lead_f = np.where(pre, sos_lp(lead, 900) * 1.3, lead)  # muffled before the drop, opens on the drop
    hum = np.sin(2 * np.pi * st(0) * ts) * 0.25 * np.clip(ts / 2, 0, 1) * pre
    slap = np.concatenate([np.zeros(int(0.08 * SR)), lead_f[:-int(0.08 * SR)]]) * 0.35  # 80 ms slapback
    L = plate((lead_f + slap) * duck * 0.62, 1.2, 0.2, seed)
    d = int(0.012 * SR); L[1] = np.concatenate([np.zeros(d), L[1][:-d]]) * 0.9 + L[1] * 0.1  # wide lead (Haas)
    P = plate(perc * duck, 0.7, 0.12, seed + 1)
    low = bass * duck * 0.9 + kicks * 0.85 + hum
    mix = L + P + np.stack([low, low])
    a = int(max(0, drop - 1.8) * SR); m = int(drop * SR) - a  # white riser into the drop
    if m > 0:
        mix[:, a:a + m] += sos_hp(r.standard_normal(m), 3000) * np.linspace(0, 1, m) ** 3 * 0.12
    mix = mix[:, :int(secs * SR)]
    # master: glue (slow RMS compression) + soft clip + peak normalise
    rms = np.sqrt(np.abs(sos_lp(mix.mean(0) ** 2, 8)) + 1e-9); thr = np.percentile(rms, 60)
    mix *= np.minimum(1, (thr / rms) ** 0.35)
    mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.8)
    mix *= adsr(mix.shape[1], 0.01, 0, 1, 1.0)
    mix = mix / np.abs(mix).max() * 0.9
    sf.write(out, mix.T.astype(np.float32), SR)
    print(f"aura v3 {secs:.0f}s drop@{drop:.1f}s bpm {bpm} -> {out}")


if __name__ == "__main__":
    main()
