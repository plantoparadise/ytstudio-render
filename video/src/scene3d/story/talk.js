// Natural talking: the expression (eyes, brows) stays, only the mouth moves, one open-close per syllable of the real voice.
//   const mouth = makeMouth(timings);
//   king.face('angry', mouth(t), t)                 titans: expression, mouth 0..1, time (blinks)
//   pal.setFace(talkFace('worried', mouth(t)))      avatarKit characters (farmer, townsfolk)
// mouth(t) is -1 when nobody talks (then the expression's own mouth shows). Pass a segment index to listen to one line only: mouth(t, i).
const syllables = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length);

export function makeMouth(timings) {
  const W = timings?.words || [], T = timings?.times || [], SEG = timings?.segments || [];
  return (t, i = -1) => {
    for (let k = 0; k < W.length; k++) {
      const [a, b] = T[k]; if (i >= 0 && SEG[i] && (a < SEG[i].t0 - 0.01 || a >= SEG[i].t1)) continue;
      const next = T[k + 1] && T[k + 1][0] - b < 0.3 ? T[k + 1][0] : b + 0.08; // short gaps between words: lips stay together, no jump back
      if (t < a - 0.04 || t >= next) continue;
      if (t > b) return 0;
      const n = syllables(W[k]), u = Math.max(0, Math.min(1, (t - a + 0.04) / (b - a + 0.04))), s = Math.abs(Math.sin(Math.PI * n * u)), v = 0.62 + 0.38 * Math.abs(Math.sin(k * 2.4 + Math.floor(u * n) * 1.7));
      return Math.pow(s, 0.75) * v;
    }
    return -1;
  };
}
export const talkFace = (expression, open) => (open < 0 ? expression : `${expression}@${Math.round(Math.max(0, Math.min(1, open)) * 5)}`);

// Short lines laid over the picture ("calls" in the plan): the mouth follows the loudness of the real voice, the expression never changes.
//   const lips = callMouth(timings);  pal.setFace(talkFace('panic', lips(t)))        -1 = not talking
export function callMouth(timings) {
  const C = timings?.calls || [];
  return (t) => {
    for (const [t0, amp, first] of C) {
      const k = Math.floor((t - t0) * 30 + 1e-3); if (k < first - 1 || k >= amp.length) continue;
      const v = Math.max(amp[k] ?? 0, ((amp[k - 1] ?? 0) + (amp[k + 1] ?? 0)) / 2); return v < 0.12 ? 0 : 0.25 + 0.75 * Math.pow(v, 0.8);
    }
    return -1;
  };
}
