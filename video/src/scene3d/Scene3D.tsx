// Hosts a vhoo-style scene module (createScene contract) inside Remotion: raw three.js renderer,
// word-synced Fredoka captions, Edge-TTS voice track with spliced huss clips.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
// @ts-ignore plain JS kit
import { AnimeShader } from './story/fx.js';
import { loadFont as loadSerif } from '@remotion/google-fonts/LibreBaskerville';
import { loadFont as loadCaps } from '@remotion/google-fonts/Cinzel';
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import * as avatarKit from '../vhoo/avatar-kit.js';
// @ts-ignore build.py copies the job's scene here
import { createScene } from './job.js';

const { fontFamily } = loadFont('normal', { weights: ['600', '700'] });
const serif = loadSerif('normal', { weights: ['700'] }).fontFamily;
const caps = loadCaps('normal', { weights: ['900'] }).fontFamily;

export type Timings = {
  words: string[]; times: [number, number][]; duration: number;
  segments: { kind: string; t0: number; t1: number; text?: string; clip?: string; hits?: [number, number][] }[];
  hussBeats: { kind: string; t0: number; t1: number; hits: [number, number][] }[];
};
export type Scene3DProps = { timings: Timings; audio?: string; music?: string; musicFrom?: number; musicLow?: number; musicHigh?: number; tail?: number; captions?: boolean; captionStyle?: 'pop' | 'serif' | 'aura'; qaStrict?: boolean; plan?: any; endCard?: string; endCardSub?: string; thumbText?: string; labels?: Label[]; cta?: number };
export type Label = { t0: number; t1: number; text?: string; color?: string; steps?: string[]; on?: number };

export const scene3dLength = (p: Scene3DProps) => Math.ceil(((p.timings?.duration || 10) + (p.tail ?? 0.6)) * 30);

type Post = { impact?: number; flash?: number; ca?: number; blur?: number; center?: [number, number]; focus?: number; aperture?: number; grade?: number; desat?: number; capY?: number };
type Built = { scene: THREE.Scene; camera: THREE.Camera; update: (t: number, f: number, fps: number) => void; post?: Post; dof?: boolean; bloom?: [number, number, number]; exposure?: number };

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

const Captions: React.FC<{ t: number; timings: Timings; land?: boolean }> = ({ t, timings, land }) => {
  const list = React.useMemo(() => chunks(timings), [timings]);
  const c = list.find((x) => t >= x.a - 0.03 && t < x.b + 0.12);
  if (!c) return null;
  const pop = Math.min(1, (t - c.a + 0.03) / 0.09);
  return (
    <div style={{ position: 'absolute', top: land ? '84%' : '72%', left: 60, right: 60, transform: `translateY(-50%) scale(${0.86 + 0.14 * pop})`, textAlign: 'center' }}>
      {c.w.map((w, i) => {
        const on = t >= c.ts[i][0] - 0.02;
        const now = on && (i === c.w.length - 1 || t < c.ts[i + 1][0]);
        return (
          <span key={i} style={{
            fontFamily, fontWeight: 700, fontSize: land ? 70 : 92, lineHeight: 1.1, margin: '0 12px', display: 'inline-block',
            color: now ? '#ffe14d' : '#ffffff', opacity: on ? 1 : 0.0,
            WebkitTextStroke: land ? '10px #111' : '12px #111', paintOrder: 'stroke fill',
            textShadow: '0 8px 0 rgba(0,0,0,0.35)',
          }}>{w.replace(/[.,!?]+$/, '').toUpperCase()}</span>
        );
      })}
    </div>
  );
};

// Serif "anime edit" captions: whole phrase at once, ALL-CAPS words in the script are the punch word (big Cinzel line)
const SerifCaptions: React.FC<{ t: number; timings: Timings; land?: boolean }> = ({ t, timings, land }) => {
  const list = React.useMemo(() => chunks(timings), [timings]);
  const c = list.find((x) => t >= x.a - 0.05 && t < x.b + 0.25);
  if (!c) return null;
  const u = Math.min(1, (t - c.a + 0.05) / 0.16);
  const back = 1 + 2.6 * Math.pow(u - 1, 3) + 1.6 * Math.pow(u - 1, 2);
  const lines: { w: string; big: boolean }[][] = [];
  let cur: { w: string; big: boolean }[] = [];
  c.w.forEach((w) => {
    const clean = w.replace(/[^A-Za-z']/g, '');
    const big = clean.length > 1 && clean === clean.toUpperCase();
    if (big) { if (cur.length) lines.push(cur); lines.push([{ w, big }]); cur = []; } else cur.push({ w, big });
  });
  if (cur.length) lines.push(cur);
  const sh = '0 4px 18px rgba(0,0,0,0.85), 0 2px 3px rgba(0,0,0,0.9)';
  return (
    <div style={{ position: 'absolute', top: land ? '80%' : '66%', left: 50, right: 50, transform: `translateY(-50%) scale(${0.7 + 0.3 * back})`, opacity: Math.min(1, u * 2), textAlign: 'center', color: '#fff' }}>
      {lines.map((ln, i) => (
        <div key={i} style={ln[0].big
          ? { fontFamily: caps, fontWeight: 900, fontSize: land ? 120 : 150, lineHeight: 1.0, letterSpacing: 2, textShadow: sh + ', 0 0 30px rgba(255,255,255,0.25)' }
          : { fontFamily: serif, fontWeight: 700, fontSize: land ? 58 : 70, lineHeight: 1.15, textShadow: sh }}>
          {ln.map((x) => x.w).join(' ')}
        </div>
      ))}
    </div>
  );
};

// "Aura" captions: carved gold / silver serif, words appear as they are spoken, the last or ALL-CAPS word is gold and bigger
const AuraCaptions: React.FC<{ t: number; timings: Timings; land?: boolean; y?: number }> = ({ t, timings, land, y = 0.78 }) => {
  const list = React.useMemo(() => chunks(timings), [timings]);
  const c = list.find((x) => t >= x.a - 0.04 && t < x.b + 0.3);
  if (!c) return null;
  const metal = (gold: boolean) => ({ backgroundImage: gold ? 'linear-gradient(180deg,#fffbe2 12%,#f7dc8c 46%,#b98532 58%,#ffe9a8 88%)' : 'linear-gradient(180deg,#ffffff 15%,#e3e9f5 48%,#8f9db8 60%,#eef3ff 90%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' });
  const caps1 = (w: string) => { const k = w.replace(/[^A-Za-z']/g, ''); return k.length > 1 && k === k.toUpperCase(); };
  return (
    <div style={{ position: 'absolute', top: `${y * 100}%`, left: 60, right: 60, transform: 'translateY(-50%)', textAlign: 'center', filter: 'drop-shadow(0 3px 1px rgba(10,8,30,.95)) drop-shadow(0 0 12px rgba(0,0,0,.75))' }}>
      {c.w.map((w, i) => {
        const big = caps1(w), u = Math.min(1, Math.max(0, (t - c.ts[i][0] + 0.05) / 0.12)), gold = big || i === c.w.length - 1;
        return <span key={i} style={{ display: big ? 'block' : 'inline-block', fontFamily: serif, fontWeight: 700, fontSize: (big ? 128 : 78) * (land ? 0.8 : 1), lineHeight: big ? 1.12 : 1.3, margin: '0 11px', opacity: u, transform: `scale(${0.9 + 0.1 * u})`, ...metal(gold) }}>{w}</span>;
      })}
    </div>
  );
};

// Wordless Shorts: one label that stays on screen ("When I'm late", "2000", "1s 1m 10m 1h" with the active step in green)
const Labels: React.FC<{ t: number; labels: Label[] }> = ({ t, labels }) => {
  const l = labels.find((x) => t >= x.t0 && t < x.t1);
  if (!l) return null;
  const pop = l.t0 < 0.05 ? 1 : 1 + 0.16 * Math.exp(-(t - l.t0) * 9) * Math.cos((t - l.t0) * 26); // already there in the first frame
  const css: React.CSSProperties = { fontFamily, fontWeight: 700, color: '#fff', WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', textShadow: '0 7px 0 rgba(0,0,0,0.35)', lineHeight: 1.08 };
  const col = (c?: string) => (({ red: '#ff3b30', green: '#4dff6a', gold: '#ffd83c' } as Record<string, string>)[c || ''] || c || '#fff');
  return (
    <div style={{ position: 'absolute', top: '13.5%', left: 70, right: 70, textAlign: 'center', transform: `translateY(-50%) scale(${pop})` }}>
      {l.steps ? l.steps.map((s, i) => <span key={i} style={{ ...css, fontSize: i === l.on ? 124 : 88, margin: '0 20px', color: i === l.on ? '#4dff6a' : '#ffffff', opacity: i === l.on ? 1 : 0.8 }}>{s}</span>)
        : <span style={{ ...css, fontSize: (l.text || '').length > 26 ? 76 : (l.text || '').length > 14 ? 88 : 120, color: col(l.color) }}>{l.text}</span>}
    </div>
  );
};

// Subscribe button in the last seconds: pops in at the top, gets pressed, turns into SUBSCRIBED. The scene keeps moving under it.
const Cta: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  if (t < start) return null;
  const d = t - start, u = Math.min(1, d / 0.3), pop = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2), on = d > 0.95, press = Math.max(0, 1 - Math.abs(d - 0.95) / 0.12);
  return (
    <div style={{ position: 'absolute', top: '13.5%', left: 0, right: 0, textAlign: 'center', transform: `translateY(-50%) scale(${pop * (1 - 0.12 * press)})` }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22, fontFamily, fontWeight: 700, fontSize: 76, lineHeight: 1, color: '#fff', background: on ? '#3a3d45' : '#ff0033', padding: '30px 56px', borderRadius: 999, border: '7px solid #fff', boxShadow: '0 12px 0 rgba(0,0,0,.35)' }}>
        {on ? 'SUBSCRIBED' : 'SUBSCRIBE'}
        <svg width="66" height="66" viewBox="0 0 24 24" fill="#fff" style={{ transform: `rotate(${on ? Math.sin((d - 0.95) * 34) * 20 * Math.exp(-(d - 0.95) * 3) : 0}deg)`, transformOrigin: '50% 10%' }}><path d="M12 2a1.6 1.6 0 0 0-1.6 1.6v.6A6.5 6.5 0 0 0 5.5 10.500v4.300L3.600 17.200c-.4.500 0 1.300.700 1.300h15.400c.7 0 1.100-.8.700-1.300l-1.900-2.400v-4.300a6.500 6.500 0 0 0-4.900-6.300v-.6A1.600 1.600 0 0 0 12 2zM9.500 19.700a2.600 2.600 0 0 0 5 0z" /></svg>
      </span>
    </div>
  );
};

// End card: 'FOLLOW FOR PART 2' over the last seconds (tail)
const EndCard: React.FC<{ t: number; start: number; text: string; sub?: string; land: boolean }> = ({ t, start, text, sub, land }) => {
  if (t < start) return null;
  const u = Math.min(1, (t - start) / 0.35), pop = 1 + (1 - u) * -0.35 + Math.sin(Math.min(1, u) * Math.PI) * 0.08;
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * u})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ fontFamily, fontWeight: 700, fontSize: land ? 120 : 130, lineHeight: 1.0, color: '#fff', textAlign: 'center', padding: '0 70px',
        WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', transform: `scale(${pop})`, opacity: u, textShadow: '0 10px 0 rgba(0,0,0,0.4)' }}>{text}</div>
      {sub ? <div style={{ marginTop: 40, fontFamily, fontWeight: 700, fontSize: land ? 58 : 64, color: '#fff', background: '#dc2626', padding: '18px 46px',
        borderRadius: 18, opacity: u, transform: `scale(${0.9 + 0.1 * u})` }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

// Automatic shot QA: at 2 moments per segment, cast rays through the face band of the frame.
// Anything opaque (not a character) within 1.2 m of the lens = a blocked shot.
function qaCheck(b: Built, timings: Timings, fps: number, duration: number) {
  const ray = new THREE.Raycaster();
  const issues: string[] = [];
  const isAvatar = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.name && p.name.endsWith('_root')) return true; return false; };
  const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const segs = timings.segments?.length ? timings.segments : [{ kind: 'say', t0: 0, t1: duration }];
  segs.forEach((sg, i) => {
    for (const f of [0.3, 0.75]) {
      const t = sg.t0 + (sg.t1 - sg.t0) * f;
      b.update(t, Math.round(t * fps), fps);
      b.scene.updateMatrixWorld(true); (b.camera as THREE.PerspectiveCamera).updateMatrixWorld();
      for (const [x, y] of [[0, 0.15], [-0.28, 0.15], [0.28, 0.15], [0, 0.42]]) {
        ray.setFromCamera(new THREE.Vector2(x, y), b.camera as THREE.PerspectiveCamera);
        const h = ray.intersectObjects(b.scene.children, true).find((h) => {
          const o = h.object as THREE.Mesh; const m = o.material as THREE.Material | undefined;
          return o.isMesh && shown(o) && m && !m.transparent && m.side !== THREE.BackSide;
        });
        if (h && !isAvatar(h.object) && h.distance < 1.2) issues.push(`segment ${i} (t=${t.toFixed(1)}s): view blocked by ${h.object.name || (h.object as THREE.Mesh).geometry.type} ${h.distance.toFixed(2)}m from camera`);
      }
    }
  });
  b.update(0, 0, fps);
  return Array.from(new Set(issues));
}

// Smooth music ducking: merge words into phrases, ramp the duck in/out (no per-word pumping)
function makePhrases(t: Timings) {
  const out: [number, number][] = [];
  for (const [a, b] of t.times) {
    const last = out[out.length - 1];
    if (last && a - last[1] < 0.7) last[1] = b; else out.push([a, b]);
  }
  return out;
}
function talkLevel(ph: [number, number][], ts: number) {
  let v = 0;
  for (const [a, b] of ph) {
    const up = (ts - (a - 0.25)) / 0.25, down = ((b + 0.35) - ts) / 0.35;
    v = Math.max(v, Math.min(1, Math.max(0, Math.min(up, down))));
  }
  return v;
}
const lerpVol = (hi: number, lo: number, k: number) => hi + (lo - hi) * k;

export const Scene3D: React.FC<Scene3DProps> = ({ timings, audio = 'job/vo.mp3', music, musicFrom = 0, musicLow = 0.14, musicHigh = 0.3, captions = true, captionStyle, qaStrict = false, plan, endCard, endCardSub, thumbText, labels, cta }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const ref = useRef<{ r: THREE.WebGLRenderer; b: Built; fx?: EffectComposer; anime?: ShaderPass; bokeh?: BokehPass } | null>(null);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('scene3d init', { timeoutInMilliseconds: 400000 }));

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
      const b: Built = await createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration: durationInFrames / fps, fps, timings, plan });
      if (dead) return;
      const issues = qaCheck(b, timings, fps, durationInFrames / fps);
      if (issues.length) { console.error('[QA] ' + issues.join('\n[QA] ')); if (qaStrict) throw new Error('Shot QA failed:\n' + issues.join('\n')); }
      let fx: EffectComposer | undefined, anime: ShaderPass | undefined, bokeh: BokehPass | undefined;
      if (plan || b.post) { // story engine: soft glow on lights/eyes/screens, multisampled so edges stay clean
        const rt = new THREE.WebGLRenderTarget(width, height, { samples: 4, type: THREE.HalfFloatType });
        fx = new EffectComposer(r, rt);
        fx.addPass(new RenderPass(b.scene, b.camera));
        // one runaway highlight pixel (a light touching a glossy edge) would bloom into a white blob: cap brightness first
        fx.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
          fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); float m = max(c.r, max(c.g, c.b)); if (!(m >= 0.)) c.rgb = vec3(0.); else if (m > 5.) c.rgb = min(c.rgb, vec3(5.)); gl_FragColor = c; }' }));
        fx.addPass(new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), ...(b.bloom || [0.22, 0.45, 0.95]) as [number, number, number]));
        if (b.exposure) r.toneMappingExposure = b.exposure;
        if (b.dof) { bokeh = new BokehPass(b.scene, b.camera, { focus: 6, aperture: 0.004, maxblur: 0.012 }); fx.addPass(bokeh); }
        fx.addPass(new OutputPass());
        if (b.post) { anime = new ShaderPass(AnimeShader); (anime.uniforms as any).res.value = [width, height]; fx.addPass(anime); }
      }
      ref.current = { r, b, fx, anime, bokeh };
      setReady(true);
      continueRender(handle);
    })().catch((e) => { console.error(e); cancelRender(e); });
    return () => { dead = true; };
  }, []);

  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const { r, b, fx, anime, bokeh } = ref.current;
    b.update(frame / fps, frame, fps);
    if (anime && b.post) {
      const p = b.post, U = anime.uniforms as any;
      U.impact.value = p.impact || 0; U.flash.value = p.flash || 0; U.ca.value = p.ca || 0; U.blur.value = p.blur || 0;
      U.grade.value = p.grade ?? 0; U.desat.value = p.desat ?? 0; U.time.value = frame / fps; U.center.value = p.center || [0.5, 0.5];
    }
    if (bokeh && b.post) { const U = bokeh.uniforms as any; U.focus.value = b.post.focus ?? 6; U.aperture.value = b.post.aperture ?? 0.004; }
    if (fx) fx.render(); else r.render(b.scene, b.camera);
  }, [frame, ready]);

  const t = frame / fps;
  const phrases = React.useMemo(() => makePhrases(timings), [timings]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <canvas ref={canvas} width={width} height={height} style={{ width, height, filter: plan ? 'saturate(1.12) contrast(1.04)' : undefined }} />
      {plan && <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.28) 100%)' }} />}
      {captions && t < (timings.duration || 0) + 0.2 && (captionStyle === 'aura' ? <AuraCaptions t={t} timings={timings} land={width > height} y={ref.current?.b.post?.capY} /> : captionStyle === 'serif'
        ? <SerifCaptions t={t} timings={timings} land={width > height} />
        : <Captions t={t} timings={timings} land={width > height} />)}
      {cta !== undefined && <Cta t={t} start={cta} />}
      {labels && <Labels t={t} labels={labels} />}
      {thumbText && <div style={{ position: 'absolute', left: 50, right: 50, top: 40, fontFamily, fontWeight: 700, fontSize: width > height ? 150 : 170, lineHeight: 0.95,
        color: '#ffe14d', WebkitTextStroke: '18px #111', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.45)', transform: 'rotate(-3deg)' }}>{thumbText.toUpperCase()}</div>}
      {endCard && <EndCard t={t} start={(timings.duration || 0) + 0.25} text={endCard} sub={endCardSub} land={width > height} />}
      {audio && <Audio src={staticFile(audio)} />}
      {music && <Audio src={staticFile(music)} startFrom={Math.round(musicFrom * fps)} volume={(f) => {
        const ts = f / fps;
        const end = Math.min(1, Math.max(0, (durationInFrames / fps - ts) / 0.8));
        return lerpVol(musicHigh, musicLow, talkLevel(phrases, ts)) * end;
      }} />}
    </AbsoluteFill>
  );
};
