# Day 1: Three Inches
tbl = lambda: A('p', p='table', x=960, y=760, s=1)
def jar(x, y, s, k=None, lid=True, **kw):
    return [P('jarB', x, y, s, **kw), *([k] if k else []), P('jarF', x, y, s, lid=lid, **kw)]

say("Twelve years earlier, you are fifty. You fix boat engines, and you live alone.", 'beach',
    [M('you', 300, 940, .95, to=[820, 930], lin=True), P('rowboat', 1420, 830, .8, rot=8), P('fg', 160, 1080, 1.1, k='rocks')],
    C(900, 620, 1.1, 1000, 640, 1.18), chapter="Day 1: Three Inches", sfx=[('splash', .1, .12)])
say("After a storm, you walk the rocks, looking for things to sell.", 'beach',
    [P('crate', 1320, 880, .9, rot=-14), M('you', 420, 950, 1.0, to=[900, 940], lin=True, lean=14), P('rowboat', 1650, 870, .7, rot=-22), A('rain', o=.18)],
    C(1100, 700, 1.3, 1000, 720, 1.4))
say("You find a rope, half a chair, and one jam jar.", 'beach',
    [P('fg', 560, 930, 1.0, k='rope'), P('crate', 830, 900, .55, rot=42, pop=True, at=.15), P('jarB', 1240, 930, .75, rot=64, at=.6, pop=True, level=60), P('jarF', 1240, 930, .75, rot=64, at=.6, pop=True, level=60)],
    C(960, 800, 1.5, 1100, 820, 1.75), sfx=[('pop', .15, .2), ('pop', .6, .3)])
say("Something inside the jar is looking at you.", 'beach',
    [*jar(960, 930, 1.3, K(960, 830, .55, 0, mood='curious', glow=[[0, .15], [.5, .9]], look=[0, -.1], curl=1.3), lid=False)],
    C(960, 800, 1.7, 960, 800, 2.4), hold=.5, sfx=[('ding', .45, .2)])
say("He squeezed in to hide, and now he is too scared to leave.", 'beach',
    [*jar(960, 930, 1.3, K(960, 835, .55, 0, mood='scared', glow=.5, shake=4, curl=1.5, look=[-.8, -.3], look2=[.8, -.3]), lid=False), A('rain', o=.2)],
    C(980, 790, 2.3, 940, 800, 2.05))
say("You could tip him back into the sea.", 'beach',
    [M('you', 700, 900, 1.0, view='side', hand=[150, -250], mood='calm', lean=8), *jar(912, 690, .5, K(912, 652, .2, 0, mood='scared', glow=.6), lid=False, rot=[[0, 0], [.8, 18]]), P('splash', 1150, 870, .8, at=.55)],
    C(960, 640, 1.3, 1020, 680, 1.45), sfx=[('splash', .55, .25)])
say("So you screw on the lid, punch holes in it, and take him home.", 'beach',
    [M('you', 1000, 940, 1.05, flip=True, to=[380, 940], lin=True, hand=[120, -270], prop='jarFull', ps=.8, py=110)],
    C(900, 650, 1.2, 620, 650, 1.3), sfx=[('tick', .1, .3)])
say("At home, you explain the rules. One night only, and he stays in the jar.", 'kitchen',
    [M('you', 760, 990, 1.35, sit=True, hand=[140, -300], mood='angry', mood2='calm', when=.7), tbl(), *jar(1140, 764, .9, K(1140, 696, .36, 0, mood='sly', glow=.8, look=[-.8, -.4]))],
    C(980, 600, 1.6, 1010, 610, 1.7), sfx=[('pop', .05, .15), ('pop', .5, .15)])
say("At three in the morning, something in the kitchen starts to squeak.", 'kitchen',
    [tbl(), *jar(960, 764, 1.1, K(960, 690, .42, 0, mood='sly', glow=.6, reach=[{'i': 2, 'to': [-30, -130]}, {'i': 5, 'to': [30, -130]}]), lid=False), P('lid', 960, 454, 1.1, rot=[[0, -4], [.2, 5], [.4, -5], [.6, 6], [.8, -7], [1, 8]]), A('dark', o=.45), A('glow', x=960, y=690, r=330, o=.5)],
    C(960, 600, 1.5, 960, 540, 1.85), o={'dark': True}, sfx=[('tick', .2, .25), ('tick', .45, .25), ('tick', .7, .25)])
say("Real octopuses can unscrew lids. Nobody warned you he could do it from inside.", 'kitchen',
    [tbl(), *jar(960, 764, 1.1, K(960, 660, .45, 0, mood='joy', glow=1, to=[960, 410], t0=.25, t1=.7), lid=False), P('lid', 960, 454, 1.1, to=[1300, 700], arc=260, rot=[[0, 0], [1, 540]], t0=.15, t1=.8)],
    C(980, 560, 1.4, 1020, 560, 1.55), sfx=[('pop', .15, .4)])
say("You find him in the sugar bowl, wearing most of the sugar.", 'kitchen',
    [tbl(), K(960, 566, .72, 0, mood='happy', glow=.9, bob=5), P('bowl', 960, 766, 1.55), P('sugar', 960, 500, .7), P('sugar', 960, 740, 1.6)],
    C(960, 620, 1.9, 960, 640, 2.25), sfx=[('pop', .1, .3)])
say("He is hugging the jar lid. You try to take it back.", 'kitchen',
    [tbl(), K(1000, 650, .85, 0, mood='happy', mood2='angry', when=.55, glow=[[0, .6], [.55, .6], [.65, 1]], reach=[{'i': 2, 'to': [20, 110]}, {'i': 5, 'to': [-20, 110]}]), P('lid', 1000, 745, .75), M('you', 450, 990, 1.2, hand=[180, -250], handTo=[330, -240], ht=[.2, .55], mood='calm')],
    C(900, 650, 1.6, 930, 660, 1.75), sfx=[('buzz', .58, .15)])
say("He turns a furious orange. Fine. It is his lid now.", 'kitchen',
    [tbl(), K(1120, 660, .85, 0, mood='angry', mood2='happy', when=.6, glow=1, tint='#8a3a26', shake=3, reach=[{'i': 2, 'to': [10, 100]}, {'i': 5, 'to': [-10, 100]}]), P('lid', 1120, 752, .75), M('you', 520, 990, 1.2, hand=[120, -400], handB=[40, -400], view='front', mood='shock', mood2='soft', when=.6)],
    C(860, 620, 1.35, 900, 620, 1.45))
say("You call him Button, because you are not good at names.", 'kitchen',
    [tbl(), K(960, 650, .95, 0, mood='happy', glow=[[0, .6], [.5, 1]], look=[0, -.3], reach=[{'i': 2, 'to': [10, 100]}, {'i': 5, 'to': [-10, 100]}]), P('lid', 960, 750, .85), P('sugar', 940, 600, .8)],
    C(960, 620, 2.0, 960, 610, 2.35), sfx=[('ding', .2, .2)])
say("Then he wraps one arm around your finger, and does not let go.", 'kitchen',
    [tbl(), M('you', 500, 990, 1.2, hand=[310, -285], mood='soft'), K(1120, 640, .85, 0, mood='happy', glow=1, look=[-.6, .3], reach=[{'i': 0, 'to': [-285, 14], 'k': [[0, 0], [.45, 1]], 'bow': 80}])],
    C(900, 650, 1.6, 860, 670, 2.0), hold=.4, song=None)
say("The sun comes up, and you are still there. So much for the rules.", 'kitchen',
    [A('glow', x=510, y=320, r=900, c='#ffb06a', o=[[0, 0], [1, .8]]), M('you', 620, 950, 1.05, sit=True, hand=[230, -215], mood='soft', eyesShut=True, lean=12, head=14), tbl(), K(940, 700, .5, 0, mood='asleep', glow=.55, reach=[{'i': 0, 'to': [-250, 60]}]), P('lid', 1110, 756, .6)],
    C(880, 620, 1.45, 940, 580, 1.15), o={'dry': True, 'lamp': False})
