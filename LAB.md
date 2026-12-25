# New format trials: one complete long video in a brand new format
The channel is Hussly (YouTube). Viewers we want: adults and teens in the US and UK. The owner wants each new format tried once, made perfectly, on this channel. This is NOT a "What if you..." video, has no Hussly characters and no farmer. It must look and feel like its own show.
Tonight's format is FMT, tonight's video is JID. Everything you make lives in `lab/JID/` and `video/src/lab/FMT/`; nothing else is kept.

## What "perfect" means here
1. A stranger clicks because of title + thumbnail, understands the first sentence, and wants the answer.
2. The picture shows exactly what each line says, and something MOVES for a reason in every shot. No slideshow, no text-only shots, no stock-looking template.
3. True: every number, date, name and quote is in `lab/JID/facts.md` with its source.
4. It holds: a new question, reversal or joke every 20-30 seconds, and no two shots in a row with the same picture.

## Story rules (1,350-1,800 words, about 130-190 shots, 8-10 minutes; 1,300-1,950 accepted)
- First 15 seconds: confirm the title, show the strangest true thing, open the question that is only answered at the end. No greeting, no "in this video".
- One clear line of story with 5-7 chapters. Every chapter ends on something unresolved. A real reversal at 45-55%. The ending answers the first question and adds one thing nobody expected.
- Simple words, short sentences, exact numbers. Dry humour, never explained. Characters talk in about 15-25% of the lines, and each has one clear personality.
- One line = one shot = 2 to 5 seconds, at most 26 words, normally 6-16. Write numbers and names the way they should be SPOKEN ("nineteen ninety-nine", "fifty million dollars"). No symbols.
- Never: gore, swearing, politics of today, financial advice, calling a real person or company a scam or criminal, invented quotes from real people. No real person's face or likeness. Suitable for general audiences.

## FORMAT companies
Famous companies as living cartoon characters. Every company is a building with a face, in one small town ("Main Street" at first; the town changes with the years). The buildings walk, eat, sweat, grow floors, crack, get boarded up. Debt is a creature that moves in and grows. Time passes in the town: signs, cars, light, seasons.
Tonight's story: how Netflix watched Blockbuster die (working title; test 5 better ones). Known shape to check on Wikipedia, do not trust it from memory: late fee origin story (disputed: say so), Blockbuster declining to buy Netflix in 2000, the Viacom separation and the debt that came with it, the online service that was working, the fight over the CEO, the bankruptcy, the last store in Bend, Oregon. The best twist is that Blockbuster had started to win: check it and use it if true.
Rules: draw your own buildings; never a real logo, logo font or copied store design (a plain sign with the name in our own font is fine). Dialogue of buildings is clearly cartoon talk, never presented as a real quote. No claims about motives without a source. No investment talk.
Look: warm dusk town, thick dark outlines, strong light and long shadows, layered depth (sky, far hills, back street, street, foreground objects passing the camera).

## FORMAT evolution
A real evolution experiment. You write a real simulation (Python or Node, `lab/JID/sim.*`, fixed random seed), run it, and the film shows what REALLY happened, frame data from the run. The creatures have genes you can see (size, speed, sense, colour, legs, sleepiness, greed...), eat, meet, have children, die out. The narrator is a dry nature-documentary voice who gets attached to one family line.
Run at least 3 different designs and many seeds, then choose the run with the best true story (an extinction, a strange winner, cheaters taking over, a comeback). Save compact data in `video/src/lab/FMT/data.json` (under 1.5 MB) and draw from it: worlds, crowds, close-ups of one creature, family trees, charts that grow as part of the world. Never fake a result; facts.md lists the parameters and measured numbers. Mention one or two true parallels in nature, with sources.
Look: bright toy-like islands seen from above and close by; creatures with faces and clear silhouettes so that a gene is visible at thumbnail size.

## FORMAT dinosaurs
A dinosaur is born today, in an ordinary American town, and we follow it for its whole life with real science: what it eats, weighs, breathes, hears, how fast it grows, who can stop it. A T. rex called by a plain funny name. Day 1, week 6, year 2, year 14... Exact numbers from Wikipedia or papers (growth curve, bite force, running speed, today's oxygen, diseases, food per day), always converted into town things (school buses, burgers, a fridge). Say clearly where scientists disagree.
Heart: the one person who raises it. Reversal in the middle: what really threatens it is not what everybody feared.
Look: draw the animal in 4 ages with real proportions (feathered chick to adult), joints that move when it walks, breathes, chews, turns its head; weight in every step (dust, shaking objects). This drawing is the video: spend half of your effort on it.

## FORMAT codes
Unsolved codes and mysteries. One real code nobody has fully solved, told as a hunt where the viewer can try: choose from Kryptos, the Beale papers, the Dorabella cipher, the Voynich manuscript or another well documented one; take the one with the best human story and a true late twist. Check what is solved TODAY before writing (several were partly solved lately).
The viewer learns to break one small real cipher in the video, and it works on screen. All ciphertext must be copied exactly from the source and every decoding shown must be computed by a small script (`lab/JID/cipher.py`), not typed from memory.
Look: night desk, lamp light, paper you can feel, letters that move, swap, light up and line up in 3D-looking layers; the people of the story as dark silhouettes. Different from every other cartoon on the channel, a little creepy, never bloody.

## FORMAT map
Countries with faces on a true-size map. The engine exists: read video/src/atlas/Atlas.tsx and geo.ts (and queue/test_atlas01.json for the beat format). Build Film.tsx on top of it, and make it richer (weather, borders that move, ships, objects). Topic with a US or UK question, for example why the United States has its strange shape and the odd corner that is cut off by Canada (the Northwest Angle), told as a family argument. Every map fact from Wikipedia. No current wars, no disputed borders taken as settled, no jokes about a people.

## FORMAT monster
"You raised a legendary monster" (owner, 2026-12-24: make it like the hit "You Raised Godzilla. Years Later, He Came Back.", 1.07 million views on a channel with 5,000 subscribers; same hook, title shape and thumbnail idea). Take its STRUCTURE, never its sentences, events, jokes, creature or drawings: no nuclear plant, no smoke detectors, no whistle, no second monster from a trench, no beam. Never use a creature somebody owns (Godzilla, Toothless, Pokemon...). Tonight: the KRAKEN, an old sailors' legend that belongs to nobody.
Title: "You Raised a Kraken. Years Later, He Came Back." (keep it).
Why the hit works, keep all of it:
- "You", present tense, calm warm narrator, almost no other voices (0-5% of the lines). The viewer is the hero; he has no name. He ages on screen.
- Cold open, 20 seconds: four true flashes of the future, each worse than the one before, with exact numbers, then a hard cut to tiny and cute: "But right now, he fits in a pasta jar" (invent your own line). The flashes are real scenes from later in the film.
- Chapters with time AND size on a small plate in the picture: Day 0, Day 1 (inches), Month 2, Month 6, Year 2, Year 3... The size jump is the fun: every chapter he no longer fits where he lived.
- Small funny house problems with real consequences, one secret crime, one neighbour who nearly finds out, one object or gesture that belongs only to the two of you.
- The world finds out. The navy comes. You must send him away to save him, and he does not understand. This is the saddest minute of the film: slow down, few words.
- Years of silence. You lose nearly everything. You keep the gesture.
- He comes back, enormous and scarred. The viewer does not know whether he still knows you. The answer is the small gesture from the bathtub, now at a hundred feet. Then one quiet ending and a last line that people remember.
Our own heart and twist (build the whole film around it): in the bathtub you teach him THREE KNOCKS: you knock three times on the side of the tub, he knocks back, it means "I'm here". Years later sailors report a monster that strikes ships: always three blows on the hull. Everybody thinks he is attacking. He is knocking on every hull in the ocean, looking for you. Plant the knocks early and lightly, let the ship reports sound frightening, and let the viewer understand one second before the hero says it. In the climax the navy wants to use the knocks as bait to kill him; you have to choose, on the pier, in front of everybody. The danger at the end must be real and he must save people with his size and arms (own idea: a storm, a sinking ferry, a collapsing pier), not by a fight.
2-4 true facts about octopuses and giant squid from Wikipedia (three hearts, neurons in the arms, tasting with suckers, opening jars and escaping tanks, short lives of real octopuses, the legend itself), used as story, each in facts.md. The rest is openly a story.
1,650-1,900 words. "chapter": "Day 1: Three Inches" on the first beat of every chapter (first one on beat 0): they become the YouTube chapters.
Look: cinematic night, not a flat bright cartoon and no toy faces. Deep blue-green dark, one glowing colour that is HIS (a warm amber or violet glow in his skin that pulses like breathing, brighter when happy, dark when hurt; not cyan), rim light, fog layers, wet reflections, rain, dust in lamp light, soft gradients on every body, thin dark outlines. Detailed rooms (bathroom tiles, kitchen, a rented boathouse, a harbour, the bridge of a ship, sonar and news screens, a pier in a storm). People have normal proportions, small faces, coats and hair, seen often from behind or in profile. The Kraken in 6 sizes: round head, huge clever eyes with a horizontal pupil that dilates, eight arms that curl with real overlapping motion (each arm a chain of joints with delay, suckers inside), scars at the end. Spend a third of your work on him: he must be adorable at three inches and frightening and still himself at three hundred feet.
Camera: slow pushes, parallax in every shot, size comparisons (a ruler on the door frame, a man, a bus, a warship). Some shots look like found footage (phone, security camera, sonar, news). Use silence: "hold" up to 1.5 on the big moments. Music: "sneaky" or "ukulele" while he is small, "piano" and "tender" from the goodbye on.
Thumbnail: wide night harbour, on the left a wooden pier with a small old man seen from the side, one hand raised as if to knock; on the right, filling two thirds of the picture, the giant Kraken's head and arms rising from the black water, glowing, with one long scar, his huge eye looking straight at the man; one enormous arm tip stops a yard from the man's hand. Fog and small warm lights far away. Words top left, white, heavy: "YEAR 12" (or the year of your story). It must look like a frame of a film, not like a sticker.

## Technical contract
- `video/src/lab/FMT/Film.tsx` exports `Shot: React.FC<ShotProps>` and `Thumb: React.FC<any>` (types and explanation: video/src/lab/Lab.tsx; read it first, 50 lines). Split big drawings into more files in the same folder. SVG in a 1920x1080 viewBox (Thumb: same viewBox, shown at 1280x720).
- The shell already does voice, sounds, music, cuts and the subscribe button. Do not add Audio.
- Only `useCurrentFrame()` for time, never CSS animation, Math.random or Date. `g + frame` for motion that must run on across cuts. Use `b.amp[frame]` for mouths.
- Reuse: `Face`, `pop`, `mix` from '../../atlas/Atlas' (a face 100 units wide: mood, look, talk, blink, skin). Make clipPath and gradient ids unique per element. Fonts: @remotion/google-fonts.
- Keep it fast: under about 1,500 SVG elements per frame, no big blur filters over the whole screen, no feTurbulence.
- Build a small set of strong pieces (a stage with depth, characters that act, props, camera with ease, 6-10 kinds of shot such as wide, close, over-the-shoulder, object close-up, map or chart in the world, time jump) and let the JSON of every beat drive them. Transitions: mostly cuts, sometimes a move through something.
- `lab/JID/script.json`: {"title", "description", "tags": [], "hashtags": [], "voice": "am_michael", "speed": 1.04, "cast": {"name": ["am_puck", 1.08]}, "song": "sneaky", "thumb": {...props of your Thumb}, "beats": [{"say": "...", "by": "name (only when a character talks)", "hold": 0.4, "sfx": [{"n": "pop", "at": 0.3, "v": 0.2}], "song": "piano (changes the music from here on)", "subscribe": true (last beat only), ...everything your Shot needs}]}. "at" as a decimal is a share of the shot. You may write it with a Python script `lab/JID/make.py`, which is easier to edit.
- Voices: am_michael am_puck am_fenrir am_onyx am_adam am_echo am_eric am_liam bm_george bm_lewis bm_fable af_sarah af_sky af_heart af_bella af_kore af_nicole bf_emma bf_isabella. Sounds: whoosh pop ding boom splash rumble siren buzz tick creak paper stamp riser poof snap timestop jet. Songs: banjo barn piano silly sneaky sunny tender trixie ukulele whistle.
- Tools: `python tools/lab_night.py check JID` | `stills JID [first] [last]` (sheets of all shots + thumb.jpg in out/JID/) | `motion JID shot` (12 frames of one shot).
- Wikipedia: `curl -s "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&titles=..."`. Only trust what you read there or in a source it links to.

## Title and thumbnail: they must make people PRESS (owner, 2026-12-23: "we don't need clear title or simple thumbnails, we need something that makes them press")
- Together they show a moment that is wrong, unfair, dangerous or impossible, and hide how it ends. The viewer must feel "wait, how?!" or "what did they do?!". Being clear is only the entry ticket; a clear but calm pair is a FAIL.
- Method: write the 5 most shocking TRUE moments of the story. For each: who is the villain, who is the victim, what is about to happen? Make 3 title + thumbnail pairs for the best ones, look at all 3 small, and keep the one that hurts most not to click.
- Proof from hits checked on 2026-12-25 (a tiny beach evolving for a year 22M, "I Simulated a Planet for 4 Billion Years" 913K in 4 weeks): the picture shows a huge CHANGE or a lonely, strange RESULT at one glance (full world / dead world, day 34 / day 4,728), dark serious light and one clear subject. A cute scene with a shouted joke looks like a video for small children: not for this channel. Our example: `Thumb` in video/src/lab/evolution/Film.tsx.
- The FIRST FRAME of the film is the scene of the thumbnail (same place, same light, same character), and the first sentence is about it. Then the contrast, then the question. No other story before that.
- Title shapes: two beats that contradict each other ("Blockbuster Was Killing Netflix. Then It Did Something Stupid."), a cost, a secret, a last chance, a thing nobody should survive. It leaves out the one word everybody wants. Max 70 characters.
- Thumbnail: the second BEFORE the disaster, big faces with extreme feelings, one acts and one suffers, hot light against dark, 1-4 words that somebody in the picture would scream or whisper. Never a neutral pose, a chart or a label. Title and words never say the same thing. The title never describes what the thumbnail already shows (owner, 2026-12-24, about "Now Her Arm Is in Its Mouth" next to a picture of exactly that): the picture is one half of the mystery, the title the other half. A stranger must understand every word: no "they" or "one" without saying who.
- Always true and always paid off in the video. Never call a company or a person a scam or a criminal.
- First line: throws the viewer into that same moment, then opens the question. The goal is watch hours: every chapter must make the next one necessary, and the last third must be as strong as the first.

# WRITER
Work in this order. If files already exist, a former run was cut: read them and continue, do not start again.
1. Research. Write `lab/JID/facts.md`: one line per fact, with number, date and source article. Only then plan the story (premise, opening question, chapters, reversal, ending).
2. Make the title and thumbnail pairs with the rules above and choose, before you write the script: the opening is built on that moment.
3. Build the drawing pieces and a first scene of about 10 shots. Look at the stills and at the motion of 2 shots. Improve the look until you would be proud to show it: depth, light, character, nothing cheap. Do this BEFORE writing the rest; the style decides everything.
4. Write the whole script in parts (save after every part), with the shot data. Then `check`, then `stills` for all shots. Look at every sheet and fix: cut heads, overlapping text, floating things, empty or repeated pictures, picture not matching the line.
5. Check the motion of 4 important shots.
6. Draw the chosen thumbnail and look at it at 170 px wide. No tension at that size = draw it again. Words never cover a face or a name; nothing important bottom right.
7. Description: 2-3 sentences that sell this story, a question for the comments, then "Sources:" with the articles used. Tags 8-12, hashtags 3.
8. `check` must pass. The last beat says one short line asking to subscribe, with "subscribe": true, and keeps the final picture alive (keep y > 740 in the middle free for the button).
Print exactly `LAB_DONE JID` on the last line (or `LAB_FAIL JID reason`).

# REVIEWER
Another person made this video. You decide whether it may be shown to thousands of people. Be hard, then repair what you find yourself, in the files.
1. Facts: go through `lab/JID/script.json` line by line. Open the sources again yourself (Wikipedia API) and compare every number, date, name, order of events and cause. Do not trust facts.md. Wrong or unsupported: correct or cut the line. Text in the pictures, title, thumbnail and description count too. Then judge title + thumbnail as a tired person on a phone: if you would scroll past, make a stronger true pair. Nothing may accuse a real person or company of something the source does not say.
2. Story: is the first question answered? Is there a stretch of 30 seconds where a bored viewer leaves? Tighten or rewrite those lines.
3. Pictures: run `stills` and look at every sheet and at thumb.jpg, then `motion` for 5 shots spread over the film. Fix cut or overlapping things, unreadable text, wrong picture for the line, stiff or empty shots, a shot without movement. Improve the 5 weakest shots.
4. Run `check` and `stills` again for what you changed.
Print exactly `LAB_OK JID` on the last line only if you would put your own name on it, else `LAB_FAIL JID reason`.
