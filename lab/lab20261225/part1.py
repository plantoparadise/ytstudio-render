# Cold open
B("This hungry stranger just washed ashore on an island where everybody shares.", 'raft', sky='sunset', land='l', near=0.8,
  actors=[dict(who='rusty', x=1500, to=820, y=830, s=2.5, raft=True, mood='happy', eat=True, t1=1.0)], cam=[960, 540, 1.0], cam2=[900, 580, 1.2], sfx=[sfx('splash', 0.05)])
B("Forty-nine days from now, the family living here will be gone.", 'sea', day=944, day2=1000, sky='sunset', cam=[1420, 420, 1.9], cam2=[1420, 420, 2.3], sfx=[sfx('riser', 0.1, .15)])
B("Are you going to eat that?", 'close', by='rusty', sky='sunset', bushes=[bush(700, 8, 830, 2.2)],
  actors=[A('rusty', 1180, 960, 3.3, mood='smug', look=[-1, 0.2]), A('blue', 330, 930, 2.3, mood='shock', look=[1, 0])], cam=[1000, 620, 1.1], cam2=[1060, 640, 1.22])
B("We made this world on a computer, gave it four islands, and never touched it again.", 'sea', day=200, sky='day', names=True, cam=[960, 540, 1.15], cam2=[960, 540, 1.0], sfx=[sfx('whoosh', 0.0)])
B("Three thousand and eighteen creatures will live in it.", 'isle', day=280, isle=0, sky='day', cam=[960, 640, 1.5], cam2=[960, 600, 1.05])
B("At the very end, one is left alive.", 'close', sky='night', palm=False, actors=[A('last', 960, 940, 2.5, mood='sad', look=[0, -0.6])], cam=[960, 640, 1.0], cam2=[960, 720, 1.45], song='tender')
B("To understand who it is, and what it did, you have to meet someone who sleeps a lot.", 'close', sky='day', bushes=[bush(1420, 9, 850, 2.0)],
  actors=[A('moss', 800, 950, 3.2, sleep=True, wake=0.78, mood='shock')], cam=[880, 700, 1.3], cam2=[900, 680, 1.12], song='silly', sfx=[sfx('pop', 0.78)])
B("This is Moss.", 'close', bushes=[bush(1450, 9, 850, 2.0)], actors=[A('moss', 800, 950, 3.2, tag='Moss', mood='cute', hop=0.2)], cam=[850, 640, 1.2], sfx=[sfx('ding', 0.1)])
B("I was having a really good dream.", by='moss', bushes=[bush(1450, 9, 850, 2.0)], actors=[A('moss', 800, 950, 3.2, mood='bored')], cam=[800, 700, 1.55], cam2=[800, 700, 1.65])
B("Moss has a tiny set of genes, and each one changes what you see.", 'gene', who='moss', cam=[960, 560, 1.0])
# Genes and the one rule
B("Size. Speed. Eyesight. How often it sleeps. And how hungry it is.", 'gene', who='moss', show=[0, 1, 2, 3, 4], cam=[960, 580, 1.12], sfx=[sfx('pop', 0.05), sfx('pop', 0.2), sfx('pop', 0.35), sfx('pop', 0.55), sfx('pop', 0.7)])
B("Colour is different. Colour is the family name, and it never changes.", 'close', actors=[A('moss', 300, 950, 2.1, pop=0.0), A('yellow', 620, 930, 2.1, pop=0.1), A('red', 940, 950, 2.1, pop=0.2), A('green', 1260, 930, 2.1, pop=0.3), A('purple', 1560, 950, 2.1, pop=0.4), A('pink', 1800, 930, 2.1, pop=0.5)], sfx=[sfx('pop', 0.0), sfx('pop', 0.2), sfx('pop', 0.4)])
B("Six families start on the big island. Five creatures each.", 'isle', day=0, isle=0, sky='day', sign=['BIG ISLAND', 'DAY 0'], cam=[960, 640, 1.0], cam2=[960, 640, 1.25])
B("Moss belongs to the blue family, the slowest of the six.", 'close', palm='r', actors=[A('red', 100, 850, 1.7, to=2100, t1=0.55), A('yellow', -200, 1000, 1.9, to=2000, t0=0.15, t1=0.85), A('moss', 700, 940, 2.7, mood='bored', tag='Moss', look=[1, 0])], sfx=[sfx('whoosh', 0.1)])
B("Moss spends one day in three asleep. I have become very attached.", 'close', sky='gold', actors=[A('moss', 960, 950, 3.0, sleep=True)], cam=[960, 720, 1.1], cam2=[960, 720, 1.35])
B("There is only one food here. Berries. A full bush holds ten.", 'bush', **{'from': 0}, to=10, t0=0.25, t1=0.85, sfx=[sfx('pop', 0.3), sfx('pop', 0.5), sfx('pop', 0.7)])
B("A creature eats, leaves some, and walks away. How many it leaves is in its genes.", 'bush', **{'from': 10}, to=5, mouth=[520, 720], actors=[A('moss', 500, 950, 2.6, eat=True, look=[1, -0.2])])
B("Leave five, and the bush grows back quickly.", 'bush', **{'from': 5}, to=10, sky='gold', t0=0.15, actors=[A('moss', 360, 950, 2.0, to=160, mood='happy', look=[1, -0.4])], sfx=[sfx('ding', 0.6, .15)])
B("Strip it to almost nothing, and the bush dies.", 'bush', **{'from': 10}, to=0, t0=0.05, t1=0.5, dies=0.62, mouth=[500, 700], actors=[A('rusty', 500, 950, 2.6, eat=True, look=[1, 0])], quake=0.62, sfx=[sfx('creak', 0.62, .3)])
B("That seems very rude.", 'close', by='moss', bushes=[bush(1300, -1, 860, 2.4, dead=True)], actors=[A('moss', 680, 950, 3.0, mood='shock', look=[1, 0.2])], cam=[880, 700, 1.25])
B("Every child is born to one parent, a tiny bit different from it.", 'close', actors=[A('moss', 700, 950, 2.8, look=[1, 0.4], mood='cute'), A('pip', 1220, 950, 2.6, baby=True, pop=0.3, mood='happy', look=[-1, -0.4])], sfx=[sfx('pop', 0.3, .3)])
B("That is the whole rulebook. No villain was programmed.", 'isle', day=20, isle=0, sky='day', cam=[700, 600, 1.7], cam2=[1150, 700, 1.7])
B("So remember this. When the last creature dies, which family will it belong to?", 'close', sky='night', palm=False, actors=[A('moss', 330, 950, 2.3, mood='scared', look=[1, 0]), A('red', 960, 950, 2.3, mood='smug'), A('yellow', 1590, 950, 2.3, mood='shock', look=[-1, 0])], stamp=['WHICH ONE?', 0.55, 330], sfx=[sfx('riser', 0.0, .15), sfx('boom', 0.55, .2)])
