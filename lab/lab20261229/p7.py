# Year 9: the silence
sea = lambda y=850, **kw: A('sea', y=y, h=500, **kw)
pierL = lambda x1=900, y=850: A('pier', x0=-500, x1=x1, y=y, rail=False)
old = lambda x, y, s=1.0, **kw: M('youold', x, y, s, **kw)
say("Six years pass. The bank takes the boathouse, then the house.", 'street',
    [P('pickup', -900, 930, 1), old(900, 950, 1.0, to=[300, 950], flip=True, lin=True, hand=[100, -200], prop='crate', ps=.6, py=130), P('sign', 1350, 930, 1.3, text='FOR SALE'), A('rain', o=.4)],
    C(960, 660, 1.1, 800, 660, 1.2), chapter="Year 9: Silence", sfx=[('whoosh', .0, .15)])
say("Your hair turns white. Your back goes. You walk with a stick.", 'pier',
    [pierL(2420, 880), old(420, 860, 1.25, to=[980, 860], lin=True, cane=True, mood='sad'), A('rain', o=.2)],
    C(800, 620, 1.35, 1000, 620, 1.45), sfx=[('tick', .25, .2), ('tick', .7, .2)])
say("You read that even a big octopus is lucky to see five years.", 'smallroom',
    [old(560, 850, 1.1, sit=True, hand=[140, -200], mood='sad', head=14, prop='book', ps=.22)],
    C(720, 620, 1.35, 700, 620, 1.55), o={'month': 'YEAR 9', 'days': 9})
say("But every evening, you walk to the end of the pier.", 'pier',
    [pierL(1500, 880), old(100, 860, .95, to=[1330, 860], lin=True, cane=True), P('lantern', 1440, 850, .01)],
    C(900, 640, 1.1, 1200, 640, 1.2))
say("And you knock three times on the last post.", 'pier',
    [A('lamp', x=300, y=900, h=420), P('fg', 900, 1180, 1.0, k='post'), A('hand', x=842, y=640, s=.62, who='youold', kn=[.25, .5, .75]), P('rings', 850, 640, 1.1, kn=[.25, .5, .75])],
    C(820, 650, 1.55, 850, 650, 1.75), sfx=knocks(.25, .5, .75))
say("Nothing ever knocks back.", 'underwater',
    [P('fg', 420, 1050, 1.6, k='post'), P('fg', 720, 980, 1.1, k='post'), P('fg', 200, 960, .9, k='post'), P('rings', 480, 480, 3.4, kn=[.02, .14, .26], c='#bfeee4'), P('bubbles', 440, 900, 1, n=7, w=60)],
    C(860, 540, 1.0, 1100, 540, 1.15), hold=.6, sfx=knocks(.02, .14, .26, v=.2))
say("Then a fishing boat limps home with a hole in its side.", 'harbour',
    [P('cargo', 2200, 800, .7, to=[1100, 800], lin=True, dents=True, roll=5), pierL(400, 900), old(250, 880, .8, view='back', cane=True), A('rain', o=.35)],
    C(1100, 680, 1.25, 960, 680, 1.35), o={'storm': .5}, song='piano', sfx=[('siren', .1, .07)])
say("It came up under us in the dark, sixty miles from the nearest rock.", 'bridge',
    [M('captain', 960, 1080, 1.55, view='front', mood='shock', hand=[150, -260], handB=[-150, -260])],
    C(960, 560, 1.1, 960, 500, 1.45), by='captain', handheld=True, sfx=[('rumble', .05, .35)])
say("Then it happens to a cargo ship. A tanker. A navy frigate.", 'sea',
    [P('cargo', 960, 660, 1.0, dents=True, roll=4), A('arm', a=[300, 1200], b=[900, 690], w=150, bow=260, kn=[.2, .5, .8], glow=.5), P('splash', 920, 720, 1.2, at=.22), A('rain', o=.5)],
    C(960, 600, 1.2, 1000, 560, 1.4), o={'storm': .9}, quake=[.2, .5, .8], sfx=[('boom', .2, .35), ('boom', .5, .35), ('boom', .8, .35)])
say("By year eleven, twenty-three ships have been struck.", 'chart', [],
    C(960, 540, .98, 960, 540, 1.0), o={'from': 3, 'to': 23}, noplate=True, sfx=[('tick', .1, .25), ('tick', .3, .25), ('tick', .5, .25), ('tick', .7, .25)])
say("The newspapers call it the Hull Breaker.", 'black',
    [P('paper', 960, 560, 1.5, head='HULL BREAKER', pop=True, rot=[[0, -18], [.3, -4], [1, -4]])],
    C(960, 560, 1.0, 960, 560, 1.18), sfx=[('stamp', .1, .4)])
say("Experts say the creature has learned to hate ships.", 'harbour',
    [P('cargo', 520, 820, .5, roll=1), P('cargo', 1420, 780, .4, roll=1), pierL(760, 920), M('sailor', 420, 900, .85, view='front', mood='angry', hand=[60, -270], handB=[-60, -270]), M('captain', 640, 900, .85, flip=True, mood='sad'), M('anyone', 220, 900, .85, mood='shock'), P('speaker', 700, 896, .8), P('rings', 700, 850, .8, kn=[.45, .75], c='#dfeeea')],
    C(760, 700, 1.3, 620, 720, 1.5))
say("Then one night, a captain on the news tells the whole story.", 'smallroom',
    [old(520, 850, 1.1, sit=True, hand=[150, -200], prop='mug', ps=.6, py=40), P('crate', 1050, 850, 1.3), P('tank', 1050, 660, .5), M('captain', 1050, 720, .3, view='front', shadow=0), A('glow', x=1050, y=590, r=300, c='#9fe8ee', o=.7)],
    C(820, 650, 1.3, 950, 620, 1.65), o={'month': 'YEAR 11', 'days': 18}, sfx=[('snap', .1, .2)])
say("The captain says it is not wild. It does the same thing every time.", 'black',
    [A('glow', x=960, y=500, r=800, c='#6fd0d8', o=.5), M('captain', 960, 1350, 2.3, view='front', mood='sad', shadow=0)],
    C(960, 540, 1.0, 960, 500, 1.15), look='news', ticker='HULL BREAKER: A CAPTAIN SPEAKS', noplate=True)
say("It comes up alongside, he says, ever so gently.", 'sea',
    [P('cargo', 1150, 700, 1.1, roll=1), A('arm', a=[-100, 1200], b=[760, 720], w=130, bow=300, k=[[0, .25], [1, .93]], glow=.55), M('captain', 1400, 505, .28, view='front', mood='shock'), A('fog', y=760, o=.5)],
    C(1000, 640, 1.2, 880, 660, 1.45), song='piano')
say("It knocks on the hull three times.", 'underwater',
    [P('hull', 1200, 500, 1), A('arm', a=[-100, 1100], b=[880, 430], w=220, bow=60, kn=[.22, .48, .74], glow=.8), P('rings', 900, 450, 1.5, kn=[.22, .48, .74])],
    C(960, 540, 1.05, 900, 500, 1.25), by='captain', quake=[.22, .48, .74], sfx=knocks(.22, .48, .74, v=.55))
say("And then it waits.", 'underwater',
    [P('hull', 1400, 330, .75), K(620, 760, 1.9, .8, scar=.6, mood='curious', glow=[[0, .5], [1, .8]], look=[.9, -.8], reach=[{'i': 6, 'to': [330, -220]}]), P('bubbles', 700, 500, 1, n=8)],
    C(900, 560, 1.0, 760, 620, 1.3), by='captain', hold=1.4)
say("Your cup is on the floor.", 'smallroom',
    [P('mug', 700, 690, 1.3, to=[760, 900], t0=.05, t1=.35, lin=True, rot=[[0, 0], [.35, 115], [1, 115]]), P('splash', 780, 890, .7, at=.36), old(560, 850, 1.2, sit=True, hand=[150, -240], open=True, mood='shock')],
    C(720, 700, 1.6, 700, 660, 1.75), o={'month': 'YEAR 11', 'days': 18}, sfx=[('snap', .35, .45)])
say("He is not attacking anybody.", 'smallroom',
    [old(820, 1150, 2.0, view='front', mood='shock', mood2='sad', when=.6, hand=[80, -270], handB=[-80, -270])],
    C(820, 560, 1.2, 820, 520, 1.5), o={'month': 'YEAR 11', 'days': 18}, hold=.5)
say("He is knocking on every ship in the ocean, to ask if you are inside.", 'chart', [],
    C(960, 540, 1.0, 780, 500, 1.2), o={'from': 23, 'to': 23, 'you': True, 'count': 23}, noplate=True, hold=.6, sfx=[('ding', .5, .2)])
say("Because the last time he asked, you did not answer.", 'sea',
    [M('you', 900, 800, .9, sit=True, mood='sad', eyesShut=True, head=16, shadow=0), P('rowboat', 960, 830, 1.0), A('arm', a=[2000, 1100], b=[1190, 790], w=110, bow=200, kn=[.25, .48, .7], glow=.6), P('rings', 1180, 800, 1, kn=[.25, .48, .7]), A('dark', o=.35), A('glow', x=920, y=600, r=360, o=.35)],
    C(960, 680, 1.4, 920, 660, 1.75), hold=1.3, sfx=knocks(.25, .48, .7, v=.15))
