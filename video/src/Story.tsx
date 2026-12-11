// Cartoon story Shorts: stick-figure cast acting out each beat on drawn sets.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as luckiest } from '@remotion/google-fonts/LuckiestGuy';
import { loadFont as marker } from '@remotion/google-fonts/PermanentMarker';
import { THEMES } from './theme';

const fCap = luckiest('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
const fHand = marker('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
const INK = '#1a1714';
const W = 1080, H = 1920, GROUND = 1360;

export type Look = {
  shirt?: string; pants?: string; skin?: string; hair?: 'slick' | 'spiky' | 'bob' | 'none'; hairColor?: string;
  glasses?: boolean; shades?: boolean; tie?: string; hat?: 'fedora' | 'cap'; hatColor?: string;
  hold?: 'paper' | 'clipboard' | 'magnifier' | 'briefcase' | 'phone';
};
export type Actor = {
  id: string; x: number; y?: number; s?: number; pose?: string; then?: string; at?: number; face?: string; thenFace?: string;
  to?: number; moveAt?: number; moveEnd?: number; flip?: boolean; talk?: boolean; mark?: '!' | '?' | 'sweat' | 'anger'; markAt?: number;
  hideAt?: number; enter?: 'pop' | 'slide' | 'none'; look?: Partial<Look>;
};
export type Prop = { type: string; x?: number; y?: number; s?: number; at?: number; anim?: string; text?: string; color?: string; rot?: number; end?: number };
export type Beat = {
  say: string; audio?: string; dur: number; set: string; cam?: { z?: number; to?: number; x?: number; y?: number };
  shake?: number; actors?: Actor[]; props?: Prop[]; fx?: string[]; head?: string; sfx?: { n: string; at?: number; v?: number }[];
};
export type StoryProps = { channel: string; cast: Record<string, Look>; beats: Beat[]; music?: string; musicVolume?: number };

export const storyLength = (b: Beat[]) => Math.max(1, b.reduce((a, s) => a + s.dur, 0));

// ---------- helpers ----------
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, sec: f / fps }; };
const pop = (f: number, fps: number, at = 0, damping = 9) => spring({ frame: f - at * fps, fps, config: { damping, stiffness: 180, mass: 0.6 } });

// ---------- poses: [frontArm, frontElbow, backArm, backElbow, frontHip, frontKnee, backHip, backKnee, lean] ----------
const POSES: Record<string, number[]> = {
  stand: [14, -10, -14, 10, 6, 0, -6, 0, 0],
  point: [96, -4, -16, 12, 8, 0, -8, 0, 4],
  angry: [100, -10, -30, -60, 14, 0, -10, 0, 8],
  shock: [100, 58, -100, -58, 16, 0, -16, 0, -10],
  cheer: [108, 62, -108, -62, 12, 0, -12, 0, 0],
  hold: [62, 58, 48, 66, 6, 0, -6, 0, 4],
  hug: [70, 80, 60, 90, 6, 0, -6, 0, 6],
  think: [30, 150, -12, 14, 6, 0, -6, 0, -2],
  sneak: [70, 80, -40, 70, 34, -60, -26, -30, 22],
  shrug: [70, -110, -70, 110, 6, 0, -6, 0, 0],
  scared: [30, 120, -20, 110, 18, -20, -18, -20, -12],
  sit: [64, 52, 52, 62, 86, -86, 80, -80, 0],
  smug: [30, 120, -30, -120, 10, 0, -10, 0, -4],
};

function poseAngles(name: string, f: number): number[] {
  if (name === 'walk' || name === 'run') {
    const run = name === 'run';
    const ph = f * (run ? 0.55 : 0.32);
    const s = Math.sin(ph), c = Math.sin(ph + Math.PI);
    const A = run ? 62 : 30, L = run ? 46 : 26;
    return [A * s, run ? 85 : 10, A * c, run ? 85 : 10,
      L * c, -Math.max(0, -c) * (run ? 80 : 40) - 6, L * s, -Math.max(0, -s) * (run ? 80 : 40) - 6, run ? 16 : 4];
  }
  return POSES[name] ?? POSES.stand;
}

const rad = (d: number) => (d * Math.PI) / 180;
const seg = (x: number, y: number, ang: number, len: number) => [x + Math.sin(rad(ang)) * len, y + Math.cos(rad(ang)) * len];

// ---------- face ----------
const Face: React.FC<{ face: string; f: number; talk?: boolean; look: Look }> = ({ face, f, talk, look }) => {
  const blink = f % 97 < 3 && !['shock', 'scared'].includes(face);
  const ex = [-2, 22]; // eye x (facing right: eyes shifted forward)
  const wide = face === 'shock' || face === 'scared';
  const eyes = ex.map((x, i) => {
    if (blink) return <line key={i} x1={x - 7} y1={-6} x2={x + 7} y2={-6} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    if (face === 'grin' || face === 'cheer') return <path key={i} d={`M${x - 8} -3 Q${x} -15 ${x + 8} -3`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    if (face === 'smug') return <line key={i} x1={x - 8} y1={-5} x2={x + 8} y2={-7} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    if (wide) return <g key={i}><circle cx={x} cy={-7} r={11} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={x + 2} cy={-7} r={4.5} fill={INK} /></g>;
    return <ellipse key={i} cx={x} cy={-6} rx={5} ry={6.5} fill={INK} />;
  });
  const brows = face === 'angry' ? <>
    <line x1={-12} y1={-24} x2={6} y2={-16} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <line x1={12} y1={-16} x2={32} y2={-24} stroke={INK} strokeWidth={5} strokeLinecap="round" /></>
    : (face === 'sad' || face === 'scared') ? <>
      <line x1={-12} y1={-20} x2={6} y2={-27} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={14} y1={-27} x2={32} y2={-20} stroke={INK} strokeWidth={5} strokeLinecap="round" /></> : null;
  const open = talk && Math.floor(f / 3) % 2 === 0;
  let mouth: React.ReactNode;
  if (open) mouth = <ellipse cx={10} cy={17} rx={8} ry={7} fill={INK} />;
  else if (face === 'grin' || face === 'cheer') mouth = <path d="M-6 10 Q10 32 28 10 Z" fill={INK} />;
  else if (wide) mouth = <ellipse cx={10} cy={20} rx={8} ry={11} fill={INK} />;
  else if (face === 'angry' || face === 'sad') mouth = <path d="M-2 22 Q10 12 22 22" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
  else if (face === 'smug') mouth = <path d="M0 16 Q14 20 26 8" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
  else if (face === 'neutral') mouth = <line x1={2} y1={17} x2={20} y2={17} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
  else mouth = <path d="M-2 12 Q10 24 22 12" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
  return <g>
    {eyes}{brows}{mouth}
    {look.glasses && <g fill="none" stroke={INK} strokeWidth={3.5}><circle cx={-2} cy={-6} r={12} /><circle cx={22} cy={-6} r={12} /><line x1={10} y1={-7} x2={10} y2={-7} /><path d="M-14 -8 L-36 -12" /></g>}
    {look.shades && <g><rect x={-16} y={-16} width={26} height={17} rx={6} fill={INK} /><rect x={12} y={-16} width={26} height={17} rx={6} fill={INK} /><line x1={-16} y1={-12} x2={-38} y2={-14} stroke={INK} strokeWidth={4} /></g>}
  </g>;
};

// ---------- hand-held items ----------
const Held: React.FC<{ kind: string }> = ({ kind }) => {
  if (kind === 'paper') return <g transform="rotate(-8) translate(-10,-70)"><rect width={90} height={110} fill="#fbf8f0" stroke={INK} strokeWidth={5} />
    <rect x={10} y={10} width={70} height={14} fill={INK} />{[34, 48, 62, 76, 90].map((y) => <line key={y} x1={10} y1={y} x2={80} y2={y} stroke="#999" strokeWidth={5} />)}</g>;
  if (kind === 'clipboard') return <g transform="rotate(10) translate(-20,-80)"><rect width={80} height={105} rx={6} fill="#c9935a" stroke={INK} strokeWidth={5} />
    <rect x={10} y={14} width={60} height={82} fill="#fff" stroke={INK} strokeWidth={3} /><rect x={26} y={-6} width={28} height={16} rx={4} fill="#888" stroke={INK} strokeWidth={4} />
    {[30, 46, 62, 78].map((y) => <line key={y} x1={18} y1={y} x2={62} y2={y} stroke="#999" strokeWidth={4} />)}</g>;
  if (kind === 'magnifier') return <g transform="rotate(-35)"><line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <circle cx={0} cy={-88} r={38} fill="rgba(190,230,255,0.55)" stroke={INK} strokeWidth={8} /><path d="M-18 -100 Q-10 -114 6 -116" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
  if (kind === 'briefcase') return <g transform="translate(-45,0)"><rect y={10} width={90} height={64} rx={8} fill="#6b4a2e" stroke={INK} strokeWidth={5} />
    <path d="M30 10 V0 H60 V10" fill="none" stroke={INK} strokeWidth={5} /><line x1={0} y1={34} x2={90} y2={34} stroke={INK} strokeWidth={4} /></g>;
  if (kind === 'phone') return <g transform="rotate(-10) translate(-18,-60)"><rect width={36} height={64} rx={7} fill="#222" stroke={INK} strokeWidth={4} /><rect x={5} y={7} width={26} height={44} rx={3} fill="#7fd3ff" /></g>;
  return null;
};

// ---------- character ----------
const Stick: React.FC<{ a: Actor; look: Look; f: number; fps: number }> = ({ a, look, f, fps }) => {
  const sec = f / fps;
  const k = a.then ? clamp01((sec - (a.at ?? 0.5)) * fps / 6) : 0;
  const pA = poseAngles(a.pose ?? 'stand', f);
  const pB = a.then ? poseAngles(a.then, f) : pA;
  const ang = pA.map((v, i) => lerp(v, pB[i], ease(k)));
  const curPose = k > 0.5 ? a.then! : a.pose ?? 'stand';
  const idle = ['walk', 'run'].includes(curPose) ? 0 : Math.sin(f / 9) * 2.5;
  const [fa, fe, ba, be, fh, fk, bh, bk, lean] = ang;
  const TH = 58, SH = 58, TORSO = 92, UA = 50, FA = 48, R = 42;
  // legs from hip (0,0)
  const [fkx, fky] = seg(0, 0, fh, TH); const [ffx, ffy] = seg(fkx, fky, fh + fk, SH);
  const [bkx, bky] = seg(0, 0, bh, TH); const [bfx, bfy] = seg(bkx, bky, bh + bk, SH);
  const ground = Math.max(ffy, bfy);
  const bob = curPose === 'run' ? Math.abs(Math.sin(f * 0.55)) * 10 : curPose === 'walk' ? Math.abs(Math.sin(f * 0.32)) * 5 : 0;
  const hipY = -ground - bob + (curPose === 'cheer' ? -Math.abs(Math.sin(f / 4)) * 18 : 0);
  const L = lean + idle * 0.4;
  const [nx, ny] = seg(0, 0, 180 - L, TORSO);
  const [hx, hy] = seg(nx, ny, 180 - L, R + 8);
  const [sx, sy] = seg(nx, ny, -L, 12);
  const arm = (a1: number, a2: number) => { const [ex, ey] = seg(sx, sy, a1 - L + idle, UA); const [hx2, hy2] = seg(ex, ey, a1 + a2 - L + idle, FA); return { ex, ey, hx: hx2, hy: hy2 }; };
  const F = arm(fa, fe), B = arm(ba, be);
  const shirt = look.shirt, pants = look.pants ?? shirt;
  const skin = look.skin ?? '#fff6e8';
  const limb = (pts: number[][], color?: string, key?: string) => {
    const d = `M${pts.map((p) => p.join(' ')).join(' L')}`;
    return <g key={key}><path d={d} fill="none" stroke={INK} strokeWidth={color ? 22 : 11} strokeLinecap="round" strokeLinejoin="round" />
      {color && <path d={d} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}</g>;
  };
  const shoe = (x: number, y: number, k2: string) => <ellipse key={k2} cx={x + 8} cy={y + 2} rx={17} ry={9} fill={INK} />;
  const hand = (x: number, y: number, k2: string) => <circle key={k2} cx={x} cy={y} r={10} fill={skin} stroke={INK} strokeWidth={5} />;
  const torsoPath = (() => {
    const dx = nx / TORSO, dy = ny / TORSO, px = -dy, py = dx; const w1 = 30, w2 = 25;
    return `M${nx + px * w1} ${ny + py * w1} L${nx - px * w1} ${ny - py * w1} L${-px * w2} ${-py * w2} L${px * w2} ${py * w2} Z`;
  })();
  const hair = look.hair ?? 'none', hc = look.hairColor ?? INK;
  return (
    <g transform={`translate(0 ${hipY})`}>
      {limb([[0, 0], [bkx, bky], [bfx, bfy]], pants, 'bl')}{shoe(bfx, bfy, 'bs')}
      {limb([[sx, sy], [B.ex, B.ey], [B.hx, B.hy]], shirt, 'ba')}{hand(B.hx, B.hy, 'bh')}
      {shirt ? <path d={torsoPath} fill={shirt} stroke={INK} strokeWidth={7} strokeLinejoin="round" /> : <line x1={0} y1={0} x2={nx} y2={ny} stroke={INK} strokeWidth={11} strokeLinecap="round" />}
      {look.tie && <path d={`M${nx} ${ny + 4} l-8 14 l8 44 l8 -44 Z`} fill={look.tie} stroke={INK} strokeWidth={4} transform={`rotate(${L} ${nx} ${ny})`} />}
      {limb([[0, 0], [fkx, fky], [ffx, ffy]], pants, 'fl')}{shoe(ffx, ffy, 'fs')}
      <g transform={`translate(${hx} ${hy}) rotate(${L * 0.6})`}>
        {hair === 'bob' && <path d="M-48 10 Q-52 -50 0 -52 Q52 -50 48 10 L40 30 L-40 30 Z" fill={hc} stroke={INK} strokeWidth={6} />}
        <circle r={R} fill={skin} stroke={INK} strokeWidth={7} />
        {hair === 'slick' && <path d="M-44 -6 Q-46 -48 4 -46 Q40 -46 46 -18 Q20 -34 -10 -30 Q-30 -26 -44 -6 Z" fill={hc} stroke={INK} strokeWidth={5} />}
        {hair === 'spiky' && <path d="M-42 -14 L-40 -40 L-26 -30 L-18 -54 L-4 -36 L10 -56 L18 -36 L36 -48 L32 -26 L44 -18 Q10 -34 -42 -14 Z" fill={hc} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
        <Face face={a.face && a.thenFace && sec > (a.at ?? 0.5) ? a.thenFace : a.face ?? 'smile'} f={f} talk={a.talk} look={look} />
        {look.hat === 'fedora' && <g><path d="M-64 -22 Q0 -34 64 -22 Q60 -14 -60 -14 Z" fill={look.hatColor ?? '#4a3b2c'} stroke={INK} strokeWidth={5} />
          <path d="M-38 -22 Q-40 -78 0 -74 Q40 -78 38 -22 Z" fill={look.hatColor ?? '#4a3b2c'} stroke={INK} strokeWidth={5} /><rect x={-38} y={-38} width={76} height={11} fill={INK} /></g>}
        {look.hat === 'cap' && <g><path d="M-42 -16 Q-44 -66 0 -64 Q44 -66 42 -16 Z" fill={look.hatColor ?? '#1f3a68'} stroke={INK} strokeWidth={5} />
          <path d="M8 -18 Q50 -22 70 -10 L10 -8 Z" fill={INK} /><circle cx={0} cy={-42} r={9} fill="#f2c94c" stroke={INK} strokeWidth={3} /></g>}
      </g>
      {limb([[sx, sy], [F.ex, F.ey], [F.hx, F.hy]], shirt, 'fa')}
      {look.hold && <g transform={`translate(${F.hx} ${F.hy})`}><Held kind={look.hold} /></g>}
      {hand(F.hx, F.hy, 'fh')}
      {a.mark && sec >= (a.markAt ?? 0) && <Mark kind={a.mark} x={hx + 40} y={hy - 90} f={f - (a.markAt ?? 0) * fps} fps={fps} />}
    </g>
  );
};

const Mark: React.FC<{ kind: string; x: number; y: number; f: number; fps: number }> = ({ kind, x, y, f, fps }) => {
  const p = pop(f, fps, 0, 7);
  const wob = Math.sin(f / 3) * 6;
  let el: React.ReactNode;
  if (kind === '!' || kind === '?') el = <text fontFamily={fCap} fontSize={110} fill="#ff3b30" stroke={INK} strokeWidth={6} paintOrder="stroke" textAnchor="middle">{kind === '!' ? '!!' : '?'}</text>;
  else if (kind === 'sweat') el = <path d="M0 -30 Q18 0 0 12 Q-18 0 0 -30 Z" fill="#7fd3ff" stroke={INK} strokeWidth={4} />;
  else el = <g stroke="#ff3b30" strokeWidth={8} strokeLinecap="round">{[0, 90, 180, 270].map((r) => <path key={r} d="M8 -22 Q8 -8 22 -8" fill="none" transform={`rotate(${r})`} />)}</g>;
  return <g transform={`translate(${x} ${y}) rotate(${wob}) scale(${p})`}>{el}</g>;
};

// ---------- sets ----------
const Window: React.FC<{ x: number; y: number; w: number; h: number; sky: string }> = ({ x, y, w, h, sky }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={sky} stroke={INK} strokeWidth={8} />
    {[[0.05, 0.45, 0.12], [0.2, 0.25, 0.14], [0.38, 0.55, 0.1], [0.52, 0.15, 0.16], [0.72, 0.4, 0.13], [0.86, 0.3, 0.12]].map(([bx, by, bw], i) =>
      <rect key={i} x={x + bx * w} y={y + by * h} width={bw * w} height={h * (1 - by)} fill={i % 2 ? '#8fb3c9' : '#a6c4d6'} />)}
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={INK} strokeWidth={8} />
    <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={INK} strokeWidth={8} />
  </g>
);

const Sets: Record<string, React.FC<{ f: number; accent: string }>> = {
  office: ({ accent }) => <g>
    <rect width={W} height={H} fill="#f1dfbd" />
    <rect y={GROUND - 120} width={W} height={120} fill="#e3c99a" />
    <line x1={0} y1={GROUND - 120} x2={W} y2={GROUND - 120} stroke={INK} strokeWidth={6} />
    <rect y={GROUND} width={W} height={H - GROUND} fill="#a77b52" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={i * 180 - 40} y1={GROUND} x2={i * 260 - 300} y2={H} stroke="#8d6440" strokeWidth={5} />)}
    <Window x={90} y={420} w={420} h={420} sky="#cfeaf7" />
    <g transform="translate(640 470)"><rect width={330} height={240} fill="#fff" stroke={INK} strokeWidth={8} />
      <polyline points="30,200 100,150 160,170 230,90 300,40" fill="none" stroke={accent} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M300 40 l-36 6 l22 24 Z" fill={accent} /></g>
    <g transform="translate(930 1130)"><rect x={-40} y={110} width={80} height={110} fill="#c96a3f" stroke={INK} strokeWidth={6} />
      {[-40, 0, 40].map((r) => <ellipse key={r} cx={r * 0.8} cy={60} rx={28} ry={70} fill="#5fae5a" stroke={INK} strokeWidth={6} transform={`rotate(${r} 0 120)`} />)}</g>
  </g>,
  street: () => <g>
    <rect width={W} height={H} fill="#cdeaf6" />
    {[[-40, 640, 300, '#f3b49f'], [230, 520, 260, '#f6d58e'], [470, 700, 280, '#b9d7a8'], [730, 580, 380, '#c7b6e6']].map(([x, y, w, c], i) =>
      <g key={i}><rect x={x as number} y={y as number} width={w as number} height={GROUND - (y as number)} fill={c as string} stroke={INK} strokeWidth={7} />
        {Array.from({ length: 12 }).map((_, j) => <rect key={j} x={(x as number) + 30 + (j % 3) * ((w as number) - 60) / 3} y={(y as number) + 40 + Math.floor(j / 3) * 120} width={50} height={70} fill="#fff8e6" stroke={INK} strokeWidth={5} />)}</g>)}
    <rect y={GROUND} width={W} height={H - GROUND} fill="#b8b2a7" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect y={GROUND + 230} width={W} height={H} fill="#6f6a64" />
  </g>,
  vault: () => <g>
    <rect width={W} height={H} fill="#8e99a6" />
    {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={i * 200 + 40} y1={0} x2={i * 200 + 40} y2={GROUND} stroke="#7a8592" strokeWidth={6} />)}
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={(i % 6) * 200 + 60} cy={Math.floor(i / 6) * 260 + 160} r={7} fill="#6b7581" />)}
    <rect y={GROUND} width={W} height={H - GROUND} fill="#545c66" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
  </g>,
  tarmac: () => <g>
    <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9f6e" /><stop offset="0.7" stopColor="#ffd9a8" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#dusk)" />
    <circle cx={800} cy={620} r={130} fill="#fff0c2" stroke={INK} strokeWidth={6} />
    <path d={`M0 ${GROUND - 120} Q200 ${GROUND - 260} 420 ${GROUND - 140} Q640 ${GROUND - 300} 1080 ${GROUND - 130} V${GROUND} H0 Z`} fill="#c58a6c" stroke={INK} strokeWidth={6} />
    <rect y={GROUND} width={W} height={H - GROUND} fill="#5c6068" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 260 - 40} y={GROUND + 150} width={160} height={22} fill="#f5f1e6" />)}
  </g>,
  board: () => <g>
    <rect width={W} height={H} fill="#b98551" />
    {Array.from({ length: 220 }).map((_, i) => <circle key={i} cx={random(`b${i}`) * W} cy={random(`c${i}`) * H} r={3 + random(`r${i}`) * 4} fill="#a5733f" />)}
  </g>,
  paper: () => <rect width={W} height={H} fill="#f4ecdc" />,
};

// ---------- props ----------
const Bill: React.FC<{ c?: string }> = ({ c = '#86c98a' }) => <g>
  <rect x={-70} y={-34} width={140} height={68} rx={6} fill={c} stroke={INK} strokeWidth={5} />
  <ellipse rx={22} ry={22} fill="#b9e3bb" stroke={INK} strokeWidth={4} />
  <text y={11} fontFamily={fCap} fontSize={30} textAnchor="middle" fill={INK}>€</text>
</g>;

const PropEl: React.FC<{ p: Prop; f: number; fps: number; accent: string; dur: number }> = ({ p, f, fps, accent, dur }) => {
  const sec = f / fps, at = p.at ?? 0;
  if (sec < at && !['vault'].includes(p.type)) return null;
  const lf = f - at * fps; // local frame
  const enter = p.anim === 'none' ? 1 : p.anim === 'drop' ? 1 : pop(f, fps, at, 8);
  const dropY = p.anim === 'drop' ? interpolate(spring({ frame: lf, fps, config: { damping: 10, stiffness: 140 } }), [0, 1], [-900, 0]) : 0;
  const x = p.x ?? 540, y = p.y ?? 960, s = p.s ?? 1;
  const tr = `translate(${x} ${y + dropY}) rotate(${p.rot ?? 0}) scale(${s * enter})`;
  if (p.end !== undefined && sec > p.end) return null;
  switch (p.type) {
    case 'money': return <g transform={tr}>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${(i % 2) * 6 - 3} ${-i * 16})`}><Bill /></g>)}</g>;
    case 'bag': {
      return <g transform={tr}><path d="M-90 40 Q-110 -60 -40 -90 L-55 -125 Q0 -110 55 -125 L40 -90 Q110 -60 90 40 Q80 90 0 92 Q-80 90 -90 40 Z" fill="#d9b27c" stroke={INK} strokeWidth={7} />
        <path d="M-44 -92 Q0 -80 44 -92" stroke="#8a5a2b" strokeWidth={10} fill="none" />
        <text y={40} fontFamily={fCap} fontSize={p.text ? 54 : 90} textAnchor="middle" fill={INK}>{p.text ?? '€'}</text></g>;
    }
    case 'poof': {
      const k = clamp01(lf / (0.6 * fps));
      return <g transform={`translate(${x} ${y}) scale(${s * (0.5 + k * 1.1)})`} opacity={1 - k * k}>
        {[[-60, 0, 70], [40, -30, 80], [80, 40, 60], [-20, 50, 75], [10, -70, 60], [-90, -50, 55]].map(([cx, cy, r], i) =>
          <circle key={i} cx={cx} cy={cy} r={r} fill="#ece7dd" stroke={INK} strokeWidth={6} />)}
      </g>;
    }
    case 'rain': return <g>{Array.from({ length: 16 }).map((_, i) => {
      const sp = 14 + random(`sp${i}`) * 10, x0 = random(`x${i}`) * W, d0 = random(`d${i}`) * 900;
      const yy = -200 + ((lf * sp + d0) % (GROUND + 300));
      return <g key={i} transform={`translate(${x0 + Math.sin((lf + i * 9) / 8) * 40} ${yy}) rotate(${Math.sin((lf + i * 13) / 6) * 35}) scale(0.8)`}><Bill /></g>;
    })}</g>;
    case 'newspaper': return <g transform={tr}>
      <rect x={-250} y={-300} width={500} height={600} fill="#fbf8f0" stroke={INK} strokeWidth={8} />
      <text y={-225} fontFamily="Georgia, serif" fontWeight={700} fontSize={54} textAnchor="middle" fill={INK}>THE DAILY POST</text>
      <line x1={-220} y1={-200} x2={220} y2={-200} stroke={INK} strokeWidth={5} />
      {(p.text ?? 'BREAKING').split('|').map((ln, i) => <text key={i} y={-120 + i * 74} fontFamily={fCap} fontSize={66} textAnchor="middle" fill="#c0281e">{ln}</text>)}
      {[110, 145, 180, 215, 250].map((yy) => <g key={yy}><line x1={-220} y1={yy} x2={-20} y2={yy} stroke="#aaa" strokeWidth={8} /><line x1={20} y1={yy} x2={220} y2={yy} stroke="#aaa" strokeWidth={8} /></g>)}
    </g>;
    case 'stamp': {
      const k = spring({ frame: lf, fps, config: { damping: 14, stiffness: 260 } });
      return <g transform={`translate(${x} ${y}) rotate(${p.rot ?? -10}) scale(${s * interpolate(k, [0, 1], [2.6, 1])})`} opacity={clamp01(k * 3)}>
        <rect x={-330} y={-70} width={660} height={140} rx={14} fill="rgba(255,255,255,0.15)" stroke={p.color ?? '#d7261e'} strokeWidth={12} />
        <text y={30} fontFamily={fCap} fontSize={p.text && p.text.length > 14 ? 64 : 86} textAnchor="middle" fill={p.color ?? '#d7261e'}>{p.text}</text>
      </g>;
    }
    case 'vault': {
      const open = p.anim === 'open' ? ease(clamp01((sec - at) / 0.9)) : p.anim === 'opened' ? 1 : 0;
      const R = 300;
      return <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle r={R + 40} fill="#6d7783" stroke={INK} strokeWidth={10} />
        <circle r={R} fill="#1d2126" stroke={INK} strokeWidth={8} />
        <g opacity={open}>{/* empty inside: shelves + cobweb */}
          {[-120, 0, 120].map((yy) => <line key={yy} x1={-220} y1={yy} x2={220} y2={yy} stroke="#3a4048" strokeWidth={10} />)}
          <path d="M-280 -60 L-150 -150 M-280 -60 L-180 -40 M-280 -60 L-230 -170 M-200 -110 Q-215 -75 -200 -48 M-240 -110 Q-250 -80 -236 -50" stroke="#cfd6dd" strokeWidth={3} fill="none" />
        </g>
        <g transform={`translate(${-R} 0) scale(${lerp(1, -0.22, open)} 1) translate(${R} 0)`}>
          <circle r={R} fill="#a9b3be" stroke={INK} strokeWidth={10} />
          <circle r={R - 50} fill="none" stroke="#8a95a1" strokeWidth={12} />
          <g transform={`rotate(${open * 200})`}>{[0, 60, 120].map((r) => <line key={r} x1={-120} y1={0} x2={120} y2={0} stroke={INK} strokeWidth={22} strokeLinecap="round" transform={`rotate(${r})`} />)}
            <circle r={40} fill="#d8dee4" stroke={INK} strokeWidth={8} /></g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={Math.cos(i * Math.PI / 4) * (R - 22)} cy={Math.sin(i * Math.PI / 4) * (R - 22)} r={10} fill="#7d8894" />)}
        </g>
      </g>;
    }
    case 'fly': {
      const tt = lf / fps;
      return <g transform={`translate(${x + Math.cos(tt * 5) * 90 + Math.sin(tt * 13) * 20} ${y + Math.sin(tt * 7) * 50}) scale(2.2)`}>
        <ellipse cx={-6} cy={-12} rx={10} ry={14} fill="rgba(255,255,255,0.8)" stroke={INK} strokeWidth={2} transform={`rotate(${Math.sin(lf) * 30})`} />
        <circle r={9} fill={INK} /></g>;
    }
    case 'jet': {
      const fly = p.anim === 'takeoff' ? clamp01((sec - at - 0.1) / 1.6) : 0;
      const e = fly * fly;
      return <g transform={`translate(${x + e * 900} ${y - e * 700}) rotate(${-e * 14}) scale(${s * (p.anim === 'takeoff' ? 1 : enter)})`}>
        {fly > 0 && <path d={`M-380 40 L${-380 - fly * 500} 60`} stroke="#fff" strokeWidth={26} strokeLinecap="round" opacity={0.7} />}
        <path d="M-380 20 Q-380 -40 -300 -50 L250 -50 Q380 -40 400 20 Q380 60 250 60 L-300 60 Q-380 60 -380 20 Z" fill="#fbfbfb" stroke={INK} strokeWidth={8} />
        <path d="M-300 -50 L-370 -170 L-310 -170 L-220 -50 Z" fill={accent} stroke={INK} strokeWidth={7} />
        <path d="M-60 30 L-180 140 L-110 140 L60 30 Z" fill="#e6e6e6" stroke={INK} strokeWidth={7} />
        {[-150, -70, 10, 90, 170].map((wx) => <rect key={wx} x={wx} y={-30} width={46} height={34} rx={14} fill="#7fd3ff" stroke={INK} strokeWidth={5} />)}
        <path d="M300 -40 Q370 -30 390 5 L320 5 Z" fill="#7fd3ff" stroke={INK} strokeWidth={5} />
        <line x1={-300} y1={20} x2={300} y2={20} stroke={accent} strokeWidth={8} />
      </g>;
    }
    case 'wanted': return <g transform={tr}>
      <rect x={-300} y={-420} width={600} height={800} fill="#f3e3bd" stroke={INK} strokeWidth={9} />
      <circle cx={0} cy={-405} r={14} fill="#d7261e" stroke={INK} strokeWidth={4} />
      <text y={-280} fontFamily={fCap} fontSize={120} textAnchor="middle" fill={INK}>WANTED</text>
      <rect x={-200} y={-230} width={400} height={380} fill="#e6d2a4" stroke={INK} strokeWidth={7} />
      <g transform="translate(0 40)"><path d="M-130 110 Q-130 -10 0 -10 Q130 -10 130 110 Z" fill={INK} />
        <circle cy={-90} r={80} fill={INK} /><rect x={-62} y={-112} width={56} height={34} rx={10} fill="#333" stroke="#e6d2a4" strokeWidth={3} />
        <rect x={6} y={-112} width={56} height={34} rx={10} fill="#333" stroke="#e6d2a4" strokeWidth={3} /></g>
      <text y={250} fontFamily={fHand} fontSize={56} textAnchor="middle" fill={INK}>{p.text ?? ''}</text>
    </g>;
    case 'desk': return <g transform={tr}>
      <rect x={-230} y={-20} width={460} height={34} fill="#8a5a34" stroke={INK} strokeWidth={7} />
      <rect x={-210} y={14} width={26} height={190} fill="#8a5a34" stroke={INK} strokeWidth={6} /><rect x={184} y={14} width={26} height={190} fill="#8a5a34" stroke={INK} strokeWidth={6} />
      <path d="M-90 -20 L-70 -150 L110 -150 L90 -20 Z" fill="#3b3f46" stroke={INK} strokeWidth={7} /><circle cx={10} cy={-88} r={14} fill="#cfd6dd" />
    </g>;
    case 'big': return <g transform={tr}><text fontFamily={fCap} fontSize={150} textAnchor="middle" fill={p.color ?? accent} stroke={INK} strokeWidth={12} paintOrder="stroke">{p.text}</text></g>;
    default: return null;
  }
};

// ---------- camera, beat, captions ----------
const Beat: React.FC<{ b: Beat; cast: Record<string, Look>; accent: string; first: boolean }> = ({ b, cast, accent, first }) => {
  const { f, fps, sec } = useT();
  const k = clamp01(f / Math.max(1, b.dur));
  const cam = b.cam ?? {};
  const z0 = cam.z ?? 1, z1 = cam.to ?? z0 * 1.05;
  const punch = first ? 0 : (1 - spring({ frame: f, fps, config: { damping: 20, stiffness: 200 } })) * 0.12;
  const Z = lerp(z0, z1, ease(k)) * (1 + punch);
  const cx = cam.x ?? 540, cy = cam.y ?? 1000;
  let tx = 540 - cx * Z, ty = 960 - cy * Z;
  tx = Math.min(0, Math.max(W - W * Z, tx)); ty = Math.min(0, Math.max(H - H * Z, ty));
  const sh = b.shake ? Math.max(0, 1 - sec / b.shake) * 22 : 0;
  tx += (random(`sx${f}`) - 0.5) * sh; ty += (random(`sy${f}`) - 0.5) * sh;
  const Set = Sets[b.set] ?? Sets.paper;
  const actors = (b.actors ?? []).map((a, i) => {
    if (a.hideAt !== undefined && sec >= a.hideAt) return null;
    const mv = a.to !== undefined ? ease(clamp01((sec - (a.moveAt ?? 0)) / Math.max(0.1, (a.moveEnd ?? b.dur / fps) - (a.moveAt ?? 0)))) : 0;
    const x = a.to !== undefined ? lerp(a.x, a.to, mv) : a.x;
    const ent = a.enter === 'pop' ? pop(f, fps, 0, 9) : 1;
    const moving = a.to !== undefined && mv > 0 && mv < 1;
    const aa = moving && !['walk', 'run', 'sneak'].includes(a.pose ?? '') ? { ...a, pose: 'walk' } : a;
    return <g key={i} transform={`translate(${x} ${a.y ?? GROUND}) scale(${(a.flip ? -1 : 1) * (a.s ?? 1.7) * ent} ${(a.s ?? 1.7) * ent})`}>
      <Stick a={aa} look={{ ...(cast[a.id] ?? {}), ...(a.look ?? {}) }} f={f} fps={fps} /></g>;
  });
  const back = (b.props ?? []).filter((p) => ['vault', 'desk', 'jet'].includes(p.type));
  const front = (b.props ?? []).filter((p) => !['vault', 'desk', 'jet'].includes(p.type));
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${Z})` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Set f={f} accent={accent} />
          {back.map((p, i) => <PropEl key={`b${i}`} p={p} f={f} fps={fps} accent={accent} dur={b.dur} />)}
          {actors}
          {front.map((p, i) => <PropEl key={`f${i}`} p={p} f={f} fps={fps} accent={accent} dur={b.dur} />)}
        </svg>
      </div>
      {b.fx?.includes('siren') && <AbsoluteFill style={{ background: Math.floor(f / 6) % 2 ? 'radial-gradient(circle at 0% 0%, rgba(255,40,40,0.55), transparent 55%)' : 'radial-gradient(circle at 100% 0%, rgba(40,90,255,0.55), transparent 55%)' }} />}
      {b.fx?.includes('flash') && <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 6], [0.9, 0], { extrapolateRight: 'clamp' }) }} />}
      {b.fx?.includes('dark') && <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, transparent 30%, rgba(0,0,0,0.6) 85%)' }} />}
      {b.head && <Head text={b.head} f={f} fps={fps} accent={accent} />}
      <Captions say={b.say} f={f} fps={fps} dur={b.dur} />
      {b.audio && <Audio src={staticFile(b.audio)} />}
      {!first && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.18} />}
      {(b.sfx ?? []).map((s, i) => <Sequence key={i} from={Math.round((s.at ?? 0) * fps)}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={s.v ?? 0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};

const Head: React.FC<{ text: string; f: number; fps: number; accent: string }> = ({ text, f, fps, accent }) => {
  const p = pop(f, fps, 0, 8);
  return <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', transform: `scale(${p}) rotate(${(1 - p) * -8 - 2}deg)`,
    fontFamily: fCap, fontSize: 150, color: accent, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${INK}`, lineHeight: 1 }}>{text}</div>;
};

// word-by-word captions, 2-3 words per chunk, timed by word length
const Captions: React.FC<{ say: string; f: number; fps: number; dur: number }> = ({ say, f, fps, dur }) => {
  const words = say.split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const lead = 0.06 * fps, end = dur - 0.2 * fps;
  const wts = words.map((w) => w.replace(/[^\w€$%]/g, '').length + 2.5);
  const tot = wts.reduce((a, b) => a + b, 0);
  let acc = 0; const starts = wts.map((w) => { const s0 = lead + (acc / tot) * (end - lead); acc += w; return s0; });
  let cur = 0; for (let i = 0; i < words.length; i++) if (f >= starts[i]) cur = i;
  const chunks: number[][] = []; let c: number[] = [];
  words.forEach((w, i) => { c.push(i); if (c.length === 3 || /[,.?!…]$/.test(w) || (c.length === 2 && w.length > 7)) { chunks.push(c); c = []; } });
  if (c.length) chunks.push(c);
  const ch = chunks.find((g) => g.includes(cur)) ?? chunks[0];
  const p = spring({ frame: f - starts[ch[0]], fps, config: { damping: 12, stiffness: 260 } });
  return <div style={{ position: 'absolute', top: 1470, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box',
    transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, fontFamily: fCap, fontSize: 96, lineHeight: 1.1, textTransform: 'uppercase' }}>
    {ch.map((i) => <span key={i} style={{ color: i === cur ? '#ffd23f' : '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill',
      textShadow: `0 8px 0 ${INK}`, display: 'inline-block', margin: '0 12px', transform: i === cur ? 'scale(1.08)' : undefined }}>{words[i].replace(/[*!](?=\w)/g, '')}</span>)}
  </div>;
};

export const Story: React.FC<StoryProps> = ({ channel, cast, beats, music, musicVolume = 0.07 }) => {
  const t = THEMES[channel] ?? THEMES.money;
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Beat b={b} cast={cast} accent={t.accent} first={i === 0} /></Sequence>; })}
      {music && <Audio src={staticFile(music)} loop volume={(fr) => musicVolume * Math.min(1, (durationInFrames - fr) / 20)} />}
    </AbsoluteFill>
  );
};
