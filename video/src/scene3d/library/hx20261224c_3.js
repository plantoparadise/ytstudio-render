// "Kid's New Year's Eve vs Adult's": four pairs (little farmer enjoys, grown farmer is tired), then the firework from the
// first shot: Hussly plugs it under the sleeping farmer's bed and the whole bed flies into the fireworks.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, std = H.std, put = H.put, box = H.box;
  const home = H.living({ wall: '#eec996' }), room = H.bedroom({ wall: '#8fb4e0', night: true });
  room.bed.visible = false;

  const dad = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(dad.root); dad.fork.visible = false;
  const kid = createFarmer(avatarKit, THREE, RoundedBoxGeometry, { name: 'little' }); scene.add(kid.root); kid.fork.visible = false; kid.root.scale.setScalar(0.7); kid.joints.head.scale.setScalar(1.18);
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  const red = std('#e23a30', { roughness: 0.4 }), white = std('#f8f6f0'), blue = std('#3a7bd5', { roughness: 0.5 }), gold = std('#ffcc3d', { metalness: 0.45, roughness: 0.3, emissive: '#c88a10', emissiveIntensity: 0.35 }), woodM = H.mats.wood, dark = H.mats.darkWood, black = H.mats.black;
  const cyl = (p, r, h, m, x, y, z, rx = 0, rz = 0, r2 = r) => { const o = put(p, new THREE.CylinderGeometry(r, r2, h, 24), m, x, y, z); o.rotation.set(rx, 0, rz); return o; };
  const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(p, new THREE.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false, ...o });

  // ---------- the firework rocket (planted in frame 0) ----------
  function rocket(p) {
    const g = H.group(p);
    const stripes = H.tex(256, 256, (c, w, h) => { c.fillStyle = '#e8342c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff4e0'; for (let x = -256; x < 512; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 30, h); c.lineTo(x + 158, 0); c.lineTo(x + 128, 0); c.fill(); } });
    cyl(g, 0.17, 0.66, std('#ffffff', { map: stripes, roughness: 0.4 }), 0, 0.72, 0);
    put(g, new THREE.ConeGeometry(0.23, 0.36, 28), gold, 0, 1.23, 0);
    for (const y of [0.4, 1.05]) put(g, new THREE.TorusGeometry(0.173, 0.022, 10, 32), gold, 0, y, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.55, f = put(g, box(0.19, 0.24, 0.035, 0.012), blue, Math.cos(a) * 0.21, 0.47, Math.sin(a) * 0.21); f.rotation.y = -a; }
    cyl(g, 0.022, 0.5, woodM, 0, 0.16, -0.03);
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.04 : 0.095, a = Math.PI / 2 + i * Math.PI / 5; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    put(g, new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelEnabled: false }), gold, 0, 0.74, 0.175);
    cyl(g, 0.012, 0.18, dark, 0.11, 0.33, 0.1, 0, 0.9);
    return g;
  }

  // ---------- night sky, fireworks ----------
  const skyT = H.tex(2048, 1024, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * 0.56); q.addColorStop(0, '#0b1247'); q.addColorStop(1, '#4b4fa8'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + ((i * 37) % 70) / 100})`; c.beginPath(); c.arc((i * 787.3) % w, (i * 331.7 + i * i * 1.3) % (h * 0.5), 0.8 + (i % 3) * 0.5, 0, 7); c.fill(); } });
  const sky = () => new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false }));
  const dotT = H.tex(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  const dot = (p, color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); p.add(s); s.visible = false; return s; };
  const COLS = ['#ff4a5a', '#ffd23c', '#4fd0ff', '#ff78e0', '#7dff8a', '#ffa23c'];
  const works = Array.from({ length: 7 }, (_, k) => Array.from({ length: 70 }, () => dot(scene, COLS[k % 6])));
  const fw = (k, d, x, y, z, R = 1.2) => works[k].forEach((s, i) => { s.visible = d >= 0 && d < 1.5; if (!s.visible) return; const u = 0.2 + 0.8 * (1 - Math.pow(1 - clamp01(d / 0.9), 3)), yy = 1 - 2 * (i + 0.5) / 70, rr = Math.sqrt(1 - yy * yy), a = i * 2.39996, m = i % 3 === 0 ? 0.6 : 1; s.position.set(x + Math.cos(a) * rr * R * u * m, y + yy * R * u * m - 0.35 * d * d, z + Math.sin(a) * rr * R * u * m); s.scale.setScalar(R * 0.13 * (1 - 0.6 * clamp01((d - 0.6) / 0.9))); s.material.opacity = (0.45 + 0.55 * clamp01(d / 0.3)) * (1 - clamp01((d - 0.7) / 0.8)); });
  const noFw = () => works.forEach((w) => w.forEach((s) => { s.visible = false; }));

  // ---------- roof ----------
  const roof = H.group(); roof.add(sky()); H.rig(roof, { key: '#cdd8ff', k: 1.5, rim: '#ffb0e0', r: 1.6, fill: 0.9, top: '#aabaff', low: '#6a4a50', front: 0.8 });
  { const tiles = H.tex(256, 256, (c, w) => { c.fillStyle = '#7a2e2a'; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { c.fillStyle = ['#c25444', '#b14a3d', '#cd604b'][(i + j * 2 + 9) % 3]; c.beginPath(); const x = i * 32 + (j % 2) * 16, y = j * 32; c.moveTo(x + 1, y); c.lineTo(x + 31, y); c.lineTo(x + 31, y + 20); c.quadraticCurveTo(x + 16, y + 36, x + 1, y + 20); c.fill(); } }, [5, 2]);
    const rm = std('#ffffff', { map: tiles, roughness: 0.7 });
    put(roof, box(4.6, 0.14, 1.1, 0.04), rm, 0, -0.07, 0.2);
    const sl = put(roof, box(4.6, 0.1, 2.2, 0.03), rm, 0, -0.75, 1.52); sl.rotation.x = 0.65;
    put(roof, box(4.7, 0.13, 0.17, 0.06), std('#8f362f'), 0, 0.0, -0.36);
    const brick = H.tex(128, 128, (c, w) => { c.fillStyle = '#e2c7ad'; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { c.fillStyle = (i + j) % 2 ? '#a85a3c' : '#96492f'; c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } });
    put(roof, box(0.5, 0.8, 0.5, 0.04), std('#ffffff', { map: brick }), -1.05, 0.38, -0.2); put(roof, box(0.62, 0.11, 0.62, 0.03), dark, -1.05, 0.83, -0.2);
    const lit = basic('#ffd370');
    for (let i = 0; i < 12; i++) { const x = -9 + i * 1.65, h = 1.2 + ((i * 7) % 5) * 0.45, z = -6 - (i % 3); put(roof, box(1.4, h, 1, 0.05), std(['#3c4a8a', '#51407e', '#33607a'][i % 3]), x, -2.6 + h / 2, z); put(roof, new THREE.ConeGeometry(1.05, 0.7, 4), std('#6a2f4a'), x, -2.6 + h + 0.35, z).rotation.y = Math.PI / 4; for (let k = 0; k < 4; k++) put(roof, new THREE.PlaneGeometry(0.22, 0.28), lit, x - 0.3 + (k % 2) * 0.6, -2.6 + h - 0.35 - (k > 1 ? 0.55 : 0), z + 0.51).castShadow = false; }
  }

  // ---------- snowy yard at night (sparkler / confetti) ----------
  const yard = H.group(); yard.add(sky()); H.rig(yard, { key: '#dbe4ff', k: 1.25, rim: '#ffb8d8', r: 1.3, fill: 0.85, top: '#b8c6ff', low: '#8a7a90', front: 0.75 });
  { const f = put(yard, new THREE.PlaneGeometry(80, 80), std('#dfe8ff', { roughness: 0.95 })); f.rotation.x = -Math.PI / 2; f.castShadow = false;
    const green = std('#2c6b4c'), snow = std('#f4f8ff');
    for (let i = 0; i < 11; i++) { const x = -6.5 + i * 1.3, z = -4.5 - (i % 3) * 0.9, k = 0.8 + (i % 4) * 0.18, t = H.group(yard); t.position.set(x, 0, z); t.scale.setScalar(k); cyl(t, 0.1, 0.5, dark, 0, 0.25, 0); for (let j = 0; j < 3; j++) { put(t, new THREE.ConeGeometry(0.75 - j * 0.17, 0.8, 14), green, 0, 0.75 + j * 0.47, 0); put(t, new THREE.ConeGeometry(0.34 - j * 0.07, 0.3, 14), snow, 0, 1.03 + j * 0.47, 0); } }
    const bulbs = COLS.map((c) => basic(c)); for (let i = 0; i < 26; i++) { const x = -2.6 + i * 0.21, y = 2.15 - Math.sin((i % 13) / 13 * Math.PI) * 0.22; ball(yard, 0.045, bulbs[i % 6], x, y, -2.2).castShadow = false; }
  }
  // sparkler
  const sparkler = H.group(yard); cyl(sparkler, 0.012, 0.42, std('#9aa0a8', { metalness: 0.6 }), 0, 0.21, 0); cyl(sparkler, 0.024, 0.2, std('#ffd8a0', { emissive: '#ffb040', emissiveIntensity: 1.2 }), 0, 0.36, 0);
  const sparks = Array.from({ length: 46 }, (_, i) => dot(scene, i % 3 ? '#ffe27a' : '#ffffff'));
  const trail = Array.from({ length: 44 }, (_, i) => dot(scene, i % 2 ? '#ffd23c' : '#ff9ad8'));
  const burstAt = (t, c, on, r = 0.3) => sparks.forEach((s, i) => { s.visible = on; if (!on) return; const u = (t * (2.2 + (i % 5) * 0.3) + i * 0.137) % 1, a = i * 2.39996, e = Math.sin(i * 1.7); s.position.set(c.x + Math.cos(a) * u * r, c.y + Math.sin(a) * u * r - u * u * 0.08, c.z + e * u * r * 0.5); s.scale.setScalar(i === 0 ? 0.3 : 0.085 * (1 - u * 0.6)); if (i === 0) s.position.copy(c); });
  // confetti
  const confM = COLS.map((c) => std(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.25 }));
  const confetti = H.group(yard);
  const conf = (p, i) => put(p, new THREE.PlaneGeometry(0.07, 0.05), confM[i % 6], 0, 0, 0);
  for (let i = 0; i < 420; i++) { const o = conf(confetti, i), a = i * 2.39996, r = Math.sqrt(i / 420) * 2.2; o.position.set(Math.cos(a) * r, 0.012 + (i % 7) * 0.002, 0.3 + Math.sin(a) * r * 0.7); o.rotation.set(-Math.PI / 2, 0, i); o.castShadow = false; }
  const heap = H.group(confetti); heap.position.set(0.55, 0, 0.55);
  for (let i = 0; i < 520; i++) { const o = conf(heap, i * 5 + 1), a = i * 2.39996, v = (i + 0.5) / 520, r = Math.sqrt(v) * 0.55; o.position.set(Math.cos(a) * r, (1 - r / 0.55) * 0.5 * (0.6 + 0.4 * ((i * 7) % 10) / 10) + 0.03, Math.sin(a) * r * 0.7); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(1.3); }
  const flyConf = Array.from({ length: 70 }, (_, i) => conf(confetti, i * 7 + 2));
  const hatConf = Array.from({ length: 16 }, (_, i) => { const o = conf(dad.hat, i), a = i * 2.39996, r = 0.25 + (i % 4) * 0.28; o.position.set(Math.cos(a) * r, r < 0.75 ? 0.83 : 0.16, Math.sin(a) * r); o.rotation.set(-1.4, 0, i); o.scale.setScalar(2.6); return o; });
  const broom = H.group(yard); cyl(broom, 0.028, 1.25, woodM, 0, 0.68, 0); put(broom, box(0.4, 0.1, 0.12, 0.03), red, 0, 0.07, 0); for (let i = 0; i < 13; i++) cyl(broom, 0.014, 0.17, std('#e8bd55'), -0.18 + i * 0.03, -0.05, 0, 0, (i - 6) * 0.04);

  // ---------- living room: night window, clock, sofa, cake table ----------
  put(home.group, new THREE.PlaneGeometry(1.5, 1.3), basic('#ffffff', { map: H.tex(256, 224, (g, w, h) => { g.fillStyle = '#16235c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 89) % w, (i * 53 + i * i * 7) % h, 1.5 + (i % 2), 0, 7); g.fill(); } for (const [x, y, col] of [[66, 70, '#ff5a7a'], [180, 120, '#ffd23c'], [190, 45, '#4fd0ff']]) { g.strokeStyle = col; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.stroke(); } } }) }), 1.5, 1.9, -2.268).castShadow = false;
  const digits = (txt, p) => { const g = H.group(p); put(g, box(0.82, 0.4, 0.12, 0.08), red); put(g, new THREE.PlaneGeometry(0.7, 0.31), new THREE.MeshBasicMaterial({ toneMapped: false, map: H.tex(384, 170, (c, w, h) => { c.fillStyle = '#14151c'; c.fillRect(0, 0, w, h); c.fillStyle = '#7dff8a'; c.font = '900 124px Fredoka, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 7); }) }), 0, 0, 0.064).castShadow = false; for (const s of [-1, 1]) ball(g, 0.085, gold, s * 0.27, 0.23, 0); return g; };
  const c1159 = digits('11:59', home.group), c900 = digits('9:00', home.group);
  // party bunting
  for (let i = 0; i < 17; i++) { const x = -2.2 + i * 0.275, y = 2.66 - Math.sin(i / 16 * Math.PI) * 0.2, f = put(home.group, new THREE.ConeGeometry(0.11, 0.22, 3), std(COLS[i % 6]), x, y, -1.9); f.rotation.x = Math.PI; f.scale.z = 0.2; }
  const rk = rocket(scene);
  const mug = H.group(home.group); cyl(mug, 0.095, 0.19, std('#2f9ad0', { roughness: 0.3 }), 0, 0, 0); cyl(mug, 0.083, 0.012, std('#6b3a20'), 0, 0.095, 0); put(mug, new THREE.TorusGeometry(0.055, 0.017, 8, 20), std('#2f9ad0'), 0.1, 0, 0);
  // cake table
  const TOP = 0.62, party = H.group(home.group); H.table({ x: 0, y: TOP, z: 0.82, w: 1.8, d: 0.55 }, party);
  const frost = std('#ff8fbd', { roughness: 0.35 }), sponge = std('#e8b565'), cream = std('#fff3df', { roughness: 0.4 });
  const cake = H.group(party); cake.position.set(0, TOP, 0.82);
  cyl(cake, 0.36, 0.025, white, 0, 0.013, 0); cyl(cake, 0.28, 0.2, sponge, 0, 0.12, 0); cyl(cake, 0.287, 0.035, cream, 0, 0.12, 0); cyl(cake, 0.29, 0.06, frost, 0, 0.245, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; ball(cake, 0.042, frost, Math.cos(a) * 0.275, 0.225 - (i % 3) * 0.016, Math.sin(a) * 0.275, 1, 1.5, 1); ball(cake, 0.035, i % 2 ? red : cream, Math.cos(a) * 0.21, 0.295, Math.sin(a) * 0.21); }
  cyl(cake, 0.018, 0.16, blue, 0, 0.35, 0); const flame = ball(cake, 0.032, basic('#ffc23c'), 0, 0.465, 0, 0.8, 1.6, 0.8);
  const slice = H.group(party); { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.34, 0.07); s.lineTo(0.34, -0.07); s.closePath(); const layer = (y, h, m) => { const o = put(slice, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008 }), m, -0.17, y, 0); o.rotation.x = -Math.PI / 2; o.scale.y = 1.5; return o; }; layer(-0.09, 0.07, sponge); layer(-0.015, 0.03, cream); layer(0.022, 0.07, sponge); layer(0.098, 0.035, frost); ball(slice, 0.045, red, 0.08, 0.17, 0); }
  const crumbs = H.bits(14, '#e8b565', 0.022), stars = H.sparkles(10);
  const smear = [[0.12, -0.52, 0.1], [-0.08, -0.55, 0.075]].map(([x, y, r]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), frost); o.position.set(x, y, 0.63); o.scale.z = 0.4; dad.parts.head.add(o); return o; });
  const shoot = dot(scene, '#fff6c0'), tail = Array.from({ length: 16 }, () => dot(scene, '#ffe27a'));

  // ---------- the bed (faces the camera, can fly) ----------
  const bed = H.group(); const SEAT = 0.52;
  { put(bed, box(1.7, 0.24, 1.75, 0.06), dark, 0, 0.24, 0.45); put(bed, box(1.6, 0.2, 1.68, 0.09), white, 0, 0.42, 0.45);
    put(bed, box(1.8, 1.25, 0.13, 0.06), dark, 0, 0.72, -0.45); for (const s of [-1, 1]) { ball(bed, 0.09, gold, s * 0.86, 1.4, -0.45); for (const z of [-0.36, 1.24]) cyl(bed, 0.07, 0.2, dark, s * 0.76, 0.08, z); }
    put(bed, box(1.15, 0.42, 0.18, 0.09), white, 0, 0.8, -0.3); }
  const quiltT = H.tex(256, 256, (c, w) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = ['#e2493d', '#f2b53c', '#3f9fd0', '#5fae5a'][(i + j * 3) % 4]; c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([8, 6]); c.lineWidth = 3; c.strokeRect(i * 64 + 6, j * 64 + 6, 52, 52); } });
  const quilt = std('#ffffff', { map: quiltT, roughness: 0.95 });
  const blanket = put(bed, box(1.66, 0.34, 1.2, 0.15), quilt, 0, 0.6, 0.72);
  const fold = put(bed, box(1.68, 0.1, 0.17, 0.05), white, 0, 0.77, 0.19);
  const alarm = H.group(bed); cyl(alarm, 0.16, 0.1, red, 0, 0, 0, Math.PI / 2); put(alarm, new THREE.CircleGeometry(0.13, 32), std('#fffaf0'), 0, 0, 0.052); put(alarm, box(0.018, 0.09, 0.008, 0.003), black, 0, 0.038, 0.058); put(alarm, box(0.07, 0.018, 0.008, 0.003), black, -0.028, 0, 0.058); for (const s of [-1, 1]) ball(alarm, 0.06, gold, s * 0.12, 0.15, 0, 1, 0.8, 1);
  const bedRocket = rocket(bed);
  const exhaust = Array.from({ length: 70 }, (_, i) => dot(scene, ['#ffd23c', '#ff8a2a', '#ffffff'][i % 3]));
  const exhaustAt = (t, x, y, z, on, len = 1) => exhaust.forEach((s, i) => { s.visible = on; if (!on) return; const u = (t * (2 + (i % 5) * 0.25) + i * 0.0719) % 1; s.position.set(x + Math.sin(i * 2.4) * u * 0.25, y - u * len, z + Math.cos(i * 2.4) * u * 0.12); s.scale.setScalar(0.2 * (1 - u * 0.75)); });

  const face = new THREE.PointLight('#ffdcb4', 0, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.rotation.order = 'XYZ'; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = y < 0.05; a.applyIdleBreathing(0, 1); };
  const lips = callMouth(timings);
  const mood = (a, t, f) => a.setFace(talkFace(f, lips(t)));
  const D = 1.75;

  function update(t) {
    const k = t < 8 * D ? Math.floor(t / D) : 8, s = t - k * D;
    const sky2 = k === 8 && s > 1.05;
    roof.position.y = k === 8 ? -1.6 : 0;
    home.group.visible = k === 0 || k === 1 || k === 6 || k === 7; roof.visible = k === 2 || sky2; yard.visible = k === 4 || k === 5; room.group.visible = k === 3 || (k === 8 && !sky2);
    dad.root.visible = kid.root.visible = hero.root.visible = false;
    bed.visible = k === 3 || k === 8; alarm.visible = k === 3; bedRocket.visible = false; rk.visible = false;
    c1159.visible = k === 0; c900.visible = k === 1; mug.visible = k === 1; party.visible = k === 6 || k === 7; cake.visible = true; slice.visible = false; flame.visible = k === 6;
    sparkler.visible = k === 4; confetti.visible = k === 5; broom.visible = k === 5;
    hatConf.forEach((o) => { o.visible = k === 5; }); smear.forEach((o) => { o.visible = false; });
    noFw(); burstAt(t, V(0, 0, 0), false); exhaustAt(t, 0, 0, 0, false); shoot.visible = false; tail.forEach((d) => { d.visible = false; }); trail.forEach((d) => { d.visible = false; });
    crumbs.burst(-1, 0, 0, 0); stars.update(t, 0, 0, 0, 0.5, 0);
    bed.position.set(0, 0, 0); bed.rotation.set(0, 0, 0); blanket.position.y = 0.6; fold.position.set(0, 0.77, 0.19);
    face.position.set(0.3, 1.5, 2.3); face.intensity = 2.2; home.light.set(0.8);
    const J = dad.joints, Q = kid.joints;

    if (k === 0) { // ---- KID: hugs the rocket, fights sleep
      const droop = ease.inOut(seg(s, 0.9, 1.3)) * (1 - seg(s, 1.36, 1.44)), jolt = Math.sin(seg(s, 1.36, 1.62) * Math.PI);
      stand(kid, -0.15, jolt * 0.1, 0.55, 0.08);
      rk.visible = true; rk.position.set(0.3, 0.02, 0.62); rk.rotation.set(0, -0.1, -0.04 - droop * 0.1); rk.scale.setScalar(1.02);
      H.reach(kid, 'left', V(0.24, 0.62, 0.82)); H.reach(kid, 'right', V(-0.48, 0.55 - droop * 0.05, 0.65));
      Q.head.rotation.x = droop * 0.36; Q.head.rotation.z = droop * -0.2 + (1 - droop) * Math.sin(t * 9) * 0.02; Q.torso.rotation.x = droop * 0.1;
      mood(kid, t, s < 0.95 ? 'shock' : s < 1.38 ? 'sleep' : 'shock');
      c1159.position.set(-0.33, 1.74, -0.8); c1159.scale.setScalar(1.05);
      face.position.set(0, 1.3, 2.2); face.intensity = 2.4;
      cam(t, mix([0.02, 1.25, 4.3], [0.02, 1.22, 4.0], s / D), [0.0, 1.02, 0.5]);
    } else if (k === 1) { // ---- ADULT: 9 PM, nodding off
      const nod = Math.pow(seg(s, 0.75, 1.2), 2) * (1 - seg(s, 1.3, 1.36)), jerk = Math.sin(seg(s, 1.3, 1.55) * Math.PI);
      H.sit(dad, 0, 0.56, -0.82, 0, 0.16);
      J.torso.rotation.x = 0.05 + nod * 0.14 - jerk * 0.08; J.head.rotation.x = nod * 0.34; J.head.rotation.z = nod * 0.24 + 0.05;
      const tip = nod * 0.8;
      H.reach(dad, 'left', V(0.24, 0.98 - nod * 0.12, -0.12)); H.reach(dad, 'right', V(-0.52, 0.7, -0.2));
      const h = H.hand(dad, 'left'); mug.position.set(h.x - 0.02, h.y + 0.08, h.z + 0.1); mug.rotation.z = -tip;
      mood(dad, t, s < 0.7 ? 'sad' : s < 1.3 ? 'sleep' : 'shock');
      c900.position.set(-0.36, 2.06, -1.2); c900.scale.setScalar(1.05);
      cam(t, mix([0.02, 1.55, 4.1], [0.02, 1.52, 3.85], s / D), [0.0, 1.32, -0.7]);
    } else if (k === 2) { // ---- KID: countdown on the roof
      const n = s < 0.45 ? 0 : s < 0.9 ? 1 : 2, hop = Math.abs(Math.sin(clamp01((s - n * 0.45) / 0.4) * Math.PI));
      stand(kid, 0, hop * 0.12, 0.3, 0);
      const up = s > 0.95;
      H.reach(kid, 'left', up ? V(0.46, 1.42 + hop * 0.1, 0.4) : V(0.5, 0.8 + n * 0.2, 0.5)); H.reach(kid, 'right', up ? V(-0.46, 1.42 + hop * 0.1, 0.4) : V(-0.42, 0.62, 0.4));
      Q.head.rotation.z = Math.sin(s * 7) * 0.06; mood(kid, t, up ? 'joy' : 'grin');
      fw(0, s - 0.1, -0.95, 2.0, -1.6, 0.6); fw(1, s - 0.55, 0.95, 1.75, -1.6, 0.7); fw(2, s - 0.95, -0.2, 2.15, -2.2, 1.3); fw(3, s - 1.15, 1.0, 1.0, -2.4, 0.7);
      face.position.set(0.4, 1.4, 2.0); face.intensity = 2.6;
      cam(t, mix([0, 1.05, 3.75], [0, 1.0, 3.45], s / D), [0.0, 1.05, 0.2], 36, [[k * D + 0.95, 0.02, 0.3]]);
    } else if (k === 3) { // ---- ADULT: countdown to bed
      const flop = ease.inOut(seg(s, 1.15, 1.45));
      H.sit(dad, 0, SEAT, -0.1, 0, 0.1);
      J.torso.rotation.x = -0.05 * flop; J.head.rotation.z = 0.2 * flop; J.head.rotation.x = 0.06 * flop;
      const A = V(0.33, 1.03, 0.48).lerp(V(0.56, 0.92, 0.55), flop);
      alarm.position.copy(A); alarm.rotation.set(0, -0.15, 0);
      H.reach(dad, 'left', V(A.x + 0.1, A.y - 0.08, A.z - 0.05)); H.reach(dad, 'right', V(-0.3, 0.8 + flop * 0.28, 0.4));
      blanket.position.y = 0.6 + flop * 0.14; fold.position.set(0, 0.77 + flop * 0.27, 0.19 - flop * 0.02);
      mood(dad, t, s < 1.2 ? 'deadpan' : 'sleep');
      room.light.set(1.4); face.position.set(0.2, 1.7, 2.3); face.intensity = 4.2;
      cam(t, mix([0, 2.05, 4.4], [0, 2.0, 4.15], s / D), [0.0, 1.2, 0.15]);
    } else if (k === 4) { // ---- KID: sparkler
      const a = s * 6.6 + 0.4, x = -0.12;
      stand(kid, x, Math.abs(Math.sin(s * 5.4)) * 0.07, 0.4, 0.1);
      const at = (q) => V(0.42 + Math.cos(q) * 0.15, 0.82 + Math.sin(q) * 0.2, 0.72);
      const h = H.reach(kid, 'left', at(a)); H.reach(kid, 'right', V(-0.5, 0.82 + Math.sin(s * 9) * 0.05, 0.55));
      const dir = V(Math.cos(a) * 0.55 + 0.35, 0.75 + Math.sin(a) * 0.3, 0.25).normalize();
      sparkler.position.copy(h); sparkler.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
      const tip = h.clone().addScaledVector(dir, 0.45);
      burstAt(t, tip, true, 0.3);
      trail.forEach((d, i) => { const q = a - i * 0.11; d.visible = s - i * 0.017 > 0; const dd = V(Math.cos(q) * 0.55 + 0.35, 0.75 + Math.sin(q) * 0.3, 0.25).normalize(); d.position.copy(h).add(at(q).sub(at(a))).addScaledVector(dd, 0.45); d.scale.setScalar(0.11 * (1 - i / 50)); d.material.opacity = 1 - i / 46; });
      Q.head.rotation.z = Math.sin(s * 5) * 0.09; mood(kid, t, 'joy');
      fw(4, s - 0.5, -0.8, 2.0, -2.0, 0.7);
      face.position.set(tip.x, tip.y + 0.2, 1.7); face.intensity = 2.8;
      cam(t, mix([0.08, 1.28, 4.45], [0.08, 1.25, 4.2], s / D), [0.08, 1.02, 0.4]);
    } else if (k === 5) { // ---- ADULT: sweeping confetti
      const sw = Math.sin(s * 6.2);
      stand(dad, -0.28, 0, 0.35, 0.2); J.torso.rotation.x = 0.2 - 0.14 * ease.inOut(seg(s, 1.05, 1.3)); J.head.rotation.x = -0.1; J.head.rotation.z = 0.12 * seg(s, 1.05, 1.3);
      const foot = V(0.2 + sw * 0.16, 0.14, 0.95), top = V(-0.34, 1.18, 0.62), d = top.clone().sub(foot).normalize();
      broom.position.copy(foot); broom.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      H.reach(dad, 'left', foot.clone().addScaledVector(d, 0.72)); H.reach(dad, 'right', foot.clone().addScaledVector(d, 1.1));
      flyConf.forEach((o, i) => { const u = (s * 1.1 + i * 0.0143) % 1; if (i < 34) { o.position.set(foot.x + 0.1 + u * (0.2 + (i % 5) * 0.08), 0.06 + Math.sin(u * Math.PI) * (0.15 + (i % 4) * 0.08), 0.95 + Math.sin(i * 2.4) * 0.2); } else { o.position.set(Math.sin(i * 7.7) * 1.3, 2.6 - ((s * 0.6 + i * 0.077) % 1) * 2.6, -0.5 + Math.cos(i * 3.1) * 0.5); } o.rotation.set(s * 8 + i, s * 5 + i * 2, i); });
      mood(dad, t, s < 1.1 ? 'deadpan' : 'sad');
      face.position.set(0.0, 1.5, 2.3); face.intensity = 2.4;
      cam(t, mix([0.02, 1.9, 5.25], [0.02, 1.86, 5.0], s / D), [0.0, 1.12, 0.35]);
    } else if (k === 6) { // ---- KID: the big wish
      stand(kid, 0, 0, 0.2);
      const glad = ease.back(seg(s, 1.15, 1.45), 1.6);
      kid.root.position.y = 0.13 + Math.sin(clamp01(seg(s, 1.15, 1.6)) * Math.PI) * 0.1;
      const hl = V(0.09, 0.82, 0.62).lerp(V(0.48, 1.3, 0.45), glad), hr = V(-0.09, 0.82, 0.62).lerp(V(-0.48, 1.3, 0.45), glad);
      H.reach(kid, 'left', hl); H.reach(kid, 'right', hr);
      Q.head.rotation.z = 0.1 * Math.sin(s * 2.4); Q.head.rotation.x = -0.08;
      mood(kid, t, s < 1.15 ? 'sleep' : 'joy');
      flame.scale.set(0.8, 1.5 + Math.sin(t * 17) * 0.25, 0.8);
      stars.update(t, 0, 1.28, 0.55, 0.52, 1);
      const u = seg(s, 0.1, 1.0), sp = (q) => V(-1.0 + q * 2.0, 1.92 - q * q * 0.35, -1.0);
      if (u > 0 && u < 1) { shoot.visible = true; shoot.position.copy(sp(u)); shoot.scale.setScalar(0.24); tail.forEach((d, i) => { const q = u - i * 0.022; d.visible = q > 0; d.position.copy(sp(q)); d.scale.setScalar(0.2 * (1 - i / 18)); }); }
      face.position.set(0, 1.1, 1.9); face.intensity = 2.8; home.light.set(0.7);
      cam(t, mix([0, 1.45, 3.9], [0, 1.4, 3.6], s / D), [0.0, 1.04, 0.3]);
    } else if (k === 7) { // ---- ADULT: "Gym tomorrow" with cake
      stand(dad, -0.05, 0, 0.18, 0.02); cake.visible = true;
      const go = ease.inOut(seg(s, 0.8, 1.02)), back = ease.inOut(seg(s, 1.18, 1.38)), u = go * (1 - back), bit = s > 1.06;
      const mo = H.mouthOf(dad), rest = V(0.47, 1.2, 0.72), at = rest.clone().lerp(V(mo.x + 0.21, mo.y - 0.13, mo.z + 0.14), u);
      slice.visible = true; slice.position.copy(at); slice.rotation.set(0.15, 0.1, -0.05); slice.scale.set(bit ? 0.74 : 1.05, 1.05, 1.05);
      H.reach(dad, 'left', V(at.x + 0.09, at.y - 0.13, at.z - 0.04)); H.reach(dad, 'right', V(-0.5, 0.82, 0.55));
      J.head.rotation.z = bit ? Math.sin((s - 1.1) * 8) * 0.07 : -0.07;
      mood(dad, t, s < 0.8 ? 'smug' : s < 1.06 ? 'grin' : 'love');
      smear.forEach((o) => { o.visible = bit; });
      if (bit) crumbs.burst(s - 1.06, mo.x, mo.y, mo.z + 0.05, 0.25, TOP);
      cam(t, mix([0, 1.7, 4.3], [0, 1.66, 4.05], s / D), [0.0, 1.22, 0.4]);
    } else if (!sky2) { // ---- midnight: asleep, Hussly brings the rocket
      H.sit(dad, 0, SEAT, -0.1, 0, 0.1); J.head.rotation.z = 0.24; J.head.rotation.x = 0.08 + Math.sin(t * 3) * 0.03;
      H.reach(dad, 'left', V(0.34, 0.78, 0.5)); H.reach(dad, 'right', V(-0.34, 0.78, 0.5));
      blanket.position.y = 0.68; fold.position.set(0, 0.93, 0.17);
      dad.setFace('sleep');
      const walk = ease.out(seg(s, 0, 0.55)), plug = ease.inOut(seg(s, 0.55, 0.8)), hx = lerp(-1.7, -1.04, walk);
      stand(hero, hx, 0, 0.5, 0.35); const st = Math.sin(t * 9) * 0.35 * (1 - walk); hero.joints.leftLeg.rotation.x = st; hero.joints.rightLeg.rotation.x = -st;
      const carry = V(hx + 0.4, 0.45, 0.95), slot = V(-0.5, 0.04, 1.42);
      bedRocket.visible = true; bedRocket.position.copy(carry).lerp(slot, plug); bedRocket.rotation.set(0, 0, 0.05);
      const p = bedRocket.position;
      H.reach(hero, 'left', V(p.x - 0.12, p.y + 0.6, p.z - 0.05));
      hero.joints.head.rotation.y = 0.5 * ease.inOut(seg(s, 0.8, 0.95));
      if (s > 0.62) { burstAt(t, V(p.x + 0.22, p.y + 0.3, p.z + 0.14), true, 0.2); }
      room.light.set(1.35); face.position.set(-0.2, 1.7, 2.6); face.intensity = 4.0;
      cam(t, mix([-0.34, 2.08, 7.1], [-0.34, 2.02, 6.8], s / 1.05), [-0.34, 1.08, 0.3]);
    } else { // ---- the bed flies
      const d = s - 1.05, rise = ease.out(seg(d, 0, 0.55)), bob = Math.sin(d * 4) * 0.05;
      const y = lerp(-0.4, 0.65, rise) + bob, x = Math.sin(d * 1.6) * 0.08;
      bed.position.set(x, y, 0); bed.rotation.set(0, 0, Math.sin(d * 2.7) * 0.05);
      bed.updateMatrixWorld(true);
      const awake = d > 0.4, joy = d > 1.4;
      H.sit(dad, x, y + SEAT, -0.1, 0, 0.1); dad.root.rotation.z = bed.rotation.z;
      blanket.position.y = 0.6;
      if (!awake) { J.head.rotation.z = 0.2; H.reach(dad, 'left', V(x + 0.34, y + 0.8, 0.5)); H.reach(dad, 'right', V(x - 0.34, y + 0.8, 0.5)); }
      else { const w = Math.sin(t * 12) * 0.05; H.reach(dad, 'left', V(x + 0.62 + w, y + (joy ? 1.75 : 1.2), 0.3)); H.reach(dad, 'right', V(x - 0.62 + w, y + (joy ? 1.75 : 1.2), 0.3)); J.head.rotation.z = joy ? Math.sin(d * 6) * 0.1 : 0; }
      mood(dad, t, !awake ? 'sleep' : joy ? 'joy' : 'shock');
      // Hussly sits calmly on the foot of the flying bed with a sparkler; the rocket burns under it
      H.sit(hero, x + 0.66, y + 0.77, 0.92, -0.35, 0.05); hero.root.scale.setScalar(0.78); H.sit(hero, x + 0.66, y + 0.77, 0.92, -0.35, 0.05);
      hero.joints.head.rotation.y = 0.15 - 0.55 * ease.inOut(seg(d, 1.9, 2.3));
      bedRocket.visible = true; bedRocket.position.set(-0.68, -0.22, 1.45); bedRocket.rotation.set(0, 0, -0.1);
      const rp = bed.localToWorld(V(-0.68, -0.14, 1.45)); exhaustAt(t, rp.x, rp.y, rp.z, true, 1.1);
      fw(0, d - 0.15, -1.3, 3.1, -2.2, 1.0); fw(1, d - 0.55, 1.3, 2.7, -2.0, 1.0); fw(2, d - 0.9, 0.1, 3.5, -3.0, 1.7); fw(3, d - 1.4, -1.2, 1.4, -2.4, 0.9); fw(4, d - 1.9, 1.2, 3.3, -2.4, 1.1); fw(5, d - 2.4, -0.9, 3.0, -2.0, 1.0); fw(6, d - 2.9, 1.0, 1.5, -2.2, 1.0);
      face.position.set(0.2, y + 1.9, 2.4); face.intensity = 3.2;
      cam(t, mix([0, 2.15, 6.5], [0, 2.1, 6.0], seg(d, 0, 3.9)), [0.0, 1.45, 0.2], 36, [[k * D + 1.05, 0.05, 0.4]]);
    }
    if (!(k === 8 && sky2)) hero.root.scale.setScalar(1);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.4, 0.93], exposure: 1.0 };
}
