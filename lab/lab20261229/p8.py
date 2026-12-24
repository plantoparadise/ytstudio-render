# Year 12: Three Hundred Feet
sea = lambda y=850, **kw: A('sea', y=y, h=500, **kw)
pierL = lambda x1=760, y=850, **kw: A('pier', x0=-500, x1=x1, y=y, rail=False, broken=True, **kw)
old = lambda x, y, s=1.0, **kw: M('youold', x, y, s, **kw)
guns = lambda: [P('gun', 130, 850, 1.0, aim=-12), M('sailor', 0, 850, .9, hand=[110, -230])]
say("Year twelve. Commander Shaw climbs your stairs, out of breath.", 'smallroom',
    [old(520, 850, 1.1, cane=True, mood='angry'), M('shaw', 1500, 850, 1.1, flip=True, to=[1000, 850], lin=True, lean=12, mood='calm')],
    C(960, 620, 1.15, 860, 600, 1.3), chapter="Year 12: Three Hundred Feet", o={'month': 'YEAR 12', 'days': 3}, sfx=[('tick', .2, .25), ('tick', .5, .25), ('tick', .8, .25)])
say("They tried knocking with a hammer. They think he only comes for one hand.", 'smallroom',
    [M('shaw', 1000, 1120, 1.9, flip=True, mood='sad', hand=[110, -290]), old(330, 1150, 1.9, mood='angry')],
    C(960, 560, 1.15, 900, 540, 1.3), o={'month': 'YEAR 12', 'days': 3})
say("They want you to knock into a microphone under the pier.", 'pier',
    [pierL(900, 880), M('shaw', 420, 860, .95, hand=[220, -230]), P('speaker', 700, 856, 1.0), P('buoy', 1150, 900, 1.2), P('rings', 1150, 960, 1.2, kn=[.4, .65, .9], c='#bfeee4'), A('rain', o=.2)],
    C(900, 700, 1.15, 920, 720, 1.3), o={'storm': .3}, sfx=[('tick', .4, .25), ('tick', .65, .25)])
say("You say no. You say it so quietly that Shaw looks at the floor.", 'pier',
    [pierL(2420, 880), old(720, 860, 1.25, mood='angry', hand=[90, -260], fist=True), M('shaw', 1180, 860, 1.25, flip=True, mood='sad', head=18, lean=6), A('rain', o=.3)],
    C(950, 560, 1.4, 940, 560, 1.65), o={'storm': .5}, hold=.4)
say("That night, the worst storm of the year comes in.", 'harbour',
    [P('cargo', 500, 700, .28, roll=12), sea(820, storm=1), pierL(760, 830), A('lamp', x=640, y=806, h=260), A('rain', n=260, o=.55, slant=.5)],
    C(960, 620, 1.2, 960, 580, 1.02), o={'storm': 1}, song='piano', flash=True, quake=[.1, .7], sfx=[('boom', .1, .4), ('rumble', .4, .4)])
say("The evening ferry loses its engines, with a hundred and forty people on board.", 'sea',
    [P('ferry', 820, 690, 1.15, tilt=-7, panic=True, to=[1060, 700]), sea(760, storm=1), A('rain', n=240, o=.5, slant=.5), P('splash', 600, 790, 1.4, at=.5)],
    C(960, 600, 1.2, 1000, 620, 1.4), o={'storm': 1}, handheld=True, sfx=[('siren', .1, .12), ('splash', .5, .3)])
say("Everyone knows what could hold a ferry. Then they all look at you.", 'pier',
    [pierL(2420, 880), A('crowd', x=80, y=720, n=6, w=600, s=.85, scared=True), A('crowd', x=1300, y=720, n=6, w=600, s=.85, scared=True), old(970, 880, 1.2, view='front', mood='shock', cane=False), A('rain', o=.45)],
    C(960, 640, 1.05, 970, 540, 1.55), o={'storm': 1})
say("So do the guns.", 'pier',
    [pierL(2420, 920), P('gun', 420, 890, 2.0, aim=[[0, -40], [.6, -8]]), P('gun', 1560, 890, 2.0, flip=True, aim=[[0, -40], [.6, -8]]), old(980, 880, .9, view='front', mood='sad'), A('rain', o=.45)],
    C(960, 660, 1.1, 960, 660, 1.35), o={'storm': 1}, sfx=[('tick', .5, .45), ('tick', .65, .45)], hold=.4)
say("If you knock, he comes, and they have him. If you don't, the ferry goes down.", 'pier',
    [sea(850, storm=1), P('ferry', 1400, 700, .5, tilt=-8, panic=True), pierL(900, 900), old(560, 880, 1.3, mood='sad', hand=[120, -240], fist=True), A('rain', o=.45)],
    C(960, 640, 1.1, 700, 600, 1.55), o={'storm': 1}, hold=.4)
say("You get down on your bad knees.", 'pier',
    [sea(900, storm=.8), pierL(900, 880), old(720, 860, 1.25, kneel=True, lean=28, hand=[170, -70], mood='sad', y2=0), P('lantern', 500, 858, .8), A('rain', o=.45)],
    C(800, 700, 1.45, 840, 760, 1.85), o={'storm': .9}, song='tender')
say("And you knock. Three times.", 'pier',
    [P('fg', 900, 1180, 1.0, k='post'), A('hand', x=842, y=640, s=.62, who='youold', kn=[.28, .52, .76]), P('rings', 850, 640, 1.3, kn=[.28, .52, .76]), P('words', 1000, 420, 1, kn=[.28, .52, .76], gap=240), A('rain', o=.45)],
    C(850, 620, 1.45, 870, 620, 1.75), o={'storm': .9}, sfx=knocks(.28, .52, .76, v=.6), hold=.5)
say("The sea gives you nothing back.", 'pier',
    [sea(640, storm=1), old(400, 900, 1.0, kneel=True, lean=24, hand=[170, -60], mood='sad'), pierL(600, 920), A('rain', n=240, o=.55)],
    C(960, 600, 1.0, 1150, 580, 1.2), o={'storm': 1}, hold=1.3)
say("And then the ferry stops moving.", 'sea',
    [P('ferry', 960, 690, 1.2, to=[1010, 690], t0=0, t1=.3, lin=True, panic=True), sea(760, storm=.8), A('glow', x=960, y=840, r=560, ry=160, o=[[0, 0], [.4, 0], [.9, .9]]), A('rain', o=.4)],
    C(960, 620, 1.15, 960, 660, 1.4), o={'storm': .8}, hold=1.0, sfx=[('boom', .3, .35)], quake=[.3])
say("Around it, very slowly, closes an arm as thick as a bus.", 'sea',
    [P('ferry', 960, 690, 1.2), sea(760, storm=.8), A('arm', a=[200, 1200], b=[1260, 640], w=170, bow=380, k=[[0, .3], [.75, 1]], glow=1), A('rain', o=.4)],
    C(960, 640, 1.15, 1040, 640, 1.3), o={'storm': .8}, sfx=[('splash', .1, .35), ('riser', .2, .3)])
say("Behind it rises something taller than the lighthouse.", 'sea',
    [A('fog', y=600, o=.3), P('lighthouse', 300, 730, 1.1), K(1100, 1500, 3.0, 1, scar=1, glow=[[0, .4], [1, 1]], mood='calm', look=[-.5, .7], to=[1100, 640], t0=0, t1=.85, water=780), P('ferry', 620, 790, .42), P('splash', 700, 790, 1.4, at=.15), P('splash', 1500, 790, 1.6, at=.2), A('rain', o=.4)],
    C(960, 600, 1.1, 960, 470, .92), o={'storm': .7}, quake=[.15, .45], sfx=[('rumble', .0, .55), ('splash', .15, .5)], hold=.8)
say("He is three hundred feet long now, and badly scarred.", 'sea',
    [K(960, 820, 3.6, 1, scar=1, glow=.9, mood='calm', look=[0, .5], dil=.4), A('rain', o=.4)],
    C(1000, 450, 1.2, 1140, 640, 1.7), o={'storm': .6})
say("He braces two arms against the rocks, wraps four around the ferry, and holds.", 'sea',
    [P('fg', 1780, 800, 2.0, k='rocks'), K(960, 620, 1.65, 1, scar=1, glow=1.1, mood='angry', look=[0, .6], water=800, shake=3, reach=[{'i': 0, 'to': [-420, 90]}, {'i': 7, 'to': [420, 80]}]), P('ferry', 960, 780, .8, tilt=2), sea(830, storm=.7), A('arm', a=[500, 1150], b=[1100, 720], w=80, bow=230, glow=1), A('arm', a=[1420, 1150], b=[800, 730], w=80, bow=230, glow=1, flip=True), A('rain', o=.45)],
    C(960, 540, 1.0, 960, 580, 1.1), o={'storm': .8}, quake=[.4], sfx=[('boom', .4, .3)])
say("A hundred and forty people walk off along his arm, many of them in socks.", 'pier',
    [K(1600, 700, 1.7, 1, scar=1, glow=1.1, mood='calm', look=[-1, .4], water=900), sea(900, storm=.5), pierL(620, 880), A('arm', a=[1600, 900], b=[520, 860], w=120, bow=15, glow=1),
     M('anyone', 1280, 838, .48, flip=True, to=[520, 850], lin=True, shadow=0), M('anyone2', 1100, 840, .46, flip=True, to=[340, 850], lin=True, shadow=0), M('boy', 920, 840, .7, flip=True, to=[180, 850], lin=True, shadow=0), A('crowd', x=0, y=780, n=4, w=200, s=.55), A('rain', o=.3)],
    C(900, 700, 1.25, 820, 720, 1.35), o={'storm': .5}, sfx=[('pop', .2, .15), ('pop', .5, .15), ('pop', .8, .15)])
say("The last one steps off. Then the guns swing round.", 'harbour',
    [P('navyboat', 450, 820, 1.2, light=[[0, .4], [.7, -.12]]), K(1380, 730, 1.7, 1, scar=1, glow=.9, mood='calm', look=[-1, 0], water=880), P('gun', 250, 960, 1.6, aim=[[0, -50], [.7, -8]]), A('rain', o=.3)],
    C(960, 640, 1.1, 860, 660, 1.3), o={'storm': .4}, song='piano', sfx=[('siren', .1, .1), ('tick', .7, .5)])
say("We have a clear shot.", 'bridge',
    [M('shaw', 960, 1080, 1.55, view='front', mood='sad', hand=[120, -420])],
    C(960, 560, 1.25, 960, 500, 1.6), by='shaw', o={'storm': .4}, hold=.6)
say("You walk to the broken end of the pier and put yourself between them.", 'pier',
    [sea(900, storm=.3), P('gun', 90, 870, 1.0, aim=-12), pierL(900, 880), old(260, 860, 1.1, to=[790, 860], lin=True, lean=8), K(1560, 700, 1.7, 1, scar=1, glow=.7, mood='calm', look=[-1, .2], water=900), A('rain', o=.25)],
    C(940, 660, 1.15, 1040, 640, 1.3), o={'storm': .3})
say("He lowers that enormous eye until it is level with yours.", 'pier',
    [sea(900, storm=.2), K(1550, 250, 2.5, 1, scar=1, glow=.55, mood='calm', look=[-1, .1], dil=[[0, .15], [1, .5]], to=[1430, 600], t0=0, t1=.8, water=900), pierL(760, 850), old(600, 830, 1.0, mood='soft'), A('rain', o=.2)],
    C(1000, 540, 1.0, 960, 600, 1.3), o={'storm': .2}, hold=.6)
say("Does he know you? You are old, and grey, and you never answered.", 'pier',
    [K(960, 700, 4.0, 1, scar=1, glow=[[0, .4], [1, .3]], mood='calm', look=[-.6, .2], dil=.25, curl=.5), M('youold', 380, 1140, 1.1, view='back', shadow=0)],
    C(960, 640, 1.0, 1050, 660, 1.3), o={'storm': .2}, hold=1.0, noplate=True)
say("Then one arm comes up out of the water, high above your head.", 'pier',
    [sea(880, storm=.2), K(1600, 760, 1.7, 1, scar=1, glow=.5, mood='calm', look=[-1, -.2], water=880), pierL(760, 880), old(600, 860, 1.0, mood='shock', head=-20), A('arm', a=[1300, 1000], b=[700, 180], w=190, bow=200, k=[[0, .15], [.85, 1]], glow=.5, flip=True)],
    C(940, 600, 1.15, 860, 520, 1.05), o={'storm': .2}, sfx=[('riser', .0, .35)], quake=[.5])
say("Somebody screams. Shaw raises a hand to give the order.", 'harbour',
    [M('shaw', 700, 1150, 1.8, mood='shock', hand=[110, -460], open=True), A('crowd', x=1100, y=800, n=7, w=700, s=.8, scared=True), A('dark', o=.15)],
    C(900, 580, 1.2, 800, 500, 1.55), hold=.3, sfx=[('siren', .0, .08)])
say("The arm comes down, slowly, and opens in front of you.", 'pier',
    [sea(900, storm=.1), pierL(1000, 880), old(640, 860, 1.25, mood='shock', hand=[130, -260], open=True), A('arm', a=[2100, 900], b=[950, 560], w=200, bow=200, bx=0, k=[[0, .7], [.8, 1]], glow=.6, flip=True)],
    C(880, 640, 1.35, 860, 620, 1.6), o={'storm': .1}, hold=.6)
say("Lying in it is the lid of a jam jar, rusted brown.", 'black',
    [A('arm', a=[2500, 1500], b=[900, 700], w=620, bow=60, glow=.5, flip=True), P('lid', 930, 640, 2.1, rust=True, pop=True), A('glow', x=930, y=640, r=420, o=[[0, 0], [1, .8]])],
    C(960, 600, 1.05, 940, 630, 1.45), hold=1.5, song='tender', sfx=[('ding', .4, .18)])
say("He has held on to it for twelve years.", 'pier',
    [K(1500, 640, 2.2, 1, scar=1, glow=.5, mood='sad', look=[-1, .2], water=900), pierL(900, 880), old(640, 860, 1.25, mood='sad', hand=[110, -300], prop='lid', ps=.55, rust=True)],
    C(820, 620, 1.4, 960, 500, 1.1), o={'storm': .1}, hold=.8)
say("Then he taps the pier. Once.", 'pier',
    [pierL(900, 880), A('arm', a=[1900, 1100], b=[800, 850], w=130, bow=260, kn=[.55], glow=.6, flip=True), P('rings', 800, 850, 1.3, kn=[.55], flat=.45), old(440, 860, 1.1, mood='shock')],
    C(780, 650, 1.3, 780, 640, 1.38), o={'storm': .1}, sfx=knocks(.55, v=.5), hold=.6)
say("Twice.", 'pier',
    [pierL(900, 880), A('arm', a=[1900, 1100], b=[800, 850], w=130, bow=260, kn=[.45], glow=.8, flip=True), P('rings', 800, 850, 1.3, kn=[.45], flat=.45), old(440, 860, 1.1, mood='soft')],
    C(640, 620, 1.55, 630, 600, 1.68), o={'storm': .1}, sfx=knocks(.45, v=.5), hold=.9)
say("Three times.", 'pier',
    [K(1450, 740, 1.75, 1, scar=1, glow=[[0, .5], [.45, .5], [.75, 1.2]], mood='calm', mood2='joy', when=.55, look=[-1, .2], water=900, ), pierL(900, 880), A('arm', a=[1200, 1150], b=[800, 850], w=115, bow=110, kn=[.4], glow=1, flip=True), old(440, 860, 1.1, mood='soft'), P('rings', 810, 850, 1.3, kn=[.4], flat=.45)],
    C(960, 560, 1.02, 960, 600, 1.18), o={'storm': .1}, sfx=knocks(.4, v=.6), hold=.8)
say("You are knocking back before he has even finished.", 'pier',
    [P('fg', 900, 1180, 1.0, k='post'), A('hand', x=842, y=640, s=.62, who='youold', kn=[.2, .42, .64]), P('rings', 850, 640, 1.3, kn=[.2, .42, .64]), A('glow', x=1500, y=500, r=800, o=[[0, .3], [1, 1]])],
    C(880, 640, 1.5, 860, 640, 1.8), o={'storm': 0}, sfx=knocks(.2, .42, .64, v=.55))
say("And every light in him comes on at once.", 'harbour',
    [A('glow', x=1100, y=560, r=1100, o=[[0, .2], [.3, 1]]), K(1150, 720, 2.0, 1, scar=1, glow=[[0, .7], [.3, 1.3]], mood='joy', look=[-1, .3], water=880, spread=1.2), pierL(520, 900), old(330, 880, .9, view='back', hand=[90, -420]), A('crowd', x=-60, y=850, n=4, w=200, s=.5)],
    C(960, 600, 1.2, 960, 540, 1.0), o={'storm': 0}, song='tender', hold=1.0, sfx=[('ding', .2, .35), ('riser', .0, .2)])
say("Stand down.", 'harbour',
    [M('shaw', 960, 1180, 1.9, view='front', mood='soft', hand=[120, -300]), A('glow', x=1700, y=300, r=800, o=.6)],
    C(960, 520, 1.2, 960, 500, 1.4), by='shaw', hold=.6)
say("He could not stay, of course. He is a bit much for one harbour.", 'harbour',
    [K(1100, 720, 1.8, 1, scar=1, glow=.9, mood='happy', look=[-1, 0], water=850, to=[1650, 660], lin=True, s2=0), P('navyboat', 420, 790, .6), pierL(520, 900), old(360, 880, .85, view='back', hand=[90, -430], cane=False)],
    C(960, 600, 1.05, 1080, 580, 1.2), sfx=[('splash', .3, .2)])
say("But most evenings, something knocks three times under the pier.", 'pier',
    [sea(900), pierL(900, 880), P('crate', 668, 884, .82), old(700, 860, 1.2, sit=True, mood='soft', hand=[140, -200], cane=False), A('glow', x=820, y=990, r=330, ry=110, o=[[0, .3], [.3, 1], [1, .7]]), P('rings', 800, 870, 1.3, kn=[.35, .55, .75], flat=.4), P('lantern', 420, 858, .8)],
    C(780, 700, 1.3, 800, 760, 1.6), sfx=knocks(.35, .55, .75, v=.35), hold=.6)
say("And nobody expected this. Now, before a ship leaves port, the captain knocks.", 'harbour',
    [P('hull', 1500, 700, .8), M('captain', 820, 930, 1.3, kn=[.6, .72, .84], hand=[150, -330]), A('pier', x0=-500, x1=1060, y=950, h=200, rail=False), P('rings', 1040, 500, 1.1, kn=[.6, .72, .84])],
    C(960, 620, 1.1, 940, 580, 1.35), sfx=knocks(.6, .72, .84, v=.45))
say("Three times. It is in no rule book. There has not been a dent since.", 'harbour',
    [P('cargo', 420, 800, .55, roll=1), P('ferry', 1100, 760, .5), P('navyboat', 1680, 790, .65, flip=True), P('rings', 420, 790, 1.2, kn=[.1, .2, .3]), P('rings', 1100, 750, 1.2, kn=[.4, .5, .6]), P('rings', 1650, 780, 1.2, kn=[.7, .8, .9]), P('words', 960, 420, 1, kn=[.4, .5, .6], gap=200)],
    C(960, 640, 1.05, 1000, 620, 1.2), sfx=knocks(.1, .2, .3, .4, .5, .6, .7, .8, .9, v=.2))
say("They say it is for luck. You know it is so nobody out there has to wonder.", 'pier',
    [sea(880), K(1500, 800, 1.5, 1, scar=1, glow=1, mood='happy', look=[-1, -.1], water=880), pierL(900, 880), old(720, 860, 1.15, mood='soft', kn=[.55, .68, .81], hand=[150, -250]), A('pier', x0=880, x1=900, y=880, rail=False), P('rings', 880, 580, .01, kn=[.55])],
    C(960, 640, 1.2, 1000, 620, 1.35), hold=.8, sfx=knocks(.55, .68, .81, v=.3))
say("If you are still here, subscribe. Once will do.", 'harbour',
    [K(1400, 620, 1.5, 1, scar=1, glow=1, mood='joy', look=[-1, 0], water=700, reach=[{'i': 0, 'to': [-500, 50], 'kn': [.6, .72, .84], 'bow': -200}]), P('lamp', 0, 0, .0) if False else pierL(560, 700), old(360, 680, .75, view='back', hand=[90, -430])],
    C(960, 540, 1.0, 960, 540, 1.08), hold=1.5)
