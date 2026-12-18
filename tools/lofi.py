"""Original dreamy indie/lo-fi loop (synthesized, no samples, no Content ID).
Usage: python tools/lofi.py <out.wav> [seconds]
Warm electric-piano chords + plucky melody + soft drums + tape wobble, 92 BPM.
"""
import sys
import numpy as np
import soundfile as sf

SR = 44100
BPM = 92
BEAT = 60 / BPM


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def epiano(f, dur, vel=0.5):
    t = np.arange(int(dur * SR)) / SR
    x = np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 3))
    x += 0.25 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 6)
    env = np.minimum(1, t / 0.01) * np.exp(-t * 1.1)
    return x * env * vel * 0.12


def pluck(f, dur=0.5):
    t = np.arange(int(dur * SR)) / SR
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)
    return x * np.exp(-t * 5) * np.minimum(1, t / 0.004) * 0.09


def kick():
    t = np.arange(int(0.3 * SR)) / SR
    f = 48 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * 0.45


def snare(rng):
    t = np.arange(int(0.25 * SR)) / SR
    n = np.convolve(rng.standard_normal(len(t)), np.ones(4) / 4, mode="same")
    return (n * 0.6 + np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 16) * 0.12


def hat(rng):
    t = np.arange(int(0.05 * SR)) / SR
    return np.diff(np.concatenate([[0], rng.standard_normal(len(t))])) * np.exp(-t * 70) * 0.035


def main():
    out = sys.argv[1]
    secs = float(sys.argv[2]) if len(sys.argv) > 2 else 40
    rng = np.random.default_rng(3)
    n = int((secs + 1) * SR)
    mix = np.zeros(n)

    def put(x, at):
        i = int(at * SR)
        if i < n:
            x = x[: n - i]; mix[i:i + len(x)] += x

    # Fmaj7 - Em7 - Dm7 - Cmaj7 (nostalgic descending), 2 beats... 4 beats each
    chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]
    mel = [72, 76, 74, 72, 71, 72, 74, 67, 69, 72, 71, 69, 67, 69, 64, 67]
    bar = 4 * BEAT
    loops = int(secs / (bar * 4)) + 1
    for L in range(loops):
        for ci, ch in enumerate(chords):
            t0 = (L * 4 + ci) * bar
            for k, m in enumerate(ch):
                put(epiano(hz(m), bar * 1.05, 0.55), t0 + k * 0.012)
            put(epiano(hz(ch[0] - 12), bar, 0.7), t0)
            for b in range(4):
                bt = t0 + b * BEAT
                if b in (0, 2):
                    put(kick(), bt + (0.02 if b == 2 else 0))
                if b in (1, 3):
                    put(snare(rng), bt)
                put(hat(rng), bt + BEAT * 0.5 + 0.03)  # lazy swing
                put(hat(rng), bt)
            for k in range(4):
                m = mel[(ci * 4 + k) % len(mel)]
                if (L + k) % 3 != 2:
                    put(pluck(hz(m)), t0 + k * BEAT + (0.5 * BEAT if k % 2 else 0))
    # tape wobble + crackle
    tt = np.arange(n) / SR
    wob = (tt + 0.0018 * np.sin(2 * np.pi * 0.6 * tt)) * SR
    mix = np.interp(wob, np.arange(n), mix)
    crackle = (rng.random(n) > 0.9993) * rng.standard_normal(n) * 0.05
    mix += crackle + rng.standard_normal(n) * 0.002
    mix = np.convolve(mix, np.ones(3) / 3, mode="same")  # warm it a little
    fade = int(0.6 * SR)
    mix[:fade] *= np.linspace(0, 1, fade); mix[-fade * 2:] *= np.linspace(1, 0, fade * 2)
    mix = np.tanh(mix * 1.6) * 0.75
    sf.write(out, mix.astype(np.float32), SR)
    print(f"lofi {secs:.0f}s -> {out}")


if __name__ == "__main__":
    main()
