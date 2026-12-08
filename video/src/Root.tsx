import React from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, Still, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES, SceneData } from './scenes';
import { Stage } from './stage';
import { THEMES, Theme, hexA, fMono } from './theme';

export type DocProps = { channel: string; scenes: SceneData[]; music?: string; musicVolume?: number };

const FADE = 12;

const SceneWrap: React.FC<{ s: SceneData; t: Theme; i: number }> = ({ s, t, i }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = Math.min(interpolate(f, [0, FADE], [0, 1], { extrapolateRight: 'clamp' }), interpolate(f, [durationInFrames - FADE, durationInFrames], [1, 0], { extrapolateLeft: 'clamp' }));
  const C = SCENES[s.type] ?? SCENES.statement;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Stage t={t} seed={i + 1}><C s={s} t={t} /></Stage>
      {s.audio && <Audio src={staticFile(s.audio)} />}
    </AbsoluteFill>
  );
};

const Corner: React.FC<{ t: Theme }> = ({ t }) => (
  <div style={{ position: 'absolute', right: 70, top: 56, fontFamily: fMono, fontSize: 20, letterSpacing: 5, color: 'rgba(255,255,255,0.35)' }}>
    <span style={{ color: t.accent }}>■</span> {t.name}
  </div>
);

export const Doc: React.FC<DocProps> = ({ channel, scenes, music, musicVolume = 0.12 }) => {
  const t = THEMES[channel] ?? THEMES.money;
  const { durationInFrames, fps } = useVideoConfig();
  let at = 0;
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      {scenes.map((s, i) => {
        const from = at; at += s.dur;
        return <Sequence key={i} from={from} durationInFrames={s.dur}><SceneWrap s={s} t={t} i={i} /></Sequence>;
      })}
      <Corner t={t} />
      {music && <Audio src={staticFile(music)} loop volume={(f) => musicVolume * Math.min(1, f / (2 * fps), (durationInFrames - f) / (3 * fps))} />}
    </AbsoluteFill>
  );
};

export type ThumbProps = { channel: string; text: string; big?: string; tag?: string };

export const Thumb: React.FC<ThumbProps> = ({ channel, text, big, tag }) => {
  const t = THEMES[channel] ?? THEMES.money;
  const words = text.split(/\s+/);
  return (
    <AbsoluteFill style={{ background: t.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(1000px 800px at 78% 40%, ${hexA(t.accent, 0.35)}, transparent 65%)` }} />
      {big && <div style={{ position: 'absolute', right: 60, top: 40, fontFamily: t.head, fontWeight: t.headWeight, fontSize: 250, lineHeight: 1, color: t.accent,
        textShadow: `0 0 120px ${hexA(t.accent, 0.6)}`, letterSpacing: -6 }}>{big}</div>}
      <div style={{ position: 'absolute', left: 70, bottom: 60, width: 1140, fontFamily: t.head, fontWeight: t.headWeight, fontSize: big ? 112 : 140,
        lineHeight: 1.02, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,0.8)', textTransform: t.id === 'business' ? 'none' : 'uppercase' }}>
        {words.map((w, i) => <span key={i} style={{ color: w.startsWith('*') ? t.accent : undefined }}>{w.replace(/^\*/, '')} </span>)}
      </div>
      {tag && <div style={{ position: 'absolute', left: 90, top: 90, background: t.alt, color: '#fff', fontFamily: fMono, fontWeight: 700, fontSize: 44, padding: '10px 26px', letterSpacing: 3 }}>{tag}</div>}
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 200px 40px rgba(0,0,0,0.7)' }} />
    </AbsoluteFill>
  );
};

const demo: DocProps = {
  channel: 'business',
  scenes: [
    { type: 'hook', dur: 120, text: 'In *2008* one bank lost !$40 billion in a weekend.' },
    { type: 'number', dur: 120, value: 40000000000, prefix: '$', label: 'lost in 72 hours', negative: true },
  ],
};

export const Root: React.FC = () => (
  <>
    <Composition id="Doc" component={Doc} width={1920} height={1080} fps={30} durationInFrames={240} defaultProps={demo}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.scenes.reduce((a, s) => a + s.dur, 0)) })} />
    <Still id="Thumb" component={Thumb} width={1280} height={720} defaultProps={{ channel: 'business', text: 'The bank that *vanished*', big: '$40B', tag: 'IN 72 HOURS' }} />
  </>
);
