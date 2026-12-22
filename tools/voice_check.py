"""Stops chopped voices before posting: every spoken line of the finished vo.mp3 must fade into silence.
Usage: python tools/voice_check.py video/public/jobs/<jid>     (exit 1 + the bad lines when something is cut)
"""
import json, os, subprocess, sys
import numpy as np

SR, PAD = 16000, 0.12  # gemini_voice.py adds 0.12 s of silence after each line


def bad_lines(d):
    tm = json.load(open(os.path.join(d, "timings.json"), encoding="utf-8"))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(d, "vo.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a, out = np.frombuffer(raw, "f4"), []
    for s in tm["segments"]:
        if s["kind"] != "say":
            continue
        x = a[int(s["t0"] * SR):int(s["t1"] * SR)]; n = SR // 100
        e = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12); k = len(e) - int(PAD * 100)
        db = 20 * np.log10(e[k - 3:k].max() / e.max())
        if db > -18:
            out.append(f"{s['text']} ({db:.0f} dB)")
    return out


def odd_calls(d):
    """Announcer lines that are shouted (very high pitch) or stretched. The owner called that "a weird way of saying the time"."""
    tm = json.load(open(os.path.join(d, "timings.json"), encoding="utf-8")); out = []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(d, "vo.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, "f4")
    for s in [s for s in tm["segments"] if s["kind"] == "say" and s.get("who") in ("announcer", "say")]:
        x = a[int(s["t0"] * SR):int(s["t1"] * SR)]; e = np.sqrt((x[:len(x) // 160 * 160].reshape(-1, 160) ** 2).mean(1)); on = np.where(e > e.max() * 0.04)[0]
        long, f = (on[-1] - on[0]) / 100, []
        for i in range(0, len(x) - 800, 160):
            w = x[i:i + 800] * np.hanning(800); c = np.correlate(w, w, "full")[799:]; k = 40 + int(np.argmax(c[40:230]))
            if np.sqrt((w ** 2).mean()) > 0.015 and c[k] > 0.5 * c[0]: f.append(SR / k)
        pitch = float(np.median(f)) if f else 0
        hi, lim = (285, 0.65) if s["who"] == "say" else (225, 0.45)
        if pitch > hi or long > lim + 0.35 * len(s["text"].split()): out.append(f"{s['text']} ({pitch:.0f} Hz, {long:.1f} s)")
    return out


if __name__ == "__main__":
    bad = bad_lines(sys.argv[1]) + odd_calls(sys.argv[1])
    print("cut lines:", bad or "none")
    raise SystemExit(1 if bad else 0)
