"""Synthesised sound effects (no licences, no Content ID). Usage: python tools/sfx.py <out_dir>"""
import os, sys
import numpy as np
import soundfile as sf

SR = 44100
rng = np.random.default_rng(7)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def env(x, a=0.005, d=None):
    n = len(x); e = np.ones(n)
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if d:
        e *= np.exp(-np.arange(n) / (d * SR))
    return x * e


def lp(x, k):  # crude one-pole low-pass, k in (0,1]
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc); y[i] = acc
    return y


def sweep_noise(sec, f0, f1, q=0.08):
    n = rng.standard_normal(int(SR * sec)); out = np.zeros_like(n); acc = 0.0
    ks = np.linspace(f0, f1, len(n)) / SR * 6.28
    for i, v in enumerate(n):
        acc += min(1, ks[i]) * (v - acc); out[i] = acc
    return out


def norm(x, peak=0.9):
    return x / (np.abs(x).max() + 1e-9) * peak


def fx():
    o = {}
    tt = t(0.12); o["pop"] = env(np.sin(2 * np.pi * (900 - 5000 * tt) * tt), d=0.03)
    x = sweep_noise(0.45, 300, 4000); o["whoosh"] = x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2
    tt = t(1.1)
    bell = sum(np.sin(2 * np.pi * f * tt) * a for f, a in ((2093, 1), (2637, .6), (4186, .3)))
    click = np.zeros_like(tt); click[:600] = rng.standard_normal(600) * np.linspace(1, 0, 600)
    o["ding"] = env(bell, d=0.35) * 0.7 + click * 0.5
    x = lp(rng.standard_normal(int(SR * 0.7)), 0.06); o["poof"] = env(x, a=0.01, d=0.18)
    tt = t(1.4); f = np.where((tt * 2.6) % 1 < 0.5, 720, 960)
    o["siren"] = env(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR), a=0.02, d=1.2)
    tt = t(0.5); thump = np.sin(2 * np.pi * (110 - 60 * tt) * tt)
    o["stamp"] = env(thump, d=0.12) + env(rng.standard_normal(len(tt)), d=0.015) * 0.6
    tt = t(1.3); saw = ((tt * (60 + 25 * np.sin(2 * np.pi * 3 * tt))) % 1) * 2 - 1
    boom = np.zeros_like(tt); b = t(0.6); boom[-len(b):] = env(np.sin(2 * np.pi * (70 - 30 * b) * b), d=0.2)
    o["creak"] = lp(saw, 0.08) * np.linspace(0.2, 1, len(tt)) * 0.8 + boom * 1.4
    x = sweep_noise(2.2, 200, 3000); o["jet"] = x * np.minimum(1, np.linspace(0, 3, len(x))) * np.linspace(1, 0.3, len(x))
    x = lp(rng.standard_normal(int(SR * 0.25)), 0.4); o["paper"] = env(x * (rng.random(len(x)) > 0.6), d=0.08)
    tt = t(1.2); o["buzz"] = (((tt * (210 + 20 * np.sin(2 * np.pi * 9 * tt))) % 1) * 2 - 1) * 0.35 * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * tt))
    tt = t(0.25); o["tick"] = env(np.sin(2 * np.pi * 1800 * tt), d=0.01)
    x = sweep_noise(1.2, 100, 5000); o["riser"] = x * np.linspace(0, 1, len(x)) ** 2
    tt = t(0.9); o["boom"] = env(np.sin(2 * np.pi * (60 - 25 * tt) * tt), d=0.35) + env(lp(rng.standard_normal(len(tt)), 0.05), d=0.2) * 0.8
    x = lp(rng.standard_normal(int(SR * 0.8)), 0.25); o["splash"] = env(x, a=0.02, d=0.2)
    tt = t(2.6); o["rumble"] = (np.sin(2 * np.pi * (46 - 5 * tt) * tt) + 0.5 * lp(rng.standard_normal(len(tt)), 0.01) * 6) * np.sin(np.pi * tt / 2.6)
    tt = t(0.16); o["snap"] = env(rng.standard_normal(len(tt)) * 0.7 + np.sin(2 * np.pi * 1750 * tt), a=0.001, d=0.018)
    tt = t(0.9); o["timestop"] = env(np.sin(2 * np.pi * (420 * tt - 215 * tt ** 2)) + 0.3 * np.sin(2 * np.pi * (840 * tt - 430 * tt ** 2)), a=0.01, d=0.3)
    return o


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, v in fx().items():
        sf.write(os.path.join(out, f"{k}.wav"), norm(v).astype(np.float32), SR)
    print("sfx:", len(fx()))
