"""TITAN beat: slowed, sub-heavy aura phonk for the "aura walk" Shorts. Original riff, fully synthesized (no samples, no Content ID).
Measured against the owner's reference: 168 BPM pulse, about 60% of the energy under 60 Hz, wall-to-wall loud after the drop,
muffled intro, near silence for the stare-down, then the second drop.
Usage: python tools/titan_beat.py <out.wav> <seconds> <seed> <drop> <quiet> <drop2>   (times in seconds; quiet/drop2 = -1 to skip)
"""
import sys
import numpy as np, soundfile as sf
from scipy import signal
from aura import SR, put, plate, sos_lp, sos_hp, bl_saw, clap, hat

BEAT = 60 / 168; S8 = BEAT / 2


def bp(x, a, b): return signal.sosfilt(signal.butter(2, [a / (SR / 2), b / (SR / 2)], "band", output="sos"), x)


def boom(f, d, hard=1.0):  # kick + 808 in one: drops from 190 Hz into the note, holds, driven so phones hear it too
    n = int(d * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f + 150 * np.exp(-t / 0.018) * hard + 18 * np.exp(-t / 0.09)) / SR
    x = np.sin(ph) * 1.5; y = np.tanh(x * 2.4) + 0.8 * bp(np.tanh(np.sin(ph) * 9), 80, 420) + 0.42 * bp(np.tanh(np.sin(ph) * 14), 420, 1800)  # growl: the bass still hits on a phone speaker
    y += hard * 0.5 * np.sin(2 * np.pi * 900 * t * np.exp(-t / 0.02)) * np.exp(-t / 0.006)  # beater click
    return y * np.minimum(1, t / 0.002) * np.exp(-t / (d * 0.75)) * np.clip((d - t) / 0.03, 0, 1)


def stab(f, d, r):  # overdriven brass-bell: detuned saws + cowbell ratio, hard clip
    n = int(d * SR); t = np.arange(n) / SR
    x = sum(bl_saw(f * k, n, r.random() * 6) for k in (0.994, 1.0, 1.007)) / 3 + 0.5 * np.sign(np.sin(2 * np.pi * f * 1.485 * t)) * np.exp(-t / 0.05) + 0.35 * bl_saw(f / 2, n)
    x = np.tanh(bp(x, f * 0.7, min(6500, f * 11)) * 5.5)
    return x * np.minimum(1, t / 0.003) * (0.35 + 0.65 * np.exp(-t / 0.13)) * np.clip((d - t) / 0.02, 0, 1)


def choir(freqs, n, r):  # dark "aah": saws through vowel formants, slow vibrato
    t = np.arange(n) / SR; out = np.zeros(n)
    for f in freqs:
        for k in range(3):
            ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * (k - 1)) * (1 + 0.005 * np.sin(2 * np.pi * (4.6 + k * 0.4) * t + r.random() * 6))) / SR
            out += signal.sawtooth(ph)
    return bp(out, 560, 820) + 0.7 * bp(out, 980, 1250) + 0.25 * bp(out, 2500, 3000) + 0.3 * sos_lp(out, 260)


def main():
    out, secs, seed = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]); drop, quiet, drop2 = (float(v) for v in sys.argv[4:7])
    r = np.random.default_rng(seed); n = int((secs + 2) * SR); ts = np.arange(n) / SR
    root = 440 * 2 ** ((21 + seed % 4 - 69) / 12)  # A0..C1: deepest octave
    st = lambda s: root * 2 ** (s / 12)
    low, lead, perc, pad = (np.zeros(n) for _ in range(4))
    # 2-bar cells in 8ths (16 steps): (step, semitone, length)
    RIFF = [[(0, 0, 2), (3, 0, 1), (4, 1, 2), (7, 0, 1), (8, 5, 2), (11, 3, 1), (12, 1, 2), (14, -2, 2)], [(0, 0, 2), (3, 0, 1), (4, 1, 2), (7, 3, 1), (8, 6, 3), (11, 5, 1), (12, 3, 1), (13, 1, 1), (14, 0, 2)],
            [(0, 0, 2), (2, 0, 1), (3, 7, 2), (6, 5, 2), (8, 6, 2), (11, 5, 1), (12, 3, 2), (14, 1, 2)], [(0, 8, 3), (3, 7, 2), (6, 5, 2), (8, 6, 3), (11, 3, 2), (14, 1, 1), (15, -2, 1)]]
    if seed % 2: RIFF = [RIFF[0], RIFF[2], RIFF[1], RIFF[3]]
    BASS = [[(0, 0, 3), (3, 0, 3), (6, 0, 2), (8, 0, 3), (11, 3, 3), (14, 1, 2)], [(0, 0, 3), (3, 0, 3), (6, 1, 2), (8, -2, 3), (11, -2, 3), (14, 1, 2)]]
    cell = 16 * S8; cs = {}; cb = {}

    def play(t0, t1, full, lead_g):
        t, c = t0, 0
        while t < t1:
            for s, deg, ln in RIFF[c % 4]:
                a = t + s * S8
                if a < t1:
                    k = (deg, ln); cs.setdefault(k, stab(st(36 + deg), ln * S8 * 0.95, r)); put(lead, int(a * SR), cs[k], lead_g)
                    if full and c % 4 >= 2: cs.setdefault(("o",) + k, stab(st(48 + deg), ln * S8 * 0.6, r)); put(lead, int(a * SR), cs[("o",) + k], lead_g * 0.5)
            if full:
                for s, deg, ln in BASS[c % 2]:
                    a = t + s * S8
                    if a < t1:
                        k = (deg, ln); cb.setdefault(k, boom(st(deg), ln * S8)); put(low, int(a * SR), cb[k], 1.0)
                for b in range(8):
                    a = t + b * BEAT
                    if a >= t1: break
                    if b % 2: put(perc, int(a * SR), clap(r), 0.6)
                    put(perc, int(a * SR), hat(r, b % 4 == 3), 0.16); put(perc, int((a + S8) * SR), hat(r), 0.10)
                    if b == 7 and c % 2:
                        for q in range(4): put(perc, int((a + q * S8 / 2) * SR), hat(r, pitch=1 + q * 0.08), 0.12)
            t += cell; c += 1

    k0 = int(np.ceil(drop / cell)); end1 = quiet if quiet > 0 else secs + 1
    intro = np.zeros(n); lead_keep = lead; lead = intro; play(drop - k0 * cell if drop - k0 * cell >= 0 else drop - (k0 - 1) * cell if k0 > 1 else 0.0, drop - 0.12, False, 0.9); lead = lead_keep
    for b in np.arange(0.35, drop - 0.3, BEAT * 4): put(low, int(b * SR), boom(st(0), 1.0, 0.5), 0.55)
    play(drop, end1, True, 1.0)
    if drop2 > 0: play(drop2, secs + 1, True, 1.1)
    live = ((ts >= drop) & (ts < end1)) | ((ts >= drop2) & (drop2 > 0))
    live_s = np.clip(sos_lp(live.astype(float), 6), 0, 1)
    pad = choir([st(24), st(31), st(36), st(39)], n, r); pad = pad / np.abs(pad).max() * (0.16 + 0.16 * live_s) * np.clip(ts / 1.2, 0, 1)
    env = sos_lp(np.abs(low), 14); duck = 1 - 0.62 * np.clip(env / (env.max() + 1e-9) * 1.5, 0, 1)  # pump
    intro = sos_lp(sos_lp(intro, 520), 520) * 1.5
    if quiet > 0 and drop2 > 0:  # stare-down: one held sub drone + heartbeat, everything else gone
        w = np.clip((ts - quiet) / 0.15, 0, 1) * np.clip((drop2 - 0.35 - ts) / 0.1, 0, 1); pad *= 1 - 0.75 * w * 1.0
        low += np.sin(2 * np.pi * st(12) * ts) * 0.12 * w
        for b in np.arange(quiet + 0.1, drop2 - 0.8, BEAT * 4): put(low, int(b * SR), boom(st(5), 0.35, 0.4), 0.35); put(low, int((b + 0.24) * SR), boom(st(5), 0.3, 0.3), 0.22)
        pad *= 1 - ((ts > drop2 - 0.35) & (ts < drop2))
    crash = np.zeros(n); cn = int(2.2 * SR)
    for d in [drop] + ([drop2] if drop2 > 0 else []):
        put(crash, int(d * SR), sos_hp(r.standard_normal(cn), 2200) * np.exp(-np.arange(cn) / SR / 0.55) * 0.2)
        put(low, int(d * SR), boom(st(0), 1.9, 1.6), 1.0); put(lead, int(d * SR), stab(st(24), 1.6, r) + stab(st(36), 1.6, r) * 0.7, 1.1)  # the slam: everything lands at once
        m = int(1.3 * SR); a = int(d * SR) - m
        if a > 0: crash[a:a + m] += sos_hp(r.standard_normal(m), 2500) * np.linspace(0, 1, m) ** 3 * 0.10
    L = plate((lead * 0.34 + intro * 0.24) * duck, 1.1, 0.2, seed); d = int(0.011 * SR); L[1] = np.concatenate([np.zeros(d), L[1][:-d]])
    mix = L + plate(pad * duck, 2.8, 0.5, seed + 2) + plate(perc * 0.55 * (0.4 + 0.6 * duck), 0.6, 0.12, seed + 1) + plate(crash, 1.5, 0.35, seed + 4) + np.stack([low, low]) * 1.15
    mix = mix[:, :int(secs * SR)]; mix = mix * 0.85 + 1.5 * np.stack([sos_hp(c, 140) for c in mix])  # phones play nothing under ~120 Hz: push growl, riff and drums up
    mix = np.tanh(mix * 1.5); mix *= np.clip((secs - ts[:mix.shape[1]]) / 0.6, 0, 1); mix = mix / np.abs(mix).max() * 0.95
    sf.write(out, mix.T.astype(np.float32), SR); print(f"titan beat {secs:.0f}s drop {drop:.2f} quiet {quiet:.2f} drop2 {drop2:.2f} -> {out}")


if __name__ == "__main__":
    main()
