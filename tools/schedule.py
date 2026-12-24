"""Ready-to-post queue for the phone app (docs/app/schedule.json) + the timed poster.
  python tools/schedule.py add <jid>    after a render: post now (no/past postAt) or park it as "ready" until postAt
  python tools/schedule.py tick         cron: dispatch every ready video whose time has come (brain repo posts it)
Needs GH_TOKEN (contents write on this repo) and BRAIN_TOKEN (dispatch to the brain repo).
"""
import base64, datetime as dt, json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.environ.get("GITHUB_REPOSITORY", "plantoparadise/ytstudio-render")
BRAIN = REPO.split("/")[0] + "/ytstudio"
PATH = f"repos/{REPO}/contents/docs/app/schedule.json"
REL = f"https://github.com/{REPO}/releases/download/{{}}/{{}}"
now = lambda: dt.datetime.now(dt.timezone.utc)


def gh(*a, inp=None, token=None):
    env = dict(os.environ, **({"GH_TOKEN": token} if token else {}))
    return subprocess.run(["gh", *a], input=inp, capture_output=True, text=True, check=True, env=env).stdout


def load():
    try:
        r = json.loads(gh("api", PATH))
        return json.loads(base64.b64decode(r["content"])), r["sha"]
    except subprocess.CalledProcessError:
        return {"items": []}, None


def save(data, sha, msg):
    body = {"message": msg, "content": base64.b64encode(json.dumps(data, ensure_ascii=False, indent=1).encode()).decode()}
    if sha:
        body["sha"] = sha
    gh("api", "-X", "PUT", PATH, "--input", "-", inp=json.dumps(body))


def edit(fn, msg):
    for i in range(6):  # sha conflicts when two renders finish together: reload and retry
        data, sha = load()
        fn(data)
        try:
            return save(data, sha, msg)
        except subprocess.CalledProcessError:
            time.sleep(3 + i * 4)
    raise SystemExit("could not save schedule.json")


def post(jid):
    gh("api", f"repos/{BRAIN}/dispatches", "-f", "event_type=hussly_rendered", "-f", f"client_payload[job]={jid}", token=os.environ.get("BRAIN_TOKEN"))


def add(jid):
    plan = json.load(open(os.path.join(ROOT, "queue", jid + ".json"), encoding="utf-8"))
    meta = json.load(open(os.path.join(ROOT, "jobs", jid, "meta.json"), encoding="utf-8"))
    at = plan.get("postAt")
    test = jid.startswith("test")
    due = not at or dt.datetime.fromisoformat(at.replace("Z", "+00:00")) <= now()
    item = {"jid": jid, "title": meta["title"], "format": plan.get("format", meta.get("format", "short")),
            "postAt": at, "video": REL.format(jid, "video.mp4"), "duration": meta.get("duration"),
            "status": "test" if test else ("posting" if due else "ready"), "rendered": now().isoformat(timespec="minutes")}
    if os.path.exists(os.path.join(ROOT, "jobs", jid, "thumb.jpg")):
        item["thumb"] = REL.format(jid, "thumb.jpg")

    pv = os.path.join(ROOT, "jobs", jid, "preview.txt")
    if os.path.exists(pv):
        item["preview"] = open(pv).read().strip()
        for k in ("size", "poster"):  # the phone app saves videos in pieces and needs the exact size
            f = os.path.join(ROOT, "jobs", jid, f"preview_{k}.txt")
            if os.path.exists(f): item[k] = int(open(f).read()) if k == "size" else open(f).read().strip()

    def fn(d):
        d["items"] = [x for x in d["items"] if x["jid"] != jid] + ([] if test else [item])  # tests never show up in the app
        d["updated"] = now().isoformat(timespec="minutes")
    edit(fn, f"ready: {jid}")
    if not test and due:
        post(jid)
    print(jid, item["status"], at or "")


WAIT = 75 * 60  # GitHub starts "every 20 min" crons only about once an hour: a run waits for the next video that is due within this time


def tick():
    data, _ = load()
    left = lambda x: (dt.datetime.fromisoformat(x["postAt"].replace("Z", "+00:00")) - now()).total_seconds()
    soon = [left(x) for x in data["items"] if x["status"] == "ready" and x.get("postAt")]
    if soon and 0 < min(soon) <= WAIT:
        print(f"next video in {min(soon) / 60:.0f} min: waiting", flush=True)
        time.sleep(min(soon) + 1)
        data, _ = load()  # it may have changed meanwhile
    due = [x for x in data["items"] if x["status"] == "ready" and x.get("postAt")
           and dt.datetime.fromisoformat(x["postAt"].replace("Z", "+00:00")) <= now()]
    for x in due:
        post(x["jid"]); print("posting", x["jid"])

    def fn(d):
        ids = {x["jid"] for x in due}
        old = (now() - dt.timedelta(days=14)).isoformat()  # posted videos stay watchable in the app
        for x in d["items"]:
            if x["jid"] in ids:
                x["status"] = "posting"; x["postedAt"] = now().isoformat(timespec="minutes")
        d["items"] = [x for x in d["items"] if x["status"] == "ready" or (x.get("postedAt") or x.get("rendered") or "") > old]
        d["updated"] = now().isoformat(timespec="minutes")
    if due or any(x["status"] != "ready" for x in data["items"]):
        edit(fn, "schedule tick")


if __name__ == "__main__":
    {"add": lambda: add(sys.argv[2]), "tick": tick}[sys.argv[1]]()
