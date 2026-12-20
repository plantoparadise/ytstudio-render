"""Mix the soundtrack straight from props.json (voice + ducked music), same curve as Scene3D.tsx.
Replaces the slow Remotion audio-only render (which re-evaluated every 3D frame on one machine).
Usage: python tools/mixaudio.py <props.json> <out.wav> <frames> [fps]
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "video", "public")
SR = 48000


def load(path, start=0.0):
    a = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).reshape(-1, 2)


def phrases(times):  # makePhrases(): merge words closer than 0.7 s
    out = []
    for a, b in times:
        if out and a - out[-1][1] < 0.7:
            out[-1][1] = b
        else:
            out.append([a, b])
    return out


def talk_level(ph, ts):  # talkLevel(): ramp in 0.25 s before a phrase, out 0.35 s after
    v = np.zeros_like(ts)
    for a, b in ph:
        up = (ts - (a - 0.25)) / 0.25
        down = ((b + 0.35) - ts) / 0.35
        v = np.maximum(v, np.clip(np.minimum(up, down), 0, 1))
    return v


def speech(x):  # level of the range that carries words, in dB
    y = signal.sosfilt(signal.butter(4, [300, 5000], "band", fs=SR, output="sos"), x.mean(1))
    return 20 * np.log10(float(y.std()) + 1e-9)


def lines(tm, n):  # sample ranges of every spoken line
    out = []
    for s in tm.get("segments", []):
        ts = [t for t in tm.get("times", []) if s["t0"] - 0.01 <= t[0] < s["t1"]]
        if ts:
            out.append((max(0, int((ts[0][0] - 0.05) * SR)), min(n, int((ts[-1][1] + 0.12) * SR))))
    return out


def curve(n, spans, vals, rest, ramp):  # piecewise gain with smooth ramps before and after each line
    g = np.full(n, rest, np.float32); r = int(ramp * SR)
    for (a, b), v in zip(spans, vals):
        g[a:b] = v
        k = a - max(0, a - r); g[a - k:a] = np.linspace(g[a - k - 1] if a > k else v, v, k)
        k = min(n, b + r) - b; g[b:b + k] = np.linspace(v, rest, k)
    return g


VOICE_DB, MARGIN_DB = -19.0, 11.0  # every line equally loud; words at least this far above the melody


def main():
    props = json.load(open(sys.argv[1], encoding="utf-8"))
    out, frames = sys.argv[2], int(sys.argv[3])
    fps = float(sys.argv[4]) if len(sys.argv) > 4 else 30.0
    n = int(round(frames / fps * SR))
    mix = np.zeros((n, 2), np.float32)
    if props.get("audio"):
        vo = load(os.path.join(PUB, props["audio"]))[:n]
        spans = lines(props.get("timings", {}), len(vo)) if "loud" in props else []
        if spans:
            vo = vo * curve(len(vo), spans, [10 ** (np.clip(VOICE_DB - speech(vo[a:b]), -6, 12) / 20) for a, b in spans], 1.0, 0.04)[:, None]
        mix[:len(vo)] += vo
    if props.get("music"):
        mu = load(os.path.join(PUB, props["music"]), props.get("musicFrom", 0))[:n]
        ts = np.arange(len(mu)) / SR
        hi, lo = props.get("musicHigh", 0.3), props.get("musicLow", 0.14)
        k = talk_level(phrases(props["timings"].get("times", [])), ts)
        dur = n / SR
        end = np.clip((dur - ts) / 0.8, 0, 1)
        g = (hi + (lo - hi) * k) * end
        for t0, kind, dur in props.get("sfx") or []:  # music moves from the anime-edit kit
            if kind not in ("cut", "muffle"):
                continue
            w = np.clip(np.minimum((ts - t0) / 0.03, (t0 + dur - ts) / 0.06), 0, 1)  # window, 30 ms in / 60 ms out
            if kind == "cut":
                g = g * (1 - w)
            else:
                dull = np.stack([np.convolve(mu[:, c], np.ones(64) / 64, "same") for c in (0, 1)], 1)
                mu = mu * (1 - w[:, None]) + dull * w[:, None] * 1.4
        mu = mu * g[:, None]
        if "loud" in props and props.get("audio") and spans:  # strong beat: while someone talks the bass stays, only the melody range dips
            bass = signal.sosfiltfilt(signal.butter(2, 180, "low", fs=SR, output="sos"), mu, axis=0).astype(np.float32); top = mu - bass
            dip = [10 ** (min(0.0, VOICE_DB - MARGIN_DB - speech(mu[a:b])) / 20) for a, b in spans if b <= len(mu)]
            mu = bass + top * curve(len(mu), [x for x in spans if x[1] <= len(mu)], dip, 1.0, 0.18)[:, None]
        mix[:len(mu)] += mu
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    if props.get("ambience"):  # night-town bed (wind + distant murmur), ~-30 dB under the voice
        import hussly_sfx as _hs
        amb = _hs.ambience(n / SR)[:n]
        mix[:len(amb)] += amb * float(props["ambience"])
    if props.get("sfx"):  # signature sound effects: [[time, name, gain], ...]
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import hussly_sfx
        for t0, name, gain in props["sfx"]:
            if name not in hussly_sfx.SFX:
                continue
            fx = hussly_sfx.get(name); a = int(max(0, t0) * SR)
            if a >= n:
                continue
            seg = fx[:n - a]
            mix[a:a + len(seg)] += seg * gain
    # master: bring it up to Shorts loudness (~-10 LUFS-ish): RMS target, then a soft clipper/limiter for the peaks
    target = 10 ** (float(props.get("loud", -12.5)) / 20)
    rms = float(np.sqrt((mix ** 2).mean()) or 1e-9)
    mix *= target / rms
    knee = 0.7
    over = np.abs(mix) > knee
    mix[over] = np.sign(mix[over]) * (knee + (1 - knee) * np.tanh((np.abs(mix[over]) - knee) / (1 - knee)))
    mix *= (0.86 if "loud" in props else 0.97) / max(1e-9, float(np.abs(mix).max()))
    sf.write(out, mix, SR)
    print(f"mixed {n / SR:.1f}s -> {out}")


if __name__ == "__main__":
    main()
