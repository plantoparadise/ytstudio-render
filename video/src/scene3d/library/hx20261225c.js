// "Inside the vending machine": one coin, a whole factory of tiny workers for one can. He drinks it in a second and orders again.
// The workers faint, the farmer is pulled in as the new worker, and Hussly (queuing since frame 0) tips his whole coin jar in.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

const eIn = (u) => u * u;

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const cyl = (r1, r2, h, n = 28) => new THREE.CylinderGeometry(r1, r2, h, n), ball = (r) => new THREE.SphereGeometry(r, 20, 14);
  const gold = std('#ffc62e', { metalness: 0.55, roughness: 0.3, emissive: '#7a4a00', emissiveIntensity: 0.35 }), goldD = std('#e09a10', { metalness: 0.6, roughness: 0.35 });
  const orangeM = std('#ff8c12', { roughness: 0.5, emissive: '#7a3000', emissiveIntensity: 0.22 }), steel = H.mats.steel, white = H.mats.white, leafM = std('#4ea83e', { roughness: 0.8 });
  const starT = tex(128, 128, (c) => { c.fillStyle = '#ffc62e'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#b97800'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.fillStyle = '#fff1b0'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 15 : 36; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); });
  const faceGold = std('#d8d8d8', { map: starT, metalness: 0.35, roughness: 0.45, emissive: '#ffffff', emissiveMap: starT, emissiveIntensity: 0.04 });
  const coin = (r, p = scene) => { const g = group(p); put(g, cyl(r, r, r * 0.28, 32), [goldD, faceGold, faceGold]).rotation.x = Math.PI / 2; return g; };
  const sliceT = tex(256, 256, (c) => { c.fillStyle = '#ff8c12'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#ffab2e'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 98, i * 0.785 + 0.07, (i + 1) * 0.785 - 0.07); c.fill(); } });
  const sliceM = std('#ffffff', { map: sliceT, emissive: '#ffffff', emissiveMap: sliceT, emissiveIntensity: 0.25, transparent: true, alphaTest: 0.5 });
  const slice = (p, r, x, y, z) => { const o = put(p, new THREE.CircleGeometry(r, 36), sliceM, x, y, z); o.castShadow = false; return o; };
  // one orange soda can, any size
  const canSide = tex(512, 256, (c, w, h) => { c.fillStyle = '#ff8c12'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, 24, w, 14); c.fillRect(0, h - 38, w, 14); for (const x of [0, 256, 512]) { c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(x, 128, 62, 0, 7); c.fill(); c.fillStyle = '#ffab2e'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(x, 128); c.arc(x, 128, 53, i * 0.785 + 0.09, (i + 1) * 0.785 - 0.09); c.fill(); } } });
  const canM = std('#ffffff', { map: canSide, metalness: 0.35, roughness: 0.3, emissive: '#ffffff', emissiveMap: canSide, emissiveIntensity: 0.15 });
  const can = (r, h, p = scene, open = false) => { const g = group(p); put(g, new THREE.CylinderGeometry(r, r, h, 36, 1, true), canM); put(g, cyl(r, r, h * 0.03), steel, 0, -h / 2, 0); const lid = put(g, cyl(r * 0.92, r, h * 0.07), steel, 0, h / 2 + h * 0.02, 0); put(g, cyl(r * 0.74, r * 0.74, 0.012), std(open ? '#c96a00' : '#aab3bd', { metalness: 0.5 }), 0, h / 2 + h * 0.06, 0); g.lid = lid; return g; };

  // ================= OUTSIDE: a hot sunny day =================
  const out = H.yard().group;
  const M = group(out); M.position.set(0.86, 0, -0.12); M.rotation.y = -0.28;
  const teal = std('#17a2a8', { roughness: 0.4, metalness: 0.15 }), tealD = std('#0f6f78', { roughness: 0.45 }), dark = std('#10242c', { roughness: 0.6 });
  put(M, box(1.04, 2.34, 0.6, 0.09), teal, 0, 1.19, 0);
  put(M, box(0.94, 0.34, 0.06, 0.03), std('#ff8c12', { emissive: '#ff7a00', emissiveIntensity: 0.3 }), 0, 2.12, 0.3); slice(M, 0.13, -0.28, 2.12, 0.34); slice(M, 0.13, 0.28, 2.12, 0.34);
  put(M, box(0.62, 1.04, 0.03, 0.02), std('#bfeeff', { emissive: '#8fd8ff', emissiveIntensity: 0.45 }), 0.13, 1.34, 0.3);
  for (let j = 0; j < 3; j++) { put(M, box(0.6, 0.03, 0.08, 0.01), white, 0.13, 0.94 + j * 0.33, 0.33); for (let i = 0; i < 3; i++) can(0.07, 0.19, M).position.set(-0.06 + i * 0.19, 1.06 + j * 0.33, 0.37); }
  put(M, box(0.2, 0.4, 0.06, 0.025), white, -0.34, 1.27, 0.31); put(M, box(0.035, 0.15, 0.03, 0.01), dark, -0.34, 1.33, 0.345); put(M, ball(0.035), std('#ff3b30', { emissive: '#ff3b30', emissiveIntensity: 0.6 }), -0.34, 1.15, 0.345);
  put(M, box(0.78, 0.36, 0.08, 0.04), tealD, 0, 0.45, 0.29); put(M, box(0.66, 0.25, 0.04, 0.02), dark, 0, 0.45, 0.325);
  for (const s of [-1, 1]) put(M, box(0.14, 0.08, 0.5, 0.03), dark, s * 0.38, 0.04, 0);
  // flowers, a bench and a hot sun
  for (let i = 0; i < 22; i++) { const x = -3 + i * 0.29, z = -2.6 - (i * 7 % 5) * 0.2; put(out, cyl(0.012, 0.012, 0.2, 6), leafM, x, 0.1, z); put(out, ball(0.07), std(['#ff5d8f', '#ffd83c', '#ffffff', '#ff7a2e'][i % 4]), x, 0.23, z); }
  const sun = put(out, ball(0.34), new THREE.MeshBasicMaterial({ color: '#ffd531', fog: false }), -1.55, 3.3, -5); sun.castShadow = false;
  const rays = group(out); rays.position.copy(sun.position); for (let i = 0; i < 12; i++) { const a = i * 0.524, r = put(rays, box(0.07, 0.24, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: '#ffb000', fog: false }), Math.cos(a) * 0.53, Math.sin(a) * 0.53, 0); r.rotation.z = a - Math.PI / 2; r.castShadow = false; }
  M.updateMatrixWorld(true);
  const SLOT = M.localToWorld(V(-0.34, 1.33, 0.37)), TRAY = M.localToWorld(V(0, 0.42, 0.42));

  // ================= INSIDE: the factory in the machine =================
  const inn = group(); const ilight = H.rig(inn, { k: 1.9, fill: 0.85, rim: '#9fe8ff', r: 1.6, front: 0.8, low: '#d8a878' });
  const panel = tex(256, 256, (c, w) => { c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, w, w); c.fillStyle = '#cfcfcf'; c.fillRect(0, 0, w, 8); c.fillRect(0, 0, 8, w); c.fillStyle = '#f6f6f6'; c.fillRect(8, 8, w - 8, 5); c.fillStyle = '#9a9a9a'; for (const x of [30, 226]) for (const y of [30, 226]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } }, [1, 1]);
  const wallM = std('#2a8f9a', { map: panel, roughness: 0.55, metalness: 0.15 });
  const WZ = -1.5, X0 = -0.12, X1 = 1.08, Y0 = 1.42, Y1 = 2.55;
  for (const [x0, x1, y0, y1] of [[-4, X0, 0, 5.5], [X1, 4, 0, 5.5], [X0, X1, 0, Y0], [X0, X1, Y1, 5.5]]) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.1), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + (x0 + x1) / 2) / 0.8, (p.getY(i) + (y0 + y1) / 2) / 0.8); put(inn, g, wallM, (x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.05).castShadow = false; }
  panel.wrapS = panel.wrapT = THREE.RepeatWrapping;
  const CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2;
  const brassM = std('#e8b23c', { metalness: 0.65, roughness: 0.32 }), copper = std('#d0713c', { metalness: 0.6, roughness: 0.35 });
  for (const [x, y, w, h] of [[CX, Y1, X1 - X0 + 0.14, 0.1], [CX, Y0, X1 - X0 + 0.22, 0.12], [X0, CY, 0.1, Y1 - Y0], [X1, CY, 0.1, Y1 - Y0]]) put(inn, box(w, h, 0.16), brassM, x, y, WZ);
  const skyT = tex(64, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3f97e6'); q.addColorStop(1, '#d8f0ff'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  const sky = put(inn, new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: skyT, fog: false }), CX, CY, -4.2); sky.castShadow = false;
  const floorT = tex(256, 256, (c, w) => { c.fillStyle = '#e8b766'; c.fillRect(0, 0, w, w); c.fillStyle = '#d49d4c'; c.fillRect(0, 0, w / 2, w / 2); c.fillRect(w / 2, w / 2, w / 2, w / 2); }, [8, 8]);
  put(inn, new THREE.PlaneGeometry(10, 10), std('#ffffff', { map: floorT, roughness: 0.6 }), 0, 0, 1).rotation.x = -Math.PI / 2;
  const gear = (x, y, r, m) => { const g = group(inn); g.position.set(x, y, WZ + 0.07); put(g, cyl(r, r, 0.08), m).rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i * 0.628, t = put(g, box(r * 0.3, r * 0.3, 0.08, 0.02), m, Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0); t.rotation.z = a; } put(g, cyl(r * 0.3, r * 0.3, 0.12), dark).rotation.x = Math.PI / 2; return g; };
  const gears = [gear(-0.85, 2.05, 0.3, brassM), gear(-0.42, 1.62, 0.18, copper), gear(1.25, 0.95, 0.24, brassM)];
  for (const [y, x, l] of [[2.82, 0, 5], [1.18, -1.2, 1.6]]) { put(inn, cyl(0.07, 0.07, l), copper, x, y, WZ + 0.12).rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) put(inn, cyl(0.095, 0.095, 0.08), brassM, x - l / 2 + 0.2 + i * l / 4, y, WZ + 0.12).rotation.z = Math.PI / 2; }
  put(inn, cyl(0.08, 0.08, 2.9), copper, -1.3, 1.4, WZ + 0.14);
  const lamps = [-1.0, -0.4, 0.4, 1.0].map((x, i) => put(inn, ball(0.055), std(['#ff4a3a', '#ffd83c', '#5cf07a', '#4ad2ff'][i], { emissive: ['#ff4a3a', '#ffd83c', '#5cf07a', '#4ad2ff'][i], emissiveIntensity: 0.8 }), x, 1.02, WZ + 0.06));

  // station 1: ramp and a brass bell
  const S1 = group(inn); { const r = put(S1, box(1.5, 0.09, 0.5, 0.03), std('#9a5a30', { roughness: 0.8 }), -0.55, 1.72, -0.55); r.rotation.z = -0.5; put(S1, box(0.1, 2.0, 0.1), copper, 0.62, 1.0, -0.7); put(S1, box(0.45, 0.09, 0.1), copper, 0.45, 1.98, -0.7); }
  const bell = group(S1); bell.position.set(0.32, 1.94, -0.6); put(bell, new THREE.LatheGeometry([[0.001, 0], [0.07, -0.02], [0.13, -0.1], [0.16, -0.27], [0.24, -0.35]].map(([x, y]) => new THREE.Vector2(x, y)), 32), std('#ffc62e', { metalness: 0.7, roughness: 0.28, side: THREE.DoubleSide })); put(bell, ball(0.06), goldD, 0, -0.34, 0);
  const rope = put(S1, cyl(0.014, 0.014, 1, 8), std('#c49a5a'), 0.45, 1.4, -0.4);
  const bigCoin = coin(0.34, inn);
  // station 2: orange tree
  const S2 = group(inn); put(S2, cyl(0.09, 0.14, 2.0), H.mats.darkWood, -0.66, 1.0, -0.55); { const br = put(S2, cyl(0.05, 0.07, 0.85), H.mats.darkWood, -0.28, 1.95, -0.45); br.rotation.z = -1.45; }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.08 + (i % 5) * 0.09; put(S2, ball(0.2), leafM, -0.55 + Math.cos(a) * r * 1.7, 2.14 + Math.sin(a) * r * 0.6, -0.65 + (i % 3) * 0.05); }
  for (const [x, y] of [[-0.95, 2.02], [-0.62, 2.33], [-0.3, 2.25]]) put(S2, ball(0.1), orangeM, x, y, -0.42);
  put(S2, box(0.56, 0.5, 0.46, 0.04), H.mats.wood, -0.42, 0.25, 0.02); for (const y of [0.07, 0.43]) put(S2, box(0.6, 0.07, 0.5, 0.02), H.mats.darkWood, -0.42, y, 0.02);
  const orange = group(inn); put(orange, ball(0.36), orangeM); put(orange, cyl(0.025, 0.03, 0.1, 8), H.mats.darkWood, 0, 0.38, 0); { const l = put(orange, ball(0.1), leafM, 0.1, 0.39, 0); l.scale.set(1.3, 0.25, 0.7); l.rotation.z = 0.35; }
  const saw = group(inn); put(saw, box(0.42, 0.1, 0.02, 0.008), steel, 0.2, 0, 0); for (let i = 0; i < 9; i++) put(saw, new THREE.ConeGeometry(0.022, 0.05, 4), steel, 0.03 + i * 0.043, -0.07, 0).rotation.x = Math.PI; put(saw, box(0.1, 0.15, 0.06, 0.02), std('#d9342c'), -0.05, 0, 0);
  // station 3: the press
  const S3 = group(inn); put(S3, cyl(0.55, 0.62, 0.3), std('#8a5a34'), 0, 0.15, -0.1); put(S3, new THREE.TorusGeometry(0.55, 0.045, 10, 40), steel, 0, 0.3, -0.1).rotation.x = Math.PI / 2; for (const s of [-1, 1]) put(S3, box(0.11, 2.3, 0.11), copper, s * 0.55, 1.15, -0.55); put(S3, box(1.25, 0.14, 0.14), copper, 0, 2.25, -0.55);
  const plate = group(S3); put(plate, cyl(0.46, 0.46, 0.14), steel); put(plate, cyl(0.07, 0.07, 1.4), brassM, 0, 0.75, 0); put(plate, box(0.12, 0.12, 0.5), brassM, 0, 0.2, -0.25);
  const juice = H.bits(70, '#ff9a12', 0.035); juice.list.forEach((b) => { b.material.emissive.set('#8a3a00'); b.material.roughness = 0.2; });
  // station 4: the giant can is filled, iced and closed
  const S4 = group(inn); { put(S4, cyl(0.075, 0.075, 1.0), copper, -0.5, 2.0, -0.2).rotation.z = Math.PI / 2; put(S4, cyl(0.075, 0.075, 0.25), copper, -0.02, 1.9, -0.2); put(S4, new THREE.TorusGeometry(0.14, 0.03, 10, 28), std('#d9342c'), -0.35, 2.17, -0.18); put(S4, box(1.2, 0.18, 0.7, 0.05), std('#6d452a'), 0, 0.09, -0.15); }
  const bigCan = can(0.38, 1.1, inn, true);
  const stream = put(S4, cyl(0.055, 0.07, 1), std('#ff9a12', { emissive: '#c25a00', emissiveIntensity: 0.5, roughness: 0.15 }), -0.02, 1.6, -0.18);
  const ice = put(S4, box(0.24, 0.24, 0.24, 0.05), std('#cdefff', { transparent: true, opacity: 0.85, roughness: 0.1, emissive: '#6fc4ee', emissiveIntensity: 0.35 }));
  const mallet = group(S4); put(mallet, cyl(0.03, 0.03, 0.55, 8), H.mats.wood, 0, 0.27, 0); put(mallet, cyl(0.12, 0.12, 0.3), std('#8a5a34'), 0, 0.56, 0).rotation.z = Math.PI / 2;
  // station 5: the exit chute
  const S5 = group(inn); { const r = put(S5, box(1.4, 0.09, 0.8, 0.03), steel, 0.75, 0.42, -0.1); r.rotation.z = -0.42; for (const z of [-0.5, 0.3]) { const q = put(S5, box(1.4, 0.2, 0.06, 0.02), brassM, 0.75, 0.5, z); q.rotation.z = -0.42; } put(S5, box(0.6, 0.7, 0.8, 0.04), tealD, -0.02, 0.35, -0.1); }
  // the coin mound for the end
  const mound = group(inn); mound.position.set(-0.32, 0, 0.12); put(mound, new THREE.SphereGeometry(1, 40, 20, 0, 6.283, 0, Math.PI / 2), goldD).scale.set(0.9, 1, 0.55);
  for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 260), c = coin(0.085, mound); c.position.set(Math.cos(a) * r * 0.9, Math.sqrt(Math.max(0, 1 - r * r)) + 0.015, Math.sin(a) * r * 0.55); c.rotation.set(-1.57 + Math.sin(i * 3.1) * 0.7 + r * 0.6 * Math.sin(a), 0, Math.cos(i * 1.7) * 0.6 - r * 0.6 * Math.cos(a)); c.userData.i = i; }
  const falling = Array.from({ length: 46 }, () => coin(0.095, inn));
  const chute = put(inn, box(0.5, 0.09, 0.5, 0.03), brassM, -0.42, 2.5, -1.22); chute.rotation.x = 0.45;

  // ================= cast =================
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const hatY = std('#ffd21c', { roughness: 0.3, emissive: '#7a5a00', emissiveIntensity: 0.25 });
  const helmet = (a) => { const g = group(a.parts.head); g.position.set(0, 0.47, 0); put(g, new THREE.SphereGeometry(0.83, 32, 16, 0, 6.283, 0, Math.PI / 2), hatY).scale.y = 0.85; put(g, cyl(0.96, 0.98, 0.09, 36), hatY, 0, 0.01, 0.04); put(g, box(0.16, 0.12, 1.5, 0.05), hatY, 0, 0.66, 0); return g; };
  const blobM = std('#ff8c12', { roughness: 0.2, emissive: '#8a3a00', emissiveIntensity: 0.35 });
  const W = [['#f2c29b', '#2b1a10'], ['#8d5524', '#111111'], ['#e0ac69', '#7a3a20'], ['#c68642', '#1a1008']].map(([skin, hc], i) => { const a = avatarKit.createAvatar({ skin, shirt: ['#ef5b2b', '#2f7fd0', '#d8437a', '#3f9e55'][i], pants: '#3d4f74', shoe: '#3a2618', shirtStyle: 'tee', longSleeve: false, hair: 'short', hairColor: hc, height: 0.9 }, { name: 'worker' + i }); scene.add(a.root); helmet(a);
    a.blobs = [[-0.36, -0.3, 0.14], [0.4, 0.12, 0.11], [0.22, -0.46, 0.09]].map(([x, y, r]) => { const o = put(a.parts.head, ball(r), blobM, x * (i % 2 ? -1 : 1), y, 0.64); o.scale.z = 0.4; return o; }); return a; });
  const myHelmet = helmet(pal);
  const mustache = [[-0.22, -0.3, 0.12], [-0.07, -0.27, 0.13], [0.09, -0.27, 0.13], [0.24, -0.3, 0.12]].map(([x, y, r]) => { const o = put(pal.parts.head, ball(r), std('#ffa62a', { roughness: 0.35, emissive: '#8a4400', emissiveIntensity: 0.3 }), x, y, 0.65); o.scale.set(1, 0.55, 0.45); return o; });
  const sweat = [[-0.62, 0.15], [0.6, 0.28], [-0.5, -0.25]].map(([x, y]) => { const o = put(pal.parts.head, ball(0.085), std('#8fd8ff', { roughness: 0.1, emissive: '#3f9ed0', emissiveIntensity: 0.4 }), x, y, 0.68); o.scale.set(0.75, 1.25, 0.5); o.userData.y = y; return o; });
  // coin jar in Hussly's arms
  const jar = group(); { put(jar, new THREE.CylinderGeometry(0.27, 0.25, 0.56, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.26, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); put(jar, new THREE.TorusGeometry(0.27, 0.028, 10, 36), white, 0, 0.28, 0).rotation.x = Math.PI / 2; put(jar, new THREE.TorusGeometry(0.25, 0.022, 10, 36), white, 0, -0.28, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 120; i++) { const a = i * 2.39996, r = 0.19 * Math.sqrt((i % 24 + 0.5) / 24), c = coin(0.065, jar); c.position.set(Math.cos(a) * r, -0.25 + i * 0.0046, Math.sin(a) * r); c.rotation.set(-1.2 + Math.sin(i * 2.7), i, Math.cos(i * 1.9) * 0.7); } }
  const handCoin = coin(0.17), myCan = can(0.1, 0.3), bang = H.sparkles(8), stars = H.sparkles(9), dust = H.puffs(14, '#fff4dc');
  const glove = group(); { const sk = std('#f2c29b'); put(glove, cyl(0.055, 0.055, 0.5, 14), std('#ef5b2b'), 0, -0.25, 0); put(glove, box(0.17, 0.15, 0.11, 0.05), sk, 0, 0.06, 0); for (let i = 0; i < 4; i++) put(glove, box(0.035, 0.11, 0.05, 0.017), sk, -0.063 + i * 0.042, 0.17, 0); put(glove, box(0.045, 0.1, 0.05, 0.02), sk, 0.11, 0.08, 0).rotation.z = -0.8; }
  const face = new THREE.PointLight('#ffe6c4', 0, 7, 1.4); scene.add(face);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const arc = (a, b, u, h) => a.clone().lerp(b, u).add(V(0, Math.sin(Math.PI * u) * h, 0));
  const stand = (a, x, z, ry = 0, k = 1, y = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.order = 'XYZ'; a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(k); };
  const hands = (a, l, r) => { if (r) H.reach(a, 'right', r); if (l) H.reach(a, 'left', l); };
  const up = (a, w) => { a.joints.leftArm.rotation.set(0, 0, 2.6 + w); a.joints.rightArm.rotation.set(0, 0, -2.6 + w); };
  const K = 0.72; // workers' size
  const worker = (i, t, x, z, ry = 0, y = 0) => { const a = W[i]; stand(a, x, z, ry, K, y); a.applyIdleBreathing(t, i * 1.3); return a; };

  const CUT = { in1: 3.2, in2: 5.2, in3: 7.6, in4: 10.2, in5: 12.6, drink: 14.6, again: 18.0, faint: 20.0, hello: 23.0, mine: 26.3 };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0 });
    const E = (a, b) => ease.inOut(seg(t, a, b));
    const inside = (t >= CUT.in1 && t < CUT.drink) || (t >= CUT.faint && t < CUT.hello) || t >= CUT.mine;
    out.visible = !inside; inn.visible = inside; scene.fog = null;
    pal.root.visible = hero.root.visible = false; W.forEach((a) => { a.root.visible = false; a.blobs.forEach((b) => { b.visible = false; }); });
    [S1, S2, S3, S4, S5, bigCoin, orange, saw, bigCan, mound, chute, jar, handCoin, myCan, glove].forEach((o) => { o.visible = false; }); falling.forEach((c) => { c.visible = false; });
    myHelmet.visible = false; pal.hat.visible = true; mustache.forEach((m) => { m.visible = false; }); sweat.forEach((s) => { s.visible = false; });
    [bigCan, orange, mallet].forEach((o) => o.rotation.set(0, 0, 0)); juice.burst(-1, 0, 0, 0); bang.update(t, 0, 0, 0, 0.1, 0); stars.update(t, 0, 0, 0, 0.1, 0); dust.update(t, 0, 0, 0, 0);
    gears.forEach((g, i) => { g.rotation.z = (i % 2 ? -1.6 : 1) * (t < CUT.faint ? t * 1.8 : CUT.faint * 1.8); }); lamps.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 7 + i * 1.7) > 0 ? 1.1 : 0.15; });
    rays.rotation.z = t * 0.5; wallM.color.set('#2a9aa6'); ilight.set(1);
    const J = pal.joints;

    if (t < CUT.in1) { // ---- ONE ORANGE SODA
      stand(pal, 0.14, 0.42, 0.05); pal.applyIdleBreathing(t, 1);
      const to = E(1.95, 2.55), show = V(0.6, 1.3 + Math.sin(t * 8) * 0.012, 0.86), tip = arc(show, SLOT.clone().add(V(-0.04, 0, 0.08)), to, 0.08);
      const h = H.reach(pal, 'left', tip.clone().add(V(-0.02, -0.14, -0.04))); handCoin.visible = t < 2.62; handCoin.position.copy(to > 0 ? tip : h.clone().add(V(0.02, 0.16, 0.06))); handCoin.rotation.y = Math.sin(t * 4) * 0.35 * (1 - to) - 1.3 * E(2.3, 2.55);
      H.reach(pal, 'right', V(-0.24, 0.66 + Math.sin(t * 11) * 0.02, 0.48));
      J.head.rotation.y = 0.06 + 0.45 * E(1.95, 2.25); J.head.rotation.z = -0.07 * (1 - E(1.7, 2)); J.torso.rotation.x = 0.05;
      mood(t, t < 1.7 ? 'pain' : t < 2.6 ? 'happy' : 'joy');
      sweat.forEach((s, i) => { s.visible = t < 1.95; s.position.y = s.userData.y - ((t * 0.55 + i * 0.3) % 0.35); });
      stand(hero, -0.62, -0.4, 0.2); hero.applyIdleBreathing(t, 3); const jp = V(-0.6, 0.9, 0.08); jar.visible = true; jar.position.copy(jp); jar.rotation.set(0, t * 0.15, 0); hands(hero, jp.clone().add(V(0.27, -0.14, -0.02)), jp.clone().add(V(-0.27, -0.14, -0.02))); hero.joints.head.rotation.y = 0.05;
      bang.update(t * 2, SLOT.x, SLOT.y, SLOT.z + 0.06, 0.2, t > 2.55 ? 1 : 0);
      face.position.set(-0.3, 1.8, 2.2); face.intensity = 2.6;
      cam(t, mix([0.03, 1.45, 5.35], [0.08, 1.4, 5.05], E(0, 3.2)), mix([0.0, 1.24, 0], [0.04, 1.2, 0], E(0, 3.2)), 36, [[0.02, 0.03, 0.35], [2.55, 0.035, 0.3]]);
    } else if (inside && t < CUT.drink) {
      face.position.set(-0.6, 1.9, 2.2); face.intensity = 2.4;
      if (t < CUT.in2) { // ---- catch the coin, ring the bell
        const s = t - CUT.in1; S1.visible = true; bigCoin.visible = true;
        const A = V(-1.25, 2.25, -0.5), B = V(-0.35, 1.62, -0.3), C = V(-0.42, 1.35, 0.3);
        const roll = eIn(seg(s, 0, 0.35)); const catchP = seg(s, 0.35, 0.55);
        const p = s < 0.35 ? A.clone().lerp(B, roll) : B.clone().lerp(C, catchP); const bend = Math.sin(Math.PI * clamp01((s - 0.45) / 0.7));
        p.y -= 0.22 * bend; bigCoin.position.copy(p); bigCoin.rotation.set(0, 0, -s * 7 * (1 - catchP));
        const a = worker(0, t, -0.42, 0.05, 0.1); a.root.scale.set(K * (1 + 0.1 * bend), K * (1 - 0.16 * bend), K); hands(a, p.clone().add(V(0.3, -0.06, -0.04)), p.clone().add(V(-0.3, -0.06, -0.04))); a.joints.head.rotation.x = -0.2 * (1 - catchP);
        a.setFace(s < 0.45 ? 'shock' : s < 1.15 ? 'pain' : 'joy');
        const ring = s > 1.0 ? Math.sin((s - 1.0) * 17) : 0; bell.rotation.z = ring * 0.45; const b = worker(1, t, 0.52, 0.0, -0.25, Math.abs(ring) * 0.07);
        const hand = V(0.42, 1.25 - Math.abs(ring) * 0.22, 0.05); hands(b, hand.clone().add(V(0.02, 0.1, 0)), hand); b.setFace(s < 1.0 ? 'happy' : 'joy');
        const top = V(0.34, 1.62, -0.55), d = hand.clone().sub(top); rope.position.copy(top).addScaledVector(d, 0.5); rope.scale.y = d.length(); rope.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        bang.update(t * 2, 0.32, 1.75, -0.35, 0.36, s > 1.0 ? 1 : 0);
        cam(t, mix([0.0, 1.6, 5.3], [0.0, 1.5, 4.9], seg(s, 0, 2)), [-0.03, 1.33, 0], 36, [[CUT.in1 + 0.35, 0.05, 0.35]]);
      } else if (t < CUT.in3) { // ---- pick the orange: it lands on a helmet
        const s = t - CUT.in2; S2.visible = true; orange.visible = true; saw.visible = true; wallM.color.set('#5fae6a');
        const HANG = V(0.14, 1.66, -0.2), fall = eIn(seg(s, 1.1, 1.5)), bounce = seg(s, 1.5, 1.95);
        const p = HANG.clone().lerp(V(0.16, 1.54, 0.02), fall); p.y += Math.sin(Math.PI * bounce) * 0.14; const squash = s > 1.5 ? Math.exp(-(s - 1.5) * 4) * Math.abs(Math.cos((s - 1.5) * 12)) : 0;
        orange.position.copy(p); orange.rotation.set(0, 0, s < 1.1 ? Math.sin(s * 24) * 0.07 : 0);
        const a = worker(0, t, -0.42, 0.02, 0.55, 0.5); const move = Math.sin(s * 22) * 0.13 * (s < 1.1 ? 1 : 0); const hp = V(-0.18 + move, 1.93, -0.1); hands(a, hp, null); const h = H.hand(a, 'left'); saw.position.copy(h).add(V(0.02, 0.07, 0)); saw.rotation.set(0, 0.25, 0.22); a.setFace(s < 1.15 ? 'angry' : s < 1.6 ? 'shock' : 'worried');
        const b = worker(1, t, 0.2, 0.05, -0.1); if (s < 1.5) { up(b, Math.sin(s * 9) * 0.08); b.joints.head.rotation.x = -0.18 * E(5.6 + 0.4, 6.4); } else { b.root.scale.set(K * (1 + 0.22 * squash), K * (1 - 0.3 * squash), K * (1 + 0.15 * squash)); hands(b, p.clone().add(V(0.33, -0.08, 0)), p.clone().add(V(-0.33, -0.08, 0))); orange.position.y = p.y - 0.34 * squash; }
        b.setFace(s < 1.1 ? 'joy' : s < 1.5 ? 'terror' : 'dizzy'); stars.update(t * 2, 0.2, 1.5, 0.45, 0.45, s > 1.55 ? 1 : 0);
        cam(t, mix([-0.02, 1.62, 5.4], [0.0, 1.55, 5.1], seg(s, 0, 2.4)), [-0.08, 1.36, 0], 36, [[CUT.in2 + 1.5, 0.07, 0.4]]);
      } else if (t < CUT.in4) { // ---- squash it: juice everywhere
        const s = t - CUT.in3; S3.visible = true; orange.visible = true; wallM.color.set('#e8823a');
        const p1 = ease.out(seg(s, 0.7, 0.95)), p2 = ease.out(seg(s, 1.4, 1.65)), sq = 0.3 * p1 + 0.34 * p2;
        const oy = 0.32 + 0.34 * (1 - sq); orange.position.set(0, oy, -0.1); orange.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.35);
        const plateY = s < 0.7 ? lerp(1.75, 1.14, ease.inOut(seg(s, 0, 0.7))) : oy + 0.36 * (1 - sq) + 0.05; plate.position.set(0, plateY, -0.1);
        if (s >= 0.85 && s < 1.55) juice.burst((s - 0.85) * 0.7, 0, 0.8, 0.25, 0.75, 0); else if (s >= 1.55) juice.burst((s - 1.55) * 0.7, 0, 0.62, 0.3, 1.0, 0);
        const crank = Math.sin(s * 9);
        for (const [i, x, ry] of [[2, -0.62, 0.55], [3, 0.62, -0.55]]) { const a = worker(i, t, x, 0.25, ry, Math.abs(crank) * 0.04); const q = Math.sign(x); const hit = s > (i === 2 ? 0.95 : 1.65); if (!hit) hands(a, V(x - q * 0.2 + 0.05, 0.95 + crank * 0.15, 0.2), V(x - q * 0.2 - 0.05, 0.95 - crank * 0.15, 0.2)); else { a.root.rotation.y = -q * 0.12; if (s > 1.9) a.joints[q < 0 ? 'leftArm' : 'rightArm'].rotation.set(-2.3, 0, -q * 0.5); a.blobs.forEach((b) => { b.visible = true; }); } a.setFace(!hit ? 'angry' : s < 1.95 ? 'shock' : 'joy'); }
        cam(t, mix([0.0, 1.55, 5.4], [0.0, 1.48, 5.15], seg(s, 0, 2.6)), [0, 1.18, 0], 36, [[CUT.in3 + 0.85, 0.05, 0.3], [CUT.in3 + 1.5, 0.07, 0.35]]);
      } else if (t < CUT.in5) { // ---- fill, ice, close
        const s = t - CUT.in4; S4.visible = true; bigCan.visible = true; wallM.color.set('#3f86d8');
        const hit = s > 1.25, k = hit ? Math.exp(-(s - 1.25) * 7) : 0; bigCan.position.set(0, 0.74 - 0.05 * k, -0.18); bigCan.scale.set(1 + 0.07 * k, 1 - 0.08 * k, 1 + 0.07 * k); bigCan.lid.visible = true;
        const flow = s > 0.05 && s < 0.75; stream.visible = flow; const top = 1.8, bot = 1.34; stream.position.set(-0.02, (top + bot) / 2, -0.18); stream.scale.set(1 + Math.sin(t * 40) * 0.15, top - bot, 1 + Math.cos(t * 37) * 0.15);
        const d = seg(s, 0.75, 1.0); ice.visible = s < 1.0; ice.position.copy(s < 0.75 ? V(0.45, 1.52, 0.02) : V(0.45, 1.52, 0.02).lerp(V(0.02, 1.33, -0.15), d * d)); ice.rotation.set(s * 3, s * 2, 0);
        const a = worker(0, t, -0.62, 0.15, 0.5); const turn = Math.sin(s * 14) * 0.08 * (flow ? 1 : 0); hands(a, V(-0.38 + turn, 1.45 - turn, 0.02), V(-0.62, 1.5 + turn, 0.02)); a.setFace(flow ? 'happy' : 'joy');
        const b = worker(1, t, 0.66, 0.12, -0.5); if (s < 0.95) { hands(b, ice.position.clone().add(V(0.14, -0.04, 0)), ice.position.clone().add(V(-0.14, -0.04, 0))); b.setFace('happy'); } else b.setFace('joy');
        if (s >= 0.95) { mallet.visible = true; const sw = s < 1.25 ? -0.35 * seg(s, 0.95, 1.1) + 1.55 * eIn(seg(s, 1.1, 1.25)) : 1.2 - 0.75 * E(CUT.in4 + 1.4, CUT.in4 + 1.8); const pivot = V(0.56, 1.34, 0.0); mallet.position.copy(pivot); mallet.rotation.set(0, 0, sw); hands(b, pivot.clone().add(V(0.02, 0.04, 0.04)), pivot.clone().add(V(-0.03, -0.02, 0.04))); b.setFace(s < 1.25 ? 'angry' : 'joy'); } else mallet.visible = false;
        bang.update(t * 3, 0, 1.4, 0.3, 0.45, s > 1.25 && s < 2.0 ? 1 : 0);
        cam(t, mix([0.0, 1.55, 5.3], [0.0, 1.5, 4.95], seg(s, 0, 2.4)), [0, 1.25, 0], 36, [[CUT.in4 + 1.25, 0.06, 0.3]]);
      } else { // ---- all together: heave the can out
        const s = t - CUT.in5; S5.visible = true; bigCan.visible = true; bigCan.scale.setScalar(1); wallM.color.set('#8a5fc0');
        const tip = E(CUT.in5 + 0.1, CUT.in5 + 0.55), roll = eIn(seg(s, 0.55, 1.35));
        const p = V(-0.12, 1.25, -0.1).lerp(V(0.18, 1.04, -0.1), tip).lerp(V(1.9, 0.3, -0.1), roll); bigCan.position.copy(p); bigCan.quaternion.setFromAxisAngle(V(0, 1, 0), 0.85 * tip).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), tip * 1.5708)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -roll * 9));
        const relief = s > 1.35, shove = Math.sin(Math.PI * seg(s, 0.3, 0.9));
        const a = worker(0, t, -0.56 + 0.16 * shove, 0.3, 0.6); const b = worker(2, t, -0.18 + 0.12 * shove, -0.62, 0.2, 0.55); const c = worker(3, t, -0.72, -0.3, 0.3);
        if (!relief) { hands(a, V(p.x - 0.4, p.y, 0.16), V(p.x - 0.48, p.y - 0.12, 0.16)); if (roll > 0.15) up(a, Math.sin(s * 20) * 0.15); up(c, 0); hands(b, p.clone().add(V(-0.15, 0.2, -0.35)), p.clone().add(V(-0.4, 0.2, -0.35))); }
        else { a.joints.rightArm.rotation.set(-2.4, 0, 0.45); up(c, Math.sin(s * 14) * 0.2); up(b, Math.sin(s * 14 + 1) * 0.2); }
        a.setFace(!relief ? 'pain' : 'happy'); b.setFace(!relief ? 'angry' : 'joy'); c.setFace(!relief ? 'angry' : 'joy');
        cam(t, [0.0, 1.6, 5.3], [0.0, 1.14, 0], 36, [[CUT.in5 + 0.55, 0.03, 0.8]]);
      }
    } else if (t >= CUT.drink && t < CUT.faint) { // ---- gone in one second. Again!
      stand(pal, 0.14, 0.42, 0.08); pal.applyIdleBreathing(t, 1);
      face.position.set(-0.3, 1.8, 2.2); face.intensity = 2.6;
      stand(hero, -0.62, -0.4, 0.2); hero.applyIdleBreathing(t, 3); const jp = V(-0.6, 0.9, 0.08); jar.visible = true; jar.position.copy(jp); jar.rotation.set(0, 0.4, 0); hands(hero, jp.clone().add(V(0.27, -0.14, -0.02)), jp.clone().add(V(-0.27, -0.14, -0.02)));
      if (t < CUT.again) {
        const s = t - CUT.drink, drop = ease.out(seg(s, 0, 0.2)), grab = E(CUT.drink + 0.2, CUT.drink + 0.55), gulp = E(CUT.drink + 0.6, CUT.drink + 0.8) * (1 - E(CUT.drink + 1.6, CUT.drink + 1.75)), crush = seg(s, 1.5, 1.62);
        const mo = H.mouthOf(pal), tray = TRAY.clone().add(V(-0.08, 0.06 * Math.abs(Math.sin(s * 25)) * (1 - drop), 0.06));
        const held = V(0.6, 1.18, 0.84), at = mo.clone().add(V(0.07, 0.03, 0.17));
        const p = s < 0.55 ? tray.lerp(held, grab) : held.clone().lerp(at, gulp); myCan.visible = true; myCan.position.copy(p); myCan.rotation.set(-1.25 * gulp, 0, 0.55 * gulp); myCan.scale.set(1 + 0.25 * crush, 1 - 0.5 * crush, 1 + 0.25 * crush);
        if (s > 0.15) H.reach(pal, 'left', p.clone().add(V(0.09, -0.08, 0))); else J.head.rotation.y = 0.5;
        H.reach(pal, 'right', V(-0.24, 0.66, 0.48));
        J.head.rotation.x = -0.3 * gulp; J.torso.rotation.x = -0.1 * gulp; if (s > 2.0) { J.head.rotation.z = Math.sin((s - 2) * 6) * 0.09; J.torso.rotation.z = Math.sin((s - 2) * 6 - 0.5) * 0.04; }
        mustache.forEach((m) => { m.visible = s > 1.55; });
        mood(t, s < 0.6 ? 'joy' : s < 1.65 ? 'happy' : 'love'); stars.update(t, 0.14, 1.6, 0.9, 0.45, s > 1.9 ? 1 : 0);
        const z = E(CUT.drink + 0.45, CUT.drink + 0.8); cam(t, mix([0.1, 1.3, 5.1], [0.1, 1.45, 4.25], z), mix([0.08, 1.05, 0], [0.06, 1.34, 0], z), 36, [[CUT.drink + 0.15, 0.04, 0.3], [CUT.drink + 1.55, 0.035, 0.3]]);
      } else {
        const s = t - CUT.again, to = E(CUT.again + 1.05, CUT.again + 1.45), show = V(0.6, 1.3, 0.86), tip = arc(show, SLOT.clone().add(V(-0.04, 0, 0.08)), to, 0.08);
        const h = H.reach(pal, 'left', tip.clone().add(V(-0.02, -0.14, -0.04))); handCoin.visible = s < 1.52; handCoin.position.copy(to > 0 ? tip : h.clone().add(V(0.02, 0.16, 0.06))); handCoin.rotation.y = -1.3 * E(CUT.again + 1.25, CUT.again + 1.45);
        H.reach(pal, 'right', V(-0.24, 0.66, 0.48)); J.head.rotation.y = 0.45 * E(CUT.again + 1.05, CUT.again + 1.3); J.head.rotation.z = -0.08 * (1 - to);
        mood(t, s < 1.1 ? 'smug' : 'happy'); bang.update(t * 2, SLOT.x, SLOT.y, SLOT.z + 0.06, 0.2, s > 1.45 ? 1 : 0);
        cam(t, [0.08, 1.42, 5.05], [0.05, 1.22, 0], 36, [[CUT.again + 1.45, 0.035, 0.3]]);
      }
    } else if (t < CUT.hello) { // ---- the crew sees the new coin
      const s = t - CUT.faint; S1.visible = true; bell.rotation.z = 0; rope.position.set(0.34, 1.32, -0.55); rope.quaternion.identity(); rope.scale.y = 0.6; bigCoin.visible = true; face.position.set(-0.6, 1.9, 2.2); face.intensity = 2.4;
      const fall = seg(s, 0.15, 0.55), hop = seg(s, 0.55, 1.0); bigCoin.position.set(0.46, lerp(3.2, 0.34, fall * fall) + Math.sin(Math.PI * hop) * 0.25, 0.68); bigCoin.rotation.set(-0.05, s < 1.0 ? s * 9 : 0.15, 0);
      [[0, -0.62, 0.55, 0.1, -1], [1, 0.55, -0.05, -0.25, 0], [2, -0.5, -0.55, 0.2, 0], [3, 0.1, -0.7, -0.1, 0]].forEach(([i, x, z, ry, side], k) => {
        const t0 = 1.55 + k * 0.13, fu = eIn(seg(s, t0, t0 + 0.35)); const a = worker(i, t, x, z, ry);
        a.joints.torso.rotation.x = 0.22 * (1 - fu); a.joints.head.rotation.x = 0.14 * (1 - E(CUT.faint + 0.4, CUT.faint + 0.7)); a.joints.head.rotation.y = (k % 2 ? -0.55 : 0.55) * E(CUT.faint + 1.05, CUT.faint + 1.3) * (1 - fu);
        a.setFace(s < 0.5 ? 'sleep' : s < 1.05 ? 'shock' : s < t0 ? 'teary' : 'dizzy');
        if (side) { a.root.rotation.z = side * 1.45 * fu; a.root.position.y = 0.27 * fu; a.joints.leftArm.rotation.z = 0.9 * fu; a.joints.rightArm.rotation.z = -0.9 * fu; }
        else { a.root.position.y = -0.34 * fu; a.joints.head.rotation.z = (x < 0 ? 0.45 : -0.45) * fu; a.joints.leftLeg.rotation.x = a.joints.rightLeg.rotation.x = -1.4 * fu; } });
      stars.update(t * 2, 0, 0.6, 0.7, 0.7, s > 2.3 ? 1 : 0); dust.update(t, 0, 0.05, 0.1, s > 1.9 ? 1 - seg(s, 1.9, 3) : 0, 0.3, 0.8, 0.3);
      lamps.forEach((l) => { l.material.emissiveIntensity = 0.12; });
      cam(t, mix([0.0, 1.65, 5.4], [0.0, 1.75, 5.05], seg(s, 0, 3)), [0, 0.85, 0], 36, [[CUT.faint + 0.55, 0.05, 0.35], [CUT.faint + 1.95, 0.05, 0.4]]);
    } else if (t < CUT.mine) { // ---- Hello? ... and in he goes
      const s = t - CUT.hello; face.position.set(-0.3, 1.5, 2.0); face.intensity = 2.8;
      stand(hero, -0.62, -0.4, 0.2); hero.applyIdleBreathing(t, 3); const jp = V(-0.6, 0.9, 0.08); jar.visible = true; jar.position.copy(jp); jar.rotation.set(0, 0.4, 0); hands(hero, jp.clone().add(V(0.27, -0.14, -0.02)), jp.clone().add(V(-0.27, -0.14, -0.02)));
      const bend = E(CUT.hello + 0.15, CUT.hello + 0.65), suck = eIn(seg(t, 25.15, 25.65));
      stand(pal, lerp(0.14, 0.26, bend), 0.5, 0.2 * bend); pal.applyIdleBreathing(t, 1);
      J.torso.rotation.x = 0.34 * bend; J.head.rotation.x = -0.14 * bend; J.head.rotation.y = 0.5 * bend * (1 - E(CUT.hello + 0.6, CUT.hello + 0.85) * (1 - E(24.35, 24.6)));
      pal.root.position.y = -0.2 * bend;
      H.reach(pal, 'left', V(0.66, 0.62, 0.72)); H.reach(pal, 'right', V(-0.12, 0.7, 0.8));
      const reachOut = ease.back(seg(t, 24.4, 24.85), 1.5); const mo = H.mouthOf(pal);
      const grab = TRAY.clone().lerp(V(mo.x + 0.08, mo.y - 0.42, mo.z + 0.14), reachOut);
      glove.visible = s > 1.35 && suck < 0.95; const gp = grab.lerp(TRAY, suck); glove.position.copy(gp); const d = gp.clone().sub(TRAY.clone().add(V(0.1, -0.1, -0.25))); glove.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      if (suck > 0) { const k = 1 - 0.95 * suck; pal.root.scale.set(k * (1 - 0.3 * Math.sin(Math.PI * suck)), k * (1 + 0.3 * Math.sin(Math.PI * suck)), k); const from = V(0.26, -0.2, 0.5), to = V(TRAY.x, TRAY.y - 0.05, TRAY.z - 0.05); pal.root.position.copy(from.lerp(to, suck)); pal.root.rotation.z = -1.3 * suck; up(pal, Math.sin(t * 30) * 0.4); }
      pal.root.visible = t < 25.65;
      mood(t, s < 0.3 ? 'blank' : s < 1.45 ? 'sus' : t < 24.9 ? 'shock' : 'scream');
      dust.update(t * 2, TRAY.x, TRAY.y, TRAY.z + 0.1, t > 25.55 ? 1 - seg(t, 25.55, 26.3) : 0, 0.4, 0.25, 0.3);
      const z = E(CUT.hello, CUT.hello + 0.7); cam(t, mix([0.08, 1.42, 5.05], [0.34, 1.3, 4.4], z), mix([0.05, 1.2, 0], [0.34, 0.9, 0], z), 36, [[24.85, 0.05, 0.4], [25.65, 0.06, 0.4]]);
    } else { // ---- the new worker, and the customer behind him
      const s = t - CUT.mine; mound.visible = t > 29.2; chute.visible = true; wallM.color.set('#2a9aa6');
      face.position.set(-0.8, 1.6, 2.2); face.intensity = 2.6;
      pal.hat.visible = false; myHelmet.visible = true;
      const land = eIn(seg(s, 0, 0.3)); stand(pal, -0.32, 0.05, 0.1, 0.82, lerp(1.1, 0, land)); pal.applyIdleBreathing(t, 1);
      const sq = s > 0.3 ? Math.exp(-(s - 0.3) * 7) * Math.abs(Math.cos((s - 0.3) * 13)) : 0; pal.root.scale.set(0.82 * (1 + 0.14 * sq), 0.82 * (1 - 0.2 * sq), 0.82);
      // one coin drops at his feet, then he looks up
      if (t < 29.2) { bigCoin.visible = t > 27.05; const f = seg(t, 27.05, 27.35); bigCoin.position.set(0.32, lerp(2.5, 0.3, f * f) + Math.sin(Math.PI * seg(t, 27.35, 27.7)) * 0.18, 0.35); bigCoin.scale.setScalar(0.8); bigCoin.rotation.set(0, t > 27.7 ? 0.2 : t * 9, 0); }
      const look = E(27.85, 28.15);
      J.head.rotation.y = 0.5 * E(26.75, 26.95) * (1 - E(27.15, 27.35)) + 0.3 * E(27.4, 27.6) * (1 - look); J.head.rotation.x = 0.18 * E(27.4, 27.6) * (1 - look) - 0.16 * look * (1 - E(28.9, 29.2));
      // Hussly: a giant outside the window, calmly tipping the jar
      const tipU = E(28.85, 29.35); stand(hero, 0.72, -2.45, -0.18, 1.55); hero.root.position.y = 0; hero.root.updateMatrixWorld(true); const hp = hero.joints.head.getWorldPosition(V(0, 0, 0)); hero.root.position.y = 2.12 - hp.y + (1 - ease.out(seg(t, 27.3, 27.85))) * -1.3; hero.root.visible = t > 27.3; if (hero.contactShadow) hero.contactShadow.visible = false;
      hero.joints.head.rotation.y = -0.25; hero.joints.head.rotation.z = 0.05;
      jar.visible = t > 27.3; jar.scale.setScalar(1.05); const jp = V(0.12, hero.root.position.y > 0 ? 1.8 : 1.8, -1.85); jp.y += (1 - ease.out(seg(t, 27.3, 27.85))) * -1.3; jp.lerp(V(-0.02, 2.22, -1.68), tipU); jar.position.copy(jp); jar.rotation.set(0.35 * tipU, 0, 1.95 * tipU);
      if (hero.root.visible) { hands(hero, jp.clone().add(V(0.25, -0.05, 0)), jp.clone().add(V(-0.2, -0.2, 0))); }
      // coins pour and the pile rises to his chin
      const rise = ease.out(seg(t, 29.35, 31.3)); mound.scale.set(0.5 + 0.5 * rise, 0.04 + 0.92 * rise, 0.6 + 0.4 * rise);
      falling.forEach((c, i) => { const u = (t * 1.7 + i / falling.length) % 1; const on = t > 29.2 + u * 0.5 && t < 31.45 + u * 0.5; c.visible = on; if (!on) return; const x = -0.42 + Math.sin(i * 7.3) * (0.1 + u * 0.3); c.position.set(x, lerp(2.42, 0.25 + rise * 0.6, u * u), lerp(-1.15, 0.25 + Math.cos(i * 3.1) * 0.25, u)); c.rotation.set(u * 9 + i, u * 6, i); });
      const bury = seg(t, 29.5, 30.1);
      if (t < 28.9) { H.reach(pal, 'left', V(0.12, 0.62, 0.4)); H.reach(pal, 'right', V(-0.76, 0.62, 0.4)); } else { up(pal, Math.sin(t * 22) * 0.25 * (1 - seg(t, 31.4, 31.8))); if (t > 31.6) { pal.joints.leftArm.rotation.set(0, 0, 0.3); pal.joints.rightArm.rotation.set(0, 0, -0.3); } }
      if (bury > 0) { J.head.rotation.z = Math.sin(t * 9) * 0.08 * (1 - seg(t, 31.3, 31.8)); }
      // last coin: bonk on the helmet
      if (t > 32.1) { bigCoin.visible = true; bigCoin.scale.setScalar(0.42); const f = seg(t, 32.1, 32.45), b = seg(t, 32.45, 33.1); bigCoin.position.set(-0.32 + b * 0.55, lerp(2.7, 1.8, f * f) + Math.sin(Math.PI * b) * 0.25 - b * 0.7, 0.2); bigCoin.rotation.set(t * 8, t * 5, 0); if (t > 32.45) { pal.root.position.y = -0.06 * Math.exp(-(t - 32.45) * 6); J.head.rotation.z = Math.sin((t - 32.45) * 16) * 0.07 * Math.exp(-(t - 32.45) * 3); } } else bigCoin.scale.setScalar(0.8);
      mood(t, s < 0.75 ? 'dizzy' : t < 27.35 ? 'sus' : t < 27.85 ? 'blank' : t < 29.2 ? 'shock' : t < 31.4 ? 'scream' : t < 32.45 ? 'teary' : 'dizzy');
      stars.update(t * 2, -0.32, 1.75, 0.5, 0.4, t > 32.45 ? 1 : 0); dust.update(t * 2, -0.32, 0.1 + rise * 0.3, 0.5, t > 29.5 && t < 31.4 ? 0.7 : 0, 0.5, 0.7, 0.3);
      const wide = E(27.35, 28.0), close = E(30.9, 31.7);
      cam(t, mix(mix([-0.26, 1.35, 4.2], [0.05, 1.45, 5.7], wide), [-0.02, 1.5, 5.4], close), mix(mix([-0.26, 1.05, 0], [0.0, 1.37, -0.4], wide), [-0.02, 1.34, -0.4], close), 36, [[CUT.mine + 0.3, 0.05, 0.35], [27.35, 0.04, 0.3], [29.35, 0.05, 1.8], [32.45, 0.04, 0.3]]);
    }
    if (!(t >= CUT.mine)) { jar.scale.setScalar(1); bigCoin.scale.setScalar(1); }
    if (!(t >= CUT.in3 && t < CUT.in4)) orange.scale.setScalar(1);
    pal.root.rotation.order = 'XYZ';
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.14, 0.4, 0.96], exposure: 1.0 };
}
