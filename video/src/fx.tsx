import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { icons } from 'lucide-react';
import { geoNaturalEarth1, geoPath, geoInterpolate } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { Theme, hexA, fMono } from './theme';
import { useDur } from './dur';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/* ---------- animated icon: strokes draw on, then a gentle float ---------- */
const pascal = (n: string) => n.replace(/(^|[-_\s])(\w)/g, (_, __, c) => c.toUpperCase());
export const iconExists = (n?: string) => !!n && !!(icons as any)[pascal(n)];

export const Icon: React.FC<{ name?: string; size: number; color: string; delay?: number; ring?: boolean; float?: boolean }> = ({
  name, size, color, delay = 0, ring = true, float = true,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const C = (icons as any)[pascal(name ?? '')] ?? icons.Sparkles;
  const draw = interpolate(f, [delay, delay + 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pop = spring({ frame: f - delay, fps, config: { damping: 12, stiffness: 120 } });
  const y = float ? Math.sin((f - delay) / 28) * size * 0.025 : 0;
  const ringP = interpolate(f, [delay + 4, delay + 34], [0, 1], { ...clamp, easing: ease });
  const R = size * 0.82;
  return (
    <div style={{ position: 'relative', width: size * 1.7, height: size * 1.7, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `translateY(${y}px) scale(${0.6 + 0.4 * pop})`, opacity: Math.min(1, pop * 2) }}>
      {ring && (
        <svg width={size * 1.7} height={size * 1.7} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <circle cx={size * 0.85} cy={size * 0.85} r={R} fill={hexA(color, 0.07)} stroke={hexA(color, 0.35)} strokeWidth={2}
            strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - ringP)} transform={`rotate(-90 ${size * 0.85} ${size * 0.85})`} />
        </svg>
      )}
      <div style={{ filter: `drop-shadow(0 0 ${size * 0.12}px ${hexA(color, 0.55)})` }}>
        <C size={size} color={color} strokeWidth={1.4} style={{ strokeDasharray: 100, strokeDashoffset: 100 * (1 - draw) }} />
      </div>
    </div>
  );
};

/* ---------- photo with Ken Burns + colour grade ---------- */
export const Photo: React.FC<{ src: string; t: Theme; dir?: number; grade?: number; style?: React.CSSProperties }> = ({ src, t, dir = 1, grade = 1, style }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const p = f / Math.max(1, durationInFrames);
  const sc = 1.06 + 0.1 * p;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...style }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${sc}) translate(${dir * (p - 0.5) * 3}%, ${(0.5 - p) * 1.5}%)`,
        filter: `grayscale(${0.35 * grade}) contrast(1.08) brightness(${1 - 0.15 * grade})` }} />
      <div style={{ position: 'absolute', inset: 0, background: hexA(t.accent, 0.18 * grade), mixBlendMode: 'color' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${hexA(t.bg, 0.2)}, transparent 30%, transparent 55%, ${hexA(t.bg, 0.92)})` }} />
    </div>
  );
};

/** full-screen photo scene with lower-third caption, or an "exhibit" print on the desk */
export const PhotoScene: React.FC<{ s: any; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!s.img) return null;
  if (s.mode === 'exhibit') {
    const drop = spring({ frame: f, fps, config: { damping: 14, stiffness: 90 } });
    const rot = interpolate(drop, [0, 1], [-9, -2.5]);
    return (
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', left: 140, top: 150, maxWidth: 560 }}>
          <div style={{ fontFamily: fMono, fontSize: 24, letterSpacing: 6, color: t.accent }}>{s.kicker ?? 'EXHIBIT'}</div>
          <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 64, color: '#f4f2ee', marginTop: 18, lineHeight: 1.1,
            opacity: interpolate(f, [10, 30], [0, 1], clamp) }}>{s.caption}</div>
        </div>
        <div style={{ position: 'absolute', right: 170, top: 140, width: 860, height: 640, background: '#f2efe8', padding: 22, paddingBottom: 80,
          transform: `translateY(${(1 - drop) * -500}px) rotate(${rot}deg)`, boxShadow: '0 50px 100px rgba(0,0,0,0.7)' }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}><Photo src={s.img} t={t} grade={0.6} /></div>
          <div style={{ position: 'absolute', left: 26, bottom: 22, fontFamily: fMono, fontSize: 22, color: '#333' }}>{s.label ?? ''}</div>
          <div style={{ position: 'absolute', left: '50%', top: -22, width: 180, height: 44, marginLeft: -90, background: hexA('#e8dcc0', 0.85), transform: 'rotate(3deg)' }} />
        </div>
        {s.credit && <div style={{ position: 'absolute', right: 170, bottom: 90, fontFamily: fMono, fontSize: 16, color: 'rgba(255,255,255,0.35)' }}>{s.credit}</div>}
      </AbsoluteFill>
    );
  }
  const cap = interpolate(f, [12, 30], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Photo src={s.img} t={t} dir={s.dir ?? 1} />
      {s.caption && (
        <div style={{ position: 'absolute', left: 140, bottom: 140, opacity: cap, transform: `translateY(${(1 - cap) * 30}px)` }}>
          <div style={{ width: 80 * cap, height: 4, background: t.accent, marginBottom: 22 }} />
          <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 76, color: '#fff', maxWidth: 1400, lineHeight: 1.08, textShadow: '0 6px 40px rgba(0,0,0,0.8)' }}>{s.caption}</div>
          {s.label && <div style={{ fontFamily: fMono, fontSize: 24, color: 'rgba(255,255,255,0.7)', letterSpacing: 3, marginTop: 16 }}>{s.label}</div>}
        </div>
      )}
      {s.credit && <div style={{ position: 'absolute', right: 70, bottom: 40, fontFamily: fMono, fontSize: 16, color: 'rgba(255,255,255,0.4)' }}>{s.credit}</div>}
    </AbsoluteFill>
  );
};

/* ---------- money / data flow between actors ---------- */
export const Flow: React.FC<{ s: any; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const nodes: { icon?: string; label: string; sub?: string }[] = (s.nodes ?? []).slice(0, 4);
  const edges: { label?: string; negative?: boolean }[] = s.edges ?? [];
  const n = nodes.length;
  const W = 1640, x0 = 140, gap = n > 1 ? W / (n - 1) : 0;
  const cy = 600;
  const xs = nodes.map((_, i) => (n === 1 ? 960 : x0 + i * gap));
  return (
    <AbsoluteFill>
      {s.title && <div style={{ position: 'absolute', left: 140, top: 130 }}>
        <div style={{ fontFamily: fMono, fontSize: 24, letterSpacing: 6, color: t.accent }}>{s.kicker ?? 'HOW THE MONEY MOVES'}</div>
        <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 58, color: '#f4f2ee', marginTop: 14 }}>{s.title}</div></div>}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {xs.slice(0, -1).map((x, i) => {
          const st = 20 + i * 22;
          const p = interpolate(f, [st, st + 24], [0, 1], { ...clamp, easing: ease });
          const a = x + 150, b = xs[i + 1] - 150;
          const neg = edges[i]?.negative;
          const c = neg ? t.alt : t.accent;
          const len = b - a;
          return (
            <g key={i}>
              <line x1={a} y1={cy} x2={a + len * p} y2={cy} stroke={hexA(c, 0.6)} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-f * 1.5} />
              {p > 0.95 && <polygon points={`${b},${cy} ${b - 22},${cy - 13} ${b - 22},${cy + 13}`} fill={c} />}
              {p > 0.95 && Array.from({ length: 3 }, (_, k) => {
                const q = ((f - st - 24) / 45 + k / 3) % 1;
                return <circle key={k} cx={a + len * q} cy={cy} r={9} fill={c} opacity={Math.sin(q * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />;
              })}
              {edges[i]?.label && <text x={(a + b) / 2} y={cy - 40} textAnchor="middle" fill={c} fontFamily={t.body} fontWeight={700} fontSize={40} opacity={p}>{edges[i].label}</text>}
            </g>
          );
        })}
      </svg>
      {nodes.map((nd, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i] - 160, top: cy - 150, width: 320, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}><Icon name={nd.icon} size={110} color={i === s.focus ? t.accent : '#e8e4dc'} delay={4 + i * 22} /></div>
          <div style={{ fontFamily: t.body, fontWeight: 700, fontSize: 38, color: '#f4f2ee', marginTop: 4, opacity: interpolate(f, [10 + i * 22, 26 + i * 22], [0, 1], clamp) }}>{nd.label}</div>
          {nd.sub && <div style={{ fontFamily: fMono, fontSize: 24, color: 'rgba(255,255,255,0.55)', marginTop: 8, opacity: interpolate(f, [16 + i * 22, 32 + i * 22], [0, 1], clamp) }}>{nd.sub}</div>}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ---------- animated world map: zoom, highlighted countries, pins, arcs ---------- */
const countries = (feature(world as any, (world as any).objects.countries) as any).features as any[];

export const MapScene: React.FC<{ s: any; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  const pins: { lat: number; lon: number; label?: string }[] = s.pins ?? [];
  const focus: [number, number] = s.focus ?? (pins[0] ? [pins[0].lon, pins[0].lat] : [0, 20]);
  const zoom = s.zoom ?? 2.2;
  const z = interpolate(f, [0, Math.min(90, durationInFrames * 0.6)], [1, zoom], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const proj = geoNaturalEarth1().scale(330 * z).translate([960, 560]);
  const c0 = proj(focus)!;
  const base = geoNaturalEarth1().scale(330 * z).translate([960 - (c0[0] - 960) * Math.min(1, (z - 1) / Math.max(0.01, zoom - 1)), 560 - (c0[1] - 560) * Math.min(1, (z - 1) / Math.max(0.01, zoom - 1))]);
  const path = geoPath(base);
  const hi = new Set((s.highlight ?? []).map((x: string) => x.toLowerCase()));
  const arcs: [number, number][] = s.arcs ?? [];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={path({ type: 'Sphere' } as any) ?? ''} fill={hexA('#ffffff', 0.015)} stroke={hexA('#ffffff', 0.06)} />
        {countries.map((c, i) => {
          const on = hi.has(String(c.properties.name).toLowerCase());
          return <path key={i} d={path(c) ?? ''} fill={on ? hexA(t.accent, 0.28 + 0.08 * Math.sin(f / 12)) : '#14171b'} stroke={on ? t.accent : '#2b3036'} strokeWidth={on ? 1.6 : 0.7} />;
        })}
        {arcs.map(([a, b], i) => {
          if (!pins[a] || !pins[b]) return null;
          const ip = geoInterpolate([pins[a].lon, pins[a].lat], [pins[b].lon, pins[b].lat]);
          const st = 30 + i * 15;
          const p = interpolate(f, [st, st + 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          const coords = Array.from({ length: 41 }, (_, k) => ip((k / 40) * p));
          return <path key={i} d={path({ type: 'LineString', coordinates: coords } as any) ?? ''} fill="none" stroke={s.negative ? t.alt : t.accent} strokeWidth={3} />;
        })}
        {pins.map((pn, i) => {
          const xy = base([pn.lon, pn.lat]);
          if (!xy) return null;
          const st = 20 + i * 12;
          const p = interpolate(f, [st, st + 14], [0, 1], clamp);
          const pulse = ((f - st) % 45) / 45;
          const c = s.negative ? t.alt : t.accent;
          return (
            <g key={i} opacity={p}>
              <circle cx={xy[0]} cy={xy[1]} r={8 + pulse * 40} fill="none" stroke={c} strokeOpacity={1 - pulse} strokeWidth={2} />
              <circle cx={xy[0]} cy={xy[1]} r={9} fill={c} />
              {pn.label && <text x={xy[0] + 20} y={xy[1] - 16} fill="#fff" fontFamily={fMono} fontSize={26} style={{ paintOrder: 'stroke', stroke: '#000', strokeWidth: 6 } as any}>{pn.label}</text>}
            </g>
          );
        })}
      </svg>
      {s.title && <div style={{ position: 'absolute', left: 140, bottom: 120 }}>
        <div style={{ fontFamily: fMono, fontSize: 24, letterSpacing: 6, color: t.accent }}>{s.kicker ?? ''}</div>
        <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 64, color: '#fff', marginTop: 12, textShadow: '0 4px 30px #000' }}>{s.title}</div></div>}
    </AbsoluteFill>
  );
};

/* ---------- phone with a generic app UI: notifications slide in ---------- */
export const PhoneScene: React.FC<{ s: any; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig(); const durationInFrames = useDur();
  const items: { title: string; body?: string; icon?: string; alert?: boolean }[] = (s.items ?? []).slice(0, 4);
  const enter = spring({ frame: f, fps, config: { damping: 16, stiffness: 80 } });
  const step = Math.max(18, (durationInFrames * 0.6) / Math.max(1, items.length));
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 140, top: 330, width: 760 }}>
        <div style={{ fontFamily: fMono, fontSize: 24, letterSpacing: 6, color: t.accent }}>{s.kicker ?? ''}</div>
        <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 70, color: '#f4f2ee', marginTop: 16, lineHeight: 1.08,
          opacity: interpolate(f, [6, 24], [0, 1], clamp) }}>{s.title}</div>
      </div>
      <div style={{ position: 'absolute', right: 260, top: 90, width: 470, height: 960, borderRadius: 70, background: '#0b0c0e', border: '3px solid #2a2c30',
        boxShadow: `0 60px 120px rgba(0,0,0,0.8), 0 0 80px ${hexA(t.accent, 0.15)}`,
        transform: `perspective(1600px) rotateY(${-14 + 6 * enter}deg) translateY(${(1 - enter) * 600}px)` }}>
        <div style={{ position: 'absolute', inset: 14, borderRadius: 58, overflow: 'hidden', background: `linear-gradient(180deg, #15181d, #0b0d10)` }}>
          <div style={{ position: 'absolute', top: 16, left: '50%', width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: '#000' }} />
          <div style={{ textAlign: 'center', marginTop: 110, fontFamily: t.body, fontWeight: 300, fontSize: 96, color: '#fff' }}>{s.time ?? '9:41'}</div>
          <div style={{ textAlign: 'center', fontFamily: t.body, fontSize: 24, color: 'rgba(255,255,255,0.6)' }}>{s.date ?? ''}</div>
          <div style={{ position: 'absolute', left: 18, right: 18, top: 320 }}>
            {items.map((it, i) => {
              const st = 20 + i * step;
              const p = spring({ frame: f - st, fps, config: { damping: 14, stiffness: 120 } });
              return (
                <div key={i} style={{ marginBottom: 14, borderRadius: 26, padding: '18px 20px', background: 'rgba(255,255,255,0.09)', backdropFilter: 'blur(10px)',
                  border: it.alert ? `1px solid ${hexA(t.alt, 0.7)}` : '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 14,
                  opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -60}px) scale(${0.92 + 0.08 * p})` }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: it.alert ? t.alt : t.accent, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {(() => { const C = (icons as any)[pascal(it.icon ?? 'bell')] ?? icons.Bell; return <C size={30} color="#0b0b0b" strokeWidth={2} />; })()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: t.body, fontWeight: 700, fontSize: 22, color: '#fff' }}>{it.title}</div>
                    {it.body && <div style={{ fontFamily: t.body, fontSize: 20, color: 'rgba(255,255,255,0.75)', marginTop: 4, lineHeight: 1.3 }}>{it.body}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- cash: bills drop and pile up (grow) or burn away (burn) ---------- */
const Bill: React.FC<{ t: Theme; w: number }> = ({ t, w }) => (
  <div style={{ width: w, height: w * 0.44, borderRadius: 6, background: 'linear-gradient(135deg, #2f4a3a, #1d3327)', border: '2px solid #5f8a6f',
    boxShadow: '0 6px 14px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
    <div style={{ position: 'absolute', inset: 8, border: '1px solid rgba(160,210,170,0.35)', borderRadius: 4 }} />
    <div style={{ width: w * 0.22, height: w * 0.22, borderRadius: '50%', border: '2px solid rgba(160,210,170,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Georgia, serif', fontSize: w * 0.14, color: 'rgba(200,235,205,0.9)' }}>$</div>
  </div>
);

export const CashScene: React.FC<{ s: any; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig(); const durationInFrames = useDur();
  const burn = s.mode === 'burn';
  const N = 16;
  const label = (
    <div style={{ position: 'absolute', left: 140, top: 300, width: 800 }}>
      <div style={{ fontFamily: fMono, fontSize: 24, letterSpacing: 6, color: burn ? t.alt : t.accent }}>{s.kicker ?? ''}</div>
      <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 150, color: burn ? t.alt : t.accent, lineHeight: 1, marginTop: 20,
        textShadow: `0 0 70px ${hexA(burn ? t.alt : t.accent, 0.4)}` }}>{s.value}</div>
      <div style={{ fontFamily: t.body, fontSize: 44, color: '#eee', marginTop: 24 }}>{s.label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {label}
      {Array.from({ length: N }, (_, i) => {
        const st = 6 + i * 4;
        const d = spring({ frame: f - st, fps, config: { damping: 11, stiffness: 140 } });
        const gone = burn ? interpolate(f, [durationInFrames * 0.35 + (N - i) * 5, durationInFrames * 0.35 + (N - i) * 5 + 16], [0, 1], clamp) : 0;
        const x = 1360 + Math.sin(i * 7.3) * 22, y = 860 - i * 30;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 170, top: y - (1 - d) * 900, transform: `rotate(${Math.sin(i * 3.1) * 6 + gone * 20}deg) scale(${1 - gone * 0.3})`,
            opacity: 1 - gone, filter: gone > 0 ? `brightness(${1 + gone * 2}) sepia(${gone}) hue-rotate(-30deg)` : undefined }}>
            <Bill t={t} w={340} />
          </div>
        );
      })}
      {burn && Array.from({ length: 40 }, (_, k) => {
        const life = ((f + k * 9) % 60) / 60;
        const on = f > durationInFrames * 0.35;
        return <div key={k} style={{ position: 'absolute', left: 1240 + ((k * 53) % 260), top: 900 - life * 600, width: 6, height: 6, borderRadius: 3,
          background: t.alt, opacity: on ? (1 - life) * 0.9 : 0, boxShadow: `0 0 12px ${t.alt}` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- statement with an icon (or image) beside it ---------- */
export const IconStatement: React.FC<{ s: any; t: Theme; Text: React.FC<any> }> = ({ s, t, Text }) => {
  if (s.img) {
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 900, WebkitMaskImage: 'linear-gradient(90deg, #000 55%, transparent)', maskImage: 'linear-gradient(90deg, #000 55%, transparent)' }}>
          <Photo src={s.img} t={t} />
        </div>
        <div style={{ position: 'absolute', left: 860, right: 140, top: 0, bottom: 0, display: 'flex', alignItems: 'center' }}>
          <Text text={s.text} t={t} size={s.size ?? 70} align="left" maxW={920} />
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 90, padding: '0 150px' }}>
      <Icon name={s.icon} size={230} color={s.text?.includes('!') ? t.alt : t.accent} delay={2} />
      <Text text={s.text} t={t} size={s.size ?? 72} align="left" maxW={1050} start={10} />
    </AbsoluteFill>
  );
};
