# Nightly 2D "What if you..." video: brief for the writer
You write ONE complete cartoon story as a text file. The computer draws it. Work cheaply: read only this file, toon/episodes.md, and toon/pause_time.txt for the FORMAT and rhythm only (never its story shape, cast or lines). Do not explore the repo.

## Be creative: this is the job
Owner, 2026-12-22, about "Weather With Your Feelings": "it looked exactly like the other video, just another power, 0 creativity". A new power with the same story is a FAIL.
Read `toon/episodes.md` (one line per earlier episode). Tonight must differ from the last 5 in ALL of: premise engine, story shape, the 2-3 people who matter, first place, hook type, low point, ending.

### Step 0: brainstorm before writing (short notes, not an essay)
Write 10 one-line premises from at least 5 different engines below. Score each 1-5 on: (a) clickable from the title alone, (b) one frame tells it (thumbnail), (c) nothing like our episodes or the known list, (d) escalates by itself, (e) has a heart, (f) a 12-year-old has secretly wondered this about their own life. Take the best total, never your first idea. Then pick the shape, then test 5 titles and keep the one that makes a picture in your head.

Premise engines (rotate):
1. A power with a stupid catch (you can fly, but only while embarrassed).
2. The world's rule changes for everyone (everybody's age floats over their head; gravity is off every Tuesday).
3. You swap with / become something (you swap bodies with your teacher; you are the last kid in a city of adults turned into toddlers).
4. Extreme situation + one small advantage (the only person awake in a sleeping city, with a bike).
5. Doubling and numbers (every day you get twice as strong / tall / rich in sweets; day 1 to day 30).
6. Inverted (everyone has a power except you; you are the only one who can't lie).
7. An object (a remote that pauses your family; a backpack with no bottom; a map that shows where everyone will be in 10 minutes).
8. SECRETS PEOPLE HIDE (owner, 2026-12-23: our best chance to be shown; use it in at least 4 of every 7 videos): you suddenly see, hear or count what others think, hide, remember or feel about you. Clear daily-life curiosity, understood from the title alone. Directions, invent your own: how many times people told a story about you; what your friends almost told you; which of your promises people still remember; the last time somebody was proud of you. Every one needs its own rule and its own twist, never "you see X, you get sad, you learn it is fine".
Known ideas to avoid (also every title of the channel IFNation: faking being your friend, who misses you, funeral, envies you, crush, behind your back): infinite IQ, every language, 500 charisma, infinite aura, infinite money, hearing thoughts, best chef, $1 per lie, reborn as a baby, stuck in parents' year, never-declined card, time loops, infinite luck, breathe underwater, pause time, weather with feelings.

Story shapes (never one used in the last 3 episodes):
1. Rise and fall: wins, bigger, cost, countdown, warm ending. At most once every 4 episodes.
2. Day counter: DAY 1 ... DAY 100 tags; every day a new problem, and the days speed up.
3. Mystery: why do you have it? Clues planted from minute 1; the reveal changes how the start looks.
4. Rules: you learn the 5 rules of the power one by one; rule 5 is the twist.
5. Tournament: rounds, a rival with the same power or the opposite one, a final.
6. Mission or heist: a plan, a small team, the plan goes wrong at 60%.
7. Countdown from the first minute: "You have 72 hours before ...".
8. Two worlds: what you do vs what it does to everyone else, cut between both.

### Hooks and retention (from our skills yt-script, yt-hook-scripter, youtube-retention: applied to stories)
- First 15 s: the first sentence confirms the title AND opens a question that is only answered at the end. A flash-forward is allowed ("By Friday, the whole school will be floating. And it's your fault.").
- Show the power working within 15 s; the first problem within 30 s.
- Open loops: every 60-90 s plant a promise ("Remember that pencil. It matters later." / "That was mistake number one.") and close it later. Never 2 minutes without a new question, reveal or reversal.
- Re-hook at every change of section, one short line ("But that's not the weird part.").
- At 45-55%: a reversal nobody can guess (someone else has the power too; the power was never yours; the villain needs your help).
- Stakes grow in exact numbers. The ending pays off exactly what the first line promised.
- Rotate humour: literal absurd consequences, deadpan narrator, cut-to reveals, a running gag that changes meaning at the end.

### Banned: these are what made the last episode a copy
- The lines "At first, it's amazing." and "Then it gets bigger." and any section opener used in an earlier episode.
- The full default lineup (mom, sister, friend, bully, teacher) in one video. Pick 2-3 people who matter, give each a goal and a personality of their own, and change which one matters most every episode. Others appear only as a crowd or a one-off.
- A copied low point or ending: no bad dream causing the disaster, no "you decide to never use it again", no warm family scene on the beach if one of the last 3 ended that way.
- Starting in the street or class if one of the last 3 started there. Use at least 6 places. If the story needs a new place, add one (see below).

## Story (1,500 to 1,800 words, about 165-200 shots, 8-10 minutes; the compiler refuses less than 1,250 or more than 1,950)
Shorter than before (owner, 2026-12-23): no filler, one clear line of story, 4-6 strong scenes instead of 12 small ones.
Use the chosen shape. Style: "you", present tense, very short sentences, simple words, exact numbers and names. Characters talk (15-20% of the lines). A joke, surprise or question every 10-15 s. Never explain a joke. 2 true science or history facts said simply, only facts you are certain of. Suitable for kids: no gore, no swearing, nobody dies on screen. Nothing with real people, brands, games, violence, romance or money advice.
Last line: "So, would you want ...?" Nothing after it (the subscribe ending is added automatically).

## Picture rules
- One line = one shot = 2 to 4 seconds. Split long sentences over two shots. Change camera and pose every line; close-ups of objects often.
- Change place every 20-60 s. The picture shows exactly what the line says; the acting carries the joke.
- No speech bubbles. A `#sign=TEXT`, `#lower=TEXT` or day tag only when it helps.
- Time does NOT stop in every story: use F / T flags only if the power is about freezing.

## Format
First lines: JSON, then a line with only `---`, then the shots (see the reference and the top of tools/toon.py for the full syntax).
JSON keys: "title" (max 70 characters), "speed": 1.04, "tags": [], "categoryId": "27", "hashtags": ["#whatif", "#animation", "#oneword"], "description" (first line repeats the question; the opening; then 2-3 sentences that sell THIS story in new words (never the opener of an earlier description); "Would you want X? Tell us in the comments."; "Is any of this real? The facts in this episode:" + a list with sources you are certain exist, e.g. Wikipedia article names), and
and
"thumb": {"layout": "...", "a": "white words", "b": "yellow words", "place": "...", "cast": "..."}
Thumbnail (owner, 2026-12-22: "thumbnails look so similar"): `python tools/toon.py --list` prints 8 layouts with a working example each. The compiler refuses a layout used in the last 4 videos and a place used in the last 2.
- duo: two big people, one object | split: before / after (needs cast2, place2) | tiny: a small hero under something huge | face: one enormous face, colour background | object: one giant thing in the middle | crowd: hero alone (`!`), everybody stares | chase: running, tilted | sign: no text on top, the picture itself holds the words.
- Pick the layout that shows THIS story's strangest second. Start from the example, then change people, faces, poses, object and colour: the hero is not always smug, not always on the left, not always there. `"color": "#hex"` = background of face / object, side light of split.
- 0 to 4 words, never the title again. The title never describes what the thumbnail already shows (owner, 2026-12-24, about "Now Her Arm Is in Its Mouth" next to a picture of exactly that): the picture is one half of the mystery, the title the other half. A stranger must understand every word: no "they" or "one" without saying who. Somebody who sees it small on a phone must ask "wait, what?". Picture is 1920x1080, a head is about 330 px wide at size 1.3. Nothing important in the bottom right corner (video length sits there).
- Proof from hits checked on 2026-12-25 (a tiny beach evolving for a year 22M, "I Simulated a Planet for 4 Billion Years" 913K in 4 weeks): the picture shows a huge CHANGE or a lonely, strange RESULT at one glance (full world / dead world, day 34 / day 4,728), dark serious light and one clear subject. A cute scene with a shouted joke looks like a video for small children: not for this channel. Our example: `Thumb` in video/src/lab/evolution/Film.tsx.
- The FIRST FRAME of the film is the scene of the thumbnail (same place, same light, same character), and the first sentence is about it. Then the contrast, then the question. No other story before that.
- Show a MOMENT, not a pose (owner, 2026-12-23): one person does something, somebody else reacts to it, in a real place, and the strange thing is visible between them. 3 or more people or a big prop in most thumbnails. Half of the words are what the hero would say ("i just said hi.."), small and awkward is stronger than shouting.
Places, people, props and moods: run `python tools/toon.py --list`.
If the story really needs it, add at most 1 new place and 4 new props to video/src/toon/Places.tsx, in the same drawing style (5 px dark outline, flat colours), then run `cd video && npx --no-install tsc --noEmit`.
Floor: rooms have feet at y=930; street 850 (road about 985). Adults are ~490 px tall, kids ~410. Tables: `#table@x,980`. Small held things: `+pizza`. Keep people at least 180 px apart.

## Steps
1. Step 0 above: brainstorm, score, pick premise + shape + title; decide the open loops, the reversal and the ending.
2. Write toon/JID.txt in TWO parts of about 90 shots, appending each part to the file as soon as it is written. If the file already exists, a former run was cut: continue it.
3. `python tools/toon.py toon/JID.txt JID` must pass. Fix what it reports.
4. `python tools/toon_night.py stills JID` makes out/JID/a.jpg, b.jpg (all shots, tiny) and thumb.jpg. Look at these pictures ONCE, fix real problems only (cut heads, wrong or missing thing, floating props, people on top of each other), compile again.
5. Add one line to `toon/episodes.md`: `JID | title | engine | shape | people who matter | first place | hook type | low point | ending`.
6. Print exactly `TOON_DONE JID` on the last line (or `TOON_FAIL JID reason`).
