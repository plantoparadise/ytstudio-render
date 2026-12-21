"""Compact shot script -> queue/<job>.json for the 2D cartoon player.  python tools/toon.py toon/<name>.txt <job>
Lines:  =place [night] [day=DAY_3]      new place          !grow 0.95   hero size from here on
        SPEAKER: text | camera | cast | flags     (no SPEAKER = narrator; empty cast = same cast as the shot before)
Camera: w wide, w2 closer wide, m700 medium on x, c700 close on the head nearest x, i700,640[,z] on a point
Cast:   name@x[,y][*size][:mood[/mood2]][:act][:turn][+heldItem[=text]][>x2] ; ! stays alive in frozen time ; ^ drawn in front
        #item[=text]@x,y[*size][~angle] ; crowd:N@x1-x2[,y][:mood]      (_ = space)
Flags:  F[.4] freeze from 40% of the shot, T[.5] unfreeze, H0.6 extra silence, S<sfx>[.3], shake, mute
"""
import json, re, sys

KID = {"hero": .82, "friend": .82, "bully": .9, "sister": .62, "girl": .82}
MOODS = "neutral chill smug happy shock scared angry sad".split()
VOICES = {"friend": ["am_puck", 1.12], "bully": ["am_fenrir", 1.1], "mom": ["af_sarah", 1.08], "sister": ["af_sky", 1.12], "grandma": ["bf_emma", .95],
          "teacher": ["af_kore", 1.08], "doctor": ["bm_george", 1.0], "hero": ["am_echo", 1.08], "news": ["af_bella", 1.12]}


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
            d = dict(who=n if n in ("hero", "farmer") else "person", x=int(x), y=int(y or feet()), s=float(s or (grow if n == "hero" else KID.get(n, .98))), **a)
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

    for ln in body.splitlines():
        ln = ln.strip()
        if not ln or ln.startswith("//"): continue
        if ln.startswith("!grow"): grow = float(ln.split()[1]); continue
        if ln.startswith("="):
            p = ln[1:].split(); place = p[0]; night = "night" in p; cast = []
            day = next((q[4:].replace("_", " ") for q in p if q.startswith("day=")), None); continue
        f = [x.strip() for x in ln.split("|")] + [""] * 3
        by = re.match(r"([A-Z]{3,8}): ", f[0]); say = f[0][by.end():] if by else f[0]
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
        b["cam"] = q; beats.append(b)
    # every video ends the same way: the last shot is paused, SUBSCRIBE appears on it and the narrator says it
    last = json.loads(json.dumps(beats[-1])); x, y, z = last["cam"][3:]
    for a in last["cast"]:
        a.pop("free", None); a["mood"] = a.pop("mood2", a.get("mood", "neutral"))
    for k in ("by", "freeze", "thaw", "sfx", "shake"): last.pop(k, None)
    last["cast"].append(dict(who="item", name="subscribe", x=round(x), y=round(y + 300 / z), s=round(1.5 / z, 3), free=True))
    last.update(say="Subscribe for the next one.", still=1, hold=2.2, cam=[x, y, z, x, y, z], sfx=[dict(n="pop", at=48, v=.35), dict(n="ding", at=52, v=.3)])
    beats.append(last)
    meta.update(channel="toon", kind="toon", beats=beats, cfg=dict(voice="am_michael", speed=meta.pop("speed", 1.12), cast=VOICES))
    json.dump(meta, open(f"queue/{job}.json", "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    print(job, len(beats), "shots", sum(len(b["say"].split()) for b in beats), "words")


main(*sys.argv[1:3])
