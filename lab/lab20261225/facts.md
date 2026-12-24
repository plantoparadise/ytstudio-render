# Facts for lab20261225 (names Moss, Pip, Rusty, Biggs are nicknames we gave to real creatures of the run: ids 3, 65, 1289, 1704)
# (our own experiment: sim.js, run `node sim.js` and `node sim.js verify`, measured 2026-12-24)

## Rules of the world (parameters in sim.js)
- Four islands with 120, 50, 30 and 20 berry bushes (220). A full bush holds 10 berries (food units, K=10). Regrowth is logistic (gr=0.12): slow when almost bare. A bush eaten below 0.6 is dead and returns only by chance (0.008 per day).
- A creature leaves 6*(1-greed) berries on a bush (fl=0.6, K=10). Greed 0.2 leaves about 5, 0.5 leaves 3, 0.85 leaves about 1, above 0.9 leaves too little to survive (bush dies).
- Genes: size, speed, sight, greed (appetite), sleepiness. Colour = family (founder), never changes. One parent per child; each gene of a child differs a little from the parent (greed sd 0.013).
- Start: 30 creatures, six families of five, all on the big island. Rafts carry one creature (rare; more likely when hungry).
- Featured run: seed 1473, picked by hand from seeds 1-2500 because its story is the most eventful.

## Measured in the featured run (seed 1473). "Day" = one simulation step
- Founder of the blue family (family 0): greed 0.216 (leaves about 5 berries), asleep 32% of days (about one in three), slowest of the six founding families (speed 0.18). Red family (family 2): asleep 7%, fastest (0.31).
- Day 34: 88 creatures. Day 35: first raft. Day 111: big island 65 creatures, 60 of them red.
- Day 112: one blue creature (child of a blue founder, greed 0.23) rafts alone to the second island. Ancestor of the last creature.
- Day 200: big island 59, all red. Second island 37, all blue, average greed 0.23.
- Day 515: first creature born with greed above 0.5 (0.503, leaves 3 berries), red, generation 20; its parent 0.489.
- Big island red average greed: day 200 0.25, day 600 0.52, day 900 0.72, day 1000 0.81.
- Day 600: third island 2 creatures, blue. Third island (30 bushes) holds only 1 to 5 creatures from about day 400 to day 3500.
- Day 943: second island 36 blue. Day 944: one red (greed 0.80, leaves about 1 berry) lands there. It had 8 children.
- Day 980: 21 blue, 17 red. Day 993: no blue left on the second island (49 days). Day 1000: 18 red, average greed 0.80. Day 1200: nobody left on the second island.
- Day 1450: big island empty (29 of 120 bushes alive). Day 1800: 116 of 120 bushes back; 3 blue on third island.
- Day 1843: one red (greed 0.895) lands on the empty big island. Day 1880: 18. Day 1900: 72, 59 bushes. Day 1920: 2 creatures, 4 bushes. Day 1928: the red family is gone for ever.
- Day 1973: one blue from the third island (asleep 50% of days, greed 0.41, size 1.23) rafts to the second island. Day 2000: 2 there. Day 2100: 38.
- Day 2707: one blue (greed 0.65, leaves 2 berries) rafts from the second to the big island. Day 2800: 46 on the big island; 85 creatures, all blue, on all four islands.
- Blue average greed on big island: day 2800 0.68, day 3000 0.74, day 3300 0.88.
- Day 3300: big 18, second 15. Day 3600: big 7, second 0. Day 3900: big island empty. Day 4500: 1 creature alive in the whole world (third island). Day 4715: 9 creatures.
- Day 4727-4728: the last three die on the third island; none of its 30 bushes is alive. The last one (id 3011): blue, greed 0.89 (leaves under 1 berry), asleep 2% of days, generation 89.
- Its line goes back to Moss (founder id 3) through Pip (rafted day 112), Biggs (day 1973) and id 1941, who rafted from the second island back to the third on day 2717. The day-2707 traveller is NOT an ancestor.
- 3,018 creatures were born in all. Most alive at once: 151.
- Day 5200: all 220 bushes are back. Nobody is left.

## Other runs
- Same rules, seeds 1-1000, up to 30,000 days: all 1,000 worlds ended empty.
- Control, greed can never change (mg=0), seeds 1-100: all 100 still alive on day 10,000.
- Control, bushes can never be killed (die=0), seeds 1-100: all 100 still ended empty.

## True parallels in nature
- St. Matthew Island, Alaska: 29 reindeer put ashore in 1944 by the US Coast Guard; about 6,000 by 1963; 42 after the next two years; food supply and a severe winter; gone by the 1980s. (Wikipedia: St. Matthew Island)
- "Evolutionary suicide": adaptation itself drives a population extinct, for example by destroying its own food; studied mostly with mathematical models, hard to prove in nature. (Wikipedia: Evolutionary suicide)
- Third island live bushes: day 4700 23, day 4715 12, day 4725 0.
