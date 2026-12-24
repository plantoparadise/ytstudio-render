WOODS = [[-95.3, 48.9], [-94.6, 48.75], [-94.2, 49.3], [-94.4, 49.75], [-94.9, 49.45], [-95.15, 49.38], [-95.2, 49.1]]
SUPERIOR = [[-92.1, 46.8], [-90.9, 46.9], [-89.5, 47.0], [-88.0, 47.5], [-86.8, 46.5], [-84.6, 46.5], [-84.9, 47.6], [-86.0, 48.7], [-88.2, 49.0], [-89.3, 48.3], [-90.6, 47.7]]
WIDE = [960, 560, 1.0, 960, 540, 1.09]
OUT = [960, 540, 1.14, 960, 560, 1.0]
FY = {"usa": 720, "can": 700, "gbr": 660, "angle": 700}
def cu(x, w="angle", z=1.65): return [x, FY[w] - 40, z, x, FY[w] - 60, z * 1.12]
def home(say, cast, by=None, cam=None, **kw): return add(say, "home", by, cast=cast, cam=cam or WIDE, **kw)
def W(say, cam, by=None, **kw): return add(say, "woods", by, cam=cam, **kw)
def M(say, cam, by=None, **kw): return add(say, "world", by, cam=cam, **kw)
def side(say, k, by=None, cam=None, **kw): return add(say, k, by, cam=cam or WIDE, **kw)
def old(say, step, cam, **kw): return add(say, "oldmap", step=step, cam=cam, **kw)
ANG = lambda **kw: F("angle", -95.075, 49.262, 0.85, **kw)
MN = lambda **kw: F("mn", -94.95, 48.89, 1.0, **kw)
MB = lambda **kw: F("mb", -95.31, 49.27, 1.0, **kw)
ICEROAD = [[-95.2, 48.87], [-95.04, 49.0], [-95.05, 49.11]]
LANDROAD = [[-95.33, 48.9], [-95.45, 48.98], [-95.37, 49.2], [-95.25, 49.31], [-95.08, 49.33]]
MISS = [[-89.3, 29.2], [-91.2, 31.5], [-90.2, 35], [-89.3, 37.1], [-91.4, 40], [-90.6, 42.5], [-93.1, 44.9], [-94.3, 46.3], [-95.2, 47.24]]

# ================= cold open
side("In January, twenty twenty-one, some Americans paid to drive across a frozen lake.", "lake", sky="night", thin=True, cam=[960, 640, 1.15, 1060, 660, 1.3],
    props=[P("truckice", 300, 870, 1.0, to=[1350, 870], t1=1.0)], sfx=sfx(("rumble", 0.0, 0.3), ("creak", 0.5, 0.3)))
W("From America to America. For an ordinary trip, it was the only road left.", [-94.93, 49.05, 0.95, -94.97, 49.08, 1.08], winter=True, weather="snow",
    faces=[ANG(mood="scared", look=[0.3, 0.8]), MN(mood="shock", look=[0, -0.8])], routes=[{"pts": [[-95.05, 49.11], [-95.04, 49.0], [-95.2, 48.87]], "v": "truck", "end": 0.95}], sfx=sfx(("pop", 0.1, 0.2)))
side("Nobody had moved them. They were exactly where they had always been.", "lake", sky="night", cam=[960, 640, 1.25, 960, 620, 1.4],
    cast=[C("angle", 960, 930, 1.3, mood="sad", pose="shrug", look=[0.5, -0.2], tears=True)], props=[P("cabin", 420, 880, 0.9), P("sign", 1500, 900, 1.0, t="U.S.A.")])
side("Mom? Dad? It's me. I'm still American!", "lake", by="angle", sky="night", cam=[960, 560, 1.55, 960, 540, 1.75],
    cast=[C("angle", 960, 930, 1.3, mood="scared", pose="wave", emote="!")], props=[P("cabin", 420, 880, 0.9)])
old("The problem is a line. It was agreed using a map, and the map was wrong.", "west", [900, 480, 1.1, 760, 420, 1.4], sfx=sfx(("paper", 0.0, 0.4), ("stamp", 0.75, 0.3)))
home("So why has nobody ever fixed it? The answer is not the one this family expects.", [C("usa", 560, 930, 1.3, mood="bored", pose="shrug", look=[0.8, 0]), C("angle", 960, 900, 1.05, mood="sad"), C("can", 1400, 930, 1.05, mood="cute", pose="hips", look=[-0.8, 0])],
    sky="snow", cam=[960, 650, 1.15, 960, 630, 1.32], table=True, sfx=sfx(("riser", 0.0, 0.25)))

# ================= chapter 1: the piece
M("Meet the family. This is the United States, loud, confident, and never wrong.", [-99, 47, 3.0, -97, 41, 3.8], glow=["usa"], faces=[F("usa", -98, 39, 1.5, mood="smug")], song="banjo", sfx=sfx(("whoosh", 0.0, 0.25)))
M("This is Canada. Bigger, quieter, and extremely polite about it.", [-101, 52, 2.8, -101, 60, 3.0], glow=["can"], faces=[F("can", -104, 58, 1.5, mood="cute"), F("usa", -98, 39, 1.0, mood="bored", look=[0, -1])], sfx=sfx(("pop", 0.1, 0.25)))
M("Out west, the border between them is a very neat straight line.", [-108, 49, 4.6, -103, 49, 5.2], lines=[{"pts": [[-123, 49], [-95.15, 49]], "end": 0.75, "w": 18}], faces=[F("can", -108, 55, 1.0, look=[0, 0.9]), F("usa", -108, 43, 1.0, look=[0, -0.9])], sfx=sfx(("stamp", 0.75, 0.25)))
M("And then, up in Minnesota, the line suddenly jumps.", [-96, 49, 8, -95, 49.2, 26], lines=[{"pts": [[-105, 49], [-95.15, 49], [-95.15, 49.38], [-94.82, 49.32], [-94.7, 48.8], [-92, 48.3]], "end": 0.7}], marks=[{"lon": -95.05, "lat": 49.22, "at": 0.65, "r": 70}], faces=[F("can", -97.3, 50.3, 0.9, mood="happy", mood2="shock", at=0.65, look=[0.8, 0.6]), F("usa", -97.3, 47.8, 0.9, mood="happy", mood2="shock", at=0.65, look=[0.8, -0.6])], sfx=sfx(("boom", 0.65, 0.3)), tr="zoom")
W("This little chimney is the Northwest Angle. It's the part that sticks up.", [-95.07, 49.22, 1.9, -95.06, 49.24, 2.15], faces=[ANG(mood="happy")], marks=[{"lon": -95.06, "lat": 49.16, "t": "NORTHWEST ANGLE", "at": 0.35, "r": 0}])
home("Hi. I'm the odd one.", [C("angle", 960, 940, 1.25, mood="happy", mood2="bored", at=0.55, pose="wave", pose2="shrug", look=[0, 0])], by="angle", cam=cu(960, "angle", 1.7), sky="day")
M("It is the northernmost point of all the states that touch each other.", [-97, 43, 3.6, -97, 45, 4.1], glow=["usa"], lines=[{"pts": [[-125, 49.38], [-67, 49.38]], "dash": True, "c": "#ffb52e", "end": 0.6}], marks=[{"lon": -95.1, "lat": 49.38, "at": 0.55, "r": 55, "t": "TOP"}], sfx=sfx(("ding", 0.55, 0.25)))
W("On the west it has Manitoba. On the other side it has a very large lake.", [-94.85, 49.2, 0.95, -94.95, 49.2, 1.1], faces=[MB(mood="happy", look=[0.9, 0]), ANG(mood="bored", look=[0.9, 0])], marks=[{"lon": -94.65, "lat": 49.2, "t": "THE LAKE", "at": 0.6, "r": 60, "c": "#fff"}])
side("It's called Lake of the Woods, and it has more than fourteen thousand islands.", "lake", water=True, cam=[960, 640, 1.2, 1050, 660, 1.3], props=[P("islands", 960, 940, 1.0), P("boat", 200, 760, 0.8, to=[1750, 760], t1=1.0)], sfx=sfx(("splash", 0.1, 0.25)))
W("So to drive here on dry land, you have to leave the country first.", [-95.2, 49.11, 1.15, -95.22, 49.14, 1.25], faces=[MN(mood="shock")], routes=[{"pts": LANDROAD, "v": "car", "end": 0.95}], sfx=sfx(("whoosh", 0.0, 0.2)))
side("About sixty-three miles, partly through Canada, and then back out of it.", "road", cam=[960, 640, 1.1, 1100, 650, 1.2], props=[P("car", 120, 900, 1.0, to=[1500, 900], t1=1.0), P("sign", 1700, 740, 1.0, t="CANADA")])
side("At the end, a gravel road takes you back into America. There is no officer waiting.", "road", cam=[900, 620, 1.05, 860, 620, 1.2], props=[P("kiosk", 1330, 890, 1.0), P("car", -100, 920, 1.0, to=[720, 920], t1=0.7)])
side("There's a tablet on a stand. You call American customs on it.", "road", cam=[1250, 650, 1.6, 1280, 630, 1.85], props=[P("kiosk", 1300, 900, 1.1)], cast=[C("angle", 900, 930, 0.95, mood="happy", pose="point", look=[1, -0.2])], sfx=sfx(("ding", 0.5, 0.2)))
side("And on the way out, you pick up a telephone and tell Canada what you're doing.", "road", cam=[800, 640, 1.35, 760, 640, 1.5], sky="dusk", props=[P("booth", 960, 900, 1.1)], cast=[C("angle", 640, 930, 1.0, mood="bored", pose="hold", item="phone", look=[1, 0]), C("can", 1360, 930, 0.95, mood="happy", pose="wave", look=[-1, 0])])
side("Hello! Lovely to hear from you again. Anything to declare?", "road", by="canada", cam=cu(1360, "can", 1.75), sky="dusk", cast=[C("can", 1360, 930, 0.95, mood="cute", pose="hold", item="phone", look=[-0.5, 0])], props=[P("booth", 960, 900, 1.1)])
side("It's Tuesday. I went to get milk.", "road", by="angle", cam=cu(640, "angle", 1.75), sky="dusk", cast=[C("angle", 640, 930, 1.0, mood="bored", pose="hold", item="bag")])
W("The whole place had one hundred and forty-nine people at the last census.", [-95.05, 49.24, 2.3, -95.05, 49.22, 1.8], faces=[ANG(mood="cute")], marks=[{"lon": -95.06, "lat": 49.15, "t": "149 PEOPLE", "at": 0.25, "r": 0}], sfx=sfx(("pop", 0.25, 0.3)))
side("It has the last one-room public school in Minnesota.", "road", cam=[960, 620, 1.2, 960, 560, 1.4], props=[P("school", 960, 830, 1.0), P("pine", 420, 900, 1.2), P("pine", 1540, 880, 1.4)], sfx=sfx(("ding", 0.2, 0.3)))
side("Winter is serious here. In two thousand and two, it hit minus forty-seven degrees Fahrenheit.", "lake", sky="snow", cam=[960, 600, 1.05, 990, 600, 1.2], props=[P("thermometer", 1420, 900, 1.0, t="-47")], cast=[C("angle", 720, 940, 1.15, mood="scared", pose="cross", shake=True)], sfx=sfx(("timestop", 0.4, 0.2)))
side("In between, when the ice is forming or breaking, you can't cross the lake at all. Only fly.", "lake", sky="storm", thin=True, water=False, cam=[960, 540, 1.0, 960, 520, 1.12], props=[P("plane", 100, 420, 1.0, to=[1800, 300], t1=1.0)], cast=[C("angle", 640, 940, 0.9, mood="sad", pose="wave", look=[0.8, -0.8])], sfx=sfx(("jet", 0.1, 0.2)))
home("Who did this to me?", [C("angle", 960, 940, 1.25, mood="angry", pose="up", emote="anger")], by="angle", sky="snow", cam=[960, 680, 1.5, 960, 650, 1.95], sfx=sfx(("boom", 0.6, 0.2)))
home("Ask your father. And your father should ask his.", [C("can", 620, 930, 1.05, mood="smug", pose="pointl" , look=[-0.9, 0]), C("usa", 1120, 930, 1.3, mood="scared", mood2="angry", at=0.6, look=[-0.8, 0]), C("gbr", 1560, 930, 0.9, mood="bored", pose="hold", item="cup")], by="canada", table=True, cam=[1000, 640, 1.2, 1100, 630, 1.32])
