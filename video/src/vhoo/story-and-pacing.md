# Story Writing, Pacing & Storyboard Guide (Viral 9:16 Roblox 3D Shorts)

A great 3D render cannot save a boring script, and a great script dies if the visuals don't prove every sentence on screen. Use this guide BEFORE running TTS or writing `scene.js`.

---

## 1. Word Count & Pacing Budget

Short-form retention depends on punchy, clipped sentences that let the camera cut every **1.8–3.2 seconds**.

| Target Length | English Words (at `+4%..+6%` pace) | Spanish Words | Chinese Characters | Ideal Shot Count |
| --- | --- | --- | --- | --- |
| **30–40s (Quick Short)** | 90–120 words | 85–110 words | 145–195 chars | 12–16 shots |
| **60–90s (Standard Short)** | 175–265 words | 160–245 words | 280–430 chars | 20–30 shots |
| **120s / 2 min (Default Full Story)** | 330–380 words | 300–350 words | 540–620 chars | 32–45 shots |
| **150–180s (Extended Episode)** | 420–510 words | 380–470 words | 680–830 chars | 42–55 shots |

### Special Pacing Rules for 2-Minute (120s) Stories
When directing the default **2-minute** runtime, prevent visual fatigue by structuring **3–4 distinct acts / locations**:
- **Act 1 (0–18s) — Hook & Rule Proof**: Establish the bizarre rule immediately with visual proof in the first 4 seconds; introduce hero + setting.
- **Act 2 (18–55s) — Escalation & New Location**: Shift to a second space (e.g., from street -> school hallway or cutaway house interior) as stakes double and a rival/crowd reacts.
- **Act 3 (55–98s) — Point of No Return / Chaos Climax**: Dramatic lighting shift (sunset/night/alarm glow), rapid 1.8–2.5s reaction cuts, major 3D spectacle.
- **Act 4 (98–120s) — Fake-Out Resolution + Final-Shot Twist**: Brief calm breath, then one unforgettable twist reveal on a tight close-up or vertigo dolly zoom.

**Sentence Rules:**
- Keep sentences **5–11 words** (or **8–18 Chinese characters**). Never write 25-word compound paragraphs!
- **Zero filler intros**: Never start with *"Hey guys, today I want to tell you a story about..."*. Drop straight into the rule or crisis on word #1.
- **Concrete visual nouns**: Replace abstract words (*"he felt really embarrassed"*) with stageable 3D action (*"his face turned bright red and he dove behind the trash can"*).
- **Audio-visual contract**: Every single sentence MUST trigger a visible change in 3D (new camera angle, character arrival, prop transformation, facial snap, VFX pop, or lighting shift).

---

## 2. Four Proven Viral Series & Archetypes

> **Keep Series Distinct**: **"In This Town..."** (narrative rule/twist stories, Archetype A) and **"Huss Huss Huss"** (grind-vs-party contrast comedy with the fixed Huss chant audio, Archetype D) are **two completely separate series**. Only use the fixed `huss-single.mp3` / `huss-double.mp3` audio clips when the user specifically wants a **"Huss Huss Huss"** video!

### Archetype A: "In This Town..." Narrative / Rule-Twist Stories (60–120s)
*(No Huss audio! Pure storytelling narration with rising stakes and an emotional or ironic twist.)*
1. **0–3.5s — Rule + Instant Visual Proof**: State the bizarre rule while showing it happening right now (e.g., a neighbor tells a tiny fib and their pastel house *launches* one story higher with a puff of smoke).
2. **3.5–13s — Everyday Demonstration / Rule Break**: Show the protagonist trying to stay normal—then accidentally breaking the rule (or watching a cocky rival abuse it).
3. **13–28s — 3-Step Visual Escalation (Rule of Three)**:
   - Beat 1 (Small): 1 floor up / mild shock.
   - Beat 2 (Medium): 3 floors up / neighbors point and gasp / phone cameras come out.
   - Beat 3 (Absurd): Skyscraper punching through clouds / floating siren / principal slipping.
4. **Last 4–6s — Final-Shot Twist**: Reverse the rule onto the narrator or an authority figure on a tight reaction close-up (e.g., *"I told the mayor I never lie... and my front door just hit the moon."*).

### Archetype B: "Midnight Rules" / Uncanny Horror (35–55s)
1. **0–4s — The Rule & Warning Sign**: Establish cobalt-night atmosphere with a glowing sign, clock hitting `11:59`, or creepy street. State the #1 survival rule.
2. **4–16s — The Three Rules (Quick Cuts)**: Show each rule visually (lock the door, cover the mirror, ignore the knock). Use tight close-ups + warm interior lamp vs cold blue shadows.
3. **16–36s — The Violation & Slow Dread**: The protagonist breaks a rule (or realizes someone else broke it). Use **slow camera push-ins**, **head turning alone**, **flickering lights**, and a **stretched tall shadow silhouette (`scale = 1.45`)**.
4. **Last 5s — Chilling Final Reveal**: Vertigo dolly zoom or tight close-up where a reflection smiles (`evil`), whispers, or steps out of the frame.

### Archetype C: School / Workplace Chaos Twist (25–40s)
1. **0–3s — Mid-Action Crisis**: Open mid-chaos (gravity just flipped, everyone's grade floats over their head, the substitute teacher is a 3-meter robot).
2. **3–18s — Chain Reaction**: 2–3 distinct characters react differently (the nerd, the prankster, the panicked principal). Cut rapidly between wide chaos and close-up reactions.
3. **Last 5s — Deadpan Irony Punchline**: Slow down to deadpan silence (`deadpan` face) before one final absurd payoff.

### Archetype D: "Huss Huss Huss" Grind-vs-Party Contrast Comedy (Separate Series, 60–90s)
*A standalone meme comedy series built around extreme solitary grinding vs. everyone else partying—punctuated by the **fixed `"HUSS! HUSS! HUSS!"` sound clip** (NEVER read by TTS!).*
1. **0–6s — Contrast Hook + First Double Huss**: Open on the stark contrast (*"Everybody else is out partying every night... except me."*), then immediately cut to an intense training/grind close-up synced to `double` (`huss-double.mp3`, 6 rapid `"HUSS!"` hits!).
2. **6–25s — Escalating Contrast + Rapid Grind Montage**: Show specific funny examples of peers/neighbors/grandma goofing off, then snap back to *"But not me"* -> `double` Huss -> *"Day by day"* -> `single` Huss (fast jump-cuts across sunny day, sunset, rain, midnight!).
3. **25–50s — The Big Showdown & Payoff**: Protagonist enters the big tournament/contest, everyone laughs, protagonist unleashes a `double` Huss domination streak, crowd goes dead silent, and protagonist drops the signature deadpan punchline (*"While you were out partying."*).
4. **50–75s — Ironic Reversal + Final Huss Tag**: The next night the whole town is silent—then every window erupts in `double` Huss as everyone starts grinding (guitar, karate, push-ups!), leaving the protagonist alone to throw a tiny silly party before one final `single` Huss tag!
5. **Audio & Beat-Sync Rule**: Write ONLY the spoken narration lines for TTS (`generate_voiceover` or `local-tts.mjs`), omitting `"huss huss huss"`, then splice `assets/huss-single.mp3` & `assets/huss-double.mp3` cleanly at the pause points via `scripts/splice-huss.mjs`. During `timings.hussBeats`, use `hits` **only to sync the core physical action cleanly on beat** (e.g., basketball bounce hitting the court right on each Huss hit, or a clean push-up/rep per beat) with a **steady camera**—no extra exaggerated gimmicks (no camera shake, no FOV pumping, no spammed `"HUSS!"` bouncing captions, no overacting)!

---

## 3. Rewrite Weak Narration Into Stageable 3D Beats

| Weak (Abstract / Static) | Strong (Directable 3D Visuals) |
| --- | --- |
| *"Everyone in our town is very scared of lying."* | *"In this town, every lie launches your house one floor into the sky."* |
| *"Then my friend lied and everyone was shocked."* | *"Jake told the teacher his dog ate his homework. Boom—his roof ripped past the clouds."* |
| *"At midnight something scary happened in the bathroom."* | *"At twelve oh one, I waved at the bathroom mirror. My reflection didn't wave back—it smiled and walked out the door."* |

---

## 4. Mandatory Director Storyboard (`storyboard.md` or `storyboard.json`)

**Never jump straight from script to coding `scene.js`!**
Right after generating `timings.json`, inspect the exact word timestamps and build a beat-by-beat shot plan. Every 1.8–3.2s gets its own shot entry:

```json
[
  {
    "shot": 1,
    "t0": 0.0,
    "t1": 2.4,
    "words": "In this town, every time you tell a lie...",
    "camera": "Establishing swoop from high street (0, 3.4, 8.2) down to (0.4, 1.5, 4.8), fov 46->42",
    "staging": "Hero (custom teal striped sweater + backpack) at x=-0.65 walking in; Rival (custom red zip hoodie + green cap) at x=0.55 smirking in front of yellow house",
    "acting": "Hero walks in via walkAlongPath & gestures toward red house (talk); Rival crosses arms (smug)",
    "vfx": "Floating street sign 'HONESTY AVE'"
  },
  {
    "shot": 2,
    "t0": 2.4,
    "t1": 4.9,
    "words": "...your house shoots one floor taller.",
    "camera": "Low-angle wide (0.9, 0.85, 5.4) tilting up as red house launches +2.4m",
    "staging": "Red house second story springs upward with easeOutBack + dust puff ring + '+1 LIE' popup",
    "acting": "Hero jumps back (shock); Rival sweats nervously (worried)",
    "vfx": "Dust ring expansion + glowing '+1 LIE' billboard"
  }
]
```

**Why this matters:** When every `t0`/`t1` is anchored to exact words from `timings.json`, your camera cuts, facial snaps, and prop launches land with millisecond precision—zero drift!
