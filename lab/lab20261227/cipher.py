"""Every decoding shown in the video is computed here from ciphertext.txt. Run: python3 cipher.py"""
import collections, os
HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [l.strip() for l in open(os.path.join(HERE, "ciphertext.txt")) if l.strip() and not l.startswith("#")]
ALL = "".join(LINES)
A = "KRYPTOSABCDEFGHIJLMNQUVWXZ"          # the keyed alphabet cut into the right half of the sculpture

def vig(c, key, sign=-1):
    out, k = [], 0
    for ch in c:
        if ch == "?": out.append("?"); continue
        out.append(A[(A.index(ch) + sign * A.index(key[k % len(key)])) % 26]); k += 1
    return "".join(out)

K1 = ALL[:63]
k2a = ALL.index("VFPJUDE"); k3a = ALL.index("ENDYAHR"); k4a = ALL.index("OBKR")
K2 = ALL[k2a:k3a]; K3 = ALL[k3a:k4a]; K4 = ALL[k4a:]
P1 = vig(K1, "PALIMPSEST"); P2 = vig(K2, "ABSCISSA")
# Sanborn's 2006 correction: one letter was left off the last line of passage 2. Put the X back (encrypted), decode again.
tail = P2.index("IDBYROWS"); fixed_plain = P2[:tail].replace("?", "") 
def fixed():
    letters = K2.replace("?", ""); plain = P2.replace("?", ""); i = plain.index("IDBYROWS") 
    x = vig("X", "ABSCISSA"[i % 8], +1)
    return x, vig(letters[:i] + x + letters[i:], "ABSCISSA")
X_LETTER, P2FIX = fixed()

# passage 3 is a transposition: same letters, new seats
K3L = K3.replace("?", "")
P3 = "".join(K3L[(192 * (i + 1)) % 337 - 1] for i in range(len(K3L)))

CLUES = [(22, "EAST"), (26, "NORTHEAST"), (64, "BERLIN"), (70, "CLOCK")]   # 1-based positions in K4
def keystream(start, plain):
    """Which key letters would a plain Vigenere on the Kryptos alphabet need to turn these K4 letters into the clue?"""
    c = K4[start - 1:start - 1 + len(plain)]
    return "".join(A[(A.index(x) - A.index(p)) % 26] for x, p in zip(c, plain))

if __name__ == "__main__":
    print("lengths", len(K1), len(K2), len(K3), len(K4), "K4 =", K4)
    print("K1", K1); print("  ", P1)
    print("K2 starts", K2[:12], "->", P2[:12]); print("  ", P2)
    print("missing letter put back:", X_LETTER, "->", P2FIX[-14:])
    print("K3", P3)
    assert P1.startswith("BETWEENSUBTLESHADING") and P1.endswith("IQLUSION")
    assert P2FIX.endswith("XLAYERTWO") and "UNDERGRUUND" in P2
    assert P3.startswith("SLOWLYDESPARATLYSLOWLY") and collections.Counter(P3) == collections.Counter(K3L)
    print("first word, letter by letter (cipher, key, rows in alphabet, plain):")
    for c, k, p in zip(K1[:7], "PALIMPS", P1[:7]):
        print("  ", c, k, "row starts", k, "| found at column", (A.index(c) - A.index(k)) % 26 + 1, "->", p)
    for i, ch in enumerate("SLOWLY"): print("  K3", ch, "sits at seat", (192 * (i + 1)) % 337, "of", len(K3L))
    total = 0
    for s, p in CLUES:
        c = K4[s - 1:s - 1 + len(p)]; total += len(p)
        print("K4", s, c, "=", p, "| key it would need:", keystream(s, p))
    print("letters given away:", total, "of", len(K4))
    print("K4 letter 74:", K4[73])
    print("letters in K1..K4 with ?:", len(ALL), "letters only:", len(ALL.replace('?', '')))
