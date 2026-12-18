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
def lead_note(f, d):  # memphis phonk cowbell: two squares (1:1.481), steep band-pass, 10-bit crush, tape drive, ~100 ms
    n = int(max(d, 0.16) * SR); t = np.arange(n) / SR
    sq = lambda fr: np.sign(np.sin(2 * np.pi * fr * t))
    bell = sq(f) + 0.85 * sq(f * 1.481)
    bw = lambda fc, q: signal.sosfilt(signal.butter(2, [fc * (1 - 0.5 / q) / (SR / 2), min(fc * (1 + 0.5 / q), SR / 2 - 200) / (SR / 2)], "band", output="sos"), bell)
    x = bw(f * 1.2, 3.0) + 0.6 * bw(f * 2.6, 4.0)
    x = x / (np.abs(x).max() + 1e-9)
    x = x * (np.exp(-t / 0.045) * 0.75 + np.exp(-t / 0.11) * 0.25)               # metallic ping then short body
    x = np.round(x * 512) / 512                                                     # 10-bit grit
    x = np.tanh(x * 3.2) * 0.9                                                      # tape drive
    x[: int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
    return x * adsr(n, 0.0005, 0.0, 1.0, 0.02)


def k808(f, d, glide=None):
    n = int(d * SR); t = np.arange(n) / SR
    fr = np.full(n, f) if glide is None else f * (glide / f) ** np.clip((t - (d - 0.12)) / 0.065, 0, 1)   # 65 ms portamento at the tail
    fr = fr * (1 + 2.0 * np.exp(-t / 0.012))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph)
    x = np.tanh(3.5 * x + 0.25)                                                    # asymmetric overdrive: harmonics to ~700 Hz
    x = sos_hp(sos_lp(sos_lp(x, 750), 750), 35)
    return x * adsr(n, 0.002, 0.3, 0.85, 0.06)


def kick():
    n = int(0.2 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(50 + 150 * np.exp(-t / 0.025)) / SR) * np.exp(-t / 0.09)
    click = sos_hp(np.random.default_rng(1).standard_normal(n), 4000) * (t < 0.006) * 0.32
    return np.clip(peak(x + click, 90, 3, 1.4) * 1.6, -0.95, 0.95)


def clap(r):
    n = int(0.35 * SR); t = np.arange(n) / SR; nz = r.standard_normal(n)
    bp = signal.sosfilt(signal.butter(2, [1500 / (SR / 2), 6000 / (SR / 2)], "band", output="sos"), nz)
    e = sum(np.exp(-np.clip(t - o, 0, None) * 120) * (t >= o) for o in (0, 0.008, 0.016)) * 0.45 + np.exp(-np.clip(t - 0.024, 0, None) / 0.13) * (t >= 0.024) * 0.7
    body = np.sin(2 * np.pi * np.cumsum(180 + 30 * np.exp(-t / 0.015)) / SR) * np.exp(-t / 0.06) * 0.5
    return np.tanh((bp * e + body) * 1.7)


def hat(r, open_=False, pitch=1.0):
    n = int((0.12 if open_ else 0.035) * SR); t = np.arange(n) / SR
    m = sum(np.sign(np.sin(2 * np.pi * 350 * pitch * k * t)) for k in (1.0, 1.45, 1.72, 2.11, 2.78, 3.41))
    x = sos_hp(sos_hp(m, 7500), 7500) * 0.5 + sos_hp(r.standard_normal(n), 9000) * 0.6
    return x * np.exp(-t / (0.12 if open_ else 0.035) * 3)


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
    # cowbell: syncopated tresillo grid, minor degrees (semitones from root); 4-bar phrase, last bar varies per seed
    HITS = [{0: 0, 3: 0, 6: 3, 8: 5, 11: 3, 14: 0}, {0: 0, 3: 0, 6: 3, 8: 5, 10: 6, 12: 5, 14: 3},
            {0: 0, 3: 0, 6: 3, 8: 5, 11: 3, 14: 0}, [{0: 7, 3: 7, 6: 8, 8: 7, 10: 5, 12: 3, 14: 2}, {0: -2, 3: -2, 6: 0, 8: 3, 10: 5, 12: 3, 14: 0}][seed % 2]]
    bass_pat = [[(0, 0, 6, None), (6, 0, 6, 3), (12, 3, 4, 0)], [(0, 0, 6, None), (6, 0, 6, None), (12, -2, 4, -4)],
                [(0, 0, 6, None), (6, 0, 6, 5), (12, 5, 4, 3)], [(0, -4, 6, None), (6, -4, 6, -2), (12, -2, 4, 0)]]
    cache = {}
    k0 = int(np.ceil(drop / bar)); b, t = 0, drop - k0 * bar  # bar grid aligned so a bar starts exactly on the drop
    while t < secs + 2:
        for i, deg in HITS[b % 4].items():
            semi = 48 + deg                                                         # ~415-830 Hz register
            if semi not in cache: cache[semi] = lead_note(st(semi), s16 * 1.6)
            put(lead, int((t + i * s16) * SR) if t + i * s16 >= 0 else -1, cache[semi], 1.0 if i in (0, 8) else 0.8)
        if t >= drop - 0.01 and t >= 0:
            for step, semi, ln, gl in bass_pat[b % 4]:
                put(bass, int((t + step * s16) * SR), k808(st(semi), ln * s16 + 0.04, None if gl is None else st(gl)))
            for step in ((0, 10) if b % 2 else (0, 7, 10)):
                put(kicks, int((t + step * s16) * SR), kick(), 0.9)
            put(perc, int((t + 8 * s16) * SR), clap(r), 0.75)
            acc = [1.0, 0.55, 0.85, 0.5]
            for i in range(0, 16, 2):                                               # straight 8ths (=16ths of the double-time feel)
                if i >= 12 and b % 2:                                                # 32nd roll on beat 4, pitched down
                    for k in range(8): put(perc, int((t + i * s16 + k * s16 / 2) * SR), hat(r, pitch=2 ** (-k * 0.4 / 12)), 0.09 * (0.9 - k * 0.06))
                    break
                put(perc, int((t + i * s16) * SR), hat(r, i == 6 and b % 4 == 3), 0.1 * acc[(i // 2) % 4])
                if i % 4 == 2 and r.random() < 0.3: put(perc, int((t + (i + 1) * s16) * SR), hat(r), 0.08)
        t += bar; b += 1
    ts = np.arange(n) / SR
    # sidechain: lead/bass/hats duck on each kick (the "pump")
    env_k = sos_lp(np.abs(kicks), 18); duck = 1 - 0.7 * np.clip(env_k / (env_k.max() + 1e-9) * 1.8, 0, 1)
    pre = ts < drop
    lead_f = np.where(pre, sos_lp(lead, 900) * 1.3, lead)  # muffled before the drop, opens on the drop
    hum = np.sin(2 * np.pi * st(0) * ts) * 0.25 * np.clip(ts / 2, 0, 1) * pre
    slap = np.concatenate([np.zeros(int(0.08 * SR)), lead_f[:-int(0.08 * SR)]]) * 0.35  # 80 ms slapback
    L = plate((lead_f + slap) * duck * 0.55, 1.2, 0.18, seed)
    d = int(0.012 * SR); L[1] = np.concatenate([np.zeros(d), L[1][:-d]]) * 0.9 + L[1] * 0.1  # wide lead (Haas)
    P = plate(perc * duck, 0.7, 0.12, seed + 1)
    low = bass * duck * 0.9 + kicks * 0.7 + hum
    pad = sum(bl_saw(st(o) * 4 * (1 + dt), n) for o, dt in ((0, -0.004), (3, 0.0), (7, 0.004))) * 0.12
    pad = plate(sos_lp(sos_lp(pad, 650), 650) * (0.6 + 0.4 * duck) * np.clip(ts / 1.5, 0, 1), 2.5, 0.6, seed + 3)
    vin = np.zeros(n); pops = r.integers(0, n, int(secs * 9))
    vin[pops] = r.uniform(-1, 1, len(pops)); vin = sos_hp(vin, 1500) * 0.5 + sos_lp(r.standard_normal(n), 400) * 0.02
    crash = np.zeros(n); cn = int(1.8 * SR); put(crash, int(drop * SR), sos_hp(r.standard_normal(cn), 2500) * np.exp(-np.arange(cn) / SR / 0.6) * 0.18)
    mix = L + P + pad + np.stack([low, low]) + np.stack([vin, vin]) * 0.035 + plate(crash, 1.5, 0.4, seed + 4)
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
    print(f"aura v4 {secs:.0f}s drop@{drop:.1f}s bpm {bpm} -> {out}")


if __name__ == "__main__":
    main()
