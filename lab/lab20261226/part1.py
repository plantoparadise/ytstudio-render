# ---------- cold open: the arm ----------
def mouth(open=0.9, eye='calm', **kw):
    return H(2.3, 270, 500, 9.0, arm=[1205, 800], deep=[30, 14], open=open, eye=eye, look=[0.6, 0.4], **kw)
def nora_in(mood='scared', **kw):
    return M('nora', 1345, 1370, 3.0, flip=1, mood=mood, look=[0.8, -0.2], noArm=1, reachL=[60, -120], **kw)
B("Nora's arm is inside a Tyrannosaurus rex, all the way to the shoulder.", 'garage', [mouth(), nora_in()], time='night', cam=[900, 540, 1.16], cam2=[960, 540, 1.0], sfx=[sfx('rumble', 0, .35)], song='sneaky', lamp=1300)
B("The eye watching her is bigger than a baseball.", 'garage', [H(2.3, 640, 800, 15.0, open=0.12, eye='calm', look=[[0, -0.7], [0.45, -0.7], [0.55, 0.8], [1, 0.8]] and [0.6, 0.2]), P('ball', 1620, 480, 2.0, at=0.45)], time='night', cam=[1020, 420, 1.0], cam2=[960, 400, 1.14], sfx=[sfx('pop', 0.45)])
B("The biggest T. rex tooth was about twelve inches long, root and all.", 'board', [P('tooth', 760, 790, 2.0), P('ruler', 1240, 940, 1.7, text='12 inches', at=0.3)], cam=[960, 540, 1.0], cam2=[960, 500, 1.1], sfx=[sfx('whoosh', 0.3)])
B("Don't sneeze. Please. Whatever you do, don't sneeze.", 'garage', [mouth(open=[[0, 0.9], [0.5, 0.78], [1, 0.9]]), nora_in(shake=1)], by='nora', time='night', cam=[1180, 600, 1.45], cam2=[1150, 590, 1.55], lamp=1300)
B("Nora drives a school bus. She raised this animal from an egg.", 'street', [P('bus', 900, 1010, 0.95, to=[1180, 1010], k=1), M('nora', 1525, 832, 0.42, mood='happy'), R(2.3, 400, 850, 1.5, pose='stand', eye='happy')], time='dusk', cam=[960, 640, 1.05], cam2=[960, 640, 1.15])
B("So why is her arm in there? And what happens when the mouth starts to close?", 'garage', [mouth(open=[[0, 0.9], [0.55, 0.9], [1, 0.45]], eye='sly'), nora_in('shock')], time='night', cam=[960, 540, 1.0], cam2=[900, 540, 1.12], sfx=[sfx('creak', 0.55, .35), sfx('riser', 0.4, .25)], lamp=1300, hold=0.5)
