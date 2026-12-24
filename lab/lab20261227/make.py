import json, os
import cipher as C

B = []
def add(say, k="room", by=None, **kw):
    b = {"say": say, "k": k, **kw}
    if by: b["by"] = by
    B.append(b)
    return b
def P(who, x=960, y=640, s=1.0, **kw): return {"who": who, "x": x, "y": y, "s": s, **kw}
def O(n, x=960, y=560, s=1.0, **kw): return {"n": n, "x": x, "y": y, "s": s, **kw}
def W(src="all", **kw): return {"src": src, **kw}
def sfx(*n): return [{"n": x, "at": a, "v": v} for x, a, v in n]
def cu(x, y, z, z2=None, dx=0, dy=0): return [x, y, z, x + dx, y + dy, z2 or z * 1.08]
WIDE = [960, 540, 1.0, 960, 540, 1.09]
OUT = [960, 540, 1.16, 960, 540, 1.02]
def room(say, bg, people=None, props=None, by=None, desk=True, **kw):
    return add(say, "room", by, bg=bg, people=people or [], props=props or [], desk=desk, **kw)
def obj(say, n, bg="study", s=1.4, y=600, by=None, t=None, t2=None, at=None, **kw):
    o = O(n, 960, y, s)
    for k, v in (("t", t), ("t2", t2), ("at", at)):
        if v is not None: o[k] = v
    return add(say, "room", by, bg=bg, desk=True, props=[o] + kw.pop("more", []), **kw)
def rook(say, mood="happy", pose="idle", bg="study", x=1180, items=None, cam=None, **kw):
    return room(say, bg, [P("rookie", x, 660, 1.3, mood=mood, pose=pose, look=-1)], items or [], by="rookie", cam=cam or cu(x - 140, 470, 1.35), **kw)

# ---------------- cold open
room("One morning in September, a sculptor opened an email. Inside was the secret nobody could crack.", "home",
     [P("sculptor", 590, 620, 1.1, mood="calm", mood2="shock", at=0.45, look=1)], [O("email", 1310, 530, 1.0, t="Re: your code", at=0.3)], cam=cu(960, 520, 1.05, 1.25), sfx=sfx(("ding", 0.3, 0.3)))
room("It was his secret. He had guarded it for thirty-five years.", "home",
     [P("sculptor", 960, 640, 1.5, mood="scared", pose="clutch", look=0.6)], desk=False, cam=cu(960, 300, 1.3, 1.65), sfx=sfx(("riser", 0.0, 0.2)))
add("It was cut into a copper wall at the CIA, right under the noses of codebreakers.", "court", hi=4, cam=cu(1080, 560, 1.0, 1.3, 40, 60),
    people=[P("staff", 230, 810, 0.8, mood="think", to=[470, 810]), P("staff", 1800, 820, 0.85, mood="calm", to=[1600, 820], flip=True)])
add("Ninety-seven letters. No spaces. No mercy.", "wall", wall=W("k4", cols=20, rows=5, q=True), cam=cu(960, 540, 1.0, 1.18))
obj("The senders never broke the code. The sculptor had made one mistake.", "scraps", s=1.25, y=560, at=0.35, fg="hands", sfx=sfx(("paper", 0.35, 0.4)))
add("Eleven weeks later, somebody still paid nearly a million dollars for those letters.", "auction", props=[O("price", 960, 310, 1.1, at=0.55)], sfx=sfx(("stamp", 0.56, 0.35)))
obj("And the people who paid say they have never read them.", "envelope", bg="vault", s=1.3, y=640, at=2.0, t="never opened", cam=cu(960, 620, 1.1, 1.35))
add("So what did they buy? First, you're going to break part of this wall yourself.", "court", build=False, hi=1, cam=cu(1150, 500, 1.55, 1.05), song="piano",
    people=[P("rookie", 260, 860, 0.85, mood="happy", pose="point")])

# ---------------- 1: the wall
obj("Rewind to nineteen eighty-eight. The CIA has a new building, and it wants art.", "calendar", bg="office", t="THE CIA|1988|NOVEMBER", at=0.1, s=1.3, y=560, wipe=True, sfx=sfx(("whoosh", 0.0, 0.3), ("paper", 0.2, 0.25)))
room("The job goes to Jim Sanborn, a sculptor from Washington who likes things you can't see.", "studio",
     [P("sculptor", 760, 640, 1.2, mood="smug", pose="think", look=0.5)], [O("magnifier", 1300, 560, 0.9)], cam=cu(960, 520, 1.0, 1.15, -60))
room("The fee is two hundred and fifty thousand dollars. The theme is spying.", "office",
     [P("director", 620, 620, 1.1, mood="calm", pose="point", look=1), P("sculptor", 1350, 640, 1.1, mood="happy", pose="idle", look=-1)], cam=WIDE)
room("There's one problem. Sanborn knows stone. He doesn't know codes.", "studio",
     [P("sculptor", 960, 640, 1.4, mood="sad", mood2="think", pose="shrug")], cam=cu(960, 400, 1.2, 1.4))
room("So the agency introduces him to Ed Scheidt, its retiring chief of codes.", "office",
     [P("sculptor", 520, 640, 1.1, mood="calm", look=1), P("wizard", 2250, 640, 1.15, to=[1320, 640], mood="sly", look=-1)], cam=WIDE, sfx=sfx(("creak", 0.1, 0.25)))
room("The director of the CIA had a nickname for him. The Wizard of Codes.", "office",
     [P("wizard", 960, 650, 1.5, mood="smug", pose="think", look=0)], [O("tag", 960, 880, 1.0, t="THE WIZARD")], desk=False, cam=cu(960, 380, 1.25, 1.45), flash=0.55, sfx=sfx(("ding", 0.55, 0.3)))
room("For four months, Sanborn learns how to hide words.", "cafe",
     [P("wizard", 1330, 620, 1.05, mood="calm", pose="write", look=-1), P("sculptor", 590, 620, 1.05, mood="think", pose="think", look=1)], [O("stack", 960, 760, 0.55)], cam=OUT)
obj("Then he cuts almost two thousand letters into copper. By hand. With jigsaws.", "saw", bg="studio", s=1.3, y=560, t="K", sfx=sfx(("buzz", 0.1, 0.2), ("buzz", 0.55, 0.2)))
add("In November nineteen ninety, it's unveiled. A copper scroll, a petrified tree, a pool of water.", "court", build=True, cam=cu(960, 560, 1.0, 1.12), flash=0.0, sfx=sfx(("boom", 0.05, 0.25)))
add("He calls it Kryptos. Greek for hidden.", "wall", wall=W("all", cols=26, rows=8, **{"from": 0}, label=["KRYPTOS", "means HIDDEN"]), cam=cu(960, 560, 1.12, 1.0), sfx=sfx(("pop", 0.3, 0.25)))
add("It has four messages. Each one is meant to be harder than the last.", "room", bg="studio", desk=False, props=[O("four", 960, 500, 1.25, t="0")], cam=OUT)
room("The boss of the CIA wants the answers. In case it says something embarrassing.", "office",
     [P("director", 600, 620, 1.15, mood="angry", mood2="calm", pose="reach", look=1), P("sculptor", 1400, 640, 1.15, mood="sly", look=-1)], cam=WIDE)
obj("So at the ceremony, Sanborn hands him an envelope, sealed with wax.", "envelope", bg="hall", s=1.5, y=640, at=2.0, t="FOR THE DIRECTOR", fg="hands", sfx=sfx(("stamp", 0.4, 0.25)))
room("Fifteen years later, Sanborn admits the envelope was missing something. The last answer.", "studio",
     [P("sculptor", 700, 640, 1.3, mood="sly", pose="shrug", look=0.4)], [O("envelope", 1400, 660, 0.8, at=0.4)], cam=cu(960, 480, 1.05, 1.2, -80))
room("That's his problem!", "studio", [P("sculptor", 960, 660, 1.6, mood="happy", pose="shrug")], by="sculptor", desk=False, cam=cu(960, 350, 1.35, 1.55))
room("The Wizard expects the puzzle to hold for five to ten years.", "office",
     [P("wizard", 620, 640, 1.2, mood="smug", pose="point", look=1)], [O("calendar", 1340, 510, 0.95, t="SOLVED BY|2000|at the latest", at=0.3)], cam=cu(960, 520, 1.0, 1.15))
rook("Five to ten years? Give me one evening.", "smug", "cheer")
room("This is your partner tonight. They've never solved anything, and feel great about it.", "study",
     [P("rookie", 960, 670, 1.35, mood="happy", pose="hold", item="magnifier")], cam=cu(960, 480, 1.0, 1.3))

# ---------------- 2: your first code
add("So let's give them part one. Sixty-three letters, straight off the wall.", "wall", wall=W("k1", cols=16, rows=4, label=["PART ONE", "63 LETTERS"]), cam=cu(960, 540, 0.95, 1.1), song="sneaky", sfx=sfx(("whoosh", 0.0, 0.25)))
rook("It's gibberish. Somebody sat on the keyboard.", "angry", "facepalm", items=[O("letter", 560, 620, 0.7, t="E M U F P H Z")])
add("It's not. It's a very old trick called a Vigenère cipher, and it needs two things.", "strip", strip={"c": "EMUFPHZ", "k": "???????", "names": ["CODE", "SECRET WORD", ""]}, cam=cu(960, 480, 1.0, 1.1))
add("First, a strange alphabet. It starts with K, R, Y, P, T, O, S. Then the rest, in order.", "strip", strip={"c": "KRYPTOS", "p": "ABCDEFG", "have": 7, "names": ["THEIRS", "", "NORMAL"]}, cam=cu(960, 540, 1.15, 1.0))
add("Slide it one step on every row, and you get twenty-six alphabets stacked like stairs.", "table", table={}, cam=cu(960, 560, 1.0, 1.06), sfx=sfx(("tick", 0.2, 0.3), ("tick", 0.4, 0.3), ("tick", 0.6, 0.3)))
add("That table is cut into the other half of the sculpture. They put the tool right there.", "court", cam=cu(1420, 520, 1.6, 1.9), people=[P("staff", 1750, 860, 0.7, mood="think", pose="point", flip=True)])
add("Second, a secret word. For part one, it's PALIMPSEST.", "strip", strip={"c": "EMUFPHZ", "k": "PALIMPS", "names": ["CODE", "SECRET WORD", ""]}, cam=cu(960, 540, 1.0, 1.2), sfx=sfx(("pop", 0.6, 0.3)))
room("A palimpsest is a page that was scraped clean and written over. Sanborn is showing off.", "study",
     [P("sculptor", 420, 650, 1.15, mood="think", mood2="smug", at=0.65, pose="point", look=1)], [O("palimpsest", 1260, 540, 1.2)], cam=cu(960, 530, 1.0, 1.14, 60), sfx=sfx(("paper", 0.1, 0.3), ("creak", 0.2, 0.2), ("pop", 0.68, 0.25)))
add("Write the word under the code, letter under letter. When it runs out, start again.", "strip", strip={"c": "EMUFPHZLRF", "k": "PALIMPSEST", "names": ["CODE", "KEY", ""]}, cam=cu(960, 480, 1.05, 1.12, 40))
add("Now your first letter. The code says E. The key says P.", "strip", strip={"c": "EMUFPHZ", "k": "PALIMPS", "p": "BETWEEN", "mark": [0], "cursor": 0}, cam=cu(770, 500, 1.3, 1.45))
add("Step one. Find the row that starts with P.", "table", table={"key1": "P", "ch": "E", "step": 0}, cam=cu(960, 470, 1.0, 1.3, -60, -40), sfx=sfx(("whoosh", 0.1, 0.25)))
add("Step two. Walk along that row until you hit the code letter, E.", "table", table={"key1": "P", "ch": "E", "step": 1}, cam=cu(760, 420, 1.45, 1.6), sfx=sfx(("tick", 0.25, 0.3), ("tick", 0.4, 0.3), ("ding", 0.56, 0.25)))
add("Step three. Go straight up to the top row. What do you land on?", "table", table={"key1": "P", "ch": "E", "step": 2}, cam=cu(760, 370, 1.4, 1.55, 0, -40), hold=0.8, sfx=sfx(("riser", 0.1, 0.2)))
add("B. You have just read the first letter on a wall at the CIA.", "strip", strip={"c": "EMUFPHZ", "k": "PALIMPS", "p": "BETWEEN", "go": 1, "mark": [0]}, cam=cu(850, 560, 1.2, 1.3), sfx=sfx(("ding", 0.15, 0.35)))
rook("I did it! I'm a spy!", "happy", "cheer", sfx=sfx(("pop", 0.1, 0.3)))
add("You're one letter in. Next, row A, find M, go up.", "table", table={"key1": "A", "ch": "M", "step": 2}, cam=cu(960, 450, 1.1, 1.3, 60, -60))
add("E. Then row L, find U, go up. T.", "strip", strip={"c": "EMUFPHZ", "k": "PALIMPS", "p": "BETWEEN", "have": 1, "go": 2}, cam=cu(960, 540, 1.1, 1.18), sfx=sfx(("pop", 0.15, 0.25), ("pop", 0.4, 0.25)))
add("Keep going. Seven letters later, you have a whole word. Between.", "strip", strip={"c": "EMUFPHZ", "k": "PALIMPS", "p": "BETWEEN", "have": 3, "go": 4}, cam=cu(960, 560, 1.2, 1.05), sfx=sfx(("ding", 0.75, 0.3)))
add("Finish all sixty-three, and the wall turns into English.", "wall", wall=W("k1", cols=16, rows=4, solve=0.12), cam=cu(960, 540, 1.0, 1.15), sfx=sfx(("tick", 0.2, 0.3), ("tick", 0.45, 0.3), ("ding", 0.8, 0.3)))
add("Between subtle shading and the absence of light lies the nuance of iqlusion.", "room", "sculptor", bg="studio", desk=True, people=[P("sculptor", 460, 640, 1.15, mood="sly", look=1)], props=[O("letter", 1290, 560, 0.95, t="Part one", t2="iqlusion")], cam=cu(960, 520, 1.0, 1.18, 90), song="piano", hold=0.5)
rook("Iqlusion? Ha! You made a mistake.", "smug", "point")
add("Not yours. That is what the wall really says. Sanborn says the misspelling is deliberate.", "wall", wall=W("k1", cols=16, rows=4, solve=-1, hi=[[56, 1, "#ff7a6b"]], sweep=False), cam=cu(980, 640, 1.25, 1.7), sfx=sfx(("buzz", 0.3, 0.2)))
room("Now your turn, with no help. Part two. The secret word is ABSCISSA.", "study", [P("rookie", 560, 660, 1.15, mood="think", pose="think", look=1)], [O("axis", 1320, 540, 0.9)], cam=WIDE, sfx=sfx(("whoosh", 0.0, 0.25)))
add("Three code letters. V, F, P. Three key letters. A, B, S. Pause and try it.", "strip", strip={"c": "VFP", "k": "ABS", "p": "ITW", "s": 150}, cam=cu(960, 540, 1.0, 1.12), hold=2.6, sfx=sfx(("tick", 0.6, 0.3), ("tick", 0.75, 0.3), ("tick", 0.9, 0.3)))
add("I, T, W. The start of, it was totally invisible. If you got that, you can really do this.", "strip", strip={"c": C.K2[:9], "k": "ABSCISSAA", "p": C.P2[:9], "go": 9}, cam=cu(960, 540, 1.0, 1.06), sfx=sfx(("ding", 0.2, 0.35)))
rook("So why did anyone find this hard?", "think", "shrug")
obj("Because nobody gave them the secret words. They had to dig those out of the gibberish.", "question", bg="study", s=1.1, y=520, more=[O("stack", 360, 740, 0.55), O("lamp", 1560, 620, 0.75)], cam=OUT)

# ---------------- 3: who got there, and what it says
room("In nineteen ninety-one, analysts from the National Security Agency copied down the letters.", "office",
     [P("geek", 640, 640, 1.1, mood="think", pose="write"), P("analyst", 1300, 640, 1.1, mood="sly", pose="write", flip=True)], cam=cu(960, 500, 1.0, 1.15, 60), wipe=True, sfx=sfx(("paper", 0.3, 0.3)))
obj("Three of them had parts one to three cracked by nineteen ninety-three. Then they kept quiet.", "tape", bg="lab", s=1.25, y=540, more=[O("stamp", 960, 560, 0.9, t="SILENCE", at=0.65)], sfx=sfx(("stamp", 0.65, 0.35)))
room("So in nineteen ninety-eight, a CIA analyst named David Stein thought he was first.", "cafe",
     [P("analyst", 700, 640, 1.25, mood="think", mood2="happy", at=0.6, pose="write", look=0.5)], [O("lunch", 1310, 790, 0.85)], cam=cu(880, 480, 1.1, 1.3))
obj("He used pencil, paper, and about four hundred hours of lunch breaks.", "lunch", bg="cafe", s=1.4, y=700, more=[O("tag", 960, 280, 1.2, t="400 HOURS")], fg="hands")
obj("A year later, Jim Gillogly of California did it by computer and told the world.", "oldpc", bg="study", s=1.35, y=570, cam=cu(960, 520, 1.0, 1.2), sfx=sfx(("tick", 0.2, 0.3), ("ding", 0.62, 0.3)))
room("When Stein showed his work, the Wizard had a note for him.", "hall",
     [P("analyst", 560, 640, 1.15, mood="happy", mood2="shock", at=0.7, look=1), P("wizard", 2100, 660, 1.2, to=[1360, 660], mood="sly", look=-1)], cam=WIDE, desk=False)
room("The solution is correct, but you didn't do it in the way I intended you to do it.", "hall", [P("wizard", 960, 660, 1.6, mood="smug", pose="point", look=-0.5)], by="wizard", desk=False, cam=cu(960, 370, 1.3, 1.5))
add("Part two gets strange. Something invisible, using the earth's magnetic field.", "wall", wall=W("k2", cols=31, rows=12, solve=0.05), cam=cu(960, 480, 1.0, 1.3, 0, -60), song="sneaky", sfx=sfx(("rumble", 0.1, 0.2)))
add("Does Langley know about this? They should. It's buried out there somewhere.", "court", "sculptor", hi=2, dark=True, cam=cu(900, 640, 1.2, 1.55, 100, 100), hold=0.4,
    people=[P("sculptor", 260, 850, 0.85, mood="sly", pose="point", look=1)])
obj("It even gives map coordinates, about a hundred and seventy-four feet from the sculpture.", "magnifier", s=1.0, y=420)
B[-1].clear(); B[-1].update({"say": "It even gives map coordinates, about a hundred and seventy-four feet from the sculpture.", "k": "map", "cam": cu(960, 500, 1.0, 1.18, 60, 40), "sfx": sfx(("pop", 0.7, 0.3))})
rook("Get me a shovel.", "happy", "point", bg="office", items=[O("tag", 620, 500, 1.0, t="CIA LAWN")])
room("Who knows the exact location? Only W W. That's William Webster, the envelope man.", "office",
     [P("director", 720, 640, 1.3, mood="think", mood2="shock", at=0.6, pose="hold", item="envelope")], [O("tag", 1400, 440, 1.1, t="ONLY WW")], cam=cu(960, 480, 1.05, 1.2))
add("Part three changes the rules. Every letter is correct. They're just in the wrong seats.", "wall", wall=W("k3", cols=31, rows=11, hi=[[191, 1], [46, 1], [238, 1], [93, 1], [285, 1], [140, 1]], sweep=False), cam=cu(960, 540, 1.0, 1.15), sfx=sfx(("whoosh", 0.1, 0.25)))
add("Shuffle them back, and you're outside King Tut's tomb in nineteen twenty-two.", "tomb", open=0, props=[O("candle", 420, 760, 0.9)], fg="ots", fgx=1560, cam=cu(960, 540, 1.0, 1.15), song="piano", sfx=sfx(("creak", 0.2, 0.3)))
add("He makes a tiny hole, pushes in a candle, and peers into the dark.", "tomb", props=[O("candle", 940, 400, 0.6, to=[1120, 330])], fg="ots", fgx=420, cam=cu(1060, 400, 1.25, 1.7), sfx=sfx(("rumble", 0.2, 0.2)))
add("The last words of part three are a question. Can you see anything?", "wall", wall=W("k3", cols=31, rows=11, solve=-1, hi=[[318, 18, "#ffd98a"]]), cam=cu(960, 720, 1.3, 1.7), hold=0.6)
add("Three doors open. Then you reach the bottom of the wall, and everything stops.", "room", bg="vault", desk=False, props=[O("four", 960, 500, 1.3, t="3", at=0.1)], cam=cu(960, 500, 1.0, 1.1, 90), sfx=sfx(("ding", 0.15, 0.3), ("boom", 0.7, 0.3)))

# ---------------- 4: ninety-seven letters
add("Part four. Ninety-seven letters. The Wizard was very pleased with this one.", "wall", wall=W("k4", cols=20, rows=5, hi=[[0, 4, "#ffd98a"]], label=["PART FOUR"]), cam=cu(960, 540, 1.2, 1.0), song="sneaky", wipe=True, sfx=sfx(("boom", 0.05, 0.3)))
room("I saved the best for last.", "study", [P("wizard", 960, 660, 1.55, mood="smug", pose="think")], by="wizard", cam=cu(960, 380, 1.25, 1.5))
add("Then, in two thousand six, Sanborn found a mistake in his own wall.", "court", hi=2, cam=cu(1150, 560, 1.3, 1.6), people=[P("sculptor", 330, 800, 1.0, mood="think", mood2="shock", at=0.55, pose="hold", item="magnifier", look=1)], sfx=sfx(("buzz", 0.6, 0.2)))
add("Everyone had part two ending, I D by rows. For seven years, people chased those rows.", "strip", strip={"c": C.K2[-8:], "p": "IDBYROWS", "have": 8, "bad": True, "names": ["CODE", "", "WE READ"]}, cam=cu(960, 540, 1.0, 1.14))
add("He had left one letter off, to make it look neater. Put it back and it says, layer two.", "strip", strip={"c": "", "p": "XLAYERTWO", "go": 9, "names": ["CODE", "", "REALLY"]}, cam=cu(960, 540, 1.12, 1.0), sfx=sfx(("stamp", 0.2, 0.3), ("ding", 0.8, 0.3)))
# the corrected tail: one extra code letter, the same one cipher.py puts back
B[-1]["strip"]["c"] = C.X_LETTER + C.K2[-8:]
B[-1]["strip"]["mark"] = [0]
assert C.P2FIX[-9:] == "XLAYERTWO"
rook("Layer two of what?", "shock", "shrug")
obj("Nobody knows. That's still on the list.", "question", bg="vault", s=1.0, y=520, cam=cu(960, 520, 1.25, 1.0))
obj("So Sanborn starts handing out answers. In twenty ten, one word. Berlin.", "calendar", bg="studio", t="CLUE ONE|BERLIN|2010", s=1.3, y=560, at=0.2, sfx=sfx(("paper", 0.2, 0.3)))
B[-1]["props"][0].update(n="scraps", t="BERLIN", s=1.5, y=580)
add("These six letters, right here, N Y P V T T, mean Berlin.", "wall", wall=W("k4", cols=20, rows=5, hi=[[63, 6]], num=True), cam=cu(760, 650, 1.45, 1.65), sfx=sfx(("pop", 0.3, 0.3)))
add("Four years later, he adds the next word. Clock.", "wall", wall=W("k4", cols=20, rows=5, hi=[[63, 6, "#59e0c8"], [69, 5]], num=True), cam=cu(1100, 650, 1.7, 1.4), sfx=sfx(("pop", 0.6, 0.3)))
obj("Solvers study the Berlin Clock, which tells time in blinking coloured lamps.", "berlin", bg="news", s=1.3, y=560, cam=cu(960, 500, 1.0, 1.2), sfx=sfx(("tick", 0.2, 0.3), ("tick", 0.5, 0.3), ("tick", 0.8, 0.3)))
obj("Years later, Sanborn says he meant a different one. The World Clock.", "worldclock", bg="news", s=1.35, y=640, cam=cu(960, 460, 1.3, 1.0), sfx=sfx(("buzz", 0.3, 0.2)))
add("In twenty twenty, two more words. East, and Northeast.", "wall", wall=W("k4", cols=20, rows=5, hi=[[21, 4, "#ffd98a"], [25, 9, "#ffb347"]], num=True), cam=cu(900, 470, 1.3, 1.5), sfx=sfx(("pop", 0.3, 0.3), ("pop", 0.65, 0.3)))
add("That's twenty-four of the ninety-seven letters. A quarter of the answer, for free.", "wall", wall=W("k4", cols=20, rows=5, hi=[[21, 13, "#ffd98a"], [63, 11, "#59e0c8"]]), cam=cu(960, 540, 1.3, 1.02), sfx=sfx(("ding", 0.6, 0.3)))
rook("Then it's easy! Work the secret word backwards!", "happy", "cheer")
add("Good idea. Try it on East. The key you'd need is R, D, U, M.", "strip", strip={"c": "FLRV", "k": "RDUM", "p": "EAST", "have": 4, "s": 150, "names": ["CODE", "KEY?", "CLUE"]}, cam=cu(960, 540, 1.0, 1.15), sfx=sfx(("buzz", 0.75, 0.25)))
add("Now Berlin. E, L, Y, O, I, E. That's not a word. That's a cat on a piano.", "strip", strip={"c": "NYPVTT", "k": "ELYOIE", "p": "BERLIN", "have": 6, "names": ["CODE", "KEY?", "CLUE"]}, cam=cu(960, 540, 1.12, 1.0), sfx=sfx(("buzz", 0.6, 0.25)))
rook("Fine. I'll just ask a computer.", "smug", "hold", items=[O("laptop", 560, 620, 0.8, t="ASK ANYTHING", t2="SOLVE PART FOUR")])
obj("Plenty do. Sanborn says artificial intelligence flooded him with meaningless answers.", "mail", bg="home", s=1.2, y=640, cam=cu(960, 540, 1.15, 1.0), sfx=sfx(("paper", 0.1, 0.3), ("paper", 0.5, 0.3)))
obj("And humans are no calmer. In twenty twenty, he described one solver.", "clock", bg="home", s=1.2, y=520, sfx=sfx(("tick", 0.2, 0.3), ("tick", 0.6, 0.3)))
room("Once a week, at exactly the same second, I think it's Tuesdays at eight twenty-three in the morning.", "home",
     [P("sculptor", 620, 640, 1.3, mood="sad", mood2="scared", pose="facepalm")], [O("clock", 1420, 420, 0.75)], by="sculptor", cam=cu(900, 460, 1.1, 1.3))
room("That had gone on for two and a half years.", "home", [P("sculptor", 800, 640, 1.2, mood="sad", look=0.8)], [O("laptop", 1350, 620, 0.75, t="ONE NEW MESSAGE", t2="I SOLVED IT")], cam=OUT, sfx=sfx(("ding", 0.3, 0.3)))

# ---------------- 5: the reversal
obj("August, twenty twenty-five. Sanborn is nearly eighty, and he has had enough.", "letter", bg="studio", s=1.1, y=520, t="Dear Kryptos fans,", cam=cu(960, 480, 1.0, 1.25), wipe=True, song="piano", sfx=sfx(("paper", 0.1, 0.3)))
room("I no longer have the physical, mental, or financial resources.", "studio",
     [P("sculptor", 960, 650, 1.45, mood="sad", look=-0.3)], by="sculptor", cam=cu(960, 390, 1.2, 1.45))
add("He'll auction the answer around his eightieth birthday, for maybe half a million dollars.", "auction", props=[O("price", 960, 310, 1.0, t="500000", t2="ESTIMATE", at=0.65)], cam=cu(960, 540, 1.0, 1.1), sfx=sfx(("ding", 0.6, 0.3)))
room("He hopes the winner will never tell anyone. Power, he writes, lives in the secret.", "studio",
     [P("sculptor", 560, 640, 1.1, mood="think", pose="hold", item="envelope")], [O("candle", 1340, 660, 1.0)], cam=cu(960, 520, 1.1, 1.0))
add("So one buyer will know, and the rest of the world never will. That's the deal.", "court", dark=True, hi=4, cam=cu(960, 640, 1.45, 1.1), people=[P("buyer", 1650, 830, 0.9, mood="sly", pose="think", look=-1)])
add("Then two writers, Jarett Kobek and Richard Byrne, read the auction listing.", "room", bg="news", desk=True, people=[P("writerA", 560, 620, 1.1, mood="think", look=1), P("writerB", 1360, 620, 1.1, mood="calm", mood2="shock", at=0.7, look=-1)], props=[O("laptop", 960, 720, 0.7, t="AUCTION LOT", t2="CODING CHARTS")], cam=WIDE, song="sneaky")
add("It mentions that Sanborn's coding charts are sitting in an archive. At the Smithsonian.", "archive", people=[P("writerA", 620, 760, 0.75, mood="sly", pose="point", look=1)], cam=cu(960, 500, 1.0, 1.35), sfx=sfx(("creak", 0.4, 0.3)))
rook("Wait. Wait wait wait. Can you just go and look?", "shock", "clutch", bg="news")
add("You can. That's what an archive is for.", "archive", people=[P("writerB", 700, 760, 0.95, mood="happy", pose="idle")], props=[O("box", 1200, 800, 0.8, at=2.0)], cam=cu(960, 560, 1.15, 1.05))
add("Byrne goes, opens the folders, and photographs the papers.", "archive", people=[P("writerB", 520, 740, 1.0, mood="think", pose="hold", item="magnifier", look=1)], props=[O("box", 1150, 760, 1.15, at=0.15)], cam=cu(1000, 620, 1.1, 1.4), flash=0.65, sfx=sfx(("paper", 0.2, 0.35), ("snap", 0.65, 0.35)))
obj("Later, Kobek looks closely and sees little scraps of paper, taped together.", "scraps", s=1.3, y=560, at=0.05, t="|||", fg="hands", cam=cu(960, 540, 1.0, 1.3), sfx=sfx(("paper", 0.15, 0.3)))
obj("On those scraps are words he knows. Berlin clock. East northeast.", "scraps", bg="news", s=1.45, y=560, at=0.0, cam=cu(960, 520, 1.3, 1.1), sfx=sfx(("pop", 0.35, 0.3), ("pop", 0.6, 0.3)))
add("It isn't a clue. It's the whole thing. Part four, in plain English.", "room", bg="news", desk=False, people=[P("writerA", 960, 660, 1.6, mood="shock", pose="clutch")], cam=cu(960, 370, 1.3, 1.6), flash=0.3, sfx=sfx(("boom", 0.3, 0.35)), song="piano")
obj("September third. Sanborn opens his email.", "calendar", bg="home", t="SEPTEMBER|3|2025", s=1.3, y=560, at=0.05, sfx=sfx(("paper", 0.1, 0.3), ("ding", 0.7, 0.3)))
room("He reads it, and confirms it. It's right.", "home", [P("sculptor", 620, 640, 1.3, mood="shock", mood2="sad", at=0.6, look=1)], [O("email", 1360, 540, 0.85, t="we have the text", at=0.05)], cam=cu(880, 420, 1.2, 1.5))
add("The mistake was his. He had packed those scraps into the archive himself, during cancer treatment.", "room", bg="studio", desk=True, people=[P("sculptor", 700, 620, 1.15, mood="sad", pose="hold", item="stack")], props=[O("box", 1340, 720, 0.85, at=2.0, t="FOR ARCHIVE")], cam=cu(960, 540, 1.0, 1.15), hold=0.4)
rook("So it's over. It's solved. Read it to me.", "happy", "reach")
add("Not so fast. The sale is in eleven weeks, and now two strangers have the thing being sold.", "room", bg="hall", desk=False, people=[P("writerA", 480, 700, 1.1, mood="calm", pose="hold", item="scraps", itemText="|||"), P("writerB", 960, 700, 1.1, mood="think"), P("sculptor", 1500, 700, 1.1, mood="scared", pose="clutch", look=-1)], cam=WIDE, song="sneaky")

# ---------------- 6: going, going
obj("First, Sanborn asks the Smithsonian to seal his files for fifty years. It does.", "box", bg="vault", s=1.3, y=640, at=2.0, more=[O("stamp", 960, 560, 1.0, t="UNTIL 2075", at=0.55)], sfx=sfx(("stamp", 0.55, 0.4)))
room("Then the two writers are asked to sign a promise of silence.", "office",
     [P("writerA", 560, 620, 1.1, mood="think", look=1), P("writerB", 1360, 620, 1.1, mood="angry", look=-1)], [O("letter", 960, 820, 0.55, t="NON DISCLOSURE", at=0.5)], cam=cu(960, 560, 1.0, 1.15))
add("They say no. They also say lawyers for the auction house then warned them about copyright.", "room", bg="office", desk=True, people=[P("writerB", 620, 640, 1.3, mood="angry", pose="shrug"), P("staff", 1420, 640, 1.2, mood="calm", pose="point", flip=False)], props=[O("stamp", 1020, 640, 0.9, t="NO", at=0.3)], cam=cu(960, 520, 1.1, 1.22, -50))
room("Still, both men tell the New York Times they won't publish it.", "news",
     [P("writerA", 720, 640, 1.15, mood="calm", pose="hold", item="envelope"), P("writerB", 1240, 640, 1.15, mood="happy")], [O("lock", 960, 850, 0.4, at=0.4)], cam=OUT, sfx=sfx(("snap", 0.45, 0.3)))
rook("Two people know it, and they won't say? That's torture.", "angry", "clutch")
add("It gets stranger. Do they actually have a solution?", "wall", wall=W("k4", cols=20, rows=5, q=True), cam=cu(960, 540, 1.25, 1.0))
room("One thing is to have the words. It's another to have the method.", "study",
     [P("dunin", 960, 660, 1.45, mood="sly", pose="think", look=0.4)], by="dunin", cam=cu(960, 390, 1.2, 1.4))
B[-2]["say"] = "It gets stranger. Do they actually have a solution? Elonka Dunin, who helps run a big Kryptos group, says this."
add("Knowing the word Between doesn't tell you how to get it from E, M, U.", "strip", strip={"c": "EMUFPHZ", "k": "???????", "p": "BETWEEN", "have": 7, "names": ["CODE", "METHOD", "WORDS"]}, cam=cu(960, 540, 1.0, 1.14))
add("For part four, the answer is out of the box, but the lock still hasn't been picked.", "room", bg="vault", desk=True, props=[O("lock", 660, 640, 0.9, at=2.0), O("scraps", 1400, 760, 0.55, t="|||")], cam=cu(960, 560, 1.0, 1.12, 40))
add("November twentieth. Sanborn is now eighty, and the sale goes ahead anyway.", "auction", cam=cu(960, 640, 1.3, 1.0), props=[O("calendar", 960, 320, 0.75, t="NOVEMBER|20|2025", at=0.1)], sfx=sfx(("ding", 0.5, 0.3)))
add("The leak is public. Everyone knows the answer has been seen. Do the bidders walk away?", "auction", people=[P("buyer", 1560, 640, 1.0, mood="think", pose="think", look=-1)], props=[O("gavel", 760, 560, 0.9, at=2.0)], cam=cu(1100, 560, 1.15, 1.3, 80), hold=0.5, sfx=sfx(("riser", 0.2, 0.25)))
add("They do not. It sells for nine hundred sixty-two thousand, five hundred dollars.", "auction", props=[O("price", 960, 280, 1.15, at=0.55), O("gavel", 1010, 660, 1.0, at=0.58)], cam=cu(960, 500, 1.0, 1.18), sfx=sfx(("riser", 0.0, 0.2), ("boom", 0.58, 0.45), ("stamp", 0.59, 0.3)))
rook("Nearly a million? For something that leaked?", "shock", "clutch", bg="hall")
add("Nearly double the top estimate. And the winner doesn't give a name.", "room", bg="hall", desk=False, people=[P("buyer", 960, 660, 1.45, mood="sly", pose="think")], props=[O("tag", 960, 900, 1.0, t="ANONYMOUS")], cam=cu(960, 420, 1.15, 1.4))
add("For seven months, someone out there owns the secret, and nobody knows who.", "sky", people=[P("buyer", 1420, 830, 0.9, mood="smug", pose="hold", item="envelope", look=-1)], props=[O("months", 520, 450, 0.95), O("question", 1420, 290, 0.5)], cam=cu(960, 540, 1.0, 1.15, 60), song="piano")

# ---------------- 7: the box nobody opens
room("In June twenty twenty-six, the winner steps forward. A technology investment firm called Paradigm.", "lab",
     [P("buyer", 500, 640, 1.15, mood="calm", pose="hold", item="envelope", look=1), P("geek", 1440, 650, 1.1, mood="happy", pose="cheer", look=-1)], [O("tag", 960, 330, 1.2, t="PARADIGM")], cam=WIDE, wipe=True, sfx=sfx(("whoosh", 0.0, 0.3)))
rook("Finally! They've read it. What does it say?", "happy", "clutch", bg="lab")
add("They say they didn't want to ruin the mystery, even for themselves.", "room", bg="vault", desk=True, people=[P("geek", 520, 620, 1.15, mood="sly", look=1)], props=[O("envelope", 1270, 700, 1.0, at=2.0, t="not even us")], cam=cu(960, 540, 1.0, 1.2), hold=0.4)
room("So Sanborn sat down and typed the answer into a computer himself.", "lab",
     [P("sculptor", 560, 620, 1.2, mood="think", pose="write", look=1)], [O("laptop", 1300, 640, 1.0, t="ENTER PLAIN TEXT", t2="XXXXXXXXXXXXXXXXXXX")], cam=cu(960, 540, 1.0, 1.15, 80), sfx=sfx(("tick", 0.2, 0.3), ("tick", 0.4, 0.3), ("tick", 0.6, 0.3)))
obj("A program turned it into a fingerprint that can't be run backwards. Then they wiped the laptop.", "lock", bg="lab", s=1.1, y=600, at=0.35, cam=cu(960, 540, 1.15, 1.0), sfx=sfx(("snap", 0.4, 0.4)))
add("Send a guess, and the machine compares fingerprints. It can say yes or no.", "room", bg="lab", desk=True, props=[O("laptop", 640, 620, 0.95, t="YOUR GUESS"), O("lock", 1420, 640, 0.7, at=0.7)], cam=WIDE, sfx=sfx(("buzz", 0.75, 0.25)))
obj("One guess costs one dollar, to stop machines from trying millions of them.", "coin", bg="lab", s=1.3, y=560, at=0.35, sfx=sfx(("tick", 0.35, 0.3), ("ding", 0.6, 0.3)))
rook("I have one dollar.", "smug", "hold", bg="lab", items=[O("coin", 640, 640, 0.6, at=2.0)])
add("You need ninety-seven letters, with East, Northeast, Berlin and Clock in the right seats.", "wall", wall=W("k4", cols=20, rows=5, hi=[[21, 4, "#ffd98a"], [25, 9, "#ffd98a"], [63, 6, "#59e0c8"], [69, 5, "#59e0c8"]], num=True), cam=cu(960, 540, 1.0, 1.15), sfx=sfx(("pop", 0.3, 0.25), ("pop", 0.6, 0.25)))
add("And one tiny hint. The seventy-fourth letter is a K, and it stays a K.", "strip", strip={"c": "MZFPK", "p": "CLOCK", "have": 4, "go": 1, "mark": [4], "s": 140, "names": ["CODE", "", "PLAIN"]}, cam=cu(960, 540, 1.1, 1.3), sfx=sfx(("ding", 0.3, 0.3)))
add("As of tonight, nobody has shown the method. Not codebreakers, not machines, not anyone at lunch.", "court", hi=4, cam=cu(960, 560, 1.3, 1.0), people=[P("staff", 270, 880, 0.75, mood="think", pose="think", to=[470, 880]), P("analyst", 1760, 880, 0.75, mood="sad", pose="facepalm")], song="piano")
obj("So, what did nearly a million dollars buy? Not the answer. They chose never to see it.", "envelope", bg="vault", s=1.4, y=630, at=2.0, t="97 letters", cam=cu(960, 610, 1.3, 1.05), hold=0.4)
add("They bought the job of keeping it. A secret that can tell you you're right, without ever telling you the answer.", "room", bg="vault", desk=True, people=[P("buyer", 960, 620, 1.25, mood="calm", pose="hold", item="lock", look=0)], cam=cu(960, 480, 1.0, 1.25), hold=0.3)
room("Power resides with a secret, not without it.", "studio", [P("sculptor", 960, 660, 1.45, mood="sly", pose="think", look=-0.3)], by="sculptor", cam=cu(960, 380, 1.3, 1.5), hold=0.6)
rook("Well, at least when somebody solves it, it's finished.", "happy", "shrug")
add("About that. When Sanborn made part four, he made another puzzle too. Ninety-seven letters.", "room", bg="studio", desk=True, props=[O("envelope", 660, 680, 1.0, at=2.0, t="PART FOUR"), O("envelope", 1340, 680, 1.0, at=2.0, t="PART FIVE", show=0.55)], fg="hands", cam=cu(960, 600, 1.15, 1.0), sfx=sfx(("boom", 0.57, 0.35)), song="sneaky")
add("It hasn't been released yet. The new owners plan to do that.", "room", bg="vault", desk=True, people=[P("geek", 1450, 640, 1.1, mood="sly", pose="hold", item="envelope", itemText="PART FIVE", look=-1)], props=[O("question", 620, 450, 0.75)], cam=WIDE)
rook("Another one?", "scared", "facepalm", sfx=sfx(("creak", 0.1, 0.25)))
add("Another one. You know how to read row P now. Good luck.", "court", hi=4, build=False, cam=cu(960, 540, 1.3, 1.04), hold=0.6, people=[P("rookie", 250, 870, 0.85, mood="think", mood2="happy", at=0.6, pose="write")])
add("Subscribe, and bring your pencil next time.", "court", cam=cu(960, 540, 1.0, 1.08), people=[P("sculptor", 270, 850, 0.85, mood="sly", pose="idle", look=1), P("rookie", 1680, 860, 0.85, mood="happy", pose="cheer", look=-1)], subscribe=True, hold=1.0)

# ---- shape: keep the turn (the sale, then the leak) near the middle; the decoding test comes after it
def at_(start):
    return next(i for i, b in enumerate(B) if b["say"].startswith(start))
def take(*starts):
    got = [B[at_(x)] for x in starts]
    for b in got: B.remove(b)
    return got
demo = take("Good idea. Try it on East", "Now Berlin. E, L")
ask = take("Then it's easy!")
take("Knowing the word Between", "Solvers study the Berlin Clock", "Years later, Sanborn says", "Layer two of what", "Nobody knows. That's still",
     "These six letters", "In nineteen ninety-one, analysts", "He used pencil, paper", "And humans are no calmer", "That had gone on", "That's twenty-four")
B[at_("Three of them had parts")].update(say="Analysts at the National Security Agency cracked parts one to three by nineteen ninety-three, then kept quiet.")
B[at_("So in nineteen ninety-eight")].update(say="In nineteen ninety-eight, the CIA's David Stein did it with a pencil, in four hundred hours of lunch breaks.")
B[at_("So Sanborn starts handing out")].update(say="So Sanborn starts handing out answers. In twenty ten, these six letters become Berlin.", k="wall", wall=W("k4", cols=20, rows=5, hi=[[63, 6]], num=True), cam=cu(760, 650, 1.45, 1.65), props=[])
B[at_("In twenty twenty, two more words")].update(say="In twenty twenty, East and Northeast. That's twenty-four letters of the answer, free.")
B[at_("Once a week, at exactly")].update(say="Once a week, at exactly the same second, I think it's Tuesdays at eight twenty-three in the morning.")
B[at_("Plenty do.")].update(say="He gets so many. Lately, he says, artificial intelligence has flooded him with meaningless ones.")
B[at_("Once a week, at exactly") - 0]
i = at_("Once a week, at exactly")
B.insert(i, {"say": "People send him solutions. In twenty twenty, he described one of them.", "k": "room", "bg": "home", "desk": True, "people": [], "props": [O("clock", 960, 520, 1.2)], "cam": WIDE, "sfx": sfx(("tick", 0.2, 0.3), ("tick", 0.6, 0.3))})
# after Dunin: you try it, with the very words the writers found
i = at_("One thing is to have the words") + 1
ask[0]["say"] = "Method? Easy! We have the words. Work the secret word backwards!"
demo[0]["say"] = "Good idea. Try it on East. The key you'd need is R, D, U, M."
B[i:i] = ask + demo
# the man who would not look
i = at_("Two people know it") + 1
B[i:i] = [{"say": "One man might be relieved. Back in nineteen ninety-nine, David Stein spoke about the last part.", "k": "room", "bg": "cafe", "desk": True, "people": [P("analyst", 700, 640, 1.2, mood="think", pose="think", look=1)], "props": [O("lunch", 1340, 790, 0.8)], "cam": cu(900, 480, 1.1, 1.25)},
          {"say": "Even if it's solved, I won't look.", "by": "analyst", "k": "room", "bg": "cafe", "desk": False, "people": [P("analyst", 960, 760, 1.5, mood="sly", pose="clutch")], "props": [], "cam": cu(960, 420, 1.2, 1.4)}]
# second round: the envelope's secret and the solver with the alarm clock pay off later, not sooner
env = take("Fifteen years later, Sanborn admits", "That's his problem!")
env[0]["say"] = "Surely the CIA has it anyway? Remember that envelope. Fifteen years later, Sanborn admits the last answer wasn't inside."
i = at_("Now Berlin. E, L") + 1
B[i:i] = env
tue = take("People send him solutions", "Once a week, at exactly", "He gets so many", "Fine. I'll just ask a computer")
tue[0]["say"] = "And guesses never stop. In twenty twenty, Sanborn described just one solver."
i = at_("One guess costs one dollar") + 1
B[i:i] = tue[:2]
take("So why did anyone find this hard", "Because nobody gave them the secret")
B[at_("So let's give them part one")]["say"] = "So let's give them part one. Sixty-three letters, straight off the wall."
# third round: order and two bridges
moved = [B[at_("Surely the CIA has it anyway")], B[at_("That's his problem")]]
for b in moved: B.remove(b)
i = at_("For part four, the answer") + 1
B[i:i] = moved
tue = take("And guesses never stop", "Once a week, at exactly")
tue[0]["say"] = "Guesses were a problem long before this. In twenty twenty, Sanborn described just one solver."
i = at_("I have one dollar") + 1
B[i:i] = tue
B[at_("So Sanborn starts handing out")]["say"] = "Still nobody can crack part four. So Sanborn gives answers away. In twenty ten, these six letters become Berlin."
B.insert(at_("August, twenty twenty-five"), {"say": "Still the guesses pour in. He says artificial intelligence has added a flood of nonsense.", "k": "room", "bg": "home", "desk": True, "people": [], "props": [O("mail", 960, 640, 1.2)], "cam": cu(960, 540, 1.15, 1.0), "sfx": sfx(("paper", 0.1, 0.3), ("paper", 0.5, 0.3))})
B.insert(at_("Analysts at the National Security"), {"say": "The first people to manage it had no secret words at all.", "k": "wall", "bg": "cafe", "wall": W("k1", cols=16, rows=4, style="paper", solve=0.15, label=["SECRET WORD", "? ? ? ? ?"]), "cam": cu(960, 580, 1.12, 1.0), "sfx": sfx(("paper", 0.05, 0.3), ("tick", 0.3, 0.3), ("tick", 0.55, 0.3))})
print("turn at", at_("August, twenty twenty-five"), "leak at", at_("Then two writers"), "of", len(B))
W0 = [len(b["say"].split()) for b in B]
print("by words: turn %.2f leak %.2f" % (sum(W0[:at_("August, twenty twenty-five")]) / sum(W0), sum(W0[:at_("Then two writers")]) / sum(W0)))

# ---- the rookie gets a new framing every time
FRAMES = [
    dict(x=1180, bg="study", cam=[1040, 500, 1.3, 1040, 480, 1.4]),
    dict(x=520, bg="office", cam=[960, 540, 1.0, 900, 520, 1.08], extra=[O("stack", 1420, 760, 0.6), O("magnifier", 1500, 420, 0.6)]),
    dict(x=1420, bg="home", cam=[1420, 420, 1.6, 1420, 400, 1.75]),
    dict(x=760, bg="cafe", cam=[900, 520, 1.15, 820, 480, 1.35], extra=[O("lunch", 1400, 780, 0.6)]),
    dict(x=960, bg="hall", cam=[960, 420, 1.5, 960, 400, 1.3], desk=False),
]
n = 0
for b in B:
    if b.get("by") == "rookie":
        F = FRAMES[n % len(FRAMES)]; n += 1
        p = b["people"][0]; dx = F["x"] - p["x"]; p["x"] = F["x"]; p["look"] = -1 if F["x"] > 960 else 1
        if not b["props"]:
            b["bg"] = F["bg"]; b["cam"] = F["cam"]; b["desk"] = F.get("desk", True); b["props"] = F.get("extra", [])
        else:
            b["cam"] = [960, 500, 1.05, 960, 490, 1.18]
            for o in b["props"]: o["x"] = 1920 - F["x"] if abs(F["x"] - 960) > 200 else 420
# ---- no cropped heads: keep every head (hat and raised hands too) inside the frame
for b in B:
    top = 1e9
    for p in b.get("people", []):
        t = p["y"] - 465 * p["s"]
        if t < 40: p["y"] += 40 - t; t = 40
        top = min(top, t)
    if top < 1e9 and b.get("cam") and b["k"] != "court":
        c = b["cam"]
        for i in (1, 4):
            c[i] = min(c[i], top - 15 + 540 / c[i + 1])
            c[i] = max(c[i], 540 / c[i + 1] - 180)

P_ = {"title": "Nobody Could Crack His CIA Code. Then He Made One Mistake.",
      "description": "A copper wall at CIA headquarters held a ninety-seven letter secret that beat codebreakers for thirty-five years, and then it slipped out in a way nobody planned. Learn to break part of Kryptos yourself, and find out why someone paid $962,500 for a secret they chose never to read.\n\nWould you have looked in that box? And what do you think part four says?\n\nSources:\nWikipedia, Kryptos: https://en.wikipedia.org/wiki/Kryptos\nCIA, Kryptos sculpture: https://www.cia.gov/legacy/headquarters/kryptos-sculpture/\nElonka Dunin's Kryptos pages: https://www.elonka.com/kryptos/\nJim Sanborn's open letter, August 2025: https://www.elonka.com/kryptos/OpenLetterAug2025.html\nScientific American: https://www.scientificamerican.com/article/a-solution-to-the-cias-kryptos-code-is-found-after-35-years/\nParadigm: https://www.paradigm.xyz/2026/06/kryptos\nWired: https://www.wired.com/2005/01/questions-for-kryptos-creator/ and https://www.wired.com/2013/06/analyst-who-cracked-kryptos/\nCNN: https://edition.cnn.com/2020/07/25/us/kryptos-secret-message-code-trnd/index.html\nWashington Post, 19 July 1999: https://www.washingtonpost.com/wp-srv/national/daily/july99/kryptos19.htm",
      "tags": ["Kryptos", "unsolved codes", "CIA sculpture", "cipher", "Vigenere cipher", "codebreaking", "unsolved mysteries", "Jim Sanborn", "K4", "secret messages", "puzzles"],
      "hashtags": ["#Kryptos", "#UnsolvedCodes", "#Mystery"],
      "voice": "am_michael", "speed": 1.04,
      "cast": {"rookie": ["am_puck", 1.08], "analyst": ["am_eric", 1.0], "sculptor": ["am_onyx", 1.0], "wizard": ["am_echo", 1.0], "dunin": ["af_sarah", 1.02]},
      "song": "sneaky", "thumb": {"words": "DON'T READ THAT!"}, "beats": B}
json.dump(P_, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "script.json"), "w"), indent=0, ensure_ascii=False)
print(len(B), "shots", sum(len(b["say"].split()) for b in B), "words,", sum(1 for b in B if b.get("by")), "spoken by characters")
