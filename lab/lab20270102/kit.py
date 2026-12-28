# shared helpers: beats, people, props, cameras
HY = {'kid': -312, 'young': -476, 'mid': -474, 'old': -441, 'ancient': -398}
SIT = {'kid': -259, 'young': -375, 'mid': -373, 'old': -341, 'ancient': -298}
beats = []

def P(who, age, x, y=900, s=1, **k):
    return dict(t='p', who=who, age=age, x=x, y=y, s=s, **k)

def R(p, x, y, s=1, **k):
    return dict(t='prop', p=p, x=x, y=y, s=s, **k)

def B(say, set, a, cam, by=None, **k):
    d = dict(say=say, set=set, a=a, cam=cam, **k)
    if by: d['by'] = by
    beats.append(d)
    return d

def C(x, y, z, x2=None, y2=None, z2=None):
    return [x, y, z, x if x2 is None else x2, y if y2 is None else y2, z * 1.07 if z2 is None else z2]

def sfx(n, at=0.0, v=0.2):
    return dict(n=n, at=float(at), v=v)

def face(x, fy, age, s=1, z=2.6, dx=0, dy=30, sit=False, z2=None):
    cy = fy + (SIT if sit else HY)[age] * s + dy
    return C(x + dx, cy, z, None, cy - 8, z2)

def BED(**k):
    return R('bed', 800, 950, **k)
