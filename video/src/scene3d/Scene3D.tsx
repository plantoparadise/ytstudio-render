// Hosts a vhoo-style scene module (createScene contract) inside Remotion: raw three.js renderer,
// word-synced Fredoka captions, Edge-TTS voice track with spliced huss clips.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import * as avatarKit from '../vhoo/avatar-kit.js';
// @ts-ignore build.py copies the job's scene here
import { createScene } from './job.js';

const { fontFamily } = loadFont('normal', { weights: ['600', '700'] });

export type Timings = {
  words: string[]; times: [number, number][]; duration: number;
  segments: { kind: string; t0: number; t1: number; text?: string; clip?: string; hits?: [number, number][] }[];
  hussBeats: { kind: string; t0: number; t1: number; hits: [number, number][] }[];
};
export type Scene3DProps = { timings: Timings; audio?: string; music?: string; tail?: number; captions?: boolean };

export const scene3dLength = (p: Scene3DProps) => Math.ceil(((p.timings?.duration || 10) + (p.tail ?? 0.6)) * 30);

type Built = { scene: THREE.Scene; camera: THREE.Camera; update: (t: number, f: number, fps: number) => void };

// Captions: 1-3 word chunks split on pauses / punctuation, active word highlighted
function chunks(t: Timings) {
  const out: { w: string[]; ts: [number, number][]; a: number; b: number }[] = [];
  let cur: { w: string[]; ts: [number, number][] } = { w: [], ts: [] };
  const flush = () => { if (cur.w.length) out.push({ ...cur, a: cur.ts[0][0], b: cur.ts[cur.ts.length - 1][1] }); cur = { w: [], ts: [] }; };
  t.words.forEach((w, i) => {
    const gap = i > 0 ? t.times[i][0] - t.times[i - 1][1] : 0;
    if (cur.w.length && (gap > 0.25 || cur.w.length >= 3)) flush();
    cur.w.push(w); cur.ts.push(t.times[i]);
    if (/[.,!?]$/.test(w)) flush();
  });
  flush();
  for (let i = 0; i < out.length - 1; i++) out[i].b = Math.min(out[i + 1].a, out[i].b + 0.35);
  return out;
}

const Captions: React.FC<{ t: number; timings: Timings }> = ({ t, timings }) => {
  const list = React.useMemo(() => chunks(timings), [timings]);
  const c = list.find((x) => t >= x.a - 0.03 && t < x.b + 0.12);
  if (!c) return null;
  const pop = Math.min(1, (t - c.a + 0.03) / 0.09);
  return (
    <div style={{ position: 'absolute', top: '72%', left: 60, right: 60, transform: `translateY(-50%) scale(${0.86 + 0.14 * pop})`, textAlign: 'center' }}>
      {c.w.map((w, i) => {
        const on = t >= c.ts[i][0] - 0.02;
        const now = on && (i === c.w.length - 1 || t < c.ts[i + 1][0]);
        return (
          <span key={i} style={{
            fontFamily, fontWeight: 700, fontSize: 92, lineHeight: 1.1, margin: '0 12px', display: 'inline-block',
            color: now ? '#ffe14d' : '#ffffff', opacity: on ? 1 : 0.0,
            WebkitTextStroke: '12px #111', paintOrder: 'stroke fill',
            textShadow: '0 8px 0 rgba(0,0,0,0.35)',
          }}>{w.replace(/[.,!?]+$/, '').toUpperCase()}</span>
        );
      })}
    </div>
  );
};

export const Scene3D: React.FC<Scene3DProps> = ({ timings, audio = 'job/vo.mp3', music, captions = true }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const ref = useRef<{ r: THREE.WebGLRenderer; b: Built } | null>(null);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('scene3d init', { timeoutInMilliseconds: 120000 }));

  useEffect(() => {
    let dead = false;
    (async () => {
      await document.fonts.load(`700 80px ${fontFamily}`).catch(() => {});
      const r = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true });
      r.setSize(width, height, false);
      r.setPixelRatio(1);
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
      r.outputColorSpace = THREE.SRGBColorSpace;
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.05;
      const b: Built = await createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration: durationInFrames / fps, fps, timings });
      if (dead) return;
      ref.current = { r, b };
      setReady(true);
      continueRender(handle);
    })().catch((e) => { console.error(e); throw e; });
    return () => { dead = true; };
  }, []);

  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const { r, b } = ref.current;
    b.update(frame / fps, frame, fps);
    r.render(b.scene, b.camera);
  }, [frame, ready]);

  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <canvas ref={canvas} width={width} height={height} style={{ width, height }} />
      {captions && <Captions t={t} timings={timings} />}
      {audio && <Audio src={staticFile(audio)} />}
      {music && <Audio src={staticFile(music)} volume={(f) => {
        const ts = f / fps;
        const talk = timings.times.some(([a, b]) => ts >= a - 0.1 && ts <= b + 0.15);
        const end = Math.min(1, Math.max(0, (durationInFrames / fps - ts) / 0.8));
        return (talk ? 0.14 : 0.3) * end;
      }} />}
    </AbsoluteFill>
  );
};
