# Cold open
pierA = lambda x1=760, y=840: A('pier', x0=-500, x1=x1, y=y, broken=True, rail=False)
say("Year twelve. You are standing on a broken pier, and three hundred feet of Kraken is looking at you.", 'pier',
    [K(1360, 640, 2.3, 1, scar=1, glow=.95, mood='curious', look=[-.9, .4], water=900, to=[1340, 560]), pierA(700), M('youold', 420, 810, .9, hand=[120, -250], mood='shock'), A('rain', o=.35)],
    C(960, 540, 1.0, 1000, 520, 1.12), chapter="Year 12: The Pier", o={'storm': .8}, sfx=[('rumble', 0.0, .4)], quake=[.05])
say("But first, in year two, he will black out forty-one houses with one squirt of water.", 'street',
    [K(940, 900, 1.3, .45, mood='sly', glow=.9, water=970), P('jet', 1000, 930, 1, dx=520, dy=-560, at=.15), P('transformer', 1540, 860, 1), P('sparks', 1540, 400, 1, at=.45)],
    C(1000, 560, 1.02, 1080, 520, 1.12), o={'off': .0}, sfx=[('splash', .15, .3), ('buzz', .45, .25)], noplate=True)
say("In year three, two warships will park outside your shed.", 'harbour',
    [P('navyboat', 620, 800, 1.0, light=.25, to=[760, 800]), P('navyboat', 1480, 730, .7, flip=True, light=.3, to=[1400, 730]), A('rain', o=.3)],
    C(960, 560, 1.05, 960, 580, 1.16), sfx=[('siren', 0.1, .15)], noplate=True)
say("By year nine, sailors will say something in the deep is punching holes in their ships.", 'underwater',
    [P('hull', 1180, 520, 1), A('arm', a=[-100, 1100], b=[850, 420], w=250, bow=60, k=[[0, .55], [.4, .8], [.5, 1], [.65, .9], [1, 1]], glow=.5), P('hole', 905, 425, 1.2, at=.5), P('rings', 870, 440, 1.4, kn=[.5], c='#cfeeff'), P('bubbles', 880, 440, 1, at=.5, w=300)],
    C(960, 560, 1.0, 900, 500, 1.12), quake=[.5], sfx=[('boom', .5, .35)], noplate=True)
say("And in year twelve, on that pier, a hundred and forty people will scream.", 'pier',
    [P('ferry', 1330, 760, .85, tilt=-9, panic=True, to=[1100, 800]), A('sea', y=800, storm=.9, h=500), pierA(620), M('youold', 420, 810, .9, mood='shock', handTo=[90, -360]), A('rain', o=.45)],
    C(960, 560, 1.05, 940, 600, 1.15), o={'storm': 1}, sfx=[('siren', 0.0, .12), ('rumble', .3, .4)], noplate=True, handheld=True)
say("Then he will rise. And the only question will be whether he still knows you.", 'pier',
    [K(1180, 780, 2.4, 1, scar=1, glow=[[0, .3], [1, 1]], mood='calm', look=[-.7, .5], to=[1180, 620], water=900), A('rain', o=.3), pierA(520, 900), M('youold', 300, 870, .75, view='back')],
    C(960, 520, .92, 1100, 480, 1.08), o={'storm': .7}, hold=.8, sfx=[('riser', .1, .3)], noplate=True)
say("But right now, he is three inches long, and he lives in a jam jar.", 'kitchen',
    [A('p', p='table', x=960, y=760, s=1), P('jarB', 960, 762, 1.5), K(960, 630, .55, 0, mood='curious', glow=.85, look=[0, -.1], bob=7, curl=1.2), P('jarF', 960, 762, 1.5, lid=True)],
    C(960, 580, 1.55, 960, 610, 2.1), flash=True, sfx=[('poof', 0.0, .3)], noplate=True, o={'lx': 780})
say("He is also losing a fight with a teaspoon.", 'kitchen',
    [A('p', p='table', x=960, y=760, s=1), K(900, 665, .8, 0, mood='scared', glow=.7, look=[.9, .2], reach=[{'i': 6, 'to': [250, 60]}], shake=5), P('spoon', 1200, 735, 1.1, to=[1140, 735], t0=.3, t1=.6, rot=[[0, 0], [.4, -14], [.55, 6], [.8, -9], [1, 0]])],
    C(990, 640, 1.85, 1000, 640, 2.0), sfx=[('tick', .4, .3), ('tick', .6, .3)], noplate=True)
