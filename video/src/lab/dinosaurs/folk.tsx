// People (Nora, Dale, the vet, townsfolk) and the pigeon. A person is ~320 units tall, feet at (0,0), facing right.
import React from 'react';
import { Face, Mood, mix, pop } from '../../atlas/Atlas';
import { INK, P, limb } from './rex';

export type Kind = 'nora' | 'dale' | 'vet' | 'chief' | 'man' | 'woman' | 'kid';
const LOOK: Record<Kind, { skin: string; top: string; low: string; hair: string; w: number; h: number; shoe: string }> = {
  nora: { skin: '#e9b48e', top: '#f4b62e', low: '#35476b', hair: '#5a3524', w: 46, h: 1, shoe: '#4a2f28' },
  dale: { skin: '#f0bfa0', top: '#7b9c74', low: '#8a6f52', hair: '#9a948c', w: 62, h: 1.02, shoe: '#3c2a22' },
  vet: { skin: '#a86f4c', top: '#f3f1ea', low: '#3e6f73', hair: '#2a1a17', w: 44, h: 1.03, shoe: '#2d3440' },
  chief: { skin: '#d9a070', top: '#3b5b8c', low: '#2b3a55', hair: '#3a2a20', w: 58, h: 1.04, shoe: '#1d1d24' },
  man: { skin: '#c98d66', top: '#b4544a', low: '#4a4f63', hair: '#33211a', w: 50, h: 0.98, shoe: '#33241e' },
  woman: { skin: '#f2c3a2', top: '#7a5f9e', low: '#50607a', hair: '#c9822f', w: 42, h: 0.96, shoe: '#4a2f3a' },
  kid: { skin: '#e3a983', top: '#3f9fb5', low: '#4f5b76', hair: '#6d3f22', w: 36, h: 0.66, shoe: '#c0483a' },
};
export type ManProps = { k: Kind; mood?: Mood; talk?: number; t: number; look?: P; walk?: number | null; handR?: P; handL?: P; hold?: React.ReactNode; holdL?: React.ReactNode; sit?: boolean; px?: number; lean?: number; /** the front arm is drawn elsewhere (it is in the mouth) */ noArm?: boolean };

const elbow = (s: P, h: P, l: number, bend: number): P => {
  const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.min(Math.hypot(dx, dy), l * 2 - 1), a = Math.atan2(dy, dx), th = Math.acos(Math.max(-1, Math.min(1, d / (2 * l))));
  return [s[0] + Math.cos(a + th * bend) * l, s[1] + Math.sin(a + th * bend) * l];
};

export const Man: React.FC<ManProps> = ({ k, mood = 'happy', talk = 0, t, look = [0.3, 0], walk = null, handR, handL, hold, holdL, sit, lean = 0, noArm }) => {
  const L = LOOK[k], w = L.w, kid = k === 'kid', breathe = Math.sin(t / 16) * 1.6, step = walk === null ? 0 : walk * Math.PI * 2, bob = walk === null ? 0 : -Math.abs(Math.sin(step)) * 7;
  const hipY = sit ? -70 : -112, sh = hipY - 92 + breathe + bob;
  const foot = (s: number): P => (sit ? [s * 14 + 52, 0] : walk === null ? [s * w * 0.42, 0] : [Math.sin(step + (s > 0 ? Math.PI : 0)) * 44, -Math.max(0, Math.cos(step + (s > 0 ? Math.PI : 0))) * 20]);
  const leg = (s: number) => { const f = foot(s), h: P = [s * w * 0.3, hipY + bob], kn: P = sit ? [h[0] + 56, hipY + 4] : [(h[0] + f[0]) / 2 + (walk === null ? 0 : 8), (h[1] + f[1]) / 2];
    return <g key={s}><path d={limb(h, kn, 17, 13)} fill={s < 0 ? mix(L.low, INK, 0.25) : L.low} stroke={INK} strokeWidth={5} /><path d={limb(kn, [f[0], f[1] - 10], 13, 10)} fill={s < 0 ? mix(L.low, INK, 0.25) : L.low} stroke={INK} strokeWidth={5} />
      <path d={`M${f[0] - 14},${f[1]}Q${f[0] - 14},${f[1] - 18} ${f[0] + 4},${f[1] - 16}Q${f[0] + 28},${f[1] - 12} ${f[0] + 27},${f[1]}Z`} fill={L.shoe} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>; };
  const arm = (s: number, target: P | undefined, thing: React.ReactNode) => {
    const from: P = [s * (w - 6), sh + 14], sw = walk === null ? Math.sin(t / 23 + s) * 3 : Math.sin(step + (s > 0 ? 0 : Math.PI)) * 30;
    const h: P = target ?? [s * (w + 14) + sw, sh + 100], e = elbow(from, h, 58, h[0] >= from[0] ? 1 : -1), col = s < 0 ? mix(L.top, INK, 0.18) : L.top;
    return <g><path d={limb(from, e, 15, 11)} fill={col} stroke={INK} strokeWidth={5} /><path d={limb(e, h, 11, 8.5)} fill={col} stroke={INK} strokeWidth={5} />{thing && <g transform={`translate(${h[0]},${h[1]})`}>{thing}</g>}<circle cx={h[0]} cy={h[1]} r={11} fill={L.skin} stroke={INK} strokeWidth={4.5} /></g>;
  };
  const hy = sh - 52 + talk * -3, tilt = Math.sin(t / 27) * 2 + talk * Math.sin(t / 5) * 3;
  const bt = (t + (k.length * 37)) % 96, blink = bt < 6 ? 1 - Math.abs(bt - 3) / 3 : 0;
  return <g transform={`scale(${L.h}) rotate(${lean})`}>
    {arm(-1, handL, holdL)}
    {leg(-1)}{leg(1)}
    <path d={`M${-w},${sh + 22}Q${-w},${sh} ${-w * 0.45},${sh - 4}L${w * 0.45},${sh - 4}Q${w},${sh} ${w},${sh + 22}L${w * (k === 'dale' ? 1.06 : 0.82)},${hipY + 14 + bob}Q0,${hipY + 24 + bob} ${-w * (k === 'dale' ? 0.96 : 0.82)},${hipY + 14 + bob}Z`} fill={L.top} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d={`M${-w + 6},${sh + 26}L${-w * 0.7},${hipY + 6 + bob}`} stroke={mix(L.top, INK, 0.3)} strokeWidth={9} strokeLinecap="round" opacity={0.55} />
    {k === 'nora' && <><path d={`M-14,${sh - 3}L0,${sh + 26}L14,${sh - 3}Z`} fill="#fff6e6" stroke={INK} strokeWidth={4} />{[40, 60, 80].map((y) => <circle key={y} cx={0} cy={sh + y} r={4.5} fill="#8a5a14" />)}<path d={`M18,${sh + 36}h20v13h-20z`} fill="#fff6e6" stroke={INK} strokeWidth={3} /></>}
    {k === 'dale' && <><path d={`M-20,${sh - 3}L0,${sh + 20}L20,${sh - 3}`} fill="none" stroke={INK} strokeWidth={5} /><path d={`M${-w * 0.9},${hipY - 4 + bob}H${w}`} stroke="#4a3322" strokeWidth={11} /></>}
    {k === 'vet' && <><path d={`M-16,${sh - 2}L0,${sh + 34}L16,${sh - 2}Z`} fill="#3e8f93" stroke={INK} strokeWidth={4} /><path d={`M-18,${sh + 2}Q-34,${sh + 60} -6,${sh + 62}Q22,${sh + 60} 18,${sh + 2}`} fill="none" stroke="#39414f" strokeWidth={6} /><circle cx={-6} cy={sh + 66} r={9} fill="#b9c2cc" stroke={INK} strokeWidth={3} /></>}
    {k === 'chief' && <path d={`M-24,${sh + 34}l6,-10l6,10l-3,11h-7z`} fill="#ffd34d" stroke={INK} strokeWidth={3} />}
    <path d={`M-10,${sh - 2}V${sh - 20}H10V${sh - 2}`} fill={L.skin} stroke={INK} strokeWidth={4} />
    <g transform={`translate(0,${hy}) rotate(${tilt}) scale(${kid ? 1.12 : 1})`}>
      {(k === 'nora' || k === 'woman') && <circle cx={k === 'nora' ? -36 : -40} cy={k === 'nora' ? -38 : 14} r={k === 'nora' ? 24 : 28} fill={L.hair} stroke={INK} strokeWidth={5} />}
      {k === 'vet' && <circle cy={-12} r={66} fill={L.hair} stroke={INK} strokeWidth={5} />}
      <ellipse rx={52} ry={56} fill={L.skin} stroke={INK} strokeWidth={5.5} />
      <ellipse cx={-48} cy={4} rx={9} ry={13} fill={L.skin} stroke={INK} strokeWidth={4} />
      <g transform="translate(7,8) scale(0.82)"><Face mood={mood} look={look} talk={talk} blink={blink} skin={L.skin} f={t} /></g>
      {k === 'nora' && <path d="M-53,6Q-62,-54 2,-60Q50,-62 56,-18Q34,-42 12,-36Q-20,-30 -34,-38Q-44,-24 -45,6Z" fill={L.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      {k === 'woman' && <path d="M-52,20Q-66,-56 0,-62Q62,-60 54,-6Q36,-40 6,-40Q-34,-38 -38,-10Z" fill={L.hair} stroke={INK} strokeWidth={5} />}
      {k === 'vet' && <path d="M-50,-18Q-34,-62 8,-60Q48,-56 53,-18Q30,-42 2,-40Q-28,-42 -50,-18Z" fill={L.hair} />}
      {k === 'dale' && <><path d="M-52,4Q-60,-34 -30,-48Q-38,-26 -40,4Z M46,-30Q58,-16 52,6L42,-6Z" fill={L.hair} stroke={INK} strokeWidth={4} /><path d="M-6,-54q8,-16 14,-2q6,-12 12,2" fill="none" stroke={L.hair} strokeWidth={4} /><path d="M-18,28Q8,14 34,28Q40,38 24,36Q10,30 8,30Q-4,40 -20,36Q-26,30 -18,28Z" fill={L.hair} stroke={INK} strokeWidth={3.5} transform={`translate(0,${-talk * 3})`} /></>}
      {k === 'chief' && <><path d="M-52,-24Q-46,-70 4,-68Q52,-68 56,-26Z" fill="#2c4470" stroke={INK} strokeWidth={5} /><path d="M-52,-28H70q4,10 -12,12H-52Z" fill="#1d2c4a" stroke={INK} strokeWidth={5} /><circle cx={6} cy={-46} r={8} fill="#ffd34d" stroke={INK} strokeWidth={3} /></>}
      {(k === 'man' || k === 'kid') && <path d="M-52,-2Q-62,-60 4,-62Q56,-60 54,-18Q30,-40 -4,-34Q-36,-32 -40,2Z" fill={L.hair} stroke={INK} strokeWidth={5} />}
    </g>
    {!noArm && arm(1, handR, hold)}
  </g>;
};

/** The pigeon: the real villain. About 100 units long, feet at (0,0), facing right. */
export const Pigeon: React.FC<{ t: number; fly?: boolean; peck?: boolean; stare?: boolean; sick?: boolean }> = ({ t, fly, peck, stare }) => {
  const bobT = (t % 24) / 24, head = fly || stare ? 0 : bobT < 0.5 ? bobT * 16 : (1 - bobT) * 16, down = peck ? Math.max(0, Math.sin(t / 4)) * 34 : 0, flap = fly ? Math.sin(t * 0.9) * 46 : 0;
  return <g stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
    {!fly && <path d="M-6,-18L-8,0m-8,0h16M14,-18L14,0m-6,0h17" stroke="#e2735f" strokeWidth={5} strokeLinecap="round" fill="none" />}
    <path d="M-30,-40L-66,-30L-60,-20L-24,-24Z" fill="#59657c" />
    <path d="M-34,-44Q-20,-70 14,-62Q44,-54 40,-34Q30,-12 2,-16Q-28,-18 -34,-44Z" fill="#8d99ad" />
    <g transform={`translate(${head + down * 0.5},${down})`}>
      <path d="M14,-56Q14,-92 36,-94Q58,-92 54,-72Q50,-60 40,-44Q26,-44 14,-56Z" fill="#6f7b93" />
      <path d="M19,-60q12,8 27,3l-3,9q-14,5 -23,-3z" fill="#5f9d86" stroke="none" />
      <path d="M22,-53q9,6 20,2l-3,7q-9,3 -15,-2z" fill="#8a5f9c" stroke="none" />
      <circle cx={41} cy={-78} r={stare ? 9 : 7} fill="#ff8a3d" /><circle cx={42} cy={-78} r={stare ? 3 : 3.4} fill={INK} stroke="none" />
      {stare && <path d="M29,-92L53,-84" strokeWidth={5} />}
      <path d="M53,-76L68,-69L52,-66Z" fill="#3d3a44" /><ellipse cx={55} cy={-75} rx={5} ry={3.4} fill="#efeae2" />
    </g>
    <g transform={`rotate(${flap} 4 -46)`}><path d={fly ? 'M12,-48Q-10,-100 -52,-112Q-40,-84 -48,-80Q-28,-66 -36,-58Q-12,-40 12,-48Z' : 'M16,-50Q-6,-60 -48,-32Q-20,-24 6,-30Q22,-36 16,-50Z'} fill="#a9b4c6" /><path d={fly ? 'M-18,-78L-38,-90M-12,-64L-30,-72' : 'M-22,-40L-34,-27M-8,-40L-20,-27'} stroke="#2e3647" strokeWidth={6} /></g>
  </g>;
};
export const popIn = pop;
