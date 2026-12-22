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
    "farmer": ("Zubenelgenubi", "a humble, easy-going young farmer, warm and a bit slow, completely unbothered, deadpan"),
    "announcer": ("Achird", "a normal friendly young man casually and quickly saying it in his everyday speaking voice, relaxed low-to-medium pitch, even and clear, no shouting, no drama, no game show voice, falling tone at the end"),
    "say": ("Achird", "a funny likeable cartoon guy, always the same natural medium-pitched young male voice, playful intonation that goes up and then down inside each short line, quick and clear, about one second per line, like showing something to a friend, never shouting, never squeaky, never dragging the words. Moods follow the story: the first line cheerful, the middle ones curious or smug, the last one tired and dry"),  # the farmer shows a thing and says the step himself
    "react": ("Achird", "a funny likeable cartoon guy, always the same natural medium-pitched young male voice, playful intonation that goes up and then down inside each short line, quick and clear, about one second per line, like showing something to a friend, never shouting, never squeaky, never dragging the words. Real emotion in every line: delighted, disgusted, burned, in heaven, panic, heartbroken, amazed, offended, whatever the words say"),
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


NUM = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "100": "hundred"}


def norm(s):
    return [NUM.get(w, w) for w in re.sub(r"[^a-z0-9 ]", "", re.sub(r"[\s\-]+", " ", s.lower())).split()]


HOP = 0.005
CUT_DB = -20  # a line whose last 30 ms are louder than this (against its own peak) was chopped mid-word


def levels(wav):
    """Loudness curve in dB against the loudest moment, one value per 5 ms."""
    a, sr = sf.read(wav, dtype="float32")
    if a.ndim > 1:
        a = a.mean(1)
    n = int(sr * HOP); k = len(a) // n
    e = np.sqrt((a[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(e / e.max())


def silence(lv, lo, hi, need=0.1):
    """Longest real silence between lo and hi seconds -> (start, end) or None."""
    best, run = None, None
    i0, i1 = max(0, int(lo / HOP)), min(len(lv), int(hi / HOP))
    for i in range(i0, i1 + 1):
        if i < i1 and lv[i] < -35:
            run = i if run is None else run
        elif run is not None:
            if best is None or i - run > best[1] - best[0]:
                best = (run, i)
            run = None
    return (best[0] * HOP, best[1] * HOP) if best and (best[1] - best[0]) * HOP >= need else None


def tidy(raw, wav):
    """Mono take without the empty start/end, but with the full natural ending of the last word.
    Returns False when the recording itself stops in the middle of a word."""
    ev.to_wav(raw, wav)
    lv = levels(wav); loud = np.where(lv > -40)[0]
    whole = tail_db(lv) < CUT_DB
    a, b = max(0.0, loud[0] * HOP - 0.05), loud[-1] * HOP + 0.15
    slice_wav(wav, a, b, wav + ".t.wav"); os.replace(wav + ".t.wav", wav)
    return whole


def tail_db(lv):
    return float(lv[-6:].max())


def line_ok(text, wav):
    """The cut line on its own: does it end in silence, and is every word still there?"""
    db = tail_db(levels(wav))
    heard, want = norm(" ".join(h[0] for h in align(wav))), norm(text)
    r = difflib.SequenceMatcher(None, " ".join(want), " ".join(heard)).ratio()
    ok = db < CUT_DB and r >= 0.8
    print(f"  line {text!r}: end {db:.0f} dB, match {r:.2f} {'ok' if ok else 'BAD -> new take'}")
    return ok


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
        n = s["say"].count("\n") + 1
        if model in READS_PROMPT:
            prompt = f"Say as {style}: {s['say']}"
        elif n > 1:
            prompt = (f"Perform the following {n} lines one after another as {style}. Leave a clear one-second pause between lines. "
                      f"Say EVERY line exactly as written, including the very short ones, and nothing else:\n\n" + s["say"].replace("\n", "\n\n"))
        else:
            prompt = f"Read the following line as {style}. Say ONLY the line, nothing else:\n{s['say']}"
        for attempt in range(1 if "\n" in s["say"] else 2):  # quota is tiny: few retries
            try:
                raw = os.path.join(tmp, f"{i}_g.wav")
                gemini_tts(model, voice, prompt, raw)
                whole = tidy(raw, wav)
                heard = align(wav)
                if model in READS_PROMPT:  # drop the spoken direction: cut just before the script's first words
                    hn = [" ".join(norm(h[0])) for h in heard]
                    sc = [(difflib.SequenceMatcher(None, " ".join(hn[j:j + 3]), " ".join(want[:3])).ratio(), j) for j in range(len(hn))]
                    best, k = max(sc) if sc else (0, None)
                    if k is None or best < 0.6:
                        raise ValueError("script start not found in take")
                    if k > 0:
                        gap = silence(levels(wav), heard[k - 1][1] + 0.05, heard[k][2])
                        cut = gap[1] - 0.05 if gap else max(0.0, heard[k][1] - 0.06)
                        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{cut:.3f}", "-i", wav, wav + ".c.wav"], check=True)
                        os.replace(wav + ".c.wav", wav)
                        heard = align(wav)
                ratio = difflib.SequenceMatcher(None, want, norm(" ".join(h[0] for h in heard))).ratio()
                print(f"  [{who}/{voice}/{model}] heard: {' '.join(h[0] for h in heard)!r} match={ratio:.2f}")
                if not whole and n == 1:  # in a group only the last line is redone
                    print("  take stops mid-word, retry"); continue
                if ratio >= (0.85 if len(want) > 4 else 0.6):  # Whisper mishears very short lines
                    return map_words(s["say"], heard)
            except Exception as e:
                msg = getattr(e, "read", lambda: b"")()[:200]
                print(f"  gemini {model} try {attempt + 1}: {type(e).__name__} {msg}")
                if b"RESOURCE_EXHAUSTED" in msg or getattr(e, "code", 0) == 429:
                    DEAD.add(model); break
                time.sleep(4 * (attempt + 1))
    return None


def cast_groups(segs, limit=650):
    """All lines of the same character (who/style/voice) in as few TTS calls as possible (free tier = ~10 calls/day/model)."""
    groups = {}
    for i, s in enumerate(segs):
        if "say" in s:
            groups.setdefault((s.get("who", "narrator"), s.get("style"), s.get("gvoice")), []).append(i)
    out = []
    for idx in groups.values():
        cur = []
        for i in idx:
            if cur and sum(len(segs[k]["say"]) for k in cur) + len(segs[i]["say"]) > limit:
                out.append(cur); cur = []
            cur.append(i)
        out.append(cur)
    return out


def slice_wav(src, a, b, dst):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", src, dst], check=True)


def edge_line(s, wav, tmp, i):
    v, p = EDGE_FALLBACK.get(s.get("who"), ("en-US-AndrewNeural", "+0Hz"))
    mp3 = os.path.join(tmp, f"{i}_e.mp3")
    ws = asyncio.run(ev.tts(s["say"], s.get("voice", v), s.get("rate", "+4%"), mp3, s.get("pitch", p)))
    ev.to_wav(mp3, wav)
    return ws


KOKORO = {"narrator": "am_onyx", "storyteller": "am_onyx", "hero": "am_puck", "guard": "am_fenrir", "scared": "am_fenrir",
          "captain": "bm_george", "king": "bm_george", "kid": "af_sky", "woman": "af_bella"}


def kokoro_line(s, wav):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import voice as kv
    kv.say(s["say"], KOKORO.get(s.get("who"), "am_michael"), 1.0, wav, lead=0.05, tail=0.1, trim=True)
    return map_words(s["say"], align(wav))


def synth_all(segs, tmp, by_cast):
    """-> {segment index: (wav, [(word, t0, t1)])} for every say line."""
    res = {}

    def alone(k, gemini=True):  # one line at a time: Gemini, then Edge, then Kokoro (local, never fails)
        w = os.path.join(tmp, f"{k}.wav")
        lw = say_gemini(segs[k], w, tmp, k) if gemini else None
        if lw is None:
            try:
                lw = edge_line(segs[k], w, tmp, k); print("  -> edge", k)
            except Exception as e:
                print("  edge failed:", type(e).__name__); lw = kokoro_line(segs[k], w); print("  -> kokoro", k)
        res[k] = (w, lw)

    groups = cast_groups(segs) if by_cast else [[i] for i, s in enumerate(segs) if "say" in s]
    for g in groups:
        first = segs[g[0]]
        merged = {**first, "say": "\n".join(segs[k]["say"] for k in g)}
        gw = os.path.join(tmp, f"g{g[0]}.wav")
        ws = say_gemini(merged, gw, tmp, f"g{g[0]}")
        if ws is None:
            for k in g:
                alone(k, len(g) > 1)
            continue
        if len(g) == 1:
            res[g[0]] = (gw, ws); continue
        d, n, lv = ev.dur(gw), 0, levels(gw)
        spans = []
        for k in g:
            m = len(segs[k]["say"].split()); spans.append((k, ws[n:n + m])); n += m
        # Whisper's word times are only a guess (up to 0.3 s off): cut in the real silence between two lines, never at a word time
        gaps = [silence(lv, spans[j][1][-1][1] + 0.05, spans[j + 1][1][0][2]) for j in range(len(spans) - 1)]
        for j, (k, w) in enumerate(spans):
            before, after = (gaps[j - 1] if j else (0, 0)), (gaps[j] if j < len(gaps) else (d, d))
            if before is None or after is None:
                print(f"  no silence around line {k}, new take"); alone(k); continue
            a, b = max(before[0], before[1] - 0.05), min(after[1], after[0] + 0.15)
            out = os.path.join(tmp, f"{k}.wav"); slice_wav(gw, a, b, out)
            if not line_ok(segs[k]["say"], out):
                alone(k); continue
            res[k] = (out, [(x, min(b - a, max(0.0, t0 - a)), min(b - a, max(0.0, t1 - a))) for x, t0, t1 in w])
    return res


def main():
    segs = json.load(open(sys.argv[1], encoding="utf-8"))
    by_cast = "--batch" in sys.argv or "--cast" in sys.argv
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    tmp = tempfile.mkdtemp()
    lines = synth_all(segs, tmp, by_cast)
    parts, words, times, segments, huss_beats, t = [], [], [], [], [], 0.0
    for i, s in enumerate(segs):
        if "say" in s:
            wav, ws = lines[i]
            pad = os.path.join(tmp, f"{i}_p.wav")  # 0.12 s breath after each line
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "apad=pad_dur=0.12", "-ar", str(SR), "-ac", "1", pad], check=True)
            d = ev.dur(pad)
            for w, a, b in ws:
                words.append(w); times.append([round(t + a, 3), round(t + b, 3)])
            segments.append({"kind": "say", "text": s["say"], "t0": round(t, 3), "t1": round(t + d, 3), **({"who": s["who"]} if s.get("who") else {})})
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
