"""Nightly Hussly director: Claude Code (on GitHub, no PC needed) writes + builds + reviews one hand-made Short,
then this wrapper verifies it, commits it and starts the render (hussly.yml), which posts it.
Usage: python tools/director.py [--slot=a..f] [--test]   (--test = job id test_*, rendered but never posted)
Each slot gets another world family every night and its own post time tomorrow (UTC).
Before the render a draft with sound is watched by Gemini (watch.py); the same Claude session then fixes the real mistakes once.
Needs: claude CLI + CLAUDE_CODE_OAUTH_TOKEN, GEMINI_API_KEY, GH_TOKEN (push + workflow dispatch).
"""
import base64, datetime as dt, glob, json, os, re, shutil, subprocess, sys, tempfile, time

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
    """The last posted Shorts, newest last, with every spoken line. (File dates are useless on GitHub: a checkout gives all files the same.)"""
    out = []
    for f in sorted(f for f in glob.glob(os.path.join(ROOT, "queue", "hx*.json")))[-14:]:
        try:
            p = json.load(open(f, encoding="utf-8"))
            out.append(f"- {p.get('title')}: " + " / ".join(p.get("story") or [s["say"] for s in p.get("segments", []) if s.get("say")]))
        except Exception:
            pass
    return "\n".join(out) or "(none yet)"


def results():
    """Views of our own Shorts older than a day (stats.json is refreshed every 2 h by the brain repo)."""
    try:
        old = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=24)).isoformat()
        vs = [v for v in json.load(open(os.path.join(ROOT, "docs", "app", "stats.json"), encoding="utf-8"))["videos"]
              if (v["id"].startswith(("hx", "hood")) or v.get("format") == "manual") and any(x.get("views") for x in v["platforms"].values()) and (v.get("date") or "9") < old]
        row = lambda v: "- " + v["title"] + ": " + ", ".join(f"{p} {x.get('views', 0)} views {x.get('likes', 0)} likes" + (f", watched {x['pct']}% on average, {x.get('stayed')}% did not swipe away, {x.get('subs')} new subscribers" if "pct" in x else "") for p, x in v["platforms"].items() if p != "facebook")
        return "\n".join(row(v) for v in sorted(vs, key=lambda v: -v.get("views", 0))[:12]) or "(no numbers yet)"
    except Exception as e:
        return f"(no numbers: {type(e).__name__})"


POST_AT = {"a": "16:00", **{k: "23:00" for k in "bcdef"}}  # UTC. Owner 2026-12-25: 2 Shorts a day, far apart, for the US: 16:00 = 11 AM ET, 17:00 Tunis; 23:00 = 6 PM ET, midnight Tunis. b and the extra ones (c-f, "[batch]" lines of winners.md) share 23:00: the next free day; a night whose slot is taken makes nothing
WORLDS = [  # a starting point per Short, another one every time (they come back after 8 nights)
    "A school: a teacher, a headmaster or the best student owns a rule.",
    "A judge, a court or a police station where one small thing is a crime.",
    "A market or a shop that sells something you cannot normally buy (luck, years, names, silence).",
    "A train, a bus or a lift where seats, floors or stops mean something.",
    "A giant machine that measures, sorts or decides over people.",
    "A sports arena, a race or a dance floor with an unbeatable champion.",
    "A restaurant, a bakery or a kitchen with a feared chef.",
    "A mountain, a desert, snow or a sea where nature itself obeys somebody.",
    "A celebrity, an influencer or a billionaire who owns something that belongs to everyone (the sun, the only bench, the last tree).",
    "A dragon, a beast or somebody's enormous pet and the person who thinks they control it.",
    "A museum, a library or a theatre where touching, reading or clapping is forbidden.",
    "A town where everyone has a visible magic trait (shadow, balloon, clock, weather cloud) and somebody collects or steals them.",
    "A king, a general or an army, but with a rule that has nothing to do with strength.",
    "A hospital, an airport or an office with an absurd queue and somebody who never waits.",
    "A bridge, a border or a gate, but the guard is not the real villain.",
    "A fair, a circus or a game show whose games are rigged.",
]


def world(slot, day):
    return WORLDS[(day.toordinal() * 2 + "abcdef".index(slot)) % len(WORLDS)]


IDEAS = os.path.join(ROOT, "OWNER_IDEAS.md")  # one idea per "- " line; slot a takes the first one each night and removes it


WINNERS = os.path.join(ROOT, "winners.md")  # proven formats: slot b (wordless relatable Short, RELATE.md) takes the first one each night and removes it


def idea_file(slot): return WINNERS  # owner 2026-12-26: no more "In this town" Shorts, every slot makes the new style (farmer + Hussly)


def owner_idea(slot, skip=0):
    f = idea_file(slot)
    lines = open(f, encoding="utf-8").read().splitlines() if os.path.exists(f) else []
    dated = lambda l: re.search(r"\{(\d{4}-\d\d-\d\d)\}", l)  # "{2026-12-31}" in a line = must be posted that day
    if slot in "cdef":  # dated lines first, then from the END of the batch (the nightly slot b takes from the top)
        batch = [l for l in lines if l.startswith("- [batch]")]
        if batch: return next((l for l in batch if dated(l) and not skip), batch[-1 - skip] if len(batch) > skip else None)
        rest = [l for l in lines if l.startswith("- ") and not dated(l)]  # owner 2026-12-25: never stop, also when the calendar is full; best views first
        return rest[skip] if len(rest) > skip else None
    return next((l for l in lines if l.startswith("- ") and not dated(l)), None)


sys.path.insert(0, os.path.join(ROOT, "tools"))
import claude_wait  # noqa: E402  (its clock starts with the job)
T0 = time.time()


def claude(args, input, **kw):
    """Claude session that waits for tokens; waiting is not working time."""
    global T0
    r = claude_wait.run(args, input, **kw); T0 += r.waited
    return r


minutes = lambda: (time.time() - T0) / 60


def draft(jid):
    """Small 2-pictures-per-second version of the Short with its real soundtrack -> path (about 16 min on GitHub for 40 s)."""
    job, out = os.path.join(ROOT, "jobs", jid), os.path.join(ROOT, "out", jid + "_draft")
    shutil.rmtree(out, ignore_errors=True); os.makedirs(job, exist_ok=True)
    shutil.copy(os.path.join(ROOT, "queue", jid + ".json"), os.path.join(job, "plan.json"))
    sh(sys.executable, "tools/build.py", "hussly", f"jobs/{jid}", "--prepare", stdout=subprocess.DEVNULL)
    frames = json.load(open(os.path.join(job, "render.json")))["frames"]
    subprocess.run(["node", "stills.mjs", f"../jobs/{jid}/props.json", f"../out/{jid}_draft", ",".join(str(f) for f in range(7, frames, 15)), "--comp=Scene3D", "--scale=0.4", "--jpg", "--nosheet", "--jobs=3"],
                   cwd=os.path.join(ROOT, "video"), check=True, timeout=30 * 60)
    sh(sys.executable, "tools/mixaudio.py", f"jobs/{jid}/props.json", os.path.join(out, "a.wav"), str(frames))
    mp4 = os.path.join(out, "draft.mp4")
    sh("ffmpeg", "-v", "error", "-y", "-framerate", "2", "-i", os.path.join(out, "s%03d.jpg"), "-i", os.path.join(out, "a.wav"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:a", "aac", "-shortest", mp4)
    return mp4


# mistakes the owner found himself: they must never come back. Read by the maker AND by the last reviewer.
OWNER = """THE OWNER FOUND THESE MISTAKES BEFORE. NEVER MAKE THEM AGAIN:
- Fingers, a fist or a small extra hand on the farmer, Mom, Dad or any blocky person: they have plain Roblox block hands, also in close-ups. A held thing sits on the front of the block. The arm in a close-up is as thick as on his body, never a thin stick. Only Hussly (and a muscular giant) has real hands.
- The body leaving the legs: bounce with root.position.y / root.scale, never joints.*.position, never += on something that is not reset every frame.
- Old marks staying on the face: every step shows only its own mark, the face is clean at the first frame of the next step.
- A big word or sign behind the top caption, or pale signs that glow until nobody can read them (dark plate, light text).
- A prop or hand that jumps from one place to another between two frames: every move starts exactly where the last one ended (hand down -> hand up needs a path; a thing that goes far is thrown in a clear arc).
- A red strip on somebody's face or arm: Hussly's hair has a red PointLight (reach 4). When he is right next to or behind another person, set it to 0: hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; }).
- Copying any of this from an older scene file: old files can still contain it.
- A season that does not fit the posting day: no Christmas or snow market in a Short that posts after 27 December."""


def owner_faults(lib):
    """The two of them that can be seen in the code itself."""
    code = re.sub(r"/\*.*?\*/|(?<!:)//[^\n]*", "", open(lib, encoding="utf-8").read(), flags=re.S); bad = []
    if re.search(r"\b(finger|knuckle|fist)", code, re.I): bad.append("the scene builds fingers or a fist: remove them, unless they belong to Hussly or a muscular giant")
    if re.search(r"(joints|\bJ\d?)\.\w+\.position", code): bad.append("a joint's position is moved: the body can leave the legs, move the root instead")
    return bad


def second_look(exe, jid, q, lib, keep, pub):
    """Gemini had no time: a new Claude session that did not make the Short hunts for mistakes in the draft pictures and fixes the real ones."""
    shutil.copy(q, os.path.join(keep, "q")); shutil.copy(lib, os.path.join(keep, "lib")); shutil.copytree(pub, os.path.join(keep, "pub"), dirs_exist_ok=True)
    r = claude([exe, "-p", "--output-format", "text", "--max-turns", "60", "--allowedTools", "Read,Write,Edit,Bash,Glob,Grep"],
                       input=f"""You are the strict last reviewer of the Short {jid}. You did not make it. The owner wants no mistakes at all.
Files: queue/{jid}.json (plan), video/src/scene3d/library/{jid}.js (scene), out/{jid}_draft/s000.jpg ... (2 pictures per second of the draft). If out/{jid}_draft/viewer.txt exists, read it: a viewer who can hear wrote it; check each mistake yourself. Rules: RELATE.md / DIRECTOR.md.
1. Put the draft pictures into contact sheets with ffmpeg (tile) and look at ALL of them, then larger at every bite, hit, cut, turn, the first and the last second.
2. Look for: something floating, sinking in or passing through, hands that do not hold the thing, a head or label covered or cut off, a face hidden in a reaction, a prop that jumps or changes between shots, wrong label for the moment, a dark or empty picture, a step nobody would understand, a weak first frame, an ending everybody guesses, a sound cue ([anchor, name, gain] in the plan) that does not match a visible action, two voices at the same time.
{OWNER}
Seen in the code of this Short: {'; '.join(owner_faults(lib)) or 'nothing'}
Check each of these on the pictures of every step, with 8 frames in a row at the start and at every hand-over.
3. Fix only what is really wrong, small changes, then check with: cd video && node stills.mjs ../jobs/{jid}/props.json ../out/{jid}_fix <frames> --comp=Scene3D --scale=0.4
Do not commit. No redesign. Finish with the line: POLISH_DONE {jid}""", cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=35 * 60)
    print((r.stdout or "")[-2000:], flush=True)
    if f"POLISH_DONE {jid}" not in (r.stdout or ""):
        raise RuntimeError("second look did not finish")


def polish(exe, jid, q, lib):
    """A viewer with ears (Gemini) watches the draft, the same Claude session fixes the real mistakes, once.
    Anything that goes wrong here keeps the version Claude had already finished."""
    if minutes() > 95 and not owner_faults(lib):  # the finished Short is worth more than one more look (not when the owner's list is broken)
        print("polish: no time left tonight, keeping the finished version"); return
    pub = os.path.join(ROOT, "video", "public", "jobs", jid)
    keep = tempfile.mkdtemp()
    try:
        import watch
        see = lambda: watch.watch(draft(jid), json.load(open(q, encoding="utf-8")), draft=True)
        w = see()
        if not w:
            print("no viewer available tonight: a fresh strict reviewer checks the pictures instead")
            second_look(exe, jid, q, lib, keep, pub); return
        print(watch.report(w), flush=True)
        weight = lambda w: sum({1: 0, 2: 1, 3: 3}.get(int(x.get("severity") or 1), 1) for x in w["mistakes"])
        if os.environ.get("BURST"):  # enough tokens in a burst: a second strict pair of eyes, always
            shutil.copy(q, os.path.join(keep, "q")); shutil.copy(lib, os.path.join(keep, "lib")); shutil.copytree(pub, os.path.join(keep, "pub"), dirs_exist_ok=True)
            open(os.path.join(ROOT, "out", jid + "_draft", "viewer.txt"), "w", encoding="utf-8").write(watch.report(w))
            second_look(exe, jid, q, lib, keep, pub); return
        if owner_faults(lib) or (weight(w) == 0 and min(int(w.get(k) or 0) for k in ("hook", "ending")) >= 8):  # the viewer is happy: the strict reviewer still goes through the owner's list
            print("owner's list, seen in the code:", owner_faults(lib) or "nothing", flush=True)
            open(os.path.join(ROOT, "out", jid + "_draft", "viewer.txt"), "w", encoding="utf-8").write(watch.report(w))
            second_look(exe, jid, q, lib, keep, pub); return
        shutil.copy(q, os.path.join(keep, "q")); shutil.copy(lib, os.path.join(keep, "lib")); shutil.copytree(pub, os.path.join(keep, "pub"))
        r = claude([exe, "-p", "--continue", "--output-format", "text", "--max-turns", "60", "--allowedTools", "Read,Write,Edit,Bash,Glob,Grep"],
                           input=f"""A viewer who can hear and see movement watched the draft of {jid} (2 pictures per second, real sound) without knowing your intentions:

{watch.report(w)}

{OWNER}

The viewer can be wrong. For each mistake look at that second yourself (stills around it) or at the cue list / timings, fix the ones that are real and leave the others.
If they did not understand the story or saw the ending coming, make the turn, payoff and button clearer or stronger with pictures; change a spoken line only when the line itself is the problem (then delete timings.json, new voice step, voice_check).
Work small: no redesign, no new exploring, re-render only the frames you touched. Finish with the line: POLISH_DONE {jid}""",
                           cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=35 * 60)
        print((r.stdout or "")[-2500:], flush=True)
        if f"POLISH_DONE {jid}" not in (r.stdout or ""):
            raise RuntimeError("polish did not finish")
        w2 = see() if minutes() < 135 else None
        if w2:
            print("after the fixes:\n" + watch.report(w2), flush=True)
            if weight(w2) > weight(w) + 2:
                raise RuntimeError("the fixes made it worse")
            if any(int(x.get("severity") or 1) >= 3 for x in w2["mistakes"]):
                notify(f"Please look at Short {jid} in Schedule before it posts: the viewer still saw something ({next(x['what'] for x in w2['mistakes'] if int(x.get('severity') or 1) >= 3)[:110]}).")
    except Exception as e:
        print(f"polish: {type(e).__name__} {str(e)[:300]}: keeping the finished version", flush=True)
        if os.path.exists(os.path.join(keep, "pub")):
            shutil.copy(os.path.join(keep, "q"), q); shutil.copy(os.path.join(keep, "lib"), lib)
            shutil.rmtree(pub, ignore_errors=True); shutil.copytree(os.path.join(keep, "pub"), pub)


def burst_start():
    """Burst (tokens that would be lost at a weekly reset): 4 Shorts at the same time from BURST="HH:MM" UTC. Returns how many batch lines to leave for a run that is still working."""
    h, m = map(int, os.environ["BURST"].split(":")); now = dt.datetime.now(dt.timezone.utc)
    wait = (now.replace(hour=h, minute=m, second=0, microsecond=0) - now).total_seconds()
    if 0 < wait < 3 * 3600:
        print(f"burst: waiting {wait / 60:.0f} min", flush=True); time.sleep(wait)
    subprocess.run(["git", "pull", "-q", "--rebase", "--autostash"], cwd=ROOT)
    global T0
    T0 = time.time()
    r = subprocess.run(["gh", "run", "list", "-R", REPO, "-w", "director.yml", "-L", "10", "--json", "databaseId,status"], capture_output=True, text=True)
    busy = [x for x in json.loads(r.stdout or "[]") if x["status"] != "completed" and x["databaseId"] < int(os.environ.get("GITHUB_RUN_ID") or 0)]
    return 4 * len(busy)


def after_others():
    """Extra Shorts wait until the nightly Shorts are done: one Claude session at a time, no edits of the same files."""
    me = os.environ.get("GITHUB_RUN_ID")
    for _ in range(90):
        if not me: return
        r = subprocess.run(["gh", "run", "list", "-R", REPO, "-w", "director.yml", "-L", "10", "--json", "databaseId,status"], capture_output=True, text=True)
        if r.returncode == 0 and not [x for x in json.loads(r.stdout) if x["status"] != "completed" and x["databaseId"] < int(me)]:
            break
        time.sleep(120)
    subprocess.run(["git", "pull", "-q", "--rebase", "--autostash"], cwd=ROOT)
    global T0
    T0 = time.time()  # waiting is not working time


def from_stock(slot):
    """The morning retry failed too: today's post time gets the last Short of the stock, so no day stays empty."""
    now = dt.datetime.now(dt.timezone.utc)
    at = now.replace(hour=int(POST_AT[slot][:2]), minute=int(POST_AT[slot][3:]), second=0, microsecond=0).strftime("%Y-%m-%dT%H:%M:00Z")
    try:
        import schedule
        have = schedule.load()[0]["items"]
        spare = [x for x in have if x["status"] == "ready" and re.match(r"hx\d+[c-f]", x["jid"]) and x["postAt"] > at and not re.search("christmas|new year", x["title"], re.I)]
        if any(x.get("postAt") == at for x in have) or not spare:
            return
        x = max(spare, key=lambda x: x["postAt"])

        def fn(d):
            for i in d["items"]:
                if i["jid"] == x["jid"]: i["postAt"] = at
        schedule.edit(fn, f"stock: {x['jid']} fills an empty slot")
        subprocess.run(["git", "checkout", "-q", "--", "."], cwd=ROOT); subprocess.run(["git", "pull", "-q", "--rebase"], cwd=ROOT)
        f = os.path.join(ROOT, "queue", x["jid"] + ".json"); p = json.load(open(f, encoding="utf-8")); p["postAt"] = at
        json.dump(p, open(f, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        sh("git", "config", "user.name", "hussly-director"); sh("git", "config", "user.email", "hussly-director@users.noreply.github.com")
        sh("git", "commit", "-qm", f"stock: {x['jid']} posts {at}", f); sh("git", "push", "-q")
        notify(f"A Short failed, so \"{x['title']}\" from the stock takes its place today.")
    except Exception as e:
        print("stock:", type(e).__name__, str(e)[:200])


def main():
    only = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--draft=")), "")
    if only:  # free check of an existing job: draft + viewer, nothing is changed or posted
        import watch
        w = watch.watch(draft(only), json.load(open(os.path.join(ROOT, "queue", only + ".json"), encoding="utf-8")), draft=True)
        print(watch.report(w) if w else "no viewer available"); return
    test = "--test" in sys.argv
    slot = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--slot=")), "a")
    burst, skip = slot in "cdef" and bool(os.environ.get("BURST")), 0
    if burst: skip = burst_start() + "cdef".index(slot)
    elif slot in "cdef": after_others()
    hhmm = POST_AT[slot]
    idea = owner_idea(slot, skip)
    now = dt.datetime.now(dt.timezone.utc)
    day = now.strftime("%Y%m%d")
    relate = True  # "In this town" (DIRECTOR.md) is retired: views but few subscribers
    if slot in "cdef" and not idea and not burst: idea = ""  # list empty: invent one of the same kind, never a day off (owner 2026-12-25)
    elif slot in "cdef" and not idea:
        print("no extra Shorts left in winners.md: nothing to do"); return
    theme = f"THE OWNER'S OWN IDEA, build exactly this premise and make it great: {idea[2:]}" if idea else world(slot, now)
    slot_t = now.replace(hour=int(hhmm[:2]), minute=int(hhmm[3:]), second=0, microsecond=0)
    if slot_t < now + dt.timedelta(hours=2):  # not enough time to render: same slot tomorrow
        slot_t += dt.timedelta(days=1)
    if slot in "cdef":  # extra Shorts queue up behind each other, one per day
        taken = {json.load(open(f, encoding="utf-8")).get("postAt") for f in glob.glob(os.path.join(ROOT, "queue", "hx*.json"))}
        day0 = re.search(r"\{(\d{4})-(\d\d)-(\d\d)\}", idea or "")
        if day0:
            slot_t = slot_t.replace(year=int(day0[1]), month=int(day0[2]), day=int(day0[3]))
        while slot_t.strftime("%Y-%m-%dT%H:%M:00Z") in taken:
            slot_t += dt.timedelta(days=1)
        for _ in range(skip):  # the others of the same burst take the days before
            slot_t += dt.timedelta(days=1)
            while slot_t.strftime("%Y-%m-%dT%H:%M:00Z") in taken: slot_t += dt.timedelta(days=1)
    post_at = slot_t.strftime("%Y-%m-%dT%H:%M:00Z")
    jid = ("test_dir_" if test else "hx") + day + slot
    n = 40 if burst else 2
    if burst: jid += f"_{4 + skip}"  # two bursts at the same time never share a name
    while os.path.exists(os.path.join(ROOT, "queue", jid + ".json")):
        jid = re.sub(r"_\d+$", "", jid) + f"_{n}"; n += 1
    if not test and any(p.get("postAt") == post_at for p in (json.load(open(f, encoding="utf-8")) for f in glob.glob(os.path.join(ROOT, "queue", "hx*.json")))):
        print("this post time already has a Short: nothing to do"); return
    if relate:
        theme = f"THE PROVEN FORMAT TO REMAKE (views of the original | the idea): {idea[2:].replace('[batch] ', '')}" if idea else "The list of proven formats is empty: invent a new one of the same kind (steps, A / B, 'When I...', 'How X works inside'), not done before."
    brief = open(os.path.join(ROOT, "RELATE.md" if relate else "DIRECTOR.md"), encoding="utf-8").read()
    prompt = (f"{brief}\n\n{OWNER}\n\n---\nJID = {jid}\nToday is {day}.\n{'' if relate else 'World family for this Short: '}{theme}\nRecent Shorts, all their lines (do NOT repeat premises, jokes or endings):\n{recent()}\n\nHow our Shorts did (learn from it: most watched % and new subscribers matter more than views; do more of what the best ones have in their first 2 seconds and in their story, avoid what the weak ones share):\n{results()}\n\n"
              + ("Three other Shorts are being made at this moment: do NOT edit home_kit.js or any shared file, keep helpers inside your own scene file. Take your time tonight: rich detailed places, big clear faces, movement in every second.\n\n" if burst else "") +
              f"Go. Make tonight's Short {jid} now, following every step above.")
    exe = shutil.which("claude")
    r = claude([exe, "-p", "--output-format", "text", "--max-turns", "160",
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
    polish(exe, jid, q, lib)
    if owner_faults(lib):
        notify(f"Please look at Short {jid} in Schedule before it posts: {owner_faults(lib)[0][:120]}.")
    # wrapper checks: the plan prepares cleanly and the scene renders 12 frames spread over the whole Short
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
    calls = os.path.join(pub, "calls")
    for i in range(3 if os.path.isdir(calls) else 0):  # same for the announcer and the reactions
        if subprocess.run([sys.executable, "tools/voice_check.py", calls], cwd=ROOT).returncode == 0:
            break
        if i == 2:
            notify(f"Short {jid} was stopped before posting: an announcer line is cut. Nothing was posted.")
            raise SystemExit("announcer is cut")
        os.remove(os.path.join(calls, "timings.json")); sh(sys.executable, "tools/build.py", "hussly", f"jobs/{jid}", "--prepare")
    frames = json.load(open(os.path.join(ROOT, "jobs", jid, "render.json")))["frames"]
    subprocess.run(["node", "stills.mjs", f"../jobs/{jid}/props.json", f"../out/{jid}_final", ",".join(str(round(k * (frames - 5) / 11)) for k in range(12)), "--comp=Scene3D"],
                   cwd=os.path.join(ROOT, "video"), check=True)
    plan = json.load(open(q, encoding="utf-8"))
    plan["postAt"] = post_at  # parked as "ready" in the phone app until then
    json.dump(plan, open(q, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    sh("git", "config", "user.name", "hussly-director"); sh("git", "config", "user.email", "hussly-director@users.noreply.github.com")
    sh("git", "add", q, lib, "shorts_log.md", "video/src/scene3d/story/home_kit.js")
    sh("git", "add", "-f", f"video/public/jobs/{jid}/vo.mp3", f"video/public/jobs/{jid}/timings.json", *([f"video/public/jobs/{jid}/calls"] if os.path.isdir(calls) else []))
    sh("git", "commit", "-qm", f"director: {jid} {plan.get('title', '')}")
    git = lambda *x: subprocess.run(["git", *x], cwd=ROOT).returncode == 0
    for i in range(8):
        if git("pull", "-q", "--rebase", "--autostash"):
            took = False
            if idea and not test:  # taken out of the newest list, so Shorts made at the same time never clash
                f = idea_file(slot); text = open(f, encoding="utf-8").read()
                if idea + "\n" in text:
                    open(f, "w", encoding="utf-8", newline="\n").write(text.replace(idea + "\n", "", 1))
                    git("add", f); took = git("commit", "-qm", f"idea used: {jid}")
            if git("push", "-q"): break
            if took: git("reset", "-q", "--keep", "HEAD~1")
        else: git("rebase", "--abort")
        time.sleep(5 + i * 5)
    else:
        notify(f"Short {jid} was made but could not be saved (git push failed). Nothing was posted.")
        raise SystemExit("push failed")
    sh("gh", "workflow", "run", "hussly.yml", "-R", REPO, "-f", f"job={jid}")
    print("queued render:", jid)


if __name__ == "__main__":
    try:
        main()
    except (Exception, SystemExit):
        s = next((a[-1] for a in sys.argv if a.startswith("--slot=")), "a")
        if s in "ab" and "--test" not in sys.argv and not any(a.startswith("--draft=") for a in sys.argv) and 6 <= dt.datetime.now(dt.timezone.utc).hour < 13:
            from_stock(s)
        raise
