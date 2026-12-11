// "Stickman explainers" style: rich illustrated 2D scenes, cute recurring character, huge slammed words.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, useFonts } from './Toy';
import { loadFont as luckiest } from '@remotion/google-fonts/LuckiestGuy';

const fCap = luckiest('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
const W = 1080, H = 1920, INK = '#1d1410';
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type EBeat = {
  say: string; audio?: string; dur: number; scene: string; word?: string; wordAt?: number; wordColor?: string;
  hero?: { x?: number; y?: number; s?: number; pose?: string; then?: string; at?: number; face?: string; thenFace?: string; flip?: boolean; bumps?: number; phones?: boolean; shiver?: boolean };
  cam?: { z?: number; to?: number; x?: number; y?: number }; t?: number; sfx?: { n: string; at?: number; v?: number }[];
};
export type ExplainerProps = { channel: string; beats: EBeat[]; music?: string; musicVolume?: number };
export const explainerLength = (b: EBeat[]) => Math.max(1, b.reduce((a, s) => a + s.dur, 0));

// ---------- character "Sticko" ----------
const POSES: Record<string, number[]> = { // frontArm, frontElbow, backArm, backElbow, lean
  stand: [16, -12, -16, 12, 0], wave: [150, 30, -16, 12, 0], point: [95, -5, -18, 14, 3], shrug: [70, -105, -70, 105, 0],
  shock: [118, 60, -118, -60, -8], hug: [70, 95, -60, -95, 4], think: [40, 140, -14, 14, -2], cheer: [118, 62, -118, -62, 0],
  look: [60, 70, -16, 12, 8], sing: [40, 150, -40, -150, -4],
};
const rad = (d: number) => (d * Math.PI) / 180;
const seg = (x: number, y: number, a: number, l: number) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l];

const Eye: React.FC<{ x: number; face: string; f: number }> = ({ x, face, f }) => {
  const blink = f % 95 < 3 && !['shock'].includes(face);
  if (blink) return <path d={`M${x - 16} 0 Q${x} 6 ${x + 16} 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  if (face === 'happy') return <path d={`M${x - 15} 4 Q${x} -14 ${x + 15} 4`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  const r = face === 'shock' ? 21 : 17, pr = face === 'shock' ? 7 : 10;
  return <g><ellipse cx={x} cy={-2} rx={r} ry={r * 1.18} fill="#fff" stroke={INK} strokeWidth={5} />
    <ellipse cx={x + 3} cy={1} rx={pr} ry={pr * 1.15} fill={INK} /><circle cx={x + 7} cy={-5} r={4} fill="#fff" /></g>;
};

const Sticko: React.FC<{ h: NonNullable<EBeat['hero']>; f: number; fps: number }> = ({ h, f, fps }) => {
  const sec = f / fps;
  const k = h.then ? ease(clamp01((sec - (h.at ?? 0.5)) * fps / 6)) : 0;
  const A = POSES[h.pose ?? 'stand'] ?? POSES.stand, B = h.then ? POSES[h.then] ?? A : A;
  const shiver = h.shiver ? Math.sin(f * 2.3) * 2.5 : 0;
  const [fa, fe, ba, be, lean0] = A.map((v, i) => lerp(v, B[i], k));
  const sing = (h.then ?? h.pose) === 'sing' ? Math.sin(f / 5) * 6 : 0;
  const lean = lean0 + Math.sin(f / 10) * 1.5 + sing * 0.3;
  const face = h.thenFace && sec >= (h.at ?? 0.5) ? h.thenFace : h.face ?? 'smile';
  const hipY = -150, TORSO = 115, R = 84;
  const [nx, ny] = seg(0, hipY, 180 - lean, TORSO);
  const [hx, hy] = seg(nx, ny, 180 - lean, R + 4);
  const sh = seg(nx, ny, -lean, 16);
  const arm = (a: number, e: number) => { const [ex, ey] = seg(sh[0], sh[1], a - lean + shiver, 62); const [px, py] = seg(ex, ey, a + e - lean + shiver, 58); return { ex, ey, px, py }; };
  const F = arm(fa + sing, fe), Bk = arm(ba - sing, be);
  const leg = (a: number) => { const [kx, ky] = seg(0, hipY, a, 76); const [fx, fy] = seg(kx, ky, a * 0.4, 76); return { kx, ky, fx, fy }; };
  const L1 = leg(9), L2 = leg(-9);
  const limb = (pts: number[][], col: string) => { const d = `M${pts.map((p) => p.join(' ')).join(' L')}`;
    return <><path d={d} stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke={col} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>; };
  const BODY = '#2f6fd6', PANTS = '#29324a', SCARF = '#ff7a2f';
  const mouth = (() => {
    if (face === 'shock') return <ellipse cx={14} cy={38} rx={13} ry={17} fill={INK} />;
    if (face === 'happy') return <path d="M-14 26 Q14 62 42 26 Z" fill={INK} />;
    if (face === 'sad' || face === 'cold') return <path d="M-6 44 Q14 28 34 44" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
    if (face === 'sing') return <ellipse cx={14} cy={36} rx={12} ry={10 + Math.abs(Math.sin(f / 4)) * 6} fill={INK} />;
    return <path d="M-6 30 Q14 48 34 30" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  })();
  const bumps = h.bumps ?? 0;
  return (
    <g transform={`translate(${h.x ?? 540} ${h.y ?? 1500}) scale(${(h.flip ? -1 : 1) * (h.s ?? 1.5)} ${h.s ?? 1.5})`}>
      <ellipse cx={0} cy={4} rx={95} ry={16} fill="rgba(0,0,0,0.22)" />
      {limb([[0, hipY], [L2.kx, L2.ky], [L2.fx, L2.fy]], PANTS)}<ellipse cx={L2.fx + 10} cy={L2.fy - 2} rx={24} ry={12} fill={INK} />
      {limb([[sh[0], sh[1]], [Bk.ex, Bk.ey], [Bk.px, Bk.py]], BODY)}<circle cx={Bk.px} cy={Bk.py} r={12} fill="#fff" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${lean * -1} 0 ${hipY})`}>
        <rect x={-42} y={hipY - TORSO - 6} width={84} height={TORSO + 18} rx={30} fill={BODY} stroke={INK} strokeWidth={8} />
        <rect x={-30} y={hipY - TORSO + 10} width={20} height={TORSO - 20} rx={10} fill="rgba(255,255,255,0.18)" />
        {bumps > 0 && Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-30 + random(`bx${i}`) * 60} cy={hipY - TORSO + 20 + random(`by${i}`) * (TORSO - 30)} r={3.5 * bumps} fill="rgba(255,255,255,0.55)" />)}
      </g>
      {limb([[0, hipY], [L1.kx, L1.ky], [L1.fx, L1.fy]], PANTS)}<ellipse cx={L1.fx + 10} cy={L1.fy - 2} rx={24} ry={12} fill={INK} />
      <g transform={`translate(${hx} ${hy}) rotate(${-lean * 0.5 + shiver * 0.6})`}>
        <defs><radialGradient id="hd" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.7" stopColor="#f2ede4" /><stop offset="1" stopColor="#d9d0c2" /></radialGradient></defs>
        <circle r={R} fill="url(#hd)" stroke={INK} strokeWidth={8} />
        <Eye x={-14} face={face} f={f} /><Eye x={34} face={face} f={f} />
        {face === 'cold' && <><path d="M-34 -30 L2 -22 M22 -22 L58 -30" stroke={INK} strokeWidth={6} strokeLinecap="round" /></>}
        {mouth}
        <ellipse cx={-36} cy={24} rx={12} ry={7} fill="rgba(255,110,110,0.35)" /><ellipse cx={58} cy={24} rx={12} ry={7} fill="rgba(255,110,110,0.35)" />
        {h.phones && <><path d="M-72 0 Q-70 -92 6 -92 Q80 -92 78 0" stroke={INK} strokeWidth={12} fill="none" /><rect x={-90} y={-24} width={30} height={52} rx={12} fill="#e0483e" stroke={INK} strokeWidth={6} /><rect x={66} y={-24} width={30} height={52} rx={12} fill="#e0483e" stroke={INK} strokeWidth={6} /></>}
      </g>
      <path d={`M${nx - 48} ${ny - 4} Q${nx} ${ny + 26} ${nx + 48} ${ny - 4} L${nx + 44} ${ny + 18} Q${nx} ${ny + 40} ${nx - 44} ${ny + 18} Z`} fill={SCARF} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${nx - 24} ${ny + 22} l${-10 + Math.sin(f / 6) * 6} 58 l26 0 l4 -52 Z`} fill={SCARF} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {limb([[sh[0], sh[1]], [F.ex, F.ey], [F.px, F.py]], BODY)}<circle cx={F.px} cy={F.py} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
      {bumps > 0 && Array.from({ length: 8 }).map((_, i) => { const t = 0.15 + i * 0.1; return <circle key={i} cx={lerp(F.ex, F.px, t) + (i % 2 ? 6 : -6)} cy={lerp(F.ey, F.py, t)} r={3 * bumps} fill="#fff" stroke={INK} strokeWidth={1.5} />; })}
    </g>
  );
};

// ---------- scenes ----------
const Snow: React.FC<{ f: number; n?: number; area?: [number, number, number, number] }> = ({ f, n = 40, area = [0, 0, W, H] }) => <g>
  {Array.from({ length: n }).map((_, i) => { const x = area[0] + random(`sx${i}`) * area[2], sp = 1.5 + random(`ss${i}`) * 2.5, y = area[1] + ((random(`sy${i}`) * area[3] + f * sp) % area[3]);
    return <circle key={i} cx={x + Math.sin((f + i * 20) / 20) * 10} cy={y} r={3 + random(`sr${i}`) * 5} fill="#fff" opacity={0.85} />; })}</g>;

const Room: React.FC<{ f: number; cold?: boolean; warm?: number }> = ({ f, cold, warm = 0 }) => <g>
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cold ? '#5b7aa8' : '#7a5a8f'} /><stop offset="1" stopColor={cold ? '#3e5680' : '#4f3a66'} /></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a3c" /><stop offset="1" stopColor="#5e3b27" /></linearGradient>
    <radialGradient id="lampG" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="rgba(255,214,140,0.75)" /><stop offset="1" stopColor="rgba(255,214,140,0)" /></radialGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1838" /><stop offset="1" stopColor="#2e4a86" /></linearGradient>
  </defs>
  <rect width={W} height={H} fill="url(#wall)" />
  {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 130} y={0} width={60} height={1400} fill="rgba(255,255,255,0.035)" />)}
  <g transform="translate(560 330)">
    <rect x={-20} y={-20} width={460} height={560} rx={18} fill="#efe3cf" stroke={INK} strokeWidth={10} />
    <rect width={420} height={520} fill="url(#night)" />
    <circle cx={320} cy={110} r={56} fill="#fff6d8" /><circle cx={300} cy={96} r={56} fill="#203a6e" opacity={0.35} />
    {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={random(`wx${i}`) * 420} cy={random(`wy${i}`) * 300} r={2 + random(`wr${i}`) * 2} fill="#fff" opacity={0.8} />)}
    <path d="M0 430 Q120 380 220 420 Q320 455 420 400 L420 520 L0 520 Z" fill="#e9f1ff" />
    {cold && <Snow f={f} n={22} area={[0, 0, 420, 520]} />}
    <rect x={204} y={0} width={12} height={520} fill="#efe3cf" stroke={INK} strokeWidth={4} /><rect x={0} y={254} width={420} height={12} fill="#efe3cf" stroke={INK} strokeWidth={4} />
  </g>
  <path d="M520 300 Q560 700 500 900 L460 900 Q520 600 480 300 Z" fill="#c9455a" stroke={INK} strokeWidth={7} />
  <path d="M1040 300 Q1000 700 1060 900 L1080 900 L1080 300 Z" fill="#c9455a" stroke={INK} strokeWidth={7} />
  <rect x={0} y={1380} width={W} height={H - 1380} fill="url(#floor)" />
  <line x1={0} y1={1380} x2={W} y2={1380} stroke={INK} strokeWidth={8} />
  {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={0} y1={1460 + i * 90} x2={W} y2={1460 + i * 90} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />)}
  <ellipse cx={540} cy={1600} rx={440} ry={110} fill="#d1495b" stroke={INK} strokeWidth={7} /><ellipse cx={540} cy={1600} rx={360} ry={80} fill="none" stroke="#f2c14e" strokeWidth={8} />
  <g transform="translate(150 980)">
    <rect x={-70} y={300} width={140} height={110} rx={10} fill="#7a4a2c" stroke={INK} strokeWidth={7} />
    <line x1={0} y1={60} x2={0} y2={300} stroke={INK} strokeWidth={10} />
    <path d="M-80 60 L80 60 L50 -40 L-50 -40 Z" fill="#f2c14e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-80 60 L-260 520 L260 520 L80 60 Z" fill="url(#lampG)" opacity={0.55 + warm * 0.3} />
  </g>
  <rect width={W} height={H} fill={cold ? 'rgba(120,170,255,0.08)' : `rgba(255,170,80,${0.06 + warm * 0.06})`} />
</g>;

const Skin: React.FC<{ f: number; up: number }> = ({ f, up }) => <g>
  <defs><linearGradient id="derm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4b9a2" /><stop offset="1" stopColor="#d97b78" /></linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor="rgba(0,0,0,0.45)" /></radialGradient></defs>
  <rect width={W} height={H} fill="#bfe4f7" />
  {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={random(`ax${i}`) * W} cy={150 + random(`ay${i}`) * 500} r={6 + random(`ar${i}`) * 10} fill="#fff" opacity={0.5} />)}
  <path d={`M0 820 Q270 ${800 - up * 40} 540 820 Q810 ${840 - up * 40} 1080 820 L1080 1920 L0 1920 Z`} fill="url(#derm)" stroke={INK} strokeWidth={10} />
  <path d="M0 900 Q270 880 540 900 Q810 920 1080 900" stroke="#c2615f" strokeWidth={8} fill="none" opacity={0.6} />
  {Array.from({ length: 40 }).map((_, i) => <ellipse key={i} cx={random(`cx${i}`) * W} cy={1050 + random(`cy${i}`) * 800} rx={18} ry={12} fill="rgba(255,255,255,0.18)" />)}
  {[260, 540, 820].map((x, i) => {
    const ang = lerp(-58, -4, up) * (i === 1 ? 1 : 1);
    const bump = up * 46;
    return <g key={x}>
      <ellipse cx={x} cy={820 - bump * 0.5} rx={70} ry={bump * 0.6 + 2} fill="#f4b9a2" stroke={INK} strokeWidth={6} />
      <path d={`M${x - 26} 1150 Q${x} 1260 ${x + 26} 1150 L${x + 16} 840 L${x - 16} 840 Z`} fill="#b45a5a" stroke={INK} strokeWidth={6} />
      <g transform={`translate(${x} ${1150}) rotate(${ang})`}><line x1={0} y1={0} x2={0} y2={-640} stroke="#3a2418" strokeWidth={14} strokeLinecap="round" /></g>
      <path d={`M${x + 20} ${1080} Q${x + 110} ${1000 + (1 - up) * 40} ${x + 150} ${900}`} stroke="#e0483e" strokeWidth={22 + up * 10} fill="none" strokeLinecap="round" />
      <path d={`M${x + 20} ${1080} Q${x + 110} ${1000 + (1 - up) * 40} ${x + 150} ${900}`} stroke={INK} strokeWidth={4} fill="none" strokeDasharray="10 14" opacity={0.5} />
    </g>;
  })}
  <rect width={W} height={H} fill="url(#vig)" />
</g>;

const Cat: React.FC<{ f: number; puff: number }> = ({ f, puff }) => {
  const s = 1 + puff * 0.35;
  const spikes = (r: number, n: number, amp: number) => Array.from({ length: n }).map((_, i) => { const a = (i / n) * Math.PI * 2, rr = r + (i % 2 ? amp : -amp * 0.2); return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(' ');
  return <g>
    <defs><radialGradient id="dusk" cx="0.5" cy="0.3" r="0.9"><stop offset="0" stopColor="#ffcf8a" /><stop offset="0.6" stopColor="#e9886a" /><stop offset="1" stopColor="#6d3f6e" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#dusk)" />
    <path d="M0 1300 L1080 1300 L1080 1920 L0 1920 Z" fill="#5b3a52" /><line x1={0} y1={1300} x2={W} y2={1300} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 190 - 20} y={1180} width={150} height={120} fill="#7a4e3a" stroke={INK} strokeWidth={6} />)}
    <g transform={`translate(560 1180) scale(${s})`}>
      <ellipse cx={0} cy={110} rx={200} ry={24} fill="rgba(0,0,0,0.25)" />
      <path d={`M140 20 Q${230 + puff * 40} -90 ${170 + puff * 30} -210`} stroke={INK} strokeWidth={46 + puff * 26} fill="none" strokeLinecap="round" />
      <path d={`M140 20 Q${230 + puff * 40} -90 ${170 + puff * 30} -210`} stroke="#ff9a3c" strokeWidth={30 + puff * 26} fill="none" strokeLinecap="round" />
      <polygon points={spikes(150, 48, 6 + puff * 26)} transform="scale(1.25 0.8)" fill="#ff9a3c" stroke={INK} strokeWidth={6} />
      {[-90, -30, 40, 100].map((x) => <rect key={x} x={x - 18} y={60} width={36} height={60} rx={16} fill="#ff9a3c" stroke={INK} strokeWidth={6} />)}
      <g transform={`translate(-170 ${-90 - puff * 20})`}>
        <polygon points={spikes(92, 36, 4 + puff * 14)} fill="#ff9a3c" stroke={INK} strokeWidth={6} />
        <polygon points="-70,-50 -50,-140 -10,-80" fill="#ff9a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <polygon points="70,-50 50,-140 10,-80" fill="#ff9a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={-32} cy={-8} rx={20} ry={puff > 0.5 ? 24 : 18} fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={-30} cy={-6} rx={8} ry={puff > 0.5 ? 6 : 14} fill={INK} />
        <ellipse cx={32} cy={-8} rx={20} ry={puff > 0.5 ? 24 : 18} fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={34} cy={-6} rx={8} ry={puff > 0.5 ? 6 : 14} fill={INK} />
        <path d="M-8 20 L8 20 L0 30 Z" fill="#e0607a" />
        {puff > 0.5 ? <path d="M-30 46 Q0 24 30 46 Q0 70 -30 46 Z" fill={INK} /> : <path d="M-18 40 Q0 52 18 40" stroke={INK} strokeWidth={5} fill="none" />}
        {[-1, 1].map((d) => [0, 14].map((y) => <line key={`${d}${y}`} x1={d * 44} y1={30 + y} x2={d * 110} y2={20 + y * 1.6} stroke={INK} strokeWidth={4} />))}
      </g>
    </g>
  </g>;
};

const Studio: React.FC<{ f: number; color?: string }> = ({ color = '#ffd56a' }) => <g>
  <defs><radialGradient id="spot" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#fff4d6" /><stop offset="0.55" stopColor={color} /><stop offset="1" stopColor="#c4672f" /></radialGradient></defs>
  <rect width={W} height={H} fill="url(#spot)" />
  {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M540 820 L${540 + Math.cos(i / 16 * Math.PI * 2) * 2000} ${820 + Math.sin(i / 16 * Math.PI * 2) * 2000} L${540 + Math.cos((i + 0.5) / 16 * Math.PI * 2) * 2000} ${820 + Math.sin((i + 0.5) / 16 * Math.PI * 2) * 2000} Z`} fill="rgba(255,255,255,0.12)" />)}
  <ellipse cx={540} cy={1500} rx={420} ry={60} fill="rgba(0,0,0,0.12)" />
</g>;

const Notes: React.FC<{ f: number }> = ({ f }) => <g>
  {Array.from({ length: 9 }).map((_, i) => { const t = ((f + i * 17) % 90) / 90, x = 540 + Math.sin(i * 2.1) * 360 + Math.sin(f / 15 + i) * 30, y = 1100 - t * 800;
    return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(f / 10 + i) * 15}) scale(${1.2 + (i % 3) * 0.3})`} opacity={Math.sin(t * Math.PI)}>
      <ellipse cx={0} cy={30} rx={22} ry={16} fill={INK} transform="rotate(-20 0 30)" /><line x1={18} y1={24} x2={18} y2={-50} stroke={INK} strokeWidth={8} />
      <path d="M18 -50 Q50 -40 44 -10" stroke={INK} strokeWidth={8} fill="none" /></g>; })}
</g>;

// ---------- big slammed word ----------
const Slam: React.FC<{ text: string; color: string; at: number }> = ({ text, color, at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at * fps) return null;
  const p = spring({ frame: f - at * fps, fps, config: { damping: 8, stiffness: 220, mass: 0.6 } });
  const wob = Math.sin((f - at * fps) / 6) * 1.5;
  const ext = Array.from({ length: 10 }).map((_, i) => `0 ${i + 1}px 0 #b8860b`).join(',');
  return <div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [3, 1])}) rotate(${-4 + wob}deg)`, opacity: clamp01(p * 4),
    fontFamily: fCap, fontSize: text.length > 7 ? 170 : 230, color, WebkitTextStroke: '18px #1d1410', paintOrder: 'stroke fill', lineHeight: 1,
    textShadow: `${ext}, 0 14px 0 #1d1410, 0 30px 50px rgba(0,0,0,0.45)` }}>{text}</div>;
};

const Beat: React.FC<{ b: EBeat; first: boolean }> = ({ b, first }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const sec = f / fps;
  const k = clamp01(f / b.dur);
  const z0 = b.cam?.z ?? 1, z1 = b.cam?.to ?? z0 * 1.06;
  const punch = first ? 0 : (1 - spring({ frame: f, fps, config: { damping: 20, stiffness: 200 } })) * 0.1;
  const Z = lerp(z0, z1, ease(k)) * (1 + punch);
  const cx = b.cam?.x ?? 540, cy = b.cam?.y ?? 1000;
  let tx = 540 - cx * Z, ty = 960 - cy * Z; tx = Math.min(0, Math.max(W - W * Z, tx)); ty = Math.min(0, Math.max(H - H * Z, ty));
  const tl = b.t !== undefined ? clamp01((sec - b.t) / 0.5) : 0; // scene animation trigger
  const scene = (() => {
    switch (b.scene) {
      case 'room-cold': return <Room f={f} cold />;
      case 'room': return <Room f={f} warm={tl} />;
      case 'skin': return <Skin f={f} up={ease(tl)} />;
      case 'cat': return <Cat f={f} puff={ease(tl)} />;
      case 'music': return <><Room f={f} warm={1} /><Notes f={f} /></>;
      default: return <Studio f={f} />;
    }
  })();
  return <AbsoluteFill style={{ overflow: 'hidden' }}>
    <div style={{ position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${Z})` }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{scene}{b.hero && <Sticko h={b.hero} f={f} fps={fps} />}</svg>
    </div>
    {b.word && <Slam text={b.word} color={b.wordColor ?? '#ffd23f'} at={b.wordAt ?? 0} />}
    <Captions say={b.say} dur={b.dur} />
    {b.audio && <Audio src={staticFile(b.audio)} />}
    {(b.sfx ?? []).map((s, j) => <Sequence key={j} from={Math.round((s.at ?? 0) * fps)}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={Math.min(0.3, s.v ?? 0.25)} /></Sequence>)}
  </AbsoluteFill>;
};

export const Explainer: React.FC<ExplainerProps> = ({ beats, music, musicVolume = 0.06 }) => {
  useFonts();
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  return <AbsoluteFill style={{ background: '#000' }}>
    {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Beat b={b} first={i === 0} /></Sequence>; })}
    {music && <Audio src={staticFile(music)} loop volume={(fr) => musicVolume * Math.min(1, fr / 15, (durationInFrames - fr) / 20)} />}
  </AbsoluteFill>;
};
