# ---------- COLD OPEN: the thumbnail scene ----------
def bub(x, y, **k): return fx('bubbles', x, y, **k)
NB = dict(time='storm', hor=640, shore=850, town=False)
def behind(y=500, s=1.28, **k): return [fx('glow', 1310, 360, r=1000, c='#ff5ab0', o=0.85), lamp(1340, y, s, **k)]
def sis(x=330, y=1430, s=1.85, **k):
    d = dict(mood='scared', look=[0.75, -0.55], rim='#ffc070', shadow=0); d.update(k); return who('junie', x, y, s, **d)
def me(x=1180, y=1420, s=1.85, **k):
    d = dict(pale=1, wet=True, rim='#f0b8ff', shadow=0, glow=0.6, look=[-0.8, 0.1]); d.update(k); return who('you', x, y, s, **d)

S("Ten years after the sea took you, you walk back out of it.", 'beach',
  [me(x=1010, y=1250, s=[[0, 1.02], [1, 1.34]], to=[960, 1360], mood='calm', mood2='shock', when=0.65), sis(x=330, y=1440, lh=[-44, -322], rh=[182, -385]), bub(1000, 900, n=14, w=360, h=90, sp=2)], cam=[960, 540, 1.0, 960, 545, 1.07], o=NB,
  back=behind(y=500, s=1.5, look=[-0.7, 0.55], mood='angry', reach=[[[0, 900, 1000], [1, 760, 300]], [[0, 2000, 900], [1, 1560, 330]]]), chapter="Tonight: 0 ft", noplate=True, sfx=sfx(('splash', 0, .3), ('rumble', .4, .35)))
S("Your little sister is on the beach, and she is not looking at you.", 'beach',
  [sis(x=900, y=1700, s=2.6, mood='scared', look=[0.5, -0.9], lh=[-35, -330], rh=[50, -310])], cam=[960, 560, 1.05, 940, 520, 1.16], o=NB, back=behind(y=420, s=0.9, look=[-0.3, 0.7]), noplate=True)
S("Don't turn around.", 'beach',
  [sis(x=960, y=2100, s=3.7, look=[0.3, -0.8], talk=True, shake=2)], cam=[960, 560, 1.0, 960, 540, 1.1], o=NB, by='junie', noplate=True, hold=0.3)
S("Behind you, something bigger than your house is rising out of the water.", 'beach',
  [me(x=960, y=1010, s=0.85, back=True, glow=0.6)], cam=[960, 500, 0.95, 960, 470, 0.86], o=NB,
  back=[fx('glow', 960, 330, r=1100, c='#c05aff', o=0.9), lamp(960, 760, 1.35, to=[960, 430], look=[0, 0.8], open=[[0, 0.1], [0.6, 0.1], [0.85, 1]])], noplate=True, sfx=sfx(('rumble', 0, .4), ('riser', .3, .2)))
S("For ten years it fed you, warmed you, and refused to let you die.", 'sea',
  [lamp(960, 360, 0.95, look=[0, 0.8], mood='soft', reach=[[960, 640], [1070, 700]]), who('you', 960, 1000, 0.75, flow=1, pale=0.6, shut=True, mood='soft', lh=[-60, -150], rh=[60, -150], to=[960, 970]), fx('snow', o=0.5)],
  cam=[960, 540, 1.0, 960, 580, 1.14], o=dict(depth=36000, floor=False), noplate=True, song='tender')
S("It did all of that on purpose, and you still have no idea why.", 'sea',
  [lamp(960, 620, 2.0, look=[0, 0], mood='calm', blink3=0.05)], cam=[960, 540, 1.0, 960, 540, 1.18], o=dict(depth=36000, floor=False), noplate=True, hold=0.5)

# ---------- DAY 1 ----------
DUSK = dict(time='dusk', jx=1300, jy=880)
S("Ten years earlier, you are sixteen, and your sister Junie is six.", 'pier',
  [who('you', 700, 880, 0.82, mood='happy', look=[0.8, 0.3]), who('tot', 990, 880, 0.82, mood='happy', look=[-0.7, -0.4]), p('bucket', 870, 882, 0.8)],
  cam=[900, 600, 1.2, 880, 640, 1.34], o=DUSK, chapter="Day 1: 30 ft", song='ukulele')
S("She has been fishing all evening with a red bucket, and she has caught one boot.", 'pier',
  [who('tot', 860, 880, 1.0, mood='sad', mood2='bored', when=0.6, look=[0.6, 0.5], rh=[120, -150]), p('bucket', 1060, 882, 0.95)], cam=[960, 660, 1.45, 990, 680, 1.6], o=DUSK)
S("So you scoop something small and glowing off the water and drop it in her bucket.", 'pier',
  [who('you', 1000, 880, 0.9, kneel=True, mood='happy', look=[-0.6, 0.6], lh=[[0, 90, -40], [0.55, -150, -110]], holdL='baby', hL=[0, 0, 0.55], rh=[100, -90]), who('tot', 600, 880, 0.9, mood='calm', mood2='shock', when=0.55, look=[0.9, 0.4]), p('bucket', 820, 882, 0.95)],
  cam=[850, 680, 1.55, 850, 700, 1.75], o=DUSK, sfx=sfx(('splash', 0, .15), ('ding', .6, .2)))
S("There. A night light.", 'pier',
  [p('bucket', 960, 900, 2.6, baby=True, blink3=0.5)], cam=[960, 620, 1.15, 960, 640, 1.3], o=dict(time='dusk', jx=1700, jy=900, lamp=False), by='you', sfx=sfx(('pop', .1, .2)))

# helpers ------------------------------------------------------------
def you(x, y, s, pale=0, **k):
    d = dict(flow=1, pale=pale, rim='#c8a0ff'); d.update(k); return who('you', x, y, s, **d)
def dry(x, y, s, **k):
    d = dict(pale=1, rim='#ffe0b0'); d.update(k); return who('you', x, y, s, **d)
def jn(x, y, s, **k):
    d = dict(); d.update(k); return who('junie', x, y, s, **d)
def tot(x, y, s, **k): return who('tot', x, y, s, **k)
def face(x, y, s, z=2.2, h=455, dx=0, dy=0, push=1.1):
    cy = y - h * s + 30
    return [x + dx, cy + dy, z, x + dx, cy + dy - 8, z * push]
def D(d, **k): o = dict(depth=d, floor=False); o.update(k); return o
def murk(x, y, r=800, o=0.85): return fx('murk', x, y, r=r, o=o)
def bub(x, y, **k): return fx('bubbles', x, y, **k)
def glow(x, y, r, c='#d58cff', o=0.7, **k): return fx('glow', x, y, r=r, c=c, o=o, **k)

# ---------- DAY 1 continued ----------
S("I wanted a shell.", 'pier',
  [tot(960, 1100, 2.2, mood='sad', look=[0, -0.2], lh=[30, -130], rh=[-30, -125])], cam=face(960, 1100, 2.2, 1.6, 271), o=dict(time='dusk', jy=1100, jx=1800, lamp=False), by='tot')
S("Count to sixty. I'll be back with one.", 'pier',
  [dry(1010, 880, 1.0, pale=0, mood='happy', look=[-0.8, 0.4], kneel=True, lh=[-150, -190], rh=[90, -90]), tot(760, 880, 1.0, mood='soft', look=[0.8, -0.2]), p('bucket', 620, 882, 0.9, baby=True)],
  cam=[870, 700, 1.7, 900, 690, 1.85], o=DUSK, by='you')
S("One. Two. Three.", 'pier',
  [tot(900, 880, 1.2, mood='happy', look=[0.2, -0.6], lh=[-90, -250], rh=[[0, 60, -150], [0.3, 90, -260], [0.5, 60, -150], [0.8, 90, -260]]), p('bucket', 1120, 882, 1.0, baby=True),
   p('count', 1160, 390, 1.0, **{'from': 1, 'to_n': 3})], cam=[980, 640, 1.4, 980, 620, 1.5], o=DUSK, by='tot', sfx=sfx(('tick', 0, .25), ('tick', .33, .25), ('tick', .66, .25)))
S("And you dive.", 'pier',
  [who('you', 1220, 850, 0.95, to=[1540, 960], fall=True, t0=0.12, t1=0.62, until=0.62, rot=[[0.12, 0], [0.62, 125]], look=[1, 0.4], mood='happy', lh=[-30, -520], rh=[60, -530]), tot(800, 880, 0.9, mood='shock', look=[0.9, 0.3]), p('bucket', 670, 882, 0.8, baby=True), p('splashline', 1500, 930, 0.6, at=0.58), bub(1500, 960, n=26, w=200, h=120, r=16, at=0.6)],
  cam=[1100, 660, 1.2, 1260, 700, 1.35], o=DUSK, sfx=sfx(('whoosh', .15, .3), ('splash', .6, .5)))
S("The water is cold and green, and you find a pink one right away.", 'sea',
  [you(780, 900, 1.0, rot=38, look=[0.8, 0.8], mood='happy', lh=[-200, -260], rh=[[0, 150, -200], [0.6, 260, -130]], holdR='shell', hR=[10, 40, 0.55], at=0), p('fish', 1350, 380, 0.7, n=6, to=[1150, 360]), bub(720, 400, n=12, h=420)],
  cam=[960, 640, 1.15, 1000, 700, 1.35], o=dict(depth=30, fy=940), sfx=sfx(('pop', .55, .2)))
S("At thirty feet, the sea is pressing on you almost twice as hard as the air did.", 'sea',
  [you(960, 960, 1.15, shut=True, mood='strain', lh=[-190, -300], rh=[190, -300]), fx('rings', 960, 500, r=520, c='#e8fbff'), bub(1010, 420, n=8, h=330, r=6)],
  cam=[960, 560, 1.05, 960, 540, 1.3], o=D(33), sfx=sfx(('rumble', 0, .2)))
S("You kick for the top. The top gets further away.", 'sea',
  [you(960, 640, 0.7, kick=1, mood='shock', look=[0, -1], lh=[-70, -590], rh=[70, -600], to=[960, 1000]), fx('lines', 960, 0, w=700, up=True, n=22), bub(960, 420, n=20, h=500)],
  cam=[960, 540, 1.0, 960, 640, 1.15], o=D(60), sfx=sfx(('whoosh', .2, .3)))
S("Something soft has you by the ankle.", 'sea',
  [lamp(960, 1500, 1.0, reach=[[900, 960]], glow=0.8), you(940, 970, 1.0, kick=0.6, mood='scared', look=[0.1, 1], lh=[-220, -420], rh=[220, -380]), bub(940, 500, n=12)],
  cam=[960, 900, 1.5, 950, 950, 1.9], o=D(90), sfx=sfx(('snap', .1, .3), ('riser', .3, .25)), song='sneaky')
S("You look down into an eye as wide as a garage door.", 'sea',
  [lamp(960, 880, 1.15, look=[0, -0.9], open=[[0, 0.05], [0.35, 0.05], [0.6, 1]], mood='calm'), you(960, 440, 0.45, kick=0.8, mood='scared', look=[0, 1], lh=[-200, -400], rh=[200, -420], rot=10)],
  cam=[960, 540, 1.3, 960, 640, 1.0], o=D(120), sfx=sfx(('boom', .4, .4)), hold=0.4)
S("Be honest. No real body could do any of this. You would be dead in minutes.", 'sea',
  [you(960, 1000, 1.5, mood='scared', look=[0, 0], lh=[-60, -280], rh=[60, -285]), bub(960, 330, n=26, h=300, w=90, r=13), murk(960, 420, 800, 0.8)],
  cam=face(960, 1000, 1.5, 1.6, 455, 0, 40), o=D(160), sfx=sfx(('buzz', .3, .12)))
S("You are not, because a warm skin of light closes over your mouth, and you breathe.", 'sea',
  [you(960, 1000, 1.5, mood='scared', mood2='shock', when=0.6, look=[0.9, 0.3], look2=[0, 0], glow=[[0, 0], [0.5, 1]]), lamp(1750, 900, 0.7, reach=[[[0, 1500, 500], [0.45, 1040, 370]]], look=[-1, -0.3]), glow(960, 360, 260, '#ffd8f6', [[0.4, 0], [0.6, 0.95]])],
  cam=face(960, 1000, 1.5, 1.7, 455, 60, 20), o=D(180), sfx=sfx(('pop', .5, .3), ('ding', .65, .15)))
S("Far above you, very faint, a six year old says thirty one.", 'pier',
  [tot(960, 880, 1.0, mood='calm', mood2='sad', when=0.55, look=[0, 0.8], rh=[90, -200]), p('bucket', 1140, 882, 0.9, baby=True, blink3=0.4)], cam=[960, 640, 1.5, 960, 660, 1.7], o=dict(time='night', jx=1300, jy=880, under=[500, 960, 260]), hold=0.5)
S("You are not going to make it back by sixty.", 'sea',
  [lamp(960, 900, 0.75, reach=[[880, 560], [1040, 560]], look=[0, -0.6], mood='calm'), you(960, 640, 0.55, mood='sad', look=[0, -1], rh=[60, -600]), glow(960, 400, 200, '#ffd8f6', 0.6), fx('lines', 960, 0, w=1500, up=True, n=30)],
  cam=[960, 420, 1.15, 960, 620, 0.95], o=D(300), hold=0.5, sfx=sfx(('rumble', .2, .25)))

# ---------- WEEK 3 ----------
S("For three weeks, she takes you down.", 'sea',
  [], cam=[960, 540, 1, 960, 560, 1.06], o=D(100), chapter="Week 3: 660 ft", song='sneaky', sfx=sfx(('whoosh', 0, .2)))
B[-1]['a'] = [dict(t='p', p='chart', x=0, y=0, **{'from': 30, 'to_ft': 660})]
S("Very slowly. Divers who rush these changes get badly hurt.", 'sea',
  [lamp(960, 1050, 0.95, reach=[[850, 660], [1070, 660]], look=[0, -0.8], mood='soft'), you(960, 690, 0.65, mood='bored', look=[0, 0.8], lh=[-150, -260], rh=[150, -270], bob=10, to=[960, 740]), bub(1080, 380, n=7, h=300)],
  cam=[960, 640, 1.15, 960, 700, 1.25], o=D(150))
S("Past about a hundred feet, ordinary air makes them feel drunk. It is called raptures of the deep.", 'sea',
  [you(960, 940, 1.1, mood='happy', shut=True, rot=[[0, -16], [0.33, 14], [0.66, -14], [1, 16]], lh=[[0, -200, -380], [0.5, -180, -200], [1, -210, -420]], rh=[[0, 200, -220], [0.5, 210, -440], [1, 180, -240]]),
   p('jelly', 960, 470, 1.0, n=9, w=1500, h=500), bub(980, 450, n=16)], cam=[960, 560, 1.0, 960, 560, 1.15], o=D(200), sfx=sfx(('ding', .2, .15), ('ding', .6, .12)))
S("You call her the Lamp. She feeds you like a mother who has never seen a kitchen.", 'sea',
  [lamp(1400, 420, 0.8, reach=[[[0, 1100, 600], [0.5, 800, 640]]], look=[-1, 0.3], mood='soft'), you(640, 900, 1.0, mood='shock', look=[0.9, -0.1], lh=[-80, -200], rh=[90, -260]),
   p('fish', 800, 640, 1.6, n=1, w=1, h=1, c='#c8d0e8', to=[760, 640])], cam=[900, 600, 1.15, 850, 630, 1.3], o=D(300), sfx=sfx(('pop', .5, .2)))
S("Monday is a raw fish. Tuesday is a raw fish. Wednesday is a hubcap.", 'sea',
  [you(720, 920, 1.15, mood='bored', mood2='shock', when=0.68, look=[0.9, 0.2], lh=[-80, -190], rh=[120, -250]),
   p('fish', 1250, 560, 1.8, n=1, w=1, h=1, at=0, until=0.34), p('fish', 1250, 560, 1.8, n=1, w=1, h=1, c='#d8a0b0', at=0.34, until=0.68),
   p('jar', 1260, 690, 0.01, at=2)], cam=[960, 640, 1.3, 960, 640, 1.4], o=D(360), sfx=sfx(('pop', .02, .25), ('pop', .35, .25), ('ding', .69, .3)))
B[-1]['a'][-1] = dict(t='p', p='hubcap', x=1250, y=570, s=1.4, at=0.68, pop=True)
S("You try to swim up forty one times.", 'sea',
  [lamp(960, 1250, 0.95, reach=[[[0, 1200, 900], [0.45, 990, 560], [0.6, 990, 560], [1, 1000, 880]]], look=[0, -0.8]),
   you(960, 620, 0.7, kick=1, mood='angry', look=[0, -1], lh=[-60, -590], rh=[80, -600], to=[960, 520], t1=0.4), p('count', 1350, 360, 1.0, **{'from': 1, 'to_n': 41}), bub(940, 420, n=16)],
  cam=[960, 560, 1.05, 960, 640, 1.15], o=D(420), sfx=sfx(('tick', .1, .2), ('tick', .3, .2), ('tick', .5, .2)))
S("And forty one times she catches you, gently, and puts you back.", 'sea',
  [lamp(960, 950, 1.0, reach=[[[0, 900, 260], [0.7, 870, 660]], [[0, 1060, 260], [0.7, 1070, 660]]], look=[0, -0.6], mood='soft'), you(960, 520, 0.6, to=[960, 830], t1=0.7, mood='angry', mood2='bored', when=0.7, lh=[-170, -250], rh=[170, -250])],
  cam=[960, 560, 1.1, 960, 680, 1.25], o=D(450), sfx=sfx(('poof', .7, .2)))
S("I have a sister! She is counting!", 'sea',
  [you(960, 1180, 2.1, mood='angry', talk=True, look=[0.2, -0.5], lh=[-190, -330], rh=[[0, 190, -300], [0.5, 130, -450], [1, 200, -310]]), bub(990, 330, n=18, h=360, r=14), lamp(1650, 420, 0.42, look=[-1, 0.4])],
  cam=face(960, 1180, 2.1, 1.25, 455, 80, 60), o=D(470), by='you', sfx=sfx(('splash', 0, .15)))
S("The great eye looks at you, and blinks three times, very slowly.", 'sea',
  [lamp(960, 640, 1.9, look=[0, -0.1], mood='soft', blink3=0.22)], cam=[960, 560, 1.15, 960, 560, 1.3], o=D(500), hold=0.6, sfx=sfx(('tick', .25, .15), ('tick', .48, .15), ('tick', .72, .15)), song='piano')
S("Down here, water eats red light first. Your bright orange hoodie now looks brown.", 'sea',
  [you(960, 1060, 1.6, mood='bored', look=[0.1, 0.9], head=8, lh=[-30, -240], rh=[40, -220]), fx('dark', c='#07203a', o=[[0, 0], [0.8, 0.45]])], cam=[960, 570, 1.25, 960, 600, 1.4], o=D(580), grade="saturate(0.35) brightness(0.8)")
S("In the twilight zone, you meet a new neighbour.", 'sea',
  [you(560, 900, 0.95, mood='shock', look=[1, -0.2], lh=[-90, -220], rh=[130, -300]), p('barreleye', 1900, 520, 1.3, to=[1300, 540])], cam=[960, 600, 1.05, 1030, 580, 1.2], o=D(660), sfx=sfx(('whoosh', .2, .2)))
S("It has a see through head, with its eyes inside, looking up through the roof.", 'sea',
  [p('barreleye', 1180, 560, 3.0, bob=8), murk(700, 480, 900, 0.7)], cam=[760, 500, 1.15, 700, 480, 1.4], o=D(670), hold=0.2)
S("Every evening, huge crowds of animals swim up to feed, and sink back before morning.", 'sea',
  [p('jelly', 600, 1000, 1.2, n=18, w=1200, h=900, rise=5), p('fish', 1300, 1000, 1.0, to=[1300, 100], n=20, w=800, h=600), fx('lines', 960, 0, w=1800, up=True, n=20, c='#9ae8ff')],
  cam=[960, 560, 1.15, 960, 500, 1.0], o=D(720))
S("Take me with you.", 'sea',
  [you(820, 1200, 2.0, mood='sad', talk=True, look=[0.9, -0.8], rh=[220, -520]), p('fish', 1330, 420, 1.1, n=4, w=300, h=200, to=[1500, -100])], cam=[960, 480, 1.0, 980, 440, 1.12], o=D(720), by='you', hold=0.4)
S("Then she wraps you up, turns over, and dives straight down.", 'sea',
  [lamp(960, 350, 0.9, to=[960, 1500], fall=True, t0=0.3, reach=[[[0, 900, 750], [0.3, 930, 500], [1, 930, 1650]]], look=[0, 1]), you(960, 800, 0.6, to=[960, 1600], fall=True, t0=0.3, mood='shock', look=[0, -1], lh=[-150, -480], rh=[150, -500]), fx('lines', 960, 0, w=1800, up=True, n=34), bub(960, 700, n=30, w=500, h=700)],
  cam=[960, 560, 1.0, 960, 700, 1.1], o=D(900), sfx=sfx(('whoosh', .25, .4), ('boom', .5, .3)))

# ---------- YEAR 1 ----------
S("Below three thousand three hundred feet, there is no sunlight at all. Not a little. None.", 'sea',
  [who('you', 960, 960, 1.2, flow=1, pale=0.25, mood='scared', look=[0, 0], glow=0, rim='#24406a'), fx('dark', o=[[0, 0.15], [0.5, 0.55]])], cam=face(960, 960, 1.2, 1.5, 455, 0, 60), o=D(3300), chapter="Year 1: 3,300 ft", song='sneaky', sfx=sfx(('boom', .5, .25)), hold=0.3)
S("The only light left is the light that animals make.", 'sea',
  [p('jelly', 960, 560, 1.3, n=16, w=1700, h=750), lamp(1500, 800, 0.35, glow=[[0, 0.2], [1, 1]], look=[-1, -0.3])], cam=[860, 560, 1.1, 1000, 560, 1.0], o=D(3400), sfx=sfx(('ding', .2, .12), ('ding', .5, .12)))
S("The Lamp is very good at it, and she decides to teach you.", 'sea',
  [lamp(1340, 470, 0.85, look=[-1, 0.3], glow=[[0, 0.3], [0.25, 1.2], [0.45, 0.3], [0.65, 1.2], [0.85, 0.3]], reach=[[900, 640]], mood='soft'), you(640, 940, 0.95, pale=0.3, mood='calm', look=[0.9, -0.3], rh=[240, -310])],
  cam=[980, 600, 1.1, 940, 620, 1.2], o=D(3400))
S("Month one, nothing. Month five, one finger.", 'sea',
  [p('hand', 900, 620, 1.25, point=True), glow(1228, 562, 150, '#ffd8f6', [[0.45, 0], [0.65, 1]])], cam=[900, 580, 1.05, 1000, 570, 1.3], o=D(3400), sfx=sfx(('tick', .1, .2), ('ding', .55, .35)))
S("By your first birthday down here, your whole body can do it.", 'sea',
  [you(960, 920, 1.2, pale=0.35, mood='shock', mood2='happy', when=0.5, look=[0, 0.3], lh=[-220, -330], rh=[220, -330], glow=[[0, 0.1], [0.6, 1]]), glow(960, 560, 700, '#c89aff', [[0.2, 0], [0.7, 0.9]]), p('jelly', 960, 480, 0.8, n=8, w=1500, h=600)],
  cam=[960, 560, 1.25, 960, 560, 1.0], o=D(3500), flash=0.55, sfx=sfx(('riser', 0, .2), ('boom', .55, .3)), hold=0.4)
S("Your bones want to give up. Astronauts, who also float, lose over one percent of bone each month.", 'sea',
  [you(960, 940, 0.95, pale=0.35, mood='bored', rot=[[0, -20], [1, 20]], look=[0.3, 0.2], lh=[-210, -300], rh=[200, -190], glow=0.5), p('bone', 1400, 480, 1.0, bob=16)], cam=[1060, 580, 1.15, 1100, 560, 1.28], o=D(3500))
S("The Lamp does not allow it. Every morning, you push a rock.", 'sea',
  [p('rock', 1120, 940, 1.0, to=[1400, 940], t0=0.2), who('you', 720, 930, 1.05, flow=0.5, pale=0.4, mood='strain', rim='#c8a0ff', to=[1000, 930], t0=0.2, slide=True, lh=[150, -260], rh=[210, -300], glow=0.6, kick=0.3), lamp(360, 330, 0.5, look=[1, 0.6]), bub(850, 500, n=8, h=300)],
  cam=[960, 660, 1.15, 1120, 660, 1.25], o=dict(depth=3600, fy=930), sfx=sfx(('rumble', .2, .3)))
S("Not every neighbour is friendly. An anglerfish fishes with a light on a stick.", 'sea',
  [p('angler', 1500, 560, 1.4, to=[1280, 580]), you(560, 920, 0.95, pale=0.45, mood='soft', mood2='shock', when=0.65, look=[0.9, -0.5], rh=[[0, 200, -280], [0.6, 330, -420]], glow=0.3)],
  cam=[960, 560, 1.05, 920, 540, 1.2], o=D(4000), sfx=sfx(('snap', .65, .35)), quake=0.66)
S("In some of them, the tiny male bites the female, and grows onto her for life.", 'sea',
  [p('angler', 900, 520, 2.1, mate=True, bob=6), murk(1050, 720, 800, 0.6)], cam=[960, 560, 1.05, 1060, 700, 1.65], o=D(4000))
S("And I thought my crush was clingy.", 'sea',
  [you(960, 1180, 2.1, pale=0.45, mood='smug', talk=True, look=[0.8, 0.1], lh=[-60, -260], rh=[140, -330]), p('angler', 1680, 420, 0.5, flip=True, bob=10)], cam=face(960, 1180, 2.1, 1.3, 455, 100, 50), o=D(4000), by='you')
S("Then comes the loudest animal on Earth.", 'sea',
  [p('whale', 2500, 430, 1.35, to=[1300, 450], lin=True), who('you', 500, 930, 0.6, flow=1, pale=0.45, rim='#c8a0ff', glow=0.6, mood='shock', look=[1, -0.5])], cam=[960, 540, 1.0, 1000, 520, 1.08], o=D(4200), sfx=sfx(('rumble', 0, .45)), song='piano', hold=0.3)
S("A sperm whale hunts down here, with clicks of up to two hundred and thirty six decibels.", 'sea',
  [p('whale', 1420, 520, 1.3), p('click', 830, 560, 1.2), p('squid', 260, 800, 0.45, to=[150, 860])], cam=[960, 560, 1.0, 880, 580, 1.15], o=D(4200), sfx=sfx(('snap', .1, .4), ('snap', .4, .4), ('snap', .7, .4)))
S("You get good at all of it. That is the trouble. You start to like it down here.", 'sea',
  [lamp(1100, 760, 0.8, look=[-0.7, 0], mood='soft', reach=[[[0, 700, 300], [0.5, 900, 420], [1, 1150, 300]]]), who('you', 560, 660, 0.7, flow=1, pale=0.55, rim='#c8a0ff', glow=1, mood='happy', rot=[[0, -30], [0.5, 40], [1, 320]], to=[1350, 560], slide=True, kick=1), p('jelly', 960, 400, 0.9, n=12, w=1700, h=500)],
  cam=[960, 560, 1.05, 960, 540, 1.0], o=D(4500), sfx=sfx(('whoosh', .3, .2)))
S("One night, you realise you have not counted to sixty in a month.", 'sea',
  [you(960, 1000, 1.45, pale=0.55, mood='soft', mood2='shock', when=0.55, look=[0.4, 0.6], look2=[0, -0.2], lh=[-60, -200], rh=[[0, 60, -200], [0.6, 40, -330]], glow=[[0.4, 0.9], [0.7, 0.15]]), p('bucket', 1420, 540, 0.8, baby=True, op=[[0, 0.2], [0.5, 0.5], [1, 0.1]])],
  cam=face(960, 1000, 1.45, 1.4, 455, 160, 60), o=D(4500), hold=0.5)
S("The Lamp has one odd habit. Every night she rises a little, looks up, and blinks three times.", 'sea',
  [lamp(960, 800, 0.95, to=[960, 520], t1=0.4, look=[0, -1], mood='sad', blink3=0.5), who('you', 1650, 990, 0.45, flow=1, pale=0.55, rim='#c8a0ff', glow=0.4, look=[-1, -0.4])], cam=[960, 560, 1.0, 960, 480, 1.15], o=D(4500), hold=0.3, sfx=sfx(('tick', .52, .15), ('tick', .68, .15), ('tick', .84, .15)))
S("Then she waits. Nothing answers.", 'sea',
  [lamp(960, 900, 0.4, look=[0, -1], mood='sad', ribbons=7), fx('dark', o=0.2)], cam=[960, 520, 1.0, 960, 420, 0.95], o=D(4500), hold=0.9, song='tender')

# ---------- YEAR 4 ----------
S("The abyss starts around thirteen thousand feet. It is just above freezing, forever.", 'sea',
  [p('chart', 0, 0)], cam=[960, 540, 1, 960, 620, 1.15], o=D(13000), chapter="Year 4: 13,000 ft", song='piano', sfx=sfx(('whoosh', 0, .2)))
B[-1]['a'] = [dict(t='p', p='chart', x=0, y=0, **{'from': 4500, 'to_ft': 13000})]
S("Water near freezing can kill a person in as little as fifteen minutes.", 'sea',
  [who('you', 960, 1040, 1.5, flow=0.8, pale=0.6, rim='#9ad8ff', mood='strain', shake=5, lh=[60, -290], rh=[-60, -280], glow=0.2), fx('snow', o=0.9, fall=0.5), murk(960, 450, 900, 0.8)], cam=face(960, 1040, 1.5, 1.5, 455, 0, 30), o=D(13100), grade="brightness(0.8) saturate(0.5) hue-rotate(10deg)")
S("So you sleep against her side, which is as warm as a bath.", 'sea',
  [lamp(960, 700, 1.5, look=[-0.6, 0.6], mood='soft', open=0.55, glow=0.8), who('you', 420, 900, 0.62, flow=0.6, pale=0.6, rim='#ffb8d8', glow=0.8, shut=True, mood='soft', rot=62, lh=[-50, -250], rh=[60, -250]), bub(400, 500, n=5, h=260, sp=2)],
  cam=[760, 640, 1.2, 640, 660, 1.45], o=D(13200))
S("It snows here. The snow is little bits of everything that died upstairs.", 'sea',
  [fx('snow', n=130, o=0.9, fall=1.6), who('you', 960, 940, 0.9, flow=1, pale=0.6, rim='#c8a0ff', glow=0.7, mood='happy', look=[0, -1], head=-10, lh=[-220, -420], rh=[220, -420])], cam=[960, 520, 1.0, 960, 560, 1.2], o=D(13500, snow=1.5))
S("She swims you up to some chimneys, where water blasts out at hundreds of degrees.", 'sea',
  [p('vent', 800, 960, 1.35), who('you', 1600, 955, 0.62, flow=0.5, pale=0.6, rim='#ffb060', glow=0.3, mood='shock', look=[-1, -0.6], lh=[-90, -200], rh=[90, -200])],
  cam=[1000, 640, 1.15, 1160, 600, 1.3], o=dict(depth=13500, fy=960), hold=0.2)
S("The worms here are taller than you, with no mouth and no stomach. Bacteria feed them.", 'sea',
  [p('vent', 420, 1120, 2.0), murk(1100, 620, 900, 0.7)], cam=[1000, 700, 1.3, 1120, 540, 1.55], o=dict(depth=13500, fy=1120), sfx=sfx(('pop', .4, .15)))
S("So they never have to eat raw fish. Lucky worms.", 'sea',
  [who('you', 760, 1180, 2.0, flow=0.7, pale=0.6, rim='#ffb060', mood='bored', talk=True, look=[0.9, 0], lh=[-70, -250], rh=[60, -240]), p('vent', 1420, 1150, 1.0, worms=1)], cam=[900, 500, 1.2, 940, 480, 1.3], o=D(13500), by='you')
S("By now your hair has no colour left, and you can see by the light of your own hands.", 'sea',
  [who('you', 960, 1100, 1.8, flow=1, pale=1, rim='#d8b0ff', glow=1, mood='calm', look=[0, 0.5], lh=[-70, -330], rh=[70, -330]), glow(825, 505, 200, '#ffd8f6', 0.9), glow(1095, 505, 200, '#ffd8f6', 0.9), fx('murk', 960, 420, r=900, o=0.8)],
  cam=face(960, 1100, 1.8, 1.25, 430, 0, 60), o=D(13600), hold=0.3, sfx=sfx(('ding', .2, .2)))
S("The pink shell is in trouble. Very deep water slowly dissolves shells.", 'sea',
  [p('hand', 860, 720, 1.1), p('shell', 950, 640, 2.3, op=[[0, 1], [1, 0.75]], shake=2), bub(990, 520, n=20, w=200, h=300, r=6, sp=2)], cam=[960, 600, 1.2, 960, 580, 1.45], o=D(13700), sfx=sfx(('creak', .3, .2)))
S("So one morning she wraps it in a bubble of her own light, and gives it back.", 'sea',
  [lamp(1450, 330, 0.75, look=[-1, 0.5], mood='soft', reach=[[[0, 1000, 640], [0.4, 1000, 640], [1, 1180, 520]]]), who('you', 600, 960, 1.05, flow=0.8, pale=1, rim='#c8a0ff', glow=0.6, mood='shock', mood2='soft', when=0.6, look=[0.9, 0], rh=[240, -300]),
   p('shell', 1020, 650, 1.0, bubble=True, glow=True, to=[880, 650], t0=0.3)], cam=[940, 620, 1.2, 880, 640, 1.4], o=D(13700), sfx=sfx(('pop', .25, .3), ('ding', .5, .15)))
S("She blinks three times. You start to think she knows exactly what it means to wait for someone.", 'sea',
  [lamp(1220, 560, 1.1, look=[-0.9, 0.1], mood='sad', blink3=0.04), who('you', 430, 940, 0.9, flow=1, pale=1, rim='#c8a0ff', glow=0.6, mood='sad', look=[1, -0.3], rh=[180, -300])], cam=[900, 580, 1.05, 860, 580, 1.2], o=D(13900), hold=0.5, song='tender')

# ---------- YEAR 10 ----------
S("Year ten. The Challenger Deep, about thirty six thousand feet down.", 'sea',
  [p('chart', 0, 0)], cam=[960, 540, 1, 960, 560, 1.08], o=D(36000), chapter="Year 10: 36,000 ft", song='piano', sfx=sfx(('boom', .1, .3)))
B[-1]['a'] = [dict(t='p', p='chart', x=0, y=0, **{'from': 13000, 'to_ft': 36000})]
S("Stand Mount Everest down here, and its top would still be over a mile under water.", 'sea',
  [p('chart', 0, 0, everest=True, **{'from': 36000})], cam=[960, 540, 1.0, 960, 540, 1.07], o=D(36000), sfx=sfx(('rumble', .1, .25)))
S("The pressure is about eleven hundred times what you grew up in. Eight tons on every square inch.", 'sea',
  [who('you', 960, 960, 1.15, flow=0.7, pale=1, rim='#d8b0ff', glow=0.8, mood='calm', mood2='soft', when=0.6, look=[0, 0], lh=[-80, -200], rh=[[0, 130, -270], [0.5, 110, -330]]), fx('rings', 960, 500, r=800, c='#b890ff'), p('cup', 1330, 900, 1.2, at=0, until=0.45), p('cup', 1330, 900, 1.2, crushed=True, at=0.45)],
  cam=[1000, 620, 1.15, 1040, 640, 1.3], o=dict(depth=36000, fy=960), quake=0.45, sfx=sfx(('snap', .45, .4)))
S("In nineteen sixty, two men came down here in a steel ball.", 'sea',
  [p('trieste', 1100, 80, 1.15, to=[1100, 500], t1=0.9, lin=True), bub(1100, 260, n=14, w=300), who('you', 440, 940, 0.7, flow=0.8, pale=1, rim='#d8b0ff', glow=0.7, mood='shock', look=[1, -0.7])],
  cam=[960, 560, 1.0, 1000, 600, 1.1], o=dict(depth=36000, fy=940), sfx=sfx(('creak', .2, .25)))
S("The trip took them almost five hours, and on the way, one of their windows cracked.", 'sea',
  [p('trieste', 960, 300, 1.9, crack=False, at=0, until=0.62), p('trieste', 960, 300, 1.9, crack=True, at=0.62, shake=5)], cam=[970, 520, 1.3, 1000, 566, 2.3], o=dict(depth=36000, floor=False), quake=0.62, sfx=sfx(('snap', .62, .5), ('creak', .65, .3)))
S("You came down in a hoodie.", 'sea',
  [who('you', 960, 1080, 1.75, flow=0.7, pale=1, rim='#d8b0ff', glow=0.5, mood='smug', look=[0.2, 0], lh=[-100, -250], rh=[40, -200])], cam=face(960, 1080, 1.75, 1.3, 430, 0, 40), o=D(36000), hold=0.4)
S("No fish has ever been filmed this deep. The record holder was over a mile higher.", 'sea',
  [p('snail', 900, 560, 1.5, to=[1100, 520]), p('snail', 1550, 800, 0.6, to=[1380, 820], flip=True), p('snail', 300, 300, 0.45, to=[480, 320])], cam=[960, 560, 1.0, 1000, 540, 1.15], o=D(27000), sfx=sfx(('pop', .3, .15)))
S("You have not come all this way to stay. You have a plan. It took two years.", 'sea',
  [who('you', 960, 1150, 2.0, flow=0.6, pale=1, rim='#d8b0ff', glow=0.5, mood='angry', look=[0.6, 0], lh=[-90, -240], rh=[70, -320]), p('shell', 1125, 510, 0.6, bubble=True)], cam=face(960, 1150, 2.0, 1.25, 440, 60, 30), o=D(36000), song='sneaky')
S("Step one, wait until she sleeps. Step two, swim.", 'sea',
  [lamp(1180, 700, 1.0, open=0.0, glow=[[0, 0.7], [0.5, 0.4], [1, 0.7]], mood='soft'), who('you', 520, 940, 0.8, flow=0.6, pale=1, rim='#d8b0ff', glow=0.3, mood='calm', look=[1, 0], to=[380, 700], t0=0.55, lh=[-160, -370], rh=[120, -380], kick=0.6), bub(1300, 420, n=4, h=300, sp=2)],
  cam=[900, 620, 1.1, 820, 560, 1.2], o=dict(depth=36000, fy=960), sfx=sfx(('tick', .1, .2), ('whoosh', .6, .15)))
S("She is not asleep.", 'sea',
  [lamp(960, 640, 2.1, open=[[0, 0], [0.3, 0], [0.45, 1]], look=[-0.5, -0.4], mood='calm')], cam=[960, 560, 1.2, 960, 570, 1.45], o=D(36000), sfx=sfx(('boom', .35, .5)), hold=0.6, song='piano')
S("You brace for the ribbon around your ankle.", 'sea',
  [who('you', 960, 900, 1.1, flow=0.8, pale=1, rim='#d8b0ff', glow=0.4, mood='strain', shut=True, lh=[-50, -330], rh=[50, -320], rot=-8, shake=3), lamp(1900, 1250, 0.6, reach=[[[0, 1500, 1100], [1, 1120, 880]]], look=[-1, -0.5])],
  cam=[960, 660, 1.3, 980, 700, 1.55], o=D(36000), sfx=sfx(('riser', 0, .3)))
S("It does not come.", 'sea',
  [who('you', 960, 1200, 2.1, flow=0.8, pale=1, rim='#d8b0ff', glow=0.4, mood='strain', mood2='shock', when=0.55, look=[0, 0.9])], cam=face(960, 1200, 2.1, 1.45, 455, 0, 10), o=D(36000), hold=0.9, song='tender')
S("Instead, she slides underneath you, sets your feet on top of her head, and pushes.", 'sea',
  [lamp(1800, 1300, 0.8, to=[960, 1100], t1=0.45, look=[0, -1], mood='soft'), who('you', 960, 750, 0.62, flow=1, pale=1, rim='#d8b0ff', glow=0.8, mood='shock', look=[0, 1], lh=[-200, -350], rh=[200, -350], to=[960, 350], t0=0.55), fx('lines', 960, 0, w=1700, n=24, at=0.55)],
  cam=[960, 620, 1.0, 960, 540, 1.05], o=D(36000), sfx=sfx(('whoosh', .55, .45), ('boom', .6, .3)))
S("She is not stopping you. She is throwing you out.", 'sea',
  [lamp(960, 960, 1.15, look=[0, -1], mood='calm', reach=[[760, 420], [1160, 420]]), who('you', 960, 560, 0.55, flow=0.2, pale=1, rim='#d8b0ff', glow=1, mood='shock', look=[0, 1], to=[960, 440]), fx('lines', 960, 0, w=1800, n=40), bub(960, 1000, n=30, w=900, h=700)],
  cam=[960, 640, 1.2, 960, 540, 0.95], o=D(30000), flash=0.02, sfx=sfx(('boom', 0, .45)), song='sunny', hold=0.4)
S("But she takes you up so slowly that your blood never bubbles. It takes nine weeks.", 'sea',
  [p('chart', 0, 0)], cam=[960, 540, 1, 960, 480, 1.1], o=D(20000), sfx=sfx(('tick', .2, .2), ('tick', .5, .2), ('tick', .8, .2)))
B[-1]['a'] = [dict(t='p', p='chart', x=0, y=0, **{'from': 36000, 'to_ft': 3300})]
S("You should be thrilled, and you mostly are. But why now?", 'sea',
  [who('you', 800, 1180, 2.0, flow=0.8, pale=1, rim='#c8a0ff', mood='soft', mood2='sad', when=0.6, look=[0, -0.6], look2=[1, 0.5]), lamp(1560, 800, 0.55, look=[-0.6, -1], mood='worried')], cam=face(800, 1180, 2.0, 1.25, 455, 200, 30), o=D(1200))
S("And why does she keep looking past you, at the shore?", 'sea',
  [lamp(960, 620, 2.1, look=[1, -0.7], mood='worried'), who('you', 340, 1000, 0.55, flow=0.8, pale=1, rim='#c8a0ff', look=[1, -0.4], mood='sad')], cam=[900, 560, 1.05, 1100, 540, 1.3], o=D(300), hold=0.6, sfx=sfx(('rumble', .3, .25)))

# ---------- HOME DAY 1 ----------
NT = dict(time='night', hor=520, shore=820, glowX=330)
S("You walk out of the sea at night, ten years late, holding a pink shell.", 'beach',
  [dry(1000, 900, [[0, 0.6], [1, 1.1]], to=[960, 1100], lin=True, wet=True, mood='calm', holdR='shell', hR=[6, 34, 0.7], glow=0.7), fx('bubbles', 1000, 900, n=16, w=300, h=90, sp=2)], cam=[960, 720, 1.3, 960, 740, 1.45], o=dict(NT, jetty=True, jx=520, jy=730), chapter="Home: Day 1", sfx=sfx(('splash', .05, .35)), song='piano', fade='in')
S("Junie is sixteen now. Exactly the age you were.", 'beach',
  [jn(960, 1420, 1.8, mood='shock', mood2='sad', when=0.55, look=[0, 0], holdR='phone', oR=dict(label='TIDE'), hR=[0, 30, 0.35], rh=[90, -250], rim='#bcd4ff')], cam=[960, 660, 1.05, 960, 640, 1.2], o=NT, sfx=sfx(('pop', .1, .2)))
S("You said sixty.", 'beach',
  [jn(960, 2000, 3.4, mood='angry', talk=True, look=[0, 0], rim='#bcd4ff')], cam=face(960, 2000, 3.4, 1.0, 430, 0, 20), o=NT, by='junie', hold=0.5)
S("I know.", 'beach',
  [dry(960, 2100, 3.4, wet=True, mood='sad', talk=True, look=[0, 0.5], head=6, rim='#bcd4ff')], cam=face(960, 2100, 3.4, 1.0, 455, 0, 20), o=NT, by='you', hold=0.4)
S("I got to sixty. Then I started again.", 'beach',
  [jn(1180, 1080, 1.15, mood='sad', talk=True, look=[-0.9, 0.1], lh=[-40, -240], rh=[40, -250]), dry(720, 1080, 1.15, wet=True, mood='sad', look=[0.9, -0.1], to=[780, 1080])], cam=[950, 720, 1.5, 950, 700, 1.7], o=NT, by='junie', hold=0.6, song='tender')
S("She does not hug you. She is looking over your shoulder, at the water.", 'beach',
  [jn(1350, 1100, 1.15, mood='shock', look=[-0.9, -0.4], lh=[-120, -300], rh=[40, -220]), dry(850, 1100, 1.15, wet=True, mood='sad', look=[1, 0])],
  back=[lamp(420, 560, 0.45, look=[0.7, 0.4], mood='worried', to=[420, 500], t1=0.6)], cam=[960, 700, 1.15, 860, 660, 1.3], o=NT, sfx=sfx(('riser', .2, .25)))
S("Is that yours?", 'beach',
  [jn(1420, 1500, 2.0, mood='bored', talk=True, look=[-0.9, -0.2], lh=[[0, -190, -250], [0.3, -240, -340]])], back=[lamp(560, 460, 0.8, look=[0.9, 0.3], mood='calm', blink3=0.5)], cam=[960, 600, 1.0, 940, 600, 1.1], o=NT, by='junie')
S("Then the huge eye sinks without a sound, and the sea goes completely flat.", 'beach',
  [dry(1450, 1060, 0.8, wet=True, mood='soft', look=[-1, -0.2]), jn(1640, 1060, 0.8, mood='shock', look=[-1, -0.2])], back=[lamp(700, 470, 0.9, to=[700, 1050], t0=0.15, t1=0.8, look=[0, 0.5], open=[[0, 1], [0.5, 0.3]])], cam=[960, 620, 1.0, 900, 640, 1.1], o=NT, sfx=sfx(('splash', .6, .2)), hold=0.3)
S("Then your mother opens the door, and the kitchen light hits you like a truck.", 'kitchen',
  [p('door', 1180, 1010, 1.05), who('mum', 1180, 1010, 1.1, mood='shock', mood2='happy', when=0.6, look=[-1, 0], lh=[-150, -330], rh=[50, -280]), dry(560, 1010, 1.1, mood='strain', shut=True, lh=[60, -420], rh=[50, -390], wet=True)],
  cam=[900, 640, 1.15, 880, 620, 1.25], o=dict(time='glare'), glare=[[0, 1], [0.35, 0.1], [1, 0]], sfx=sfx(('boom', 0, .35), ('buzz', .05, .15)), song='sneaky')
S("Your eyes have not seen a bright light in ten years.", 'kitchen',
  [dry(960, 1150, 2.0, mood='strain', shut=True, lh=[-60, -440], rh=[[0, 80, -250], [0.4, 20, -430]], wet=True)], cam=face(960, 1150, 2.0, 1.3, 455, 0, 20), o=dict(time='glare'), glare=[[0, 0.5], [1, 0.2]])
S("Oh, my girl. My girl. Are you hungry?", 'kitchen',
  [who('mum', 960, 1080, 1.55, mood='happy', talk=True, look=[-0.6, 0.1], lh=[-190, -300], rh=[190, -310])], cam=face(960, 1080, 1.55, 1.35, 450, -60, 40), o=dict(time='day'), by='mum')
S("She has made fish.", 'kitchen',
  [dry(520, 1030, 1.05, mood='calm', mood2='shock', when=0.45, look=[1, 0.6]), p('table', 1100, 1000, 1.0), p('plate', 1100, 800, 1.5, at=0.25, pop=True), who('mum', 1550, 1030, 1.0, mood='happy', look=[-1, 0], lh=[-230, -260])],
  cam=[1000, 700, 1.25, 1060, 720, 1.5], o=dict(time='day'), sfx=sfx(('pop', .25, .35), ('buzz', .5, .15)), hold=0.3)
S("Your ears are worse. You can hear the fridge thinking. You can hear a neighbour chew.", 'kitchen',
  [dry(960, 1020, 1.2, mood='strain', shake=3, lh=[-60, -450], rh=[60, -450], look=[0.8, 0]), p('fridge', 1560, 900, 1.0, shake=2), fx('rings', 1560, 560, r=900, c='#8a3a6a'), who('pell', 280, 1000, 0.9, mood='bored', look=[1, 0], rh=[[0, 20, -370], [0.25, 40, -340], [0.5, 20, -370], [0.75, 40, -340]], holdR='sandwich', hR=[0, 0, 0.7])],
  cam=[940, 640, 1.05, 960, 640, 1.18], o=dict(time='day'), sfx=sfx(('buzz', .1, .2), ('tick', .4, .25), ('tick', .65, .25)))
S("Your mother shuts a cupboard, and you dive under the table.", 'kitchen',
  [dry(720, 1010, 1.0, mood='scared', to=[1060, 1060], t0=0.2, t1=0.45, fall=True, rot=[[0.2, 0], [0.45, 62]], lh=[-120, -420], rh=[140, -430], look=[1, 0]), p('table', 1150, 1000, 1.1), who('mum', 380, 1010, 1.0, mood='shock', look=[1, 0.6], lh=[-150, -420])],
  cam=[880, 700, 1.15, 940, 740, 1.3], o=dict(time='day'), quake=0.15, sfx=sfx(('boom', .15, .4), ('whoosh', .25, .3)))
S("And nobody warned you how thin air is. You keep trying to swim to the bathroom.", 'kitchen',
  [dry(400, 1000, 1.1, to=[1250, 1000], mood='calm', look=[1, 0], rot=[[0, 8], [0.5, 14], [1, 8]], lh=[[0, -220, -400], [0.25, -80, -180], [0.5, -220, -400], [0.75, -80, -180], [1, -220, -400]], rh=[[0, 90, -180], [0.25, 230, -400], [0.5, 90, -180], [0.75, 230, -400], [1, 90, -180]])],
  cam=[900, 640, 1.15, 1100, 640, 1.2], o=dict(time='day'), sfx=sfx(('whoosh', .1, .2), ('whoosh', .55, .2)))
S("Why is she doing the arms?", 'kitchen',
  [who('mum', 960, 1100, 1.7, mood='sad', talk=True, look=[-0.9, 0.2], rh=[50, -350])], cam=face(960, 1100, 1.7, 1.3, 450, -120, 30), o=dict(time='day'), by='mum')
S("Let her do the arms.", 'kitchen',
  [jn(960, 1100, 1.8, mood='bored', talk=True, look=[-0.6, 0], lh=[70, -250], rh=[-70, -240]), p('cup', 1330, 700, 0.8)], cam=face(960, 1100, 1.8, 1.3, 430, 130, 40), o=dict(time='day'), by='junie')
S("You still have your deep sea strength. You just have no idea how much of it to use.", 'kitchen',
  [dry(700, 1030, 1.15, mood='calm', look=[1, 0.6], rh=[[0, 90, -200], [0.5, 270, -280]]), p('table', 1140, 1000, 1.1), p('cup', 1020, 692, 0.9)], cam=[900, 700, 1.3, 940, 700, 1.55], o=dict(time='day'))
S("You pick up a glass.", 'kitchen',
  [p('hand', 790, 560, 1.15), p('cup', 1030, 700, 2.1, at=0, until=0.62), p('cup', 1030, 700, 2.1, crushed=True, at=0.62)], cam=[960, 580, 1.15, 980, 580, 1.4], o=dict(time='day'), quake=0.62, sfx=sfx(('snap', .62, .5), ('pop', .66, .2)), hold=0.3)
S("Great. Ten years of training, and the glass lost.", 'kitchen',
  [jn(1220, 1030, 1.2, mood='smug', talk=True, look=[-0.9, 0.3], lh=[20, -240], rh=[-30, -250]), dry(660, 1030, 1.2, mood='sad', look=[0.6, 0.8], rh=[90, -270]), p('cup', 800, 750, 0.8, crushed=True)], cam=[940, 640, 1.35, 960, 620, 1.45], o=dict(time='day'), by='junie')
S("Then your mother hands you an egg, and says, carefully.", 'kitchen',
  [who('mum', 1180, 1030, 1.15, mood='soft', look=[-1, 0.3], lh=[[0, -150, -250], [0.4, -240, -290]], holdL='egg', hL=[0, -10, 0.55], until=0.55), who('mum', 1180, 1030, 1.15, mood='scared', look=[-1, 0.3], lh=[-90, -250], at=0.55),
   dry(700, 1030, 1.15, mood='calm', mood2='scared', when=0.55, look=[1, 0.3], rh=[180, -290], holdR='egg', hR=[10, -8, 0.0]), p('egg', 930, 690, 0.65, at=0.55)],
  cam=[940, 680, 1.5, 920, 690, 1.75], o=dict(time='day'), sfx=sfx(('pop', .55, .2)))
S("Carrying that egg across the kitchen takes you four minutes.", 'kitchen',
  [dry(420, 1040, 1.1, to=[800, 1040], lin=True, mood='strain', sweat=1, look=[0.8, 0.5], rh=[180, -270], lh=[70, -250]), p('egg', 620, 735, 0.75, to=[1000, 735], lin=True, shake=2), who('mum', 1520, 1030, 1.0, mood='bored', look=[-1, 0]), p('count', 1180, 340, 0.9, **{'from': 1, 'to_n': 240})],
  cam=[950, 660, 1.15, 1000, 670, 1.3], o=dict(time='day'), sfx=sfx(('tick', .15, .25), ('tick', .4, .25), ('tick', .65, .25), ('tick', .9, .25)))
S("You also smell, very strongly, of old fish. Deep sea animals carry a chemical against the pressure.", 'kitchen',
  [dry(960, 1030, 1.2, mood='calm', mood2='shock', when=0.6, look=[0, 0.4]), p('stink', 960, 560, 1.4), jn(1460, 1030, 1.1, mood='strain', look=[-1, 0], rh=[-60, -420], to=[1620, 1030])], cam=[1000, 640, 1.2, 1060, 640, 1.3], o=dict(time='day'), sfx=sfx(('poof', .1, .25)))
S("Shower. Now. Or go back.", 'kitchen',
  [jn(960, 1100, 1.9, mood='angry', talk=True, look=[-0.4, 0], lh=[[0, -150, -300], [0.5, -220, -340]], rh=[40, -420])], cam=face(960, 1100, 1.9, 1.35, 430, -40, 30), o=dict(time='day'), by='junie')
S("Mister Pell, from next door, has seen a lot of things.", 'kitchen',
  [who('pell', 1150, 1020, 1.15, mood='bored', look=[-1, 0], rh=[60, -250], holdR='sandwich', hR=[0, 0, 0.6], to=[1050, 1020]), dry(560, 1030, 1.1, wet=True, mood='calm', look=[1, 0])], cam=[900, 640, 1.2, 920, 630, 1.35], o=dict(time='day'), hold=0.2)
S("So where have you been, then? Spain?", 'kitchen',
  [who('pell', 960, 1100, 1.8, mood='smug', talk=True, look=[-0.8, 0], rh=[110, -300], holdR='sandwich', hR=[0, 0, 0.6])], cam=face(960, 1100, 1.8, 1.35, 450, -30, 30), o=dict(time='day'), by='pell')
S("Further down.", 'kitchen',
  [dry(960, 1120, 1.9, mood='smug', talk=True, look=[0.8, 0])], cam=face(960, 1120, 1.9, 1.5, 455, 0, 10), o=dict(time='day'), by='you')
S("Never liked it there.", 'kitchen',
  [who('pell', 800, 1060, 1.5, mood='bored', talk=True, look=[0.3, 0.4], rh=[[0, 110, -250], [0.5, 40, -390]], holdR='sandwich', hR=[0, 0, 0.6]), dry(1300, 1060, 1.3, mood='calm', look=[-1, 0])], cam=[1000, 700, 1.3, 960, 690, 1.45], o=dict(time='day'), by='pell')
S("Nobody else believes you either. Which is fine. You have a bigger problem.", 'kitchen',
  [dry(760, 1040, 1.2, mood='calm', mood2='shock', when=0.65, look=[1, -0.2]), who('mum', 320, 1040, 1.0, mood='happy', look=[1, 0], lh=[-60, -200], rh=[120, -300], holdR='phone', hR=[0, 0, 0.3])],
  cam=[960, 640, 1.05, 1240, 440, 1.5], o=dict(time='night', sky='night', wave=0.55), sfx=sfx(('rumble', .5, .3)), song='piano')

# ---------- HOME DAY 3 ----------
S("Every night since you got home, the tide has come up higher.", 'beach',
  [dry(1500, 1080, 0.9, mood='scared', look=[-1, 0.3])], cam=[960, 640, 1.0, 960, 660, 1.12], o=dict(time='night', hor=470, shore=880, jetty=True, jx=700, jy=700, glowX=500), chapter="Home: Day 3", sfx=sfx(('splash', .2, .25)))
B[-1]['o']['tide'] = 0.35
S("On the first night, it covered the jetty.", 'beach',
  [p('flood', 500, 800, 1.0), p('splashline', 700, 740, 0.45)], cam=[520, 660, 1.25, 480, 690, 1.45], o=dict(time='night', hor=470, shore=700, jetty=True, jx=700, jy=740, glowX=500), sfx=sfx(('splash', .3, .4)))
S("On the second, it reached the road.", 'street',
  [who('man', 1500, 930, 0.7, mood='shock', look=[-1, 0.6], lh=[-80, -360], to=[1650, 930])], cam=[960, 660, 1.05, 920, 700, 1.2], o=dict(time='night', flood=0.22), sfx=sfx(('splash', .2, .25)))
S("Tonight it is at your front door, and it is glowing.", 'street',
  [dry(960, 940, 0.75, mood='scared', look=[0, 0.8], lh=[-90, -240], rh=[90, -250])], cam=[960, 720, 1.25, 960, 700, 1.55], o=dict(time='night', flood=0.45), sfx=sfx(('rumble', 0, .35), ('ding', .4, .15)))
S("That is not a tide. Tides don't look in windows.", 'street',
  [who('pell', 1420, 1150, 1.5, mood='scared', talk=True, look=[-1, -0.3], rh=[-190, -320])], back=[lamp(520, 640, 0.6, look=[0.8, 0.2], mood='worried', open=[[0, 1]], bob=10)], cam=[960, 640, 1.05, 980, 640, 1.15], o=dict(time='night', flood=0.3), by='pell')
S("The town puts out sandbags. Somebody films an enormous eye in the harbour.", 'street',
  [p('sandbags', 640, 940, 1.1), p('sandbags', 1320, 940, 1.1, at=0.2, pop=True), who('man', 380, 960, 0.8, mood='strain', look=[1, 0.4], rh=[160, -200]), who('woman', 1580, 1030, 1.0, mood='shock', look=[-1, -0.4], rh=[-60, -380], holdR='phone', hR=[0, -40, 0.55])],
  cam=[960, 700, 1.1, 1100, 700, 1.3], o=dict(time='night', flood=0.18), sfx=sfx(('stamp', .05, .3), ('stamp', .22, .3), ('siren', .4, .15)))
S("It wants the girl back.", 'street',
  [who('pell', 960, 1200, 2.1, mood='sad', talk=True, look=[0.7, 0.1], rh=[190, -330])], cam=face(960, 1200, 2.1, 1.3, 450, 40, 30), o=dict(time='night', flood=0.1), by='pell', hold=0.4)
S("That is you. And you agree. She let you go, and now she has changed her mind.", 'street',
  [dry(960, 1180, 2.0, mood='sad', look=[0, 0.7], head=8, lh=[-60, -240], rh=[60, -230])], cam=face(960, 1180, 2.0, 1.2, 455, 0, 40), o=dict(time='night', flood=0.1), song='tender')
S("I'll go. Tell Junie I'm sorry. Again.", 'street',
  [dry(760, 1060, 1.3, mood='sad', talk=True, look=[0.9, 0], lh=[-60, -200], rh=[140, -290]), who('mum', 1240, 1060, 1.2, mood='sad', look=[-1, -0.1], lh=[-180, -290])], cam=[980, 700, 1.3, 940, 680, 1.45], o=dict(time='night', flood=0.15), by='you', hold=0.3)
S("So you walk into the water up to your knees, and you hand yourself over.", 'beach',
  [dry(960, 1180, 1.3, back=True, lh=[[0, -110, -190], [0.7, -230, -380]], rh=[[0, 110, -190], [0.7, 230, -380]], to=[960, 1010], glow=0.6)],
  back=[lamp(960, 420, 0.85, look=[0, 0.8], mood='calm', to=[960, 360])], cam=[960, 620, 1.0, 960, 560, 1.12], o=dict(time='storm', hor=640, shore=850, town=False), sfx=sfx(('splash', .2, .3)))
S("She looks at you. Then she looks over your head, at a window upstairs.", 'beach',
  [], back=[lamp(960, 560, 1.5, look=[0, 0.8], mood='sad', look2=[0.8, -0.9], mood2='sad', when=0.45)], cam=[960, 520, 1.0, 960, 480, 1.2], o=dict(time='storm', hor=700, shore=920, town=False), hold=0.5, sfx=sfx(('tick', .45, .2)))
S("She was never following you.", 'beach',
  [dry(960, 2100, 3.4, mood='shock', look=[0, -0.2], wet=True, rim='#e0a8ff')], cam=face(960, 2100, 3.4, 1.0, 455, 0, 0), o=dict(time='storm', hor=640, shore=850, town=False), flash=0.05, sfx=sfx(('boom', .05, .5)), hold=0.6, song='sneaky')
S("You run upstairs. Junie is sitting on the floor in the dark, with her back to you.", 'room',
  [glow(960, 820, 520, '#e79cff', [[0, 0.6], [1, 0.95]]), jn(960, 1000, 1.25, sit=True, back=True, lh=[-50, -200], rh=[50, -200], rim='#f0b8ff')], cam=[960, 640, 1.0, 960, 720, 1.35], o=dict(sea=0.35), sfx=sfx(('creak', .1, .35)), hold=0.3)
S("In her lap is a jam jar, and in the jar is something the size of a plum.", 'room',
  [jn(960, 1240, 1.9, mood='sad', look=[0, 0.8], head=8, sit=True, lh=[-60, -150], rh=[60, -150], rim='#e79cff'), p('jar', 960, 1130, 1.3)], cam=[960, 800, 1.1, 960, 850, 1.3], o=dict(sea=0.4), sfx=sfx(('ding', .4, .2)))
S("It glows. It has one eye.", 'dark',
  [p('jar', 960, 860, 3.0, wink=0)], cam=[960, 540, 1.0, 960, 500, 1.2], o=dict(glow='#6a3a9a'), hold=0.5, song='piano', sfx=sfx(('boom', .2, .3)))
S("She is not going.", 'room',
  [jn(960, 1150, 1.9, mood='angry', talk=True, look=[-0.2, 0], lh=[-20, -230], rh=[70, -225], holdR='jar', hR=[-40, 62, 0.6], rim='#e79cff')], cam=face(960, 1150, 1.9, 1.35, 400, 0, 60), o=dict(sea=0.5), by='junie', hold=0.4)
S("Oh. Oh no. The night light.", 'room',
  [dry(960, 1150, 2.0, mood='shock', talk=True, look=[0, 0.7], rim='#e79cff', lh=[-100, -440])], cam=face(960, 1150, 2.0, 1.3, 455, 0, 20), o=dict(sea=0.5), by='you')
S("On the first day, you picked a baby off the water and gave it to your sister.", 'pier',
  [who('you', 1000, 880, 0.9, kneel=True, mood='happy', look=[-0.6, 0.6], lh=[-150, -110], holdL='baby', hL=[0, 0, 0.55], rh=[100, -90]), tot(620, 880, 0.9, mood='shock', look=[0.9, 0.4]), p('bucket', 820, 882, 0.95)],
  back=[], cam=[840, 700, 1.55, 850, 720, 1.85], o=dict(time='dusk', jx=1300, jy=880, under=[1100, 990, 300]), grade="sepia(0.45) brightness(0.95)", flash=0.02, sfx=sfx(('whoosh', 0, .3)))
S("Her mother could not climb onto the jetty and ask for it back. She has no legs.", 'pier',
  [lamp(1500, 1080, 0.5, look=[-1, -0.8], mood='sad', reach=[[[0, 1450, 1000], [0.5, 1260, 800], [1, 1300, 900]]]), tot(760, 880, 1.0, mood='happy', look=[-0.6, 0.6]), p('bucket', 640, 882, 1.0, baby=True), who('you', 1100, 880, 0.85, to=[1500, 1150], fall=True, t0=0.55, rot=[[0.55, 0], [1, 130]], mood='happy')],
  cam=[1040, 720, 1.2, 1080, 760, 1.35], o=dict(time='dusk', jx=1300, jy=880, under=[1450, 1000, 320]), grade="sepia(0.3) brightness(0.9)", sfx=sfx(('splash', .85, .35)))
S("So she took the one thing she could reach that knew where it had gone. You.", 'sea',
  [lamp(960, 830, 1.15, reach=[[900, 560], [1030, 560]], look=[0, -0.7], mood='sad'), who('you', 960, 650, 0.6, flow=1, pale=0, rim='#c8a0ff', mood='scared', look=[0, 1], lh=[-200, -400], rh=[200, -400], to=[960, 800])],
  cam=[960, 640, 1.05, 960, 700, 1.3], o=D(90), sfx=sfx(('boom', .5, .3)), song='tender')
S("Everything after that was training. Breathing. Strength. Light. The slow road up.", 'dark',
  [who('you', 330, 900, 0.75, flow=0.9, pale=0, mood='scared', rim='#c8a0ff', glow=[[0, 0], [0.2, 1]], pop=True), p('rock', 800, 900, 1.3, at=0.25, pop=True), who('you', 740, 700, 0.6, flow=0.6, pale=0.4, mood='strain', lh=[-90, -600], rh=[90, -600], at=0.3), who('you', 1200, 900, 0.75, flow=0.9, pale=1, mood='soft', glow=1, at=0.5, pop=True, lh=[-200, -330], rh=[200, -330]), lamp(1640, 700, 0.3, at=0.75, pop=True, reach=[[1600, 380]])],
  cam=[900, 580, 1.0, 1010, 580, 1.08], o=dict(glow='#3a2a7a'), sfx=sfx(('pop', .02, .25), ('pop', .25, .25), ('pop', .5, .25), ('pop', .75, .25)))
S("Ten years, to make one messenger who could walk into a house.", 'room',
  [dry(1500, 990, 1.0, mood='sad', look=[-1, 0.4], glow=0.8), jn(720, 1000, 1.0, sit=True, mood='sad', look=[0.9, -0.3], lh=[-30, -150], rh=[60, -150]), p('jar', 740, 945, 0.75, blink3=0.4)],
  cam=[1050, 680, 1.15, 980, 700, 1.3], o=dict(sea=0.55), hold=0.3)
S("I fed her every night. Changed her sea water every Sunday. Never missed one.", 'room',
  [jn(960, 1100, 1.7, mood='sad', talk=True, look=[0, 0.5], rh=[60, -260], lh=[-50, -230], holdL='jar', hL=[50, 70, 0.6], rim='#e79cff')], cam=face(960, 1100, 1.7, 1.3, 390, -40, 60), o=dict(sea=0.55), by='junie')
S("Everyone said you were gone. And she was the only thing you ever gave me.", 'room',
  [jn(960, 1800, 3.1, mood='sad', talk=True, look=[0, 0], rim='#e79cff')], cam=face(960, 1800, 3.1, 1.05, 420, 0, 20), o=dict(sea=0.6), by='junie', hold=0.8)
S("So a six year old kept that baby alive for ten years, in a jar, with no help at all.", 'room',
  [tot(520, 990, 1.1, mood='happy', look=[0.8, 0.5], rh=[140, -150], until=0.4), jn(520, 990, 0.85, mood='happy', look=[0.8, 0.5], rh=[140, -180], at=0.4, until=0.7), jn(520, 990, 1.1, mood='soft', look=[0.8, 0.5], rh=[150, -240], at=0.7), p('jar', 800, 940, 1.0)],
  cam=[760, 700, 1.3, 760, 680, 1.4], o=dict(sea=0.3), sfx=sfx(('pop', .4, .25), ('pop', .7, .25)))
S("And all that time, at the bottom of the sea, her mother was doing exactly the same for you.", 'sea',
  [lamp(960, 420, 1.0, look=[0, 0.9], mood='soft', reach=[[860, 720], [1070, 720]]), who('you', 960, 940, 0.62, flow=1, pale=0.6, rim='#c8a0ff', shut=True, mood='soft', lh=[-50, -170], rh=[50, -170], glow=0.7), fx('snow', o=0.6)],
  cam=[960, 620, 1.3, 960, 580, 1.05], o=D(13000), hold=0.5)
S("Neither of them knew. Each one was just looking after what she had.", 'dark',
  [p('jar', 560, 830, 1.5), lamp(1420, 500, 0.6, look=[-1, 0.3], mood='soft', blink3=0.5), jn(230, 1150, 1.2, mood='soft', look=[0.9, 0])], cam=[900, 580, 1.05, 960, 560, 1.12], o=dict(glow='#4a2a7a'), hold=0.6, song='piano')
S("Outside, the water reaches the window, and the glass starts to bend.", 'room',
  [jn(1180, 1000, 1.05, mood='scared', look=[-1, -0.2], lh=[10, -240], rh=[70, -240], holdR='jar', hR=[-40, 40, 0.55]), dry(850, 1000, 1.1, mood='scared', look=[-1, -0.3], lh=[-190, -300]), p('crackline', 350, 350, 1.0, at=0.55)],
  cam=[900, 600, 1.05, 700, 540, 1.25], o=dict(sea=1.0, eye=True), quake=0.55, sfx=sfx(('creak', .2, .4), ('snap', .55, .4)))
S("You could take that jar. You could crush a car with these hands.", 'dark',
  [p('hand', 820, 600, 1.35, hs=6), p('jar', 1400, 760, 1.6)], cam=[980, 580, 1.05, 1060, 580, 1.2], o=dict(glow='#6a2a5a'), sfx=sfx(('creak', .4, .35)))
S("So you do the hardest thing you have learned since you got home. Nothing at all.", 'room',
  [dry(700, 1000, 1.2, kneel=True, mood='strain', mood2='soft', when=0.6, look=[0.9, 0], lh=[[0, 80, -250], [0.6, -50, -60]], rh=[[0, 210, -260], [0.6, 80, -60]]), jn(1150, 1000, 1.1, sit=True, mood='scared', mood2='shock', when=0.6, look=[-0.9, -0.2], holdR='jar', hR=[-50, 40, 0.55], lh=[0, -190], rh=[60, -190])],
  cam=[930, 700, 1.4, 930, 720, 1.6], o=dict(sea=1.0), hold=0.7, song='tender')
S("Junie. She has been counting too. Look at her.", 'room',
  [dry(960, 1150, 2.0, mood='soft', talk=True, look=[0.8, 0.2], rim='#e79cff', rh=[180, -340])], cam=face(960, 1150, 2.0, 1.35, 455, 40, 20), o=dict(sea=1.0, eye=True), by='you')
S("At the window, the great eye blinks, slowly, three times.", 'room',
  [], back=[], cam=[360, 370, 2.2, 350, 370, 2.6], o=dict(sea=1.0, eye=True, blink=0.12), sfx=sfx(('tick', .2, .2), ('tick', .45, .2), ('tick', .7, .2)), hold=0.4)
S("And in the jar, the little eye blinks back.", 'dark',
  [p('jar', 960, 880, 3.2, blink3=0.15)], cam=[960, 500, 1.05, 960, 480, 1.3], o=dict(glow='#6a3a9a'), sfx=sfx(('tick', .2, .2), ('tick', .45, .2), ('tick', .7, .2)), hold=0.4)
S("Junie has seen that every night since she was six. She thought it was hiccups.", 'room',
  [jn(960, 1100, 1.8, mood='shock', mood2='sad', when=0.5, look=[0, 0.7], look2=[-0.9, -0.2], holdR='jar', hR=[-50, 60, 0.65], lh=[-10, -240], rh=[70, -230], rim='#e79cff')], cam=face(960, 1100, 1.8, 1.25, 390, 0, 70), o=dict(sea=1.0))
S("Okay. But I carry her.", 'room',
  [jn(960, 1400, 2.4, mood='angry', talk=True, look=[-0.6, 0], rim='#e79cff')], cam=face(960, 1400, 2.4, 1.2, 420, 0, 30), o=dict(sea=1.0), by='junie', hold=0.5, song='piano')
S("The water outside is deep, cold and fast, and Junie cannot swim in that.", 'street',
  [jn(1420, 900, 0.8, mood='scared', look=[-1, 0.4], lh=[10, -240], rh=[60, -240], holdR='jar', hR=[-30, 30, 0.5]), dry(1600, 900, 0.85, mood='calm', look=[-1, 0.2])], back=[lamp(450, 520, 0.6, look=[1, 0.2], mood='worried')], cam=[1000, 660, 1.0, 1150, 700, 1.15], o=dict(time='night', flood=0.55), sfx=sfx(('splash', .1, .4), ('rumble', .3, .3)))
S("So you hold your sister in one arm, as carefully as an egg.", 'sea',
  [dry(900, 1060, 1.3, flow=0.8, mood='soft', look=[0.9, -0.1], rh=[240, -290], lh=[-200, -470], behind=False), jn(1130, 1020, 1.0, flow=0.7, mood='scared', mood2='soft', when=0.55, look=[-0.6, -0.3], holdR='jar', hR=[-30, 40, 0.55], lh=[-40, -230], rh=[50, -230]), bub(1100, 300, n=16)],
  cam=[1000, 620, 1.15, 1010, 600, 1.4], o=D(40), sfx=sfx(('splash', 0, .4)))
S("And you swim against the whole sea with the other.", 'sea',
  [dry(400, 900, 0.8, flow=0.9, mood='strain', rot=58, lh=[[0, -100, -620], [0.3, -260, -220], [0.6, -100, -620], [0.9, -260, -220]], rh=[90, -330], to=[1150, 760], lin=True, kick=1.4, glow=1), jn(520, 900, 0.55, flow=0.8, mood='scared', to=[1270, 760], lin=True, rot=58, holdR='jar', hR=[0, 20, 0.6]),
   fx('lines', 960, 0, w=2000, n=30, rot=0), bub(500, 800, n=30, w=400, h=500, at=0)], cam=[660, 700, 1.7, 1330, 590, 1.75], o=D(60), sfx=sfx(('whoosh', .05, .4), ('whoosh', .5, .4), ('boom', .3, .2)), quake=0.3)
S("This is what all of it was for. Both halves, at the same time.", 'sea',
  [lamp(1300, 420, 0.9, look=[-0.9, 0.6], mood='soft'), dry(620, 980, 0.9, flow=1, mood='soft', look=[0.9, -0.5], glow=1, rh=[210, -300]), jn(830, 960, 0.75, flow=0.9, mood='shock', look=[0.9, -0.6], rh=[140, -290], holdR='jar', hR=[30, 30, 0.6])],
  cam=[900, 600, 1.1, 960, 560, 1.2], o=D(120), sfx=sfx(('riser', 0, .2)), hold=0.3)
S("Junie opens the lid herself.", 'sea',
  [p('jar', 960, 900, 2.4, open=True), p('lid', 960, 390, 2.4, to=[1330, 150], t0=0.3, rot=[[0.3, 0], [1, 50]])], cam=[960, 560, 1.05, 960, 520, 1.2], o=D(120), sfx=sfx(('pop', .3, .45)), hold=0.3, song='tender')
S("The little one floats up, turns round once to look at her, and goes home.", 'sea',
  [lamp(1320, 360, 0.95, look=[-0.9, 0.4], mood='soft', reach=[[[0, 1200, 640], [0.6, 1050, 500], [1, 1180, 420]]]), jn(520, 1000, 1.0, flow=0.9, mood='sad', mood2='soft', when=0.5, look=[0.7, -0.5], holdR='jar', oR=dict(empty=True, open=True), hR=[0, 30, 0.55], rh=[120, -240]),
   p('baby', 700, 560, 1.0, to=[1180, 380], t0=0.35, rot=[[0, 0], [0.35, -20], [0.6, 340]], look=[-1, 0.6])], cam=[900, 560, 1.1, 1000, 520, 1.2], o=D(120), sfx=sfx(('ding', .3, .2), ('ding', .7, .25)), hold=1.0)
S("The sea goes back that same night. The sandbags stay where they are, feeling silly.", 'street',
  [p('sandbags', 640, 940, 1.1), p('sandbags', 1320, 940, 1.1), who('pell', 960, 950, 0.85, mood='bored', look=[-1, 0.5], rh=[60, -250], holdR='sandwich', hR=[0, 0, 0.6])],
  cam=[960, 700, 1.15, 960, 700, 1.3], o=dict(time='day', flood=0), flash=0.0, sfx=sfx(('pop', .5, .2)), song='sunny')
S("And at breakfast, you finally give Junie her shell.", 'kitchen',
  [p('table', 960, 1000, 1.2), dry(520, 1030, 1.15, mood='soft', look=[1, 0], rh=[[0, 100, -220], [0.6, 300, -300]], holdR='shell', hR=[14, 0, 0.7]), jn(1330, 1030, 1.15, mood='bored', mood2='shock', when=0.6, look=[-1, 0.2], lh=[-200, -270])],
  cam=[930, 680, 1.35, 920, 690, 1.55], o=dict(time='day'), sfx=sfx(('pop', .6, .25)))
S("You're ten years late.", 'kitchen',
  [jn(960, 1100, 1.9, mood='smug', talk=True, look=[-0.7, 0], rh=[40, -270], holdR='shell', hR=[0, -10, 0.65])], cam=face(960, 1100, 1.9, 1.35, 420, 0, 40), o=dict(time='day'), by='junie')
S("I stopped to get it wrapped.", 'kitchen',
  [dry(960, 1120, 1.9, mood='happy', talk=True, look=[0.8, 0])], cam=face(960, 1120, 1.9, 1.4, 455, 0, 20), o=dict(time='day'), by='you', hold=0.4)
S("She puts it on her shelf, inside the empty jar.", 'room',
  [p('jar', 870, 328, 0.62, empty=True, open=True), p('shell', 870, 318, 0.62), jn(1130, 930, 0.95, mood='soft', look=[-0.9, -0.6], lh=[-190, -530])], cam=[920, 440, 1.6, 900, 390, 2.0], o=dict(sea=0.2), sfx=sfx(('tick', .3, .25)), hold=0.3)
S("Then last week, at sunset, the water by the jetty lit up.", 'pier',
  [dry(520, 880, 0.9, mood='shock', look=[1, 0.6]), jn(760, 880, 0.9, mood='shock', look=[1, 0.6], lh=[-60, -260])], cam=[900, 680, 1.15, 1120, 760, 1.4], o=dict(time='dusk', jx=1100, jy=880, under=[1420, 960, 420]), sfx=sfx(('rumble', .1, .3), ('ding', .5, .2)), song='tender')
S("Her mother rose just far enough to see Junie, and set a red bucket on the boards.", 'pier',
  [lamp(1400, 1020, 0.62, look=[-1, -0.6], mood='soft', reach=[[[0, 1320, 900], [0.3, 1240, 620], [0.75, 960, 830], [1, 1250, 940]]]), p('bucket', 1240, 650, 0.95, to=[960, 882], t0=0.3, t1=0.75, baby=False, until=0.75), p('bucket', 960, 882, 0.95, baby=True, at=0.75), jn(620, 880, 0.95, mood='soft', look=[0.9, 0.3])],
  cam=[1000, 700, 1.15, 950, 720, 1.3], o=dict(time='dusk', jx=1100, jy=880), sfx=sfx(('splash', 0, .25), ('tick', .75, .35)))
S("In it was the little one. And her mother blinked three times.", 'pier',
  [lamp(1420, 900, 0.62, look=[-1, -0.3], mood='soft', blink3=0.35), p('bucket', 850, 900, 1.9, baby=True)], cam=[1080, 720, 1.3, 1100, 720, 1.45], o=dict(time='dusk', jx=1100, jy=900, lamp=False), sfx=sfx(('tick', .38, .2), ('tick', .55, .2), ('tick', .72, .2)), hold=0.4)
S("She says Saturday, seven o'clock, and don't be late.", 'pier',
  [jn(760, 1010, 1.55, mood='smug', talk=True, look=[-0.9, 0], lh=[-60, -230], rh=[90, -230], holdR='bucket', oR=dict(baby=True), hR=[0, 90, 0.75])], cam=face(760, 1010, 1.55, 1.5, 390, -60, 40), o=dict(time='dusk', jx=1600, jy=1010, lamp=False), by='junie', hold=0.3)
S("It turns out your sister is the only babysitter the bottom of the sea has ever trusted.", 'pier',
  [lamp(1430, 800, 0.55, look=[-1, 0], mood='soft', blink3=0.7), jn(760, 882, 1.0, sit=True, mood='happy', look=[0.6, 0.4]), p('bucket', 930, 884, 0.95, baby=True), dry(520, 882, 1.0, sit=True, mood='happy', look=[0.9, -0.1])],
  cam=[900, 700, 1.3, 980, 640, 1.05], o=dict(time='dusk', jx=1100, jy=880), hold=0.6, sfx=sfx(('ding', .7, .2)))
S("Subscribe, before the tide comes in.", 'beach',
  [dry(830, 700, 0.55, flow=0, mood='happy', look=[1, 0.1], lh=[-110, -230], rh=[[0, 150, -500], [0.33, 210, -470], [0.66, 140, -510], [1, 200, -480]]), jn(1090, 700, 0.55, mood='happy', look=[-1, 0.1])],
  back=[lamp(330, 440, 0.4, look=[0.9, 0.3], mood='soft', bob=8, blink3=0.4)], cam=[960, 540, 1.0, 960, 540, 1.08], o=dict(time='dusk', hor=420, shore=570, glowX=1420), sfx=sfx(('pop', .1, .25)), hold=0.5)

for b in B[next(i for i, b in enumerate(B) if b['say'].startswith('The sea goes back')):]:
    b['noplate'] = True
