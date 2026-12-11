"""Kokoro TTS (free, local, unlimited). Usage:
  python tools/voice.py <voice> <speed> <out.wav> <text-file | "-" for stdin>
Voices: am_michael, am_adam, am_onyx, am_fenrir, af_heart, af_bella, bm_george, bm_lewis, bf_emma ...
Adds 0.35 s silence at the start and 0.25 s at the end of each clip.
"""
import sys, os
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_k = None


def kokoro():
    global _k
    if _k is None:
        _k = Kokoro(os.path.join(ROOT, "models", "kokoro-v1.0.onnx"),
                    os.path.join(ROOT, "models", "voices-v1.0.bin"))
    return _k


def say(text, voice, speed, out, lead=0.35, tail=0.25, trim=False):
    samples, sr = kokoro().create(text, voice=voice, speed=float(speed), lang="en-us")
    if trim:  # cut Kokoro's own silence so beats hit fast
        loud = np.where(np.abs(samples) > 0.02)[0]
        if len(loud):
            samples = samples[max(0, loud[0] - int(sr * 0.02)): loud[-1] + int(sr * 0.06)]
    pad = lambda s: np.zeros(int(sr * s), dtype=samples.dtype)
    audio = np.concatenate([pad(lead), samples, pad(tail)])
    sf.write(out, audio, sr)
    return len(audio) / sr


if __name__ == "__main__":
    voice, speed, out, src = sys.argv[1:5]
    text = sys.stdin.read() if src == "-" else open(src, encoding="utf-8").read()
    print(f"{say(text, voice, speed, out):.2f}")
