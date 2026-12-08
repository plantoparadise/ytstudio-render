"""Free, copyright-safe ambient bed (synthesized, so no Content ID claims).
Usage: python tools/music.py <channel> <out.wav>  -> ~96 s seamless loop
"""
import sys
import numpy as np
import soundfile as sf

SR = 44100
PROG = {  # MIDI chords, 4 bars each loop
    "money": [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]],
    "business": [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]],
    "cyber": [[45, 52, 57, 60], [45, 52, 56, 60], [41, 48, 53, 57], [44, 51, 56, 59]],
}


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def main():
    ch, out = sys.argv[1], sys.argv[2]
    chords = PROG.get(ch, PROG["money"])
    bar = 12.0  # seconds per chord -> 48 s, played twice = 96 s
    n = int(bar * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, np.minimum(t / 3.0, (bar - t) / 3.0)) ** 1.5
    seg = []
    for c in chords:
        x = np.zeros(n)
        for i, m in enumerate(c):
            f = hz(m)
            lfo = 1 + 0.002 * np.sin(2 * np.pi * (0.1 + i * 0.03) * t)
            x += (np.sin(2 * np.pi * f * lfo * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + i)) * (0.5 if i == 0 else 0.3)
        sub = 0.35 * np.sin(2 * np.pi * hz(c[0] - 12) * t)
        seg.append((x + sub) * env)
    # overlap chords by 3 s for smooth changes
    hop = n - int(3 * SR)
    total = np.zeros(hop * len(chords) + n)
    for i, s in enumerate(seg):
        total[i * hop:i * hop + n] += s
    # wrap the tail onto the head so it loops seamlessly
    tail = total[hop * len(chords):]
    total = total[:hop * len(chords)]
    total[:len(tail)] += tail
    # simple stereo "room": two short delays
    l = total + 0.25 * np.roll(total, int(0.23 * SR))
    r = total + 0.25 * np.roll(total, int(0.31 * SR))
    st = np.stack([l, r], 1)
    st = np.tile(st, (2, 1))
    st /= np.abs(st).max() / 0.6
    sf.write(out, st.astype(np.float32), SR)


if __name__ == "__main__":
    main()
