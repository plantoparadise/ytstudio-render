# Month 2: One Foot
tubB = lambda x=1100, **kw: P('tubB', x, 950, 1, **kw)
tubF = lambda x=1100, **kw: P('tubF', x, 950, 1, **kw)
def tub(k, x=1100, **kw): return [tubB(x), k, tubF(x, **kw)]
TK = lambda x=1100, y=640, s=.95, **kw: K(x, y, s, .12, **kw)

say("Month two. Button is one foot long, and the bathtub is his.", 'bathroom',
    [*tub(TK(mood='happy', glow=.9, to=[1100, 610], t0=.1, t1=.5, y=760)), P('splash', 1100, 700, 1, at=.12), P('ruler', 500, 950, 1, unit=110, n=4)],
    C(960, 600, 1.05, 1000, 620, 1.18), chapter="Month 2: One Foot", sfx=[('splash', .12, .35)])
say("You learn that an octopus has three hearts.", 'black',
    [K(960, 640, 2.0, .15, mood='happy', glow=.5), P('hearts', 960, 560, 1.9, at=.3, pop=True)],
    C(960, 520, 1.0, 960, 520, 1.12), sfx=[('pop', .3, .3), ('tick', .6, .3), ('tick', .8, .3)])
say("His suckers can taste. So he tastes the soap, the towel, and then your entire hand.", 'bathroom',
    [*tub(TK(x=1150, mood='curious', glow=.8, look=[-.8, .3], reach=[{'i': 0, 'to': [-390, 30], 'k': [[0, 0], [.55, 0], [.85, 1]]}])), M('you', 540, 950, 1.1, kneel=True, hand=[200, -250], mood='calm', mood2='shock', when=.75)],
    C(860, 680, 1.7, 820, 690, 1.95), sfx=[('pop', .75, .3)])
say("Most of his brain cells are not in his head. They are in his arms.", 'black',
    [K(960, 520, 1.65, .15, mood='curious', glow=[[0, .3], [1, 1]], curl=[[0, .4], [.5, 1.5], [1, .6]], wave=2.4, spread=1.35, speed=1.5, neurons=True)],
    C(960, 620, 1.0, 960, 660, 1.2), sfx=[('riser', .2, .2)])
say("Which means one arm can steal your toast while he looks you straight in the eye.", 'bathroom',
    [*tub(TK(x=1220, mood='sly', glow=.8, look=[-.9, -.1])), A('arm', a=[1050, 760], b=[680, 650], w=70, bow=80, k=[[0, .4], [.5, 1], [1, .75]]), P('plate', 640, 670, .8, to=[900, 660], t0=.6, t1=1), M('you', 420, 950, 1.1, hand=[200, -270], mood='calm')],
    C(860, 640, 1.45, 940, 640, 1.5), sfx=[('whoosh', .6, .2)])
say("When he is happy, he glows like a coal in a fire.", 'bathroom',
    [*tub(TK(mood='joy', glow=[[0, .2], [.7, 1.2]], s=1.15, y=640)), A('dark', o=.35), A('glow', x=1100, y=620, r=700, o=[[0, .1], [.8, .55]])],
    C(1080, 620, 1.35, 1090, 620, 1.55), o={'dark': True}, sfx=[('ding', .3, .2)])
say("When he is sad, the light goes out.", 'bathroom',
    [*tub(TK(mood='sad', glow=[[0, 1], [.6, .05]], s=1.15, y=680)), A('dark', o=[[0, .35], [.7, .6]]), M('you', 330, 950, 1.0, view='back', walking=False)],
    C(1090, 640, 1.5, 1060, 620, 1.3), o={'dark': True}, hold=.3)
say("One evening, you sit by the tub and knock three times on the side.", 'bathroom',
    [*tub(TK(x=1150, mood='curious', glow=.6, look=[-.9, .6])), M('you', 530, 950, 1.1, kneel=True, kn=[.45, .62, .79], hand=[160, -190]), P('rings', 710, 740, .8, kn=[.45, .62, .79]), P('words', 560, 420, 1, kn=[.45, .62, .79], gap=230)],
    C(900, 650, 1.35, 830, 660, 1.5), sfx=knocks(.45, .62, .79))
say("It means dinner. Then you drop in a sardine.", 'bathroom',
    [*tub(TK(mood='happy', glow=.9, look=[0, -.8])), P('fish', 1100, 150, 1.3, to=[1100, 520], t0=.35, t1=.8, rot=80), P('splash', 1100, 700, .8, at=.82)],
    C(1100, 500, 1.4, 1100, 560, 1.5), sfx=[('whoosh', .35, .15), ('splash', .82, .25)])
say("Three knocks, one sardine. Every single night for three weeks.", 'bathroom',
    [A('p', p='tally', x=470, y=330, s=1.15), P('tubF', 1100, 1150, 1.5), A('hand', x=560, y=885, s=.55, kn=[.12, .24, .36, .62, .74, .86])],
    C(900, 640, 1.2, 860, 660, 1.3), sfx=knocks(.12, .24, .36, .62, .74, .86, v=.3))
say("Then one night you are lying in bed, in the dark, with no sardines anywhere near you.", 'smallroom',
    [M('you', 470, 800, .9, sit=True, rot=-78, eyesShut=True, shadow=0), P('blanket', 500, 750, 1.4), A('dark', o=.4)],
    C(760, 640, 1.2, 560, 660, 1.5), o={'month': '', 'days': 0}, noplate=True)
say("And from the bathroom, very soft, you hear it.", 'smallroom',
    [M('you', 400, 850, 1.0, sit=True, mood='shock', hand=[120, -190]), P('rings', 1450, 620, 1.6, kn=[.3, .55, .8]), P('words', 1200, 440, 1, kn=[.3, .55, .8], size=54, gap=200, word='knock'), A('dark', o=.35), A('glow', x=1650, y=700, r=500, o=.6)],
    C(960, 600, 1.05, 1000, 620, 1.2), o={'month': '', 'days': 0}, hold=.6, sfx=knocks(.3, .55, .8, v=.25))
say("You walk in. He is hanging over the edge of the tub, waiting.", 'bathroom',
    [tubB(), tubF(), K(900, 660, .9, .12, mood='curious', glow=[[0, .35], [1, .5]], look=[-.9, -.3], reach=[{'i': 1, 'to': [-190, 190]}, {'i': 6, 'to': [120, 130]}]), M('you', 100, 950, 1.1, to=[380, 950], t0=0, t1=.6), A('dark', o=.3)],
    C(880, 640, 1.2, 820, 660, 1.45), o={'dark': True})
say("So you knock three times back.", 'bathroom',
    [P('tubF', 1150, 1150, 1.5), A('hand', x=575, y=880, s=.6, kn=[.3, .55, .8]), P('rings', 590, 880, 1, kn=[.3, .55, .8])],
    C(560, 860, 1.7, 570, 860, 1.9), sfx=knocks(.3, .55, .8))
say("His whole body lights up at once.", 'bathroom',
    [A('glow', x=1100, y=580, r=800, o=[[0, .1], [.25, .8]]), *tub(TK(mood='joy', glow=[[0, .4], [.2, 1.1]], s=1.25, y=600, dil=1)), P('splash', 1100, 700, 1.2, at=.15)],
    C(1100, 600, 1.5, 1100, 590, 1.75), sfx=[('ding', .1, .3), ('splash', .15, .25)])
say("It does not mean food. It means, I'm here.", 'bathroom',
    [tubB(1150), K(1100, 640, .95, .12, mood='happy', glow=1.1, look=[-1, -.1], reach=[{'i': 0, 'to': [-300, 40], 'bow': 60}]), tubF(1150), M('you', 520, 950, 1.1, kneel=True, hand=[260, -240], mood='soft')],
    C(880, 630, 1.55, 870, 640, 1.9), hold=.8, sfx=[('ding', .5, .12)])
say("That is how you say goodnight now.", 'bathroom',
    [*tub(TK(mood='asleep', mood2='happy', when=.5, glow=.55, y=680)), M('you', 370, 950, 1.0, flip=True, view='side', kn=[.4, .55, .7], hand=[-20, -340]), A('dark', o=.45), A('glow', x=1100, y=660, r=330, o=.5)],
    C(860, 600, 1.15, 900, 600, 1.05), o={'dark': True}, sfx=knocks(.4, .55, .7, v=.3))
say("The only problem is your neighbour, Mrs. Dunn, who notices things.", 'hall',
    [M('dunn', 1250, 860, 1.0, flip=True, mood='angry'), M('you', 760, 940, 1.1, hand=[200, -300], mood='shock'), A('rain', o=.0)],
    C(1100, 560, 1.15, 1160, 540, 1.35), sfx=knocks(.0, v=.3))
say("She says your bathroom window was glowing orange at half past two.", 'hall',
    [M('dunn', 1230, 860, 1.15, flip=True, mood='angry', hand=[150, -370])],
    C(1220, 470, 1.9, 1230, 460, 2.1))
say("You tell her it is a heater. Behind you, something slaps wetly down the stairs.", 'hall',
    [M('dunn', 1280, 860, 1.0, flip=True, mood='calm', mood2='shock', when=.75), M('you', 860, 940, 1.1, view='back'), A('arm', a=[-300, 800], b=[560, 930], w=110, bow=200, k=[[0, .1], [.4, .2], [1, 1]])],
    C(960, 640, 1.15, 840, 700, 1.3), sfx=[('splash', .55, .2)])
