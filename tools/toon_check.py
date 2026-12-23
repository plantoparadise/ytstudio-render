"""Stops a broken 2D video before it can be posted.  python tools/toon_check.py <jid>"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); jid = sys.argv[1]; d = os.path.join(ROOT, "jobs", jid); v = os.path.join(d, "video.mp4")
want = json.load(open(os.path.join(d, "meta.json"), encoding="utf-8"))["duration"]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True, check=True).stdout)
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", v, "-vf", "scale=320:-1,blackdetect=d=0.2,freezedetect=n=0.0003:d=6", "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
bad = re.findall(r"black_start:\S+|freeze_start: \S+", log); vol = float(re.search(r"mean_volume: (-?[\d.]+)", log).group(1))
if abs(dur - want) > 3: bad.append(f"length {dur:.0f}s instead of {want:.0f}s")
if vol < -30: bad.append(f"almost silent ({vol} dB)")
if os.path.exists(os.path.join(d, "thumb.jpg")) and os.path.getsize(os.path.join(d, "thumb.jpg")) > 2_000_000: bad.append("thumbnail over 2 MB")
print(f"{dur:.0f}s, {vol} dB, problems: {bad}")
if bad:
    from director import notify
    notify(f"2D video {jid} was stopped before posting: {', '.join(bad)[:160]}"); raise SystemExit(1)
