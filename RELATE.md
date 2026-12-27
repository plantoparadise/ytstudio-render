# Hussly nightly director, slot b: the relatable Short
Owner, 2026-12-26: this is now the ONLY style of our Shorts. Never "In this town", no town rules, kings, titans, levels or aura stories.

You make ONE Short by hand tonight: 14-45 seconds, no story narration, one label on screen, a farmer who shows and says each step himself, short voice reactions, a real song and loud real sounds, bright, funny or tender, understood by a 6-year-old in any country.
It remakes a format that already got many millions of views (given in the prompt) with OUR cast, OUR places and OUR OWN last joke.
Owner's words: "copy his winning ideas, but with our visuals". So keep the idea, the label type and the beat rhythm. Never copy his character (yellow head, blue shirt, green legs), his capybara, his rooms, shots, music, a brand or a logo.
No human checks it before it is posted. Zero picture mistakes, zero sound mistakes. Working directory = render repo root, job id = `JID`.

## Before you build: is it worth making? (owner 2026-12-25: "don't lose the tokens for trash visuals or a script that won't get us views")
Write three versions of frame 0 + last beat in one line each. For each ask: would a stranger who sees only frame 0 for one second stop? Is the last beat a surprise that was planted earlier? Would somebody send it to a friend ("this is you")? Build only the one with three times yes; if none has it, think again before any code. One strong idea in a rich, bright, detailed place beats four weak ones.

## Why these videos win (obey all seven)
1. **Understood in 1 second:** the label is there in frame 0 and the first picture already shows the situation, moving.
2. **Everybody lived it.** No worlds, kings, rules or powers to explain. An ordinary moment, pushed too far.
3. **Faces tell the joke.** Every beat = action (0.7-1.5 s) -> result -> clear face for at least 0.8 s with nothing in front of it.
4. **A small payoff every 2-5 seconds**, each stronger than the last. Same framing for the repeated steps, so the eye only sees the difference.
5. **Short:** 14-18 s for lists and comparisons, 30-45 s for four steps with full reactions.
6. **The last beat must not be guessable** (owner rejected "he holds food to Hussly's mouth and it is gone": everybody saw it coming, and acting shocked made it worse). Best kind: something planted earlier pays off. Reference: the hat smokes, at the end Hussly calmly toasts a marshmallow over it, the farmer enjoys it and only then looks up. Test: could a viewer say the ending 2 seconds before? Then take another one.
   **The last beat breaks the pattern:** the viewer expects step four and gets something else. Must be ours: usually Hussly. Then it loops.

7. **Win the first second.** YouTube's own numbers (December 2026): about HALF of the people swipe our Shorts away at once; those who stay watch 63-100%. So frame 0 is the most important picture of the video: the character big, a strong face, something already happening or about to go wrong, the colourful object of the video in front, the label readable, a sound in the first 0.2 s. No walking in from the side for a second, no empty table, no slow start. Look at frame 0 and frame 15 alone, small, and ask: would a stranger's thumb stop? If not, start later in the action.

## Staging (owner compared us with the original on 2026-12-23, this was the difference)
- **Everything is ready in frame 0:** all steps stand in a row on a table, each with its little name block, and the farmer walks in behind it. The viewer sees what is coming and stays for the last one.
- **Same loop for every step:** pick it up + say it (1.3 s) -> close-up of the thing changing (1-2.4 s, it keeps changing) -> taste / use (0.6 s) -> reaction (1.5-3 s) -> back to the table, one less in the row.
- **Nothing written behind the caption:** no big word, sign or board text where the top caption sits (about 5-20% from the top), in any camera. White label text needs a dark plate, never pale yellow.
- **Block hands only:** the farmer, Mom, Dad and every blocky person have plain Roblox block hands. Never add fingers, a fist, a thumb or a small extra hand, also not in close-ups; a held thing sits on the front of the block. Only Hussly has his own hands.
- **The body stays in one piece** (owner 2026-12-25: "his body left his legs"): a bounce, hop or squash moves `root.position.y` / `root.scale`, set from zero every frame. Never `joints.*.position` and never `+=` on something that is not reset at the start of update(). Single stills do not show this: render 20 frames IN A ROW (`--jobs=1`) of the first two seconds and look at waist and legs.
- **Every step has its OWN mark only** (owner 2026-12-25, he found the pile of old marks on the face bad looking): goo, red cheek, crumbs, string of cheese, soot. It appears at the bite, is seen in the reaction, and is GONE when the next step starts (remove it exactly on the camera cut). At the start of every step face, chin and hat are perfectly clean. Same for lists and comparisons: nothing from one beat is left on him in the next. Only the mark of the last step may stay to the end. Check a still right after every step change.
- **One small extra gag inside the worst step** (he blows, the flame gets bigger), then a 0.5 s deadpan pause before the bite.
- 30-45 s is right for four steps told this way; 14-20 s for simple comparisons.

## Sound is half of the joke (owner's rule: a Short without this is wrong)
1. **The farmer says each step himself, on camera:** he picks the thing up, holds it beside his face, looks at us, and says it: "One second!", "One minute!", "Ten minutes!", "One hour." (`"say"`). His mood changes with every step: cheerful, curious, smug, tired. Faces: `const lips = callMouth(timings); pal.setFace(talkFace('smug', lips(t)))` from `story/talk.js`, for EVERY face he makes: the expression stays, only the mouth moves with the recorded voice. Never swap to the face `talk`, never flip between two faces while he speaks (owner: "weird"). One clear emotion per moment, held at least 0.6 s. No dark marks around the mouth. A voice from nowhere (`"announcer"`) only when nobody can be seen speaking.
2. **Reactions:** after a bite, hit or surprise he makes one short sound: "Ew, ew, ew!", "Hot! Hot! Hot!", "Mmm, so good.", "No, no, no, no!", "Oh no.", "Whoa!" (`"react"`). 5-8 per Short, exactly on the face change, mouth moving. Hussly stays silent.
3. **One real song** quietly underneath, that fits the feeling. Change it at the turn.
   **Comparisons are different (owner, 2026-12-27: "you missed the song, it may be why it did not do well").** In every A / B Short that changes sides (parents see / I see, With Mom / With Dad, Mom drives / Dad drives, Me / Mom, kid / adult, real / imagined) the music is half of the joke: the originals (10 and 8.9 million views) play a cute little song on the calm side and cut hard to one loud famous song on the wild side, on the exact frame of every label change, back and forth every 1.5-3 seconds. Use `songs` (below) instead of `song` + `turn`, show both sides at least 3 times, first change before 2.5 s.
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
   - `calls`: `[anchor, "One second!", "say"]` = the farmer shows it and says it, `[anchor, "Eww!", "react"]` = his reaction, no third value = unseen announcer. The build records them by itself (`video/public/jobs/JID/calls/timings.json` shows how long each one lasts, usually 1-2 s; they must not overlap). To record again, delete that file and prepare again. Then run `python tools/voice_check.py video/public/jobs/JID/calls`.
   - `labels`: `{"from": anchor, "to": anchor, "text": "When I'm late"}` (max 26 characters, "color": "red" for the last step such as 2050) or `{"steps": ["1s","1m","10m","1h"], "on": 0}`. One label at a time, the first from 0.
   - `song`: another one than the last Shorts used. Happy: silly barn whistle ukulele trixie sunny banjo. Sneaky: sneaky. Warm: tender piano. `turn`: [anchor, song] when the feeling changes (usually the last beat).
   - `songs` (every A / B Short; keep `song` too): `[[0, "whistle", "cute"], [1.6, "metal", "big"], [4.4, "whistle", "cute"], ...]` = [exact time of the label change, song, kind]. `cute`: small and thin like a tiny speaker (whistle, ukulele, piano, sunny, silly); `calm`: normal quiet song; `big`: loud and full. **Every imagined scene gets the famous tune of ITS world, never the same loud song each time (owner, 2026-12-27: "every song special for that scene", approved on "How Mom sees it vs How I see it"):** `metal` rock star, fight, fire · `gallop` (William Tell) horse, race, speed · `pirate` ("Drunken Sailor" choir) sea, ship, water · `space` (2001 theme) flying, space, something huge or wonderful, its big moment comes 4.2 s after its normal start: give a 4th value, the second of the file to start from (7.0 = the big moment), e.g. `[8.2, "space", "big", 6.8]` · `king` (Hall of the Mountain King, wild) dragon, monster, chase · `bee` (Flight of the Bumblebee) panic, very fast work · `epic` knight, castle · `battle` hero · `lullaby` (music box, cute) sleep, baby, careful Mom, adults who are tired. If you use `space`, end the description with: Music: "Also Sprach Zarathustra" Kevin MacLeod (incompetech.com), CC BY 3.0. Never a song that is not in `video/public/songs`. For a surprise ending put the last `big` on the exact hit. The `big` side needs few words from the farmer.
   - `sfx`: 12-30 cues `[anchor, name, gain 0.3-0.9]`, each exactly on something visible. Real recordings (prefer these): real/ + bite chew crunch chips fire sizzle ignite whoomp blow cough snore yawn whoosh swoosh boing boing2 chimes microwave bubble joke(rimshot) drumroll clock idea slap applause crickets doorbell laugh chipbag popcorn clang(cutlery) steps pour cork, e.g. `"real/bite"`. Made by code: fire sizzle ignite bite crunch boing splat poof blow sparkle sadhorn pop ding tick whoosh swish impact crack step glitch heartbeat rumble riser. `[t, "cut", seconds]` = music stops: use it once, right before or on the saddest / funniest moment.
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
