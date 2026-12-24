# Year 2: Eighteen Feet
wat = lambda y=830, x=1060, w=1600: P('water', x, y, 1, w=w, h=500, deep=.97)
board = lambda x1=520: A('pier', x0=-500, x1=x1, y=930, h=300, rail=False)
say("Year two. Three days later he is back, dragging somebody's anchor.", 'boathouse',
    [A('glow', x=960, y=420, r=800, c='#ffb06a', o=.7), K(1150, 1150, 1.75, .5, mood='happy', glow=1, to=[1100, 760], t0=0, t1=.45, look=[-.8, 0], reach=[{'i': 1, 'to': [-260, 60]}]), P('anchor', 660, 1150, .9, to=[650, 880], t0=0, t1=.5, rot=-16), wat(830), P('splash', 1100, 830, 1.3, at=.15), board(), M('you', 320, 910, .95, mood='happy', hand=[60, -420])],
    C(900, 620, 1.05, 940, 660, 1.2), chapter="Year 2: Eighteen Feet", song='ukulele', sfx=[('splash', .15, .5), ('ding', .45, .2)])
say("He is eighteen feet long. You know because he is longer than your truck.", 'harbour',
    [P('pickup', 560, 930, 1.0), K(1250, 720, 1.7, .5, mood='happy', glow=.9, look=[-.9, .2], reach=[{'i': 0, 'to': [-500, 110], 'k': [[0, .2], [.7, 1]]}], water=900), A('pier', x0=-500, x1=900, y=960, h=200, rail=False), M('you', 150, 940, .7, view='back')],
    C(960, 660, 1.1, 1000, 660, 1.22))
say("You read about Inky, an octopus in a New Zealand aquarium.", 'black',
    [A('glow', x=1100, y=600, r=600, c='#6fd0d8', o=.5), P('tank', 1000, 820, 1.5), K(1000, 660, .9, .1, mood='sly', glow=.5, tint='#8a5a4a', look=[.9, -.3], to=[1140, 450], t0=.45, t1=.95, reach=[{'i': 6, 'to': [300, -80], 'k': [[0, 0], [.5, 1]]}])],
    C(1000, 600, 1.0, 1080, 560, 1.15), noplate=False)
say("In twenty sixteen, Inky climbed out, crossed the floor and slid down a drainpipe.", 'black',
    [P('pipe', 1200, 640, 1.2), K(330, 370, .55, .1, mood='happy', glow=.8, tint='#8a5a4a', to=[1130, 400], t0=0, t1=.9, lin=True, wave=2.5, speed=2, op=[[0, 1], [.86, 1], [.95, 0]]), P('drops', 420, 470, 1, w=420, h=300), P('bubbles', 1270, 1000, 1, at=.85, w=140)],
    C(900, 560, 1.0, 1080, 640, 1.2), sfx=[('whoosh', .55, .3)])
say("It led to the ocean. He was never found.", 'underwater',
    [K(700, 700, .7, .1, mood='joy', glow=.8, tint='#8a5a4a', to=[1700, 300], lin=True, lean=16, curl=.5, s2=0), P('bubbles', 760, 760, 1, w=140)],
    C(960, 560, 1.0, 1100, 500, 1.15), o={'fish': True})
say("So now you understand. Button could leave whenever he likes.", 'boathouse',
    [K(960, 720, 1.5, .5, mood='calm', glow=.7, look=[0, -.9], look2=[-1, .1], when=.6), wat(820), board(440), M('you', 260, 910, .95, view='back')],
    C(960, 560, 1.3, 940, 600, 1.1))
say("He comes back because he wants to.", 'boathouse',
    [K(1000, 780, 1.65, .5, mood='happy', glow=1, look=[-1, -.2], reach=[{'i': 0, 'to': [-280, -90], 'k': [[0, 0], [.7, 1]], 'bow': 100}]), wat(880), board(), M('you', 420, 910, 1.0, hand=[130, -300], open=True, mood='soft')],
    C(720, 640, 1.55, 700, 620, 1.8), hold=.5)
say("You sell your boat. Then your tools. Then your truck.", 'street',
    [P('rowboat', 440, 900, .8, to=[-500, 900], t0=.15, t1=.45), P('crate', 960, 930, 1.0, to=[960, 1500], t0=.45, t1=.65), P('pickup', 1420, 930, .95, sign=True, to=[2500, 930], t0=.72, t1=1), M('you', 700, 950, 1.0, view='front', mood='sad', hand=[120, -330]), P('cash', 820, 640, .9, n=9, pop=True, at=.3)],
    C(960, 680, 1.1, 960, 690, 1.2), sfx=[('pop', .15, .2), ('pop', .45, .2), ('pop', .72, .2)])
say("You sleep on a coil of rope beside the water, so he does not get lonely.", 'boathouse',
    [K(1120, 800, 1.55, .5, mood='sleepy', mood2='asleep', when=.55, glow=.6, look=[-1, .4]), wat(850), board(900), M('you', 560, 870, .9, rot=-82, eyesShut=True, shadow=0), P('blanket', 610, 874, 1.15), A('arm', a=[1100, 960], b=[640, 790], w=80, bow=170, k=[[0, .15], [.8, 1]], glow=.7), A('dark', o=.3)],
    C(740, 720, 1.4, 720, 740, 1.55), o={'dark': True}, hold=.4)
say("And you have not been this happy in twenty years.", 'boathouse',
    [A('glow', x=900, y=600, r=900, o=.45), wat(880), K(1150, 700, 1.7, .5, mood='joy', glow=1.15, look=[-.8, .3], spread=1.2), board(), M('you', 420, 910, 1.05, hand=[120, -440], handB=[-10, -430], mood='happy', jump=True, bob=16), P('splash', 1500, 880, 1.0, at=.2), P('splash', 850, 880, 1.1, at=.55)],
    C(880, 620, 1.2, 920, 600, 1.4), sfx=[('splash', .2, .25), ('splash', .55, .2)])
say("The trouble is, at eighteen feet, a happy Kraken glows like a house fire.", 'harbour',
    [P('shed', 960, 720, 1.0, op=[[0, .25], [.6, 1]]), A('glow', x=960, y=640, r=800, o=[[0, .1], [1, .9]]), A('pier', x0=640, x1=1300, y=740, h=240, rail=False)],
    C(960, 620, 1.5, 960, 560, 1.05), sfx=[('riser', .3, .2)])
say("One night, a coastguard helicopter comes sweeping down the shore.", 'harbour',
    [P('shed', 1400, 720, .7), A('glow', x=1400, y=650, r=420, o=.8), P('heli', -100, 220, 1.2, to=[960, 250], lin=True, aim=1.2), A('rain', o=.2)],
    C(900, 500, 1.05, 1060, 500, 1.15), sfx=[('siren', .2, .08), ('rumble', .0, .3)])
say("A real octopus in Germany, called Otto, used to short out his lamp with a squirt of water.", 'black',
    [A('lamp', x=1300, y=900, h=520), P('tank', 640, 880, 1.2), K(640, 740, .75, .1, mood='sly', glow=.8, tint='#7a4a6a', look=[.9, -.6]), P('jet', 700, 700, 1, at=.45, dx=580, dy=-320), P('sparks', 1300, 370, .8, at=.6)],
    C(960, 620, 1.05, 1060, 560, 1.2), sfx=[('splash', .45, .25), ('buzz', .6, .2)])
say("One squirt. Forty-one houses go dark.", 'street',
    [K(720, 940, 1.3, .5, mood='happy', glow=[[0, 1], [.7, .1]], water=990), P('transformer', 1540, 880, 1), P('sparks', 1540, 420, .8), A('dark', o=[[0, 0], [.2, .15], [.8, .45]])],
    C(960, 560, 1.15, 960, 540, 1.0), o={'off': [1]}, quake=[.1], sfx=[('boom', .1, .35), ('snap', .25, .3)])
say("Everyone lights a candle, except Mrs. Dunn, who takes a torch and goes looking.", 'garden',
    [M('dunn', 300, 950, 1.1, to=[1000, 940], lin=True, hand=[140, -300], prop='torch', ps=1.0), A('dark', o=.4), P('candle', 1650, 640, .9)],
    C(800, 660, 1.2, 1100, 660, 1.3), o={'pondX': 1900}, sfx=[('tick', .1, .2)])
say("In the dark, she walks right off the end of her own jetty.", 'sea',
    [M('dunn', 380, 780, .9, to=[800, 780], t0=0, t1=.5, lin=True, hand=[130, -290], prop='torch', ps=.9, rot=[[0, 0], [.5, 0], [.8, 75]], mood='shock'), A('pier', x0=-500, x1=790, y=800, h=300, rail=False), P('splash', 960, 860, 2.2, at=.75), A('dark', o=.25)],
    C(800, 660, 1.3, 920, 720, 1.45), quake=[.76], sfx=[('splash', .75, .55)])
say("She is seventy-four, it is November, and her wool coat is very heavy.", 'sea',
    [M('dunn', 960, 1180, 1.1, view='front', mood='shock', hand=[150, -470], handB=[-140, -420], bob=30, shadow=0), P('water', 960, 790, 1, w=2400, h=600, amp=22), P('splash', 800, 790, .9, at=.1), P('splash', 1130, 790, .9, at=.5), A('rain', o=.45)],
    C(960, 660, 1.6, 960, 700, 1.9), handheld=True, sfx=[('splash', .1, .3), ('splash', .5, .3)], o={'storm': .7})
say("You are two streets away. Button is not.", 'underwater',
    [M('dunn', 1250, 380, .8, rot=24, view='front', mood='shock', shadow=0, hand=[160, -420], bob=18), K(700, 900, 1.9, .5, mood=None or 'asleep', mood2='curious', when=.45, glow=[[0, .1], [.45, .1], [.6, 1.1]], look=[.9, -.8], to=[900, 800], t0=.5, t1=1)],
    C(960, 560, 1.0, 1000, 560, 1.18), hold=.3, sfx=[('riser', .3, .25)])
say("He comes up beneath her and sets her on the boards, like a wet parcel.", 'sea',
    [K(1250, 1100, 1.7, .5, mood='calm', glow=1, look=[-1, -.3], to=[1250, 820], t0=0, t1=.4, water=920), A('pier', x0=-500, x1=790, y=800, h=300, rail=False), M('dunn', 940, 700, .9, sit=True, mood='shock', to=[560, 790], t0=.35, t1=.85, slide=True, arc=130, shadow=0), A('arm', a=[1120, 960], b=[960, 640], b2=True, bx=[[0, 990], [.35, 990], [.85, 610], [1, 850]], by=[[0, 720], [.35, 720], [.6, 520], [.85, 740], [1, 620]], w=100, bow=120, glow=1)],
    C(880, 660, 1.2, 840, 680, 1.35), sfx=[('splash', .15, .35), ('pop', .85, .2)])
say("Mrs. Dunn also has a camera over her back door. It saw the whole thing.", 'sea',
    [K(1180, 860, 1.8, .5, mood='happy', glow=1, water=940), A('pier', x0=-500, x1=720, y=800, h=300, rail=False), M('dunn', 560, 790, .9, sit=True, mood='shock'), P('cctvcam', 0, 0, 0)],
    C(1000, 660, 1.1, 1000, 660, 1.2), look='cctv', stamp='BACK DOOR', sfx=[('tick', .05, .3)], noplate=True)
say("Her grandson finds the video and posts it, with three fire emojis.", 'kitchen',
    [A('p', p='table', x=960, y=760, s=1), M('boy', 760, 960, 1.15, sit=True, hand=[260, -330], mood='happy'), P('phone', 960, 620, 1.1), P('rings', 960, 600, 1.6, kn=[.55], c='#9fe8ee')],
    C(920, 640, 1.5, 960, 620, 1.9), o={'wx': 1300, 'dry': True}, sfx=[('pop', .55, .35)])
say("Mrs. Dunn says she is very sorry. She did tell him to take it down.", 'hall',
    [M('dunn', 1230, 860, 1.15, flip=True, mood='sad', hand=[110, -310], handB=[80, -300])],
    C(1220, 500, 1.7, 1230, 480, 1.95))
say("By breakfast, nine million people have met your best friend.", 'sea',
    [K(1000, 740, 2.0, .5, mood='happy', glow=1, look=[0, 0], water=850), M('dunn', 300, 900, .9, sit=True, mood='shock')],
    C(960, 560, 1.0, 960, 560, 1.1), look='news', ticker='SEA MONSTER SAVES PENSIONER: 9,000,000 VIEWS', sfx=[('boom', .0, .3)], noplate=True)
