"""Gemini TTS character voices (free tier) with Whisper word timings; Edge fallback per line.
Usage: python tools/gemini_voice.py <segments.json> <out_dir>
Same segments/outputs as edge_voice.py. A "say" segment may carry "who" (cast key below) or "gvoice"/"style".
Every Gemini take is transcribed; if the words don't match the script it is retried, then falls back to Edge.
"""
import asyncio, base64, difflib, json, os, re, subprocess, sys, tempfile, time, urllib.request, wave

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edge_voice as ev

# free tier = ~10 requests/day per model, so rotate. 3.8 models read the direction aloud: we cut it off at the first script word.
MODELS = ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]
READS_PROMPT = {"gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"}
DEAD = set()  # models that returned 429 this run
CAST = {  # who -> (Gemini voice, acting direction)
    "narrator": ("Charon", "a deep, gritty movie-trailer narrator, low and menacing but fast-paced, punchy, with short dramatic pauses at commas"),
    "guard": ("Fenrir", "an aggressive, raspy, arrogant street guard barking an order, loud and fast"),
    "captain": ("Algenib", "a booming, furious bass-voiced captain shouting a command to his soldiers"),
    "scared": ("Fenrir", "the same guard, now terrified and nervous, voice shaking, backing off"),
    "hero": ("Puck", "a smug, calm, youthful deadpan anime protagonist"),
    "kid": ("Leda", "an excited, cheeky young kid"),
    "woman": ("Kore", "a shocked townswoman whispering"),
    "king": ("Orus", "a huge, resonant, authoritative king"),
    "storyteller": ("Charon", "an engaging, slightly dramatic storyteller talking directly to the viewer (\"you\"), natural conversational pace, tension in the voice on cliffhangers"),
}
EDGE_FALLBACK = {"guard": ("en-US-ChristopherNeural", "-6Hz"), "captain": ("en-US-GuyNeural", "-12Hz"), "scared": ("en-US-ChristopherNeural", "-2Hz")}
SR = 24000
_whisper = None


def key():
    k = os.environ.get("GEMINI_API_KEY")
    if not k:
        env = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), ".env")
        if os.path.exists(env):
            for l in open(env):
                if l.startswith("GEMINI_API_KEY="):
                    k = l.split("=", 1)[1].strip()
    return k


def gemini_tts(model, voice, prompt, out_wav):
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                               json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": key()})
    d = json.load(urllib.request.urlopen(r, timeout=180))
    p = d["candidates"][0]["content"]["parts"][0]["inlineData"]
    raw = base64.b64decode(p["data"])
    if raw[:4] == b"RIFF":
        open(out_wav, "wb").write(raw)
    else:
        w = wave.open(out_wav, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(raw); w.close()


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()


def align(wav):
    """Whisper word timestamps -> [(word, t0, t1)], trimmed audio offset handled by caller."""
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        _whisper = WhisperModel("base.en", compute_type="int8")
    a, sr = sf.read(wav, dtype="float32")
    if a.ndim > 1:
        a = a.mean(1)
    a = resample_poly(a, 16000, sr).astype("float32")
    segs, _ = _whisper.transcribe(a, word_timestamps=True, language="en")
    return [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words]


def map_words(script, heard):
    """Give every script word a time from the closest heard word (keeps caption text = script text)."""
    sw, hw = script.split(), heard
    sn, hn = [" ".join(norm(w)) for w in sw], [" ".join(norm(w[0])) for w in hw]
    out = [None] * len(sw)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, sn, hn).get_opcodes():
        if tag in ("equal", "replace"):
            for k in range(i2 - i1):
                j = min(j1 + k * max(1, j2 - j1) // max(1, i2 - i1), j2 - 1) if j2 > j1 else None
                if j is not None:
                    out[i1 + k] = (hw[j][1], hw[j][2])
    for i in range(len(out)):  # fill gaps by interpolation
        if out[i] is None:
            prev = next((out[k] for k in range(i - 1, -1, -1) if out[k]), (0.0, 0.0))
            nxt = next((out[k] for k in range(i + 1, len(out)) if out[k]), (prev[1] + 0.3, prev[1] + 0.3))
            out[i] = (prev[1], max(prev[1] + 0.05, nxt[0]))
    return list(zip(sw, [o[0] for o in out], [o[1] for o in out]))


def say_gemini(s, wav, tmp, i):
    who = s.get("who", "narrator")
    voice, style = CAST.get(who, CAST["narrator"])
    voice, style = s.get("gvoice", voice), s.get("style", style)
    want = norm(s["say"])
    for model in [m for m in MODELS if m not in DEAD]:
        prompt = (f"Say as {style}: {s['say']}" if model in READS_PROMPT
                  else f"Read the following line as {style}. Say ONLY the line, nothing else:\n{s['say']}")
        for attempt in range(3):
            try:
                raw = os.path.join(tmp, f"{i}_g.wav")
                gemini_tts(model, voice, prompt, raw)
                ev.to_wav(raw, wav, trim=True)
                heard = align(wav)
                if model in READS_PROMPT:  # drop the spoken direction: cut just before the script's first words
                    hn = [" ".join(norm(h[0])) for h in heard]
                    k = next((j for j in range(len(hn)) if hn[j:j + 2] == want[:2] or (len(want) == 1 and hn[j] == want[0])), None)
                    if k is None:
                        raise ValueError("script start not found in take")
                    if k > 0:
                        cut = max(0.0, heard[k][1] - 0.06)
                        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{cut:.3f}", "-i", wav, wav + ".c.wav"], check=True)
                        os.replace(wav + ".c.wav", wav)
                        heard = align(wav)
                ratio = difflib.SequenceMatcher(None, want, norm(" ".join(h[0] for h in heard))).ratio()
                print(f"  [{who}/{voice}/{model}] heard: {' '.join(h[0] for h in heard)!r} match={ratio:.2f}")
                if ratio >= 0.85:
                    return map_words(s["say"], heard)
            except Exception as e:
                msg = getattr(e, "read", lambda: b"")()[:200]
                print(f"  gemini {model} try {attempt + 1}: {type(e).__name__} {msg}")
                if b"RESOURCE_EXHAUSTED" in msg or getattr(e, "code", 0) == 429:
                    DEAD.add(model); break
                time.sleep(4 * (attempt + 1))
    return None


def batched(segs, limit=700):
    """Merge runs of consecutive 'say' lines with the same who/style into one TTS call. Returns list of (indices, merged_segment)."""
    out, cur = [], []
    key = lambda s: (s.get("who", "narrator"), s.get("style"), s.get("gvoice"))
    for i, s in enumerate(segs):
        if "say" in s and cur and key(segs[cur[-1]]) == key(s) and sum(len(segs[k]["say"]) for k in cur) + len(s["say"]) <= limit:
            cur.append(i); continue
        if cur: out.append(cur)
        cur = [i] if "say" in s else []
        if "say" not in s: out.append([i])
    if cur: out.append(cur)
    return [(g, {**segs[g[0]], "say": " ".join(segs[k]["say"] for k in g)} if "say" in segs[g[0]] else segs[g[0]]) for g in out]


def main():
    segs = json.load(open(sys.argv[1], encoding="utf-8"))
    batch = "--batch" in sys.argv
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    tmp = tempfile.mkdtemp()
    parts, words, times, segments, huss_beats, t = [], [], [], [], [], 0.0
    for grp, s in (batched(segs) if batch else [([i], x) for i, x in enumerate(segs)]):
        i = grp[0]
        if "say" in s:
            wav = os.path.join(tmp, f"{i}.wav")
            ws = say_gemini(s, wav, tmp, i)
            if ws is None:  # Edge fallback for this line only
                print("  -> edge fallback")
                v, p = EDGE_FALLBACK.get(s.get("who"), ("en-US-AndrewNeural", "+0Hz"))
                mp3 = os.path.join(tmp, f"{i}.mp3")
                ws = asyncio.run(ev.tts(s["say"], s.get("voice", v), s.get("rate", "+4%"), mp3, s.get("pitch", p)))
                ev.to_wav(mp3, wav)
            pad = os.path.join(tmp, f"{i}_p.wav")  # 0.12 s breath after each line
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "apad=pad_dur=0.12", pad], check=True)
            d = ev.dur(pad)
            for w, a, b in ws:
                words.append(w); times.append([round(t + a, 3), round(t + b, 3)])
            # split the call back into the script's segments (each one starts just before its first word)
            k, starts = 0, []
            for gi in grp:
                starts.append(ws[k][1] if k < len(ws) else d); k += len(segs[gi]["say"].split())
            for n, gi in enumerate(grp):
                a = 0.0 if n == 0 else max(0.0, starts[n] - 0.08)
                b = d if n == len(grp) - 1 else max(a + 0.05, starts[n + 1] - 0.08)
                segments.append({"kind": "say", "text": segs[gi]["say"], "t0": round(t + a, 3), "t1": round(t + b, 3), **({"who": segs[gi]["who"]} if segs[gi].get("who") else {})})
            parts.append(pad); t += d
        elif "huss" in s:
            f, hits = ev.HUSS[s["huss"]]
            wav = os.path.join(tmp, f"{i}.wav")
            ev.to_wav(os.path.join(ev.ROOT, "video", "public", "sfx", f), wav)
            d = ev.dur(wav)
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
    # light voice chain: high-pass, compression, presence; loudness handled in mixaudio
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                    "-af", "highpass=f=85,acompressor=threshold=-20dB:ratio=4:attack=5:release=80:makeup=4,equalizer=f=3200:t=q:w=2:g=-2",
                    "-ar", str(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "160k", os.path.join(out, "vo.mp3")], check=True)
    total = ev.dur(os.path.join(out, "vo.mp3"))
    json.dump({"words": words, "times": times, "duration": round(total, 3), "segments": segments, "hussBeats": huss_beats},
              open(os.path.join(out, "timings.json"), "w", encoding="utf-8"), indent=1)
    print(f"vo {total:.1f}s, {len(words)} words, {len(huss_beats)} huss beats")


if __name__ == "__main__":
    main()
