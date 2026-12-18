"""plan.json -> voice per scene -> Remotion render -> thumbnail -> upload metadata.
Usage: python tools/build.py <channel> <job_dir>
Outputs in job_dir: video.mp4, thumb.png, meta.json
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import voice  # noqa: E402
import images  # noqa: E402

FPS = 30
OVER = 10  # scene overlap for transitions (matches Root.tsx)
TAIL = 6  # frames of breathing room after each line


def npx(*args):
    subprocess.run(["npx", "remotion", *args], cwd=os.path.join(ROOT, "video"), check=True, shell=os.name == "nt")


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


def story(channel, job, plan):
    """Cartoon story Short: voice each beat tight (no long pads), render the Story composition."""
    jid = os.path.basename(job); ch = plan["cfg"]
    pub = os.path.join(ROOT, "video", "public", "jobs", jid); os.makedirs(pub, exist_ok=True)
    sfx = os.path.join(ROOT, "video", "public", "sfx")
    if not os.path.exists(os.path.join(sfx, "whoosh.wav")):
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "sfx.py"), sfx], check=True)
    music = os.path.join(ROOT, "video", "public", "music", f"{channel}.wav")
    if not os.path.exists(music):
        os.makedirs(os.path.dirname(music), exist_ok=True)
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "music.py"), channel, music], check=True)
    beats, at = [], 0
    for i, b in enumerate(plan["beats"]):
        b = dict(b); wav = os.path.join(pub, f"{i:03d}.wav")
        sec = voice.say(b["say"], ch["voice"], ch.get("speed", 1.15), wav, lead=0.04, tail=0.12, trim=True)
        b["audio"] = f"jobs/{jid}/{i:03d}.wav"
        b["dur"] = int((sec + float(b.pop("hold", 0))) * FPS) + 2
        at += b["dur"]; beats.append(b)
    print(f"duration {at / FPS:.1f}s")
    pp = os.path.join(job, "props.json")
    json.dump({"channel": channel, "cast": plan.get("cast", {}), "beats": beats, "music": f"music/{channel}.wav"}, open(pp, "w", encoding="utf-8"))
    if plan["kind"] == "explainer":
        npx("render", "Explainer", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=100%")
    elif plan["kind"] in ("toy", "whatif"):  # WebGL: software GL on the CI runner
        npx("render", "ToyStory" if plan["kind"] == "toy" else "WhatIf", os.path.join(job, "video.mp4"), f"--props={pp}", "--gl=swangle", "--concurrency=2")
    else:
        npx("render", "Story", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=100%")
    desc = plan.get("description", "").strip() + "\n\n" + " ".join(plan.get("hashtags", ["#shorts"]))
    json.dump({"title": plan["title"][:100], "description": desc[:4900], "tags": plan.get("tags", [])[:15], "categoryId": "27", "duration": at / FPS},
              open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("done:", job)


def scene3d(channel, job, plan):
    """Roblox-style R6 short: Edge-TTS voice + huss clips, scene module from video/src/scene3d/library."""
    import shutil
    jid = os.path.basename(job)
    pub = os.path.join(ROOT, "video", "public", "jobs", jid); os.makedirs(pub, exist_ok=True)
    segs = os.path.join(job, "segments.json")
    json.dump(plan["segments"], open(segs, "w", encoding="utf-8"))
    subprocess.run([sys.executable, os.path.join(ROOT, "tools", "edge_voice.py"), segs, pub,
                    plan.get("voice", "en-US-AndrewNeural"), plan.get("rate", "+4%")], check=True)
    shutil.copy(os.path.join(ROOT, "video", "src", "scene3d", "library", plan["scene"] + ".js"),
                os.path.join(ROOT, "video", "src", "scene3d", "job.js"))
    tm = json.load(open(os.path.join(pub, "timings.json"), encoding="utf-8"))
    pp = os.path.join(job, "props.json")
    props = {"timings": tm, "audio": f"jobs/{jid}/vo.mp3", "tail": plan.get("tail", 0.8), "qaStrict": True}
    if plan.get("music") == "phonk":  # original synthesized beat, no Content ID
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "phonk.py"), os.path.join(pub, "music.wav"), str(tm["duration"] + 3), str(plan.get("seed", 7))], check=True)
        props["music"] = f"jobs/{jid}/music.wav"
    json.dump(props, open(pp, "w", encoding="utf-8"))
    npx("render", "Scene3D", os.path.join(job, "video.mp4"), f"--props={pp}", "--gl=swangle", "--concurrency=2")
    desc = plan.get("description", "").strip() + "\n\n" + " ".join(plan.get("hashtags", ["#shorts"]))
    json.dump({"title": plan["title"][:100], "description": desc[:4900], "tags": plan.get("tags", [])[:15], "categoryId": "24", "duration": tm["duration"]},
              open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("done:", job)


def main():
    channel, job = sys.argv[1], os.path.abspath(sys.argv[2])
    plan = json.load(open(os.path.join(job, "plan.json"), encoding="utf-8"))
    if plan.get("kind") == "scene3d":
        return scene3d(channel, job, plan)
    if plan.get("kind") in ("story", "toy", "whatif", "explainer"):
        return story(channel, job, plan)
    ch = plan["cfg"]  # voice, speed (sent by the brain repo)
    jid = os.path.basename(job)
    short = plan.get("kind") == "short"
    over = 0 if short else OVER
    pub = os.path.join(ROOT, "video", "public", "jobs", jid)
    os.makedirs(pub, exist_ok=True)

    music = os.path.join(ROOT, "video", "public", "music", f"{channel}.wav")
    if not os.path.exists(music):
        os.makedirs(os.path.dirname(music), exist_ok=True)
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "music.py"), channel, music], check=True)

    scenes, chapters, credits, at = [], [], [], 0
    for i, s in enumerate(plan["scenes"]):
        s = dict(s)
        if not s.get("type"):  # infer from the fields when the writer forgot it
            s["type"] = s.get("kind") or ("number" if "num" in s or "value" in s and not short else "rank" if "rank" in s
                                          else "end" if short and i == len(plan["scenes"]) - 1 else "fact" if short else "statement")
            if short and "num" in s:
                s["type"] = "number"
        for k in ("num", "value", "rank"):
            if k in s and isinstance(s[k], str) and s["type"] in ("number",) and k != "value":
                try:
                    s[k] = float(s[k].replace(",", "").replace("$", "").replace("%", ""))
                except ValueError:
                    pass
        q = s.pop("image", None)
        if q:
            dst = os.path.join(pub, f"img{i:03d}.jpg")
            cred = images.find(q, dst) if not os.path.exists(dst) else "cached"
            if cred:
                s["img"] = f"jobs/{jid}/img{i:03d}.jpg"
                if cred != "cached":
                    credits.append(cred)
            elif s["type"] == "photo":  # no usable photo -> keep the line on screen as a statement
                s = {"type": "statement", "text": s.get("caption", ""), "icon": s.get("icon"), "say": s.get("say", "")}
        say = (s.get("say", "") if short else s.pop("say", "")).strip()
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
        at += s["dur"] - over
        scenes.append(s)
        print(f"\rvoice {i + 1}/{len(plan['scenes'])}", end="", flush=True)
    print(f"\nduration {ts(at / FPS)}")

    props = {"channel": channel, "scenes": scenes, "music": f"music/{channel}.wav", "musicVolume": 0.10}
    pp = os.path.join(job, "props.json")
    json.dump(props, open(pp, "w", encoding="utf-8"))
    th = dict(plan.get("thumbnail") or {}); th["channel"] = channel
    tq = th.pop("image", None)
    if tq and not short:
        dst = os.path.join(pub, "thumb_img.jpg")
        c = images.find(tq, dst)
        if c:
            th["img"] = f"jobs/{jid}/thumb_img.jpg"
            credits.append(c)
    tp = os.path.join(job, "thumb_props.json")
    json.dump(th, open(tp, "w", encoding="utf-8"))

    if not short:
        npx("still", "Thumb", os.path.join(job, "thumb.png"), f"--props={tp}")
    if "--thumb-only" not in sys.argv:
        npx("render", "Short" if short else "Doc", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=100%")

    # YouTube chapters need the first at 0:00 and at least 3
    chap = [(0, "Intro")] + [c for c in chapters if c[0] > 10]
    desc = plan.get("description", "").strip() + "\n\n"
    if len(chap) >= 3:
        desc += "Chapters\n" + "\n".join(f"{ts(t)} {name}" for t, name in chap) + "\n\n"
    if plan.get("sources"):
        desc += "Sources\n" + "\n".join(f"- {s}" for s in plan["sources"][:15]) + "\n\n"
    if credits:
        desc += "Images\n" + "\n".join(f"- {c}" for c in credits[:25]) + "\n\n"
    if channel == "money":
        desc += "This video is for education and entertainment only. It is not financial advice.\n"
    if short:
        desc = plan.get("description", "").strip() + "\n\n" + ("Full story: {LONG_URL}\n\n" if plan.get("teaser") else "") + " ".join(plan.get("hashtags", ["#shorts"]))
    meta = {"title": plan["title"][:100], "description": desc[:4900], "tags": plan.get("tags", [])[:15],
            "categoryId": "27", "duration": at / FPS}
    json.dump(meta, open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("done:", job)


if __name__ == "__main__":
    main()
