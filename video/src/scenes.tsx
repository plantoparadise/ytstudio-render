import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Theme, hexA, fMono } from './theme';
import { useDur } from './dur';
import { PhotoScene, Flow, MapScene, PhoneScene, CashScene, IconStatement, Photo, Icon, iconExists } from './fx';

/* ---------- helpers ---------- */
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const useRise = (delay: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 200 }, durationInFrames: 22 });
  return { opacity: s, transform: `translateY(${(1 - s) * 28}px)` };
};
export const fmt = (v: number, decimals = 0) => {
  const a = Math.abs(v);
  // big numbers read as $40B / 3.2M, never 40,000,000,000
  if (a >= 1e9) return (v / 1e9).toLocaleString('en-US', { maximumFractionDigits: a >= 1e10 ? 0 : 1 }) + 'B';
  if (a >= 1e6) return (v / 1e6).toLocaleString('en-US', { maximumFractionDigits: a >= 1e7 ? 0 : 1 }) + 'M';
  return v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

/** "*word" = accent word, "!word" = alt (danger) word */
export const Kinetic: React.FC<{ text: string; t: Theme; size: number; start?: number; per?: number; align?: 'left' | 'center'; font?: string; weight?: number; maxW?: number }> = ({
  text, t, size, start = 0, per = 3, align = 'center', font, weight, maxW = 1500,
}) => {
  const f = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ fontFamily: font ?? t.head, fontWeight: weight ?? t.headWeight, fontSize: size, lineHeight: 1.12, color: '#f4f2ee',
      textAlign: align, maxWidth: maxW, letterSpacing: t.id === 'business' ? 0 : -1, display: 'flex', flexWrap: 'wrap',
      justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${size * 0.26}px` }}>
      {words.map((w, i) => {
        const acc = w.startsWith('*'), alt = w.startsWith('!');
        const word = acc || alt ? w.slice(1) : w;
        const p = interpolate(f, [start + i * per, start + i * per + 12], [0, 1], { ...clamp, easing: ease });
        return (
          <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 0.35 * size}px)`, display: 'inline-block',
            color: acc ? t.accent : alt ? t.alt : undefined, filter: `blur(${(1 - p) * 6}px)` }}>{word}</span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{ t: Theme; children: React.ReactNode; color?: string; delay?: number }> = ({ t, children, color, delay = 0 }) => (
  <div style={{ ...useRise(delay), fontFamily: fMono, fontSize: 24, letterSpacing: 6, color: color ?? t.accent, textTransform: 'uppercase' }}>{children}</div>
);

const Source: React.FC<{ text?: string }> = ({ text }) =>
  text ? <div style={{ position: 'absolute', left: 120, bottom: 70, fontFamily: fMono, fontSize: 20, color: 'rgba(255,255,255,0.38)', letterSpacing: 1 }}>SOURCE: {text}</div> : null;

const Frame: React.FC<{ children: React.ReactNode; pad?: number; center?: boolean }> = ({ children, pad = 140, center = true }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const zoom = interpolate(f, [0, durationInFrames], [1, 1.035]); // slow push-in
  return (
    <AbsoluteFill style={{ padding: pad, justifyContent: center ? 'center' : 'flex-start', alignItems: center ? 'center' : 'stretch', transform: `scale(${zoom})` }}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- scene types ---------- */
export type SceneData = { type: string; dur: number; audio?: string; source?: string; [k: string]: any };
type P = { s: SceneData; t: Theme };

const Hook: React.FC<P> = ({ s, t }) => (
  <>{s.img && <Photo src={s.img} t={t} grade={1.2} style={{ opacity: 0.55 }} />}<Frame><Kinetic text={s.text} t={t} size={s.size ?? 104} per={4} />
    {s.sub && <div style={{ ...useRise(s.text.split(' ').length * 4 + 10), marginTop: 40, fontFamily: t.body, fontSize: 36, color: 'rgba(255,255,255,0.6)' }}>{s.sub}</div>}
  </Frame></>
);

const Chapter: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const line = interpolate(f, [8, 40], [0, 1], { ...clamp, easing: ease });
  return (
    <Frame center={false} pad={160}>
      <div style={{ marginTop: 300 }}>
        <Label t={t}>{`Chapter ${String(s.n ?? 1).padStart(2, '0')}`}</Label>
        <div style={{ height: 3, width: 520 * line, background: t.accent, margin: '28px 0 36px' }} />
        <Kinetic text={s.title} t={t} size={96} align="left" start={10} per={4} />
      </div>
    </Frame>
  );
};

const Statement: React.FC<P> = ({ s, t }) => (s.img || iconExists(s.icon)) ? <><IconStatement s={s} t={t} Text={Kinetic} /><Source text={s.source} /></> : (
  <Frame><Kinetic text={s.text} t={t} size={s.size ?? 78} per={3} maxW={1450} /><Source text={s.source} /></Frame>
);

const BigNumber: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const p = interpolate(f, [6, Math.min(70, durationInFrames * 0.5)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = (s.from ?? 0) + ((s.value ?? 0) - (s.from ?? 0)) * p;
  const color = s.negative ? t.alt : t.accent;
  return (
    <Frame>
      <div style={{ textAlign: 'center' }}>
        {iconExists(s.icon) && <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><Icon name={s.icon} size={90} color={s.negative ? t.alt : t.accent} ring={false} /></div>}
        {s.kicker && <Label t={t} color="rgba(255,255,255,0.55)">{s.kicker}</Label>}
        <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: s.size ?? 220, color, lineHeight: 1, margin: '24px 0',
          textShadow: `0 0 80px ${hexA(color, 0.35)}`, fontVariantNumeric: 'tabular-nums' }}>
          {s.prefix ?? ''}{fmt(v, s.decimals ?? 0)}{s.suffix ?? ''}
        </div>
        <div style={{ ...useRise(30), fontFamily: t.body, fontSize: 44, color: '#e9e6e1', maxWidth: 1300, margin: '0 auto' }}>{s.label}</div>
      </div>
      <Source text={s.source} />
    </Frame>
  );
};

const Bars: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const items: { label: string; value: number; highlight?: boolean }[] = s.items ?? [];
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1);
  return (
    <Frame center={false} pad={140}>
      <Label t={t}>{s.kicker ?? 'By the numbers'}</Label>
      <div style={{ ...useRise(4), fontFamily: t.head, fontWeight: t.headWeight, fontSize: 64, color: '#f4f2ee', margin: '18px 0 60px' }}>{s.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        {items.map((it, i) => {
          const p = interpolate(f, [14 + i * 8, 54 + i * 8], [0, 1], { ...clamp, easing: ease });
          const c = it.highlight ? t.accent : 'rgba(255,255,255,0.28)';
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30, opacity: Math.min(1, p * 2) }}>
              <div style={{ width: 380, fontFamily: t.body, fontSize: 34, color: '#ddd', textAlign: 'right' }}>{it.label}</div>
              <div style={{ flex: 1, height: 56, position: 'relative' }}>
                <div style={{ height: '100%', width: `${(Math.abs(it.value) / max) * 100 * p * 0.85}%`, background: c, borderRadius: 3,
                  boxShadow: it.highlight ? `0 0 40px ${hexA(t.accent, 0.4)}` : undefined }} />
              </div>
              <div style={{ width: 260, fontFamily: t.body, fontWeight: 700, fontSize: 38, color: it.highlight ? t.accent : '#eee', fontVariantNumeric: 'tabular-nums' }}>
                {s.prefix ?? ''}{fmt(it.value * p, s.decimals ?? 0)}{s.suffix ?? ''}
              </div>
            </div>
          );
        })}
      </div>
      <Source text={s.source} />
    </Frame>
  );
};

const Line: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const pts: { x: string; y: number }[] = s.points ?? [];
  const W = 1500, H = 560;
  const ys = pts.map((p) => p.y);
  const lo = Math.min(...ys, s.zero ? 0 : Infinity), hi = Math.max(...ys);
  const xy = pts.map((p, i) => [(i / Math.max(1, pts.length - 1)) * W, H - ((p.y - lo) / Math.max(1e-9, hi - lo)) * H] as const);
  const prog = interpolate(f, [10, Math.min(durationInFrames * 0.7, 150)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  const len = xy.reduce((a, [x, y], i) => (i ? a + Math.hypot(x - xy[i - 1][0], y - xy[i - 1][1]) : 0), 0);
  const last = xy[xy.length - 1] ?? [0, 0];
  const color = s.negative ? t.alt : t.accent;
  return (
    <Frame center={false} pad={140}>
      <Label t={t}>{s.kicker ?? 'Trend'}</Label>
      <div style={{ ...useRise(4), fontFamily: t.head, fontWeight: t.headWeight, fontSize: 60, color: '#f4f2ee', margin: '18px 0 50px' }}>{s.title}</div>
      <svg width={W + 220} height={H + 80} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.28} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
          <clipPath id="reveal"><rect x={0} y={-50} width={W * prog + 4} height={H + 100} /></clipPath>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke="rgba(255,255,255,0.08)" />)}
        <path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#area)" clipPath="url(#reveal)" />
        <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - prog)} />
        {prog > 0.98 && <circle cx={last[0]} cy={last[1]} r={11} fill={color} />}
        {prog > 0.98 && <text x={last[0] + 26} y={last[1] + 12} fill={color} fontFamily={t.body} fontWeight={700} fontSize={40}>{s.prefix ?? ''}{fmt(pts[pts.length - 1]?.y ?? 0, s.decimals ?? 0)}{s.suffix ?? ''}</text>}
        {pts.map((p, i) => (i === 0 || i === pts.length - 1 || pts.length <= 8) ? (
          <text key={i} x={xy[i][0]} y={H + 50} fill="rgba(255,255,255,0.5)" fontFamily={fMono} fontSize={24} textAnchor="middle">{p.x}</text>) : null)}
      </svg>
      <Source text={s.source} />
    </Frame>
  );
};

const Timeline: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const ev: { year: string; text: string }[] = s.events ?? [];
  const step = (durationInFrames - 20) / Math.max(1, ev.length);
  const active = Math.min(ev.length - 1, Math.floor(Math.max(0, f - 10) / step));
  const gap = 520;
  const camX = interpolate(f - 10, ev.map((_, i) => i * step), ev.map((_, i) => -i * gap), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 140, top: 130 }}><Label t={t}>{s.kicker ?? 'Timeline'}</Label>
        <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 56, color: '#f4f2ee', marginTop: 16 }}>{s.title}</div></div>
      <div style={{ position: 'absolute', top: 560, left: 760, transform: `translateX(${camX}px)` }}>
        <div style={{ position: 'absolute', top: 0, left: -2000, width: ev.length * gap + 4000, height: 2, background: 'rgba(255,255,255,0.15)' }} />
        {ev.map((e, i) => {
          const on = i <= active, cur = i === active;
          return (
            <div key={i} style={{ position: 'absolute', left: i * gap, top: -14, width: 440, opacity: on ? (cur ? 1 : 0.4) : 0.15 }}>
              <div style={{ width: 28, height: 28, borderRadius: 14, background: on ? t.accent : '#333', boxShadow: cur ? `0 0 30px ${t.accent}` : undefined }} />
              <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 72, color: on ? t.accent : '#888', marginTop: 30 }}>{e.year}</div>
              <div style={{ fontFamily: t.body, fontSize: 32, color: '#e6e3de', marginTop: 12, lineHeight: 1.3 }}>{e.text}</div>
            </div>
          );
        })}
      </div>
      <Source text={s.source} />
    </AbsoluteFill>
  );
};

const List: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const items: string[] = s.items ?? [];
  const step = Math.min(90, (durationInFrames - 30) / Math.max(1, items.length));
  return (
    <Frame center={false} pad={150}>
      <Label t={t}>{s.kicker ?? 'Key points'}</Label>
      <div style={{ ...useRise(4), fontFamily: t.head, fontWeight: t.headWeight, fontSize: 62, color: '#f4f2ee', margin: '18px 0 56px' }}>{s.title}</div>
      {items.map((it, i) => {
        const st = 16 + i * step;
        const p = interpolate(f, [st, st + 16], [0, 1], { ...clamp, easing: ease });
        const latest = f >= st && (i === items.length - 1 || f < 16 + (i + 1) * step);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 36, marginBottom: 34, opacity: p * (latest ? 1 : 0.55), transform: `translateX(${(1 - p) * -40}px)` }}>
            {s.icons?.[i] && iconExists(s.icons[i]) ? <div style={{ width: 90, marginTop: -30 }}><Icon name={s.icons[i]} size={64} color={t.accent} delay={st} ring={false} float={false} /></div>
              : <div style={{ fontFamily: fMono, fontSize: 34, color: t.accent, width: 60 }}>{String(i + 1).padStart(2, '0')}</div>}
            <div style={{ fontFamily: t.body, fontWeight: 600, fontSize: 46, color: '#f0ede8' }}>{it}</div>
          </div>
        );
      })}
    </Frame>
  );
};

const Compare: React.FC<P> = ({ s, t }) => {
  const col = (side: any, i: number, color: string) => (
    <div style={{ ...useRise(8 + i * 14), flex: 1, padding: '0 60px', borderLeft: i ? '1px solid rgba(255,255,255,0.12)' : undefined }}>
      <div style={{ fontFamily: fMono, fontSize: 24, letterSpacing: 5, color }}>{side.kicker ?? ''}</div>
      <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 72, color: '#f4f2ee', margin: '14px 0 36px' }}>{side.title}</div>
      {(side.points ?? []).map((p: string, k: number) => (
        <div key={k} style={{ fontFamily: t.body, fontSize: 36, color: '#dcd8d2', marginBottom: 22, display: 'flex', gap: 18 }}>
          <span style={{ color }}>—</span>{p}</div>
      ))}
    </div>
  );
  return (
    <Frame><div style={{ display: 'flex', width: '100%' }}>{col(s.left ?? {}, 0, 'rgba(255,255,255,0.5)')}{col(s.right ?? {}, 1, t.accent)}</div><Source text={s.source} /></Frame>
  );
};

const Quote: React.FC<P> = ({ s, t }) => (
  <Frame>
    <div style={{ maxWidth: 1400 }}>
      <div style={{ ...useRise(0), fontFamily: t.head, fontSize: 220, color: t.accent, lineHeight: 0.6, height: 110 }}>“</div>
      <Kinetic text={s.text} t={t} size={s.size ?? 64} align="left" per={2} start={8} font={t.head} />
      {s.author && <div style={{ ...useRise(20 + s.text.split(' ').length * 2), marginTop: 44, fontFamily: fMono, fontSize: 28, color: 'rgba(255,255,255,0.6)', letterSpacing: 2 }}>— {s.author}</div>}
    </div>
  </Frame>
);

const Headline: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 24], [-4, -1.5], { ...clamp, easing: ease });
  return (
    <Frame>
      <div style={{ ...useRise(0), background: '#efebe3', color: '#151515', padding: '56px 70px', width: 1240, transform: `rotate(${r}deg)`, boxShadow: '0 40px 90px rgba(0,0,0,0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: fMono, fontSize: 22, letterSpacing: 2, color: '#555', borderBottom: '2px solid #151515', paddingBottom: 14 }}>
          <span>{(s.outlet ?? 'REPORT').toUpperCase()}</span><span>{s.date ?? ''}</span></div>
        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 66, lineHeight: 1.12, marginTop: 30 }}>{s.text}</div>
        {s.sub && <div style={{ fontFamily: 'Georgia, serif', fontSize: 30, color: '#444', marginTop: 22 }}>{s.sub}</div>}
        <div style={{ position: 'absolute', left: 70, bottom: 0, height: 8, width: interpolate(f, [20, 50], [0, 500], clamp), background: hexA(t.accent, 0.8) }} />
      </div>
    </Frame>
  );
};

const Terminal: React.FC<P> = ({ s, t }) => {
  const f = useCurrentFrame();
  const lines: string[] = s.lines ?? [];
  const chars = Math.floor(Math.max(0, f - 8) * 1.6);
  let left = chars;
  return (
    <Frame>
      <div style={{ ...useRise(0), width: 1360, background: 'rgba(8,10,14,0.92)', border: `1px solid ${hexA(t.accent, 0.35)}`, borderRadius: 10, boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 60px ${hexA(t.accent, 0.12)}` }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', fontFamily: fMono, fontSize: 20, color: 'rgba(255,255,255,0.45)' }}>{s.title ?? 'terminal'}</div>
        <div style={{ padding: '30px 36px', fontFamily: fMono, fontSize: 32, lineHeight: 1.6, minHeight: 360 }}>
          {lines.map((l, i) => {
            const shown = l.slice(0, Math.max(0, left)); left -= l.length + 8;
            const warn = l.startsWith('!');
            return <div key={i} style={{ color: warn ? t.alt : i % 2 ? '#cfd6df' : t.accent, whiteSpace: 'pre-wrap' }}>{warn ? shown.slice(1) : shown}{left > -8 && left < 0 && Math.floor(f / 15) % 2 === 0 ? '▍' : ''}</div>;
          })}
        </div>
      </div>
    </Frame>
  );
};

const Outro: React.FC<P> = ({ s, t }) => (
  <Frame>
    <div style={{ textAlign: 'center' }}>
      <Kinetic text={s.text ?? 'Thanks for watching.'} t={t} size={80} per={4} />
      {s.next && <div style={{ ...useRise(30), marginTop: 50, fontFamily: t.body, fontSize: 34, color: 'rgba(255,255,255,0.6)' }}>NEXT: <span style={{ color: t.accent }}>{s.next}</span></div>}
    </div>
  </Frame>
);

export const SCENES: Record<string, React.FC<P>> = {
  hook: Hook, chapter: Chapter, statement: Statement, number: BigNumber, bars: Bars, line: Line,
  timeline: Timeline, list: List, compare: Compare, quote: Quote, headline: Headline, terminal: Terminal, outro: Outro,
  photo: PhotoScene, flow: Flow, map: MapScene, phone: PhoneScene, cash: CashScene,
};
