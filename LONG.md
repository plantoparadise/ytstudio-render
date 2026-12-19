# Hussly long episode ("What if YOU...")

Hussly's long-form show: second-person survival / "what if" stories, ~10 minutes, 16:9, made in our 3D toy world.
Why this niche: on YouTube (last 90 days) small channels with this exact format get 40x-190x their subscriber count in views
("Zombie Outbreak: What If YOU Were Patient Zero?", "Trapped In Walmart After Closing 1 Year", "What If It Never Stopped Raining for 10 Years?",
"What If You Had Infinite IQ in a Doomsday Bunker?"). The viewer is "you"; on screen "you" are **Hussly** (the kid in the black hoodie).

The episode is made in two phases by separate Claude sessions:
1. **WRITE** (one session): the whole script, split into 6 chapters, + the shared world module.
2. **CHAPTER N** (one session per chapter, in parallel): builds, voices and reviews chapter N as its own hand-made scene.
Then the wrapper renders every chapter and joins them into one video, with a thumbnail, and schedules it.

---------------------------------------------------------------------------------------------------------------------
## Phase WRITE

Write `queue/EID.json`:
```
{ "kind": "episode", "format": "long", "title": "...", "caption": "...", "description": "...", "tags": [...],
  "premise": "...", "thumbnail": {"chapter": 3, "line": 4, "text": "<=4 words, not the title"},
  "chapters": [ {"title": "...", "summary": "...", "sets": "...", "segments": [ {"say": "...", "who": "storyteller"}, ... ]}, x6 ] }
```
and `video/src/scene3d/library/EID/world.js`: shared look for all chapters (exports used by every chapter scene):
`export function makeWorld(THREE, RoundedBoxGeometry, opts)` -> builds the episode's main sets (return named groups the chapters can add/hide),
plus `export const PALETTE`, `export const CAST` (avatarKit specs of recurring characters). Keep it fast (< 30k triangles per set) and well lit.
Copy techniques from `video/src/scene3d/library/hussly_hood.js` (night look, cobblestone canvas textures, houses, lamps) and `../../story/kits.js`.

### Script rules (retention is everything)
- Title: "What If You ..." / "You Have 24 Hours To ..." / "You Wake Up In A Town Where ..." style, <= 60 chars, one concrete impossible situation. No clickbait lies.
- 1400-1650 spoken words total (~10 min). 6 chapters of 230-280 words. One segment = one sentence = one shot (6-14 words; short punchy lines).
- 0:00-0:15 HOOK: restate the title as a vivid image in line 1 ("You wake up, and the sun is gone. Forever."), then the stakes, then a promise
  ("By day 30, you'll find out who turned it off."). No intro, no greetings, no "in this video".
- Second person throughout ("you"). Concrete numbers, days, objects. Every 20-30 s a new escalation or discovery. Rule of 3 discoveries per chapter.
- Each chapter ends on a mini cliffhanger (open loop closed in the next chapter). Chapter 3 ends on a twist that re-frames everything.
- Side characters (max 4) with names and one trait each; they speak short lines with their own voice (`"who"` keys: guard, captain, scared, hero, kid, woman, king, or a new one with `"gvoice"` + `"style"`).
  Narration uses `"who": "storyteller"`. `{"pause": 1.2-2.0}` segments = big visual moments without words (max 2 per chapter).
- Ending (chapter 6): the payoff + a final twist + a one-line tease of a new "what if" (the end card adds SUBSCRIBE).
- Humour beats between tension beats (a side character's running gag). Clean (kid-thriller level): no gore, romance, swearing, politics, religion, real brands/people/games.
- Every sentence must be SHOWABLE in our 3D toy world. Vary sets across chapters (2-4 sets per chapter).
- Do not repeat a premise from the recent list in the prompt.

When done print `WRITE_DONE EID <title>`.

---------------------------------------------------------------------------------------------------------------------
## Phase CHAPTER N

Read `queue/EID.json`, `video/src/scene3d/library/EID/world.js`, `DIRECTOR.md` (same craft rules and review checklist apply) and `hussly_hood.js`.
The wrapper already wrote `queue/EID_cN.json` (segments, comp Scene3DLong, voices, music). You:
1. Add to `queue/EID_cN.json`: `"sfx"` cues (anchors as in DIRECTOR.md; whoosh/swish on cuts, impact/wall on reveals, step on walking, riser before the chapter cliffhanger,
   heartbeat/tick for suspense, `muffle` under whispers), and `"drop"` (anchor of the chapter's biggest moment).
2. Write `video/src/scene3d/library/EID/cN.js` (`createScene` contract as in DIRECTOR.md; import the world: `import { makeWorld, CAST, PALETTE } from './world.js';`).
   16:9 1920x1080: classic cinematic framing (rule of thirds, wide establishing shots, over-shoulder, close-ups). The hero = `createHusslyGLB` (import from `../../story/hero.js`).
   One shot per segment, driven by `timings` (S(i), wordT). Shots change on every segment; slow push-ins on tension, crash zooms on reveals, aerials for scale.
3. Steps (replace EID/N):
```
mkdir -p jobs/EID_cN && cp queue/EID_cN.json jobs/EID_cN/plan.json
python tools/build.py hussly jobs/EID_cN --prepare          # makes the voice (batched Gemini), props, music, sfx
cd video && node stills.mjs ../jobs/EID_cN/props.json ../out/EID_cN_r1 --comp=Scene3DLong --scale=0.3 && cd ..
```
   Review the sheets with the DIRECTOR.md checklist, fix, re-render (`_r2`...), max 5 rounds. Do not change the script text (timings are shared).
4. Print `CHAPTER_DONE EID N` (or `CHAPTER_FAIL EID N <reason>`). Do not commit.
