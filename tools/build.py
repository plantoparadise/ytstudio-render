"""plan.json -> voice per scene -> Remotion render -> thumbnail -> upload metadata.
Usage: python tools/build.py <channel> <job_dir>
Outputs in job_dir: video.mp4, thumb.png, meta.json
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import voice  # noqa: E402

FPS = 30
TAIL = 6  # frames of breathing room after each line


def npx(*args):
    subprocess.run(["npx", "remotion", *args], cwd=os.path.join(ROOT, "video"), check=True, shell=os.name == "nt")


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


def main():
    channel, job = sys.argv[1], os.path.abspath(sys.argv[2])
    plan = json.load(open(os.path.join(job, "plan.json"), encoding="utf-8"))
    ch = plan["cfg"]  # voice, speed (sent by the brain repo)
    jid = os.path.basename(job)
    pub = os.path.join(ROOT, "video", "public", "jobs", jid)
    os.makedirs(pub, exist_ok=True)

    music = os.path.join(ROOT, "video", "public", "music", f"{channel}.wav")
    if not os.path.exists(music):
        os.makedirs(os.path.dirname(music), exist_ok=True)
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "music.py"), channel, music], check=True)

    scenes, chapters, at = [], [], 0
    for i, s in enumerate(plan["scenes"]):
        s = dict(s)
        say = s.pop("say", "").strip()
        if say:
            wav = os.path.join(pub, f"{i:03d}.wav")
            if not os.path.exists(wav):
                sec = voice.say(say, ch["voice"], ch.get("speed", 1.0), wav)
            else:
                import soundfile as sf
                sec = sf.info(wav).duration
            s["audio"] = f"jobs/{jid}/{i:03d}.wav"
            s["dur"] = int(sec * FPS) + TAIL
        else:
            s["dur"] = int(2.5 * FPS)
        if s["type"] == "chapter":
            chapters.append((at / FPS, s.get("title", "")))
        at += s["dur"]
        scenes.append(s)
        print(f"\rvoice {i + 1}/{len(plan['scenes'])}", end="", flush=True)
    print(f"\nduration {ts(at / FPS)}")

    props = {"channel": channel, "scenes": scenes, "music": f"music/{channel}.wav", "musicVolume": 0.10}
    pp = os.path.join(job, "props.json")
    json.dump(props, open(pp, "w", encoding="utf-8"))
    th = dict(plan.get("thumbnail") or {}); th["channel"] = channel
    tp = os.path.join(job, "thumb_props.json")
    json.dump(th, open(tp, "w", encoding="utf-8"))

    npx("still", "Thumb", os.path.join(job, "thumb.png"), f"--props={tp}")
    if "--thumb-only" not in sys.argv:
        npx("render", "Doc", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=50%")

    # YouTube chapters need the first at 0:00 and at least 3
    chap = [(0, "Intro")] + [c for c in chapters if c[0] > 10]
    desc = plan.get("description", "").strip() + "\n\n"
    if len(chap) >= 3:
        desc += "Chapters\n" + "\n".join(f"{ts(t)} {name}" for t, name in chap) + "\n\n"
    if plan.get("sources"):
        desc += "Sources\n" + "\n".join(f"- {s}" for s in plan["sources"][:15]) + "\n\n"
    if channel == "money":
        desc += "This video is for education and entertainment only. It is not financial advice.\n"
    meta = {"title": plan["title"][:100], "description": desc[:4900], "tags": plan.get("tags", [])[:15],
            "categoryId": "27", "duration": at / FPS}
    json.dump(meta, open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("done:", job)


if __name__ == "__main__":
    main()
