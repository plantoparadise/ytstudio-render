# Month 8: Six Feet
boat = lambda **kw: dict(set='boathouse', **kw)
wat = lambda y=830, x=1060, w=1100: P('water', x, y, 1, w=w, h=500, deep=.97)
say("Month eight. Button is six feet long and weighs about as much as you.", 'bathroom',
    [P('ruler', 420, 950, 1, unit=100, n=6), M('you', 640, 950, 1.1, view='front', mood='shock'), P('tubB', 1180, 950, 1), K(1180, 560, 1.7, .3, mood='happy', glow=.9, look=[-.8, 0]), P('tubF', 1180, 950, 1)],
    C(960, 560, 1.0, 990, 540, 1.14), chapter="Month 8: Six Feet", sfx=[('boom', .05, .2)])
say("The bathtub now fits him the way a teacup would fit you.", 'bathroom',
    [P('tubB', 1000, 950, 1), K(1000, 520, 1.95, .3, mood='sleepy', glow=.7, reach=[{'i': 0, 'to': [-280, 190]}, {'i': 7, 'to': [280, 200]}]), P('tubF', 1000, 950, 1, crack=True, drip=True)],
    C(1000, 520, 1.05, 1010, 640, 1.3), sfx=[('tick', .7, .3)])
say("One night, it starts to rain in your kitchen.", 'kitchen',
    [A('p', p='table', x=960, y=760, s=1), M('you', 620, 950, 1.05, sit=True, hand=[140, -250], mood='shock', head=-22), P('mug', 790, 764, 1.1), P('drops', 960, 130, 1, w=420, h=620, n=16), P('splash', 800, 700, .35, at=.5)],
    C(960, 520, 1.1, 940, 460, 1.3), o={'crack': True}, sfx=[('tick', .3, .3), ('tick', .55, .3), ('tick', .75, .3)])
say("Then the ceiling starts to bulge.", 'kitchen',
    [P('bulge', 960, 0, 1, to=[960, 60]), P('drops', 960, 190, 1, w=300, h=560, n=26), M('you', 420, 950, 1.0, mood='shock', hand=[80, -470], handB=[20, -460])],
    C(900, 520, 1.1, 930, 420, 1.3), o={'lamp': False}, sfx=[('rumble', .1, .45)], quake=[.3, .6, .85])
say("Then you have a bathtub and a very surprised Kraken on your table.", 'kitchen',
    [A('p', p='table', x=960, y=760, s=1), K(960, -300, 1.6, .3, mood='scared', glow=.8, to=[960, 560], t0=0, t1=.28, lin=True), P('tubF', 960, -200, .9, to=[1650, 940], t0=0, t1=.3, lin=True, rot=[[0, 0], [.3, 30], [1, 30]]), P('debris', 960, 620, 1.4, at=.28, n=16), P('splash', 960, 700, 2.2, at=.28), M('you', 330, 950, 1.0, mood='shock', hand=[60, -430])],
    C(960, 560, 1.05, 960, 580, 1.15), o={'lamp': False}, quake=[.29], sfx=[('boom', .28, .5), ('splash', .32, .35)])
say("He is completely fine. The table is in several places.", 'kitchen',
    [P('debris', 700, 930, 1, n=0), A('p', p='table', x=620, y=900, s=.8, rot=-14), A('p', p='table', x=1460, y=920, s=.6, rot=19), K(1060, 700, 1.55, .3, mood='happy', glow=.9, look=[-.5, -.2]), P('crate', 1500, 940, .5, rot=30), P('drops', 960, 100, 1, w=500, h=500), P('mug', 1060, 468, 1.2, rot=-10, bob=4)],
    C(1020, 640, 1.2, 1050, 620, 1.35), o={'lamp': True, 'ly': 90}, hold=.4, sfx=[('pop', .5, .2)])
say("Then somebody knocks on your front door. Once.", 'hall',
    [M('you', 620, 940, 1.1, mood='shock', hand=[40, -240]), P('rings', 1250, 520, 1.5, kn=[.5]), P('words', 1250, 470, 1, kn=[.5])],
    C(960, 560, 1.1, 1060, 540, 1.3), sfx=knocks(.5, v=.55), hold=.3)
say("From the kitchen, Button knocks twice more, to help her finish.", 'kitchen',
    [K(960, 690, 1.5, .3, mood='joy', glow=1.1, reach=[{'i': 6, 'to': [220, 40], 'kn': [.35, .62], 'back': [-70, -30]}]), P('debris', 700, 990, .8, n=0), A('p', p='table', x=1700, y=920, s=.6, rot=19), P('words', 1360, 500, 1, kn=[.35, .62], gap=210), P('rings', 1300, 750, 1.1, kn=[.35, .62])],
    C(1080, 660, 1.35, 1120, 650, 1.5), sfx=knocks(.35, .62))
say("She asks who else is home. You say nobody. Nobody waves.", 'hall',
    [M('dunn', 1260, 860, 1.05, flip=True, mood='calm', mood2='shock', when=.65), M('you', 800, 940, 1.1, hand=[150, -420], mood='happy'), A('arm', a=[-200, 640], b=[520, 330], w=110, bow=140, k=[[0, .3], [.5, 1]], glow=.9)],
    C(940, 560, 1.15, 980, 540, 1.3), sfx=[('whoosh', .55, .2)])
say("That week, you rent an old boathouse, in cash, under almost your own name.", 'boathouse',
    [A('pier', x0=-500, x1=620, y=900, h=300, rail=False), M('you', 360, 880, .95, hand=[130, -290]), P('cash', 520, 610, .8, at=.3, pop=True), P('key', 700, 560, .9, at=.6, pop=True), wat(930, 1300, 1400)],
    C(900, 600, 1.05, 820, 620, 1.2), sfx=[('paper', .3, .3), ('ding', .6, .2)])
say("You move him at midnight, in a wheelie bin, with the lid propped open.", 'street',
    [K(860, 650, .95, .3, mood='curious', glow=.9, look=[0, -.9], to=[1260, 650], lin=True, hideArms=True), P('bin', 860, 950, 1.5, to=[1260, 950], lin=True), P('binlid', 930, 570, 1.5, rot=-32, to=[1330, 570], lin=True), M('you', 620, 950, 1.05, to=[1020, 950], lin=True, hand=[150, -270], lean=14)],
    C(940, 660, 1.3, 1100, 650, 1.4), sfx=[('rumble', .1, .2)])
say("He has never had this much water. So before he dives, he looks back at you.", 'boathouse',
    [K(1180, 800, 1.35, .3, mood='calm', glow=.8, look=[-1, -.3], look2=[-1, -.5], dil=.8), wat(850, 1100, 1800), A('pier', x0=-500, x1=520, y=930, h=300, rail=False), M('you', 330, 910, .95, mood='soft')],
    C(860, 700, 1.25, 960, 720, 1.45))
say("You knock three times on the boards. He knocks back.", 'boathouse',
    [A('pier', x0=-500, x1=900, y=880, h=300, rail=False), A('hand', x=610, y=852, s=.5, kn=[.25, .5, .75]), P('rings', 630, 856, 1, kn=[.25, .5, .75], flat=.35)],
    C(640, 800, 1.6, 660, 800, 1.8), sfx=knocks(.25, .5, .75))
say("Only then does he dive.", 'boathouse',
    [K(1150, 800, 1.35, .3, mood='happy', glow=1.1, look=[-1, -.3], reach=[{'i': 0, 'to': [-210, 50], 'kn': [.12, .24, .36]}], to=[1150, 1250], t0=.55, t1=1), wat(850, 1100, 1800), A('pier', x0=-500, x1=900, y=880, h=300, rail=False), P('rings', 870, 870, 1, kn=[.12, .24, .36], flat=.35), P('splash', 1150, 850, 1.0, at=.65)],
    C(1000, 720, 1.3, 1040, 750, 1.45), sfx=[*knocks(.12, .24, .36), ('splash', .65, .3)], hold=.4)
say("There is just one problem, and it is Mrs. Dunn's fish pond.", 'garden',
    [P('koi', 1150, 890, 1), M('dunn', 560, 930, .95, hand=[120, -250], mood='happy'), A('lamp', x=300, y=930, h=330)],
    C(960, 640, 1.05, 1050, 780, 1.4))
say("She has eleven prize fish, and she counts them every morning.", 'garden',
    [P('koi', 1150, 890, 1), A('arm', a=[1000, 300], b=[1100, 820], w=1, k=0, glow=0), M('dunn', 640, 940, 1.1, lean=26, hand=[220, -260], mood='calm')],
    C(1100, 860, 1.9, 1140, 870, 2.2), sfx=[('tick', .5, .2), ('tick', .65, .2), ('tick', .8, .2)])
say("Ten.", 'garden',
    [P('koi', 1150, 890, 1, n=10), M('dunn', 640, 940, 1.25, mood='shock', hand=[120, -370])],
    C(760, 570, 1.8, 750, 560, 1.95), by='dunn', hold=.5)
say("Nine.", 'garden',
    [P('koi', 1150, 890, 1, n=9), M('dunn', 640, 940, 1.25, mood='angry', hand=[110, -250], handB=[80, -240]), A('rain', o=.3)],
    C(740, 540, 2.2, 740, 535, 2.35), by='dunn', hold=.5, sfx=[('boom', .05, .2)])
say("You look at Button. Button is trying very hard to look like a rock.", 'boathouse',
    [K(1100, 800, 1.35, .3, mood='sly', glow=[[0, .5], [.5, .05]], tint='#3c4a4c', look=[-1, -.2], look2=[1, .2], wave=.15), P('fish', 1310, 790, .9, rot=30), wat(880, 1100, 1800), A('pier', x0=-500, x1=520, y=930, h=300, rail=False), M('you', 360, 910, 1.0, mood='angry', hand=[90, -280], handB=[60, -270])],
    C(920, 700, 1.35, 1060, 740, 1.6), sfx=[('pop', .55, .25)])
say("Then one morning you open the boathouse, and the water is flat.", 'boathouse',
    [wat(830, 960, 2400), A('pier', x0=-500, x1=520, y=930, h=300, rail=False), M('you', 180, 910, .95, to=[420, 910], lin=True, mood='shock'), A('dark', o=.2)],
    C(960, 640, 1.05, 1000, 700, 1.3), o={'dark': True}, song='piano', sfx=[('whoosh', .0, .15)])
say("No glow. No knock. The gate to the open sea is bent.", 'underwater',
    [A('p', p='pipe', x=200, y=200, s=.01), P('grate', 1000, 930, 1.1), P('bubbles', 1060, 700, 1, w=200), A('dark', o=.25)],
    C(960, 560, 1.0, 1050, 560, 1.2), hold=.3, o={})
say("And for the first time ever, he has taken the lid with him.", 'boathouse',
    [A('pier', x0=-500, x1=1100, y=860, h=300, rail=False), M('you', 700, 840, 1.0, kneel=True, lean=24, hand=[150, -110], mood='sad'), A('glow', x=880, y=850, r=110, c='#bfe8ff', o=[[0, .2], [.5, .6], [1, .2]]), P('drops', 880, 800, .4, w=120, h=120)],
    C(860, 700, 1.6, 880, 760, 2.1), hold=.3)
