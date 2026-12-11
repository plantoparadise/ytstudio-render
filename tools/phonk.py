"""Original drift-phonk loop (synthesized: no samples, no Content ID claims).
Usage: python tools/phonk.py <out.wav> [seconds] [seed]
Cowbell melody + sliding 808 + trap hats + clap, 130 BPM, minor key.
"""
import sys
import numpy as np
import soundfile as sf

SR = 44100
BPM = 130
STEP = 60 / BPM / 4  # 16th note


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def cowbell(f, dur=0.32):
    t = np.arange(int(dur * SR)) / SR
    # classic 808 cowbell: two detuned squares, band-passed by a quick envelope
    sq = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    env = np.exp(-t * 9) * 0.85 + np.exp(-t * 40) * 0.4
    x = sq * env
    x = np.convolve(x, np.ones(6) / 6, mode="same")  # soften the edges
    return x * 0.16


def bass808(f0, f1, dur):
    t = np.arange(int(dur * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18)  # slide down into the note
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, t / 0.005) * np.exp(-t * 1.6)
    x = np.tanh(np.sin(ph) * 2.2) * env
    return x * 0.5


def kick():
    t = np.arange(int(0.25 * SR)) / SR
    f = 50 + 110 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 0.7


def clap(rng):
    t = np.arange(int(0.22 * SR)) / SR
    n = rng.standard_normal(len(t))
    env = np.exp(-t * 22) + 0.6 * np.exp(-((t - 0.012) % 0.011) * 300) * (t < 0.035)
    x = np.diff(np.concatenate([[0], n])) * env
    return x * 0.22


def hat(rng, open_=False):
    t = np.arange(int((0.12 if open_ else 0.04) * SR)) / SR
    n = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
    return n * np.exp(-t * (25 if open_ else 90)) * 0.09


def main():
    out = sys.argv[1]
    secs = float(sys.argv[2]) if len(sys.argv) > 2 else 40
    rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
    n = int((secs + 1) * SR)
    mix = np.zeros(n)

    def put(x, at, gain=1.0):
        i = int(at * SR)
        if i >= n:
            return
        x = x[: n - i]
        mix[i:i + len(x)] += x * gain

    # D minor phonk riff (16 steps per bar, 2 bars), MIDI notes or None
    riff = [74, None, 77, None, 74, None, 72, None, 74, None, None, 69, 72, None, 70, None,
            74, None, 77, None, 79, None, 77, None, 74, None, 72, None, 70, None, 69, None]
    bassline = [(0, 38, 8), (8, 38, 4), (12, 41, 4), (16, 34, 8), (24, 36, 4), (28, 33, 4)]  # step, midi, len
    bar2 = 32 * STEP
    loops = int(secs / bar2) + 1
    for L in range(loops):
        base = L * bar2
        for s, m in enumerate(riff):
            if m is not None:
                put(cowbell(hz(m)), base + s * STEP)
        for s, m, ln in bassline:
            put(bass808(hz(m + 12), hz(m), ln * STEP + 0.05), base + s * STEP)
        for s in range(32):
            t0 = base + s * STEP
            if s % 16 in (0, 10):
                put(kick(), t0)
            if s % 8 == 4:
                put(clap(rng), t0)
            roll = L % 2 == 1 and s >= 28
            put(hat(rng, open_=(s % 16 == 14)), t0)
            if roll:
                put(hat(rng), t0 + STEP / 2)
    # gentle fade in/out, master glue
    fade = int(0.4 * SR)
    mix[:fade] *= np.linspace(0, 1, fade)
    mix[-fade * 3:] *= np.linspace(1, 0, fade * 3)
    mix = np.tanh(mix * 1.3) * 0.8
    sf.write(out, mix.astype(np.float32), SR)
    print(f"phonk {secs:.0f}s -> {out}")


if __name__ == "__main__":
    main()
