// "Playing in 2000 / 2026 / 2050": slide into mud, phones side by side, a capsule in a neon world.
// Planted: Hussly fills a jar with mud in 2000. In 2050 he splashes it on the farmer, and Mom, angry in 2000, now cries with joy.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const FONT = 'Fredoka, Baloo, "Arial Rounded MT Bold", Arial, sans-serif';
  const E = (t, a, b) => ease.inOut(seg(t, a, b));

  // ================= the garden (2000 and 2026)
  const yard = H.yard(); const Y = yard.group;
  { const cols = ['#ff5a7a', '#ffd23f', '#ffffff', '#8a6cff', '#ff8a2a'], gm = std('#3f8f3a'); for (let i = 0; i < 46; i++) { const x = (i % 2 ? 1 : -1) * (1.0 + (i * 0.37) % 2.4), z = -3.7 + (i * 0.61) % 3.2; put(Y, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), gm, x, 0.09, z); put(Y, new THREE.SphereGeometry(0.065, 10, 8), std(cols[i % 5]), x, 0.2, z).scale.y = 0.6; }
    const fl = ['#ff3b5c', '#ffd23f', '#2fb6ff', '#59d65c']; for (let i = 0; i < 17; i++) { const x = -3.2 + i * 0.4; const c = put(Y, new THREE.ConeGeometry(0.13, 0.26, 3), std(fl[i % 4], { emissive: fl[i % 4], emissiveIntensity: 0.15 }), x, 2.75 - 0.25 * Math.sin((i / 16) * Math.PI), -3.2); c.rotation.x = Math.PI; } }
  // the slide: a tall red slide coming toward us, yellow rails, blue ladder
  const TOPZ = -2.3, TOPY = 1.55, ENDZ = 0.05, ENDY = 0.22;
  const slideAt = (u) => V(0, lerp(TOPY, ENDY, u), lerp(TOPZ, ENDZ, u));
  { const len = Math.hypot(ENDZ - TOPZ, TOPY - ENDY), ang = Math.atan2(TOPY - ENDY, ENDZ - TOPZ), mid = slideAt(0.5);
    const red = std('#ff4040', { roughness: 0.3 }), yel = std('#ffd21f', { roughness: 0.35 }), blue = std('#2f8fff', { roughness: 0.4 });
    const s = group(Y); s.position.copy(mid); s.rotation.x = ang;
    put(s, box(0.86, 0.07, len, 0.03), red, 0, -0.04, 0); for (const a of [-1, 1]) put(s, box(0.11, 0.22, len, 0.05), yel, a * 0.46, 0.05, 0);
    put(Y, box(1.05, 0.1, 0.6, 0.04), blue, 0, TOPY - 0.06, TOPZ - 0.28);
    for (const a of [-1, 1]) { for (const z of [TOPZ, TOPZ - 0.55]) put(Y, new THREE.CylinderGeometry(0.05, 0.05, TOPY + 0.5, 12), blue, a * 0.5, (TOPY + 0.5) / 2, z); put(Y, new THREE.SphereGeometry(0.09, 14, 10), yel, a * 0.5, TOPY + 0.52, TOPZ); } }
  // the mud puddle
  const mud = std('#6b3f1f', { roughness: 0.18, metalness: 0.05 }), mudD = std('#53301a', { roughness: 0.3 });
  const puddle = group(Y); { const p = put(puddle, new THREE.CylinderGeometry(1, 1.05, 0.05, 48), mud, 0, 0.02, 0.72); p.scale.set(0.95, 1, 0.8);
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 0.82 + (i % 4) * 0.09; put(puddle, new THREE.SphereGeometry(0.07 + (i % 3) * 0.035, 16, 10), i % 2 ? mud : mudD, Math.cos(a) * r, 0.02, 0.72 + Math.sin(a) * r * 0.82).scale.y = 0.45; } }
  // cobweb and a sleeping bird: nobody uses the slide in 2026
  const old = group(Y); { const web = new THREE.MeshBasicMaterial({ map: tex(256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(i * 0.785) * 128, 128 + Math.sin(i * 0.785) * 128); g.stroke(); } for (let r = 30; r < 128; r += 30) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(128 + Math.cos(i * 0.785) * r, 128 + Math.sin(i * 0.785) * r); g.stroke(); } }), transparent: true, side: THREE.DoubleSide });
    put(old, new THREE.PlaneGeometry(0.75, 0.75), web, -0.42, 1.65, -2.2).castShadow = false;
    const b = group(old); b.position.set(0.5, TOPY + 0.72, TOPZ); put(b, new THREE.SphereGeometry(0.15, 18, 14), std('#3fb4ff'), 0, 0, 0); put(b, new THREE.SphereGeometry(0.1, 16, 12), std('#3fb4ff'), 0.08, 0.15, 0.04); put(b, new THREE.ConeGeometry(0.035, 0.1, 8), std('#ffb21c'), 0.11, 0.14, 0.16).rotation.x = Math.PI / 2; }
  // the bench
  const bench = group(Y); { const m = H.mats.wood; put(bench, box(1.75, 0.09, 0.45, 0.03), m, 0, 0.43, 0.55); for (const a of [-1, 1]) put(bench, box(0.09, 0.4, 0.4, 0.02), H.mats.darkWood, a * 0.8, 0.2, 0.55); for (const y of [0.78, 1.0]) put(bench, box(1.75, 0.14, 0.05, 0.02), m, 0, y, 0.27); }

  // ================= 2050: the neon world
  const neon = group(); {
    const sky = put(neon, new THREE.SphereGeometry(60, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(512, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.56); q.addColorStop(0, '#12063a'); q.addColorStop(0.7, '#4b1a86'); q.addColorStop(1, '#ff5fb0'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); sky.castShadow = sky.receiveShadow = false;
    H.rig(neon, { key: '#ffe8ff', k: 1.7, rim: '#3fe8ff', r: 2.2, fill: 0.85, top: '#c9b8ff', low: '#4a2a6a', front: 0.9 });
    const floor = put(neon, new THREE.PlaneGeometry(60, 60), std('#ffffff', { roughness: 0.35, map: tex(256, 256, (g, w) => { g.fillStyle = '#2a1a55'; g.fillRect(0, 0, w, w); g.strokeStyle = '#46e6ff'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); }, [60, 60]) }), 0, 0, 0); floor.rotation.x = -Math.PI / 2;
    const glow = (c, k = 1) => std(c, { emissive: c, emissiveIntensity: k });
    const cols = ['#ff3fa4', '#35e8ff', '#ffe14a', '#8a6cff'];
    for (let i = 0; i < 18; i++) { const x = -13 + i * 1.55, h = 3 + ((i * 7) % 5) * 1.4, z = -12 - ((i * 3) % 4); put(neon, box(0.9, h, 0.9, 0.1), std('#2c1a66'), x, h / 2, z); for (let y = 0.5; y < h - 0.2; y += 0.55) put(neon, box(0.6, 0.12, 0.05, 0.02), glow(cols[(i + Math.round(y * 2)) % 4], 0.8), x, y, z + 0.47); }
    for (const x of [-1.25, 1.25]) { const p = group(neon); p.position.set(x, 0, -1.7); put(p, new THREE.CylinderGeometry(0.55, 0.62, 0.22, 36), std('#d8d4f2', { roughness: 0.3 }), 0, 0.11, 0); put(p, new THREE.TorusGeometry(0.56, 0.03, 8, 40), glow('#35e8ff'), 0, 0.22, 0).rotation.x = Math.PI / 2;
      put(p, new THREE.SphereGeometry(0.2, 20, 14), std('#ffd2a8'), 0, 1.3, 0); put(p, box(0.36, 0.55, 0.22, 0.08), std(x < 0 ? '#ff5fa8' : '#59d65c'), 0, 0.85, 0); put(p, box(0.36, 0.1, 0.06, 0.02), glow('#35e8ff'), 0, 1.33, 0.19);
      put(p, new THREE.CylinderGeometry(0.52, 0.52, 1.8, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#bfefff', transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 0, 1.12, 0).castShadow = false; put(p, new THREE.CylinderGeometry(0.58, 0.55, 0.16, 36), std('#d8d4f2'), 0, 2.08, 0); } }
  // his capsule: base, glass back, lid that lifts away
  const pod = group(neon), podGlass = group(pod), podTop = group(pod); {
    const white = std('#e6e2ff', { roughness: 0.3 }), cy = std('#35e8ff', { emissive: '#35e8ff', emissiveIntensity: 0.9 });
    put(pod, new THREE.CylinderGeometry(0.66, 0.74, 0.2, 40), white, 0, 0.1, 0); put(pod, new THREE.TorusGeometry(0.67, 0.035, 8, 48), cy, 0, 0.2, 0).rotation.x = Math.PI / 2;
    put(podGlass, new THREE.CylinderGeometry(0.66, 0.66, 2.3, 40, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#bfefff', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 0, 1.35, 0).castShadow = false;
    for (const a of [-0.95, 0.95]) put(podGlass, new THREE.CylinderGeometry(0.022, 0.022, 2.3, 8), cy, Math.sin(a) * 0.66, 1.35, Math.cos(a) * 0.66);
    put(podTop, new THREE.CylinderGeometry(0.72, 0.68, 0.18, 40), white, 0, 2.56, 0); put(podTop, new THREE.TorusGeometry(0.69, 0.03, 8, 48), cy, 0, 2.47, 0).rotation.x = Math.PI / 2; }
  // floating pixel mud cubes of the game
  const pix = Array.from({ length: 14 }, (_, i) => put(neon, box(0.085, 0.085, 0.085, 0.008), std(i % 2 ? '#c8823f' : '#9a5a28', { emissive: '#7a3a10', emissiveIntensity: 0.6 })));
  const hover = group(neon); put(hover, new THREE.CylinderGeometry(0.42, 0.3, 0.1, 36), std('#e6e2ff', { roughness: 0.3 })); put(hover, new THREE.TorusGeometry(0.36, 0.04, 8, 40), std('#ff3fa4', { emissive: '#ff3fa4', emissiveIntensity: 1 }), 0, -0.06, 0).rotation.x = Math.PI / 2;

  // ================= people
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#4a2a1a', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  const bun = (a, col, pony) => { const h = a.parts.head, m = std(col); if (pony) { for (const s of [-1, 1]) { put(h, new THREE.SphereGeometry(0.3, 16, 12), m, s * 0.85, 0.25, -0.1); put(h, new THREE.TorusGeometry(0.13, 0.05, 8, 16), std('#35e8ff'), s * 0.66, 0.34, -0.08).rotation.y = Math.PI / 2; } } else { put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; } for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; };
  bun(mom, '#4a2a1a');
  const girl = avatarKit.createAvatar({ skin: '#c98a5e', shirt: '#8a5cf0', pants: '#2f9fb0', shoe: '#f4f4f4', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#24140e', height: 0.9 }, { name: 'girl' }); scene.add(girl.root); bun(girl, '#24140e', true);
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const stool = group(); put(stool, new THREE.CylinderGeometry(0.24, 0.24, 0.09, 28), std('#3aa8ff'), 0, 0.36, 0);

  // ---------- the jar (planted) ----------
  const jar = group(), jarMud = group(jar), jarLid = group(); {
    var glass = put(jar, new THREE.CylinderGeometry(0.13, 0.13, 0.3, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.2, emissive: '#6fa8c0', emissiveIntensity: 0.25, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0);
    for (const y of [-0.15, 0.15]) put(jar, new THREE.TorusGeometry(0.13, 0.012, 8, 32), std('#dff6ff', { roughness: 0.1 }), 0, y, 0).rotation.x = Math.PI / 2;
    put(jarMud, new THREE.CylinderGeometry(0.122, 0.122, 0.24, 28), std('#7a4318', { roughness: 0.55, emissive: '#3a1c08', emissiveIntensity: 0.6 }), 0, 0.12, 0);
    const m = new THREE.MeshBasicMaterial({ map: tex(256, 110, (g, w, h) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a2a'; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#3a2010'; g.font = `900 82px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2000', w / 2, h / 2 + 5); }), toneMapped: false, color: '#dddddd' });
    put(jar, new THREE.PlaneGeometry(0.21, 0.09), m, 0, -0.02, 0.134);
    put(jarLid, new THREE.CylinderGeometry(0.142, 0.142, 0.06, 32), std('#e8352c', { roughness: 0.35 })); }
  // mud flying: splash blobs
  const blobs = Array.from({ length: 30 }, (_, i) => { const m = put(scene, new THREE.SphereGeometry(0.035 + (i % 4) * 0.018, 12, 10), i % 3 ? mud : mudD); const h = (n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return v - Math.floor(v); }; const an = h(1) * 6.283, q = 0.35 + h(2) * 0.9; m.k = [Math.cos(an) * q, h(3), Math.sin(an) * q]; m.scale.set(0.45 + h(4) * 0.8, 0.45 + h(5) * 1.1, 0.5 + h(6) * 0.5); return m; });
  const splash = (d, p, pw = 1) => blobs.forEach((b) => { b.visible = d >= 0 && d < 0.9; if (!b.visible) return; const r = (0.7 + b.k[1] * 0.9) * pw; b.position.set(p.x + b.k[0] * r * d * 1.4, p.y + (0.6 + b.k[1] * 3.6) * pw * d - 4.9 * d * d, p.z + b.k[2] * r * d * 0.5); });
  const fling = Array.from({ length: 12 }, (_, i) => put(scene, new THREE.SphereGeometry(0.075 - i * 0.004, 16, 12), mud));
  // mud marks on a face / shirt (never over the eyes or the mouth)
  const mark = std('#5e3517', { roughness: 0.6 });
  const dab = (part, x, y, z, r, sy = 0.8) => { const g0 = group(part); g0.position.set(x, y, z); for (const [a, b, k] of [[0, 0, 0.9], [0.8, 0.3, 0.45], [-0.65, -0.5, 0.45], [0.2, -0.85, 0.3], [-0.7, 0.55, 0.28], [1.15, -0.35, 0.18], [-0.2, 1.05, 0.2]]) { const m = put(g0, new THREE.SphereGeometry(r * k, 16, 10), mark, a * r, b * r * sy, 0); m.scale.set(1.15, sy, 0.12); m.castShadow = false; } return g0; };
  const faceMud = [dab(pal.parts.head, -0.43, -0.2, 0.62, 0.17), dab(pal.parts.head, 0.45, -0.3, 0.62, 0.13), dab(pal.parts.head, 0.2, 0.4, 0.64, 0.13)];
  const bodyMud = [dab(pal.parts.torso, -0.35, -0.1, 0.61, 0.4), dab(pal.parts.torso, 0.55, 0.55, 0.6, 0.25), dab(pal.parts.torso, 0.4, -0.65, 0.61, 0.3)];
  const hatMud = dab(pal.hat, 0.25, 0.45, 0.8, 0.3);
  const momMud = dab(mom.parts.head, -0.42, -0.22, 0.63, 0.19);

  // phones, bubbles, butterfly
  const phone = (col) => { const g0 = group(); put(g0, box(0.19, 0.3, 0.035, 0.015), std('#1c1d26', { roughness: 0.3 })); put(g0, box(0.165, 0.27, 0.012, 0.004), std(col, { roughness: 0.4 }), 0, 0, 0.016); put(g0, new THREE.SphereGeometry(0.022, 10, 8), std('#111'), 0.045, 0.09, 0.025); put(g0, new THREE.PlaneGeometry(0.16, 0.26), new THREE.MeshBasicMaterial({ color: '#aee4ff' }), 0, 0, -0.019).rotation.y = Math.PI; return g0; };
  const ph1 = phone('#ff8a2a'), ph2 = phone('#ff5fa8');
  const bubble = (word, col) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, map: tex(256, 150, (g) => { g.fillStyle = col; g.beginPath(); g.roundRect(6, 6, 244, 110, 50); g.fill(); g.beginPath(); g.moveTo(90, 110); g.lineTo(128, 146); g.lineTo(150, 110); g.fill(); g.fillStyle = '#fff'; g.font = `900 74px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 128, 64); }) })); scene.add(s); return s; };
  const b1 = bubble('hi', '#7a45e0'), b2 = bubble('lol', '#0f86d8');
  const fly = group(); const wings = []; { put(fly, new THREE.CapsuleGeometry(0.014, 0.07, 4, 8), std('#2a1a10')); for (const s of [-1, 1]) { const w = group(fly); const a = put(w, new THREE.SphereGeometry(0.075, 14, 10), std('#ffb21c', { emissive: '#ff7a00', emissiveIntensity: 0.4 }), s * 0.07, 0.025, 0); a.scale.set(1, 0.85, 0.12); const b = put(w, new THREE.SphereGeometry(0.05, 12, 8), std('#ff4f87'), s * 0.052, -0.045, 0); b.scale.set(1, 0.9, 0.12); wings.push([w, s]); } }
  const ht = tex(128, 128, (c) => { c.fillStyle = '#ff3b6b'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-20, 56, 22, -4, 64, 40); c.bezierCurveTo(106, -4, 148, 56, 64, 112); c.fill(); });
  const hearts = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, transparent: true, depthWrite: false })); scene.add(s); return s; });
  const tears = Array.from({ length: 6 }, () => put(mom.parts.head, new THREE.SphereGeometry(0.09, 12, 10), std('#6fd0ff', { roughness: 0.05, emissive: '#2080c0', emissiveIntensity: 0.5 })));
  const visor = group(pal.parts.head); { put(visor, box(1.34, 0.36, 0.14, 0.06), std('#22263a', { roughness: 0.2 }), 0, 0, 0.68); put(visor, box(1.18, 0.2, 0.04, 0.02), std('#35e8ff', { emissive: '#35e8ff', emissiveIntensity: 0.8 }), 0, 0, 0.76); }
  const vcam = group(); vcam.scale.setScalar(1.25); put(vcam, box(0.34, 0.2, 0.05, 0.02), std('#2a2d3e', { roughness: 0.3 })); for (const x of [-0.11, -0.05]) put(vcam, new THREE.SphereGeometry(0.024, 12, 10), std('#8fe6ff', { roughness: 0.1 }), x, 0.04, -0.03);
  put(vcam, new THREE.PlaneGeometry(0.3, 0.17), new THREE.MeshBasicMaterial({ toneMapped: false, color: '#dddddd', map: tex(300, 170, (g, w, h) => { const r = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; r(0, 0, w, h, '#7a3fb0'); r(95, 55, 110, 85, '#e3b27e'); r(95, 140, 110, 30, '#a5452a'); r(70, 45, 160, 18, '#e8c45a'); r(105, 8, 90, 40, '#e8c45a'); r(105, 36, 90, 10, '#a5332a'); g.strokeStyle = '#2a1a10'; g.lineWidth = 6; for (const x of [125, 175]) { g.beginPath(); g.arc(x, 90, 11, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(150, 108, 20, 0, Math.PI); g.stroke(); g.fillStyle = '#5e3517'; for (const [x, y, k] of [[113, 112, 13], [190, 118, 10], [172, 70, 9]]) { g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); } }) }), 0, 0, 0.027);
  const steam = H.puffs(16, '#ffffff'), shine = H.sparkles(10);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0005 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const stand = (a, x, z, ry = 0, y = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); if (a.contactShadow) a.contactShadow.visible = y < 0.05; };
  const walk = (a, t) => { const s = Math.sin(t * 13); a.joints.leftLeg.rotation.x = s * 0.55; a.joints.rightLeg.rotation.x = -s * 0.55; a.root.position.y += Math.abs(Math.cos(t * 13)) * 0.03; };
  const headAt = (a) => { a.root.updateMatrixWorld(true); return a.parts.head.getWorldPosition(V(0, 0, 0)); };
  // close-up of a head: the face sits a bit below the middle, the hat stays under the caption
  const close = (t, a, d, dy = 0.04, dx = 0, kicks) => { const h = headAt(a); cam(t, [h.x + dx, h.y + dy + 0.12, h.z + d], [h.x, h.y + dy, h.z], kicks); };
  const arm = (a, side, x, z) => a.joints[side + 'Arm'].rotation.set(x, 0, z);
  // move an arm from the pose it has now to reaching a point, without a jump
  const blendArm = (a, side, target, u) => { const q = a.joints[side + 'Arm'].quaternion, q0 = q.clone(); H.reach(a, side, target); const q1 = q.clone(); q.copy(q0).slerp(q1, u); a.root.updateMatrixWorld(true); };
  const face = new THREE.PointLight('#fff0dd', 0, 7, 1.4); scene.add(face);

  function update(t) {
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
    const full = (t >= 3.75 && t < 21.7); glass.material.opacity = full ? 0.05 : 0.22; glass.material.emissiveIntensity = full ? 0 : 0.25;
    const era = t < 9.6 ? 0 : t < 15.6 ? 1 : 2;
    Y.visible = era < 2; neon.visible = era === 2; puddle.visible = era === 0; old.visible = era === 1; bench.visible = era === 1;
    [jar, jarLid, stool, ph1, ph2, b1, b2, fly, vcam, visor, hover, ...faceMud, ...bodyMud, hatMud, momMud, ...hearts, ...tears, ...blobs, ...fling, ...pix].forEach((o) => { o.visible = false; });
    mom.root.visible = false; if (mom.contactShadow) mom.contactShadow.visible = false; girl.root.visible = false; if (girl.contactShadow) girl.contactShadow.visible = false;
    pal.hat.position.set(0, 0.5, -0.04); face.intensity = 0; steam.update(t, 0, 0, 0, 0); shine.update(t, 0, 0, 0, 0.5, 0);
    const J = pal.joints;

    if (era === 0) { // ================= 2000
      const HIT = 0.95;
      // the farmer: already sliding in the first frame, lands in the mud
      const u = seg(t, -0.85, 0.7), fall = seg(t, 0.7, HIT);
      let p = slideAt(u * u * 0.45 + u * 0.55);
      if (t >= 0.7) p = V(0, lerp(ENDY, 0.04, fall * fall) + Math.sin(Math.PI * fall) * 0.14, lerp(ENDZ, 0.72, fall));
      H.sit(pal, p.x, p.y, p.z, 0, 0.2);
      const busy0 = t >= 3.4 && t < 5.4;
      if (t < HIT) { arm(pal, 'left', -0.3, 2.45); arm(pal, 'right', -0.3, -2.45); J.torso.rotation.x = -0.16; }
      else if (busy0) { pal.root.position.x -= 0.45; arm(pal, 'left', -0.55, -0.1); arm(pal, 'right', -0.55, 0.1); }
      else if (t < 5.6) { const s = Math.abs(Math.sin((t - HIT) * 9)) * (t < 3.4 ? 1 : 0); arm(pal, 'left', -0.45, 2.0 + s * 0.5); arm(pal, 'right', -0.45, -2.0 - s * 0.5); pal.root.position.y += s * 0.035; J.head.rotation.z = Math.sin(t * 5) * 0.08; }
      else { arm(pal, 'left', -0.55, -0.1); arm(pal, 'right', -0.55, 0.1); J.head.rotation.x = -0.14 * E(t, 6.0, 6.4) + 0.3 * E(t, 8.4, 8.8); J.head.rotation.y = -0.3 * E(t, 6.0, 6.4) * (1 - E(t, 8.3, 8.6)); }
      if (t >= HIT) { faceMud.forEach((m) => { m.visible = true; }); bodyMud.forEach((m) => { m.visible = true; }); hatMud.visible = true; }
      mood(t, t < HIT ? 'joy' : t < 1.35 ? 'shock' : t < 5.9 ? 'joy' : t < 7.0 ? 'shock' : t < 8.4 ? 'worried' : 'sad');
      splash(t - HIT, V(0, 0.15, 0.95), 1.15);
      // Hussly: on his stool, then he fills the jar and keeps it
      const got = E(t, 3.4, 3.75), up = E(t, 3.95, 4.45), lid = E(t, 4.55, 4.85);
      const busy = t >= 3.4 && t < 5.4; const hx = busy ? 0.74 : 0.86, hz = busy ? 0.45 : -0.3;
      stand(hero, hx, hz, -0.28); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = t < 3.4 ? -0.3 : -0.12; hero.joints.head.rotation.x = 0.22 * got * (1 - E(t, 4.9, 5.2));
      const jp = V(hx - 0.34, 0.45, hz + 0.45).lerp(V(hx - 0.3, 1.02, hz + 0.44), up);
      const hh = H.reach(hero, 'right', !busy ? V(hx - 0.3, 0.95, hz + 0.35) : V(jp.x + 0.1, jp.y, jp.z - 0.1));
      jar.visible = true; jar.position.set(hh.x - 0.08, hh.y, hh.z + 0.14); jarMud.position.y = -0.14; jarMud.scale.y = Math.max(0.02, E(t, 3.75, 4.1)); jarMud.visible = t >= 3.75;
      if (busy) { // the lid is in his left hand, comes in from the side (under his face) and goes onto the jar
        const go = E(t, 4.15, 4.55), top = jar.position.clone().add(V(0, 0.175, 0));
        blendArm(hero, 'left', V(jar.position.x + lerp(0.42, 0.14, lid), jar.position.y + lerp(0.29, 0.19, lid), jar.position.z), go);
        const h = H.hand(hero, 'left'); jarLid.visible = true; jarLid.position.copy(h.add(V(-0.14 * go, -0.02 * (1 - go), 0.14 * (1 - go)))).lerp(top, E(t, 4.7, 4.85)); }
      else if (t >= 5.4) { jarLid.visible = true; jarLid.position.copy(jar.position).add(V(0, 0.175, 0)); }
      // Mom storms in
      if (t >= 5.45) { const w = E(t, 5.45, 6.15); stand(mom, lerp(-1.7, -0.62, w), 0.3, 0.4); if (w > 0 && w < 1) walk(mom, t); arm(mom, 'left', 0, 0.75); arm(mom, 'right', 0, -0.75); mom.joints.head.rotation.x = 0.22 * w; if (t > 7.0) { mom.joints.head.rotation.z = Math.sin(t * 16) * 0.05; } mom.setFace(t < 7.0 ? 'shock' : 'angry'); const h = headAt(mom); steam.update(t, h.x, h.y + 0.35, h.z, t > 7.2 && t < 8.35 ? 0.9 : 0, 0.3, 0.28, 0.16); }
      face.position.set(-0.3, 1.3, 2.6); face.intensity = 1.6;
      if (t < HIT) { const k = E(t, 0.2, HIT); cam(t, mix([0.02, 1.8, 4.1], [0.02, 1.75, 4.5], k), mix([0, 1.46, 0], [0, 0.95, 0.3], k)); }
      else if (t < 1.75) cam(t, [0.02, 1.6, 4.6], [0, 0.85, 0.6], [[HIT, 0.09, 0.5]]);
      else if (t < 3.4) close(t, pal, lerp(2.5, 2.25, seg(t, 1.75, 3.4)), 0.06);
      else if (t < 5.4) { const k = E(t, 4.0, 4.6); cam(t, mix([0.68, 1.35, 3.5], [0.68, 1.45, 3.2], k), mix([0.7, 0.9, 0.6], [0.7, 1.15, 0.6], k)); }
      else if (t < 7.2) cam(t, [-0.15, 1.75, 5.5], [-0.15, 1.02, 0.4]);
      else if (t < 8.3) close(t, mom, lerp(2.5, 2.2, seg(t, 7.2, 8.3)), 0.02, 0.15);
      else close(t, pal, 2.4, 0.06, -0.1);
    } else if (era === 1) { // ================= 2026
      const s = t - 9.6;
      H.sit(pal, -0.33, 0.475, 0.58, 0.06); H.sit(girl, 0.4, 0.475, 0.58, -0.06);
      const tap = Math.sin(t * 14) * 0.025;
      for (const [a, ph, x] of [[pal, ph1, -0.33], [girl, ph2, 0.4]]) { a.joints.head.rotation.x = 0.17; const h = H.reach(a, 'right', V(x - 0.04, 0.86 + tap, 1.0)); H.reach(a, 'left', V(x + 0.14, 0.82 - tap, 0.98)); ph.visible = true; ph.position.set(x + 0.03, h.y + 0.07, h.z + 0.08); ph.rotation.set(-0.35, 0, x < 0 ? 0.08 : -0.08); }
      if (s < 1.9) { J.head.rotation.x = -0.02 + 0.19 * E(t, 10.9, 11.3); }
      girl.setFace(t > 13.0 ? 'blank' : 'deadpan');
      mood(t, t < 10.95 ? 'happy' : t < 13.3 ? 'blank' : 'deadpan');
      // butterfly lands on his nose, he never notices
      fly.visible = t > 10.6; const nose = pal.parts.head.localToWorld(V(0, -0.1, 0.77)); const k = E(t, 10.6, 11.9), away = E(t, 14.6, 15.4);
      fly.position.copy(V(0.9, 1.1, 1.5).lerp(nose.clone().add(V(0, 0, 0.03)), k)).add(V(Math.sin(t * 9) * 0.06 * (1 - k), Math.sin(t * 7) * 0.08 * (1 - k), 0)).add(V(-0.5 * away, 0.6 * away, 0));
      const flap = (k < 1 || away > 0) ? Math.sin(t * 28) * 0.9 : Math.sin(t * 4) * 0.45; wings.forEach(([w, side]) => { w.rotation.y = side * flap; }); fly.scale.setScalar(0.36);
      // they "talk" only by message
      if (t > 12.0) { b1.visible = true; b1.position.set(0.4, 1.68, 0.75); b1.scale.set(0.4, 0.235, 1).multiplyScalar(ease.back(seg(t, 12.0, 12.3), 2)); }
      if (t > 12.8) { b2.visible = true; b2.position.set(-0.36, 1.82, 0.75); b2.scale.set(0.44, 0.258, 1).multiplyScalar(ease.back(seg(t, 12.8, 13.1), 2)); }
      hero.root.visible = false; if (hero.contactShadow) hero.contactShadow.visible = false;
      face.position.set(0, 1.2, 1.7); face.color.set('#cfe8ff'); face.intensity = 1.4;
      if (t < 11.2) cam(t, [0.1, 1.65, 5.2], [0.12, 1.08, 0.5]);
      else if (t < 12.0) close(t, pal, 2.1, 0.03, 0.1);
      else if (t < 13.25) cam(t, [0.02, 1.6, 4.5], [0.03, 1.28, 0.6]);
      else if (t < 14.5) close(t, pal, lerp(2.3, 2.1, seg(t, 13.25, 14.5)), 0.04, 0.05);
      else cam(t, [0.14, 1.8, 5.7], [0.14, 1.12, 0.2]);
    } else { // ================= 2050
      const open = E(t, 18.95, 19.5), HIT = 21.85;
      podGlass.position.y = -2.6 * open; podGlass.visible = open < 0.98; podTop.position.y = 1.6 * open; podTop.visible = open < 0.98;
      const floatY = lerp(0.34 + Math.sin(t * 2.4) * 0.05, 0.2, open);
      stand(pal, 0, 0, 0, floatY); if (pal.contactShadow) pal.contactShadow.visible = false;
      const vOff = E(t, 17.25, 17.55);
      visor.visible = vOff < 1; visor.position.set(0, 0.12 + vOff * 0.75, 0); visor.scale.setScalar(1 - vOff * 0.3);
      if (t < 18.95) { const s = Math.sin(t * 3); arm(pal, 'left', -1.0 + s * 0.4, 0.35); arm(pal, 'right', -1.0 - s * 0.4, -0.35); J.leftLeg.rotation.x = s * 0.18; J.rightLeg.rotation.x = -s * 0.18;
        pix.forEach((m, i) => { m.visible = true; const a = i * 2.39996 + t * 0.9; m.position.set(Math.cos(a) * (0.5 + (i % 3) * 0.05), 0.55 + ((i * 0.137 + t * 0.12) % 1) * 0.75, Math.sin(a) * 0.45 + 0.1); m.rotation.set(t + i, t * 0.7, 0); }); }
      if (t > HIT) { faceMud.forEach((m) => { m.visible = true; }); bodyMud.forEach((m) => { m.visible = true; }); hatMud.visible = true; }
      const cheer = E(t, 22.35, 22.6) * (1 - E(t, 23.3, 23.5));
      if (cheer > 0) { arm(pal, 'left', -0.2, 2.4 * cheer); arm(pal, 'right', -0.2, -2.4 * cheer); pal.root.position.y += Math.abs(Math.sin((t - 22.35) * 9)) * 0.08 * cheer; }
      if (t > 23.8 && t < 24.95) { arm(pal, 'left', -0.55, -0.15); arm(pal, 'right', -0.55, 0.15); J.head.rotation.x = 0.06; }
      if (t > 23.5) J.head.rotation.y = -0.35 * E(t, 23.5, 23.8) * (1 - E(t, 27.0, 27.4));
      mood(t, t < 17.3 ? 'happy' : t < 19.2 ? (t < 18.5 ? 'deadpan' : 'sad') : t < 20.1 ? 'sus' : t < HIT ? 'shock' : t < 22.3 ? 'blank' : t < 23.8 ? 'joy' : t < 24.95 ? 'panic' : t < 25.6 ? 'blank' : t < 26.9 ? 'shock' : 'joy');
      // Hussly walks in with the old jar, then flings the mud
      const w = E(t, 19.3, 20.2), aside = E(t, 23.3, 23.9);
      const hx = lerp(lerp(1.9, 0.72, w), 1.9, aside), hz = lerp(0.35, -0.1, aside);
      if (t > 19.3) { stand(hero, hx, hz, -0.4); if ((w > 0 && w < 1) || (aside > 0 && aside < 1)) walk(hero, t * 0.85); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = -0.35;
        const back = E(t, 21.45, 21.65), thr = E(t, 21.65, 21.8);
        const target = V(hx - 0.34, 1.02, hz + 0.45).lerp(V(hx - 0.1, 1.35, hz + 0.25), back * (1 - thr)).lerp(V(hx - 0.55, 1.25, hz + 0.35), thr * (1 - E(t, 22.1, 22.5)));
        const hh = H.reach(hero, 'right', target); jar.visible = true; jar.position.set(hh.x - 0.06, hh.y, hh.z + 0.14); jar.rotation.set(0, 0, back * 0.3 + thr * 0.9 * (1 - E(t, 22.1, 22.5)));
        jarMud.position.y = -0.14; jarMud.visible = t < 21.7; jarMud.scale.y = 1;
        if (t < 21.3) { jarLid.visible = true; jarLid.position.copy(jar.position).add(V(0, 0.175, 0)); } else if (t < 21.85) { const q = seg(t, 21.3, 21.85); jarLid.visible = true; jarLid.position.copy(jar.position).add(V(-q * 0.3, 0.175 + q * 2.6, -q * 0.3)); jarLid.rotation.set(q * 7, 0, q * 5); } else jarLid.rotation.set(0, 0, 0);
      } else hero.root.visible = false;
      if (hero.contactShadow) hero.contactShadow.visible = hero.root.visible;
      if (t > 19.3) hero.root.visible = true;
      // the flying mud
      const head = headAt(pal);
      if (t >= 21.68 && t < HIT) { const from = jar.position.clone(), to = head.clone().add(V(0, 0, 0.3)); fling.forEach((m, i) => { const q = clamp01(seg(t, 21.68, HIT) * 1.35 - i * 0.03); m.visible = q > 0; m.position.copy(from).lerp(to, q); m.position.y += Math.sin(q * Math.PI) * 0.18 + Math.sin(i * 7) * 0.05; m.position.x += Math.sin(i * 5) * 0.04; }); }
      if (t >= HIT && t < 22.3) splash(t - HIT, head.clone().add(V(0, -0.05, 0.3)), 0.5);
      // Mom floats in: angry again... then not at all
      if (t > 23.4) { const m = E(t, 23.4, 24.0); const mx = lerp(-1.9, -0.78, m), my = 0.3 + Math.sin(t * 3) * 0.025, mz = 0.4; stand(mom, mx, mz, 0.42, my); if (mom.contactShadow) mom.contactShadow.visible = false; hover.visible = true; hover.position.set(mx, my - 0.06, mz);
        const soft = t > 24.95;
        mom.setFace(!soft ? (t < 24.0 ? 'shock' : 'angry') : t < 25.6 ? 'teary' : t < 26.75 ? 'joy' : 'love');
        if (!soft) { arm(mom, 'left', 0, 0.2); arm(mom, 'right', 0, -0.75); mom.joints.head.rotation.x = 0.16; }
        else if (t < 25.7) { const k = E(t, 24.95, 25.2); arm(mom, 'left', -0.8 * k, -0.45 * k); arm(mom, 'right', -0.8 * k, 0.45 * k); }
        else { // phone up, phone down, then a hand to her own cheek
          const up = E(t, 25.7, 25.9) * (1 - E(t, 26.3, 26.5));
          arm(mom, 'left', -0.8 * (1 - E(t, 25.7, 25.9)), -0.45 * (1 - E(t, 25.7, 25.9)) + 0.12 * E(t, 25.7, 25.9)); arm(mom, 'right', -0.8 * (1 - E(t, 25.7, 25.9)), 0.45 * (1 - E(t, 25.7, 25.9)) - 0.3 * E(t, 25.7, 25.9));
          blendArm(mom, 'left', V(mx + 0.3, 1.35, mz + 0.55), up);
          if (t >= 25.7 && t < 26.5) { const h = H.hand(mom, 'left'); vcam.visible = true; vcam.position.set(h.x, h.y + 0.04, h.z + 0.1); vcam.rotation.y = -0.75; }
          const touch = E(t, 26.45, 26.7) * (1 - E(t, 26.85, 27.15));
          if (touch > 0) { mom.root.updateMatrixWorld(true); blendArm(mom, 'right', mom.parts.head.localToWorld(V(-0.3, -0.3, 0.95)), touch); }
        }
        if (t > 25.0 && t < 26.6) tears.forEach((d, i) => { d.visible = true; const s = i % 2 ? 1 : -1, q = (t * 1.6 + i * 0.33) % 1; d.position.set(s * (0.42 + q * 0.18), -0.02 - q * 0.55, 0.68); d.scale.set(0.8, 1.3, 0.6); });
        if (t > 26.7) momMud.visible = true;
        if (t > 25.7) hearts.forEach((s, i) => { const q = ((t - 25.7) * 0.6 + i / 7) % 1; s.visible = q < (t - 25.7) * 0.6 + 0.01; s.position.set(-0.3 + Math.sin(i * 2.4) * 0.6, 1.0 + q * 1.0, -0.35); s.scale.setScalar(0.17 * Math.sin(Math.PI * q)); });
      }
      if (t > HIT && t < 23.4) { const h = headAt(pal); shine.update(t, h.x, h.y, h.z + 0.1, 0.55, t > 22.3 ? 1 : 0); }
      post.flash = t > 26.0 && t < 26.25 ? 0.6 * (1 - seg(t, 26.0, 26.25)) : 0;
      face.position.set(0.3, 1.5, 2.2); face.color.set('#fff0dd'); face.intensity = 2.2;
      if (t < 17.4) cam(t, [0, 1.8, lerp(5.6, 5.3, seg(t, 15.6, 17.4))], [0, 1.28, 0]);
      else if (t < 18.95) close(t, pal, 2.6, 0.02);
      else if (t < 20.1) cam(t, [0.2, 1.8, 5.3], [0.22, 1.18, 0.1]);
      else if (t < 21.3) { if (t < 20.65) cam(t, [0.36, 1.55, 3.9], [0.3, 1.27, 0.4]); else close(t, pal, 2.3, 0.02); }
      else if (t < 22.3) cam(t, [0.25, 1.75, 4.6], [0.25, 1.25, 0.1], [[HIT, 0.08, 0.45]]);
      else if (t < 23.4) close(t, pal, lerp(2.5, 2.3, seg(t, 22.3, 23.4)), 0.04);
      else if (t < 24.3) cam(t, [-0.2, 1.8, 5.2], [-0.25, 1.3, 0]);
      else if (t < 25.7) close(t, mom, lerp(2.4, 2.15, seg(t, 24.3, 25.7)), 0.02, 0.1);
      else if (t < 26.75) cam(t, [-0.22, 1.8, 5.1], [-0.25, 1.28, 0], [[26.0, 0.02, 0.3]]);
      else cam(t, mix([-0.22, 1.8, 5.0], [-0.22, 1.75, 4.7], E(t, 26.75, 28.4)), [-0.27, 1.3, 0]);
    }
    if (era !== 1) face.color.set('#fff0dd');
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.5, 0.92], exposure: 1.06 };
}
