import React from 'react';
import { icons } from 'lucide-react';
import { AbsoluteFill, Audio, Composition, Easing, Img, Sequence, Still, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES, SceneData } from './scenes';
import { DurCtx } from './dur';
import { Short, shortLength, ShortProps } from './Short';
import { Stage } from './stage';
import { Story, storyLength, StoryProps } from './Story';
import { ToyStory, toyLength, ToyProps } from './toy/Toy';
import { WhatIf, whatIfLength, WhatIfProps } from './toy/WhatIf';
import { Explainer, explainerLength, ExplainerProps } from './toy/Explainer';
import { Scene3D, scene3dLength, Scene3DProps } from './scene3d/Scene3D';
import { ToonDemo } from './toon/Demo';
import { Avatar, Banner } from './toon/Brand';
import { ThumbProps as ToonThumbProps, ToonThumb } from './toon/Thumb';
import { ToonFilm, ToonPlayer, ToonShort, toonLength } from './toon/Player';
import { Atlas, AtlasFilm, atlasLength } from './atlas/Atlas';
import { Lab, LabFilm, LabThumb, labLength } from './lab/Lab';
import { THEMES, Theme, hexA, fMono } from './theme';

export type DocProps = { channel: string; scenes: SceneData[]; music?: string; musicVolume?: number };

const OVER = 10; // frames two scenes overlap during a transition
const TRANS = ['whip', 'fade', 'zoom', 'fade', 'slide'];

const SceneWrap: React.FC<{ s: SceneData; t: Theme; i: number; last: boolean }> = ({ s, t, i, last }) => {
  const f = useCurrentFrame();
  const durationInFrames = s.dur;
  const kind = i === 0 ? 'fade' : s.type === 'chapter' ? 'zoom' : TRANS[i % TRANS.length];
  const p = interpolate(f, [0, OVER], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const out = last ? interpolate(f, [durationInFrames - 20, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  let style: React.CSSProperties = { opacity: Math.min(p, out) };
  if (kind === 'whip') style = { transform: `translateX(${(1 - p) * 100}%)`, filter: p < 1 ? `blur(${(1 - p) * 24}px)` : undefined, opacity: out };
  if (kind === 'slide') style = { transform: `translateY(${(1 - p) * 100}%)`, opacity: out };
  if (kind === 'zoom') style = { transform: `scale(${1.5 - 0.5 * p})`, opacity: Math.min(p, out), filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined };
  const C = SCENES[s.type] ?? SCENES.statement;
  return (
    <AbsoluteFill style={style}>
      <DurCtx.Provider value={s.dur}><Stage t={t} seed={i + 1}><C s={s} t={t} /></Stage></DurCtx.Provider>
      {s.audio && <Audio src={staticFile(s.audio)} />}
    </AbsoluteFill>
  );
};

const Corner: React.FC<{ t: Theme; chapter?: string; n?: number }> = ({ t, chapter, n }) => (
  <>
    <div style={{ position: 'absolute', right: 70, top: 56, fontFamily: fMono, fontSize: 20, letterSpacing: 5, color: 'rgba(255,255,255,0.35)' }}>
      <span style={{ color: t.accent }}>■</span> {t.name}
    </div>
    {chapter && <div style={{ position: 'absolute', left: 70, top: 56, fontFamily: fMono, fontSize: 20, letterSpacing: 3, color: 'rgba(255,255,255,0.4)' }}>
      <span style={{ color: t.accent }}>{String(n).padStart(2, '0')}</span>  {chapter.toUpperCase()}</div>}
  </>
);

export const docLength = (scenes: SceneData[]) => Math.max(1, scenes.reduce((a, s) => a + s.dur, 0) - OVER * Math.max(0, scenes.length - 1));

export const Doc: React.FC<DocProps> = ({ channel, scenes, music, musicVolume = 0.12 }) => {
  const t = THEMES[channel] ?? THEMES.money;
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  let at = 0, chap: string | undefined, chapN = 0;
  const seqs = scenes.map((s, i) => {
    const from = at; at += s.dur - OVER;
    if (s.type === 'chapter' && from <= f) { chap = s.title; chapN = s.n ?? chapN + 1; }
    return <Sequence key={i} from={from} durationInFrames={s.dur}><SceneWrap s={s} t={t} i={i} last={i === scenes.length - 1} /></Sequence>;
  });
  const curType = (() => { let a = 0; for (const s of scenes) { if (f < a + s.dur - OVER) return s.type; a += s.dur - OVER; } return ''; })();
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      {seqs}
      <Corner t={t} chapter={curType === 'chapter' ? undefined : chap} n={chapN} />
      {music && <Audio src={staticFile(music)} loop volume={(fr) => musicVolume * Math.min(1, fr / (2 * fps), (durationInFrames - fr) / (3 * fps))} />}
    </AbsoluteFill>
  );
};

export type ThumbProps = { channel: string; text: string; big?: string; tag?: string; img?: string; icon?: string };

export const Thumb: React.FC<ThumbProps> = ({ channel, text, big, tag, img, icon }) => {
  const t = THEMES[channel] ?? THEMES.money;
  const words = text.split(/\s+/);
  return (
    <AbsoluteFill style={{ background: t.bg, overflow: 'hidden' }}>
      {img && <Img src={staticFile(img)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.25) contrast(1.15) brightness(0.7)' }} />}
      {img && <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${hexA(t.bg, 0.95)} 0%, ${hexA(t.bg, 0.6)} 45%, transparent 80%)` }} />}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(1000px 800px at 78% 40%, ${hexA(t.accent, img ? 0.2 : 0.35)}, transparent 65%)` }} />
      {!img && !big && icon && <div style={{ position: 'absolute', right: 40, top: 40, filter: `drop-shadow(0 0 60px ${hexA(t.accent, 0.8)})` }}>
        {(() => { const C = (icons as any)[icon.replace(/(^|-)(\w)/g, (_: string, __: string, c: string) => c.toUpperCase())]; return C ? <C size={420} color={t.accent} strokeWidth={1.3} /> : null; })()}</div>}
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
      calculateMetadata={({ props }) => ({ durationInFrames: docLength(props.scenes) })} />
    <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ channel: 'money', scenes: [{ type: 'rank', dur: 150, rank: 5, title: 'Lehman Brothers', value: '$639B', icon: 'landmark', say: 'Number five. Lehman Brothers, six hundred thirty nine billion dollars.' }] } as ShortProps}
      calculateMetadata={({ props }) => ({ durationInFrames: shortLength(props.scenes) })} />
    <Composition id="Story" component={Story} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ channel: 'business', cast: {}, beats: [{ say: 'test', dur: 60, set: 'office' }] } as StoryProps}
      calculateMetadata={({ props }) => ({ durationInFrames: storyLength(props.beats) })} />
    <Composition id="ToyStory" component={ToyStory} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ channel: 'money', cast: {}, beats: [{ say: 'test', dur: 60, set: 'city', cam: { from: [0, 3, 12], look: [0, 1.5, 0] } }] } as ToyProps}
      calculateMetadata={({ props }) => ({ durationInFrames: toyLength(props.beats) })} />
    <Composition id="WhatIf" component={WhatIf} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ channel: 'money', beats: [{ say: 'test', dur: 60, kind: 'earth' }] } as WhatIfProps}
      calculateMetadata={({ props }) => ({ durationInFrames: whatIfLength(props.beats) })} />
    <Composition id="Explainer" component={Explainer} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ channel: 'money', beats: [{ say: 'test', dur: 60, scene: 'room' }] } as ExplainerProps}
      calculateMetadata={({ props }) => ({ durationInFrames: explainerLength(props.beats) })} />
    <Composition id="Scene3D" component={Scene3D} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ timings: { words: [], times: [], duration: 10, segments: [], hussBeats: [] } } as Scene3DProps}
      calculateMetadata={({ props }) => ({ durationInFrames: scene3dLength(props) })} />
    <Composition id="Scene3DLong" component={Scene3D} width={1920} height={1080} fps={30} durationInFrames={300}
      defaultProps={{ timings: { words: [], times: [], duration: 10, segments: [], hussBeats: [] } } as Scene3DProps}
      calculateMetadata={({ props }) => ({ durationInFrames: scene3dLength(props) })} />
    <Composition id="Toon" component={ToonPlayer} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{ beats: [{ say: '', dur: 60, cam: [960, 540, 1], cast: [] }] } as ToonFilm}
      calculateMetadata={({ props }) => ({ durationInFrames: toonLength(props.beats) })} />
    <Composition id="ToonShort" component={ToonShort} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ beats: [{ say: '', dur: 60, cam: [960, 540, 1], cast: [] }] } as ToonFilm}
      calculateMetadata={({ props }) => ({ durationInFrames: toonLength(props.beats) })} />
    <Composition id="Atlas" component={Atlas} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{ beats: [{ say: '', dur: 60, cam: [0, 20, 1] }] } as AtlasFilm}
      calculateMetadata={({ props }) => ({ durationInFrames: atlasLength(props.beats) })} />
    <Composition id="Lab" component={Lab} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{ format: '', beats: [{ say: '', dur: 60 }] } as LabFilm}
      calculateMetadata={({ props }) => ({ durationInFrames: labLength(props.beats) })} />
    <Still id="LabThumb" component={LabThumb} width={1280} height={720} defaultProps={{ format: '' }} />
    <Still id="Avatar" component={Avatar} width={1024} height={1024} />
    <Still id="Banner" component={Banner} width={2560} height={1440} />
    <Still id="ToonThumb" component={ToonThumb} width={1280} height={720} defaultProps={{ a: '“what if', b: 'you?!”', cast: [] } as ToonThumbProps} />
    <Still id="ToonDemo" component={ToonDemo} width={1920} height={1080} defaultProps={{ view: 'sheet' }} />
    <Still id="Thumb" component={Thumb} width={1280} height={720} defaultProps={{ channel: 'business', text: 'The bank that *vanished*', big: '$40B', tag: 'IN 72 HOURS' }} />
  </>
);
