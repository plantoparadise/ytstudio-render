from kit import *

def kitchen_table(drawing=True, kid_kw=None, mum=True, mum_kw=None, extra=None):
    kk = dict(mood='weary', look=[0.2, 0.05], pose='behind', v='kid')
    kk.update(kid_kw or {})
    a = []
    if mum:
        mk = dict(mood='shock', look=[-0.9, 0.35], belly=True, v='mum', pose='rest')
        mk.update(mum_kw or {})
        a.append(P('mum', 'young', 1300, 905, **mk))
    a.append(P('you', 'kid', 760, 900, **kk))
    a.append(R('table', 760, 1000, w=860))
    a.append(R('bowl', 450, 812))
    a.append(R('crayons', 1070, 815))
    if drawing:
        a.append(R('paper', 765, 772, 0.62, holders=True, hand='you'))
    return a + (extra or [])

# ---- cold open: Tuesday ----
B("It is Tuesday morning. You are nine years old, and you want to know where your daughter is.", 'kitchen', kitchen_table(kid_kw=dict(mood='cry', tear=1)), [790, 690, 2.15, 1020, 620, 1.35], ct0=0.4, ct1=0.9, chapter='TUESDAY: 7:45 AM', hold=0.3, sfx=[sfx('boom', 0.02, 0.15)])
B("This is her. You drew her ten minutes ago. She is seventy.", 'kitchen', [R('table', 960, 1110, 1.5, w=1100), R('crayons', 1420, 835, 1.4), R('paper', 960, 560, 1.9, k=[0.82, 1.0], pencil=True, name='Nell')], C(960, 540, 1.0, 960, 530, 1.14), o=dict(fridge=0), sfx=[sfx('paper', 0.05)])
B("Your what?", 'kitchen', [P('mum', 'young', 1300, 905, mood='shock', belly=True, v='mum', look=[-0.9, 0.3], pose='rest'), R('mug', 1180, 690)], C(1270, 520, 1.9, 1270, 505, 2.15), by='mum', hold=0.5, quake=[0.1], sfx=[sfx('boom', 0.1, 0.12)])
B("My daughter. Her name is Nell. She hates peas.", 'kitchen', kitchen_table(mum=False, kid_kw=dict(mood='cry', tear=2, look=[0.5, -0.3])), C(760, 610, 2.3, 760, 600, 2.55), by='kid')
B("You are nine. You're late. Eat your breakfast.", 'kitchen', kitchen_table(mum_kw=dict(mood='angry', pose='point', flip=False), kid_kw=dict(mood='sad', look=[0.9, -0.2]), drawing=False, extra=[R('paper', 700, 800, 0.4, rot=-12)]), C(1030, 610, 1.45, 1060, 600, 1.55), by='mum')
B("Last night you sat in this chair. For you, that was a hundred years ago.", 'kitchen', [R('chair', 760, 930, 1.25), R('table', 760, 1040, 1.1, w=860), R('bowl', 700, 815, 1.2, cold=False), R('clock', 1150, 500, 0.6, time=[7, 45], run=600)], C(840, 660, 1.5, 800, 680, 1.75), o=dict(time='night', fridge=0), sfx=[sfx('tick', 0.1), sfx('tick', 0.5)])
B("In one night you lived a whole life, in a town that is on no map.", 'town', [P('you', 'old', 640, 960, 0.8, mood='happy', look=[0.8, 0], pose='open'), R('kite', 1150, 300, 0.8), P('nell', 'kid', 1150, 970, 0.85, mood='happy', pose='up', bob=10)], C(960, 560, 1.05, 940, 600, 1.2), dream=True, noplate=True, o=dict(sky='gold'), wake=False, sfx=[sfx('whoosh', 0.0, 0.2)])
B("You had a house with a blue door, and a girl who counted everything.", 'town', [R('toast', -999, 0), dict(t='glow', x=640, y=700, r=300, c='#ffd890'), P('nell', 'kid', 1000, 1000, 1.25, mood='happy', look=[0.4, -0.2], pose='pointup', v='nell')], C(1000, 660, 1.5, 1010, 640, 1.75), dream=True, noplate=True, o=dict(sky='gold', petals=1))
B("You grew very old. You died in a warm bed, holding her hand.", 'home', [R('bed', 800, 950, age='ancient', mood='soft', hand=True, beard=True), R('chair', 1040, 955), P('nell', 'old', 1040, 960, mood='cry', look=[-0.9, 0.5], pose='hold', sit=True, tear=1)], C(820, 650, 1.35, 800, 660, 1.55), dream=True, noplate=True, o=dict(sky='dusk', frames=14))
B("And the last thing she said to you is why your hands are still shaking.", 'kitchen', [R('table', 960, 1150, 1.6, w=1100), R('paper', 960, 640, 1.35, name='Nell', holders=True, hand='you', shake=4)], C(960, 640, 1.2, 960, 640, 1.45), o=dict(fridge=0), sfx=[sfx('riser', 0.1, 0.15)])
B("By tonight, you will find her. It will not go the way you want.", 'kitchen', kitchen_table(mum_kw=dict(mood='sad'), kid_kw=dict(mood='weary', look=[-0.1, 0.0])), C(830, 610, 1.75, 1010, 600, 1.35), fade='out')
