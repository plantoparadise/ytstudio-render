# Facts for lab20261227: Kryptos. One line per fact: number / date / source.
Sources: W = https://en.wikipedia.org/wiki/Kryptos (read 2026-12-24) · CIA = https://www.cia.gov/legacy/headquarters/kryptos-sculpture/ · FAQ = http://www.elonka.com/kryptos/faq.html · EL = https://www.elonka.com/kryptos/ · LET = https://www.elonka.com/kryptos/OpenLetterAug2025.html · SA = https://www.scientificamerican.com/article/a-solution-to-the-cias-kryptos-code-is-found-after-35-years/ · P = https://www.paradigm.xyz/2026/06/kryptos · WP = Washington Post, 19 July 1999 (web.archive.org copy) · W05 = https://www.wired.com/2005/01/questions-for-kryptos-creator/ · W06 = https://www.wired.com/2006/04/typo-confounds-kryptos-sleuths/ · W13a = https://www.wired.com/2013/06/analyst-who-cracked-kryptos/ · W13b = https://www.wired.com/2013/07/nsa-cracked-kryptos-before-cia/ · W14 = https://www.wired.com/2014/11/second-kryptos-clue/ · CNN = https://edition.cnn.com/2020/07/25/us/kryptos-secret-message-code-trnd/index.html

## Sculpture
- Kryptos, by American artist Jim Sanborn, stands at CIA headquarters in Langley, Virginia; dedicated 3 November 1990. (W, CIA)
- Kryptos is Greek for "hidden". (W, CIA)
- A curved S-shaped copper screen like paper coming out of a printer, a piece of petrified wood, a pool of water; in the courtyard outside the cafeteria. (W, CIA)
- CIA chose Sanborn in November 1988; commission 250,000 dollars. (CIA, W)
- About 1,800 letters cut into the copper; "I cut with jigsaws, by hand, almost 2,000 letters" (Sanborn). (W06, CNN)
- Left side: 869 characters = 865 letters and 4 question marks. Right side: an alphabet table (keyed Vigenere tableau). (W)
- Four messages; the first three solved; the fourth, 97 characters, unsolved. (W, CIA, EL)
- Sanborn worked four months with retiring CIA cryptographer Ed Scheidt, chairman of the Cryptographic Center, called "The Wizard of Codes" by director William Webster. (CIA, WP)
- Scheidt: intended it to be solved in five to ten years; difficulty about nine out of ten. (W, WP)
- Sanborn had to give the CIA director, William Webster, an envelope with the solution, sealed with wax, at the dedication. (W05)
- Sanborn (2005): "I definitely didn't give him the last section." Interviewer: "But he thinks you did give him the solution." Sanborn: "That's his problem!" (W05)
- Scheidt said "I saved the best for last." (WP)

## Solvers
- NSA analysts solved parts 1 to 3; three parts cracked by June 1993; kept quiet. (W, W13b)
- CIA analyst David Stein solved parts 1 to 3 in 1998 with pencil and paper, about 400 hours of lunch breaks. (W13a, W14)
- California computer scientist Jim Gillogly announced the same three in 1999, using a Pentium II. (W13a)
- Scheidt to Stein after his briefing: "the solution is correct, but you didn't do it in the way I intended you to do it." (WP, as told by Stein)
- Stein (1999): "Even if it's solved, I won't look." (WP)

## Methods and texts (all decodings computed by cipher.py from ciphertext.txt)
- Parts 1 and 2: Vigenere with the alphabet KRYPTOSABCDEFGHIJLMNQUVWXZ; keys PALIMPSEST (part 1) and ABSCISSA (part 2). (W)
- Part 1: "Between subtle shading and the absence of light lies the nuance of iqlusion." 63 letters. Sanborn says the misspellings are deliberate. (W, FAQ)
- A palimpsest is a manuscript page scraped or washed clean and reused. (https://en.wikipedia.org/wiki/Palimpsest) "Abscissa" is only used here as the key word; the graph picture shows its ordinary meaning, the x coordinate. (https://en.wikipedia.org/wiki/Abscissa_and_ordinate)
- Part 2 includes: "It was totally invisible. How's that possible? They used the earth's magnetic field ... undergruund ... Does Langley know about this? They should, it's buried out there somewhere. Who knows the exact location? Only WW." and coordinates 38 57 6.5 N, 77 8 44 W. (W)
- Coordinates point about 174 feet southeast of the sculpture. (W)
- WW is William Webster (Sanborn, 2005). (W05, FAQ)
- Part 3 is a transposition: the same letters in a new order; it paraphrases Howard Carter opening Tutankhamun's tomb, 26 November 1922: "Slowly, desparatly slowly ... I made a tiny breach ... I inserted the candle and peered in ... Can you see anything?" (W, WP)
- In 2006 Sanborn said he had left one letter off part 2 "for aesthetic reasons"; the end read "ID by rows" but should read "X layer two". (W, W06)

## Part 4 clues
- Sanborn's released words, by position in the 97: EAST 22-25 (2020), NORTHEAST 26-34 (January 2020), BERLIN 64-69 (November 2010), CLOCK 70-74 (November 2014). 24 letters. (W, W14)
- The 74th letter is K in both cipher and plain text. (W)
- Sanborn: "You'd better delve into that particular clock"; "there are several really interesting clocks in Berlin"; in 2025 he confirmed it is the World Clock. (W)
- The Berlin Clock (set theory clock) tells time with coloured lamps. (W14)
- Sanborn (2020): "I have one individual who contacts me once a week at exactly the same second, I think it's Tuesdays at 8:23 in the morning, with a decrypt" for two and a half years. (CNN)
- cipher.py: the key letters a plain Vigenere would need for the four clues are not words.

## Auction and discovery
- 14 August 2025: Sanborn announces he will auction the part 4 answer on his 80th birthday, 20 November. (W, LET)
- His letter: "I no longer have the physical, mental, or financial resources ..."; "Power resides with a secret, not without it." (LET)
- His letter says AI is responsible for "a flood of meaningless decrypts". (LET)
- Estimate 300,000 to 500,000 dollars; auction house RR Auction, Boston. (W)
- Journalists Jarett Kobek and Richard Byrne noticed in the auction listing that Sanborn's coding charts were at the Smithsonian; Byrne photographed the papers; Kobek later realised they included taped-together scraps with the plain text, including BERLIN CLOCK and EAST NORTHEAST. (SA)
- On 3 September 2025 Sanborn received their e-mail with the full text. He confirmed it, explaining he had included the scraps by mistake while compiling documents during cancer treatment years earlier. (SA, W)
- They did not break the code; they do not have the method. (SA)
- Sanborn asked the Smithsonian to seal the files for 50 years, until 2075; it did. (W, SA)
- They were asked to sign non-disclosure agreements and refused; they say auction house lawyers threatened legal action. They told the New York Times they have no intention of releasing the text. (W, SA)
- Elonka Dunin: "One thing is to have the words. It's another to have the method." And: people who can't show the method "just get booed out of the room." (SA)
- The archive sold for 962,500 dollars, 20 November 2025. (W)
- June 2026: the firm Paradigm says it was the anonymous winner. (W, P)
- Paradigm: they did not want to "ruin the mystery even for ourselves"; a system checks guesses without anyone, including them, seeing the answer; Sanborn typed it into a computer, the laptop was wiped. 1 dollar per guess. Ten new puzzles with 1,000 dollar prizes. (P)
- Sanborn also provided another 97-character puzzle, K5, made at the same time; Paradigm plans to release it. (P) Sanborn: "even when K4 has been solved, its riddle will persist as K5." (LET)
- Part 4 still unsolved (P, June 2026; W and EL read 2026-12-24 give no public solution).
- Sanborn was born 14 November 1945 (https://en.wikipedia.org/wiki/Jim_Sanborn); his letter says the sale coincides with his 80th birthday (LET). The script only says he is "nearly eighty" before the sale and "now eighty" at it.
- "Another one. You know how to read row P now": refers to the lesson in the video, not a claim about part 5's method.

## Title and thumbnail trials
Moments considered: the writers' e-mail holding the answer (chosen); the archive box; the 962,500 dollar sale of an unread secret; the sculptor's left-out letter; the director's envelope that lacked the last answer.
A (chosen): "Nobody Could Crack His CIA Code. Then He Made One Mistake." + DON'T READ THAT!
B: "He Sold a CIA Secret for $962,500. The Buyer Won't Read It." + OPEN IT!
C: "The CIA Couldn't Break It. Then Two Strangers Opened a Box." + IN THERE?!
