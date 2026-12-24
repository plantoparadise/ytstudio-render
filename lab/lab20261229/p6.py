# Year 3: Forty Feet
sea = lambda y=850, **kw: A('sea', y=y, h=500, **kw)
pierL = lambda x1=640, y=850: A('pier', x0=-500, x1=x1, y=y, rail=False)
say("Year three. He is forty feet long, and everybody knows where you live.", 'harbour',
    [K(1200, 720, 1.9, .7, mood='happy', glow=1, look=[-.9, -.2], water=880), pierL(760, 920), A('crowd', x=80, y=800, n=8, w=560, s=.7), M('you', 690, 900, .8, mood='shock')],
    C(960, 620, 1.2, 980, 620, 1.05), chapter="Year 3: Forty Feet", sfx=[('pop', .1, .2)])
say("People come with cameras. Children throw him fish. He waves at every one.", 'harbour',
    [K(1250, 700, 1.9, .7, mood='joy', glow=1.15, look=[-.9, 0], water=880, reach=[{'i': 7, 'to': [200, -230], 'k': [[0, .3], [.25, 1], [.45, .7], [.65, 1], [.85, .7], [1, 1]], 'bow': 60}]), pierL(620, 900),
     M('boy', 500, 880, 1.0, hand=[120, -420], handTo=[170, -300], mood='happy'), P('fish', 600, 620, .8, to=[1050, 690], arc=200, t0=.3, t1=.8, rot=30), A('crowd', x=60, y=820, n=6, w=330, s=.65), P('rings', 330, 660, .8, kn=[.2, .55], c='#ffffff')],
    C(960, 620, 1.15, 1000, 610, 1.25), sfx=[('pop', .2, .2), ('pop', .55, .2)])
say("Then somebody on the radio reads from a very old book.", 'kitchen',
    [A('p', p='table', x=960, y=760, s=1), P('speaker', 1100, 760, 1.3), P('rings', 1100, 690, 1.6, kn=[.15, .45, .75], c='#dfeeea'), M('you', 640, 950, 1.05, sit=True, hand=[150, -220], mood='sad')],
    C(980, 640, 1.3, 1060, 640, 1.5), o={'dry': True}, song='piano', sfx=[('paper', .3, .3)])
say("In seventeen fifty-two, a bishop in Norway wrote about a monster called the kraken.", 'black',
    [P('book', 960, 560, 1.35, pop=True)], C(960, 560, 1.0, 1100, 540, 1.2), sfx=[('paper', .05, .35)])
say("People said its arms could drag the biggest warship to the bottom of the sea.", 'black',
    [P('engraving', 960, 550, 1.1)], C(960, 540, 1.0, 960, 600, 1.18), sfx=[('rumble', .3, .3)])
say("After that, nobody throws him any more fish.", 'harbour',
    [K(1200, 740, 1.9, .7, mood='sad', glow=.7, look=[-1, -.1], water=880), pierL(700, 900), A('crowd', x=20, y=790, n=7, w=420, s=.65, to=[-500, 790]), P('fish', 620, 862, .9, rot=10), M('you', 560, 880, .85, view='back'), A('rain', o=.25)],
    C(940, 640, 1.15, 980, 650, 1.3), hold=.4)
say("Two warships arrive on a Tuesday.", 'harbour',
    [P('navyboat', 2300, 780, 1.1, to=[1400, 780], lin=True, flip=True, light=.2), P('navyboat', -500, 700, .8, to=[450, 700], lin=True), K(960, 880, .8, .7, mood='scared', glow=.5, water=900, shake=3), A('rain', o=.4)],
    C(960, 620, 1.05, 960, 640, 1.2), o={'storm': .6}, sfx=[('siren', .15, .12)])
say("Commander Shaw knocks on your door. Perfectly normal knocks. You still flinch.", 'hall',
    [M('shaw', 1240, 860, 1.05, flip=True, hand=[100, -340], fist=True), M('you', 660, 940, 1.1, mood='shock', hand=[90, -330], kick=.3), P('rings', 1130, 500, 1, kn=[.12, .25])],
    C(960, 560, 1.15, 940, 550, 1.3), sfx=knocks(.12, .25))
say("Nobody is saying he has done anything. We are saying he could.", 'hall',
    [M('shaw', 1200, 860, 1.25, flip=True, mood='calm', hand=[120, -300])],
    C(1200, 400, 1.8, 1190, 390, 2.1), by='shaw')
say("If he is still here on Friday, we have to remove him.", 'harbour',
    [P('navyboat', 960, 820, 1.7, light=-.15), A('rain', o=.3)],
    C(1100, 700, 1.3, 1250, 640, 1.6), by='shaw', o={'storm': .5}, sfx=[('boom', .75, .25)])
say("So there is one way left to save him. He has to leave, and never come back.", 'boathouse',
    [K(1180, 790, 1.8, .7, mood='happy', glow=.9, look=[-1, -.1]), P('water', 1060, 880, 1, w=1800, h=500, deep=.97), pierL(520, 930), M('you', 380, 910, 1.0, mood='sad', head=14, lean=8)],
    C(900, 700, 1.2, 620, 640, 1.8), hold=.6, song='tender')
say("On Thursday night, you borrow a rowing boat and a lantern.", 'boathouse',
    [P('water', 960, 800, 1, w=2400, h=500, deep=.9), M('you', 700, 830, .85, sit=True, hand=[120, -190], shadow=0), P('lantern', 960, 760, 1), P('rowboat', 800, 830, 1.15, to=[900, 830])],
    C(880, 700, 1.4, 920, 680, 1.55), o={'dark': True}, sfx=[('splash', .3, .15)])
say("He follows you out past the lighthouse. He thinks it is a game.", 'sea',
    [P('lighthouse', 1060, 590, .8), M('you', 560, 800, .7, sit=True, hand=[140, -200], shadow=0, to=[760, 800]), P('lantern', 760, 735, .7, to=[960, 735]), P('rowboat', 650, 800, .85, to=[850, 800]), K(1500, 790, 1.2, .7, mood='joy', glow=1.1, look=[-1, 0], water=850, to=[1430, 740], bob=26), P('splash', 1560, 850, 1.0, at=.45)],
    C(960, 640, 1.1, 1100, 640, 1.2), o={'isle': True}, sfx=[('splash', .45, .25)])
say("Far out, over deep water, you tell him to go.", 'sea',
    [M('you', 660, 800, 1.0, kneel=True, hand=[240, -330], open=True, shadow=0, mood='sad', talk=0), P('rowboat', 720, 840, 1.1), P('lantern', 500, 770, .9), K(1420, 770, 1.5, .7, mood='curious', glow=.85, look=[-1, -.2], water=880)],
    C(980, 660, 1.3, 960, 660, 1.45))
say("He looks at you, and waits for the part where this is a joke.", 'sea',
    [K(960, 640, 2.6, .7, mood='curious', glow=.8, look=[-.3, .2], dil=[[0, .5], [1, .95]], water=920)],
    C(960, 540, 1.1, 960, 530, 1.45), hold=.8)
say("So you shout. You slap the water with an oar, right beside his face.", 'sea',
    [K(1300, 780, 1.6, .7, mood='curious', mood2='scared', when=.55, glow=[[0, .8], [.5, .8], [.6, .35]], look=[-1, 0], water=880), M('you', 640, 800, 1.0, kneel=True, hand=[200, -330], handTo=[270, -150], ht=[.35, .55], mood='angry', shadow=0), P('oar', 840, 560, 1, rot=[[0, -50], [.35, -60], [.55, 12], [1, 12]]), P('splash', 1100, 850, 1.4, at=.55), P('rowboat', 700, 840, 1.1)],
    C(980, 660, 1.3, 1040, 680, 1.45), quake=[.56], sfx=[('splash', .55, .45), ('boom', .55, .15)])
say("He does not understand. He takes hold of your little boat.", 'sea',
    [K(1430, 800, 1.6, .7, mood='sad', glow=.7, look=[-1, -.1], water=880), M('you', 620, 800, 1.0, sit=True, mood='shock', shadow=0), P('rowboat', 720, 840, 1.1), P('lantern', 470, 770, .9), A('arm', a=[1360, 1010], b=[880, 800], w=95, bow=230, k=[[0, .2], [.55, 1]], glow=.8)],
    C(1040, 670, 1.2, 970, 700, 1.4))
say("Then, very gently, he knocks three times.", 'sea',
    [P('rowboat', 760, 800, 2.0), A('arm', a=[1900, 1100], b=[1040, 730], w=150, bow=200, kn=[.3, .5, .7], glow=.8), P('rings', 1030, 745, 1.4, kn=[.3, .5, .7]), P('words', 830, 470, 1, kn=[.3, .5, .7], gap=220, size=56), P('lantern', 500, 680, 1.4)],
    C(900, 650, 1.3, 940, 670, 1.5), sfx=knocks(.3, .5, .7, v=.45), hold=.6)
say("If you knock back, he will stay. If he stays, he dies.", 'sea',
    [M('youold', 900, 1150, 1.9, view='front', mood='sad', hand=[70, -270], handB=[-70, -270], fist=True, shadow=0), P('lantern', 500, 960, 1.6)],
    C(900, 560, 1.15, 900, 520, 1.4), hold=.5)
say("So you sit on your hands.", 'sea',
    [M('you', 780, 930, 1.6, sit=True, mood='sad', hand=[10, -118], handB=[-25, -118], shadow=0, eyesShut=True, head=18), P('rowboat', 900, 1010, 1.8), P('lantern', 1220, 890, 1.4)],
    C(900, 700, 1.25, 900, 720, 1.5), hold=1.0)
say("He knocks again. Softer.", 'sea',
    [K(1180, 660, 2.3, .7, mood='sad', glow=[[0, .9], [1, .5]], look=[-.9, .4], water=900, reach=[{'i': 0, 'to': [-280, 60], 'kn': [.3, .52, .74], 'back': [-20, -30]}]), P('rowboat', 330, 900, 1.2), M('you', 280, 860, .9, sit=True, mood='sad', head=16, eyesShut=True, shadow=0), P('rings', 540, 795, .8, kn=[.3, .52, .74])],
    C(900, 650, 1.2, 1000, 620, 1.35), sfx=knocks(.3, .52, .74, v=.18), hold=.8)
say("You do not move.", 'sea',
    [M('you', 900, 1100, 2.2, sit=True, mood='sad', eyesShut=True, hand=[10, -118], handB=[-25, -118], shadow=0, head=12), A('glow', x=1500, y=500, r=600, o=[[0, .6], [1, .15]]), P('drops', 1010, 420, .35, w=60, h=90, n=2)],
    C(960, 520, 1.5, 960, 480, 2.0), hold=1.3)
say("His light goes out, a little at a time, and then there is only water.", 'sea',
    [K(1100, 780, 1.6, .7, mood='sad', glow=[[0, .9], [.75, 0]], look=[-.9, .2], water=870, to=[1100, 1350], t0=.3, t1=.85, op=[[0, 1], [.8, 1], [.95, 0]]), P('rowboat', 420, 850, .8), M('you', 390, 820, .65, sit=True, view='back', shadow=0), P('lantern', 530, 800, .6)],
    C(960, 620, 1.3, 960, 580, 1.0), hold=1.4)
