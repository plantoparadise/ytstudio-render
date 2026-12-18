"""Free Edge-TTS narration with word timings + fixed Huss clip splicing.
Usage: python tools/edge_voice.py <segments.json> <out_dir> [voice] [rate]
segments.json = [{"say": "In this town..."}, {"huss": "double"}, {"say": "...", "voice": "en-US-ChristopherNeural", "pitch": "-8Hz", "who": "guard"}, {"pause": 0.4}]
Writes out_dir/vo.mp3 and out_dir/timings.json:
  {words, times:[[t0,t1]], duration, segments:[{kind, text|clip, t0, t1, hits?}], hussBeats:[{t0,t1,kind,hits}]}
"""
import asyncio, json, os, subprocess, sys, tempfile, time

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HUSS = {  # measured hit windows inside the clips (seconds)
    "single": ("huss-single.mp3", [[0.04, 0.22], [0.26, 0.42], [0.45, 0.64]]),
    "double": ("huss-double.mp3", [[0.04, 0.22], [0.26, 0.42], [0.45, 0.64], [1.02, 1.2], [1.23, 1.4], [1.43, 1.62]]),
}
SR = 24000


def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return float(out.strip())


def to_wav(src, dst, trim=False):
    af = ["-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"] if trim else []
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, *af, "-ar", str(SR), "-ac", "1", dst], check=True)


async def tts(text, voice, rate, mp3, pitch="+0Hz"):
    words = []
    com = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    with open(mp3, "wb") as fh:
        async for c in com.stream():
            if c["type"] == "audio":
                fh.write(c["data"])
            elif c["type"] == "WordBoundary":
                words.append((c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7))
    return words


def main():
    segs = json.load(open(sys.argv[1], encoding="utf-8"))
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    voice = sys.argv[3] if len(sys.argv) > 3 else "en-US-AndrewNeural"
    rate = sys.argv[4] if len(sys.argv) > 4 else "+4%"
    tmp = tempfile.mkdtemp()
    parts, words, times, segments, huss_beats, t = [], [], [], [], [], 0.0
    for i, s in enumerate(segs):
        if "say" in s:
            mp3, wav = os.path.join(tmp, f"{i}.mp3"), os.path.join(tmp, f"{i}.wav")
            for attempt in range(5):
                try:
                    ws = asyncio.run(tts(s["say"], s.get("voice", voice), s.get("rate", rate), mp3, s.get("pitch", "+0Hz"))); break  # per-line voice = character dialogue
                except Exception as e:  # Edge endpoint hiccups: retry
                    print("edge retry", attempt + 1, type(e).__name__); time.sleep(3 * (attempt + 1))
            else:
                raise RuntimeError("edge-tts failed 5 times")
            to_wav(mp3, wav)
            d = dur(wav)
            # Edge pads ~0.1 s at both ends; keep it, it reads naturally between beats
            for w, a, b in ws:
                words.append(w); times.append([round(t + a, 3), round(t + b, 3)])
            segments.append({"kind": "say", "text": s["say"], "t0": round(t, 3), "t1": round(t + d, 3), **({"who": s["who"]} if s.get("who") else {})})
            parts.append(wav); t += d
        elif "huss" in s:
            f, hits = HUSS[s["huss"]]
            wav = os.path.join(tmp, f"{i}.wav")
            to_wav(os.path.join(ROOT, "video", "public", "sfx", f), wav)
            d = dur(wav)
            beat = {"kind": s["huss"], "t0": round(t, 3), "t1": round(t + d, 3), "hits": [[round(t + a, 3), round(t + b, 3)] for a, b in hits]}
            segments.append({"kind": "huss", "clip": s["huss"], **{k: beat[k] for k in ("t0", "t1", "hits")}})
            huss_beats.append(beat); parts.append(wav); t += d
        elif "pause" in s:
            wav = os.path.join(tmp, f"{i}.wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", str(s["pause"]), wav], check=True)
            segments.append({"kind": "pause", "t0": round(t, 3), "t1": round(t + s["pause"], 3)})
            parts.append(wav); t += s["pause"]
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "libmp3lame", "-b:a", "160k", os.path.join(out, "vo.mp3")], check=True)
    total = dur(os.path.join(out, "vo.mp3"))
    json.dump({"words": words, "times": times, "duration": round(total, 3), "segments": segments, "hussBeats": huss_beats},
              open(os.path.join(out, "timings.json"), "w", encoding="utf-8"), indent=1)
    print(f"vo {total:.1f}s, {len(words)} words, {len(huss_beats)} huss beats")


if __name__ == "__main__":
    main()
