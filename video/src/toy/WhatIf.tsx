// "What if…" style: 3D Earth (NASA day/night textures, clouds, atmosphere, stars) + toy-world ground scenes.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Block, Building, CamRig, Captions, Car, City, Head, Person, Sky, TIMES, Tree, mat, useFonts, Look } from './Toy';

const W = 1080, H = 1920;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

type Tex = Record<'day' | 'night' | 'clouds' | 'spec' | 'moon', THREE.Texture>;
const TexCtx = React.createContext<Tex | null>(null);

function useTextures(): Tex | null {
  const [tex, setTex] = React.useState<Tex | null>(null);
  const [h] = React.useState(() => delayRender('planet textures'));
  React.useEffect(() => {
    const L = new THREE.TextureLoader();
    const files = { day: 'earth_atmos_2048.jpg', night: 'earth_lights_2048.png', clouds: 'earth_clouds_1024.png', spec: 'earth_specular_2048.jpg', moon: 'moon_1024.jpg' };
    Promise.all(Object.entries(files).map(([k, f]) => L.loadAsync(staticFile(`tex/${f}`)).then((t) => { if (k !== 'spec') t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [k, t] as const; })))
      .then((all) => { setTex(Object.fromEntries(all) as Tex); continueRender(h); });
  }, [h]);
  return tex;
}

export type WBeat = {
  say: string; audio?: string; dur: number; kind: 'earth' | 'ground';
  // earth
  cam?: { from: [number, number, number]; to?: [number, number, number]; look: [number, number, number]; lookTo?: [number, number, number]; fov?: number };
  spin?: number; rot0?: number; stopAt?: number; moon?: boolean; flash?: number; shake?: number; shakeAt?: number;
  // ground
  fling?: number; wave?: number; time?: 'day' | 'dusk' | 'night';
  head?: string; headAt?: number; headColor?: string; sfx?: { n: string; at?: number; v?: number }[];
};
export type WhatIfProps = { channel: string; beats: WBeat[]; music?: string; musicVolume?: number };
export const whatIfLength = (b: WBeat[]) => Math.max(1, b.reduce((a, s) => a + s.dur, 0));

// ---------- earth ----------
const SUN = new THREE.Vector3(0.75, 0.3, 0.8).normalize();

const Earth: React.FC<{ tex: Tex; rot: number; clouds: number }> = ({ tex, rot, clouds }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { day: { value: tex.day }, night: { value: tex.night }, spec: { value: tex.spec }, sun: { value: SUN } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D day; uniform sampler2D night; uniform sampler2D spec; uniform vec3 sun; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){
        float d = dot(normalize(vN), sun);
        vec3 dayC = texture2D(day, vUv).rgb; vec3 nightC = texture2D(night, vUv).rgb;
        float lit = smoothstep(-0.12, 0.25, d);
        vec3 V = normalize(cameraPosition - vW); vec3 R = reflect(-sun, normalize(vN));
        float s = pow(max(dot(R, V), 0.0), 70.0) * texture2D(spec, vUv).r * 0.15;
        vec3 c = mix(nightC * vec3(1.6, 1.25, 0.8) * 1.5, dayC * (0.35 + 1.25 * max(d, 0.0)) + s, lit);
        gl_FragColor = linearToOutputTexel(vec4(c, 1.0));
      }`,
  }), [tex]);
  const atm = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sun: { value: SUN } },
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vW; void main(){ vec3 V = normalize(cameraPosition - vW); float f = pow(1.0 - abs(dot(V, vN)), 2.2);
      float day = 0.35 + 0.65 * smoothstep(-0.4, 0.6, dot(vN, sun)); gl_FragColor = vec4(vec3(0.35, 0.62, 1.0) * f * 1.6 * day, f * day); }`,
  }), []);
  return <group rotation={[0.41, 0, 0]}>
    <mesh rotation={[0, rot, 0]} material={m}><sphereGeometry args={[2, 128, 64]} /></mesh>
    <mesh rotation={[0, rot * 1.15 + clouds, 0]}><sphereGeometry args={[2.025, 96, 48]} />
      <meshLambertMaterial map={tex.clouds} alphaMap={tex.clouds} transparent opacity={0.75} depthWrite={false} /></mesh>
    <mesh material={atm} scale={1.12}><sphereGeometry args={[2, 64, 32]} /></mesh>
  </group>;
};

const Stars: React.FC = () => {
  const g = useMemo(() => {
    const n = 2500, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = random(`su${i}`) * 2 - 1, t = random(`st${i}`) * Math.PI * 2, r = 150;
      p.set([r * Math.sqrt(1 - u * u) * Math.cos(t), r * u, r * Math.sqrt(1 - u * u) * Math.sin(t)], i * 3);
      const b = 0.5 + random(`sb${i}`) * 0.5; c.set([b, b, b * (0.9 + random(`sc${i}`) * 0.2)], i * 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
  }, []);
  return <points geometry={g}><pointsMaterial size={0.55} vertexColors sizeAttenuation transparent opacity={0.95} /></points>;
};

const SunGlow: React.FC = () => {
  const t = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d')!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.15, 'rgba(255,220,160,0.8)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  const p = SUN.clone().multiplyScalar(120);
  return <sprite position={p} scale={[40, 40, 1]}><spriteMaterial map={t} blending={THREE.AdditiveBlending} depthWrite={false} transparent /></sprite>;
};

const EarthBeat: React.FC<{ b: WBeat; tex: Tex }> = ({ b, tex }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const sec = f / fps;
  const spin = b.spin ?? 0.12; // rad per second (stylised)
  const stopped = b.stopAt !== undefined && sec >= b.stopAt;
  const tt = b.stopAt !== undefined ? Math.min(sec, b.stopAt) : sec;
  const rot = (b.rot0 ?? 0) + spin * tt;
  const shake = b.shake && sec >= (b.shakeAt ?? 0) ? Math.max(0, 1 - (sec - (b.shakeAt ?? 0)) / b.shake) * 0.12 : 0;
  const cam = b.cam ?? { from: [0, 0, 7.5], look: [0, 0, 0] };
  return <>
    <ThreeCanvas width={W} height={H} gl={{ antialias: true }} camera={{ fov: cam.fov ?? 35, near: 0.05, far: 500 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1; }}>
      <CamRig cam={cam} k={clamp01(f / b.dur)} f={f} shake={shake} />
      <color attach="background" args={['#020309']} />
      <Stars /><SunGlow />
      <directionalLight position={SUN.clone().multiplyScalar(10)} intensity={2.2} />
      <ambientLight intensity={0.05} />
      <Earth tex={tex} rot={rot} clouds={sec * 0.01} />
      {b.moon && <mesh position={[-5.5, 1.2, -6]}><sphereGeometry args={[0.55, 64, 32]} /><meshStandardMaterial map={tex.moon} roughness={1} /></mesh>}
    </ThreeCanvas>
    {stopped && b.flash !== 0 && <AbsoluteFill style={{ background: '#fff', opacity: interpolate(sec - (b.stopAt ?? 0), [0, 0.25], [0.85, 0], { extrapolateRight: 'clamp' }) }} />}
  </>;
};

// ---------- ground: toy city where everything gets flung east ----------
const Flyer: React.FC<{ t: number; seed: number; children: React.ReactNode; x: number; z: number; y?: number }> = ({ t, seed, children, x, z, y = 0 }) => {
  const k = Math.max(0, t);
  const v = 5 + random(`v${seed}`) * 3, up = 2.5 + random(`u${seed}`) * 3;
  const px = x + v * k, py = y + Math.max(0, up * k - 4.9 * k * k * 0.35), spinR = (2 + random(`r${seed}`) * 4) * k;
  return <group position={[px, py, z]} rotation={[spinR * 0.6, spinR * 0.3, -spinR]}>{children}</group>;
};

const GroundBeat: React.FC<{ b: WBeat }> = ({ b }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const sec = f / fps;
  const T = TIMES[b.time ?? 'day'];
  const tf = b.fling !== undefined ? sec - b.fling : -1;
  const people = useMemo(() => Array.from({ length: 9 }).map((_, i) => ({
    x: -7 + i * 1.7, z: -0.8 + random(`pz${i}`) * 1.6,
    look: { shirt: ['#e0483e', '#3e8be0', '#f2b134', '#5cb862', '#a06cd5', '#f07aa0', '#ffffff', '#e07a2e', '#4a5568'][i], pants: ['#2e3440', '#3b4a6b', '#5a4632'][i % 3],
      skin: ['#f6c9a0', '#d9a066', '#8d5a3b', '#f2d2b6'][i % 4], hair: (['short', 'long', 'spiky', 'cap', 'bald'] as const)[i % 5], hairColor: ['#3a2618', '#111', '#c9862f', '#7a3b1e'][i % 4] } as Look,
  })), []);
  const waveX = b.wave !== undefined ? -24 + Math.max(0, sec - b.wave) * 10 : -99;
  const shake = b.shake && sec >= (b.shakeAt ?? 0) ? Math.max(0, 1 - (sec - (b.shakeAt ?? 0)) / b.shake) * 0.3 : 0;
  const cam = b.cam ?? { from: [0, 3.2, 12], look: [0, 1.8, 0] };
  return <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.1, far: 800 }}
    onCreated={({ gl, scene }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.fog = new THREE.Fog(T.fog, 18, 70); }}>
    <CamRig cam={cam} k={clamp01(f / b.dur)} f={f} shake={shake} />
    <Sky top={T.top} bottom={T.bottom} />
    <hemisphereLight args={[T.top, '#6b5a48', T.hemi]} /><ambientLight intensity={0.12} />
    <directionalLight position={[9, 12, 7]} intensity={T.sunI} color={T.sun} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-bias={-0.0004} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('#7d8a7a')}><planeGeometry args={[200, 200]} /></mesh>
    <Block s={[60, 0.1, 5]} p={[0, 0.05, 4.5]} c="#4a4e57" rad={0.02} />
    <Block s={[60, 0.22, 4]} p={[0, 0.11, 0.2]} c="#cfc6b5" rad={0.04} />
    {[[-9, '#e8a87c', 5.5, 4], [-4.6, '#f2d37a', 8, 4.2], [-0.3, '#9ec79b', 6.5, 4], [4, '#c7a6e0', 9, 4.4], [8.6, '#f0a6a6', 6, 4.2], [13, '#a6c8f0', 7.5, 4]].map(([x, c, h, w], i) =>
      <Building key={i} x={x as number} z={-4.2} w={w as number} h={h as number} d={4} c={c as string} lit={T.lit} seed={i} />)}
    {people.map((p, i) => <Flyer key={i} t={tf - i * 0.04} seed={i} x={p.x} z={p.z} y={0.22}>
      <Person a={{ id: `p${i}`, x: 0, z: 0, rot: tf > 0 ? 90 : (i % 2 ? 20 : -20), pose: tf > 0 ? 'shock' : 'stand', face: tf > 0 ? 'shock' : 'smile' }} look={p.look} f={f + i * 5} fps={fps} dur={b.dur} /></Flyer>)}
    <Flyer t={tf - 0.05} seed={20} x={-4} z={5.2}><Car x={0} z={0} c="#e0483e" /></Flyer>
    <Flyer t={tf - 0.12} seed={21} x={3} z={3.8}><Car x={0} z={0} c="#3e8be0" rot={180} /></Flyer>
    <Flyer t={tf - 0.2} seed={22} x={-1.5} z={1.9}><Tree x={0} z={0} s={0.8} /></Flyer>
    <Flyer t={tf - 0.25} seed={23} x={6.5} z={1.9}><Tree x={0} z={0} s={0.8} /></Flyer>
    {waveX > -60 && <group position={[waveX, 0, 0]}>
      <Block s={[14, 11, 18]} p={[0, 5.5, -4]} c="#1f6fbf" rough={0.12} metal={0.1} rad={2} />
      <Block s={[5, 3, 18]} p={[5.5, 10.5, -4]} c="#eaf6ff" rough={0.4} rad={1.2} />
      <Block s={[4, 7, 18]} p={[7.2, 4, -4]} c="#4f9de6" rough={0.12} rad={1.6} />
      {Array.from({ length: 10 }).map((_, i) => <Block key={i} s={[0.8, 0.8, 0.8]} p={[8 + random(`fo${i}`) * 2, 9 + random(`fy${i}`) * 3, -12 + i * 2]} c="#ffffff" rad={0.3} />)}
    </group>}
  </ThreeCanvas>;
};

export const WhatIf: React.FC<WhatIfProps> = ({ beats, music, musicVolume = 0.06 }) => {
  useFonts();
  const tex = useTextures();
  const { durationInFrames, fps } = useVideoConfig();
  if (!tex) return null;
  let at = 0;
  return <AbsoluteFill style={{ background: '#000' }}>
    {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}>
      {b.kind === 'earth' ? <EarthBeat b={b} tex={tex} /> : <GroundBeat b={b} />}
      {b.head && <Head text={b.head} color={b.headColor ?? '#ffd23f'} at={b.headAt ?? 0} />}
      <Captions say={b.say} dur={b.dur} />
      {b.audio && <Audio src={staticFile(b.audio)} />}
      {(b.sfx ?? []).map((s, j) => <Sequence key={j} from={Math.round((s.at ?? 0) * fps)}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={Math.min(0.3, s.v ?? 0.25)} /></Sequence>)}
    </Sequence>; })}
    {music && <Audio src={staticFile(music)} loop volume={(fr) => musicVolume * Math.min(1, fr / 15, (durationInFrames - fr) / 20)} />}
  </AbsoluteFill>;
};
