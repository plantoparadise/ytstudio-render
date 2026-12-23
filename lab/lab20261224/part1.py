# Hook
B = [
 st("In two thousand seven, the boss of Netflix offered Blockbuster a truce.",
    BL(1330, mood="smug", look=[-1, 0.3], s=1.05), RD(120, to=690, mood="scared", look=[1, -0.5], t1=0.8), year="2007",
    props=[P("flag", 270, 720, s=0.7, to=[840, 720], t1=0.8)], cam=[960, 540, 1], cam2=[980, 560, 1.12], sfx=[fx("whoosh")], hold=0.2),
 st("Netflix was scared. Blockbuster was winning.",
    BL(1180, mood="smug", look=[-1, 0.6], s=1.12, mood2="happy", when=0.6, hop=0.6), RD(520, mood="scared", look=[1, -0.8], sweat=True, shake=True),
    cam=[850, 500, 1.08], cam2=[900, 490, 1.14], sfx=[fx("boom", 0.6, 0.2)]),
 st("Yes. That Blockbuster.", BL(960, mood="cute", look=[0, 0], hop=0.2), cam=[960, 500, 1.35], cam2=[960, 500, 1.55], sfx=[fx("pop", 0.2)]),
 st("The one with exactly one store left on planet Earth.", W("blue", 960, mood="bored", s=0.7), sky="night", cam=[960, 640, 1.6], cam2=[960, 600, 0.85], ct1=0.9, sfx=[fx("whoosh", 0.1)], year="2026", cars=False),
 st("Today Netflix has three hundred and twenty-five million paid memberships.",
    RD(960, mood="happy", grow=4, look=[0, -0.6]), sky="pink", weather="confetti",
    people=[Pe(160, to=700), Pe(1780, to=1220), Pe(-60, to=480), Pe(1990, to=1450)], cam=[960, 540, 1], cam2=[960, 430, 1.05], sfx=[fx("riser", 0.0, 0.15)]),
 st("So something saved it.", RD(700, mood="shock", look=[1, -0.8]), sky="storm", props=[P("question", 1220, 430, s=1.3)], cam=[900, 560, 1.3], cam2=[960, 540, 1.45], sfx=[fx("ding", 0.3)]),
 room("And it was not a better website. It was not streaming either.", sky="dusk",
    props=[P("laptop", 640, 720, s=1.3, text=""), P("tv", 1300, 690, s=1.2, at=0.5), P("cross", 640, 670, s=1.2, drop=True, at=0.25), P("cross", 1280, 690, s=1.2, drop=True, at=0.75)], sfx=[fx("poof", 0.3), fx("poof", 0.8)]),
 room("Part of the answer fits on a single piece of paper.", sky="night", deco="frames",
    props=[P("check", 960, 640, s=1.5, text="$?,???,???", to=[960, 600], t1=0.9), P("question", 1560, 420, s=1.1, at=0.5)], zoom=1.18, sfx=[fx("paper", 0.1, 0.35), fx("riser", 0.4, 0.12)], hold=0.4),
]
# 1: the king of Main Street
B += [
 st("To see it, go back to nineteen eighty-five. Dallas, Texas.",
    W("blue", 960, mood="happy", pop=0.3, hat="none"), W("shop", 330, mood="happy", sign="DINER"), W("shop", 1620, mood="bored", sign="BARBER"),
    year="1985", sky="gold", song="sunny", wipe=True, cam=[960, 500, 1.0], cam2=[960, 560, 1.15], sfx=[fx("whoosh"), fx("pop", 0.3)]),
 store("A man named David Cook opens a video store with eight thousand tapes.", n=3, props=[P("board", 960, 600, s=0.9, text="8,000 TAPES", at=0.45, drop=True)], sfx=[fx("boom", 0.55, 0.18)]),
]
