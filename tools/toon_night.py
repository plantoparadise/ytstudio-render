"""Nightly 2D "What if you..." long video (toon.yml). No PC needed.
  write [--test] [--script=toon/x.txt]   Claude writes toon/<jid>.txt (brief: TOON.md), it is checked, committed; prints jid for the render job
  stills <jid>                           tiny contact sheets of every shot + thumbnail in out/<jid>/ (no voices needed)
A run that was cut (usage limit) keeps its half-written script; the later run the same morning continues it.
"""
import datetime as dt, glob, json, os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from director import REPO, notify, sh  # noqa: E402
from toon import old_thumbs, short_id  # noqa: E402

POST = (19, 0)  # UTC = 20:00 Tunis, 2 PM in New York. One long video a day (owner 2026-12-25)
POST_SHORT = 1  # UTC the next night = 02:00 Tunis, evening in the US, far from the two 3D Shorts (13:00 and 19:00 UTC)
Q = lambda j: os.path.join(ROOT, "queue", j + ".json")
NEXT = os.path.join(ROOT, "toon", "next.md")  # proven ideas, first line first


def stills(jid):
    plan = json.load(open(Q(jid), encoding="utf-8")); out = os.path.join(ROOT, "out", jid); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    for b in plan["beats"]:
        b["dur"] = 90; b.pop("sfx", None)
        if b.get("still"): b["still"] = 90
    json.dump({"beats": plan["beats"]}, open(os.path.join(out, "p.json"), "w", encoding="utf-8")); n = len(plan["beats"])
    v = os.path.join(ROOT, "video")
    json.dump(plan.get("thumb") or {}, open(os.path.join(out, "t.json"), "w", encoding="utf-8"))
    subprocess.run(["node", "stills.mjs", f"../out/{jid}/p.json", f"../out/{jid}/s", ",".join(str(i * 90 + 62) for i in range(n)), "--comp=Toon", "--scale=0.12", "--jpg", "--nosheet", "--jobs=4",
                    f"--also=ToonThumb,../out/{jid}/t.json,../out/{jid}/thumb.jpg"], cwd=v, check=True, stdout=subprocess.DEVNULL)
    per = 132
    for k in range(0, n, per):
        m = min(per, n - k)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-start_number", str(k), "-i", os.path.join(out, "s", "s%03d.jpg"), "-frames:v", "1", "-vf", f"trim=end_frame={m},scale=170:-1,tile=11x{-(-m // 11)}:padding=3", os.path.join(out, "abcdef"[k // per] + ".jpg")], check=True)
    print(f"look at out/{jid}/: " + " ".join(sorted(os.path.basename(f) for f in glob.glob(os.path.join(out, "*.jpg")))) + " (shots left to right, 11 per row, 132 per picture)")


def git_push(msg, *files):
    sh("git", "config", "user.name", "hussly-director"); sh("git", "config", "user.email", "hussly-director@users.noreply.github.com")
    files = [f for f in files if os.path.exists(os.path.join(ROOT, f))]
    if not files: return
    sh("git", "add", *files)
    if subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=ROOT).returncode == 0: return
    sh("git", "commit", "-qm", msg)
    for i in range(8):
        if subprocess.run(["git", "pull", "-q", "--rebase", "--autostash"], cwd=ROOT).returncode == 0 and subprocess.run(["git", "push", "-q"], cwd=ROOT).returncode == 0: return
        time.sleep(5 + i * 5)
    raise SystemExit("push failed")


def give(jid):
    print("render:", jid or "(nothing to do)"); sid = short_id(jid) if jid and os.path.exists(Q(short_id(jid))) else ""
    if os.environ.get("GITHUB_OUTPUT"): open(os.environ["GITHUB_OUTPUT"], "a").write(f"jid={jid}\nsid={sid}\n")


def write():
    test = "--test" in sys.argv; given = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--script=")), "")
    now = dt.datetime.now(dt.timezone.utc); jid = ("test_tn" if test else "tn") + now.strftime("%Y%m%d"); src = f"toon/{jid}.txt"
    if os.path.exists(Q(jid)) and not test:  # script finished earlier today
        done = subprocess.run(["gh", "release", "view", jid, "-R", REPO], capture_output=True).returncode == 0
        return give("" if done else jid)
    day = now.replace(hour=POST[0], minute=POST[1], second=0, microsecond=0)
    if day < now + dt.timedelta(minutes=70): day += dt.timedelta(days=1)
    taken = [f for f in glob.glob(Q("lab2*")) if json.load(open(f, encoding="utf-8")).get("postAt", "")[:10] == day.strftime("%Y-%m-%d")]
    if taken and not test:  # one long video a day: today belongs to a new format
        print("today's long video is", os.path.basename(taken[0])); return give("")
    if given:
        shutil.copy(os.path.join(ROOT, given), os.path.join(ROOT, src))
    else:
        old = [json.load(open(f, encoding="utf-8")).get("title", "") for f in sorted(glob.glob(os.path.join(ROOT, "queue", "tn*.json")))[-60:]]
        brief = open(os.path.join(ROOT, "TOON.md"), encoding="utf-8").read().replace("JID", jid)
        ideas = [l for l in open(NEXT, encoding="utf-8").read().splitlines() if l.startswith("- ")] if os.path.exists(NEXT) else []
        idea = ideas[0] if ideas else ""
        if idea: brief += f"\n\n---\nTONIGHT'S IDEA IS CHOSEN (owner: only proven ideas). Views of the original | its title | our version:\n{idea[2:]}\nSkip the brainstorm of the premise in step 0 and the list of ideas to avoid; still choose shape, people, twist and ending yourself, and test 5 titles that keep the shape of the original title.\n"
        r = subprocess.run([shutil.which("claude"), "-p", "--output-format", "text", "--max-turns", "45", "--allowedTools", "Read,Write,Edit,Bash,Glob,Grep"],
                           input=f"{brief}\n\n---\nJID = {jid}\nRecent videos (never repeat their idea):\n" + "\n".join("- " + t for t in ["What If You Could Pause Time Whenever You Wanted?", "What If You Controlled the Weather With Your Feelings?"] + old)
                           + "\n\nLast thumbnails, newest first (take another layout, place, colour, pose and face):\n" + "\n".join("- " + json.dumps({k: t.get(k) for k in ("layout", "a", "b", "place", "color") if t.get(k)} | {"cast": [c.get("name", c["who"]) + ":" + str(c.get("mood", "")) for c in t.get("cast", [])][:4]}, ensure_ascii=False) for t in old_thumbs(jid)) + "\n\nGo.",
                           cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=110 * 60)
        print((r.stdout or "")[-2500:]); print((r.stderr or "")[-1000:])
        if f"TOON_DONE {jid}" not in (r.stdout or ""):
            git_push(f"toon: {jid} unfinished script", src, "video/src/toon/Places.tsx")
            why = re.search(r"TOON_FAIL \S+ (.*)", r.stdout or "")
            notify(f"2D long video not finished: {why.group(1)[:140] if why else 'the writer stopped (Claude usage limit?)'}. The 08:00 UTC run tries once more.")
            raise SystemExit("writer did not finish")
    sh(sys.executable, "tools/toon.py", src, jid)
    plan = json.load(open(Q(jid), encoding="utf-8")); words = sum(len(b["say"].split()) for b in plan["beats"])
    if not given and words < 1250:
        os.remove(Q(jid)); git_push(f"toon: {jid} short script", src); notify(f"2D long video: the script was too short ({words} words). Nothing was posted."); raise SystemExit("too short")
    if not (plan.get("thumb") or {}).get("cast") or not plan.get("description"): raise SystemExit("thumbnail or description missing")
    at = now.replace(hour=POST[0], minute=POST[1], second=0, microsecond=0)
    if at < now + dt.timedelta(minutes=70): at += dt.timedelta(days=1)
    plan["postAt"] = at.strftime("%Y-%m-%dT%H:%M:00Z"); json.dump(plan, open(Q(jid), "w", encoding="utf-8"), ensure_ascii=False)
    if os.path.exists(Q(short_id(jid))):  # after the long video, so it can be linked to it
        sp = json.load(open(Q(short_id(jid)), encoding="utf-8")); sp["postAt"] = (at + dt.timedelta(days=1)).strftime(f"%Y-%m-%dT{POST_SHORT:02d}:00:00Z")
        json.dump(sp, open(Q(short_id(jid)), "w", encoding="utf-8"), ensure_ascii=False)
    if not given and not test and idea:  # used: out of the list
        left = open(NEXT, encoding="utf-8").read().splitlines()
        open(NEXT, "w", encoding="utf-8", newline="\n").write("\n".join(l for l in left if l != idea) + "\n")
    git_push(f"toon: {jid} {plan['title']}", src, "toon/next.md", f"queue/{jid}.json", f"queue/{short_id(jid)}.json", "video/src/toon/Places.tsx", "toon/episodes.md"); give(jid)


if __name__ == "__main__":
    stills(sys.argv[2]) if sys.argv[1] == "stills" else write()
