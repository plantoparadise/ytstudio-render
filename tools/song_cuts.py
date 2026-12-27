"""Music that jumps between two songs, hard on the cut: a cute one, thin and small, against a huge one, full and loud.
  python tools/song_cuts.py <out.wav> <seconds> '[[0, "whistle", "cute"], [1.6, "metal", "big"], [4.4, "whistle", "cute"], ...]'
A song goes on where it stopped at its last cut. Big songs start at their strongest moment (START).
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixaudio import SR, ROOT, active, load

START = json.load(open(os.path.join(ROOT, "video", "public", "songs", "start.json"), encoding="utf-8"))
HIGH = butter(2, 260, "high", fs=SR, output="sos")
LEVEL = {"cute": -9.0, "calm": -6.0, "big": 0.0}  # dB


def main():
    out, sec, cuts = sys.argv[1], float(sys.argv[2]), json.loads(sys.argv[3]); n = int(sec * SR); mix = np.zeros((n, 2), np.float32); songs, at = {}, {}
    cuts.sort(key=lambda c: c[0]); assert cuts[0][0] < 0.05, "the first song starts at 0"
    for i, (t, name, kind, *off) in enumerate(cuts):  # off: play from this second of the file (to land its big moment on a hit)
        if off: songs.pop(name, None)
        a, b = int(t * SR), min(n, int(cuts[i + 1][0] * SR) if i + 1 < len(cuts) else n)
        if name not in songs:
            x = load(os.path.join(ROOT, "video", "public", "songs", name + ".mp3"), off[0] if off else START.get(name, 0.0))
            if name in START:  # loop without the slow ending of the recording
                e = np.sqrt((x[:len(x) // 4800 * 4800].mean(1).reshape(-1, 4800) ** 2).mean(1)); x = x[:(int(np.where(e > np.median(e) * 0.6)[0][-1]) + 1) * 4800]
            songs[name] = np.tile(x, (int(np.ceil(n / len(x))) + 1, 1)); at[name] = 0
        x = songs[name][at[name]:at[name] + b - a].copy(); at[name] += b - a
        if kind == "cute": x = sosfilt(HIGH, x, axis=0).astype(np.float32)
        x *= 10 ** ((LEVEL[kind] - 20 - active(x)) / 20)
        quiet = np.sqrt((x[:len(x) // 4800 * 4800].mean(1).reshape(-1, 4800) ** 2).mean(1)); hole = float((quiet < 10 ** ((LEVEL[kind] - 44) / 20)).mean()) if len(x) >= 4800 else 0
        if hole > 0.35: raise SystemExit(f"song {name} is silent {hole:.0%} of the time at {t} s: choose another one")
        f = min(len(x) // 2, int(0.008 * SR)); r = np.linspace(0, 1, f, dtype=np.float32)[:, None]; x[:f] *= r; x[-f:] *= r[::-1]
        mix[a:b] = x
    sf.write(out, np.clip(mix, -1, 1), SR)


if __name__ == "__main__": main()
