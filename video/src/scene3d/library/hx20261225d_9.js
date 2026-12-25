// "Which type are you on test day?": the farmer is the genius, the sleeper, the gambler and the spy (one prop each, lined up on his desk).
// Last: the strict teacher holds up Hussly's empty sheet. Hussly lifts the teacher into the student chair: now the teacher takes the test (and grabs the die).
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500); scene.add(camera);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const limb = (g, a, b, r, m) => { const d = b.clone().sub(a), o = put(g, new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 6, 14), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const FONT = 'px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif';

  // ---------- classroom ----------
  const room = group();
  const light = H.rig(room, { key: '#fff1d8', k: 2.0, rim: '#bcd4ff', r: 1.4, fill: 0.85, low: '#caa47c', at: [2.5, 4.4, 3.5], front: 0.8 });
  const floorT = tex(512, 512, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c99257' : '#bd8750'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(60,30,8,.35)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 197) % w, i * 64, 3, 64); } }, [4, 4]);
  { const f = put(room, new THREE.PlaneGeometry(14, 14), std('#fff', { map: floorT, roughness: 0.55 }), 0, 0, 1); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
  const BZ = -3.2;
  put(room, new THREE.PlaneGeometry(14, 6), std('#f7d98e', { roughness: 0.95 }), 0, 3, BZ).castShadow = false;
  put(room, new THREE.PlaneGeometry(14, 1.0), std('#5fa8a0', { roughness: 0.9 }), 0, 0.5, BZ + 0.01).castShadow = false;
  put(room, box(14, 0.08, 0.05), std('#f4f1ea'), 0, 1.02, BZ + 0.03);
  const chalk = tex(1024, 512, (g, w, h) => { g.fillStyle = '#2f6b4f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,.025)'; g.beginPath(); g.ellipse((i * 373) % w, (i * 211) % h, 60, 14, 0.2, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 150' + FONT; g.fillText('TEST', w / 2, 165); g.lineWidth = 9; g.strokeStyle = '#ffe27a'; g.beginPath(); g.moveTo(330, 200); g.quadraticCurveTo(512, 220, 700, 196); g.stroke();
    g.font = '700 76' + FONT; g.fillText('2 + 2 = ?', 210, 340); g.fillText('A  B  C', 800, 340); g.strokeStyle = '#9fe0ff'; g.beginPath(); g.moveTo(440, 440); g.lineTo(520, 290); g.lineTo(600, 440); g.closePath(); g.stroke(); g.strokeStyle = '#ff9db0'; g.beginPath(); g.arc(900, 120, 55, 0, 7); g.stroke(); g.beginPath(); g.arc(120, 120, 40, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(120 + Math.cos(a) * 52, 120 + Math.sin(a) * 52); g.lineTo(120 + Math.cos(a) * 72, 120 + Math.sin(a) * 72); g.stroke(); } });
  put(room, box(3.3, 1.72, 0.06, 0.02), H.mats.wood, 0, 2.02, BZ + 0.04); put(room, new THREE.PlaneGeometry(3.16, 1.58), std('#fff', { map: chalk, roughness: 0.9 }), 0, 2.02, BZ + 0.075).castShadow = false;
  put(room, box(3.3, 0.06, 0.14, 0.02), H.mats.wood, 0, 1.14, BZ + 0.1); for (const [x, c] of [[-0.5, '#fff'], [-0.3, '#ffe27a'], [0.45, '#ff9db0']]) limb(room, V(x, 1.19, BZ + 0.13), V(x + 0.1, 1.19, BZ + 0.13), 0.018, std(c));
  // windows with sky and trees, both sides
  const winT = tex(256, 256, (g, w) => { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#59aef2'); q.addColorStop(1, '#d9f1ff'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 60, 24], [88, 52, 32], [118, 64, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#63a84c'; for (const [x, y, r] of [[40, 230, 60], [120, 250, 70], [215, 215, 66]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  for (const s of [-1, 1]) { const x = s * 2.45; put(room, new THREE.PlaneGeometry(1.15, 1.6), new THREE.MeshBasicMaterial({ map: winT }), x, 1.95, BZ + 0.03).castShadow = false; for (const [a, b, c, d] of [[0, 0.83, 1.28, 0.09], [0, -0.84, 1.36, 0.12], [-0.6, 0, 0.09, 1.7], [0.6, 0, 0.09, 1.7], [0, 0, 0.05, 1.6], [0, 0.1, 1.15, 0.05]]) put(room, box(c, d, 0.09), H.mats.white, x + a, 1.95 + b, BZ + 0.07); }
  // wall clock, bunting, bookshelf, globe, posters
  const clock = group(room); clock.position.set(1.15, 3.1, BZ + 0.08); put(clock, new THREE.CylinderGeometry(0.27, 0.27, 0.07, 36), std('#d9473a'), 0, 0, 0).rotation.x = Math.PI / 2; put(clock, new THREE.CircleGeometry(0.22, 36), std('#fffaf0'), 0, 0, 0.042); const hands = [group(clock), group(clock)]; hands.forEach((h, i) => { h.position.z = 0.05 + i * 0.008; put(h, box(0.028, i ? 0.18 : 0.12, 0.01, 0.004), H.mats.black, 0, i ? 0.08 : 0.05, 0); });
  for (let i = 0; i < 22; i++) { const x = -3.2 + i * 0.305, y = 3.42 - 0.1 * Math.abs(Math.sin(i * 0.52)); const f = put(room, new THREE.ConeGeometry(0.11, 0.22, 3), std(['#e8503c', '#ffc93c', '#3f9ae0', '#5fbf6a'][i % 4]), x, y, BZ + 0.09); f.rotation.z = Math.PI; f.scale.z = 0.2; }
  for (const s of [-1, 1]) { const g = group(room); g.position.set(s * 2.45, 0, BZ + 0.3); put(g, box(1.25, 0.95, 0.4, 0.02), H.mats.wood, 0, 0.48, 0); for (let i = 0; i < 18; i++) { const x = -0.52 + (i % 9) * 0.125, y = i < 9 ? 0.28 : 0.71; put(g, box(0.09, 0.3 + (i % 3) * 0.03, 0.06, 0.012), std(['#e8503c', '#3f9ae0', '#ffc93c', '#5fbf6a', '#a873d6'][(i + (s > 0 ? 2 : 0)) % 5]), x, y, 0.2); } }
  { const g = group(room); g.position.set(-2.3, 0.96, BZ + 0.35); put(g, new THREE.CylinderGeometry(0.1, 0.13, 0.05, 24), H.mats.darkWood, 0, 0.02, 0); put(g, new THREE.SphereGeometry(0.19, 32, 20), std('#3f8fd8', { roughness: 0.35 }), 0, 0.27, 0); for (let i = 0; i < 6; i++) { const a = i * 1.7, b = (i % 3 - 1) * 0.6; put(g, new THREE.SphereGeometry(0.07, 14, 10), std('#6fbf55'), Math.cos(a) * Math.cos(b) * 0.145, 0.27 + Math.sin(b) * 0.145, Math.sin(a) * Math.cos(b) * 0.145); } }

  // ---------- desks and chairs ----------
  const DH = 0.82;
  const chairM = std('#e8704a', { roughness: 0.6 }), legM = std('#8b93a3', { metalness: 0.6, roughness: 0.35 });
  const chair = (x, z, p = room) => { const g = group(p); g.position.set(x, 0, z); put(g, box(0.52, 0.06, 0.44, 0.02), chairM, 0, 0.43, -0.02); put(g, box(0.52, 0.4, 0.06, 0.025), chairM, 0, 0.82, -0.28); for (const s of [-1, 1]) { limb(g, V(s * 0.22, 0.02, 0.15), V(s * 0.22, 0.42, 0.15), 0.022, legM); limb(g, V(s * 0.22, 0.02, -0.26), V(s * 0.22, 0.78, -0.27), 0.022, legM); } return g; };
  const desk = (x, z, w, p = room) => { const g = group(p); g.position.set(x, 0, z); put(g, box(w, 0.07, 0.6, 0.02), H.mats.wood, 0, DH - 0.035, 0); put(g, box(w - 0.1, 0.28, 0.04, 0.012), std('#4f9fd0', { roughness: 0.6 }), 0, DH - 0.22, 0.24); for (const a of [-1, 1]) for (const b of [-1, 1]) limb(g, V(a * (w / 2 - 0.06), 0.02, b * 0.24), V(a * (w / 2 - 0.06), DH - 0.07, b * 0.24), 0.028, legM); return g; };
  const FD = group(); desk(0, 0.52, 1.5, FD); chair(0, 0, FD);
  const HX = 0.76, HZ = -1.15; desk(HX, HZ + 0.5, 0.86); chair(HX, HZ);
  desk(-1.2, -1.25, 0.8); chair(-1.2, -1.75);

  // ---------- test sheets ----------
  const sheetCache = {};
  const sheetT = (k) => sheetCache[k] || (sheetCache[k] = tex(384, 512, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c2ae'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#d9372c'; g.fillRect(24, 22, w - 48, 78); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62' + FONT; g.fillText('TEST', w / 2, 64);
    const n = k === 'full' ? 6 : k === 'empty' || k === 'six' ? 0 : +k;
    for (let i = 0; i < 6; i++) { const y = 148 + i * 62; g.fillStyle = '#39405a'; g.font = '700 34' + FONT; g.fillText(String(i + 1), 44, y); g.fillStyle = '#c3c8d6'; g.fillRect(74, y + 6, 180, 8); g.strokeStyle = '#39405a'; g.lineWidth = 5; g.strokeRect(290, y - 24, 48, 48); if (i < n) { g.strokeStyle = '#1f5fd0'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(296, y); g.lineTo(312, y + 16); g.lineTo(346, y - 28); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(80, y - 8); for (let q = 1; q <= 8; q++) g.lineTo(80 + q * 20, y - 8 - (q % 2) * 12); g.stroke(); } }
    if (k === 'full') { g.strokeStyle = '#e0262a'; g.lineWidth = 12; g.beginPath(); g.ellipse(200, 300, 130, 105, -0.15, 0, 7); g.stroke(); g.fillStyle = '#e0262a'; g.font = '900 150' + FONT; g.fillText('A+', 200, 305); }
    if (k === 'six') { g.fillStyle = '#1f5fd0'; g.font = '900 330' + FONT; g.fillText('6', 190, 320); } }));
  const sheet = (k, p = scene, s = 1) => { const g = group(p), m = new THREE.MeshStandardMaterial({ map: sheetT(k), roughness: 0.85, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: sheetT(k), emissiveIntensity: 0.02, color: '#e4e1da' }); const o = put(g, new THREE.PlaneGeometry(0.34 * s, 0.45 * s), m); o.castShadow = false; g.set = (q) => { m.map = m.emissiveMap = sheetT(q); }; return g; };
  const flat = (g, x, y, z, rz = 0, tilt = -1.32) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(tilt, 0, rz); };
  const mySheet = sheet('0'), hSheet = sheet('empty', scene, 1.15), tSheet = sheet('empty');
  sheet('2', room, 0.8).position.set(-1.2, DH + 0.02, -1.2); room.children[room.children.length - 1].rotation.x = -1.45;

  // ---------- props, lined up on the desk ----------
  const pencil = group(); put(pencil, new THREE.CylinderGeometry(0.032, 0.032, 0.3, 6), std('#ffc51f', { roughness: 0.4 }), 0, 0.02, 0); put(pencil, new THREE.ConeGeometry(0.032, 0.08, 6), std('#e8b98a'), 0, -0.17, 0).rotation.x = Math.PI; put(pencil, new THREE.ConeGeometry(0.012, 0.03, 6), H.mats.black, 0, -0.2, 0).rotation.x = Math.PI; put(pencil, new THREE.CylinderGeometry(0.035, 0.035, 0.035, 12), H.mats.steel, 0, 0.185, 0); put(pencil, new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12), std('#ff7a9a'), 0, 0.225, 0); pencil.scale.setScalar(1.25);
  const stripes = tex(128, 128, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#5ab4ee'; for (let x = 8; x < w; x += 32) g.fillRect(x, 0, 14, w); });
  const pillow = group(); { const p = put(pillow, new THREE.SphereGeometry(0.2, 32, 20), std('#fff', { map: stripes, roughness: 0.95 })); p.scale.set(1.15, 0.5, 0.8); for (const a of [-1, 1]) for (const b of [-1, 1]) put(pillow, new THREE.SphereGeometry(0.035, 12, 8), std('#5ab4ee'), a * 0.2, 0, b * 0.12); }
  const die = group(); { const S = 0.2; put(die, box(S, S, S, 0.045), std('#e8352c', { roughness: 0.3 })); const pip = std('#ffffff', { roughness: 0.4 });
    const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    const face = (n, o, u, v) => P[n].forEach(([a, b]) => { const d = put(die, new THREE.SphereGeometry(0.02, 12, 8), pip); d.position.copy(o.clone().multiplyScalar(S / 2 - 0.014).addScaledVector(u, a * 0.052).addScaledVector(v, b * 0.052)); });
    face(6, V(0, 1, 0), V(1, 0, 0), V(0, 0, 1)); face(1, V(0, -1, 0), V(1, 0, 0), V(0, 0, 1)); face(5, V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)); face(2, V(0, 0, -1), V(1, 0, 0), V(0, 1, 0)); face(3, V(1, 0, 0), V(0, 0, 1), V(0, 1, 0)); face(4, V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)); }
  const bino = group(); { const b = std('#26272e', { roughness: 0.35 }), r = std('#e8352c', { roughness: 0.35 }), lens = std('#7fd4ff', { roughness: 0.08, metalness: 0.4, emissive: '#2a6fa0', emissiveIntensity: 0.6 }); for (const s of [-1, 1]) { const t = group(bino); t.position.x = s * 0.09; t.rotation.x = Math.PI / 2; put(t, new THREE.CylinderGeometry(0.075, 0.058, 0.18, 28), b); put(t, new THREE.TorusGeometry(0.072, 0.016, 10, 30), r, 0, 0.09, 0).rotation.x = Math.PI / 2; put(t, new THREE.CircleGeometry(0.062, 28), lens, 0, 0.094, 0).rotation.x = -Math.PI / 2; put(t, new THREE.CylinderGeometry(0.038, 0.038, 0.06, 20), r, 0, -0.11, 0); } put(bino, box(0.08, 0.04, 0.07, 0.012), b); }
  const ITEMS = [[pencil, 'GENIUS', -0.36], [pillow, 'SLEEPY', -0.12], [die, 'LUCKY', 0.12], [bino, 'SPY', 0.36]], IZ = 0.69;
  ITEMS.forEach(([, name, x], i) => { const t = tex(256, 96, (g, w, h) => { g.fillStyle = ['#ffc51f', '#3f9ae0', '#e8352c', '#5a5f72'][i]; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 56' + FONT; g.fillText(name, w / 2, h / 2 + 3); }); const p = put(FD, new THREE.PlaneGeometry(0.225, 0.1), std('#fff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 }), x, DH - 0.075, 0.826); p.castShadow = false; });
  const rest = (i) => V(ITEMS[i][2], DH + [0.045, 0.052, 0.078, 0.06][i], IZ);
  const atRest = (i) => { const o = ITEMS[i][0]; o.visible = true; o.position.copy(rest(i)); o.rotation.set(0, [0, 0.15, 0.4, 0][i], i === 0 ? Math.PI / 2 : 0); o.scale.setScalar(i === 0 ? 0.85 : i === 1 ? 0.5 : i === 2 ? 0.78 : 0.68); };

  const mitt = group(); { const skin = std('#dba673', { roughness: 0.7 }), shirt = std('#9c5a38', { roughness: 0.9 }); put(mitt, box(0.11, 0.09, 0.11, 0.03), skin); limb(mitt, V(0.05, 0, 0.03), V(0.14, -0.01, 0.12), 0.045, skin); limb(mitt, V(0.14, -0.01, 0.12), V(0.4, -0.04, 0.36), 0.07, shirt); }

  // ---------- red alarm clock ----------
  const alarm = group(); { const r = std('#e8352c', { roughness: 0.3 }); put(alarm, new THREE.CylinderGeometry(0.14, 0.14, 0.09, 32), r).rotation.x = Math.PI / 2; put(alarm, new THREE.CircleGeometry(0.11, 32), std('#fffaf0'), 0, 0, 0.047); for (const s of [-1, 1]) { put(alarm, new THREE.SphereGeometry(0.06, 20, 12, 0, 6.3, 0, 1.6), H.mats.steel, s * 0.09, 0.14, 0).rotation.z = -s * 0.6; limb(alarm, V(s * 0.07, -0.1, 0), V(s * 0.11, -0.16, 0), 0.016, H.mats.steel); } limb(alarm, V(0, 0, 0.055), V(0, 0.075, 0.055), 0.009, H.mats.black); limb(alarm, V(0, 0, 0.055), V(0.05, 0, 0.055), 0.011, H.mats.black); }

  // ---------- cast ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const teach = avatarKit.createAvatar({ skin: '#e8b48c', shirt: '#7a4fa3', pants: '#3b3550', shoe: '#3a2418', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#b9bcc6', height: 1.0 }, { name: 'teacher' }); scene.add(teach.root);
  { const h = teach.parts.head; put(h, new THREE.SphereGeometry(0.33, 24, 16), std('#b9bcc6', { roughness: 0.7 }), 0, 0.82, -0.25); const fr = std('#c9372c', { roughness: 0.3 }); for (const s of [-1, 1]) put(h, new THREE.TorusGeometry(0.19, 0.028, 10, 32), fr, s * 0.27, 0.06, 0.69); limb(h, V(-0.08, 0.09, 0.7), V(0.08, 0.09, 0.7), 0.022, fr); put(teach.parts.torso, box(0.7, 0.14, 0.06, 0.03), std('#fff6e8'), 0, 0.88, 0.52); }
  const kids = [['#f1c7a0', '#3fae6a', '#6b3f1f', -1.2, -1.75]].map(([skin, shirt, hc, x, z]) => { const a = avatarKit.createAvatar({ skin, shirt, pants: '#3b4a66', shoe: '#eeeeee', shirtStyle: 'tee', hair: 'short', hairColor: hc, height: 0.8 }, { name: 'mate' }); scene.add(a.root); a.pos = [x, z]; return a; });

  // ---------- marks on the farmer's face ----------
  const softT = tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 8, 64, 64, 62); q.addColorStop(0, 'rgba(45,48,62,.9)'); q.addColorStop(1, 'rgba(45,48,62,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const decal = (t, x, y, w, h, op = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8 })); m.position.set(x, y, 0.652); pal.parts.head.add(m); return m; };
  const smudge = [decal(softT, 0.04, -0.1, 0.24, 0.17), decal(softT, 0.42, -0.24, 0.3, 0.18, 0.8)];
  const ringT = tex(128, 128, (g) => { g.strokeStyle = 'rgba(40,35,55,.85)'; g.lineWidth = 13; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke(); });
  const rings = [decal(ringT, -0.26, 0.07, 0.48, 0.48), decal(ringT, 0.26, 0.07, 0.48, 0.48)];
  const bump = group(pal.parts.head); bump.position.set(-0.27, 0.35, 0.65); put(bump, new THREE.SphereGeometry(0.14, 24, 16), std('#e8453a', { roughness: 0.5 })).scale.z = 0.8;
  const stuck = sheet('3', pal.parts.head, 2.0); stuck.position.set(0.68, -0.3, 0.7); stuck.rotation.set(0, 0.12, -0.28);
  const looseHat = pal.makeHat(); scene.add(looseHat); looseHat.scale.setScalar(0.24);

  // ---------- effects ----------
  const tipFire = H.fire(0.2, { logs: false }), flying = [0, 1, 2].map(() => sheet('full', scene, 0.6));
  const bubble = put(scene, new THREE.SphereGeometry(1, 32, 20), new THREE.MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#4a9fd0', emissiveIntensity: 0.3, depthWrite: false })); bubble.castShadow = false;
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); shine.position.set(-0.4, 0.45, 0.8); bubble.add(shine);
  const popBits = H.bits(16, '#d9f4ff', 0.018), smoke = H.puffs(14, '#d8dbe4'), sparks = H.bits(20, '#ffc51f', 0.014), stars = H.sparkles(9), aura = H.sparkles(14, '#ff5a68'), sweat = group();
  const drops = [[-0.82, 0.3], [0.82, 0.22], [-0.9, -0.1], [0.88, -0.2]].map(([x, y]) => { const d = put(sweat, new THREE.SphereGeometry(0.035, 16, 12), std('#7fd4ff', { roughness: 0.1, emissive: '#2a80c0', emissiveIntensity: 0.5 })); d.scale.y = 1.5; d.k = [x, y]; return d; });
  const ringA = put(scene, new THREE.TorusGeometry(0.42, 0.028, 10, 48), new THREE.MeshBasicMaterial({ color: '#ff3a4c', transparent: true, opacity: 0.85 })); ringA.rotation.x = Math.PI / 2; ringA.castShadow = false;
  // binocular view
  const maskT = tex(540, 960, (g, w, h) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (const x of [0.4, 0.6]) { g.beginPath(); g.arc(w * x, h * 0.52, w * 0.43, 0, 7); g.fill(); } });
  const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maskT, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); mask.renderOrder = 999; camera.add(mask); mask.position.z = -0.3;

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.00035 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const hand = (a, side, v) => H.reach(a, side, v);
  const headP = (x, y, z) => { pal.root.updateMatrixWorld(true); return pal.parts.head.localToWorld(V(x, y, z)); };

  const MAIN = [[0, 1.78, 3.75], [0, 1.3, 0.2]], NEAR = [[0, 1.74, 3.4], [0, 1.34, 0.2]];
  const T2 = 2.9, T3 = 6.2, T4 = 9.45, T5 = 12.2;

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.00035 });
    light.set(1); FD.visible = true; mask.visible = false; bubble.visible = false; alarm.visible = false; ringA.visible = false; sweat.visible = false; tSheet.visible = false; looseHat.visible = false; mitt.visible = false; mySheet.scale.setScalar(1);
    hands[0].rotation.z = -t * 0.5; hands[1].rotation.z = -t * 6.283 / 2;
    popBits.burst(-1, 0, 0, 0); sparks.burst(-1, 0, 0, 0); tipFire.update(t, 0); flying.forEach((f) => { f.visible = false; });
    let sp = 0, sPos = V(0, 0, 0), st = 0, stP = V(0, 0, 0), au = 0, auP = V(0, 0, 0);
    const step = t < T2 ? 0 : t < T3 ? 1 : t < T4 ? 2 : t < T5 ? 3 : 4;
    ITEMS.forEach(([o], i) => { if (i > step) atRest(i); else o.visible = false; }); if (step >= 3) { atRest(2); die.position.set(0.25, DH + 0.078, IZ - 0.06); }
    smudge.forEach((m) => { m.visible = step === 0 && t > 0.9; }); rings.forEach((m) => { m.visible = step === 3 && t > 11.2; }); bump.visible = step === 2 && t > 8.0; stuck.visible = step === 1 && t > 5.1; pal.hat.visible = true;
    pal.resetPose(); H.sit(pal, 0, 0.45, 0, 0);
    hero.resetPose(); H.sit(hero, HX, 0.45, HZ, -0.15); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = Math.sin(t * 0.9) * 0.07; hand(hero, 'left', V(HX + 0.16, DH + 0.04, HZ + 0.42)); hand(hero, 'right', V(HX - 0.2, DH + 0.04, HZ + 0.42));
    flat(hSheet, HX, DH + 0.03, HZ + 0.55, 0.04, -1.4);
    teach.resetPose(); teach.root.visible = true; teach.root.position.set(-0.98, 0, -2.45); teach.root.rotation.set(0, 0.25 + Math.sin(t * 0.8) * 0.2, 0); teach.setFace(step === 1 ? 'sus' : 'deadpan');
    kids.forEach((a, i) => { H.sit(a, a.pos[0], 0.45, a.pos[1], 0.2); a.joints.torso.rotation.x = 0.22; a.joints.head.rotation.x = 0.15 + Math.sin(t * 5 + i) * 0.05; a.setFace('worried'); hand(a, 'right', V(a.pos[0] - 0.05 + Math.sin(t * 13) * 0.03, DH + 0.05, a.pos[1] + 0.45)); });
    const J = pal.joints;

    if (step === 0) { // ---- genius
      atRest(1); atRest(2); atRest(3);
      if (t < 0.95) { // scribbles like a machine
        J.torso.rotation.x = 0.1; J.head.rotation.x = 0.08 + Math.sin(t * 22) * 0.035; J.head.rotation.z = Math.sin(t * 11) * 0.05;
        const w = V(-0.23 + Math.sin(t * 38) * 0.075, DH + 0.24 + Math.abs(Math.cos(t * 38)) * 0.02, 0.56); hand(pal, 'right', w); hand(pal, 'left', V(0.34, DH + 0.06, 0.38));
        const h = H.hand(pal, 'right'); pencil.visible = true; pencil.scale.setScalar(1.12); pencil.position.set(h.x + 0.0, h.y - 0.01, h.z + 0.08); pencil.rotation.set(0, 0, -0.62 + Math.sin(t * 38) * 0.22);
        flat(mySheet, -0.2, DH + 0.11, 0.6, 0.06, -1.0); mySheet.set(String(Math.min(6, 1 + Math.floor(t * 3))));
        sparks.burst((t * 3.3) % 0.33, -0.3, DH + 0.13, 0.75, 0.45, DH); sp = 1; sPos = V(-0.34, DH + 0.2, 0.7);
        tipFire.position.set(pencil.position.x - 0.14, pencil.position.y - 0.23, pencil.position.z + 0.05); tipFire.update(t * 1.6, 0.48);
        flying.forEach((f, i) => { const u = (t * 1.5 + 0.25 + i * 0.33) % 1; f.visible = true; f.position.set((i - 1) * 0.22 - 0.25 - u * 0.25 * (i ? 1 : -1), DH + 0.2 + u * 0.55, 0.2); f.rotation.set(-0.3 + u, u * 3 + i, u * 2.5 - 1); f.scale.setScalar(Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1))); });
        mood(t, 'grin'); cam(t, mix([0, 1.72, 3.2], [0, 1.73, 3.35], t), NEAR[1], 36);
      } else if (t < 1.85) { // the sheet fills up
        const u = seg(t, 0.95, 1.7), n = Math.min(6, 1 + Math.floor(u * 6));
        flat(mySheet, 0, DH + 0.012, 0.42, 0, -Math.PI / 2); mySheet.set(t > 1.7 ? 'full' : String(n)); mySheet.scale.setScalar(1.15);
        const row = Math.min(5, n), tip = V(0.07 + Math.sin(t * 45) * 0.05, DH + 0.02, 0.33 + row * 0.063);
        pencil.visible = t < 1.7; pencil.scale.setScalar(0.95); pencil.position.set(tip.x + 0.1, DH + 0.19, tip.z + 0.03); pencil.rotation.set(0.15, 0, -0.55);
        mitt.visible = pencil.visible; mitt.position.set(pencil.position.x + 0.05, pencil.position.y + 0.02, pencil.position.z + 0.02);
        pal.root.visible = false; ITEMS.slice(1).forEach(([o]) => { o.visible = false; }); sparks.burst((t * 4) % 0.25, tip.x, tip.y, tip.z, 0.22, DH); if (t < 1.7) { sp = 0.55; sPos = tip.clone(); }
        cam(t, [0, DH + 1.55, 0.95], [0, DH, 0.47], 30);
      } else { // done: shows it
        mySheet.scale.setScalar(1); const u = ease.back(seg(t, 1.85, 2.15), 1.5);
        hand(pal, 'right', V(-0.33, lerp(0.9, 1.14, u), 0.5)); hand(pal, 'left', V(0.4, 0.92, 0.45));
        const h = H.hand(pal, 'right'); mySheet.visible = true; mySheet.set('full'); mySheet.position.set(h.x + 0.01, h.y + 0.04, h.z + 0.09); mySheet.rotation.set(-0.08, 0.1, 0.1);
        J.head.rotation.z = -0.1 * u; J.head.rotation.x = -0.08 * u; J.torso.rotation.z = -0.04 * u;
        pencil.visible = true; const l = H.hand(pal, 'left'); pencil.scale.setScalar(1.1); pencil.position.set(l.x, l.y + 0.1, l.z + 0.06); pencil.rotation.set(0, 0, 0.3); sp = 0.5; sPos = V(l.x - 0.04, l.y - 0.13, l.z + 0.08);
        mood(t, 'smug'); if (t > 2.0) st = 1, stP = V(-0.42, 1.2, 0.65);
        cam(t, NEAR[0], NEAR[1], 36, [[1.95, 0.03, 0.3]]);
      }
    } else if (step === 1) { // ---- sleeper
      atRest(2); atRest(3); const s = t - T2;
      flat(mySheet, -0.2, DH + 0.012, 0.45, 0, -Math.PI / 2); mySheet.set('3'); mySheet.visible = t <= 5.1; // it leaves the desk stuck to his face
      const down = E(t, 3.95, 4.25) * (1 - ease.out(seg(t, 5.1, 5.28))), jolt = t > 5.1 ? spring(t, 5.1, 3.2, 5) : 0;
      if (t < 4.0) {
        const g = E(t, T2, 3.1), lift = ease.back(seg(t, 3.1, 3.4), 1.3), at = rest(1);
        const p = at.clone().lerp(V(-0.44, 1.16, 0.55), lift); hand(pal, 'right', V(lerp(-0.34, p.x - 0.05, g), lerp(0.92, p.y - 0.1, g), lerp(0.42, p.y > 0 ? p.z - 0.06 : 0.5, g))); hand(pal, 'left', V(0.34, 0.9, 0.42));
        pillow.visible = true; pillow.position.copy(p); pillow.rotation.set(1.1 * lift, 0, 0.2 * lift); pillow.scale.setScalar(0.9);
        J.head.rotation.z = 0.14 * lift + Math.sin(s * 4) * 0.02; mood(t, 'blank'); cam(t, MAIN[0], MAIN[1]);
      } else {
        J.torso.rotation.x = 0.72 * down - 0.14 * jolt; J.head.rotation.x = -0.55 * down - 0.1 * jolt + (down >= 1 ? Math.sin(t * 4) * 0.03 : 0); J.head.rotation.z = 0.8 * down;
        pillow.visible = true; pillow.position.set(-0.2, DH + 0.09, 0.47); pillow.rotation.set(0.1, 0, 0); pillow.scale.set(1.3, 1.1, 1.1);
        const wake = t > 5.1;
        if (!wake) { hand(pal, 'right', V(-0.45, DH + 0.06, 0.55)); hand(pal, 'left', V(0.4, DH + 0.06, 0.55)); }
        else { const w = E(t, 5.1, 5.35); hand(pal, 'right', V(-0.55, lerp(0.95, 1.3, w) - 0.25 * E(t, 5.8, 6.1), 0.45)); hand(pal, 'left', V(0.55, lerp(0.95, 1.3, w) - 0.25 * E(t, 5.8, 6.1), 0.45)); J.head.rotation.y = Math.sin((t - 5.3) * 8) * 0.22 * seg(t, 5.3, 5.5) * (1 - seg(t, 5.9, 6.1)); }
        mood(t, wake ? (t < 5.75 ? 'shock' : 'dizzy') : 'sleep');
        if (!wake && t > 4.3) { const g = seg(t, 4.3, 5.1), pulse = 1 + Math.sin(t * 9) * 0.07 * (1 - g); const nose = headP(0.1, -0.14, 0.68), r = (0.03 + 0.12 * ease.out(g)) * pulse; bubble.visible = true; bubble.position.set(nose.x + r * 0.7, nose.y - r * 0.1, nose.z + r * 0.75); bubble.scale.setScalar(r); }
        if (wake) { const nose = headP(0.1, -0.14, 0.68); popBits.burst(t - 5.1, nose.x + 0.1, nose.y, nose.z + 0.1, 0.35, DH); }
        cam(t, mix(mix(MAIN[0], [-0.05, 1.82, 3.15], E(t, 4.0, 4.6)), NEAR[0], E(t, 5.1, 5.35)), mix(mix(MAIN[1], [-0.05, 1.16, 0.3], E(t, 4.0, 4.6)), NEAR[1], E(t, 5.1, 5.35)), 36, [[5.1, 0.05, 0.35]]);
      }
    } else if (step === 2) { // ---- gambler
      atRest(3); const s = t - T3;
      flat(mySheet, -0.3, DH + 0.012, 0.45, 0.1, -Math.PI / 2); mySheet.set(t > 9.0 ? 'six' : '0');
      const g = E(t, T3, 6.4), lift = ease.back(seg(t, 6.4, 6.65), 1.3);
      let p = rest(2).clone().lerp(V(0.4, 1.2, 0.6), lift), mouthBlow = 0;
      if (t >= 7.0 && t < 7.65) { const b = E(t, 7.0, 7.2), m = headP(0.15, -0.34, 0.9); p = V(0.4, 1.2, 0.6).lerp(V(m.x + 0.22, m.y - 0.13, m.z + 0.08), b); p.x += Math.sin(t * 45) * 0.012 * b; mouthBlow = seg(t, 7.15, 7.25) * (1 - seg(t, 7.55, 7.65)); J.head.rotation.x = 0.14 * b; J.head.rotation.y = 0.14 * b; if (mouthBlow > 0) { st = mouthBlow; stP = V(p.x, p.y + 0.02, p.z + 0.12); } }
      const head = headP(-0.27, 0.5, 0.8);
      if (t < 7.65) { die.visible = true; die.position.copy(p); die.rotation.set(t > 7.0 ? Math.sin(t * 40) * 0.2 : 0, 0.5, t > 7.0 ? Math.cos(t * 33) * 0.2 : 0); hand(pal, 'left', V(lerp(0.34, p.x + 0.04, g), lerp(0.92, p.y - 0.11, g), lerp(0.42, p.z - 0.02, g))); hand(pal, 'right', V(-0.34, 0.9, 0.42)); }
      else {
        const up = V(0.05, 1.93, 0.5), bonk = V(head.x, head.y + 0.05, head.z + 0.12), land = V(0.22, DH + 0.078, 0.62);
        const d = die.position; die.visible = true;
        if (t < 7.82) d.copy(V(0.4, 1.3, 0.6).lerp(up, ease.out(seg(t, 7.65, 7.82))));
        else if (t < 8.0) d.copy(up.clone().lerp(bonk, ease.in(seg(t, 7.82, 8.0))));
        else { const u = seg(t, 8.0, 8.48); d.copy(bonk.clone().lerp(land, u)); d.y += Math.sin(u * Math.PI) * 0.3; if (u >= 1) d.y += Math.abs(Math.sin((t - 8.48) * 16)) * 0.07 * Math.max(0, 1 - (t - 8.48) * 3); }
        const spin = 1 - seg(t, 8.25, 8.48); die.rotation.set(spin * t * 17, 0.35, spin * t * 13);
        const toss = E(t, 7.65, 7.8), k = t > 8.0 ? spring(t, 8.0, 3, 5) : 0; J.head.rotation.x = -0.18 * toss * (1 - seg(t, 8.0, 8.1)) - 0.16 * k; J.head.rotation.z = 0.12 * k;
        hand(pal, 'left', V(0.38, lerp(1.45, 0.95, E(t, 7.9, 8.2)), 0.45)); hand(pal, 'right', t > 8.1 && t < 8.75 ? V(-0.34, 1.5, 0.4) : V(-0.34, lerp(0.92, 1.25, E(t, 9.0, 9.2)), 0.45));
        if (t > 8.0 && t < 8.6) sparks.burst((t - 8.0) * 0.6, bonk.x, bonk.y - 0.05, bonk.z, 0.45, DH);
      }
      mood(t, t < 7.0 ? 'joy' : t < 7.65 ? 'love' : t < 8.0 ? 'joy' : t < 8.75 ? 'pain' : t < 9.0 ? 'joy' : 'grin');
      const close = t > 8.6 && t < 9.0;
      if (close) { die.rotation.set(0, 0, 0); cam(t, [0.22, 2.35, 0.82], [0.22, DH + 0.12, 0.6], 26); pal.root.visible = false; bino.visible = false; }
      else cam(t, mix(MAIN[0], NEAR[0], E(t, 7.0, 7.2) - E(t, 7.6, 7.7)), mix(MAIN[1], NEAR[1], E(t, 7.0, 7.2) - E(t, 7.6, 7.7)), 36, [[8.0, 0.06, 0.35]]);
    } else if (step === 3) { // ---- spy
      const s = t - T4;
      flat(mySheet, -0.3, DH + 0.012, 0.45, 0.1, -Math.PI / 2); mySheet.set('six');
      if (t < 10.25) {
        const g = E(t, T4, 9.65), lift = ease.back(seg(t, 9.65, 9.95), 1.3); const p = rest(3).clone().lerp(V(-0.42, 1.2, 0.62), lift);
        bino.visible = true; bino.position.copy(p); bino.rotation.set(0, 0.25 * lift, 0); bino.scale.setScalar(1.1);
        hand(pal, 'right', V(lerp(-0.34, p.x - 0.1, g), lerp(0.92, p.y - 0.08, g), lerp(0.42, p.z - 0.04, g))); hand(pal, 'left', V(0.34, 0.9, 0.42));
        J.head.rotation.y = lerp(0, 0.45, E(t, 9.95, 10.2)); J.head.rotation.z = Math.sin(s * 5) * 0.02; mood(t, 'sus'); cam(t, MAIN[0], MAIN[1]);
      } else if (t < 11.2) {
        const u = E(t, 10.25, 10.5);
        if (t < 10.55) { // swings round in the chair
          H.sit(pal, 0, 0.45, 0, lerp(0, 0.85, u)); J.head.rotation.y = lerp(0.45, 0.5, u); const e = V(-0.42, 1.2, 0.62).lerp(headP(0, 0.06, 0.88), E(t, 10.25, 10.45)), yaw = lerp(0.25, 1.35, u), side = V(Math.cos(yaw) * 0.15, 0, -Math.sin(yaw) * 0.15);
            const h = hand(pal, 'left', e.clone().add(side)), l = hand(pal, 'right', e.clone().sub(side)); bino.visible = true; bino.position.copy(h).add(l).multiplyScalar(0.5).lerp(e, 0.5); bino.rotation.set(0, yaw, 0); bino.scale.setScalar(1.15);
            mood(t, 'sus'); cam(t, MAIN[0], MAIN[1]);
        } else { // through the binoculars: an empty sheet
          pal.root.visible = false; FD.visible = false; bino.visible = false; die.visible = false; mask.visible = true; post.aperture = 0;
          flat(hSheet, HX - 0.02, DH + 0.1, HZ + 0.62, 0, -0.95); hand(hero, 'left', V(HX + 0.3, DH + 0.05, HZ + 0.45)); hand(hero, 'right', V(HX - 0.32, DH + 0.05, HZ + 0.45)); hero.joints.head.rotation.y = -0.05; hero.joints.head.rotation.x = 0;
          const d = E(t, 10.55, 11.2); cam(t, mix([HX - 0.15, 1.95, 2.25], [HX - 0.05, 1.9, 1.9], d), [HX - 0.02, 1.25, HZ + 0.3], 34);
          mask.scale.set(0.6 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * 1.04, 0.6 * Math.tan(camera.fov * Math.PI / 360) * 1.04, 1);
        }
      } else {
        const k = spring(t, 11.2, 3, 5); hand(pal, 'right', V(-0.14, 0.98, 0.7)); hand(pal, 'left', V(0.14, 0.98, 0.7)); const h = H.hand(pal, 'right'), l = H.hand(pal, 'left');
        bino.visible = true; bino.position.set((h.x + l.x) / 2, h.y + 0.02, h.z + 0.08); bino.rotation.set(0.3, 0, 0); bino.scale.setScalar(1.1);
        J.head.rotation.x = -0.1 * k; J.torso.rotation.x = -0.06 * k; J.head.rotation.z = Math.sin(t * 7) * 0.05 * seg(t, 11.7, 11.9); mood(t, 'shock');
        cam(t, NEAR[0], NEAR[1], 36, [[11.2, 0.04, 0.3]]);
      }
    } else { // ---- Hussly
      const lift = E(t, 13.25, 13.5), fly = E(t, 13.5, 14.2), landed = t >= 14.2;
      pencil.visible = pillow.visible = bino.visible = false; die.position.set(0.34, DH + 0.078, 0.66); die.rotation.set(0, 0.35, 0);
      // farmer leaves the chair and stands behind, watching
      const out = E(t, 12.9, 13.3); // already aside when the wide shot opens, so he never blocks the teacher
      if (out > 0) { pal.resetPose(); pal.root.visible = true; pal.root.rotation.set(0, 0.25 * out, 0); pal.root.position.set(lerp(0, -0.64, out), Math.sin(out * Math.PI) * 0.18, lerp(0, -0.7, out)); pal.applyIdleBreathing(t, 1); }
      else { hand(pal, 'right', V(-0.3, DH + 0.06, 0.4)); hand(pal, 'left', V(0.3, DH + 0.06, 0.4)); }
      if (t < 13.3) { // the strict teacher holds up the empty sheet
        pal.root.visible = false; FD.visible = false; die.visible = false; hSheet.visible = false; mySheet.visible = false;
        const w = E(t, 12.2, 12.55); teach.root.position.set(lerp(-0.5, 0.18, w), Math.abs(Math.sin(w * 9.4)) * 0.04, -0.72); teach.root.rotation.set(0, 0.12, 0);
        const u = ease.back(seg(t, 12.45, 12.75), 1.4); hand(teach, 'right', V(lerp(0.0, -0.1, u), lerp(0.95, 1.4, u), -0.3)); hand(teach, 'left', V(0.55, 1.0, -0.55));
        const h = H.hand(teach, 'right'); tSheet.visible = true; tSheet.scale.setScalar(1.1); tSheet.position.set(h.x - 0.05, h.y + 0.07, h.z + 0.09); tSheet.rotation.set(0, 0, 0.08);
        teach.joints.head.rotation.z = Math.sin(t * 17) * 0.05 * seg(t, 12.7, 12.9); teach.joints.head.rotation.y = 0.2; teach.setFace(t < 12.6 ? 'sus' : 'angry');
        hero.joints.head.rotation.y = -0.35 * E(t, 12.7, 13.0);
        cam(t, mix([0.3, 1.95, 3.65], [0.3, 1.9, 3.35], E(t, 12.2, 13.3)), [0.3, 1.33, -0.8], 36, [[12.75, 0.03, 0.3]]);
      } else if (t < 14.55) { // up and over, into the student chair
        hero.resetPose(); hero.root.visible = true; hero.root.position.set(0.74, 0, -0.55); hero.root.rotation.set(0, -0.25, 0); hero.applyIdleBreathing(t, 3);
        const a = V(0.12, 0, -0.72), top = V(0.05, 0.62, -0.45), seat = V(0, 0, 0);
        const p = a.clone().lerp(top, lift).lerp(seat, fly);
        if (!landed) { teach.root.position.copy(p); teach.root.position.y += Math.sin(fly * Math.PI) * 0.25; teach.root.rotation.set(0, Math.sin(t * 12) * 0.3 * (1 - fly), Math.sin(t * 15) * 0.14 * lift * (1 - fly)); teach.joints.leftArm.rotation.z = 2.2 * lift + Math.sin(t * 22) * 0.3; teach.joints.rightArm.rotation.z = -2.2 * lift + Math.sin(t * 22) * 0.3; teach.joints.leftLeg.rotation.x = Math.sin(t * 18) * 0.5 * lift; teach.joints.rightLeg.rotation.x = -Math.sin(t * 18) * 0.5 * lift; teach.setFace('shock'); au = lift; auP = V(p.x, teach.root.position.y + 0.95, p.z + 0.25); ringA.visible = lift > 0.2; ringA.position.set(p.x, teach.root.position.y + 0.05, p.z); ringA.scale.setScalar(1 + Math.sin(t * 20) * 0.08); }
        else { H.sit(teach, 0, 0.45, 0, 0); const k = spring(t, 14.2, 3, 6); teach.root.position.y += Math.abs(k) * 0.06; teach.joints.head.rotation.x = 0.1 * k; teach.setFace('dizzy'); hand(teach, 'left', V(0.34, DH + 0.06, 0.4)); hand(teach, 'right', V(-0.34, DH + 0.06, 0.4)); die.position.y += Math.abs(Math.sin((t - 14.2) * 14)) * 0.16 * Math.max(0, 1 - (t - 14.2) * 3); }
        hand(hero, 'right', V(lerp(0.3, 0.2, fly), lerp(1.2, 1.75, lift) - 0.6 * E(t, 14.2, 14.5), lerp(-0.4, 0.1, fly))); hero.joints.head.rotation.y = lerp(-0.5, -0.2, fly);
        flat(hSheet, HX, DH + 0.03, HZ + 0.55, 0.04, -1.4); if (t > 13.3) hSheet.visible = false; mySheet.visible = false;
        teach.setFace(landed ? 'dizzy' : 'shock');
        cam(t, [0.0, 1.95, 4.7], [0.0, 1.38, -0.15], 38, [[14.2, 0.09, 0.45]]);
      } else { // now the teacher takes the test
        H.sit(teach, 0, 0.45, 0, 0);
        hero.resetPose(); hero.root.visible = true; hero.root.position.set(0.86, 0, -0.36); hero.root.rotation.set(0, -0.35, 0); hero.applyIdleBreathing(t, 3); hSheet.visible = false;
        pal.root.position.set(-0.64, 0, -0.7);
        // Hussly slaps the test down, then holds the ticking clock
        const slap = E(t, 14.55, 14.68), up = E(t, 14.85, 15.15);
        const sp0 = V(0.36, 1.35, 0.35).lerp(V(0.0, DH + 0.012, 0.47), slap); flat(mySheet, sp0.x, sp0.y + 0.07 * slap, sp0.z + 0.03, 0, lerp(-0.4, -1.15, slap)); mySheet.set('empty'); mySheet.scale.setScalar(1.15);
        const hh = hand(hero, 'right', t < 14.85 ? V(sp0.x + 0.17, sp0.y + 0.06, sp0.z - 0.05) : V(0.05, 2.05, 0.1)); hero.joints.head.rotation.y = -0.3; hero.joints.head.rotation.x = 0.06;
        if (t > 14.85) { alarm.visible = true; alarm.scale.setScalar(1.15); alarm.position.set(hh.x + 0.05, lerp(hh.y + 0.08, hh.y + 0.21, up), hh.z + 0.05); alarm.rotation.set(0, -0.2, Math.sin(t * 40) * 0.07 * (Math.sin(t * 6.283 * 2) > 0 ? 1 : 0.2)); }
        const grab = E(t, 15.35, 15.55), shk = seg(t, 15.55, 15.7);
        if (grab <= 0) { hand(teach, 'left', V(0.34, DH + 0.08, 0.42)); hand(teach, 'right', V(-0.34, DH + 0.08, 0.42)); teach.joints.head.rotation.x = 0.2 * E(t, 14.7, 14.9) * (1 - E(t, 15.05, 15.2)); teach.joints.head.rotation.y = 0.3 * E(t, 15.05, 15.25); }
        else {
          const hold = V(0.22, 1.14, 0.55); const p = V(0.34, DH + 0.078, 0.66).lerp(hold, grab); p.y += Math.sin(t * 30) * 0.05 * shk; p.x += Math.cos(t * 23) * 0.04 * shk;
          die.position.copy(p); die.rotation.set(Math.sin(t * 25) * 0.5 * shk, 0.35 + t * 3 * shk, Math.cos(t * 21) * 0.5 * shk);
          hand(teach, 'left', V(p.x + 0.06, p.y - 0.09, p.z - 0.07)); hand(teach, 'right', V(-0.34, DH + 0.08, 0.42));
          teach.joints.head.rotation.y = 0.2; teach.joints.head.rotation.z = -0.1 + Math.sin(t * 15) * 0.04; teach.joints.torso.rotation.z = Math.sin(t * 15) * 0.025;
        }
        teach.setFace(t < 14.85 ? 'shock' : t < 15.35 ? 'terror' : t < 16.6 ? 'cry' : 'panic');
        if (t > 14.85) { sweat.visible = true; teach.root.updateMatrixWorld(true); drops.forEach((d, i) => { const u = (t * 1.6 + i * 0.27) % 1; d.position.copy(teach.parts.head.localToWorld(V(d.k[0], d.k[1] - u * 0.45, 0.45))); d.scale.setScalar(Math.sin(Math.PI * u)); d.scale.y *= 1.5; }); }
        // the farmer laughs
        const laugh = seg(t, 15.2, 15.35); pal.root.position.y = Math.abs(Math.sin(t * 11)) * 0.05 * laugh; J.torso.rotation.z = Math.sin(t * 11) * 0.05 * laugh; J.head.rotation.x = -0.1 * laugh; J.head.rotation.z = Math.sin(t * 8) * 0.09 * laugh;
        if (laugh > 0) hand(pal, 'right', V(-0.3 + 0.02 * Math.sin(t * 11), 1.05, 0.0));
        mood(t, t < 15.2 ? 'happy' : 'joy');
        const u = E(t, 15.15, 15.6); cam(t, mix([0.1, 1.85, 4.7], [0.1, 1.9, 5.05], u), mix([0.08, 1.28, 0.1], [0.07, 1.34, 0], u), 37, [[14.66, 0.04, 0.3]]);
      }
      if (t < 13.9) mood(t, t < 13.5 ? 'worried' : 'shock'); else if (t < 14.55) mood(t, 'joy');
    }
    smoke.update(t, sPos.x, sPos.y, sPos.z, sp, 0.3, 0.03, 0.1); stars.update(t, stP.x, stP.y, stP.z, 0.22, st); aura.update(t, auP.x, auP.y, auP.z, 0.6, au);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.12, 0.4, 0.97], exposure: 0.98 };
}
