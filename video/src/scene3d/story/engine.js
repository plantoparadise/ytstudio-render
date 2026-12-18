// Hussly story engine: turns a writer plan (beats: say/loc/shot/who/do/face/props/huss) into a 3D animated scene.
// createScene contract (Scene3D.tsx): returns { scene, camera, update(t) }.
import { makeTools, KITS } from './kits.js';
import { makeSky, dressWorld } from './world.js';

const HERO = { skin: '#f6d2aa', shirt: '#dc2626', shirtStyle: 'tee', hair: 'spiky', hairColor: '#1f2937', pants: '#1e3a8a', shoe: '#f8fafc', height: 0.94 };
const CROWD = [
  { shirt: '#3b82f6', shirtStyle: 'hoodie', longSleeve: true, hat: 'beanie', hatColor: '#ef4444' },
  { shirt: '#a855f7', shirtStyle: 'tee', hair: 'pigtails', hairColor: '#111827' },
  { shirt: '#14b8a6', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'messy', hairColor: '#1c1917', skin: '#8d5534' },
  { shirt: '#f43f5e', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#e9c46a' },
  { shirt: '#64748b', shirtStyle: 'tee', hair: 'spiky', hairColor: '#111827', skin: '#c68642' },
  { shirt: '#eab308', shirtStyle: 'stripes', accent: '#111827', hair: 'long', hairColor: '#5b3a29' },
];
const FACE = { scared: 'terror', talk: 'talk' };
const MARKS = [[0, 0], [1.15, 0.25], [-1.15, 0.25], [2.2, -0.5], [-2.2, -0.5]];
const HAND = new Set(['key', 'flashlight', 'photo', 'map', 'letter', 'coins']);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);

function castSpec(c) {
  if (c.id === 'me') return HERO;
  const role = `${c.role || ''} ${c.name || ''}`.toLowerCase();
  const old = /grand|old|elder|mayor|professor|scientist/.test(role), adult = old || /dad|mom|mother|father|guard|teacher|coach|chief|officer|boss|uncle|aunt|captain|doctor|man|woman/.test(role);
  const hair = { afro: 'messy', none: undefined }[c.hair] ?? c.hair;
  const style = { suit: 'zip_hoodie', plaid: 'sweater' }[c.style] ?? c.style ?? 'tee';
  const ex = String(c.extras || '');
  return {
    skin: c.skin || ['#f6d2aa', '#e5b887', '#c68642', '#8d5534', '#f8d9b8'][(c.id || '').length % 5],
    shirt: c.shirt || '#64748b', shirtStyle: style, longSleeve: ['hoodie', 'zip_hoodie', 'sweater'].includes(style),
    hair, hairColor: old ? '#d1d5db' : c.hairColor || '#3f2a1d',
    hat: c.hat && c.hat !== 'none' ? c.hat : undefined, hatColor: c.hatColor || '#111827',
    mustache: /mustache/.test(ex) ? (old ? '#e5e7eb' : '#3f2a1d') : undefined,
    beard: /beard/.test(ex) ? (old ? '#e5e7eb' : '#3f2a1d') : undefined,
    glasses: /glasses/.test(ex) ? '#111827' : undefined,
    pants: c.style === 'suit' ? '#111827' : c.pants || '#334155', shoe: '#f8fafc',
    height: adult ? 1.04 : 0.92,
  };
}

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings, plan }) {
  const T = { THREE, ...makeTools(THREE, RoundedBoxGeometry) };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 600);
  const wide169 = width > height;
  const beats = plan.beats;
  const time = plan.time || 'day';

  // ---- beat timing from voice segments (say = new beat, huss/pause = belongs to the previous beat)
  const BT = []; let bi = -1;
  for (const s of timings?.segments || []) {
    if (s.kind === 'say') { bi++; BT[bi] = { t0: s.t0, t1: s.t1, hits: [] }; }
    else if (bi >= 0) { BT[bi].t1 = s.t1; if (s.hits) BT[bi].hits.push(...s.hits); }
  }
  for (let i = 0; i < beats.length; i++) if (!BT[i]) { const p = BT[i - 1]; BT[i] = { t0: p ? p.t1 : i * 2.5, t1: (p ? p.t1 : i * 2.5) + 2.5, hits: [] }; }
  for (let i = 0; i < beats.length; i++) BT[i].end = i + 1 < beats.length ? BT[i + 1].t0 : Math.max(duration, BT[i].t1);
  const beatAt = (t) => { for (let i = beats.length - 1; i >= 0; i--) if (t >= BT[i].t0 - 0.001) return i; return 0; };
  const W = timings?.words || [], WT = timings?.times || [];
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };
  const pulse = (t, hits, len = 0.28) => { for (const [a] of hits) if (t >= a && t < a + len) return Math.sin(((t - a) / len) * Math.PI); return 0; };

  // ---- sets
  const locs = []; beats.forEach((b) => { if (!locs.includes(b.loc)) locs.push(b.loc); });
  const sets = {};
  locs.forEach((loc, i) => {
    const k = (KITS[loc] || KITS.town)(T, time);
    dressWorld(T, k, loc, time);
    k.origin = [i * 1000, 0, 0];
    k.group.position.set(k.origin[0], 0, 0);
    scene.add(k.group); sets[loc] = k;
  });
  const hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffffff', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  scene.background = new THREE.Color('#7ec8ff'); scene.fog = new THREE.Fog('#bfe6ff', 30, 110);
  const starGeo = new THREE.BufferGeometry(); const sa = [];
  for (let i = 0; i < 1500; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 280; const s = Math.sqrt(1 - u * u); sa.push(r * s * Math.cos(a), Math.abs(r * u) * 0.9 + 10, r * s * Math.sin(a)); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sa, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.3, sizeAttenuation: true, fog: false }));
  scene.add(stars);
  const sky = makeSky(THREE); scene.add(sky.dome);

  // ---- cast
  const cast = {};
  const castList = [{ id: 'me', role: 'hero' }, ...(plan.cast || []).filter((c) => c.id !== 'me')];
  castList.forEach((c) => { const a = avatarKit.createAvatar(castSpec(c), { name: c.id }); scene.add(a.root); cast[c.id] = a; });
  const crowd = CROWD.map((s, i) => { const a = avatarKit.createAvatar({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...s, height: 0.92 + (i % 3) * 0.05 }, { name: 'crowd' + i }); scene.add(a.root); return a; });
  const everyone = [...Object.values(cast), ...crowd];

  // ---- props (one instance per beat, built up front)
  const propMats = { dark: T.mat('#16161f', 0.55), eye: T.glow('#facc15', 2.5) };
  function monster(size = 'big') {
    const g = new THREE.Group(); const s = { small: 1.3, big: 3.2, giant: 9 }[size] || 3.2;
    T.at(T.box(1.2 * s, 1.6 * s, 0.8 * s, propMats.dark, 0.2 * s), 0, 1.45 * s, 0, g);
    T.at(T.box(0.9 * s, 0.8 * s, 0.8 * s, propMats.dark, 0.2 * s), 0, 2.55 * s, 0, g);
    for (const sx of [-0.2, 0.2]) T.at(T.sph(0.13 * s, propMats.eye, 10), sx * s, 2.62 * s, 0.41 * s, g);
    const rim = new THREE.PointLight('#dc2626', 6 * s, 7 * s, 1.4); T.at(rim, 0, 2 * s, 1.6 * s, g);
    const fill = new THREE.PointLight('#a5b4fc', 3 * s, 8 * s, 1.4); T.at(fill, -1.5 * s, 3 * s, 3 * s, g);
    for (const sx of [-0.75, 0.75]) { const arm = T.box(0.25 * s, 1.9 * s, 0.25 * s, propMats.dark, 0.1 * s); arm.position.set(sx * s, 1.3 * s, 0); arm.rotation.z = sx * 0.15; g.add(arm); }
    for (const sx of [-0.3, 0.3]) T.at(T.box(0.35 * s, 0.75 * s, 0.35 * s, propMats.dark, 0.1 * s), sx * s, 0.37 * s, 0, g);
    g.userData.s = s; return g;
  }
  function handProp(type, p) {
    const g = new THREE.Group();
    if (type === 'key') { T.at(T.cyl(0.025, 0.025, 0.22, T.mat('#eab308', 0.3, 0.8), 8), 0, 0, 0.1, g).rotation.x = Math.PI / 2; const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 14), T.mat('#eab308', 0.3, 0.8)); T.at(r, 0, 0, -0.03, g); }
    if (type === 'flashlight') {
      T.at(T.cyl(0.05, 0.06, 0.3, T.mat('#111827', 0.4, 0.5), 10), 0, 0, 0.12, g).rotation.x = Math.PI / 2;
      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fef9c3', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
      beam.rotation.x = -Math.PI / 2; T.at(beam, 0, 0, 2.3, g);
      const sl = new THREE.SpotLight('#fef9c3', 25, 12, 0.45, 0.6, 1.2); T.at(sl, 0, 0, 0.3, g); const tg = new THREE.Object3D(); T.at(tg, 0, 0, 5, g); sl.target = tg;
    }
    if (type === 'photo' || type === 'map' || type === 'letter') {
      const tex = T.canvasTex(256, 192, (c, w, h) => {
        c.fillStyle = type === 'photo' ? '#e7d8b8' : '#fef9c3'; c.fillRect(0, 0, w, h);
        if (type === 'photo') { c.fillStyle = '#1e293b'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#fde68a'; for (let i = 0; i < 6; i++) c.fillRect(30 + i * 34, 110 - (i % 3) * 18, 24, 60 + (i % 3) * 18); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(200, 50, 14, 0, 7); c.fill(); }
        else if (type === 'map') { c.strokeStyle = '#92400e'; c.lineWidth = 4; c.beginPath(); c.moveTo(20, 160); c.bezierCurveTo(80, 40, 150, 180, 230, 40); c.stroke(); c.fillStyle = '#dc2626'; c.font = '700 48px sans-serif'; c.fillText('X', 210, 60); }
        else { c.fillStyle = '#1f2937'; c.font = '600 22px sans-serif'; String((p && p.text) || 'Meet me at midnight.').match(/.{1,18}(\s|$)/g)?.slice(0, 5).forEach((ln, i) => c.fillText(ln.trim(), 16, 40 + i * 30)); }
      });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }));
      pl.rotation.y = Math.PI; pl.rotation.x = -0.3; T.at(pl, 0, 0.08, 0.12, g);
    }
    if (type === 'coins') for (let i = 0; i < 4; i++) T.at(T.cyl(0.05, 0.05, 0.015, T.mat('#facc15', 0.3, 0.8), 12), 0, i * 0.017, 0.08, g);
    return g;
  }
  function bgProp(type, p) {
    const g = new THREE.Group(); let place = 'bg';
    const text = (p && p.text) || '';
    if (type === 'sign') { T.at(T.sign(text || 'KEEP OUT', 2.6, 1.0, '#7c2d12', '#fef3c7', '#fef3c7', 0.3), 0, 2.0, 0, g); for (const sx of [-1.1, 1.1]) T.at(T.cyl(0.06, 0.06, 2.0, T.mat('#78350f'), 6), sx, 1.0, -0.05, g); }
    if (type === 'screen' || type === 'countdown') {
      const red = type === 'countdown';
      T.at(T.box(3.4, 2.0, 0.15, T.mat('#0f172a', 0.4, 0.4)), 0, 2.4, -0.1, g);
      T.at(T.sign(text || (red ? '00:10' : 'NEW OWNER\nIDENTIFIED'), 3.1, 1.75, red ? '#1f0a0a' : '#082f49', red ? '#ef4444' : '#7dd3fc', red ? '#ef4444' : '#0ea5e9', 1.0), 0, 2.4, 0, g);
      T.at(T.cyl(0.08, 0.1, 1.4, T.mat('#334155'), 8), 0, 0.7, -0.1, g);
    }
    if (type === 'door') {
      T.at(T.box(2.6, 3.6, 0.35, T.mat('#57534e', 0.5, 0.5), 0.05), 0, 1.8, -0.2, g);
      const leaf = new THREE.Group(); T.at(T.box(2.1, 3.2, 0.12, T.mat('#6b7280', 0.4, 0.6), 0.04), 1.05, 0, 0, leaf); T.at(leaf, -1.05, 1.62, 0.05, g); g.userData.leaf = leaf;
      const glowP = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.2), new THREE.MeshBasicMaterial({ color: '#fef9c3' })); T.at(glowP, 0, 1.62, -0.02, g); g.userData.glow = glowP;
      if (text) T.at(T.sign(text, 2.4, 0.7, '#ffffff', '#dc2626', '#dc2626', 0.4), 0, 4.0, 0, g);
    }
    if (type === 'ladder') { place = 'mark'; for (const sx of [-0.28, 0.28]) T.at(T.box(0.07, 4.2, 0.07, T.mat('#a16207')), sx, 2.1, 0, g); for (let i = 0; i < 10; i++) T.at(T.box(0.56, 0.05, 0.05, T.mat('#a16207')), 0, 0.3 + i * 0.4, 0, g); }
    if (type === 'light_beam') { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.4, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fef9c3', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); T.at(b, 0, 20, 0, g); }
    if (type === 'firefly_swarm') { place = 'air'; const geo = new THREE.BufferGeometry(); const a = []; for (let i = 0; i < 160; i++) a.push((Math.random() - 0.5) * 6, 0.3 + Math.random() * 3, (Math.random() - 0.5) * 3); geo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fef08a', size: 0.09, transparent: true, opacity: 0.95 }))); }
    if (type === 'monster') { place = 'monster'; g.add(monster(p && p.size)); g.userData.s = g.children[0].userData.s; }
    if (type === 'creature_crowd') { place = 'far'; for (let i = 0; i < 26; i++) { const m = monster('big'); m.scale.setScalar(0.6 + Math.random() * 0.6); m.position.set((i % 13 - 6) * 3.2 + Math.random(), 0, -Math.floor(i / 13) * 5 - Math.random() * 2); g.add(m); } }
    if (type === 'butterfly') { place = 'air'; for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.4, side: THREE.DoubleSide })); w.position.x = sx * 0.08; w.userData.sx = sx; g.add(w); } g.userData.fly = true; }
    if (type === 'elevator') { T.at(T.box(2.6, 3.4, 0.4, T.mat('#94a3b8', 0.3, 0.7)), 0, 1.7, -0.2, g); for (const sx of [-0.55, 0.55]) T.at(T.box(1.0, 2.8, 0.06, T.mat('#cbd5e1', 0.2, 0.8)), sx, 1.45, 0.02, g); T.at(T.sign(text || 'COMING SOON', 2.2, 0.5, '#111827', '#facc15', '#facc15', 0.5), 0, 3.15, 0.05, g); }
    if (type === 'machine') { T.at(T.box(3, 2.6, 1.6, T.mat('#475569', 0.4, 0.6)), 0, 1.3, -0.4, g); const core = T.sph(0.6, T.glow('#22d3ee', 2), 20); T.at(core, 0, 1.6, 0.45, g); g.userData.core = core; for (const sx of [-1.7, 1.7]) T.at(T.cyl(0.18, 0.18, 3.2, T.mat('#64748b', 0.4, 0.6), 10), sx, 1.6, -0.4, g); }
    if (type === 'sun') { place = 'sky'; g.add(new THREE.Mesh(new THREE.SphereGeometry(7, 24, 18), new THREE.MeshBasicMaterial({ color: '#fde047', fog: false }))); }
    if (type === 'moon') { place = 'sky'; g.add(new THREE.Mesh(new THREE.SphereGeometry(5, 24, 18), new THREE.MeshBasicMaterial({ color: '#f1f5f9', fog: false }))); }
    if (type === 'stars') { place = 'none'; }
    if (type === 'house') { const hn = p && (p.n ?? p.text); T.house(g, 0, 0, { n: hn != null ? hn : '?', w: 3.4 }); }
    if (type === 'mansion_falling') { place = 'fall'; const m = T.box(6, 4, 4, T.mat('#eab308', 0.3, 0.7), 0.1); m.position.y = 2; g.add(m); for (let i = -2; i <= 2; i++) T.at(T.box(0.7, 1.0, 0.05, T.glow('#bae6fd', 0.6)), i * 1.1, 2.4, 2.03, g); }
    if (type === 'coins') { place = 'feet'; for (let i = 0; i < 24; i++) T.at(T.cyl(0.12, 0.12, 0.04, T.mat('#facc15', 0.3, 0.8), 14), (Math.random() - 0.5) * 1.4, 0.02 + (i % 6) * 0.045, (Math.random() - 0.5) * 0.8, g); }
    if (type === 'potato') { place = 'feet'; const b = T.sph(0.42, T.mat('#c08a4c', 0.95), 18); b.scale.set(1, 0.78, 0.82); T.at(b, 0, 0.33, 0, g); }
    if (type === 'backpack') { place = 'back'; T.at(T.box(0.9, 1.1, 0.45, T.mat('#16a34a', 0.8), 0.12), 0, 0, 0, g); }
    g.userData.place = place; return g;
  }

  const BP = beats.map((b, i) => {
    const out = [];
    for (const p of (b.props || []).slice(0, 3)) {
      const type = p.type; if (!type) continue;
      const who0 = cast[(b.who || []).find((w) => cast[w]) || ''] || null;
      if (HAND.has(type) && who0 && type !== 'coins') { const g = handProp(type, p); g.visible = false; g.scale.setScalar(1 / who0.rig.scale.x); who0.hands.right.add(g); out.push({ type, g, place: 'hand' }); continue; }
      const g = bgProp(type, p); g.visible = false;
      if (g.userData.place === 'back' && who0) { g.scale.setScalar(1 / who0.rig.scale.x); who0.joints.torso.add(g); g.position.set(0, 1.2, -0.8); out.push({ type, g, place: 'back' }); continue; }
      scene.add(g); out.push({ type, g, place: g.userData.place, p });
    }
    return out;
  });
  const anyStars = (b) => (b.props || []).some((p) => p.type === 'stars');

  // ---- actions
  const sit = (a) => { a.joints.hips.position.y = 1.2; a.joints.leftLeg.rotation.x = -1.45; a.joints.rightLeg.rotation.x = -1.45; };
  function act(a, kind, u, t, lt, hits, k, base) {
    const J = a.joints; const p = pulse(t, hits);
    const pos = [base[0], 0, base[1]]; let ry = base[2], rx = 0;
    switch (kind) {
      case 'walk': case 'run': {
        const run = kind === 'run', dist = run ? 4.2 : 2.6, dir = k % 2 ? -1 : 1;
        pos[0] = base[0] - dir * dist / 2 + dir * dist * u; ry = dir * (Math.PI / 2 - 0.55);
        a.applyWalkCycle(lt * (run ? 13 : 8.5), run ? 0.85 : 0.55); if (run) J.torso.rotation.x += 0.2; break;
      }
      case 'talk': J.rightArm.rotation.set(-0.5 - Math.sin(lt * 3) * 0.25, 0, -0.25); J.leftArm.rotation.z += Math.sin(lt * 2.3) * 0.1; break;
      case 'point': J.rightArm.rotation.set(-1.55, 0, -0.35); J.head.rotation.y = -0.25; break;
      case 'gasp': J.leftArm.rotation.set(-2.6, 0, -0.35); J.rightArm.rotation.set(-2.6, 0, 0.35); J.torso.rotation.x = -0.12; break;
      case 'look_up': J.head.rotation.x = -0.55; J.rightArm.rotation.set(-2.2, 0, 0.6); break;
      case 'look_around': J.head.rotation.y = Math.sin(lt * 2.2) * 0.7; break;
      case 'sit': sit(a); pos[1] = 0.12; break;
      case 'sleep': rx = -Math.PI / 2; pos[1] = 0.25; break;
      case 'climb': ry = Math.PI; pos[1] = Math.min(2.6, u * 2.6) + p * 0.15; pos[2] = base[1] - 0.35; J.leftArm.rotation.x = -2.6 + Math.sin(lt * 6) * 0.35; J.rightArm.rotation.x = -2.6 - Math.sin(lt * 6) * 0.35; J.leftLeg.rotation.x = -0.6 - Math.sin(lt * 6) * 0.4; J.rightLeg.rotation.x = -0.6 + Math.sin(lt * 6) * 0.4; break;
      case 'cheer': pos[1] = Math.abs(Math.sin(lt * 7)) * 0.22; J.leftArm.rotation.set(0, 0, 2.7); J.rightArm.rotation.set(0, 0, -2.7); break;
      case 'scared': J.leftArm.rotation.set(-1.8, 0, -0.4); J.rightArm.rotation.set(-1.8, 0, 0.4); J.torso.rotation.x = -0.18; ry += Math.sin(lt * 40) * 0.03; break;
      case 'hide': J.hips.position.y = 1.45; J.leftLeg.rotation.x = -1.1; J.rightLeg.rotation.x = -1.1; J.torso.rotation.x = 0.5; J.leftArm.rotation.set(-2.4, 0, -0.5); J.rightArm.rotation.set(-2.4, 0, 0.5); pos[1] = -0.2; break;
      case 'wave': J.rightArm.rotation.set(0, 0, -2.6 + Math.sin(lt * 9) * 0.35); break;
      case 'pick_up': { const d = Math.sin(clamp01(u * 1.6) * Math.PI); J.torso.rotation.x = d * 0.9; J.rightArm.rotation.x = -d * 1.3; break; }
      case 'open_door': case 'push': J.leftArm.rotation.set(-1.5 - p * 0.2, 0, 0.1); J.rightArm.rotation.set(-1.5 - p * 0.2, 0, -0.1); J.torso.rotation.x = 0.25 + p * 0.15; pos[2] -= p * 0.1; break;
      case 'pull': J.leftArm.rotation.set(-1.4, 0, 0.1); J.rightArm.rotation.set(-1.4, 0, -0.1); J.torso.rotation.x = -0.3 - p * 0.15; pos[2] += p * 0.12; break;
      case 'lift': J.leftArm.rotation.set(0, 0, 2.9 - p * 0.4); J.rightArm.rotation.set(0, 0, -2.9 + p * 0.4); J.hips.position.y = 2.0 - p * 0.3; break;
      case 'pushups': rx = Math.PI / 2 - 0.12 + p * 0.06; pos[1] = 0.34 - p * 0.18; ry = -Math.PI / 2; J.leftArm.rotation.set(-1.45 + p * 0.25, 0, 0.12); J.rightArm.rotation.set(-1.45 + p * 0.25, 0, -0.12); J.head.rotation.x = -0.9; break;
      case 'fall': rx = -eio(clamp01(u * 2)) * Math.PI / 2; pos[1] = 0.25 * clamp01(u * 2); break;
      case 'hold': J.leftArm.rotation.set(-1.2, 0, 0.25); J.rightArm.rotation.set(-1.2, 0, -0.25); break;
      default: break;
    }
    a.root.position.set(pos[0], pos[1], pos[2]);
    a.root.rotation.set(rx, ry, 0, 'YXZ');
  }

  // ---- camera presets
  const headOf = new THREE.Vector3();
  function shotCam(b, i, u, subj, focus, set) {
    const indoor = !!set.indoor, sx = subj ? subj.x : 0;
    const side = (i % 2 ? -1 : 1) * 0.35;
    const P = (x, y, z) => new THREE.Vector3(x, y, z), F = { fov: 44 };
    let pos, look;
    const shot = (b.shot === 'aerial' && indoor) ? 'wide' : b.shot;
    const hy = subj ? subj.y : 1.5;
    const close = () => [P(sx + side * 0.6, hy + 0.45, (subj ? subj.z : 0) + (wide169 ? 2.8 : 3.2)), P(sx, hy + 0.12, subj ? subj.z : 0), wide169 ? 34 : 38];
    const full = () => [P(sx + side, Math.max(1.2, hy + 0.05), (subj ? subj.z : 0) + (wide169 ? 4.4 : 5.0)), P(sx, Math.max(0.8, hy - 0.4), subj ? subj.z : 0), 44];
    const wideS = () => indoor ? [P(side * 2, 2.7, 8.4), P(0, 1.5, -3), 55] : [P(sx * 0.4 + side * 3, 1.9, 12.5), P(sx * 0.4, 3.0, -6), 54];
    const big = ['shock', 'panic', 'terror', 'scared'].includes(b.face);
    if (shot === 'close' && big && subj) { pos = P(sx + side * 0.25, hy + 0.36, (subj ? subj.z : 0) + 2.0); look = P(sx, hy + 0.3, subj ? subj.z : 0); F.fov = 34; }
    else if (shot === 'close') [pos, look, F.fov] = close();
    else if (shot === 'full') [pos, look, F.fov] = full();
    else if (shot === 'wide') [pos, look, F.fov] = wideS();
    else if (shot === 'aerial') { pos = P(sx * 0.3 + side * 4, 27 - u * 3, 9 - u * 2); look = P(sx * 0.3, 0, -17); F.fov = 52; }
    else if (shot === 'pov') { pos = P(sx - 0.55, hy + 0.12, (subj ? subj.z : 0) + 2.2); look = P(focus.x, Math.max(1.4, focus.y), focus.z); F.fov = 50; }
    else if (shot === 'reveal') { const [p0, l0, f0] = close(); const [p1, l1] = wideS(); const e = eio(u); pos = p0.clone().lerp(p1.clone().add(P(0, indoor ? 0.5 : 4, indoor ? 0 : 3)), e); look = l0.clone().lerp(focus.clone(), e); F.fov = lerp(f0, 52, e); }
    else { const [p0, l0, f0] = full(); const [p1, l1, f1] = close(); const e = eio(u); pos = p0.clone().lerp(p1, e); look = l0.clone().lerp(l1, e); F.fov = lerp(f0, f1, e); } // push
    if (shot !== 'reveal' && shot !== 'push') pos.z -= u * 0.35; // slow dolly-in for life
    pos.x += set.origin[0]; look.x += set.origin[0];
    return { pos, look, fov: F.fov };
  }

  function update(t) {
    const i = beatAt(t), b = beats[i], bt = BT[i];
    const u = clamp01((t - bt.t0) / Math.max(0.3, bt.end - bt.t0)), lt = t - bt.t0;
    const set = sets[b.loc] || sets[locs[0]], O = set.origin;
    for (const loc of locs) sets[loc].group.visible = sets[loc] === set;
    // lighting
    const L = set.light;
    scene.background.set(L.sky); scene.fog.color.set(L.fog[0]);
    sky.dome.visible = !!set.sky; if (set.sky) { sky.set(set.sky); sky.dome.position.set(O[0], 0, 0); } scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2];
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    sun.color.set(L.sun[0]); sun.intensity = L.sun[1];
    sun.position.set(O[0] + 8, 18, 10); sun.target.position.set(O[0], 0, -1);
    const dark = ['#0b1640', '#05060f', '#02030a', '#0f172a'].includes(L.sky) || set.stars;
    stars.visible = !set.indoor && (dark || anyStars(b)); stars.position.set(O[0], 0, 0);
    if (set.tick) set.tick(t);
    // reset people
    everyone.forEach((a, k) => { a.resetPose(); a.applyIdleBreathing(t, k * 1.37); a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); a.root.position.set(O[0], -200, 0); });
    BP.forEach((list, j) => list.forEach((pp) => (pp.g.visible = false)));
    const who = (b.who || []).filter((w) => cast[w]);
    const hasBgRight = BP[i].some((pp) => ['bg', 'monster', 'mark'].includes(pp.place));
    const marks = who.length === 1 && hasBgRight ? [[-0.9, 0.2]] : MARKS;
    const face = FACE[b.face] || b.face || 'happy';
    let subj = null;
    who.forEach((w, k) => {
      const a = cast[w]; const m = marks[k] || MARKS[k % MARKS.length];
      let ry = who.length > 1 ? (k === 0 ? 0.3 : -0.3) : 0.1;
      const base = [m[0], m[1], ry];
      if (b.do === 'sleep' && set.bed && k === 0) { base[0] = set.bed[0]; base[1] = set.bed[2] + 0.1; }
      const kind = k === 0 || ['walk', 'run', 'cheer', 'scared', 'gasp', 'look_up', 'look_around', 'hide', 'sit', 'sleep', 'climb', 'push', 'pull', 'lift', 'pushups'].includes(b.do) ? b.do : 'stand';
      act(a, kind, u, t, lt, bt.hits, k, base);
      if (b.do === 'sleep' && set.bed && k === 0) a.root.position.y = set.bed[1];
      a.root.position.x += O[0];
      let f = face;
      if (b.do === 'sleep') f = 'sleep';
      if (w === 'me' && (face === 'talk' || face === 'happy') && speaking(t) && k === 0) f = Math.floor(t * 8) % 2 ? 'talk' : 'happy';
      if (k > 0 && !['shock', 'panic', 'terror', 'sad', 'worried', 'angry', 'sleep'].includes(f)) f = ['happy', 'grin', 'smug'][k % 3];
      a.setFace(f);
      if (k === 0) subj = a;
    });
    if (who.length > 1 && who.includes('me') && b.do !== 'walk' && b.do !== 'run') { /* narrator already first */ }
    if ((b.who || []).includes('crowd')) {
      crowd.forEach((a, k) => {
        a.root.position.set(O[0] + (k - 2.5) * 1.15, 0, -2.3 - (k % 2) * 0.8); a.root.rotation.y = (k - 2.5) * -0.06;
        if (b.do === 'cheer') { a.joints.leftArm.rotation.set(0, 0, 2.7); a.joints.rightArm.rotation.set(0, 0, -2.7); a.root.position.y = Math.abs(Math.sin(t * 7 + k)) * 0.2; }
        if (['scared', 'gasp', 'panic'].includes(b.do) || ['shock', 'panic', 'terror'].includes(face)) { a.joints.leftArm.rotation.set(-2.6, 0, -0.3); a.joints.rightArm.rotation.set(-2.6, 0, 0.3); }
        a.setFace(['shock', 'panic', 'terror', 'sad', 'worried', 'happy', 'deadpan'].includes(face) ? face : 'happy');
      });
    }
    // props
    let focus = new THREE.Vector3(...set.focus);
    BP[i].forEach((pp) => {
      const g = pp.g; g.visible = true;
      if (pp.place === 'hand' || pp.place === 'back') return;
      const sxp = who.length ? 2.3 : 0;
      if (pp.place === 'bg') { g.position.set(O[0] + sxp, 0, -2.9); g.rotation.set(0, who.length ? -0.25 : 0, 0); focus = new THREE.Vector3(sxp, 2, -2.9); }
      if (pp.place === 'mark') { g.position.set(O[0] + (subj ? subj.root.position.x - O[0] : 0), 0, (subj ? subj.root.position.z : 0) - 0.55); }
      if (pp.place === 'monster') {
        let s = g.userData.s || 3; const cap = set.indoor ? 1.6 : 99; const k = Math.min(1, cap / s); g.scale.setScalar(k); s *= k;
        const z = s > 5 ? -18 : s > 2 ? -8 : -3.2; const x = s > 5 ? 3 : 2.2;
        g.position.set(O[0] + x, 0, z); g.rotation.y = -0.3; g.children[0].position.y = Math.sin(t * 1.3) * 0.05 * s / k; focus = new THREE.Vector3(x, s * 2.2, z);
      }
      if (pp.place === 'far') { g.position.set(O[0], 0, -18); focus = new THREE.Vector3(0, 3, -18); }
      if (pp.place === 'sky') { g.position.set(O[0] + 10, 32, -90); focus = new THREE.Vector3(10, 32, -90); }
      if (pp.place === 'air') { const s0 = subj ? subj.root.position : new THREE.Vector3(O[0], 0, 0); g.position.set(s0.x + 0.5 + Math.sin(t * 1.7) * 0.4, 1.7 + Math.sin(t * 2.3) * 0.25, s0.z + 0.4); if (g.userData.fly) g.children.forEach((w) => (w.rotation.y = w.userData.sx * (0.3 + Math.abs(Math.sin(t * 18)) * 1.0))); }
      if (pp.place === 'feet') { const s0 = subj ? subj.root.position : new THREE.Vector3(O[0], 0, 0); g.position.set(s0.x + 0.7, 0, s0.z + 0.5); }
      if (pp.place === 'fall') { const e = clamp01(u * 1.4); g.position.set(O[0] + 2.5, Math.max(0, 40 * (1 - e * e)), -7); focus = new THREE.Vector3(2.5, 3, -7); }
      if (g.userData.leaf) { const open = b.do === 'open_door' ? eio(clamp01(u * 1.5)) : 0; g.userData.leaf.rotation.y = -open * 1.6; g.userData.glow.visible = open > 0.05; }
      if (g.userData.core) g.userData.core.scale.setScalar(1 + Math.sin(t * 6) * 0.08);
    });
    // camera
    let sp = null;
    if (subj) { subj.root.updateMatrixWorld(true); subj.joints.head.getWorldPosition(headOf); sp = headOf.clone(); sp.x -= O[0]; sp.y += 0.05; }
    if (!sp && (b.who || []).includes('crowd')) sp = new THREE.Vector3(0, 1.3, -2.3);
    let c;
    if (!sp && ['close', 'full', 'push', 'pov'].includes(b.shot)) { // no character: slow push from the stage toward the focus object
      const e = eio(u), fz = focus.z, near = Math.min(2.5, fz + 7);
      const pos = new THREE.Vector3(lerp(0, focus.x * 0.4, e), lerp(1.7, Math.min(2.2, focus.y * 0.5 + 0.8), e), lerp(6.5, near, e));
      c = { pos: pos.add(new THREE.Vector3(O[0], 0, 0)), look: new THREE.Vector3(O[0] + focus.x, Math.min(focus.y, 6), fz), fov: 46 };
    } else c = shotCam(b, i, u, sp, focus, set);
    camera.position.set(c.pos.x + Math.sin(t * 1.7) * 0.012, c.pos.y + Math.cos(t * 2.1) * 0.009, c.pos.z);
    camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.look);
  }
  update(0);
  return { scene, camera, update };
}
