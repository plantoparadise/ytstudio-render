"""plan.json -> voice per scene -> Remotion render -> thumbnail -> upload metadata.
Usage: python tools/build.py <channel> <job_dir>
Outputs in job_dir: video.mp4, thumb.png, meta.json
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
try:  # Kokoro/images are only needed by the documentary pipeline
    import voice  # noqa: E402
    import images  # noqa: E402
except ImportError:
    voice = images = None

FPS = 30
OVER = 10  # scene overlap for transitions (matches Root.tsx)
TAIL = 6  # frames of breathing room after each line


def npx(*args):
    subprocess.run(["npx", "remotion", *args], cwd=os.path.join(ROOT, "video"), check=True, shell=os.name == "nt")


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


def mouth(wav):
    """Loudness per video frame, 0..1: opens the speaker's mouth."""
    import numpy as np, soundfile as sf
    x, sr = sf.read(wav); n = sr // FPS
    r = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)])
    r = np.clip(r / (np.percentile(r, 92) + 1e-6), 0, 1)
    return [round(float(v), 2) if v > 0.12 else 0 for v in r]


def story(channel, job, plan):
    """Cartoon story Short: voice each beat tight (no long pads), render the Story composition."""
    jid = os.path.basename(job); ch = plan["cfg"]
    pub = os.path.join(ROOT, "video", "public", "jobs", jid); os.makedirs(pub, exist_ok=True)
    sfx = os.path.join(ROOT, "video", "public", "sfx")
    if not os.path.exists(os.path.join(sfx, "whoosh.wav")):
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "sfx.py"), sfx], check=True)
    music = os.path.join(ROOT, "video", "public", "music", f"{channel}.wav")
    if not os.path.exists(music) and not plan.get("song"):
        os.makedirs(os.path.dirname(music), exist_ok=True)
        cmd = ["lofi.py", music, "60"] if plan["kind"] == "toon" else ["music.py", channel, music]
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", cmd[0]), *cmd[1:]], check=True)
    beats, at = [], 0
    for i, b in enumerate(plan["beats"]):
        b = dict(b); wav = os.path.join(pub, f"{i:03d}.wav")
        vo, sp = ch.get("cast", {}).get(b.get("by"), (ch["voice"], ch.get("speed", 1.15)))
        sec = voice.say(b["say"], vo, sp, wav, lead=0.04, tail=0.12, trim=True)
        if plan["kind"] == "lab" or plan["kind"] in ("toon", "atlas") and b.get("by"):
            b["amp"] = mouth(wav)
        b["audio"] = f"jobs/{jid}/{i:03d}.wav"
        b["vo"] = int(sec * FPS)
        b["dur"] = int((sec + float(b.pop("hold", 0))) * FPS) + 2
        for s in b.get("sfx", []) if plan["kind"] in ("toon", "atlas", "lab") else []:
            s.setdefault("at", 0)
            if isinstance(s["at"], float): s["at"] = int(s["at"] * b["dur"])
        if b.get("still") and beats: b["still"] = beats[-1]["dur"]  # paused copy of the shot before
        at += b["dur"]; beats.append(b)
    print(f"duration {at / FPS:.1f}s")
    pp = os.path.join(job, "props.json")
    json.dump({"channel": channel, "format": plan.get("lab", ""), "cast": plan.get("cast", {}), "beats": beats, "music": f"songs/{plan['song']}.mp3" if plan.get("song") else f"music/{channel}.wav", **({"hook": plan["hook"]} if plan.get("hook") else {})}, open(pp, "w", encoding="utf-8"))
    if "--prepare" in sys.argv:
        return
    if plan["kind"] in ("toon", "atlas", "lab"):
        npx("render", "Lab" if plan["kind"] == "lab" else "Atlas" if plan["kind"] == "atlas" else "ToonShort" if plan.get("format") == "short" else "Toon", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=100%")
        v, raw = os.path.join(job, "video.mp4"), os.path.join(job, "raw.mp4"); os.replace(v, raw)  # YouTube loudness
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", v], check=True); os.remove(raw)
    elif plan["kind"] == "explainer":
        npx("render", "Explainer", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=100%")
    elif plan["kind"] in ("toy", "whatif"):  # WebGL: software GL on the CI runner
        npx("render", "ToyStory" if plan["kind"] == "toy" else "WhatIf", os.path.join(job, "video.mp4"), f"--props={pp}", "--gl=swangle", "--concurrency=2")
    else:
        npx("render", "Story", os.path.join(job, "video.mp4"), f"--props={pp}", "--concurrency=100%")
    desc = plan.get("description", "").strip() + "\n\n" + " ".join(plan.get("hashtags", ["#shorts"]))
    if any(b.get("chapter") for b in beats):  # YouTube chapters, from the real length of the voice
        t, ch_ = 0, []
        for b in beats:
            if b.get("chapter"): ch_.append(f"{ts(t / FPS)} {b['chapter']}")
            t += b["dur"]
        desc = plan.get("description", "").strip() + "\n\n" + "\n".join(ch_) + "\n\n" + " ".join(plan.get("hashtags", []))
    if plan["kind"] == "toon" and plan.get("format") != "short":
        tp = os.path.join(job, "thumb_props.json"); json.dump(plan.get("thumb") or {}, open(tp, "w", encoding="utf-8"))
        npx("still", "ToonThumb", os.path.join(job, "thumb.jpg"), f"--props={tp}", "--image-format=jpeg", "--jpeg-quality=92")
    if plan["kind"] == "lab":
        tp = os.path.join(job, "thumb_props.json"); json.dump({**(plan.get("thumb") or {}), "format": plan["lab"]}, open(tp, "w", encoding="utf-8"))
        npx("still", "LabThumb", os.path.join(job, "thumb.jpg"), f"--props={tp}", "--image-format=jpeg", "--jpeg-quality=92")
    own = plan["kind"] in ("toon", "lab")  # 2D videos: long, with their own full description
    json.dump({"title": plan["title"][:100], "format": plan.get("format") or ("long" if own else "short"), "toon": own, **({"platforms": plan["platforms"]} if plan.get("platforms") else {}), "description": desc[:4900], "tags": plan.get("tags", [])[:15], "categoryId": "27", "ai": not own, "duration": at / FPS},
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
    open(os.path.join(ROOT, "video", "src", "scene3d", "job.js"), "w").write(f"export {{ createScene }} from './library/{plan['scene']}.js';\n")  # re-export: library scenes import ../story kits
    tm = json.load(open(os.path.join(pub, "timings.json"), encoding="utf-8"))
    pp = os.path.join(job, "props.json")
    props = {"timings": tm, "audio": f"jobs/{jid}/vo.mp3", "tail": plan.get("tail", 0.8), "qaStrict": plan.get("qaStrict", True)}
    if plan.get("captionStyle"):
        props["captionStyle"] = plan["captionStyle"]
    if plan.get("music") == "phonk":  # original synthesized beat, no Content ID
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "phonk.py"), os.path.join(pub, "music.wav"), str(tm["duration"] + 3), str(plan.get("seed", 7))], check=True)
        props["music"] = f"jobs/{jid}/music.wav"
    json.dump(props, open(pp, "w", encoding="utf-8"))
    npx("render", "Scene3D", os.path.join(job, "video.mp4"), f"--props={pp}", "--gl=swangle", "--concurrency=2")
    desc = plan.get("description", "").strip() + "\n\n" + " ".join(plan.get("hashtags", ["#shorts"]))
    json.dump({"title": plan["title"][:100], "description": desc[:4900], "tags": plan.get("tags", [])[:15], "categoryId": "24", "duration": tm["duration"]},
              open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("done:", job)


def _anchor(v, tm):
    """Cue time from a number or an anchor: 'w:NOW-0.12' (word start), 's5+0.12' / 's5e' (segment start/end), 'end'."""
    if isinstance(v, (int, float)):
        return float(v)
    import re
    m = re.match(r"^(w:([^+-]+)|s(\d+)(e?)|end)([+-][\d.]+)?$", v)
    if not m:
        raise ValueError(f"bad cue anchor {v}")
    if m.group(2):
        clean = [re.sub(r"[^\w']", "", w) for w in tm["words"]]  # Gemini timings keep punctuation ("NOW.")
        t = tm["times"][clean.index(m.group(2))][0]
    elif m.group(3):
        sg = tm["segments"][int(m.group(3))]; t = sg["t1"] if m.group(4) else sg["t0"]
    else:
        t = tm["duration"]
    return t + float(m.group(5) or 0)


def scene_prepare(job, plan):
    """Hand-made scene job (kind scene3d) for the parallel GitHub render: voice + props + music + sfx + meta."""
    jid = os.path.basename(job)
    pub = os.path.join(ROOT, "video", "public", "jobs", jid); os.makedirs(pub, exist_ok=True)
    segs = os.path.join(job, "segments.json")
    json.dump(plan["segments"], open(segs, "w", encoding="utf-8"))
    if not os.path.exists(os.path.join(pub, "timings.json")):
        if plan.get("voices") == "gemini":  # per-character Gemini TTS, Whisper-checked, Edge fallback per line
            subprocess.run([sys.executable, os.path.join(ROOT, "tools", "gemini_voice.py"), segs, pub, "--cast"], check=True)
        else:
            subprocess.run([sys.executable, os.path.join(ROOT, "tools", "edge_voice.py"), segs, pub,
                            plan.get("voice", "en-US-AndrewNeural"), plan.get("rate", "+4%")], check=True)
    open(os.path.join(ROOT, "video", "src", "scene3d", "job.js"), "w").write(f"export {{ createScene }} from './library/{plan['scene']}.js';\n")
    tm = json.load(open(os.path.join(pub, "timings.json"), encoding="utf-8"))
    props = {"timings": tm, "audio": f"jobs/{jid}/vo.mp3", "tail": plan.get("tail", 0.8), "captionStyle": plan.get("captionStyle", "serif"),
             "captions": plan.get("captions", True)}
    if plan.get("endCard"):  # e.g. last chapter of a long episode: "SUBSCRIBE FOR EPISODE 2"
        props.update(endCard=plan["endCard"], endCardSub=plan.get("endCardSub", ""), tail=max(props["tail"], 3.0))
    seed = plan.get("seed") or sum(map(ord, jid)) % 97 + 1
    mus = os.path.join(pub, "music.wav")
    if plan.get("music") == "aura":  # dark choir + bells + 808, drops on the power moment
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "aura.py"), mus, str(tm["duration"] + 4), str(seed), str(_anchor(plan.get("drop", "end-6"), tm))], check=True)
        lo, hi = 0.2, 0.38  # reference: music ~3.5 dB under the voice, ducks ~5 dB while someone talks
    elif plan.get("music") == "titan":  # aura-walk Shorts: muffled intro -> drop -> stare-down silence -> second drop
        mm = plan.get("musicMap", {})
        at = [_anchor(mm[k], tm) if k in mm else -1.0 for k in ("drop", "quiet", "drop2")]
        if at[0] < 0:
            at[0] = _anchor(plan.get("drop", "end-6"), tm)
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "titan_beat.py"), mus, str(tm["duration"] + 4), str(seed)] + [str(v) for v in at], check=True)
        lo, hi = 0.36, 1.0; props["loud"] = plan.get("loud", -10.0)  # the beat IS the video: loud master
    elif plan.get("music") == "fun":  # wordless relatable Shorts: light beat, "mood", optional "turn": [anchor, mood]
        turn = plan.get("turn")
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "fun_beat.py"), mus, str(tm["duration"] + 4), str(seed), plan.get("mood", "fun")] + ([str(_anchor(turn[0], tm)), turn[1]] if turn else []), check=True)
        lo, hi = 0.2, 0.5
    elif plan.get("music") == "song" and plan.get("songs"):  # two songs that fight: cute and small / huge and loud, cut on every label change (half of the joke in "How parents see it / How I see it")
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "song_cuts.py"), mus, str(tm["duration"] + 4), json.dumps([[_anchor(c[0], tm), *c[1:]] for c in plan["songs"]])], check=True)
        lo, hi = 0.1, 0.1; props["mix"] = "fx"; props["musicDb"] = plan.get("musicDb", -15.0); props["cuts"] = True
    elif plan.get("music") == "song":  # wordless Shorts: a real public-domain song (video/public/songs), optional "turn": [anchor, other song]
        song = lambda s: os.path.join(ROOT, "video", "public", "songs", s + ".mp3")
        end, turn = tm["duration"] + 4, plan.get("turn"); at = _anchor(turn[0], tm) if turn else end
        cmd = ["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-i", song(plan["song"])] + (["-stream_loop", "-1", "-i", song(turn[1])] if turn else [])
        flt = f"[0]atrim=0:{at:.3f},afade=t=out:st={max(0, at - 0.15):.3f}:d=0.15[a]" + (f";[1]atrim=0:{end - at:.3f},asetpts=N/SR/TB[b];[a][b]concat=n=2:v=0:a=1[o]" if turn else ";[a]anull[o]")
        subprocess.run(cmd + ["-filter_complex", flt, "-map", "[o]", "-ar", "48000", mus], check=True)
        lo, hi = 0.1, 0.1; props["mix"] = "fx"
    else:
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "phonk.py"), mus, str(tm["duration"] + 4), str(seed)], check=True)
        lo, hi = 0.03, 0.06
    props.update(music=f"jobs/{jid}/music.wav", musicLow=plan.get("musicLow", lo), musicHigh=plan.get("musicHigh", hi))
    cues = []
    for t, name, g in plan.get("sfx", []):  # director cues with anchors; cut/muffle may give an END anchor instead of a duration
        t0 = _anchor(t, tm)
        if name in ("cut", "muffle") and isinstance(g, str):
            g = _anchor(g, tm) - t0
        cues.append([round(t0, 3), name, g])
    if plan.get("music") == "titan" and len([c for c in cues if c[1] not in ("cut", "muffle")]) > 12:  # owner rule: few sounds, the right ones
        raise SystemExit(f"too many sound effects ({len(cues)}): keep the 10 best, one per visible action")
    if plan.get("labels"):  # text that stays on screen: [{"from": anchor, "to": anchor, "text": "...", "color": "red"} or {"steps": [...], "on": 1}]
        end = tm["duration"] + plan.get("tail", 0.8)
        props["labels"] = [{**l, "t0": round(_anchor(l.get("from", 0), tm), 3), "t1": round(_anchor(l["to"], tm) if "to" in l else end + 1, 3)} for l in plan["labels"]]
    if plan.get("format") == "short" and plan.get("channel") == "hussly" and plan.get("cta", True):  # owner rule 2026-12-22: every Short ends with a subscribe button (over the moving picture, so it still loops)
        props["cta"] = round(tm["duration"] + props["tail"] - float(plan.get("ctaSeconds", 1.9)), 3); cues.append([round(props["cta"] + 0.95, 3), "ding", 0.3])
    if plan.get("calls"):  # announcer + reactions over the picture: [[anchor, "One second!", who?], ...] -> <pub>/calls/{vo.mp3,timings.json}
        cd = os.path.join(pub, "calls"); cs = [{"say": c[1], "who": c[2] if len(c) > 2 else "announcer"} for c in plan["calls"]]
        ct = os.path.join(cd, "timings.json"); have = [(s["text"], s.get("who")) for s in json.load(open(ct, encoding="utf-8"))["segments"]] if os.path.exists(ct) else None
        if have != [(c["say"], c["who"]) for c in cs]:
            cp = os.path.join(job, "calls.json"); json.dump(cs, open(cp, "w", encoding="utf-8"))
            from voice_check import odd_calls
            for i in range(3):  # the announcer talks like a normal person: no falsetto, no stretched words
                subprocess.run([sys.executable, os.path.join(ROOT, "tools", "gemini_voice.py"), cp, cd, "--cast"], check=True)
                odd = odd_calls(cd)
                if not odd: break
                print("announcer sounds strange:", odd)
                if i < 2: os.remove(ct)
        props["callsFile"] = f"jobs/{jid}/calls/vo.mp3"
        props["calls"] = [[round(_anchor(c[0], tm), 3), s["t0"], s["t1"], "narrator" if s["who"] in ("announcer", "say") else "reaction"] for c, s in zip(plan["calls"], json.load(open(ct, encoding="utf-8"))["segments"])]
        import numpy as np  # how open the mouth is per frame, from the real voice: scenes use callMouth() of story/talk.js
        cv = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(cd, "vo.mp3"), "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
        def lips(a, b):
            x = cv[int(a * 24000):int(b * 24000)]; r = np.sqrt([np.mean(x[i:i + 800] ** 2) + 1e-12 for i in range(0, len(x), 800)]); r = r / (np.percentile(r[r > r.max() * 0.1], 85) + 1e-9)
            on = np.where(r > 0.1)[0]; return [round(float(min(1, v)), 2) for v in r[:on[-1] + 1]], int(on[0])
        props["timings"]["calls"] = [[c[0], *lips(c[1], c[2])] for c in props["calls"]]
    if plan.get("music") in ("fun", "song") and len([c for c in cues if c[1] not in ("cut", "muffle")]) > max(20, tm["duration"] * 0.8):
        raise SystemExit(f"too many sound effects ({len(cues)}): keep 20 at most (longer Shorts: 0.8 per second), one per visible action")
    props["sfx"] = cues
    missing = [c[1] for c in cues if c[1].startswith("real/") and not os.path.exists(os.path.join(ROOT, "video", "public", "sfx", c[1] + ".mp3"))]
    if missing: raise SystemExit(f"these sounds do not exist: {missing}")
    props["ambience"] = plan.get("ambience", 0.05)
    pp = os.path.join(job, "props.json")
    json.dump(props, open(pp, "w", encoding="utf-8"))
    dur = tm["duration"] + props["tail"]
    desc = plan.get("description", "").strip() + "\n\n" + " ".join(plan.get("hashtags", ["#shorts"]))
    json.dump({"title": plan["title"][:100], "description": desc[:4900], "tags": plan.get("tags", ["hussly", "in this town", "roblox story", "animation", "story"])[:15],
               "categoryId": "24", "duration": dur, "format": plan.get("format", "short"), "series": plan.get("series") or {},
               "caption": plan.get("caption", plan.get("description", ""))},
              open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    return plan.get("comp", "Scene3D"), pp, dur


def hussly_prepare(job, plan):
    """Hussly story job: writer script -> voice + timings + render props. Returns (composition, props path, duration)."""
    import shutil
    jid = os.path.basename(job)
    pub = os.path.join(ROOT, "video", "public", "jobs", jid); os.makedirs(pub, exist_ok=True)
    segs = []
    for b in plan["beats"]:
        segs.append({"say": b["say"]})
        if b.get("huss") in ("single", "double"):
            segs.append({"huss": b["huss"]})
    sp = os.path.join(job, "segments.json")
    json.dump(segs, open(sp, "w", encoding="utf-8"))
    if not os.path.exists(os.path.join(pub, "timings.json")):
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "edge_voice.py"), sp, pub, "en-US-AndrewNeural", "+4%"], check=True)
    open(os.path.join(ROOT, "video", "src", "scene3d", "job.js"), "w").write("export { createScene } from './story/engine.js';\n")
    tm = json.load(open(os.path.join(pub, "timings.json"), encoding="utf-8"))
    long = plan["format"] == "long"
    ser = plan.get("series") or {}
    props = {"timings": tm, "audio": f"jobs/{jid}/vo.mp3", "qaStrict": True, "plan": plan, "tail": 0.8}
    if ser.get("part") and ser.get("part", 1) < ser.get("of", 1):
        props["tail"] = 3.0
        props["endCard"] = f"PART {ser['part'] + 1} TOMORROW"
        props["endCardSub"] = "SUBSCRIBE" if long else "FOLLOW"
    if not long:  # Shorts: our own drift-phonk beat (synthesized, never claimed); a different variation per video
        seed = sum(map(ord, jid)) % 97 + 1
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "phonk.py"), os.path.join(pub, "music.wav"), str(tm["duration"] + 4), str(seed)], check=True)
        props.update(music=f"jobs/{jid}/music.wav", musicLow=0.025, musicHigh=0.05)  # beat is ~9 dB hotter than a mastered song
    else:  # long videos: our own beat, no Content ID claim on the money video
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "lofi.py" if os.path.exists(os.path.join(ROOT, "tools", "lofi.py")) else "phonk.py"),
                        os.path.join(pub, "music.wav"), str(tm["duration"] + 4)], check=True)
        props.update(music=f"jobs/{jid}/music.wav", musicLow=0.06, musicHigh=0.13)
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import hussly_sfx  # signature sound design (whoosh/boom/heartbeat/riser+hit), director cues win if given
    props["sfx"] = plan.get("sfx") or hussly_sfx.auto_cues(plan, tm, tm["duration"] + 0.25 if props.get("endCard") else tm["duration"] - 0.4)
    pp = os.path.join(job, "props.json")
    json.dump(props, open(pp, "w", encoding="utf-8"))
    return ("Scene3DLong" if long else "Scene3D"), pp, tm["duration"] + props["tail"]


def hussly_thumb(job, plan, gl="swangle"):
    """Long-video thumbnail: one 3D frame of the writer's thumbnail idea + big text -> thumb.jpg (1920x1080)."""
    th = plan.get("thumbnail") or {}
    beat = {"say": "", "loc": th.get("loc") or plan["beats"][-1]["loc"], "shot": "close" if th.get("who") else "wide",
            "who": th.get("who") or ["me"], "do": "scared" if th.get("face") in ("scared", "panic", "shock") else "point",
            "face": th.get("face") or "shock", "props": th.get("props") or []}
    tp = {"timings": {"words": [], "times": [], "duration": 1.0, "segments": [{"kind": "say", "t0": 0, "t1": 1}], "hussBeats": []},
          "audio": "", "captions": False, "qaStrict": False, "tail": 0.5, "thumbText": th.get("text", ""),
          "plan": {"beats": [beat], "cast": plan.get("cast", []), "time": plan.get("time", "day")}}
    pp = os.path.join(job, "thumb_props.json"); json.dump(tp, open(pp, "w", encoding="utf-8"))
    npx("still", "Scene3DLong", os.path.join(job, "thumb.jpg"), f"--props={pp}", "--frame=20", f"--gl={gl}", "--image-format=jpeg", "--jpeg-quality=90")


def hussly_meta(job, plan, dur):
    ser = plan.get("series") or {}
    chap = ""
    if plan["format"] == "long" and plan.get("chapters"):
        tm = json.load(open(os.path.join(ROOT, "video", "public", "jobs", os.path.basename(job), "timings.json"), encoding="utf-8"))
        says = [s for s in tm["segments"] if s["kind"] == "say"]
        rows = []
        for c in plan["chapters"]:
            t = 0 if not rows else int(says[min(c.get("beat", 0), len(says) - 1)]["t0"])
            rows.append(f"{t // 60}:{t % 60:02d} {c['title']}")
        chap = "\n\n" + "\n".join(rows)
    desc = (plan.get("caption", "") + chap).strip()
    json.dump({"title": plan["title"][:100], "description": desc[:4900], "tags": ["hussly", "in this town", "roblox story", "animation", "story"],
               "categoryId": "1" if plan["format"] == "long" else "24", "duration": dur, "format": plan["format"], "series": ser,
               "caption": plan.get("caption", "")},
              open(os.path.join(job, "meta.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)


def hussly(job, plan, frames=None, out=None):
    comp, pp, dur = hussly_prepare(job, plan)
    args = ["render", comp, out or os.path.join(job, "video.mp4"), f"--props={pp}", "--gl=swangle", "--concurrency=2"]
    if frames:
        args.append(f"--frames={frames}")
    npx(*args)
    hussly_meta(job, plan, dur)
    if plan["format"] == "long":
        hussly_thumb(job, plan)
    print("done:", job)


def main():
    channel, job = sys.argv[1], os.path.abspath(sys.argv[2])
    plan = json.load(open(os.path.join(job, "plan.json"), encoding="utf-8"))
    if plan.get("kind") != "lab" and (channel == "hussly" or plan.get("format") in ("mystery", "long", "chain", "loop", "rule")):
        frames = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--frames=")), None)
        out = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--out=")), None)
        if "--prepare" in sys.argv:  # CI: voice + props + meta (+ thumbnail), then chunks render in parallel
            if plan.get("kind") == "scene3d":  # hand-made scene (library/<scene>.js)
                comp, pp, dur = scene_prepare(job, plan)
            else:
                comp, pp, dur = hussly_prepare(job, plan)
                hussly_meta(job, plan, dur)
                if plan["format"] == "long" and "--no-thumb" not in sys.argv:
                    hussly_thumb(job, plan)
            frames = int(round(dur * 30)); size = plan.get("chunk", 120) if plan.get("kind") == "scene3d" else 600  # Shorts: many small chunks run at once  # ~1 s/frame with bloom: 600-frame chunks finish in ~10 min on parallel runners
            chunks = [f"{a}-{min(frames, a + size) - 1}" for a in range(0, frames, size)]
            json.dump({"comp": comp, "props": os.path.relpath(pp, ROOT).replace(os.sep, "/"), "frames": frames, "chunks": chunks},
                      open(os.path.join(job, "render.json"), "w"))
            print(json.dumps({"comp": comp, "frames": frames, "chunks": chunks})); return
        return hussly(job, plan, frames, out)
    if plan.get("kind") == "scene3d":
        return scene3d(channel, job, plan)
    if plan.get("kind") in ("story", "toy", "whatif", "explainer", "toon", "atlas", "lab"):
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
