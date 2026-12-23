// Shell for the nightly format trials (LAB.md). A format draws pictures only; voice, sound effects, music and the subscribe button live here.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Item } from '../toon/Places';
import { pop } from '../atlas/Atlas';
import { FORMATS } from './index';
/** One spoken line. dur = frames, amp = loudness of the voice per frame (0..1, moves the mouth). Everything else in the JSON beat is free for the format. */
export type LabBeat = { say: string; by?: string; dur: number; vo?: number; amp?: number[]; audio?: string; song?: string; subscribe?: boolean; sfx?: { n: string; at?: number; v?: number }[]; [k: string]: any };
/** g = frame of the whole film where this beat starts (use g + useCurrentFrame() for motion that must not jump at a cut). */
export type ShotProps = { b: LabBeat; g: number; i: number; beats: LabBeat[] };
export type LabFormat = { Shot: React.FC<ShotProps>; Thumb: React.FC<any> };
export type LabFilm = { format: string; beats: LabBeat[]; music?: string };
export const labLength = (b: LabBeat[]) => Math.max(1, b.reduce((a, x) => a + x.dur, 0));

const Button: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><svg viewBox="0 0 1920 1080"><g transform={`translate(960,860) scale(${1.5 * pop(f, 10)})`}><Item n="subscribe" f={f} lf={f} /></g></svg></AbsoluteFill>; };
export const Lab: React.FC<LabFilm> = ({ format, beats, music }) => {
  const F = FORMATS[format], at: number[] = []; let n = 0;
  beats.forEach((b) => { at.push(n); n += b.dur; });
  if (!F) return null;
  const parts: { src: string; from: number }[] = music ? [{ src: music, from: 0 }] : [];
  beats.forEach((b, i) => { if (b.song) { const p = { src: `songs/${b.song}.mp3`, from: at[i] }; if (i === 0) parts[0] = p; else parts.push(p); } });
  return <AbsoluteFill style={{ background: '#0b1836' }}>
    {beats.map((b, i) => <Sequence key={i} from={at[i]} durationInFrames={b.dur}><F.Shot b={b} g={at[i]} i={i} beats={beats} />
      {b.subscribe && <Button />}
      {b.audio && <Audio src={staticFile(b.audio)} />}
      {b.audio && b.sfx?.map((s, k) => <Sequence key={k} from={s.at ?? 0}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={s.v ?? 0.2} /></Sequence>)}</Sequence>)}
    {parts.map((p, i) => <Sequence key={`m${i}`} from={p.from} durationInFrames={Math.max(1, (parts[i + 1]?.from ?? n) - p.from)}><Audio src={staticFile(p.src)} volume={0.1} loop /></Sequence>)}
  </AbsoluteFill>;
};
export const LabThumb: React.FC<any> = ({ format, ...p }) => { const F = FORMATS[format]; return F ? <F.Thumb {...p} /> : null; };
