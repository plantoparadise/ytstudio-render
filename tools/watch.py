"""Gemini (free) watches a finished or draft Short with sound, like a viewer who never saw the script, and lists its mistakes.
  python tools/watch.py <video.mp4> <queue.json> [out.json]
The director cannot hear and only sees stills, so this is the only look at movement + sound + story together.
Never blocks anything by itself: no quota / no answer = {} .
"""
import base64, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite"]
ROUNDS = 5
PROMPT = """You are the last quality check of a professional animation channel. Watch this vertical Roblox-style Short with sound, second by second.
It is stylised on purpose: blocky toy people, square hands, blank side of heads, a hero whose mouth is hidden by a mask, very short captions word by word, flashes and black-and-white impact frames of 2-3 frames, slow motion, loud bass music. None of these is a mistake.

First, before reading on, answer for yourself: what happened in this story?
Script (spoken lines, [pause] = pictures and music only):
%s

Report only REAL mistakes that a normal viewer would notice, with the exact second:
- picture: a head or face cut off or covered, a character with his back to us while he matters, a shot of only a dark shape or empty ground, something floating, sinking into or passing through something else, a prop that jumps, vanishes or is missing, text over text, text cut off, flicker, a pose or face that contradicts the line, the wrong character on screen while someone speaks.
- picture, the owner hates these: fingers or a small extra hand on a blocky person (only the masked hero and a muscular giant have real hands), a body that leaves its legs, an old mark (goo, soot, crumbs) still on the face when the next step starts, a big word behind the top caption, a prop or hand that jumps between two frames.
- sound: a word cut off, mumbled or drowned by music, a wrong word, a voice that does not fit or changes, a sound without a visible cause, a big visible hit without sound, a sudden click or hole.
- story: a moment nobody would understand.
Severity 3 = everybody notices and it looks broken, 2 = many notice, 1 = detail. Do not invent mistakes to fill the list: an empty list is a good answer.

Return JSON only:
{"understood": "the story in one sentence as a first-time viewer", "mistakes": [{"t": 12.5, "kind": "picture|sound|story", "severity": 1, "what": "..."}],
 "hook": 1-10, "script": 1-10, "ending": 1-10, "ending_why": "did you see it coming? does it pay off the first line? what would make it unforgettable?", "best_line": "...", "weakest_line": "..."}"""

DRAFT = "\n\nThis file is a small draft with only 2 pictures per second: choppy movement, low resolution and very short flashes that are missing are NOT mistakes."


def lines(plan):
    if plan.get("story"):  # wordless Short: nobody speaks, a label stays on screen
        return "NO STORY NARRATION IN THIS SHORT, that is on purpose. An announcer calls the steps and the character makes short reactions: " + " / ".join(c[1] for c in plan.get("calls", [])) + ". A missing, unclear or badly timed one is a mistake, and so is an action without a sound or music that covers them. One text label stays at the top on purpose. What should happen:\n" + "\n".join(plan["story"])
    return "\n".join(f"{s.get('who', 'narrator')}: {s['say']}" if "say" in s else f"[pause {s.get('pause')} s]" for s in plan["segments"])


def key():
    from gemini_voice import key as k
    return k()


def watch(video, plan, draft=False):
    try:
        k = key()
        if not k:
            raise RuntimeError("no Gemini key")
        small = os.path.join(tempfile.mkdtemp(), "s.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", "scale=480:-2", "-c:v", "libx264", "-crf", "26", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", small], check=True)
        body = {"contents": [{"parts": [{"inline_data": {"mime_type": "video/mp4", "data": base64.b64encode(open(small, "rb").read()).decode()}, "video_metadata": {"fps": 4}},
                                        {"text": PROMPT % lines(plan) + (DRAFT if draft else "")}]}],
                "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}}
        dead = set()
        for i in range(ROUNDS):  # a busy model (503) = the next one at once, then a pause
            for m in [m for m in MODELS if m not in dead]:
                try:
                    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", json.dumps(body).encode(), {"content-type": "application/json", "x-goog-api-key": k})
                    d = json.load(urllib.request.urlopen(r, timeout=110))
                    out = json.loads(re.search(r"\{.*\}", "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"] if not p.get("thought")), re.S).group(0))
                    out["mistakes"] = [x for x in out.get("mistakes") or [] if isinstance(x, dict) and x.get("what")]
                    out["model"] = m
                    return out
                except urllib.error.HTTPError as e:
                    print(f"  watch {m}: HTTP {e.code} {e.read()[:300]!r}", flush=True)
                    if e.code in (400, 403, 404, 429):
                        dead.add(m)
                except (ValueError, AttributeError, KeyError, OSError) as e:
                    print(f"  watch {m}: {type(e).__name__} {str(e)[:120]}", flush=True)
            if len(dead) == len(MODELS):
                break
            time.sleep(20 * (i + 1))
    except Exception as e:
        print(f"  watch failed: {type(e).__name__} {str(e)[:200]}", flush=True)
    return {}


def report(w):
    rows = [f"- {x.get('t')} s, {x.get('kind')}, severity {x.get('severity')}: {x['what']}" for x in sorted(w["mistakes"], key=lambda x: -int(x.get("severity") or 1))]
    return (f"What a first-time viewer understood: {w.get('understood')}\nHook {w.get('hook')}/10, script {w.get('script')}/10, ending {w.get('ending')}/10: {w.get('ending_why')}\n"
            f"Best line: {w.get('best_line')} | weakest line: {w.get('weakest_line')}\nMistakes:\n" + ("\n".join(rows) or "- none"))


if __name__ == "__main__":
    w = watch(sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8")))
    print(report(w) if w else "no answer")
    if len(sys.argv) > 3:
        json.dump(w, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
