"""Nightly Hussly director: Claude Code (on GitHub, no PC needed) writes + builds + reviews one hand-made Short,
then this wrapper verifies it, commits it and starts the render (hussly.yml), which posts it.
Usage: python tools/director.py [--slot=a|b|c] [--test]   (--test = job id test_*, rendered but never posted)
Each slot has its own world family (so tonight's 3 Shorts never overlap) and its own post time tomorrow (UTC).
Needs: claude CLI + CLAUDE_CODE_OAUTH_TOKEN, GEMINI_API_KEY, GH_TOKEN (push + workflow dispatch).
"""
import base64, datetime as dt, glob, json, os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.environ.get("GITHUB_REPOSITORY", "plantoparadise/ytstudio-render")


def sh(*a, **k):
    print("+", " ".join(a), flush=True)
    return subprocess.run(a, cwd=ROOT, check=True, **k)


def notify(text):
    """Banner in the phone app (docs/app/notice.json)."""
    try:
        path = f"repos/{REPO}/contents/docs/app/notice.json"
        n = {"id": "dir" + dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d%H%M"), "text": text,
             "date": dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes")}
        body = {"message": "notice", "content": base64.b64encode(json.dumps(n).encode()).decode()}
        r = subprocess.run(["gh", "api", path], capture_output=True, text=True)
        if r.returncode == 0:
            body["sha"] = json.loads(r.stdout)["sha"]
        subprocess.run(["gh", "api", "-X", "PUT", path, "--input", "-"], input=json.dumps(body), text=True, check=True, capture_output=True)
    except Exception as e:
        print("notify failed:", e)


def recent():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "queue", "*.json")), key=os.path.getmtime)[-40:]:
        try:
            p = json.load(open(f, encoding="utf-8"))
            if p.get("kind") == "scene3d":
                out.append(f"- {p.get('title')}: {(p.get('segments') or [{}])[0].get('say', '')}")
        except Exception:
            pass
    return "\n".join(out[-25:]) or "(none yet)"


SLOTS = {  # world family, post time (UTC, next day): 13:00 = 14:00 Tunis = US 8 AM ET, 19:00 = 20:00 Tunis = US 2 PM ET
    "a": ("Someone everyone fears or envies (a king, a general, a champion, a celebrity, a judge, a wizard, a principal) uses his rule against ordinary people, until it hits the farmer.", "13:00"),
    "b": ("A town with a strange power system or rule (everyone has a power level, a ranking, a magic stat, a strength test, a shop that sells powers) where the hero or the farmer looks weakest. No titans as the villain in this one.", "19:00"),
    "c": ("A place with a twist (school, arena, bakery, train station, market, fair) where a loud show-off rules, until the hero shows up.", "20:00"),
}


IDEAS = os.path.join(ROOT, "OWNER_IDEAS.md")  # one idea per "- " line; slot a takes the first one each night and removes it


def owner_idea(slot):
    lines = open(IDEAS, encoding="utf-8").read().splitlines() if slot == "a" and os.path.exists(IDEAS) else []
    return next((l for l in lines if l.startswith("- ")), None)


def main():
    test = "--test" in sys.argv
    slot = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--slot=")), "a")
    theme, hhmm = SLOTS[slot]
    idea = owner_idea(slot)
    if idea:
        theme = f"THE OWNER'S OWN IDEA, build exactly this premise and make it great: {idea[2:]}"
    now = dt.datetime.now(dt.timezone.utc)
    day = now.strftime("%Y%m%d")
    slot_t = now.replace(hour=int(hhmm[:2]), minute=int(hhmm[3:]), second=0, microsecond=0)
    if slot_t < now + dt.timedelta(hours=2):  # not enough time to render: same slot tomorrow
        slot_t += dt.timedelta(days=1)
    post_at = slot_t.strftime("%Y-%m-%dT%H:%M:00Z")
    jid = ("test_dir_" if test else "hx") + day + slot
    n = 2
    while os.path.exists(os.path.join(ROOT, "queue", jid + ".json")):
        jid = re.sub(r"_\d+$", "", jid) + f"_{n}"; n += 1
    brief = open(os.path.join(ROOT, "DIRECTOR.md"), encoding="utf-8").read()
    prompt = (f"{brief}\n\n---\nJID = {jid}\nToday is {day}.\nTonight's world family for this Short: {theme}\nRecent stories (do NOT repeat these premises):\n{recent()}\n\n"
              f"Go. Make tonight's Short {jid} now, following every step above.")
    exe = shutil.which("claude")
    r = subprocess.run([exe, "-p", "--output-format", "text", "--max-turns", "160",
                        "--allowedTools", "Read,Write,Edit,Bash,Glob,Grep"],
                       input=prompt, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=100 * 60)
    tail = (r.stdout or "")[-3000:]
    print(tail); print((r.stderr or "")[-1500:])
    done = re.search(rf"DIRECTOR_DONE {re.escape(jid)}", r.stdout or "")
    q, lib = os.path.join(ROOT, "queue", jid + ".json"), os.path.join(ROOT, "video", "src", "scene3d", "library", jid + ".js")
    if not (done and os.path.exists(q) and os.path.exists(lib)):
        why = re.search(r"DIRECTOR_FAIL \S+ (.*)", r.stdout or "")
        notify(f"Tonight's Short was not made: {why.group(1)[:160] if why else 'director stopped (exit %d)' % r.returncode}. Nothing was posted.")
        raise SystemExit("director did not finish")
    # wrapper checks: the plan prepares cleanly and the scene renders the first and middle frames
    os.makedirs(os.path.join(ROOT, "jobs", jid), exist_ok=True)
    shutil.copy(q, os.path.join(ROOT, "jobs", jid, "plan.json"))
    pub = os.path.join(ROOT, "video", "public", "jobs", jid)
    for i in range(3):  # no line may stop mid-word: new voice take, else nothing is posted
        if subprocess.run([sys.executable, "tools/voice_check.py", pub], cwd=ROOT).returncode == 0:
            break
        if i == 2:
            notify(f"Short {jid} was stopped before posting: a voice line is cut. Nothing was posted.")
            raise SystemExit("voice is cut")
        os.remove(os.path.join(pub, "timings.json"))
        json.dump(json.load(open(q, encoding="utf-8"))["segments"], open(os.path.join(ROOT, "jobs", jid, "segments.json"), "w", encoding="utf-8"))
        sh(sys.executable, "tools/gemini_voice.py", f"jobs/{jid}/segments.json", pub, "--cast")
    sh(sys.executable, "tools/build.py", "hussly", f"jobs/{jid}", "--prepare")
    frames = json.load(open(os.path.join(ROOT, "jobs", jid, "render.json")))["frames"]
    subprocess.run(["node", "stills.mjs", f"../jobs/{jid}/props.json", f"../out/{jid}_final", f"0,{frames // 2},{frames - 5}", "--comp=Scene3D"],
                   cwd=os.path.join(ROOT, "video"), check=True)
    plan = json.load(open(q, encoding="utf-8"))
    plan["postAt"] = post_at  # parked as "ready" in the phone app until then
    json.dump(plan, open(q, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    sh("git", "config", "user.name", "hussly-director"); sh("git", "config", "user.email", "hussly-director@users.noreply.github.com")
    if idea and not test:
        left = open(IDEAS, encoding="utf-8").read().replace(idea + "\n", "", 1)
        open(IDEAS, "w", encoding="utf-8", newline="\n").write(left); sh("git", "add", IDEAS)
    sh("git", "add", q, lib)
    sh("git", "add", "-f", f"video/public/jobs/{jid}/vo.mp3", f"video/public/jobs/{jid}/timings.json")
    sh("git", "commit", "-qm", f"director: {jid} {plan.get('title', '')}")
    for i in range(8):
        if subprocess.run(["git", "pull", "-q", "--rebase", "--autostash"], cwd=ROOT).returncode == 0 and subprocess.run(["git", "push", "-q"], cwd=ROOT).returncode == 0:
            break
        time.sleep(5 + i * 5)
    else:
        notify(f"Short {jid} was made but could not be saved (git push failed). Nothing was posted.")
        raise SystemExit("push failed")
    sh("gh", "workflow", "run", "hussly.yml", "-R", REPO, "-f", f"job={jid}")
    print("queued render:", jid)


if __name__ == "__main__":
    main()
