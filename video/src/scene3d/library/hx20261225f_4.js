// "What Dad sees vs What I see": a messy bedroom = his kingdom (blanket mountain, lamp sun, laundry dragon).
// Dad steps on a toy brick and sees it too. Last: back in the room, Hussly dusts the "laundry" and it sneezes real fire.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01 } from '../story/fx.js';
import { shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  let sd = 4141; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const limb = (g, a, b, r, m) => { const d = b.clone().sub(a), o = put(g, new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 6, 14), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const ball = (g, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(g, new THREE.SphereGeometry(r, 32, 22), m, x, y, z); o.scale.set(sx, sy, sz); return o; };

  // ---------- cast ----------
  const kid = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(kid.root); kid.fork.visible = false; const KS = 0.68, DS = 0.82;
  const dad = avatarKit.createAvatar({ skin: '#e0ac69', shirt: '#3f8f4a', pants: '#3b4a66', shoe: '#f4f1ea', shirtStyle: 'tee', longSleeve: true, hair: 'short', hairColor: '#33201a', mustache: '#33201a', height: 1.05 }, { name: 'dad' }); scene.add(dad.root);
  { const check = tex(256, 256, (g, w) => { g.fillStyle = '#4a9e52'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(15,55,25,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 24, w); g.fillRect(0, i * 64, w, 24); } g.fillStyle = 'rgba(235,245,180,.45)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 42, 0, 5, w); g.fillRect(0, i * 64 + 42, w, 5); } });
    const m = std('#ffffff', { map: check, roughness: 0.9 }); dad.parts.torso.material = m; dad.parts.torso.children[0].material = m;
    for (const k of ['leftArm', 'rightArm']) dad.parts[k].children.forEach((c) => { if (c.isMesh) c.material = m; }); }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // soot on Dad after the sneeze: ragged grey smudges (eyes and mouth stay clear) and frazzled hair
  const soot = group(dad.parts.head);
  { const t = tex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(45,40,42,.42)'; g.beginPath(); g.ellipse(128, 128, 122, 122, 0, 0, 7); for (const [x, y, r] of [[80, 112, 34], [176, 112, 34], [128, 198, 36]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7, true); } g.fill(); for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * w, e = Math.min(Math.hypot(x - 80, (y - 112) * 1.2), Math.hypot(x - 176, (y - 112) * 1.2)), m = Math.hypot((x - 128) * 0.8, y - 200); if (e < 40 || m < 38) continue; g.fillStyle = `rgba(30,26,28,${0.18 + rnd() * 0.36})`; g.beginPath(); g.arc(x, y, 3 + rnd() * 15, 0, 7); g.fill(); } });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.14), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); p.position.set(0, 0, 0.694); soot.add(p);
    const hm = std('#17100e', { roughness: 1 }); for (let i = 0; i < 34; i++) { const x = (rnd() - 0.5) * 1.15, z = (rnd() - 0.5) * 1.0; const a = V(x, 0.62, z), b = V(x * 1.4, 0.84 + rnd() * 0.2, z * 1.3); limb(soot, a, b, 0.04, hm); } }

  // ---------- the real bedroom ----------
  const room = H.bedroom({ wall: '#9fd0e8' }); room.blanket.visible = false; room.bed.position.z = -1.4;
  const real = group(room.group);
  const quiltTex = tex(512, 512, (g, w) => { const c = ['#e0483a', '#f06a45', '#d93a4a', '#ee8140']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = c[(x * 3 + y * 5) % 4]; g.fillRect(x * 64, y * 64, 64, 64); if ((x + y * 3) % 5 === 0) { g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 13, 0, 7); g.fill(); } } g.strokeStyle = 'rgba(255,240,210,.75)'; g.lineWidth = 3; g.setLineDash([9, 7]); for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [2, 1]);
  const quilt = std('#ffffff', { map: quiltTex, roughness: 0.95 });
  const lumpy = (R, h, folds, seed) => { const geo = new THREE.LatheGeometry([[R, 0], [R * 0.96, h * 0.12], [R * 0.8, h * 0.34], [R * 0.56, h * 0.62], [R * 0.36, h * 0.88], [R * 0.2, h], [0.001, h * 1.02]].map(([x, y]) => new THREE.Vector2(x, y)), 72), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + folds * (Math.sin(a * 7 + y * 9 + seed) * 0.6 + Math.sin(a * 13 - y * 5) * 0.4) * (1 - y / h); p.setX(i, x * k); p.setZ(i, z * k); } geo.computeVertexNormals(); return geo; };
  const HX = 0.1, HZ = -0.15;
  put(real, lumpy(0.56, 0.56, 0.14, 1), quilt, HX, 0, HZ);
  ball(real, 0.2, quilt, HX - 0.48, 0.07, HZ + 0.22, 1.5, 0.4, 0.9); ball(real, 0.18, quilt, HX + 0.3, 0.06, HZ + 0.42, 1.3, 0.35, 0.9);
  put(real, new THREE.CylinderGeometry(0.27, 0.29, 0.42, 36), std('#2f8fd8', { roughness: 0.95 }), 0.76, 0.21, -0.55); put(real, new THREE.TorusGeometry(0.25, 0.035, 10, 40), std('#ffd23c'), 0.76, 0.42, -0.55).rotation.x = Math.PI / 2;
  // floor lamp = the sun
  { const lx = 0.82, lz = -0.75; put(real, new THREE.CylinderGeometry(0.17, 0.2, 0.05, 32), H.mats.black, lx, 0.025, lz); limb(real, V(lx, 0, lz), V(lx, 1.38, lz), 0.022, std('#d9a441', { metalness: 0.7, roughness: 0.3 })); put(real, new THREE.CylinderGeometry(0.16, 0.3, 0.34, 36, 1, true), std('#ffd84a', { emissive: '#ffb21c', emissiveIntensity: 0.85, side: THREE.DoubleSide }), lx, 1.48, lz); ball(real, 0.08, new THREE.MeshBasicMaterial({ color: '#fff7c8' }), lx, 1.38, lz); }
  const lampLight = new THREE.PointLight('#ffcf6a', 1.2, 3.5, 1.5); lampLight.position.set(0.82, 1.3, -0.6); real.add(lampLight);
  // the laundry pile (= the dragon): same colours, same face if you look
  const stripes = (a, b) => std('#ffffff', { map: tex(64, 128, (g, w, h) => { for (let y = 0; y < h; y += 22) { g.fillStyle = (y / 22) % 2 ? a : b; g.fillRect(0, y, w, 22); } }), roughness: 0.95 });
  const sockR = stripes('#e0342c', '#fff4e4'), sockY = stripes('#f2b53c', '#2f8fd8'), sockRed = std('#e0342c', { roughness: 0.95 });
  const LX = 0.42, LZ = 0.6;
  const pile = group(real); pile.position.set(LX, 0, LZ);
  { const gm = std('#3f9a52', { roughness: 0.95 }), gl = std('#6cc06a', { roughness: 0.95 }), wm = std('#f6f2e8', { roughness: 0.95 });
    ball(pile, 0.27, gm, 0.08, 0.14, -0.04, 1.25, 0.72, 1); ball(pile, 0.19, gl, 0.24, 0.1, 0.14, 1.1, 0.7, 1); ball(pile, 0.2, gm, -0.14, 0.13, 0.08, 1.05, 0.72, 0.95); ball(pile, 0.14, std('#2f6fb8', { roughness: 0.95 }), 0.3, 0.09, -0.16, 1.2, 0.6, 1);
    for (const s of [-1, 1]) { ball(pile, 0.062, wm, -0.17 + s * 0.085, 0.27, 0.14); const l = put(pile, new THREE.TorusGeometry(0.035, 0.008, 6, 16, Math.PI), H.mats.black, -0.17 + s * 0.085, 0.268, 0.2); l.rotation.z = Math.PI; }
    for (let i = 0; i < 4; i++) limb(pile, V(-0.05 + i * 0.12, 0.29 - Math.abs(i - 1.5) * 0.02, -0.08), V(-0.03 + i * 0.13, 0.43 - i * 0.015, -0.12), 0.036, i % 2 ? sockY : sockR);
    limb(pile, V(-0.2, 0.1, 0.24), V(-0.3, 0.035, 0.42), 0.038, sockRed); limb(pile, V(-0.3, 0.035, 0.42), V(-0.43, 0.035, 0.42), 0.038, sockRed);
    limb(pile, V(0.3, 0.07, 0.1), V(0.42, 0.035, 0.34), 0.045, sockY); }
  // the mess
  const toyCols = ['#e0342c', '#2f8fd8', '#ffd23c', '#4fbf5a', '#b566d9', '#ff8a2a'];
  for (const [x, z, k, i] of [[-0.72, 0.3, 1, 1], [-0.62, 0.5, 0.8, 2], [0.1, 0.92, 0.7, 3], [0.62, 1.15, 0.8, 0], [-0.52, 1.35, 0.7, 4], [0.95, 0.2, 1, 5], [-0.95, -0.1, 0.9, 3], [0.36, 1.6, 0.6, 2]]) { const b = put(real, box(0.13 * k, 0.13 * k, 0.13 * k, 0.012), std(toyCols[i], { roughness: 0.4 }), x, 0.065 * k, z); b.rotation.y = i * 1.3; }
  ball(real, 0.14, std('#2f8fd8', { roughness: 0.3 }), -0.78, 0.14, 0.85); put(real, new THREE.TorusGeometry(0.14, 0.025, 8, 32), std('#ffd23c'), -0.78, 0.14, 0.85).rotation.x = 1.2;
  { const c = group(real); c.position.set(0.82, 0, 0.82); c.rotation.y = -0.7; put(c, box(0.3, 0.09, 0.15, 0.04), std('#ffd23c', { roughness: 0.3 }), 0, 0.09, 0); put(c, box(0.14, 0.08, 0.13, 0.03), std('#2f8fd8'), -0.02, 0.17, 0); for (const x of [-0.1, 0.1]) for (const z of [-0.08, 0.08]) put(c, new THREE.CylinderGeometry(0.042, 0.042, 0.03, 20), H.mats.black, x, 0.042, z).rotation.x = Math.PI / 2; }
  for (const [a, b, c, d, m] of [[0.2, 1.15, 0.34, 1.05, sockR], [-0.4, 0.9, -0.55, 1.02, sockY], [0.45, 1.35, 0.62, 1.4, sockRed]]) { limb(real, V(a, 0.03, b), V(c, 0.03, d), 0.035, m); limb(real, V(c, 0.03, d), V(c + 0.02, 0.03, d + 0.11), 0.035, m); }
  for (let i = 0; i < 7; i++) { const p = put(real, new THREE.PlaneGeometry(0.19, 0.24), std(['#fff8ea', '#cfe8ff', '#ffe0ea'][i % 3], { side: THREE.DoubleSide }), [-0.3, 0.5, -0.9, 0.2, 1.0, -0.15, -0.66][i], 0.012 + i * 0.002, [0.55, 0.8, 0.62, 1.9, 0.6, 1.95, 1.7][i]); p.rotation.set(-Math.PI / 2, 0, i * 1.9); }
  // the duster in Hussly's hand (planted from frame 0)
  const duster = group(); duster.scale.setScalar(1.22); { limb(duster, V(0, -0.1, 0), V(0, 0.42, 0), 0.016, H.mats.wood); for (let i = 0; i < 40; i++) { const a = i * 2.4, u = (i % 8) / 8; limb(duster, V(0, 0.42, 0), V(Math.cos(a) * (0.05 + u * 0.06), 0.47 + u * 0.16, Math.sin(a) * (0.05 + u * 0.06)), 0.017, std(i % 3 ? '#ff4fae' : '#ffd23c', { roughness: 1 })); } }

  // ---------- the toy brick (the same one in both worlds) ----------
  const brick = group(); const BX = -0.08, BZ = 1.16;
  { const m = std('#ff2a1c', { roughness: 0.22, emissive: '#7a0800', emissiveIntensity: 0.35 }); put(brick, box(0.26, 0.1, 0.15, 0.012), m, 0, 0.05, 0); for (const x of [-0.078, 0, 0.078]) for (const z of [-0.036, 0.036]) put(brick, new THREE.CylinderGeometry(0.026, 0.026, 0.028, 20), m, x, 0.113, z); }

  // ---------- the kingdom ----------
  const land = group();
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * 0.56); q.addColorStop(0, '#2a6fe8'); q.addColorStop(0.7, '#8fd4ff'); q.addColorStop(1, '#ffd9b0'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) })); land.add(sky); }
  const landRig = H.rig(land, { key: '#fff0d0', k: 2.5, top: '#dff1ff', low: '#7fae58', rim: '#ffd0a0' });
  { const f = put(land, new THREE.PlaneGeometry(120, 120), std('#ffffff', { roughness: 1, map: tex(512, 512, (g, w) => { g.fillStyle = '#62b846'; g.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { g.fillStyle = ['#7fcf52', '#4c9a36', '#8ed85e'][i % 3]; g.fillRect(rnd() * w, rnd() * w, 3, 8); } for (let i = 0; i < 90; i++) { g.fillStyle = ['#ffffff', '#ffd23c', '#ff7fb5'][i % 3]; g.beginPath(); g.arc(rnd() * w, rnd() * w, 3, 0, 7); g.fill(); } }, [30, 30]) })); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
  const MX = -0.22, MZ = -1.2, MH = 0.95;
  put(land, lumpy(1.15, MH, 0.1, 2), quilt, MX, 0, MZ);
  const snow = std('#ffffff', { roughness: 0.6, emissive: '#bcd4ff', emissiveIntensity: 0.03 });
  put(land, new THREE.CylinderGeometry(0.25, 0.34, 0.12, 36), snow, MX, MH - 0.05, MZ);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ball(land, 0.07, snow, MX + Math.cos(a) * 0.32, MH - 0.11 - (i % 3) * 0.035, MZ + Math.sin(a) * 0.32, 1, 1.4 + (i % 3) * 0.4, 1); }
  const tower = (x, z, h, r, y = 0) => { const g = group(land); g.position.set(x, y, z); put(g, new THREE.CylinderGeometry(r, r * 1.08, h, 24), std('#f6e3c0'), 0, h / 2, 0); put(g, new THREE.ConeGeometry(r * 1.35, r * 2.6, 24), std('#8a4fd0', { roughness: 0.4 }), 0, h + r * 1.3, 0); put(g, box(r * 0.55, r * 0.9, 0.02, 0.008), std('#4a2a18'), 0, h * 0.65, r * 1.02); limb(g, V(0, h + r * 2.5, 0), V(0, h + r * 3.6, 0), 0.008, H.mats.black); const fl = put(g, box(r * 1.3, r * 0.7, 0.012, 0.004), std('#ffd23c'), r * 0.68, h + r * 3.25, 0); g.flag = fl; return g; };
  const towers = [tower(MX - 0.78, MZ + 0.55, 0.62, 0.13), tower(MX - 0.5, MZ + 0.8, 0.36, 0.1), tower(MX + 0.72, MZ + 0.5, 0.45, 0.11), tower(-2.0, -4, 1.1, 0.24), tower(1.3, -5, 1.5, 0.28)];
  for (const [x, z, k] of [[-4.5, -9, 1.6], [-1.6, -11, 2.2], [2.4, -10, 1.8], [5, -9, 1.5]]) { ball(land, k, std('#4f9e48', { roughness: 1 }), x, -k * 0.25, z, 1.5, 0.8, 1); }
  for (const [x, z, k] of [[-1.25, -0.6, 1], [1.45, -1.9, 1.3], [-1.9, -2.6, 1.5], [1.7, -0.5, 0.8]]) { const t = group(land); t.position.set(x, 0, z); t.scale.setScalar(k); put(t, new THREE.CylinderGeometry(0.04, 0.06, 0.3, 10), H.mats.darkWood, 0, 0.15, 0); ball(t, 0.22, std('#2f8a46'), 0, 0.45, 0); ball(t, 0.16, std('#46a85a'), 0.04, 0.68, 0); }
  const clouds = Array.from({ length: 6 }, (_, i) => { const g = group(land), m = std('#ffffff', { emissive: '#c8dcff', emissiveIntensity: 0.4, roughness: 1 }); for (let k = 0; k < 4; k++) put(g, new THREE.SphereGeometry(0.42 - Math.abs(k - 1.5) * 0.09, 18, 14), m, (k - 1.5) * 0.38, (k % 2) * 0.1, 0).castShadow = false; g.userData = { x: [-2.2, 0.2, -1.0, 2.6, -3.4, 1.4][i], y: [2.5, 3.0, 1.8, 2.1, 1.4, 1.3][i], z: -5 - (i % 3) * 1.5 }; g.position.set(g.userData.x, g.userData.y, g.userData.z); return g; });
  // the sun = the lamp
  const sun = group(land); sun.position.set(0.62, 2.5, -1.9);
  const rays = group(sun);
  { const sm = new THREE.MeshBasicMaterial({ color: '#ffd21c', fog: false }), rm = new THREE.MeshBasicMaterial({ color: '#ffb21c', fog: false }); ball(sun, 0.34, sm, 0, 0, 0, 1, 1, 0.5).castShadow = false; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = put(rays, new THREE.ConeGeometry(0.07, 0.24, 12), rm, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0); r.rotation.z = a - Math.PI / 2; r.castShadow = false; }
    const dk = new THREE.MeshBasicMaterial({ color: '#7a3a08' }); for (const s of [-1, 1]) { const e = put(sun, new THREE.TorusGeometry(0.06, 0.015, 8, 20, Math.PI), dk, s * 0.12, 0.05, 0.175); e.castShadow = false; ball(sun, 0.045, new THREE.MeshBasicMaterial({ color: '#ff8a5a' }), s * 0.2, -0.05, 0.155, 1, 0.6, 0.3).castShadow = false; } const mo = put(sun, new THREE.TorusGeometry(0.1, 0.018, 8, 24, Math.PI), dk, 0, -0.06, 0.175); mo.rotation.z = Math.PI; mo.castShadow = false; }
  // the dragon = the laundry
  const scale = std('#3f9a52', { roughness: 0.55, map: tex(256, 256, (g, w) => { g.fillStyle = '#eafff0'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(30,110,60,.55)'; g.lineWidth = 3; for (let y = 0; y < 12; y++) for (let x = 0; x < 13; x++) { g.beginPath(); g.arc(x * 22 + (y % 2) * 11, y * 22, 11, 0, Math.PI); g.stroke(); } }, [3, 2]) });
  const belly = std('#ffe59a', { roughness: 0.7 });
  const dragon = group(land); dragon.position.set(0.4, 0, 0.2); dragon.scale.setScalar(1.3);
  const body = group(dragon);
  ball(body, 0.36, scale, 0.14, 0.3, -0.25, 1.25, 0.95, 1); ball(body, 0.24, belly, 0.04, 0.24, 0.0, 1.0, 0.9, 0.8);
  for (let i = 0; i < 6; i++) { const u = i / 5, x = lerp(-0.14, 0.52, u), y = 0.62 - Math.pow(u - 0.45, 2) * 0.9; const c = put(body, new THREE.ConeGeometry(0.07, 0.19, 14), i % 2 ? sockY : sockR, x, y + 0.02, -0.3); c.rotation.z = (0.5 - u) * 0.9; }
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.12, 0.5, 0.58, 0.55); sh.quadraticCurveTo(0.42, 0.38, 0.5, 0.24); sh.quadraticCurveTo(0.34, 0.24, 0.34, 0.08); sh.quadraticCurveTo(0.2, 0.12, 0, 0); const w = put(body, new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), std('#ff8a3a', { roughness: 0.6, side: THREE.DoubleSide }), 0.2, 0.5, -0.3 + s * 0.2); w.rotation.y = s * -0.3; }
  { const pts = [V(0.5, 0.22, -0.2), V(0.72, 0.1, 0.1), V(0.6, 0.07, 0.4), V(0.3, 0.06, 0.52), V(0.08, 0.06, 0.55)]; for (let i = 0; i < 4; i++) limb(dragon, pts[i], pts[i + 1], 0.12 - i * 0.022, scale); const tip = put(dragon, new THREE.ConeGeometry(0.09, 0.16, 4), sockR, -0.03, 0.07, 0.55); tip.rotation.z = Math.PI / 2; }
  for (const x of [-0.1, 0.34]) { ball(dragon, 0.12, scale, x, 0.08, 0.14, 1.1, 0.7, 1.2); for (let i = -1; i <= 1; i++) ball(dragon, 0.026, H.mats.white, x + i * 0.065, 0.04, 0.28); }
  const neck = group(dragon);
  const neckBits = Array.from({ length: 6 }, (_, i) => ball(neck, 0.16 - i * 0.006, scale, 0, 0, 0));
  const head = group(dragon); // +z = its face
  const lids = [], eyes = [];
  { ball(head, 0.22, scale, 0, 0.04, 0, 1.1, 0.95, 1); ball(head, 0.15, scale, 0, -0.02, 0.22, 1.15, 0.8, 1.15);
    for (const s of [-1, 1]) { ball(head, 0.05, scale, s * 0.08, 0.07, 0.35); ball(head, 0.022, H.mats.black, s * 0.08, 0.085, 0.393);
      const e = group(head); e.position.set(s * 0.125, 0.17, 0.13); ball(e, 0.095, std('#e4ddc0', { roughness: 0.55 }), 0, 0, 0); const iris = ball(e, 0.05, std('#ffb21c', { emissive: '#ff8a00', emissiveIntensity: 0.6 }), 0, 0, 0.066, 1, 1, 0.6); ball(e, 0.028, H.mats.black, 0, 0, 0.095, 0.45, 1.3, 0.5); ball(e, 0.014, new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0.02, 0.03, 0.105); eyes.push(e);
      const lid = group(head); lid.position.copy(e.position); const l = ball(lid, 0.104, scale, 0, 0, 0); const line = put(lid, new THREE.TorusGeometry(0.055, 0.011, 8, 20, Math.PI), H.mats.black, 0, 0.005, 0.104); line.rotation.z = Math.PI; lid.shell = l; lids.push(lid);
      const horn = put(head, new THREE.ConeGeometry(0.045, 0.2, 14), std('#fff1cc'), s * 0.14, 0.28, -0.07); horn.rotation.set(-0.45, 0, -s * 0.35);
      const ear = put(head, new THREE.ConeGeometry(0.06, 0.18, 4), sockY, s * 0.27, 0.1, -0.05); ear.rotation.z = -s * 1.25; } }
  const jaw = group(head); jaw.position.set(0, -0.09, 0.05);
  { ball(jaw, 0.13, scale, 0, -0.03, 0.17, 1.15, 0.42, 1.25); ball(jaw, 0.1, std('#8a1420'), 0, 0.0, 0.18, 1.1, 0.2, 1.2); for (let i = -3; i <= 3; i++) { const c = put(jaw, new THREE.ConeGeometry(0.018, 0.055, 8), H.mats.white, i * 0.038, 0.035, 0.3 - Math.abs(i) * 0.02); c.castShadow = false; } }
  const tongue = group(head); limb(tongue, V(0.06, -0.1, 0.3), V(0.14, -0.2, 0.34), 0.035, sockRed); limb(tongue, V(0.14, -0.2, 0.34), V(0.24, -0.2, 0.34), 0.035, sockRed);
  const zzz = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { g.font = '900 100px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1c2a6a'; g.strokeText('Z', 64, 68); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 68); }), transparent: true, depthWrite: false })); land.add(s); return s; });
  const snort = H.puffs(14, '#ffffff', land);

  // kid's crown and cape
  const crown = group(kid.parts.head);
  { const gold = std('#ffd23c', { metalness: 0.6, roughness: 0.25, emissive: '#8a6000', emissiveIntensity: 0.35, side: THREE.DoubleSide }); put(crown, new THREE.CylinderGeometry(0.56, 0.52, 0.3, 40, 1, true), gold, 0, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; put(crown, new THREE.ConeGeometry(0.13, 0.36, 8), gold, Math.sin(a) * 0.54, 0.3, Math.cos(a) * 0.54); ball(crown, 0.07, std(['#ff2a4a', '#2f8fd8', '#4fdf6a'][i % 3], { roughness: 0.2 }), Math.sin(a) * 0.54, 0.02, Math.cos(a) * 0.54); } crown.position.set(0, 1.23, 0); }
  const cape = group(kid.parts.torso); { const g = new THREE.CylinderGeometry(1.15, 1.75, 2.2, 30, 1, true, Math.PI * 0.55, Math.PI * 0.9); put(cape, g, std('#c9182e', { side: THREE.DoubleSide, roughness: 0.8 }), 0, -0.2, 0.15); put(cape, box(2.2, 0.24, 1.2, 0.08), std('#fff6e8'), 0, 0.92, -0.02); }

  // ---------- the sneeze ----------
  // a cartoon flame jet: solid red-orange-yellow tongues (not additive, so it never washes out to white)
  const flameTex = tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 62); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.55, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const jet = [['#d81e05', 26, 1.0], ['#ff6a00', 24, 0.7], ['#ffb400', 20, 0.4]].flatMap(([c, n, k], layer) => Array.from({ length: n }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, color: c, transparent: true, depthWrite: false })); sp.renderOrder = 5 + layer; sp.u = (i + 0.5) / n; sp.k = k; sp.r = [rnd() - 0.5, rnd() - 0.5, rnd()]; scene.add(sp); return sp; }));
  const glow = new THREE.PointLight('#ff7a20', 0, 4, 1.5); scene.add(glow);
  const smoke = H.puffs(22, '#5a5358'), sneeze = H.puffs(18, '#f2f0ea'), dust = H.puffs(16, '#e8dcc8'), bits = H.bits(26, '#ffd23c', 0.022), pop = H.sparkles(10);

  const face = new THREE.PointLight('#fff0dc', 1.2, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, p, l, fov = 40, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const lips = callMouth(timings);
  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = true; };
  const sits = (x, y, z, ry) => { H.sit(kid, x, y, z, ry, 0.22); };

  const STEP = 10.0, KING = 10.95, BACK = 13.5, ACHOO = 14.72;

  // dragon pose: up = head raised (0 asleep .. 1), open = eyes (0..1), mouth = jaw, at = head position when raised
  function drag(t, up, open, mouth) {
    const br = Math.sin(t * 2.4);
    body.scale.set(1 + br * 0.015, 1 + br * 0.04, 1);
    const a = V(-0.25, 0.2 + br * 0.008, 0.28), b = V(-0.13, 1.02, 0.3), h = a.clone().lerp(b, up);
    head.position.copy(h); head.rotation.set(lerp(0.06, 0.0, up), lerp(-0.3, -0.55, up), lerp(0.1, 0, up), 'YXZ');
    const root = V(-0.02, 0.38, -0.2), mid = V(-0.05 + 0.12 * up, 0.38 + 0.5 * up, -0.12);
    neckBits.forEach((n, i) => { const u = (i + 0.5) / 6.5, q = 1 - u; n.position.set(q * q * root.x + 2 * q * u * mid.x + u * u * h.x, q * q * root.y + 2 * q * u * mid.y + u * u * (h.y - 0.04), q * q * root.z + 2 * q * u * mid.z + u * u * (h.z - 0.08)); });
    lids.forEach((l, i) => { l.visible = open < 0.5; eyes[i].visible = open >= 0.5; eyes[i].scale.setScalar(1 + 0.18 * up); });
    jaw.rotation.x = mouth * 0.75;
    tongue.visible = mouth < 0.2;
  }

  function update(t) {
    Object.assign(post, { flash: 0, aperture: 0.0006 });
    const inLand = (t >= 3.3 && t < 8.3) || (t >= KING && t < BACK);
    land.visible = inLand; room.group.visible = !inLand; if (!inLand) room.light.set(1);
    soot.visible = t >= ACHOO + 0.28; crown.visible = cape.visible = inLand; kid.hat.visible = !inLand;
    jet.forEach((q) => (q.visible = false)); glow.intensity = 0;
    smoke.update(t, 0, 0, 0, 0); sneeze.update(t, 0, 0, 0, 0); dust.update(t, 0, 0, 0, 0); snort.update(t, 0, 0, 0, 0);
    bits.burst(-1, 0, 0, 0); pop.update(t, 0, 0, 0, 0, 0);
    zzz.forEach((z) => (z.visible = false)); pile.scale.set(1, 1, 1); pile.position.set(LX, 0, LZ);
    kid.root.scale.setScalar(KS); dad.root.scale.setScalar(DS); duster.visible = true; brick.visible = true; brick.position.set(BX, 0, BZ); brick.rotation.set(0, 0.35, 0);
    const J = kid.joints, D = dad.joints;
    const speak = lips(t);

    if (t < 3.3) { // ---- Dad sees: a mess
      face.position.set(-0.1, 1.4, 2.6); face.intensity = 1.0;
      stand(dad, -0.5, 0, 0.72, 0.16); const shakeHead = Math.sin(t * 9) * 0.16 * E(t, 1.45, 1.6) * (1 - E(t, 2.6, 2.8));
      D.head.rotation.y = shakeHead + 0.5 * E(t, 2.75, 3.05); D.torso.rotation.x = 0.04 + Math.abs(Math.sin(t * 8)) * 0.02;
      const hu = E(t, 1.4, 1.75);
      H.reach(dad, 'left', V(lerp(-0.14, -0.2, hu), lerp(0.9 + Math.sin(t * 11) * 0.04, 0.68, hu), lerp(1.05, 0.82, hu)));
      H.reach(dad, 'right', V(lerp(-0.9, -0.82, hu), lerp(0.9 + Math.cos(t * 11) * 0.04, 0.68, hu), lerp(1.0, 0.82, hu)));
      dad.setFace(talkFace('angry', t < 1.5 ? speak : -1));
      const hop = Math.abs(Math.sin(t * 5.2));
      sits(HX, 0.55 + hop * 0.07, HZ + 0.1, -0.05); H.reach(kid, 'left', V(HX + 0.26, 1.02 + hop * 0.25, HZ + 0.4)); H.reach(kid, 'right', V(HX - 0.3, 1.02 + hop * 0.25, HZ + 0.35)); kid.setFace('joy');
      H.sit(hero, 0.76, 0.43, -0.52, -0.3); hero.applyIdleBreathing(t, 3); const h = H.reach(hero, 'left', V(0.56, 0.76, 0.05)); duster.position.copy(h); duster.rotation.set(0.15, 0, -0.1 + Math.sin(t * 3) * 0.06); H.reach(hero, 'right', V(0.55, 0.58, -0.2));
      cam(t, mix([-0.06, 1.82, 4.95], [-0.06, 1.77, 4.7], E(t, 0, 3.3)), [-0.05, 0.84, 0], 36, [[0.05, 0.03, 0.3], [1.5, 0.02, 0.25]]);
    } else if (t < 8.3) { // ---- what I see
      face.position.set(0, 1.7, 2.4); face.intensity = 0.9; post.flash = 0.6 * (1 - seg(t, 3.3, 3.55));
      dad.root.visible = false; brick.visible = false; duster.visible = true;
      const shush = E(t, 6.15, 6.4);
      const up = ease.back(seg(t, 3.3, 3.9), 1.4);
      stand(kid, MX + 0.02, MH + 0.02 - 0.05 * (1 - up), MZ + 0.05, lerp(0, 0.35, shush)); if (kid.contactShadow) kid.contactShadow.visible = false;
      kid.root.scale.setScalar(KS * 1.02);
      J.torso.rotation.z = Math.sin(t * 3) * 0.04 * (1 - shush); J.head.rotation.x = 0.16 * shush;
      const wave = 1 - shush;
      H.reach(kid, 'left', V(MX + lerp(0.34, 0.42, wave), MH + lerp(0.3, 1.02 + Math.sin(t * 7) * 0.08, wave), MZ + lerp(0.15, 0.4, wave)));
      const mo = H.mouthOf(kid); H.reach(kid, 'right', shush > 0.01 ? V(lerp(MX - 0.4, mo.x - 0.02, shush), lerp(MH + 0.9, mo.y - 0.12, shush), lerp(MZ + 0.4, mo.z + 0.12, shush)) : V(MX - 0.4, MH + 0.9, MZ + 0.4));
      kid.setFace(talkFace(t < 4.9 ? 'joy' : t < 6.15 ? 'smug' : 'worried', speak));
      drag(t, 0, 0, 0.04 + 0.04 * Math.sin(t * 2.4));
      // Hussly, calm, sitting on the dragon with his duster
      H.sit(hero, 0.82, 0.8, -0.16, -0.2, 0.34); hero.applyIdleBreathing(t, 3); const h = H.reach(hero, 'left', V(1.0, 1.1, 0.2)); duster.position.copy(h); duster.rotation.set(0.15, 0, -0.3 + Math.sin(t * 5) * 0.14); H.reach(hero, 'right', V(0.62, 1.0, 0.1));
      hero.joints.head.rotation.y = 0.35 * E(t, 6.6, 7.0);
      zzz.forEach((z, i) => { const u = ((t - 3.3) * 0.55 + i / 3) % 1; z.visible = true; z.position.set(0.3 - 0.4 * u + Math.sin(t * 3 + i) * 0.03, 0.55 + u * 0.55, 0.8); z.scale.setScalar(0.1 + u * 0.17); z.material.opacity = Math.sin(Math.PI * u); });
      snort.update(t * 1.3, 0.14, 0.24, 1.14, Math.max(0, Math.sin(t * 2.4)) * 0.8, 0.25, 0.06, 0.13);
      pop.update(t, MX, MH + 1.0, MZ + 0.3, 0.5, t < 5.0 ? 1 : 0);
      if (t < 5.9) cam(t, mix([0.05, 2.2, 5.7], [0.04, 2.0, 5.05], E(t, 3.3, 5.9)), mix([0.04, 1.15, -0.4], [0.02, 1.15, -0.4], E(t, 3.3, 5.9)), 40);
      else cam(t, mix([0.04, 2.0, 5.05], [0.07, 1.9, 4.95], E(t, 5.9, 6.7)), mix([0.02, 1.15, -0.4], [0.05, 1.16, -0.3], E(t, 5.9, 6.7)), 40);
    } else if (t < KING) { // ---- Dad sees: he stomps in, the brick
      face.position.set(0, 1.4, 2.8); face.intensity = 1.0;
      sits(HX, 0.55, HZ + 0.1, -0.05); kid.setFace(t < 9.4 ? 'blank' : t < STEP ? 'worried' : 'shock');
      H.reach(kid, 'left', V(HX + 0.25, 0.7, HZ + 0.5)); H.reach(kid, 'right', V(HX - 0.2, 0.7, HZ + 0.5));
      H.sit(hero, 0.76, 0.43, -0.52, -0.3); hero.applyIdleBreathing(t, 3); const h = H.reach(hero, 'left', V(0.56, 0.76, 0.05)); duster.position.copy(h); duster.rotation.set(0.15, 0, -0.1 + Math.sin(t * 3) * 0.06); H.reach(hero, 'right', V(0.55, 0.58, -0.2));
      const walk = E(t, 8.3, 9.45), lift = E(t, 9.35, 9.7), down = Math.pow(seg(t, 9.82, STEP), 2);
      const z = lerp(0.35, BZ - 0.27, walk), x = lerp(-0.66, BX - 0.12, walk * walk);
      stand(dad, x, Math.abs(Math.sin(walk * Math.PI * 3)) * 0.04 * (walk < 1 ? 1 : 0), z, 0.05);
      const sw = Math.sin(walk * Math.PI * 3) * 0.5 * (walk < 1 ? 1 : 0);
      D.leftLeg.rotation.x = sw - 1.15 * lift + 0.58 * down; D.rightLeg.rotation.x = -sw;
      if (t < STEP) {
        const point = Math.sin(t * 13) * 0.05;
        H.reach(dad, 'left', V(x + 0.24, 0.62, z + 0.08)); H.reach(dad, 'right', V(x - 0.46, 1.08 + point, z + 0.36));
        D.head.rotation.x = -0.04; dad.setFace(talkFace('angry', speak));
      } else {
        const s = t - STEP;
        dad.root.position.y = Math.abs(Math.sin(s * 9)) * 0.14 * seg(s, 0.3, 0.45);
        const lift2 = E(s, 0.22, 0.42); D.leftLeg.rotation.x = -0.57 + 0.1 * lift2; D.leftLeg.rotation.z = 0.75 * lift2; D.head.rotation.x = -0.18; D.head.rotation.z = Math.sin(s * 22) * 0.07;
        H.reach(dad, 'left', V(x + 0.42, 1.2, z + 0.1)); H.reach(dad, 'right', V(x - 0.42, 1.2, z + 0.1));
        dad.setFace(talkFace('pain', speak));
        post.flash = 0.45 * (1 - seg(t, STEP, STEP + 0.18));
        pop.update(t, BX, 0.2, BZ + 0.15, 0.28, s < 0.3 ? 1 : 0); bits.burst(s, BX, 0.08, BZ, 0.45);
      }
      if (t < 9.25) cam(t, [-0.05, 1.77, 4.8], [-0.05, 0.82, 0.1], 36);
      else if (t < STEP + 0.22) cam(t, mix([1.45, 0.75, 2.85], [1.25, 0.62, 2.65], E(t, 9.25, STEP)), [-0.1, 0.27, BZ - 0.12], 40, [[STEP, 0.06, 0.4]]);
      else cam(t, mix([0.1, 1.5, 4.9], [0.06, 1.5, 4.6], E(t, 10.22, KING)), [x + 0.02, 0.95, z], 36, [[STEP + 0.22, 0.05, 0.6]]);
    } else if (t < BACK) { // ---- and for a second Dad sees it too
      face.position.set(-0.2, 1.6, 2.6); face.intensity = 1.1; post.flash = 0.85 * (1 - seg(t, KING, KING + 0.3));
      const s = t - KING;
      duster.visible = true;
      stand(dad, -0.66, Math.abs(Math.sin(s * 8)) * 0.1 * (1 - E(t, 11.7, 11.9)), 0.66, 0.36);
      const scared = E(t, 11.75, 12.05);
      D.leftLeg.rotation.x = -0.45 * (1 - scared); D.leftLeg.rotation.z = 0.35 * (1 - scared); D.torso.rotation.x = -0.12 * scared;
      D.head.rotation.y = lerp(0, 0.42, E(t, 11.25, 11.55)) - 0.3 * scared;
      H.reach(dad, 'left', V(lerp(-0.4, -0.42, scared), lerp(0.9, 1.34 + Math.sin(t * 25) * 0.03, scared), lerp(0.95, 0.9, scared)));
      H.reach(dad, 'right', V(lerp(-1.05, -1.08, scared), lerp(0.9, 1.34 + Math.cos(t * 25) * 0.03, scared), lerp(0.95, 0.85, scared)));
      dad.setFace(talkFace(t < 11.45 ? 'pain' : t < 11.85 ? 'shock' : 'terror', speak));
      stand(kid, MX + 0.02, MH + 0.02, MZ + 0.05, -0.1); if (kid.contactShadow) kid.contactShadow.visible = false;
      H.reach(kid, 'left', V(MX + 0.45, MH + 1.0 + Math.sin(t * 9) * 0.07, MZ + 0.35)); H.reach(kid, 'right', V(MX - 0.3, MH + 0.45, MZ + 0.35)); kid.setFace('grin');
      const rise = ease.back(seg(t, 11.45, 12.1), 1.3), roar = E(t, 12.3, 12.55);
      drag(t, rise, t > 11.35 ? 1 : 0, roar * (0.9 + Math.sin(t * 30) * 0.1));
      H.sit(hero, 0.82, 0.8, -0.16, -0.2, 0.34); hero.applyIdleBreathing(t, 3); const h = H.reach(hero, 'left', V(1.0, 1.1, 0.2)); duster.position.copy(h); duster.rotation.set(0.15, 0, -0.3 + Math.sin(t * 5) * 0.14); H.reach(hero, 'right', V(0.62, 1.0, 0.1));
      if (roar > 0) snort.update(t * 3, -0.15, 1.3, 1.1, roar * 0.7, 0.3, 0.14, 0.16);
      cam(t, mix(mix([0, 1.85, 5.2], [-0.04, 1.72, 4.8], E(t, KING, 12.5)), [-0.1, 1.68, 4.95], E(t, 12.6, 13.1)), mix([-0.02, 1.16, -0.1], [-0.12, 1.3, 0.2], E(t, 12.6, 13.1)), 38, [[KING, 0.04, 0.3], [12.3, 0.05, 1.0]]);
    } else { // ---- back in the room: it is just laundry. Hussly dusts it.
      face.position.set(0, 1.35, 2.6); face.intensity = 1.0; post.flash = 0.6 * (1 - seg(t, BACK, BACK + 0.2));
      const hit = seg(t, ACHOO, ACHOO + 0.18), after = t - ACHOO, inhale = E(t, 14.4, ACHOO) * (t < ACHOO ? 1 : 0);
      // Dad, after the scream: leaning in to check
      const lean = E(t, 13.95, 14.4), blown = after >= 0 ? ease.out(clamp01(after / 0.25)) : 0;
      stand(dad, -0.48 - 0.05 * blown, 0, 0.7, 0.5);
      D.torso.rotation.x = 0.28 * lean * (1 - blown) - 0.14 * blown * (1 - E(t, 15.1, 15.5)); D.head.rotation.x = 0.14 * lean * (1 - blown);
      const calm = E(t, 15.0, 15.5);
      H.reach(dad, 'left', after < 0 ? V(-0.26, 0.68, 0.92) : V(lerp(-0.22, -0.3, calm), lerp(1.02, 0.6, calm), lerp(0.75, 0.7, calm)));
      H.reach(dad, 'right', after < 0 ? V(-0.8, 0.62, 0.95) : V(lerp(-0.98, -0.82, calm), lerp(1.3, 0.58, calm), lerp(0.85, 0.7, calm)));
      D.head.rotation.y = after > 0.3 ? -0.5 * E(t, 15.0, 15.35) : 0.1;
      dad.setFace(talkFace(t < 14.05 ? 'worried' : t < 14.45 ? 'happy' : t < ACHOO ? 'sus' : after < 0.5 ? 'scream' : t < 16.45 ? 'blank' : 'deadpan', t < ACHOO || t > 15.2 ? (t < 16.3 ? speak : -1) : -1));
      // kid on the blanket
      sits(HX, 0.55, HZ + 0.05, 0.05);
      const laugh = t > 15.6 ? Math.abs(Math.sin(t * 14)) : 0; kid.root.position.y += laugh * 0.03; J.head.rotation.x = -0.1 * laugh; J.head.rotation.z = laugh * 0.08;
      H.reach(kid, 'left', t > 15.6 ? V(HX + 0.2, 0.9, HZ + 0.45) : V(HX + 0.28, 0.7, HZ + 0.45)); H.reach(kid, 'right', t > 15.6 ? V(HX - 0.3, 1.25, HZ + 0.4) : V(HX - 0.25, 0.7, HZ + 0.45));
      kid.setFace(talkFace(t < ACHOO ? 'sus' : t < 15.6 ? 'shock' : 'joy', t > 16.0 ? speak : -1));
      // Hussly: tickles the pile's nose with the duster
      const reach = E(t, 13.75, 14.25), back = E(t, 15.1, 15.5);
      H.sit(hero, 0.76, 0.43, -0.45, -0.3); hero.applyIdleBreathing(t, 3); hero.joints.torso.rotation.x = 0.26 * reach * (1 - back); hero.joints.head.rotation.x = 0.1 * reach * (1 - back);
      const h = H.reach(hero, 'left', V(lerp(0.88, 0.7, reach * (1 - back)), lerp(0.68, 0.6, reach * (1 - back)), lerp(-0.1, 0.25, reach * (1 - back))));
      H.reach(hero, 'right', V(0.5, 0.58, -0.1));
      duster.position.copy(h);
      const tipAt = V(LX - 0.14, 0.36, LZ + 0.16), dir = tipAt.clone().sub(h).normalize(), q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, -0.25)), q1 = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
      duster.quaternion.copy(q0).slerp(q1, reach * (1 - back));
      if (reach > 0.9 && back < 0.1 && t < ACHOO) duster.rotateZ(Math.sin(t * 34) * 0.14);
      // the "laundry": breathes in ... ACHOO
      pile.scale.set(1 + 0.16 * inhale + 0.015 * Math.sin(t * 2.4), 1 + 0.4 * inhale, 1 + 0.12 * inhale);
      if (after >= 0 && after < 0.35) { const k = Math.sin(Math.PI * after / 0.35); pile.position.x = LX + 0.08 * k; pile.scale.set(1 + 0.2 * k, 1 - 0.28 * k, 1); }
      const nose = V(LX - 0.22, 0.24, LZ + 0.22);
      dad.root.updateMatrixWorld(true); const target = dad.parts.head.localToWorld(V(0.1, -0.2, 0.9));
      if (after >= 0 && after < 0.55) {
        const dirF = target.clone().sub(nose), L = dirF.length(), fade = 1 - seg(after, 0.34, 0.55), side = V(-dirF.y, dirF.x, 0).normalize();
        jet.forEach((q) => { const u = (q.u + t * 2.3 + q.r[2] * 0.1) % 1, w = 0.04 + u * 0.17; q.visible = u < hit && fade > 0; q.position.copy(nose).addScaledVector(dirF, u * 0.9).addScaledVector(side, q.r[0] * w * 2 * q.k + Math.sin(t * 31 + u * 14) * 0.03 * u); q.position.z += q.r[1] * w * q.k + 0.04 * (1 - q.k); q.scale.setScalar((0.1 + u * 0.32) * (0.45 + 0.55 * q.k) * (0.4 + 0.6 * fade)); q.material.opacity = fade; });
        glow.position.copy(nose).addScaledVector(dirF, 0.5); glow.position.z += 0.25; glow.intensity = 2.2 * fade;
      }
      if (after >= 0) { bits.burst(after, nose.x, nose.y, nose.z, 0.5); sneeze.update(t * 2, LX - 0.1, 0.1, LZ + 0.2, 0.7 * (1 - seg(after, 0.15, 0.7)), 0.4, 0.3, 0.22); }
      if (after >= 0.28) { dad.root.updateMatrixWorld(true); const top = dad.parts.head.localToWorld(V(0, 0.95, 0)); smoke.update(t * 1.5, top.x, top.y, top.z, 0.8, 0.45, 0.08, 0.17); }
      post.flash = Math.max(post.flash, after >= 0 ? 0.05 * (1 - seg(after, 0, 0.16)) : 0);
      const close = E(t, 15.15, 15.55) * (1 - E(t, 16.15, 16.6));
      dad.root.updateMatrixWorld(true);
      cam(t, mix([-0.05, 1.77, 4.8], [-0.07, 1.72, 4.5], close), mix([-0.05, 0.82, 0.1], [-0.06, 0.94, 0.3], close), 36, [[ACHOO, 0.07, 0.5]]);
    }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.5, 0.92], exposure: 1.05 };
}
