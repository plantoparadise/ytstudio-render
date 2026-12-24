// The letters themselves: walls of copper, sheets of paper, the alphabet table and the decoding strip.
import React from 'react';
import { A, ALL, K1, K2, K3, K4, P1, P2, P2FIX, P3 } from './data';
import { C, Glow, MONO, Paper, TYPE, Txt, lerp, out, rnd } from './lib';

export const SRC: Record<string, [string, string]> = { all: [ALL, ALL], k1: [K1, P1], k2: [K2, P2], k2fix: [K2, P2FIX], k3: [K3, P3], k4: [K4, ''] };

export type WallP = { src?: string; cols?: number; from?: number; rows?: number; hi?: [number, number, string?][]; solve?: number; style?: 'copper' | 'paper'; label?: string[]; num?: boolean; q?: boolean; sweep?: boolean };
/** A block of letters, centred at 960,540. `solve` = share of the shot at which the letters start flipping into plain text. */
export const Wall: React.FC<WallP & { f: number; t: number; dur: number }> = ({ src = 'all', cols = 31, from = 0, rows = 12, hi = [], solve, style = 'copper', label, num, q, sweep = true, f, t, dur }) => {
  const [cipher, plain] = SRC[src], paper = style === 'paper';
  const cw = Math.min(62, 1560 / cols), rh = Math.min(74, 760 / rows), W = cw * cols + 90, H = rh * rows + 90, x0 = 960 - (cw * cols) / 2 + cw / 2, y0 = 540 - (rh * rows) / 2 + rh * 0.72;
  const n = Math.min(cipher.length - from, cols * rows), start = solve === undefined ? 1e9 : solve * dur;
  const sx = ((f / Math.max(60, dur)) * 1.3 - 0.15) * W + 960 - W / 2;
  return <g>
    {paper ? <g transform="translate(960,540) rotate(-1.2)"><Paper w={W} h={H} id="wp" /></g>
      : <g><rect x={960 - W / 2 - 26} y={540 - H / 2 - 4} width={W + 52} height={H + 44} rx={22} fill="#000" opacity={0.45} />
        <linearGradient id="cop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8d4a2c" /><stop offset="0.35" stopColor="#5b2c1f" /><stop offset="0.6" stopColor="#35564c" /><stop offset="1" stopColor="#25201f" /></linearGradient>
        <rect x={960 - W / 2} y={540 - H / 2 - 18} width={W} height={H + 36} rx={18} fill="url(#cop)" stroke="#d99560" strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={960 + (i % 2 ? 1 : -1) * (W / 2 - 22)} cy={540 + (i < 2 ? -1 : 1) * (H / 2 - 4)} r={10} fill="#d99560" stroke="#2a150e" strokeWidth={3} />)}</g>}
    {Array.from({ length: Math.max(0, n) }, (_, k) => {
      const i = from + k, cx = x0 + (k % cols) * cw, cy = y0 + Math.floor(k / cols) * rh, h = hi.find(([a, len]) => i >= a && i < a + len);
      const flipAt = start + (k / Math.max(1, n)) * Math.min(dur - start - 6, 60) , p = f - flipAt, done = p > 5 && !!plain[i];
      const sc = p > 0 && p < 10 ? Math.abs(Math.cos((p / 10) * Math.PI)) : 1;
      const col = h?.[2] ?? (h ? C.amber : done ? (paper ? '#0d6257' : C.teal) : paper ? C.ink : '#ffe2b0');
      const lift = h ? out(f, 4 + (i - h[0]) * 1.4, 10) : 0, wob = h ? Math.sin(t / 9 + i * 0.6) * 3 : 0;
      const near = !paper && sweep ? Math.max(0, 1 - Math.abs(cx - sx) / 130) : 0;
      return <g key={k} transform={`translate(${cx},${cy - lift * 9 + wob}) scale(1,${sc})`}>
        {h && <rect x={-cw / 2 + 3} y={-rh * 0.66} width={cw - 6} height={rh * 0.88} rx={8} fill={paper ? '#2a1d14' : '#1a0d0a'} stroke={col} strokeWidth={3} opacity={lift} />}
        {!paper && <text y={4} fontFamily={MONO} fontSize={rh * 0.66} textAnchor="middle" fill="#160a07">{done ? plain[i] : cipher[i]}</text>}
        <text fontFamily={MONO} fontSize={rh * 0.66 * (1 + 0.12 * lift)} textAnchor="middle" fill={h && paper ? (h[2] ?? C.amber) : col} opacity={!h && hi.length ? 0.38 : 1}>{done ? plain[i] : cipher[i]}</text>
        {near > 0 && <text fontFamily={MONO} fontSize={rh * 0.66} textAnchor="middle" fill="#fff" opacity={near * 0.8}>{done ? plain[i] : cipher[i]}</text>}
        {num && h && <text y={rh * 0.48} fontFamily={MONO} fontSize={18} textAnchor="middle" fill="#ffd98a">{i + 1}</text>}
      </g>; })}
    {q && Array.from({ length: 9 }, (_, i) => { const a = out(f, i * 4, 14); return <Txt key={i} x={260 + i * 175 + rnd(i) * 60} y={(i % 2 ? 920 : 235) + rnd(i + 30) * 30 + Math.sin(t / 11 + i * 2) * 18} s={100 + rnd(i + 2) * 60} c="#ffd98a" o="#140a06" ow={10}><tspan opacity={a}>?</tspan></Txt>; })}
    {label?.map((l, i) => { const k = out(f, 8 + i * 6, 12); return <g key={i} transform={`translate(${960 + (i - (label.length - 1) / 2) * 420},${540 + H / 2 + 70 - (1 - k) * 30}) rotate(${(i % 2 ? 1.4 : -1.4)})`} opacity={k}>
      <rect x={-190} y={-40} width={380} height={76} rx={6} fill={C.paper} stroke="#7a6238" strokeWidth={3} /><Txt y={14} s={38}>{l}</Txt></g>; })}
  </g>;
};

/** One brass letter tile. */
export const Tile: React.FC<{ x: number; y: number; ch: string; s?: number; tone?: 'cipher' | 'key' | 'plain' | 'blank' | 'bad'; flip?: number; o?: number }> = ({ x, y, ch, s = 110, tone = 'cipher', flip = 1, o = 1 }) => {
  const [bg, fg, edge] = { cipher: ['#eadcb8', '#2a1d14', '#8a7348'], key: ['#c0603a', '#fff3da', '#6d2c18'], plain: ['#1f6e64', '#eafff9', '#59e0c8'], blank: ['#20264a', '#8d93c4', '#4b5391'], bad: ['#8c1f2a', '#ffe9e0', '#ff7a6b'] }[tone];
  return <g transform={`translate(${x},${y}) scale(1,${flip})`} opacity={o}><rect x={-s / 2 + 6} y={-s / 2 + 12} width={s} height={s} rx={14} fill="#000" opacity={0.45} /><rect x={-s / 2} y={-s / 2 + 7} width={s} height={s} rx={14} fill={edge} /><rect x={-s / 2} y={-s / 2} width={s} height={s} rx={14} fill={bg} stroke={edge} strokeWidth={3} />
    <text y={s * 0.24} textAnchor="middle" fontFamily={MONO} fontSize={s * 0.7} fill={fg}>{ch}</text></g>;
};

export type StripP = { c: string; k?: string; p?: string; have?: number; go?: number; mark?: number[]; names?: [string, string, string]; bad?: boolean; hide?: boolean; cursor?: number; s?: number; y?: number };
/** Code letters, key letters, plain letters. `have` letters are already solved, `go` more flip during the shot. */
export const Strip: React.FC<StripP & { f: number; t: number; dur: number }> = ({ c, k, p, have = 0, go = 0, mark = [], names = ['CODE', 'KEY', 'MESSAGE'], bad, hide, cursor, y = 540, s, f, t, dur }) => {
  const n = c.length, w = Math.min(150, 1500 / n), sz = s ?? Math.min(130, w - 10), x = (i: number) => 960 + 70 + (i - (n - 1) / 2) * w;
  const rows: [string | undefined, number, string][] = [[c, y - sz * 1.35, names[0]], [k, y, names[1]], [p, y + sz * 1.35, names[2]]];
  return <g>
    {rows.map(([str, yy, name], r) => str === undefined ? null : <g key={r}>
      <g transform={`translate(${x(0) - w / 2 - 30},${yy + 12})`}><Txt a="end" s={34} c="#ffd98a" f={TYPE} ls={2}>{name}</Txt></g>
      {Array.from({ length: n }, (_, i) => {
        const bob = Math.sin(t / 13 + i * 0.7 + r) * 3, inn = out(f, i * 0.8 + r * 3 - (have || go ? 20 : 0), 9);
        if (r < 2) return <g key={i} transform={`translate(0,${(1 - inn) * -40})`}><Tile x={x(i)} y={yy + bob} ch={str[i] ?? ''} s={sz} tone={r ? 'key' : 'cipher'} o={inn} /></g>;
        const at = i < have ? -20 : i < have + go ? dur * 0.12 + (i - have) * Math.min(14, (dur * 0.62) / Math.max(1, go)) : 1e9, q = f - at, solved = q >= 4;
        return <Tile key={i} x={x(i)} y={yy + bob} s={sz} ch={solved ? (hide ? '?' : str[i]) : ''} tone={solved ? (bad ? 'bad' : 'plain') : 'blank'} flip={q > 0 && q < 8 ? Math.abs(Math.cos((q / 8) * Math.PI)) : 1} />; })}</g>)}
    {mark.map((i) => <rect key={i} x={x(i) - w / 2 + 1} y={y - sz * 2.05} width={w - 2} height={sz * (p === undefined ? 2.75 : 4.1)} rx={18} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="30 16" strokeDashoffset={-t * 2} opacity={out(f, 6, 10)} />)}
    {cursor !== undefined && <path transform={`translate(${x(cursor)},${y - sz * 2.2 + Math.sin(t / 5) * 10})`} d="M-28,-44 H28 L0,0Z" fill={C.amber} />}
  </g>;
};

export type TableP = { key1?: string; ch?: string; step?: 0 | 1 | 2; zoom?: boolean };
/** The alphabet table: a top row in the sculpture's order and 26 shifted rows. step 0 = find the row, 1 = find the code letter, 2 = go up. */
export const Table: React.FC<TableP & { f: number; t: number; dur: number }> = ({ key1, ch, step = 0, f, t, dur }) => {
  const cw = 46, rh = 32, x = (i: number) => 960 - 12.5 * cw + i * cw, y = (r: number) => 196 + r * rh;
  const r = key1 ? A.indexOf(key1) : -1, col = key1 && ch ? (A.indexOf(ch) - A.indexOf(key1) + 26) % 26 : -1;
  const rowE = out(f, 3, 14), run = step === 0 ? 0 : step === 1 ? lerp(f, 4, dur * 0.55) : 1, up = step < 2 ? 0 : lerp(f, 3, dur * 0.55);
  return <g>
    <g transform="translate(960,590) rotate(-0.6)"><Paper w={1340} h={940} id="tb" /></g>
    <rect x={x(0) - cw / 2} y={146} width={26 * cw} height={40} rx={8} fill="#2a1d14" />
    {r >= 0 && <rect x={x(0) - 80} y={y(r) - rh * 0.72} width={(26 * cw + 100) * rowE} height={rh} rx={8} fill={C.amber} opacity={0.75} />}
    {step >= 1 && col >= 0 && <rect x={x(col * run) - cw / 2} y={y(r) - rh * 0.8} width={cw} height={rh * 1.14} rx={7} fill={C.red} />}
    {step >= 2 && col >= 0 && <><rect x={x(col) - cw / 2} y={y(r) - rh * 0.8 - up * (y(r) - rh * 0.8 - 146)} width={cw} height={rh * 1.1 + up * (y(r) - rh * 0.8 - 146)} rx={7} fill={C.red} opacity={0.34} />
      <circle cx={x(col)} cy={166} r={38 * out(f, dur * 0.55, 8)} fill={C.teal} stroke="#eafff9" strokeWidth={4} /></>}
    {A.split('').map((l, i) => <text key={i} x={x(i)} y={177} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={up >= 1 && i === col ? '#06231f' : '#ffe2b0'}>{l}</text>)}
    {Array.from({ length: 26 }, (_, row) => <g key={row}>
      <text x={x(0) - 58} y={y(row) + 3} textAnchor="middle" fontFamily={MONO} fontSize={29} fill="#9c3b22">{A[row]}</text>
      {Array.from({ length: 26 }, (_, i) => <text key={i} x={x(i)} y={y(row) + 3} textAnchor="middle" fontFamily={MONO} fontSize={row === r && step >= 1 && i === col && run >= 1 ? 40 : 27} fill={row === r && step >= 1 && i === col && run >= 1 ? '#fff' : C.ink} opacity={r >= 0 && row !== r ? 0.55 : 1}>{A[(row + i) % 26]}</text>)}</g>)}
    <path d={`M${x(0) - 30},190 V${y(25) + 14}`} stroke="#8a7348" strokeWidth={3} />
    {r >= 0 && <g transform={`translate(${x(0) - 130 + Math.sin(t / 6) * 8},${y(r) - 8})`}><path d="M0,0 L-52,-24 L-44,0 L-52,24Z" fill={C.red} stroke="#fff3da" strokeWidth={4} /></g>}
    <Glow x={x(Math.max(0, col))} y={step >= 2 ? 166 : y(Math.max(0, r))} r={200} o={0.3} id="tg" />
  </g>;
};
export const rndLetter = (i: number) => A[Math.floor(rnd(i) * 26)];
