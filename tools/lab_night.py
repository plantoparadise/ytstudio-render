"""Nightly trial of ONE new video format on Hussly (lab.yml, brief: LAB.md). Order: ORDER below, made ahead, one posted per day, stops when all are done.
  write [--test]                     writer session, then a strict reviewer session; commits and prints jid for the render job
  check <jid>                        script rules + TypeScript errors of this format
  stills <jid> [first] [last]        contact sheets of every shot in out/<jid>/ (no voices needed)
  motion <jid> <shot>                12 frames of one shot, to see its animation
A run that was cut (usage limit) keeps its files; the later run the same morning continues them.
"""
import datetime as dt, glob, json, os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from director import REPO, notify  # noqa: E402
import claude_wait  # noqa: E402
from toon_night import free_day, git_push  # noqa: E402

ORDER = ["companies", "evolution", "dinosaurs", "codes", "map", "monster", "training", "dragon", "ocean", "hundred", "god"]
POST_ON = {"lab20261225": "20261225", "lab20261229": "20261226", "lab20261227": "20261228", "lab20261228": "20261230", "lab20261230": "20261229"}  # lab20261226 (T. rex) was dropped by the owner on 2026-12-25: the Kraken replaced it
POST = 19  # UTC = 20:00 Tunis, 2 PM in New York; the only long video of its day (toon_night.py then skips the What-if)
SFX = "whoosh pop ding boom splash rumble siren buzz tick creak paper stamp riser poof snap timestop jet".split()
Q = lambda j: os.path.join(ROOT, "queue", j + ".json")
D = lambda j: os.path.join(ROOT, "lab", j)
INDEX = os.path.join(ROOT, "video", "src", "lab", "index.ts")
now = lambda: dt.datetime.now(dt.timezone.utc)


def register(*fmts):
    """index.ts = finished formats (+ the one of tonight while it is being made)."""
    have = [f for f in ORDER if f in fmts or any(json.load(open(q, encoding="utf-8")).get("lab") == f for q in glob.glob(Q("*lab2*")))]
    have = [f for f in have if os.path.exists(os.path.join(ROOT, "video", "src", "lab", f, "Film.tsx"))]
    open(INDEX, "w", encoding="utf-8", newline="\n").write(
        "// Written by tools/lab_night.py: only finished formats are listed, so a half-made one can never break the other videos.\nimport type { LabFormat } from './Lab';\n"
        + "".join(f"import * as {f} from './{f}/Film';\n" for f in have)
        + "export const FORMATS: Record<string, LabFormat> = {\n" + "".join(f"  {f}: {{ Shot: {f}.Shot, Thumb: {f}.Thumb }},\n" for f in have) + "};\n")


def fmt_of(jid):
    return open(os.path.join(D(jid), "format.txt")).read().strip()


def load(jid):
    return json.load(open(os.path.join(D(jid), "script.json"), encoding="utf-8"))


def problems(jid):
    bad, p = [], load(jid); beats = p.get("beats") or []; n = sum(len(b.get("say", "").split()) for b in beats)
    for k in ("title", "description", "thumb", "tags", "hashtags", "voice", "speed", "song"):
        if not p.get(k): bad.append(f"missing {k}")
    if len(p.get("title", "")) > 70: bad.append("title longer than 70 characters")
    if not 1300 <= n <= 1950: bad.append(f"{n} words: must be 1,300-1,950 (8-11 minutes)")
    songs = {os.path.basename(f)[:-4] for f in glob.glob(os.path.join(ROOT, "video", "public", "songs", "*.mp3"))}
    for i, b in enumerate(beats):
        w = len(b.get("say", "").split())
        if not w: bad.append(f"shot {i}: no words")
        if w > 26: bad.append(f"shot {i}: {w} words, split it")
        if b.get("by") and b["by"] not in p.get("cast", {}): bad.append(f"shot {i}: no voice for {b['by']} in cast")
        if b.get("song") and b["song"] not in songs: bad.append(f"shot {i}: unknown song {b['song']}")
        bad += [f"shot {i}: unknown sound {s.get('n')}" for s in b.get("sfx", []) if s.get("n") not in SFX]
        if re.search(r"[\[\]*_#{}<>]", b.get("say", "")): bad.append(f"shot {i}: symbols in the spoken text")
    if p.get("song") not in songs: bad.append(f"unknown song {p.get('song')}")
    if not beats or not beats[-1].get("subscribe"): bad.append('the last shot needs "subscribe": true')
    if not os.path.exists(os.path.join(D(jid), "facts.md")): bad.append("facts.md missing")
    register(fmt_of(jid))
    r = subprocess.run("npx --no-install tsc --noEmit", shell=True, cwd=os.path.join(ROOT, "video"), capture_output=True, text=True)
    bad += [ln for ln in r.stdout.splitlines() if re.match(r"src/(lab|atlas|Root)", ln.replace("\\", "/"))]
    print(f"{len(beats)} shots, {n} words, about {n / 170:.1f} min")
    return bad


def props(jid):
    """Beats with guessed lengths and a fake mouth: good enough to look at."""
    import math
    p = load(jid); at = []; n = 0
    p["beats"][-1]["hold"] = 2.2
    for b in p["beats"]:
        b["dur"] = int(len(b["say"].split()) * 10.6 + 8 + 30 * float(b.pop("hold", 0))); b["vo"] = b["dur"]
        b["amp"] = [round(abs(math.sin(k * .7)) * .9, 2) for k in range(b["dur"])]
        for s in b.get("sfx", []):
            if isinstance(s.get("at"), float): s["at"] = int(s["at"] * b["dur"])
        at.append(n); n += b["dur"]
    out = os.path.join(ROOT, "out", jid); os.makedirs(out, exist_ok=True); register(fmt_of(jid))
    json.dump({"format": fmt_of(jid), "beats": p["beats"]}, open(os.path.join(out, "p.json"), "w", encoding="utf-8"))
    json.dump({**(p.get("thumb") or {}), "format": fmt_of(jid)}, open(os.path.join(out, "t.json"), "w", encoding="utf-8"))
    return p["beats"], at, out


def shoot(jid, out, frames, name, cols, width, thumb=False):
    s = os.path.join(out, "s_" + name); shutil.rmtree(s, ignore_errors=True)
    subprocess.run(["node", "stills.mjs", f"../out/{jid}/p.json", f"../out/{jid}/s_{name}", ",".join(map(str, frames)), "--comp=Lab", f"--scale={width / 1920:.3f}", "--jpg", "--nosheet", "--jobs=4",
                    *([f"--also=LabThumb,../out/{jid}/t.json,../out/{jid}/thumb.jpg"] if thumb else [])], cwd=os.path.join(ROOT, "video"), check=True, stdout=subprocess.DEVNULL)
    made = []
    for k in range(0, len(frames), cols * 6):
        m = min(cols * 6, len(frames) - k); f = os.path.join(out, f"{name}_{k // (cols * 6) + 1}.jpg"); made.append(os.path.basename(f))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-start_number", str(k), "-i", os.path.join(s, "s%03d.jpg"), "-frames:v", "1", "-vf", f"trim=end_frame={m},tile={cols}x{-(-m // cols)}:padding=4", f], check=True)
    return made


def stills(jid, a=0, z=None):
    beats, at, out = props(jid); z = len(beats) - 1 if z is None else min(z, len(beats) - 1)
    made = shoot(jid, out, [at[i] + int(beats[i]["dur"] * .65) for i in range(a, z + 1)], "sheet", 5, 384, thumb=True)
    print(f"out/{jid}/: {' '.join(made)} thumb.jpg (shots {a}-{z}, left to right, 5 per row, 30 per picture)")


def motion(jid, i):
    beats, at, out = props(jid); d = beats[i]["dur"]
    print(f"out/{jid}/: {' '.join(shoot(jid, out, [at[i] + int(d * (k + .3) / 12) for k in range(12)], f'motion{i}', 4, 384))}")


def session(prompt, minutes, turns):
    try:
        r = claude_wait.run([shutil.which("claude"), "-p", "--output-format", "text", "--max-turns", str(turns), "--allowedTools", "Read,Write,Edit,Bash,Glob,Grep,WebFetch"],
                           input=prompt, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=minutes * 60)
        print((r.stdout or "")[-2500:]); print((r.stderr or "")[-800:]); return r.stdout or ""
    except subprocess.TimeoutExpired:
        print("session timed out"); return ""


def give(jid):
    print("render:", jid or "(nothing to do)")
    if os.environ.get("GITHUB_OUTPUT"): open(os.environ["GITHUB_OUTPUT"], "a").write(f"jid={jid}\n")


def pick(at, test=False):
    """First posting day without a finished script (videos are made ahead: several per day), or an earlier one whose render failed."""
    while True:
        jid = ("test_lab" if test else "lab") + at.strftime("%Y%m%d")
        if not os.path.exists(Q(jid)): return jid
        made = dt.datetime.fromisoformat(json.load(open(Q(jid), encoding="utf-8")).get("madeAt", "2026-01-01T00:00+00:00"))
        if now() - made > dt.timedelta(minutes=100) and subprocess.run(["gh", "release", "view", jid, "-R", REPO], capture_output=True).returncode: return jid
        at += dt.timedelta(days=1)


def made_today():
    return any(json.load(open(q, encoding="utf-8")).get("madeAt", "")[:10] == now().strftime("%Y-%m-%d") for q in glob.glob(Q("lab2*")))


def chain():
    return print("one special video a day: the next one starts tomorrow")
    """After a finished script: start the next format at once, but never in the hours of the other Claude robots (Shorts 22:00, IGStudio 00:00 02:00 04:00, What-if 04:30 UTC)."""
    left = [f for f in ORDER if f not in {json.load(open(q, encoding="utf-8")).get("lab") for q in glob.glob(Q("lab2*"))}]
    if left and 6 <= now().hour < 19:
        subprocess.run(["gh", "workflow", "run", "lab.yml", "-R", REPO], check=True); print("next:", left[0])
    else: print("no next one now; left:", left)


def shorts_first(minutes=60):
    """The daily Shorts share our Claude limit: never start while they are being made (a Short was lost to this on 2026-12-24)."""
    for _ in range(minutes // 2):
        r = subprocess.run(["gh", "run", "list", "-R", REPO, "-w", "director.yml", "-L", "3", "--json", "status", "-q", ".[].status"], capture_output=True, text=True)
        if not re.search("in_progress|queued", r.stdout or ""): return
        print("the Shorts are being made: waiting", flush=True); time.sleep(120)


def write():
    if os.environ.get("GITHUB_EVENT_NAME") == "schedule" and made_today(): print("today's special video is written"); return give("")
    shorts_first()
    test = "--test" in sys.argv; at = now().replace(hour=POST, minute=0, second=0, microsecond=0)
    if at < now() + dt.timedelta(minutes=100): at += dt.timedelta(days=1)
    jid = pick(at, test); at = dt.datetime.strptime(jid[-8:], "%Y%m%d").replace(hour=POST, tzinfo=dt.timezone.utc); d = D(jid)  # named after the day it is posted
    if os.path.exists(Q(jid)): return give(jid)  # written, but its render failed
    if os.path.exists(os.path.join(d, "format.txt")): fmt = fmt_of(jid)
    else:
        used = {json.load(open(f, encoding="utf-8")).get("lab") for f in glob.glob(Q("lab2*"))}
        fmt = next((f for f in ORDER if f not in used), None)
        if not fmt:
            if now().hour < 8: notify("The special long videos have no idea left. Ask Claude to add new proven ones (LAB.md).")
            return give("")
        os.makedirs(d, exist_ok=True); open(os.path.join(d, "format.txt"), "w").write(fmt)
        # an earlier night that never got finished: take its work over
        for o in sorted(glob.glob(os.path.join(ROOT, "lab", "lab2*")), reverse=True):
            if o != d and os.path.exists(os.path.join(o, "format.txt")) and open(os.path.join(o, "format.txt")).read().strip() == fmt:
                shutil.copytree(o, d, dirs_exist_ok=True); break
    keep = [f"lab/{jid}", f"video/src/lab/{fmt}"]; written = os.path.join(d, "written")
    brief = open(os.path.join(ROOT, "LAB.md"), encoding="utf-8").read(); common, rest = brief.split("\n# WRITER\n"); writer, reviewer = rest.split("\n# REVIEWER\n")
    formats = {m.group(1): m.group(0) for m in re.finditer(r"^## FORMAT (\w+)\n.*?(?=^## |\Z)", common, re.M | re.S)}
    common = re.sub(r"^## FORMAT \w+\n.*?(?=^## |\Z)", "", common, flags=re.M | re.S) + "\n" + formats[fmt]
    fill = lambda s: s.replace("JID", jid).replace("FMT", fmt)

    def stop(text):
        git_push(f"lab: {jid} unfinished ({fmt})", *keep); notify(f"New format '{fmt}' not finished: {text[:150]}. Nothing was posted."); raise SystemExit(text)

    if not os.path.exists(written):
        out = session(fill(common + "\n# WRITER\n" + writer) + "\n\nGo.", 120, 170)
        if f"LAB_DONE {jid}" not in out:
            m = re.search(r"LAB_FAIL \S+ (.*)", out); stop(m.group(1) if m else "the writer stopped (Claude usage limit?)")
        bad = problems(jid)
        if bad: stop("; ".join(bad))
        open(written, "w").write("ok"); git_push(f"lab: {jid} written, waiting for review ({fmt})", *keep)
    out = session(fill(common + "\n# REVIEWER\n" + reviewer) + "\n\nGo.", 60, 90)
    if f"LAB_OK {jid}" not in out:
        m = re.search(r"LAB_FAIL \S+ (.*)", out); stop("review: " + (m.group(1) if m else "stopped before its answer"))
    bad = problems(jid)
    if bad: stop("; ".join(bad))
    p = load(jid); p["beats"][-1].update(hold=2.2, sfx=[dict(n="pop", at=48, v=.35), dict(n="ding", at=52, v=.3)])  # button press sounds
    plan = {**p, "kind": "lab", "lab": fmt, "channel": "toon", "format": "long", "madeAt": now().isoformat(timespec="minutes"), "postAt": (dt.datetime.strptime(POST_ON[jid], "%Y%m%d").strftime(f"%Y-%m-%dT{POST:02d}:00:00Z") if jid in POST_ON else free_day(now() + dt.timedelta(hours=4)).strftime("%Y-%m-%dT%H:%M:00Z")), "cfg": {"voice": p["voice"], "speed": p["speed"], "cast": p.get("cast", {})}}
    for k in ("voice", "speed", "cast"): plan.pop(k, None)
    json.dump(plan, open(Q(jid), "w", encoding="utf-8"), ensure_ascii=False); register(fmt)
    git_push(f"lab: {jid} {plan['title']}", *keep, f"queue/{jid}.json", "video/src/lab/index.ts"); give(jid)


if __name__ == "__main__":
    c = sys.argv[1]
    if c == "write": write()
    elif c == "next": chain()
    elif c == "check":
        b = problems(sys.argv[2]); print("\n".join(b) or "all rules pass"); raise SystemExit(bool(b))
    elif c == "stills": stills(sys.argv[2], *map(int, sys.argv[3:5]))
    elif c == "motion": motion(sys.argv[2], int(sys.argv[3]))
