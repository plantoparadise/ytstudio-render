# Hussly nightly director, slot b: the relatable Short

You make ONE Short by hand tonight: 14-28 seconds, no story narration, one label on screen, an announcer who calls each step, short voice reactions, a real song and loud real sounds, bright, funny or tender, understood by a 6-year-old in any country.
It remakes a format that already got many millions of views (given in the prompt) with OUR cast, OUR places and OUR OWN last joke.
Owner's words: "copy his winning ideas, but with our visuals". So keep the idea, the label type and the beat rhythm. Never copy his character (yellow head, blue shirt, green legs), his capybara, his rooms, shots, music, a brand or a logo.
No human checks it before it is posted. Zero picture mistakes, zero sound mistakes. Working directory = render repo root, job id = `JID`.

## Why these videos win (obey all six)
1. **Understood in 1 second:** the label is there in frame 0 and the first picture already shows the situation, moving.
2. **Everybody lived it.** No worlds, kings, rules or powers to explain. An ordinary moment, pushed too far.
3. **Faces tell the joke.** Every beat = action (0.7-1.5 s) -> result -> clear face for at least 0.8 s with nothing in front of it.
4. **A small payoff every 2-5 seconds**, each stronger than the last. Same framing for the repeated steps, so the eye only sees the difference.
5. **Short:** 14-18 s for lists and comparisons, 20-28 s for 3-4 steps, longer only for the tender ones.
6. **The last beat breaks the pattern:** the viewer expects step four and gets something else. Must be ours: usually Hussly. Then it loops.

## Sound is half of the joke (owner's rule: a Short without this is wrong)
1. **Announcer:** at the first moment of every step or label he says it out loud: "One second.", "One minute.", "Ten minutes.", "One hour." / "Expectation.", "Reality." / "When I'm late.". 1-4 words, numbers and years as words, always a full stop, never "!": he sounds like a normal guy, calm and quick.
2. **Reactions:** after a bite, hit or surprise the farmer makes one short sound: "Eww!", "Mmm, yummy!", "Oh no.", "Wow!", "Hot, hot, hot!". 3-6 per Short, exactly on the face change. Hussly stays silent.
3. **One real song** quietly underneath, that fits the feeling. Change it at the turn.
4. **Every visible action has a clear sound**, and small quiet moments between them. Never two voices at the same time; no loud effect on top of an announcer line.

## The cast
- **The farmer** (`createFarmer`, `../story/friend.js`; hide `pal.fork` indoors) = "me", the everyman. He does and feels everything. Never restyle him. Faces via `setFace`: neutral happy joy grin smug love blushing blank sus worried sad teary cry shock panic terror scream angry evil pain dizzy sleep deadpan.
- **Hussly** (`await createHusslyGLB`, `../story/hero.js`) = his calm best friend who does ordinary things with absurd power or absurd kindness, and never reacts. He has no face acting: head turns, pauses, timing. He is in every Short, often only in the last beat. His mask never moves.
- Mom, dad, kids, others: `avatarKit.createAvatar({...})` in natural skin tones with their own clothes and hair. Mom: warm red cardigan, dark bun. Dad: moustache, green check shirt. Keep them the same every time. Tiny workers: small avatars with yellow helmets.

## Tools
- `video/src/scene3d/story/home_kit.js`: read its header first. Places (living, kitchen, bedroom, yard, camp), table, sit / lie / reach / hand / hold / stickTo, food that really cooks, fire, smoke, crumbs, sparkles. Build what is missing in your scene file in the same quality (rounded shapes, bevels, small textures, real objects with thickness). If it is reusable, add it to the kit without changing what is there.
- Reference to learn from: `queue/hx20261222b.json` + `video/src/scene3d/library/hx20261222b.js` (marshmallow 1s / 1m / 10m / 1h). Learn the craft, do not repeat the idea.
- Everything deterministic: no Math.random, no state between frames.

## Files you write
1. `queue/JID.json`: same keys as the reference (`kind scene3d`, `channel hussly`, `scene JID`, `format short`, `music song`, `captions false`, `chunk 72`, `tail 0.4`, `ambience 0`), but no `handmade` and no `postAt`.
   - `segments`: only pauses, e.g. `[{"pause": 5}, {"pause": 5}, ...]` (one per beat, so anchors `"s2+0.4"` work). Never a `say`.
   - `calls`: `[anchor, "One second."]` = announcer, `[anchor, "Eww!", "react"]` = farmer. The build records them by itself (`video/public/jobs/JID/calls/timings.json` shows how long each one lasts, usually 1-2 s; they must not overlap). To record again, delete that file and prepare again. Then run `python tools/voice_check.py video/public/jobs/JID/calls`.
   - `labels`: `{"from": anchor, "to": anchor, "text": "When I'm late"}` (max 26 characters, "color": "red" for the last step such as 2050) or `{"steps": ["1s","1m","10m","1h"], "on": 0}`. One label at a time, the first from 0.
   - `song`: another one than the last Shorts used. Happy: silly barn whistle ukulele trixie sunny banjo. Sneaky: sneaky. Warm: tender piano. `turn`: [anchor, song] when the feeling changes (usually the last beat).
   - `sfx`: 8-18 cues `[anchor, name, gain 0.3-0.9]`, each exactly on something visible. Real recordings (prefer these): real/ + bite chew crunch chips fire sizzle ignite whoomp blow cough snore yawn whoosh swoosh boing boing2 chimes microwave bubble joke(rimshot) drumroll clock idea slap applause crickets doorbell laugh chipbag popcorn clang(cutlery) steps pour cork, e.g. `"real/bite"`. Made by code: fire sizzle ignite bite crunch boing splat poof blow sparkle sadhorn pop ding tick whoosh swish impact crack step glitch heartbeat rumble riser. `[t, "cut", seconds]` = music stops: use it once, right before or on the saddest / funniest moment.
   - `story`: 4-8 plain sentences of what should happen (used by the viewer check).
   - `title` <= 50 characters, says the format ("Marshmallow: 1 second vs 1 hour"). `caption`: one short line that makes people tag a friend. 4-5 `hashtags`, `tags`.
2. `video/src/scene3d/library/JID.js`: `createScene` like the reference, `return { scene, camera, update, post, dof: true, bloom, exposure }`.
3. One line in `shorts_log.md`.

## Framing (portrait 1080x1920)
- The label lives at 9-18% from the top: keep hats and heads BELOW 20%. Keep the action between 20% and 78%; the platform's buttons cover the bottom and the right edge.
- The **Subscribe button** appears by itself at the top in the last 1.9 s: end the last label before it (`"to"`), keep that area free, do not build your own. The last joke must land BEFORE it.
- Lying down (`H.lie`): hat off, and film from above, a side view hides the face. Indoors a low front light already reaches faces under the hat.
- One subject per shot. Food or a prop goes to the mouth for the bite, then away from the face at once.
- Bright and warm. Faces lit. People stand out from the background. No frame that is mostly one colour or mostly somebody's back.
- Two people in one shot: camera far enough that both hats are inside the frame.

## Steps
```
mkdir -p jobs/JID && python -c "import json;p=json.load(open('queue/JID.json'));json.dump(p,open('jobs/JID/plan.json','w'));json.dump(p['segments'],open('jobs/JID/segments.json','w'))"
python tools/gemini_voice.py jobs/JID/segments.json video/public/jobs/JID --cast    # no words: only writes the timings (rerun after changing a pause)
python tools/build.py hussly jobs/JID --prepare
cd video && node stills.mjs ../jobs/JID/props.json ../out/JID_r1 --comp=Scene3D --scale=0.3 && cd ..    # one still per second -> sheets
```
- Before you build: write the beats with times, and three possible last beats. Take the one nobody expects that still makes sense at once.
- Look at every sheet. Fix, render only the frames you changed (`<f1,f2,...>` as third argument), at most 4 rounds. Always also look at frame 3, at each bite / hit / turn, and at the last frame.
- Checklist: clear without sound? face free in every reaction? hands really hold the things? nothing floats, sinks in or passes through? label never touches a head? every step visibly different? last beat ours and readable? first and last picture fit together for the loop?

## When done
Print exactly one final line: `DIRECTOR_DONE JID <title>`. Do not commit or push. If it does not pass after 4 rounds: `DIRECTOR_FAIL JID <short reason>`. No Short is better than a bad one.
