"""Nightly Hussly long episode ("What if YOU..."), made by Claude on GitHub in phases (see LONG.md):
  python tools/long_director.py write [--test]     script + world module + chapter skeletons  -> prints eid
  python tools/long_director.py chapter EID N      build + voice + review chapter N, commit, start its render (part mode)
  python tools/long_director.py assemble EID       wait for every chapter video, join, thumbnail, meta, release, schedule
Needs: claude CLI + CLAUDE_CODE_OAUTH_TOKEN, GEMINI_API_KEY, GH_TOKEN; BRAIN_TOKEN for assemble.
"""
import datetime as dt, glob, json, os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.environ.get("GITHUB_REPOSITORY", "plantoparadise/ytstudio-render")
CH = 6
POST_UTC = "20:00"  # long episode: US afternoon
sys.path.insert(0, os.path.join(ROOT, "tools"))
from director import notify  # noqa: E402


def sh(*a, cwd=ROOT, check=True, **k):
    print("+", " ".join(map(str, a)), flush=True)
    return subprocess.run(list(map(str, a)), cwd=cwd, check=check, **k)


def out(k, v):
    if os.environ.get("GITHUB_OUTPUT"):
        open(os.environ["GITHUB_OUTPUT"], "a").write(f"{k}={v}\n")


def claude(prompt, minutes=110):
    r = subprocess.run([shutil.which("claude"), "-p", "--output-format", "text", "--max-turns", "200",
                        "--allowedTools", "Read,Write,Edit,Bash,Glob,Grep"],
                       input=prompt, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=minutes * 60)
    print((r.stdout or "")[-3000:]); print((r.stderr or "")[-1000:])
    return r.stdout or ""


def push(paths, msg, force=()):
    sh("git", "config", "user.name", "hussly-director"); sh("git", "config", "user.email", "hussly-director@users.noreply.github.com")
    sh("git", "add", *paths)
    if force:
        sh("git", "add", "-f", *force)
    sh("git", "commit", "-qm", msg)
    for i in range(8):
        if sh("git", "pull", "-q", "--rebase", "--autostash", check=False).returncode == 0 and sh("git", "push", "-q", check=False).returncode == 0:
            return
        time.sleep(5 + i * 5)
    raise SystemExit("push failed")


def recent():
    rows = []
    for f in sorted(glob.glob(os.path.join(ROOT, "queue", "*.json")), key=os.path.getmtime)[-60:]:
        try:
            p = json.load(open(f, encoding="utf-8"))
            if p.get("kind") == "episode":
                rows.append(f"- {p['title']}: {p.get('premise', '')}")
        except Exception:
            pass
    return "\n".join(rows[-20:]) or "(none yet)"


def write(test):
    now = dt.datetime.now(dt.timezone.utc)
    eid = ("test_lx" if test else "lx") + now.strftime("%Y%m%d")
    q = os.path.join(ROOT, "queue", eid + ".json")
    if os.path.exists(q):  # resume run: episode already written -> only the chapters that are not built yet
        ep = json.load(open(q, encoding="utf-8"))
        todo = [n for n in range(1, len(ep["chapters"]) + 1)
                if not os.path.exists(os.path.join(ROOT, "video", "src", "scene3d", "library", eid, f"c{n}.js"))]
        print(f"resume {eid}: chapters to build {todo}")
        out("eid", eid); out("chapters", json.dumps(todo or [0])); return
    brief = open(os.path.join(ROOT, "LONG.md"), encoding="utf-8").read()
    txt = claude(f"{brief}\n\n---\nPHASE = WRITE\nEID = {eid}\nToday is {now:%Y-%m-%d}.\nRecent episodes (do NOT repeat):\n{recent()}\n\nGo: write episode {eid} now.", 60)
    world = os.path.join(ROOT, "video", "src", "scene3d", "library", eid, "world.js")
    if f"WRITE_DONE {eid}" not in txt or not os.path.exists(q) or not os.path.exists(world):
        notify("Tonight's long episode was not written (writer stopped). Shorts are not affected.")
        raise SystemExit("write failed")
    ep = json.load(open(q, encoding="utf-8"))
    chs = ep["chapters"]
    words = sum(len(s.get("say", "").split()) for c in chs for s in c["segments"])
    print(f"{eid}: {ep['title']} | {len(chs)} chapters, {words} words")
    pt = now.replace(hour=int(POST_UTC[:2]), minute=int(POST_UTC[3:]), second=0, microsecond=0)
    if pt < now + dt.timedelta(hours=9):  # needs time to build (and maybe resume) + render
        pt += dt.timedelta(days=1)
    ep["postAt"] = pt.strftime("%Y-%m-%dT%H:%M:00Z")
    json.dump(ep, open(q, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    files = [q, world]
    for n, c in enumerate(chs, 1):
        cj = {"kind": "scene3d", "channel": "hussly", "format": "part", "episode": eid, "chapter": n, "scene": f"{eid}/c{n}",
              "comp": "Scene3DLong", "title": f"{ep['title']} ({n}/{len(chs)})", "segments": c["segments"], "voices": "gemini", "batchVoice": True,
              "music": "aura", "musicLow": 0.1, "musicHigh": 0.2, "seed": n * 7 + len(eid), "captionStyle": "serif", "ambience": 0.04, "tail": 0.4, "sfx": []}
        if n == len(chs):
            cj.update(endCard="SUBSCRIBE", endCardSub="NEW WHAT IF EVERY DAY")
        p = os.path.join(ROOT, "queue", f"{eid}_c{n}.json")
        json.dump(cj, open(p, "w", encoding="utf-8"), indent=1, ensure_ascii=False); files.append(p)
    push(files, f"long: {eid} {ep['title']}")
    out("eid", eid); out("chapters", json.dumps(list(range(1, len(chs) + 1))))


def chapter(eid, n):
    if n == 0:
        print("nothing to build"); return
    cid = f"{eid}_c{n}"
    brief = open(os.path.join(ROOT, "LONG.md"), encoding="utf-8").read()
    txt = claude(f"{brief}\n\n---\nPHASE = CHAPTER {n}\nEID = {eid}\nN = {n}\n\nGo: build chapter {n} of {eid} now.", 110)
    lib = os.path.join(ROOT, "video", "src", "scene3d", "library", eid, f"c{n}.js")
    if f"CHAPTER_DONE {eid} {n}" not in txt or not os.path.exists(lib):
        raise SystemExit(f"chapter {n} failed")
    os.makedirs(os.path.join(ROOT, "jobs", cid), exist_ok=True)
    shutil.copy(os.path.join(ROOT, "queue", cid + ".json"), os.path.join(ROOT, "jobs", cid, "plan.json"))
    sh(sys.executable, "tools/build.py", "hussly", f"jobs/{cid}", "--prepare")
    fr = json.load(open(os.path.join(ROOT, "jobs", cid, "render.json")))["frames"]
    sh("node", "stills.mjs", f"../jobs/{cid}/props.json", f"../out/{cid}_final", f"0,{fr // 2},{fr - 5}", "--comp=Scene3DLong", cwd=os.path.join(ROOT, "video"))
    push([lib, os.path.join(ROOT, "queue", cid + ".json")], f"long: {cid}",
         force=[f"video/public/jobs/{cid}/vo.mp3", f"video/public/jobs/{cid}/timings.json"])
    sh("gh", "workflow", "run", "hussly.yml", "-R", REPO, "-f", f"job={cid}", "-f", "part=yes")


def assemble(eid):
    if subprocess.run(["gh", "release", "view", eid, "-R", REPO], capture_output=True).returncode == 0:
        print("already assembled"); return
    ep = json.load(open(os.path.join(ROOT, "queue", eid + ".json"), encoding="utf-8"))
    n = len(ep["chapters"]); d = os.path.join(ROOT, "jobs", eid); os.makedirs(d, exist_ok=True)
    have = {}
    for _ in range(300):  # chapters render in parallel; wait up to ~5 h
        for c in range(1, n + 1):
            if c not in have and subprocess.run(["gh", "release", "view", f"{eid}_c{c}", "-R", REPO], capture_output=True).returncode == 0:
                f = os.path.join(d, f"c{c}.mp4")
                sh("gh", "release", "download", f"{eid}_c{c}", "-R", REPO, "-p", "video.mp4", "-O", f, "--clobber"); have[c] = f
        if len(have) == n:
            break
        time.sleep(60)
    if len(have) < n:
        missing = sorted(set(range(1, n + 1)) - set(have))
        notify(f"Long episode '{ep['title']}' is missing chapter(s) {missing}; not posted.")
        raise SystemExit("chapters missing")
    lst = os.path.join(d, "list.txt")
    open(lst, "w").write("".join(f"file '{have[c]}'\n" for c in range(1, n + 1)))
    video = os.path.join(d, "video.mp4")
    sh("ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", video)
    durs = [float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", have[c]],
                                 capture_output=True, text=True).stdout) for c in range(1, n + 1)]
    # chapters in the description (YouTube needs 0:00 first and >= 10 s each)
    t, rows = 0.0, []
    for c, ln in enumerate(durs):
        rows.append(f"{int(t) // 60}:{int(t) % 60:02d} {ep['chapters'][c]['title']}"); t += ln
    # thumbnail: the chosen line of the chosen chapter, with big text (Scene3DLong still + thumbText)
    th = ep.get("thumbnail") or {}
    tc = int(th.get("chapter", 3)); cid = f"{eid}_c{tc}"
    os.makedirs(os.path.join(ROOT, "jobs", cid), exist_ok=True)
    shutil.copy(os.path.join(ROOT, "queue", cid + ".json"), os.path.join(ROOT, "jobs", cid, "plan.json"))
    sh(sys.executable, "tools/build.py", "hussly", f"jobs/{cid}", "--prepare")
    props = json.load(open(os.path.join(ROOT, "jobs", cid, "props.json"), encoding="utf-8"))
    segs = [s for s in props["timings"]["segments"] if s["kind"] == "say"]
    s = segs[min(int(th.get("line", 0)), len(segs) - 1)]
    props.update(thumbText=th.get("text", ""), captions=False)
    tp = os.path.join(d, "thumb_props.json"); json.dump(props, open(tp, "w", encoding="utf-8"))
    sh("npx", "remotion", "still", "Scene3DLong", os.path.join(d, "thumb.jpg"), f"--props={tp}", f"--frame={int((s['t0'] + s['t1']) / 2 * 30)}",
       "--gl=swangle", "--image-format=jpeg", "--jpeg-quality=90", cwd=os.path.join(ROOT, "video"))
    desc = (ep.get("description", "") + "\n\n" + "\n".join(rows)).strip()
    json.dump({"title": ep["title"][:100], "description": desc[:4900], "tags": ep.get("tags", ["what if", "animation", "story", "hussly"])[:15],
               "categoryId": "1", "duration": sum(durs), "format": "long", "series": {}, "caption": ep.get("caption", "")},
              open(os.path.join(d, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    subprocess.run(["gh", "release", "delete", eid, "-R", REPO, "-y", "--cleanup-tag"], capture_output=True)
    sh("gh", "release", "create", eid, video, os.path.join(d, "meta.json"), os.path.join(d, "thumb.jpg"), "-R", REPO, "--title", eid, "--notes", "Hussly long episode", "--latest=false")
    sh(sys.executable, "tools/schedule.py", "add", eid)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "write":
        write("--test" in sys.argv)
    elif cmd == "chapter":
        chapter(sys.argv[2], int(sys.argv[3]))
    elif cmd == "assemble":
        assemble(sys.argv[2])
