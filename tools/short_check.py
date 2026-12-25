"""Last gate on the finished Short, before it can be posted: broken picture or sound stops it.  python tools/short_check.py <jid>
Black or frozen parts, wrong length, lost frames, holes in the sound, voice lines that cannot be understood over the music."""
import difflib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, "tools"))


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def say(n, year=False):  # 2050 -> "twenty fifty" (year) or "two thousand fifty"
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (" " + ONES[n % 10] if n % 10 else "")
    if year and 1100 <= n < 2100 and n % 100 > 9: return say(n // 100) + " " + say(n % 100)
    for k, w in ((10 ** 6, "million"), (1000, "thousand"), (100, "hundred")):
        if n >= k: return say(n // k) + " " + w + (" " + say(n % k) if n % k else "")


def words(s, year):  # the listener writes "1,000" and "2050" for spoken numbers: compare words with words
    s = re.sub(r"(?<=\d)\s*,\s*(?=\d{3})", "", s)
    return re.sub(r"\d+", lambda m: f" {say(int(m[0]), year)} " if len(m[0]) < 10 else m[0], s)


def check(video, frames, timings, calls=()):
    bad = []
    pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries", "stream=codec_type,width,height,nb_read_packets,duration", "-of", "json", video], capture_output=True, text=True, check=True).stdout)["streams"]
    v = next(s for s in pr if s["codec_type"] == "video"); a = next((s for s in pr if s["codec_type"] == "audio"), None)
    if (v["width"], v["height"]) != (1080, 1920): bad.append(f"size {v['width']}x{v['height']}")
    if abs(int(v["nb_read_packets"]) - frames) > 2: bad.append(f"{v['nb_read_packets']} frames instead of {frames}")
    if not a: return bad + ["no sound"]
    if abs(float(a["duration"]) - frames / 30) > 0.3: bad.append("sound and picture have different lengths")
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", video, "-vf", "scale=270:-2,blackdetect=d=0.25:pix_th=0.06,freezedetect=n=0.0002:d=2.5", "-af", "silencedetect=n=-50dB:d=2.5,volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    end = frames / 30
    bad += [f"black picture at {float(t):.1f} s" for t in re.findall(r"black_start:([\d.]+)", log) if float(t) < end - 0.6]
    bad += [f"frozen picture at {float(t):.1f} s" for t in re.findall(r"freeze_start: ([\d.]+)", log)]
    bad += [f"no sound at {float(t):.1f} s" for t in re.findall(r"silence_start: (-?[\d.]+)", log) if float(t) < end - 2.5]
    if float(re.search(r"mean_volume: (-?[\d.]+)", log).group(1)) < -26: bad.append("much too quiet")
    from gemini_voice import align, norm  # every line must be understandable in the final mix, music included
    import tempfile
    for s in [s for s in timings["segments"] if s["kind"] == "say"] + list(calls):
        w = os.path.join(tempfile.mkdtemp(), "l.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(max(0, s["t0"] - 0.15)), "-to", str(s["t1"] + 0.15), "-i", video, "-vn", "-af", "highpass=f=150", w], check=True)
        raw = " ".join(x[0] for x in align(w)); r, want, heard = max(((difflib.SequenceMatcher(None, a, b).ratio(), a, b) for y in (True, False) for a, b in [(" ".join(norm(words(s["text"], y))), " ".join(norm(words(raw, y))))]), key=lambda x: x[0])
        print(f"  {r:.2f} {s['text']!r} heard {heard!r}", flush=True)
        if r < (0.45 if want.count(" ") > 1 else 0.38 if " " in want else 0.15) and not s.get("soft"): bad.append(f"line not understandable: {s['text']}")
    return bad


if __name__ == "__main__":
    jid = sys.argv[1]; rd = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
    pr = rd("jobs", jid, "props.json"); calls = []
    if pr.get("calls"):  # announcer must be understood; short reactions ("Eww!") are only listed
        calls = [{"t0": t, "t1": t + b - a, "text": s["text"], "soft": k != "narrator"} for (t, a, b, k), s in zip(pr["calls"], rd("video", "public", "jobs", jid, "calls", "timings.json")["segments"])]
    bad = check(os.path.join(ROOT, "jobs", jid, "video.mp4"), rd("jobs", jid, "render.json")["frames"], pr["timings"], calls)
    print("problems:", bad or "none")
    if bad:
        from director import notify
        notify(f"Short {jid} was stopped before posting: {', '.join(bad)[:170]}"); raise SystemExit(1)
