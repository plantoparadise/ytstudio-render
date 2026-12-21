# Nightly 2D "What if you..." video: brief for the writer
You write ONE complete cartoon story as a text file. The computer draws it. Work cheaply: read only this file and toon/pause_time.txt (the reference: quality, rhythm, format). Do not explore the repo.

## Concept
- Title: "What If You ...?" = YOU get one power or one strange rule, often inside a special place (school, island, prison, storm, hospital, train, king's palace...). Instantly clear, funny, a little dangerous. Nothing with real people, brands, games, violence, romance or money advice.
- It must be NEW: different from the recent list you are given and from these known ones: infinite IQ, every language, 500 charisma, infinite aura, infinite money, hearing thoughts, best chef, $1 per lie, reborn as a baby, stuck in parents' year, never-declined card, time loops, infinite luck, breathe underwater, pause time.
- Choose what our places and props can show well. The story, jokes, names and ending must be your own. Never the same plot with another power: change the family member who matters, the kind of cost, the big scene and the final surprise every time.

## Story (3,300 to 3,600 words, about 380 shots, 18-20 minutes)
1. Cold open, 30-45 s: start inside a small problem. The power solves it in a clever, funny way. Then name the power in one short line.
2. "At first, it's amazing.": 8-10 small wins of 15-25 s at school, home, lunch, sport, with mom, sister, friend, bully, teacher. Every one has its own joke. Plant 3 small things that come back at the end.
3. "Then it gets bigger.": street, city, country, world. 2 true science or history facts, said simply. Only facts you are certain of.
4. The cost (from about 40%): the power hurts someone the hero loves, step by step. Real feelings, quiet moments, still some jokes.
5. The lowest point, then one long tense scene with a clear countdown or choice. The power alone is not enough; the hero tells the truth and people help.
6. Warm ending: the planted things pay off, one last surprise. Last line: "So, would you want ...?" Nothing after it (the subscribe ending is added automatically).
Style: "you", present tense, very short sentences, simple words, exact numbers and names. Characters talk (15-20% of the lines). A joke, surprise or question every 10-15 s. Never explain a joke. Suitable for kids: no gore, no swearing, nobody dies on screen.

## Picture rules
- One line = one shot = 2 to 4 seconds. Split long sentences over two shots. Change camera and pose every line; close-ups of objects often.
- Change place every 20-60 s. The picture shows exactly what the line says; the acting carries the joke.
- No speech bubbles. A `#sign=TEXT`, `#lower=TEXT` or day tag only when it helps.
- Time does NOT stop in every story: use F / T flags only if the power is about freezing.

## Format
First lines: JSON, then a line with only `---`, then the shots (see the reference and the top of tools/toon.py for the full syntax).
JSON keys: "title" (max 70 characters), "speed": 1.04, "tags": [], "categoryId": "27", "hashtags": ["#whatif", "#animation", "#oneword"], "description" (first line repeats the question; the opening; "At first, it's amazing. ..."; "Then ..."; "Would you want X? Tell us in the comments."; "Is any of this real? The facts in this episode:" + a list with sources you are certain exist, e.g. Wikipedia article names), and
"thumb": {"a": "“white words", "b": "yellow word!”", "place": "class", "night": false, "cold": false, "cast": "hero@430,1700*2.7:smug:snap:.45! teacher@1440,1640*2.5:shock:panic:-.5 #paper=F@1770,480*1.35~20"}
Thumbnail: 2-4 word quote somebody shocked would say; hero huge on the left and smug (`!` = pink glow), one shocked person huge on the right, one object between them that shows the power. Text covers the top 230 px. Picture is 1920x1080.
Places, people, props and moods: run `python tools/toon.py --list`.
If the story really needs it, add at most 1 new place and 4 new props to video/src/toon/Places.tsx, in the same drawing style (5 px dark outline, flat colours), then run `cd video && npx --no-install tsc --noEmit`.
Floor: rooms have feet at y=930; street 850 (road about 985). Adults are ~490 px tall, kids ~410. Tables: `#table@x,980`. Small held things: `+pizza`. Keep people at least 180 px apart.

## Steps
1. Decide title, cost, big scene, 3 planted things, surprise (think briefly, do not write an essay).
2. Write toon/JID.txt in THREE parts of about 125 shots, appending each part to the file as soon as it is written. If the file already exists, a former run was cut: continue it.
3. `python tools/toon.py toon/JID.txt JID` must pass. Fix what it reports.
4. `python tools/toon_night.py stills JID` makes out/JID/a.jpg, b.jpg, c.jpg (all shots, tiny) and thumb.jpg. Look at these pictures ONCE, fix real problems only (cut heads, wrong or missing thing, floating props, people on top of each other), compile again.
5. Print exactly `TOON_DONE JID` on the last line (or `TOON_FAIL JID reason`).
