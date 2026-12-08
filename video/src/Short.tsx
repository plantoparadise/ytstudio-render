import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEMES, Theme, hexA, fMono } from './theme';
import { Icon, iconExists } from './fx';
import { Grain } from './stage';
import { fmt } from './scenes';

/* Vertical 1080x1920 Shorts: ranking countdowns and one-fact teasers, with word-synced captions. */

export type ShortScene = {
  type: 'hook' | 'rank' | 'fact' | 'number' | 'end';
  dur: number; audio?: string; say?: string;
  text?: string; rank?: number; title?: string; value?: string; label?: string;
  icon?: string; img?: string; num?: number; prefix?: string; suffix?: string; negative?: boolean;
};
export type ShortProps = { channel: string; scenes: ShortScene[]; music?: string; title?: string };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const Bg: React.FC<{ t: Theme; img?: string; dur: number }> = ({ t, img, dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: t.bg, overflow: 'hidden' }}>
      {img && <Img src={staticFile(img)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${1.15 + 0.12 * (f / dur)})`, filter: 'grayscale(0.3) brightness(0.55) contrast(1.1)' }} />}
      {img && <div style={{ position: 'absolute', inset: 0, background: hexA(t.accent, 0.15), mixBlendMode: 'color' }} />}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(900px 900px at 50% 38%, ${hexA(t.accent, img ? 0.08 : 0.16)}, transparent 70%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${hexA(t.bg, 0.4)}, transparent 25%, transparent 50%, ${hexA(t.bg, 0.95)} 85%)` }} />
    </AbsoluteFill>
  );
};

/** word-by-word captions, 3 words per chunk, timed proportionally to word length over the clip */
const Captions: React.FC<{ text: string; t: Theme; dur: number; lead?: number }> = ({ text, t, dur, lead = 10 }) => {
  const f = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const weights = words.map((w) => 1 + w.length * 0.5);
  const total = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(1, dur - lead - 14);
  let acc = 0;
  const starts = weights.map((w) => { const s = lead + (acc / total) * span; acc += w; return s; });
  let cur = 0;
  for (let i = 0; i < words.length; i++) if (f >= starts[i]) cur = i;
  const c0 = Math.floor(cur / 3) * 3;
  const chunk = words.slice(c0, c0 + 3);
  if (f < lead - 2) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1240, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px' }}>
      {chunk.map((w, k) => {
        const i = c0 + k;
        const on = i === cur;
        const pop = interpolate(f, [starts[i], starts[i] + 5], [0.8, 1], clamp);
        return (
          <span key={i} style={{ fontFamily: t.id === 'business' ? 'Inter' : t.body, fontWeight: 900, fontSize: 92, lineHeight: 1.15, textTransform: 'uppercase',
            color: on ? t.accent : '#fff', opacity: f >= starts[i] ? 1 : 0.35, transform: `scale(${f >= starts[i] ? pop : 1})`, display: 'inline-block',
            WebkitTextStroke: '3px #000', paintOrder: 'stroke', textShadow: '0 8px 30px rgba(0,0,0,0.9)' }}>{w.replace(/[*!]/g, '')}</span>
        );
      })}
    </div>
  );
};

const RankScene: React.FC<{ s: ShortScene; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hit = spring({ frame: f, fps, config: { damping: 9, stiffness: 160 } });
  const c = s.negative ? t.alt : t.accent;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 200, width: '100%', textAlign: 'center', fontFamily: t.head, fontWeight: t.headWeight, fontSize: 380, lineHeight: 1,
        color: c, transform: `scale(${0.4 + 0.6 * hit}) rotate(${(1 - hit) * -12}deg)`, textShadow: `0 0 120px ${hexA(c, 0.6)}` }}>#{s.rank}</div>
      <div style={{ position: 'absolute', top: 640, left: 70, right: 70, textAlign: 'center', opacity: interpolate(f, [6, 16], [0, 1], clamp) }}>
        <div style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 86, color: '#fff', lineHeight: 1.05 }}>{s.title}</div>
        {s.value && <div style={{ fontFamily: fMono, fontWeight: 700, fontSize: 64, color: c, marginTop: 26 }}>{s.value}</div>}
      </div>
      {!s.img && iconExists(s.icon) && <div style={{ position: 'absolute', top: 960, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Icon name={s.icon} size={150} color={c} delay={8} /></div>}
    </AbsoluteFill>
  );
};

const FactScene: React.FC<{ s: ShortScene; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const words = (s.text ?? '').split(/\s+/);
  return (
    <AbsoluteFill>
      {iconExists(s.icon) && <div style={{ position: 'absolute', top: 260, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Icon name={s.icon} size={220} color={(s.text ?? '').includes('!') ? t.alt : t.accent} /></div>}
      <div style={{ position: 'absolute', top: iconExists(s.icon) ? 720 : 480, left: 80, right: 80, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 24px' }}>
        {words.map((w, i) => {
          const p = interpolate(f, [4 + i * 3, 14 + i * 3], [0, 1], { ...clamp, easing: ease });
          const acc = w.startsWith('*'), alt = w.startsWith('!');
          return <span key={i} style={{ fontFamily: t.head, fontWeight: t.headWeight, fontSize: 96, lineHeight: 1.1, color: acc ? t.accent : alt ? t.alt : '#fff',
            opacity: p, transform: `translateY(${(1 - p) * 30}px)`, display: 'inline-block' }}>{acc || alt ? w.slice(1) : w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const NumberScene: React.FC<{ s: ShortScene; t: Theme }> = ({ s, t }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const c = s.negative ? t.alt : t.accent;
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ marginTop: 420, fontFamily: t.head, fontWeight: t.headWeight, fontSize: 230, color: c, textShadow: `0 0 100px ${hexA(c, 0.5)}` }}>
        {s.prefix ?? ''}{fmt((s.num ?? 0) * p)}{s.suffix ?? ''}</div>
      <div style={{ fontFamily: t.body, fontSize: 56, color: '#eee', marginTop: 20, textAlign: 'center', padding: '0 90px' }}>{s.label}</div>
    </AbsoluteFill>
  );
};

const EndScene: React.FC<{ s: ShortScene; t: Theme }> = ({ s, t }) => (
  <AbsoluteFill><FactScene s={{ ...s, text: s.text ?? 'Full story on the channel', icon: s.icon ?? 'play' }} t={t} /></AbsoluteFill>
);

const MAP: Record<string, React.FC<{ s: ShortScene; t: Theme }>> = { hook: FactScene, fact: FactScene, rank: RankScene, number: NumberScene, end: EndScene };

export const shortLength = (scenes: ShortScene[]) => Math.max(1, scenes.reduce((a, s) => a + s.dur, 0));

export const Short: React.FC<ShortProps> = ({ channel, scenes, music }) => {
  const t = THEMES[channel] ?? THEMES.money;
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      {scenes.map((s, i) => {
        const from = at; at += s.dur;
        const C = MAP[s.type] ?? FactScene;
        return (
          <Sequence key={i} from={from} durationInFrames={s.dur}>
            <AbsoluteFill style={{ opacity: 1 }}>
              <Bg t={t} img={s.img} dur={s.dur} />
              <C s={s} t={t} />
              {s.say && <Captions text={s.say} t={t} dur={s.dur} />}
              {s.audio && <Audio src={staticFile(s.audio)} />}
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {/* progress bar keeps people watching to the end */}
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 10, width: `${(f / durationInFrames) * 100}%`, background: t.accent }} />
      <div style={{ position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontFamily: fMono, fontSize: 30, letterSpacing: 6, color: 'rgba(255,255,255,0.5)' }}>
        <span style={{ color: t.accent }}>■</span> {t.name}</div>
      {music && <Audio src={staticFile(music)} loop volume={0.08} />}
      <Grain o={0.06} />
    </AbsoluteFill>
  );
};
