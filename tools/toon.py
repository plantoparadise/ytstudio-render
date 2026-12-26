"""Compact shot script -> queue/<job>.json for the 2D cartoon player.  python tools/toon.py toon/<name>.txt <job>
Lines:  =place [night] [day=DAY_3]      new place          !grow 0.95   hero size from here on
        SPEAKER: text | camera | cast | flags     (no SPEAKER = narrator; empty cast = same cast as the shot before)
Camera: w wide, w2 closer wide, m700 medium on x, c700 close on the head nearest x, i700,640[,z] on a point
Cast:   name@x[,y][*size][:mood[/mood2]][:act][:turn][+heldItem[=text]][>x2] ; ! stays alive in frozen time ; ^ drawn in front
        #item[=text]@x,y[*size][~angle] ; crowd:N@x1-x2[,y][:mood]      (_ = space)
Flags:  F[.4] freeze from 40% of the shot, T[.5] unfreeze, H0.6 extra silence, S<sfx>[.3], shake, mute
"""
import datetime as dt, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

KID = {"hero": .82, "friend": .82, "bully": .9, "sister": .62, "girl": .82}
MOODS = "neutral chill smug happy shock scared angry sad".split()
VOICES = {"friend": ["am_puck", 1.12], "bully": ["am_fenrir", 1.1], "mom": ["af_sarah", 1.08], "sister": ["af_sky", 1.12], "grandma": ["bf_emma", .95],
          "teacher": ["af_kore", 1.08], "doctor": ["bm_george", 1.0], "farmer": ["am_puck", 1.2], "shark": ["am_onyx", 1.0], "fish": ["af_nicole", 1.0], "mayor": ["bm_lewis", 1.05], "cop": ["am_adam", 1.08], "girl": ["af_heart", 1.12], "driver": ["am_eric", 1.05], "shopkeeper": ["am_liam", 1.08], "hero": ["am_echo", 1.08], "news": ["af_bella", 1.12]}


# thumbnail layouts: name -> working example (all rendered and checked). A layout may not come back within 4 videos.
THUMB_LAYOUTS = {
    "duo": dict(a="“who paused", b="her?!”", place="class", cast="hero@430,1700*2.7:smug:snap:.45! teacher@1440,1640*2.5:shock:panic:-.5 #pause@900,690*1.2!"),
    "split": dict(a="DAY 1", b="DAY 30", place="bedroom", place2="beach", cast="hero@470,1330*2.1:sad:sad", cast2="hero@1450,1330*2.1:smug:cheer #medal@1190,520*1.7"),
    "tiny": dict(a="it's still", b="growing..", place="street", cast="sister@1250,1500*2.9:happy:hips:-.4 hero@420,900*.85:scared:panic:.8!"),
    "face": dict(a="day 3..", b="no sleep", color="#5b2bd9", cast="hero@1330,1960*3.7:scared:idle:-.35!"),
    "object": dict(a="don't", b="press it", color="#ff7a1a", cast="#pause@960,470*3.3 hero@250,1290*1.75:shock:point:.6! farmer@1690,1290*1.75:scared:panic:-.6"),
    "crowd": dict(a="they all", b="know", place="hall", cast="crowd:9@60-1860,1080:angry crowd:7@200-1720,1230:shock hero@960,1300*1.5:scared:sad!"),
    "chase": dict(a="RUN", b="FASTER", place="street", cast="bully@1560,1330*2.1:angry:reach:-.6 mayor@1190,930*1.05:angry:panic:-.6 hero@600,1230*1.95:scared:panic:-.7!"),
    "sign": dict(a="", b="", place="kitchen", cast="#sign=DO_NOT@1330,330*2.7~-3 #sign=OPEN@1330,640*2.7~3 hero@480,1560*2.4:smug:point:.4!"),
}


def fit_counts(b):
    """A number over a head is always whole: the camera goes up a little for it, and a number cut by the side of the picture is not shown."""
    q = b["cam"]; keep, up = [], 0
    for a in b["cast"]:
        if a.get("name") == "count":
            x, y = a.get("to") or [a["x"], a["y"]]; k = a.get("s", 1); w = (27 * len(a.get("text", "")) + 12) * k; cut = False
            for cx, cy, z in (q[:3], q[3:]):
                side = x + w - (cx + 960 / z) if x > cx else cx - 960 / z - (x - w)
                if 0 < side: cut = True
                else: up = max(up, cy - 540 / z - (y - 60 * k))
            if cut: continue
        keep.append(a)
    b["cast"] = keep; q[1] -= round(up); q[4] -= round(up)


def old_thumbs(job, n=4):
    """Thumbnails of the last n long videos (newest first)."""
    qs = sorted(f for f in os.listdir(os.path.join(ROOT, "queue")) if re.match(r"tn\d{8}\.json$", f) and f[:-5] != job)[-n:]
    return [json.load(open(os.path.join(ROOT, "queue", f), encoding="utf-8")).get("thumb") or {} for f in reversed(qs)]


def known():
    rd = lambda f: open(os.path.join(ROOT, "video", "src", "toon", f), encoding="utf-8").read()
    pl = rd("Places.tsx"); cut = pl.index("export const Item")
    return {"places": re.findall(r"case '(\w+)'", pl[:cut]) + ["street"], "items": re.findall(r"case '(\w+)'", pl[cut:]),
            "people": ["hero", "farmer", "shark (swims, y 870)", "fish (swims, y 800)"] + re.findall(r"^  (\w+): \{", rd("People.ts"), re.M),
            "acts": sorted(set(re.findall(r"case '(\w+)': return", rd("Player.tsx")))), "moods": MOODS, "voices (NAME: text)": sorted(VOICES),
            "sounds (S<name><volume>)": "whoosh pop ding boom splash rumble siren buzz tick creak paper stamp riser poof snap timestop jet".split()}


SHORT_DAYS = ()  # related Shorts are OFF (owner 2026-12-23: the two normal Shorts get the long video as "Related video" in Studio instead). (0, 2, 4) = long videos of Mon, Wed, Fri; range(7) = daily


def short_id(job):
    return re.sub(r"tn(?=\d{8})", "ts", job) if re.search(r"tn\d{8}", job) else job + "_s"


def short(meta, beats, job):
    """The related vertical Short: the scenes named in "short" of the long script -> queue/<short_id>.json (no new drawing, no new writing)."""
    sh = meta.pop("short", None); d = re.match(r"tn(\d{8})$", job)
    if d and dt.datetime.strptime(d.group(1), "%Y%m%d").weekday() not in SHORT_DAYS: return  # no Short today
    if not sh:
        if d: raise SystemExit('the JSON needs "short" (see TOON.md)')
        return
    norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower()).strip(); says = [norm(b["say"]) for b in beats[:-1]]; out, pos = [], 0
    for a, z in sh["cut"]:
        i = next((k for k in range(pos, len(says)) if says[k].startswith(norm(a))), None)
        j = next((k for k in range(i, len(says)) if says[k].startswith(norm(z))), None) if i is not None else None
        if j is None: raise SystemExit(f"short: cannot find the shots from '{a}' to '{z}' (use the first words of a line, in story order)")
        out += json.loads(json.dumps(beats[i:j + 1])); pos = j + 1
    n = sum(len(b["say"].split()) for b in out)
    if not 70 <= n <= 150: raise SystemExit(f"short: {n} words, it must be 70-150 (25-50 seconds)")
    if len(sh["hook"]) > 44: raise SystemExit("short: hook is longer than 44 characters")
    last = json.loads(json.dumps(out[-1]))
    for k in ("by", "freeze", "thaw", "sfx", "shake"): last.pop(k, None)
    last.update(say="The rest is in the full video.", still=1, hold=1.2, sfx=[dict(n="pop", at=48, v=.35), dict(n="ding", at=52, v=.3)])
    q = dict(title=sh["title"][:100], description=f"Full video on the channel: {meta['title']}", hashtags=["#shorts"] + meta.get("hashtags", []), tags=[], channel="toon", kind="toon", format="short", hook=sh["hook"],
             platforms=["youtube", "facebook"], longJob=job, beats=out + [last], cfg=dict(voice="am_michael", speed=meta.get("speed", 1.12), cast=VOICES))
    json.dump(q, open(os.path.join(ROOT, "queue", short_id(job) + ".json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    print("short:", short_id(job), len(out), "shots", n, "words")


def main(src, job):
    head, body = open(src, encoding="utf-8").read().split("\n---\n", 1)
    meta = json.loads(head); beats = []; place, night, day, grow, cast = "street", False, None, .82, []

    def feet(): return 850 if place in ("street", "fire") else 640 + 22 if place == "bridge" else 930

    def tok(t, i):
        a = {}
        for ch, k in (("!", "free"), ("^", "top")):
            if ch in t: t = t.replace(ch, ""); a[k] = True
        m = re.search(r">(-?\d+)$", t)
        if m: t = t[:m.start()]
        if t.startswith("crowd:"):
            n, x1, x2, y, md = re.match(r"crowd:(\d+)@(-?\d+)-(-?\d+)(?:,(\d+))?(?::(\w+))?", t).groups(); n = int(n)
            return [dict(who="person", name=str(k + i * 5 + len(beats) // 9), x=round(int(x1) + (int(x2) - int(x1)) * k / max(1, n - 1)), y=int(y or feet()) - (k % 2) * 30, s=.95, mood=md or "neutral", turn=((k * 3) % 5 - 2) / 5, **a) for k in range(n)]
        if t.startswith("#"):
            n, txt, x, y, s, r = re.match(r"#(\w+)(?:=([^@]*))?@(-?\d+),(-?\d+)(?:\*([\d.]+))?(?:~(-?\d+))?$", t).groups()
            d = dict(who="item", name=n, x=int(x), y=int(y), s=float(s or 1), rot=int(r or 0), **a)
            if txt: d["text"] = txt.replace("_", " ")
        else:
            hold = re.search(r"\+(\w+)(?:=([^:>]*))?", t)
            if hold: t = t.replace(hold.group(0), "")
            p = t.split(":"); n, x, y, s = re.match(r"(\w+)@(-?\d+)(?:,(-?\d+))?(?:\*([\d.]+))?$", p[0]).groups()
            d = dict(who=n if n in ("hero", "farmer", "shark", "fish") else "person", x=int(x), y=int(y or (870 if n == "shark" else 800 if n == "fish" else feet())), s=float(s or (grow if n == "hero" else KID.get(n, .98))), **a)
            if d["who"] == "person": d["name"] = n
            for q in p[1:]:
                if re.match(r"-?[\d.]+$", q): d["turn"] = float(q); d["look"] = [float(q) * 1.3, 0]
                elif q.split("/")[0] in MOODS:
                    ms = q.split("/"); d["mood"] = ms[0]
                    if len(ms) > 1: d["mood2"] = ms[1]; d["when"] = .5
                else: d["act"] = q
            if hold: d["hold"] = hold.group(1); d["holdT"] = (hold.group(2) or "").replace("_", " "); d.setdefault("act", "holdout")
        if m: d["to"] = [int(m.group(1)), d["y"]]; d["at"] = 6
        return [d]

    K, bad = known(), []
    thumb = meta.get("thumb")
    for k in ("cast", "cast2"):
        if thumb and isinstance(thumb.get(k), str):
            thumb[k] = [d for i, t in enumerate(thumb[k].split()) for d in tok(t, i)]
    if thumb and re.match(r"tn\d{8}$", job):
        lay, before = thumb.get("layout"), old_thumbs(job)
        if lay not in THUMB_LAYOUTS: bad.append(f"thumb: layout must be one of {' '.join(THUMB_LAYOUTS)}")
        used = [t.get("layout", "duo") for t in before]
        if lay in used: bad.append(f"thumb: layout {lay} was used in one of the last 4 videos ({' '.join(used)}), take another one")
        if thumb.get("place") and thumb["place"] in [t.get("place") for t in before[:2]] and lay not in ("face", "object"): bad.append(f"thumb: place {thumb['place']} was in one of the last 2 thumbnails")
        if thumb.get("color") and thumb["color"].lower() in [str(t.get("color")).lower() for t in before]: bad.append("thumb: that background colour was used recently")
        if lay == "split" and not thumb.get("cast2"): bad.append("thumb: split needs cast2 (right half)")
        if any(c["who"] in ("shark", "fish") for k in ("cast", "cast2") for c in thumb.get(k) or []): bad.append("thumb: shark and fish cannot be drawn in thumbnails")
        if len((thumb.get("a", "") + " " + thumb.get("b", "")).split()) > 4: bad.append("thumb: 4 words at most")
    for no, ln in enumerate(body.splitlines(), head.count("\n") + 3):
      try:
        ln = ln.strip()
        if not ln or ln.startswith("//"): continue
        if ln.startswith("!grow"): grow = float(ln.split()[1]); continue
        if ln.startswith("="):
            p = ln[1:].split(); place = p[0]; night = "night" in p; cast = []
            day = next((q[4:].replace("_", " ") for q in p if q.startswith("day=")), None); continue
        f = [x.strip() for x in ln.split("|")] + [""] * 3
        by = re.match(r"([A-Z]{3,10}): ", f[0]); say = f[0][by.end():] if by else f[0]
        if f[2]: cast = [d for i, t in enumerate(f[2].split()) for d in tok(t, i)]
        c = [dict(a) for a in cast]; b = dict(say=say, place=place, cast=c)
        if by: b["by"] = by.group(1).lower()
        if night: b["night"] = True
        if day: b["day"] = day
        for fl in f[3].split():
            if re.match(r"F(\.\d+)?$", fl): b["freeze"] = float(fl[1:] or 0)
            elif re.match(r"T(\.\d+)?$", fl): b["thaw"] = float(fl[1:] or 0); b.setdefault("freeze", 0)
            elif fl == "CTA": b.setdefault("sfx", []).extend([dict(n="pop", at=48, v=.35), dict(n="ding", at=52, v=.3)])
            elif fl[0] == "H": b["hold"] = float(fl[1:])
            elif fl[0] == "S": n, v = re.match(r"S([a-z]+)([\d.]*)", fl).groups(); b.setdefault("sfx", []).append(dict(n=n, at=2, v=float(v or .18)))
            else: b[fl] = True
        if "freeze" in b:
            for a in c:
                if a["who"] == "hero": a["free"] = True
        if b.get("freeze", 0) > 0: b.setdefault("sfx", []).extend([dict(n="snap", at=b["freeze"], v=.45), dict(n="timestop", at=b["freeze"], v=.3)])
        if b.get("thaw", 0) > 0: b.setdefault("sfx", []).append(dict(n="snap", at=b["thaw"], v=.4))
        cam = f[1] or "w"; ppl = [a for a in c if a["who"] != "item"]
        if cam == "w": q = [960, 540, 1.0, 960, 540, 1.07]
        elif cam == "w2": q = [960, 590, 1.22, 960, 600, 1.32]
        elif cam[0] == "i": v = [float(x) for x in cam[1:].split(",")]; z = v[2] if len(v) > 2 else 2.2; q = [v[0], v[1], z, v[0], v[1], z * 1.09]
        else:
            x = int(cam[1:]); a = min(ppl, key=lambda a: abs((a.get("to") or [a["x"]])[0] - x)); h = a["y"] - 376 * a["s"]
            if a.get("act") == "sit": h += 62
            q = [x, h + 95, 1.5, x, h + 85, 1.62] if cam[0] == "m" else [x, h + 14, 2.35, x, h + 8, 2.55]
        if len(beats) % 3 == 2: q = q[3:] + q[:3]  # some shots pull out instead of pushing in
        b["cam"] = q; fit_counts(b); beats.append(b)
        if place not in K["places"]: bad.append(f"line {no}: unknown place {place}")
        for a in c:
            if a["who"] == "item" and a["name"] not in K["items"]: bad.append(f"line {no}: unknown item #{a['name']}")
            if a["who"] == "person" and a["name"] not in K["people"] and not a["name"].isdigit(): bad.append(f"line {no}: unknown person {a['name']}")
            if a.get("act") and a["act"] not in K["acts"] + ["idle"]: bad.append(f"line {no}: unknown act or mood {a['act']}")
        if by and by.group(1).lower() not in VOICES: bad.append(f"line {no}: no voice for {by.group(1)}")
        if len(say.split()) > 26: bad.append(f"line {no}: too long for one shot, split it: {say[:50]}")
      except Exception as e:
        bad.append(f"line {no}: cannot read ({type(e).__name__}: {e}) {ln[:90]}")
    if bad:
        print("\n".join(dict.fromkeys(bad))); raise SystemExit(f"{len(bad)} problems")
    # every video ends the same way: the last shot is paused, SUBSCRIBE appears on it and the narrator says it
    last = json.loads(json.dumps(beats[-1])); x, y, z = last["cam"][3:]
    for a in last["cast"]:
        a.pop("free", None); a["mood"] = a.pop("mood2", a.get("mood", "neutral"))
    for k in ("by", "freeze", "thaw", "sfx", "shake"): last.pop(k, None)
    last["cast"].append(dict(who="item", name="subscribe", x=round(x), y=round(y + 300 / z), s=round(1.5 / z, 3), free=True))
    last.update(say="Subscribe for the next one.", still=1, hold=2.2, cam=[x, y, z, x, y, z], sfx=[dict(n="pop", at=48, v=.35), dict(n="ding", at=52, v=.3)])
    beats.append(last)
    n = sum(len(b["say"].split()) for b in beats)
    if re.match(r"tn\d{8}$", job) and not 1250 <= n <= 1950: raise SystemExit(f"{n} words: the video must be 7-11 minutes, so 1,500 to 1,800 words (1,250-1,950 accepted)")
    short(meta, beats, job)
    meta.update(channel="toon", kind="toon", beats=beats, cfg=dict(voice="am_michael", speed=meta.pop("speed", 1.12), cast=VOICES))
    json.dump(meta, open(os.path.join(ROOT, "queue", job + ".json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    print(job, len(beats), "shots", sum(len(b["say"].split()) for b in beats), "words")


if __name__ == "__main__":
    if sys.argv[1] == "--list":
        for k, v in known().items(): print(f"{k}: {' '.join(dict.fromkeys(v))}")
        print("thumbnail layouts (working examples):")
        for k, v in THUMB_LAYOUTS.items(): print(" ", json.dumps({"layout": k, **v}, ensure_ascii=False))
    elif sys.argv[1] == "--thumbs":  # props of every example, to look at them: node thumbs.mjs
        d = sys.argv[2]; os.makedirs(d, exist_ok=True)
        for k, v in THUMB_LAYOUTS.items():
            src = os.path.join(d, k + ".txt"); open(src, "w", encoding="utf-8").write(json.dumps({"title": k, "thumb": {"layout": k, **v}}) + "\n---\nHi. | w | hero@900\n")
            main(src, "test_thumb"); q = os.path.join(ROOT, "queue", "test_thumb.json")
            json.dump(json.load(open(q, encoding="utf-8"))["thumb"], open(os.path.join(d, k + ".json"), "w", encoding="utf-8")); os.remove(q); os.remove(src)
    else:
        main(*sys.argv[1:3])
