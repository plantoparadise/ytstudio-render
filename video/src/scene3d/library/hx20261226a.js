// "When Dad drives / When Mom drives / When Hussly drives": side-view cutaway car, same blue child seat.
// Dad: he flies around the cabin. Mom: he sleeps like a baby and a snail overtakes them (planted).
// Hussly: rides that snail, two taps, rocket. The farmer flies behind like a flag and they pass Dad.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  let sd = 991; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

  // ---------- world: bright day, road, things that rush past ----------
  scene.background = tex(16, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f8fe6'); q.addColorStop(0.55, '#bfe6ff'); q.addColorStop(1, '#e8f7ff'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  H.rig(scene, { k: 2.5, top: '#e4f3ff', low: '#8fb866', front: 0.9 });
  const ground = put(scene, new THREE.PlaneGeometry(200, 200), std('#77b648', { roughness: 1 }), 0, -0.02, 0); ground.rotation.x = -Math.PI / 2;
  const road = put(scene, new THREE.PlaneGeometry(80, 4.2), std('#5d626e', { roughness: 0.95 }), 0, 0, 0.6); road.rotation.x = -Math.PI / 2;
  for (const z of [-1.55, 2.75]) put(scene, box(80, 0.06, 0.16), std('#f1ead8'), 0, 0.02, z);
  const movers = [];
  const mover = (g, x0, L = 24, par = 1) => { movers.push({ g, x0, L, par }); return g; };
  for (let i = 0; i < 12; i++) { const g = group(); g.position.z = 1.9; put(g, box(0.9, 0.012, 0.11), std('#ffd84a'), 0, 0.008, 0); mover(g, i * 2, 24); }
  const petals = ['#ff5d73', '#ffd23f', '#ffffff', '#b56cff', '#ff8c42'];
  for (let i = 0; i < 70; i++) { const g = group(); g.position.z = -1.9 - rnd() * 2.2; put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5), std('#3f8f36'), 0, 0.11, 0); put(g, new THREE.SphereGeometry(0.08, 10, 8), std(petals[i % 5]), 0, 0.25, 0); mover(g, i * 0.37, 26); }
  for (let i = 0; i < 34; i++) { const g = group(); g.position.z = -4.4; put(g, box(0.14, 0.8, 0.08), std('#ffffff'), 0, 0.4, 0); put(g, box(0.8, 0.1, 0.05), std('#ffffff'), 0.4, 0.55, 0); put(g, box(0.8, 0.1, 0.05), std('#ffffff'), 0.4, 0.25, 0); mover(g, i * 0.8, 27.2); }
  for (let i = 0; i < 7; i++) { const g = group(); g.position.z = -7.5 - (i % 2) * 1.5; if (i % 3 === 1) { put(g, box(2, 1.5, 1.2, 0.05), std(['#ffe0ad', '#ffc2c2', '#c8e6ff'][i % 3]), 0, 0.75, 0); const r = put(g, new THREE.ConeGeometry(1.65, 1.0, 4), std('#d9503c'), 0, 2.0, 0); r.rotation.y = Math.PI / 4; r.scale.z = 0.7; put(g, box(0.42, 0.7, 0.05), std('#8a5a32'), -0.4, 0.35, 0.62); put(g, box(0.45, 0.45, 0.05), std('#6ec3ff'), 0.4, 0.8, 0.62); } else { put(g, new THREE.CylinderGeometry(0.16, 0.22, 1.3, 10), std('#7a5230'), 0, 0.65, 0); for (const [x, y, r] of [[0, 1.9, 0.85], [-0.55, 1.55, 0.55], [0.6, 1.6, 0.6]]) put(g, new THREE.SphereGeometry(r, 18, 12), std('#3f9a42'), x, y, 0); for (let k = 0; k < 9; k++) put(g, new THREE.SphereGeometry(0.09, 8, 6), std('#e83a30'), Math.cos(k * 2.4) * 0.6, 1.5 + (k % 5) * 0.18, 0.75); } mover(g, i * 4.6, 32.2); }
  for (let i = 0; i < 6; i++) { const g = group(); g.position.set(0, 4.2 + (i % 3) * 1.1, -26); for (let k = 0; k < 4; k++) put(g, new THREE.SphereGeometry(1.1 - Math.abs(k - 1.5) * 0.25, 14, 10), std('#ffffff', { emissive: '#dfeaff', emissiveIntensity: 0.22 }), k * 1.0, 0, 0).castShadow = false; mover(g, i * 9, 54, 0.12); }
  for (let i = 0; i < 9; i++) { const g = group(); g.position.z = -13; const c = put(g, new THREE.SphereGeometry(3, 18, 12), std(i % 2 ? '#69a94a' : '#7fbb55', { roughness: 1 }), 0, -1.6, 0); c.castShadow = false; mover(g, i * 5, 45, 0.5); }
  const lines = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.018), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 })); scene.add(m); m.i = i; m.k = [rnd(), 0.25 + rnd() * 2.4, i % 2 ? -1.0 : -1.8]; return m; });

  // ---------- cast ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#b83a32', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2c1a12', height: 1.02 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#2c1a12'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const dad = avatarKit.createAvatar({ skin: '#dfa070', shirt: '#3e8a4a', pants: '#44506a', shoe: '#33241a', shirtStyle: 'tee', longSleeve: true, hair: 'short', hairColor: '#3a2314', height: 1.08 }, { name: 'dad' }); scene.add(dad.root);
  { const check = std('#ffffff', { map: tex(256, 256, (g, w) => { g.fillStyle = '#3f9150'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(10,50,25,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 28, w); g.fillRect(0, i * 64, w, 28); } g.fillStyle = 'rgba(230,250,200,.45)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 44, 0, 5, w); g.fillRect(0, i * 64 + 44, w, 5); } }) });
    const T = dad.parts.torso; T.material = check; T.children.forEach((c) => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; }); for (const k of ['leftArm', 'rightArm']) dad.parts[k].children.forEach((c) => { if (c.isMesh) c.material = check; });
    const h = dad.parts.head, m = std('#3a2314'); for (const s of [-1, 1]) { const q = put(h, new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), m, s * 0.17, -0.14, 0.68); q.rotation.z = Math.PI / 2 - s * 0.28; } }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });

  // ---------- the red car (side cutaway, drives to the right) ----------
  const car = group(), wheels = [];
  { const red = std('#e8392f', { roughness: 0.28 }), dk = std('#9c1f1a', { roughness: 0.4 }), white = std('#fff7e8', { roughness: 0.4 }), black = std('#22232a', { roughness: 0.7 }), seatM = std('#c98a52', { roughness: 0.85 });
    put(car, box(2.3, 0.66, 0.2, 0.09), red, 0.02, 0.66, 0.66);            // near side
    put(car, box(2.32, 0.09, 0.22, 0.03), white, 0.02, 0.8, 0.67);
    put(car, box(0.5, 0.56, 1.3, 0.2), red, 1.37, 0.62, 0.1);               // hood
    put(car, box(0.34, 0.66, 1.3, 0.14), red, -1.18, 0.68, 0.1);           // trunk
    put(car, box(2.6, 0.18, 1.2, 0.05), dk, 0.08, 0.38, 0.05);
    put(car, box(2.3, 0.62, 0.12, 0.05), dk, 0.02, 0.72, -0.55);
    put(car, new THREE.SphereGeometry(0.11, 16, 12), std('#fff6b0', { emissive: '#ffe36a', emissiveIntensity: 0.9 }), 1.6, 0.68, 0.55);
    put(car, box(0.07, 0.2, 0.3, 0.03), std('#ff9a2a'), -1.37, 0.75, 0.55);
    for (const x of [-1.0, 1.17]) put(car, box(0.11, 1.75, 0.11, 0.04), red, x, 1.82, -0.5);
    put(car, box(2.45, 0.15, 1.25, 0.07), red, 0.09, 2.73, -0.02); put(car, box(2.2, 0.04, 1.0, 0.02), white, 0.09, 2.645, -0.02);
    put(car, box(0.62, 1.0, 0.16, 0.08), seatM, 0.66, 1.2, -0.4);
    for (const x of [-0.82, 1.08]) { const w = group(car); w.position.set(x, 0.33, 0.74); put(w, new THREE.CylinderGeometry(0.33, 0.33, 0.22, 32), black, 0, 0, 0).rotation.x = Math.PI / 2; put(w, new THREE.CylinderGeometry(0.17, 0.17, 0.24, 24), white, 0, 0, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) put(w, box(0.3, 0.045, 0.05, 0.015), H.mats.steel, 0, 0, 0.13).rotation.z = i * Math.PI / 3; wheels.push(w); }
  }
  const wheel = group(); { const m = std('#2a2c35', { roughness: 0.4 }); put(wheel, new THREE.TorusGeometry(0.21, 0.035, 12, 36), m); put(wheel, box(0.4, 0.045, 0.04, 0.015), m); put(wheel, new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), std('#ffd23f'), 0, 0, 0.01).rotation.x = Math.PI / 2; }

  // ---------- the blue child seat with stars (the same one all the time) ----------
  const cseat = group(); { const blue = std('#2f74e0', { roughness: 0.6 }), lt = std('#57a0ff', { roughness: 0.65 }), star = std('#ffd23f', { emissive: '#8a6a00', emissiveIntensity: 0.3 });
    put(cseat, box(0.82, 1.05, 0.14, 0.07), blue, 0, 0.54, -0.3); put(cseat, box(0.82, 0.12, 0.5, 0.05), blue, 0, -0.04, -0.06);
    for (const s of [-1, 1]) { put(cseat, box(0.13, 0.5, 0.34, 0.06), lt, s * 0.42, 0.85, -0.2); put(cseat, box(0.11, 0.24, 0.46, 0.05), lt, s * 0.42, 0.08, -0.06); const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.022 : 0.052, a = i * Math.PI / 5 + Math.PI / 2; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } put(cseat, new THREE.ShapeGeometry(st), star, s * 0.42, 0.86, -0.02); } }

  // ---------- the snail with a red stripe ----------
  const snail = group(), stalks = [], lids = [];
  { const skin = std('#b7d957', { roughness: 0.45 }), belly = std('#d9ee8a', { roughness: 0.5 });
    const body = put(snail, new THREE.CapsuleGeometry(0.21, 1.6, 10, 24), skin, 0.05, 0.21, 0.05); body.rotation.z = Math.PI / 2; body.scale.z = 1.5;
    put(snail, new THREE.ConeGeometry(0.19, 0.55, 20), skin, -1.05, 0.14, 0.05).rotation.z = Math.PI / 2;
    const neck = put(snail, new THREE.CapsuleGeometry(0.19, 0.4, 8, 20), skin, 1.05, 0.45, 0.05); neck.rotation.z = -0.35;
    put(snail, new THREE.SphereGeometry(0.27, 28, 20), skin, 1.16, 0.72, 0.08);
    const smile = put(snail, new THREE.TorusGeometry(0.1, 0.018, 8, 20, Math.PI), std('#4a5a1e'), 1.2, 0.68, 0.34); smile.rotation.z = Math.PI;
    for (const s of [-1, 1]) { put(snail, new THREE.SphereGeometry(0.05, 12, 8), std('#ff9aa8'), 1.16 + s * 0.17, 0.67, 0.29).scale.z = 0.4;
      const st = group(snail); st.position.set(1.16 + s * 0.11, 0.9, 0.08); put(st, new THREE.CylinderGeometry(0.035, 0.05, 0.36, 12), skin, 0, 0.17, 0); put(st, new THREE.SphereGeometry(0.11, 20, 14), std('#ffffff', { roughness: 0.3 }), 0, 0.4, 0); put(st, new THREE.SphereGeometry(0.055, 14, 10), std('#15161c', { roughness: 0.2 }), 0.02, 0.4, 0.085); put(st, new THREE.SphereGeometry(0.018, 8, 6), std('#ffffff', { emissive: '#ffffff' }), 0.04, 0.425, 0.138);
      const lid = put(st, new THREE.SphereGeometry(0.116, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), skin, 0, 0.4, 0); lid.visible = false; lids.push(lid); st.side = s; stalks.push(st); }
    const sh = group(snail); sh.position.set(-0.46, 0.72, -0.05);
    const spiral = tex(512, 512, (g, w) => { g.fillStyle = '#f59a2e'; g.fillRect(0, 0, w, w); g.strokeStyle = '#a8541a'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 17; a += 0.08) { const r = 8 + a * 13; const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.strokeStyle = '#ffd27a'; g.lineWidth = 8; g.beginPath(); for (let a = 0; a < 16; a += 0.08) { const r = 26 + a * 13; const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
    put(sh, new THREE.SphereGeometry(0.52, 40, 28), std('#e8872a', { roughness: 0.35 }), 0, 0, 0).scale.z = 0.7;
    put(sh, new THREE.CircleGeometry(0.44, 48), std('#ffffff', { map: spiral, roughness: 0.35 }), 0, 0, 0.368);
    const stripe = put(sh, new THREE.TorusGeometry(0.47, 0.045, 10, 48), std('#e8202c', { roughness: 0.3 }), 0, 0, 0.19); stripe.scale.z = 1; }

  // ---------- small things ----------
  const juice = group(); { put(juice, box(0.17, 0.25, 0.11, 0.025), std('#ff9a1f', { roughness: 0.35 })); put(juice, box(0.172, 0.08, 0.112, 0.01), std('#ffffff'), 0, 0.02, 0); put(juice, new THREE.CircleGeometry(0.03, 16), std('#ff8a00'), 0, 0.02, 0.058); put(juice, new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), std('#ff3a6e'), 0.04, 0.18, 0).rotation.z = -0.3; }
  const drops = H.bits(30, '#ff9a1f', 0.04);
  const juiceM = std('#ff7a00', { roughness: 0.15, emissive: '#7a2c00', emissiveIntensity: 0.2 });
  const blob = (p, m, x, y, r, z = 0.64) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); o.position.set(x, y, z); o.scale.z = 0.3; p.add(o); return o; };
  const splats = group(pal.parts.head);
  for (const [x, y, r, len] of [[0.46, 0.3, 0.14, 0.3], [-0.47, -0.2, 0.13, 0.22], [-0.3, 0.44, 0.15, 0.14], [0.02, 0.47, 0.13, 0.1], [0.36, -0.42, 0.09, 0.14]]) { blob(splats, juiceM, x, y, r).scale.set(1.25, 0.8, 0.26); const d = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.3, len, 6, 10), juiceM); d.position.set(x + r * 0.25, y - len / 2 - r * 0.3, 0.645); d.scale.z = 0.35; splats.add(d); blob(splats, juiceM, x + r * 0.25, y - len - r * 0.35, r * 0.42); }
  const drool = group(pal.parts.head); { const m = std('#bfeaff', { roughness: 0.05, emissive: '#3a90c0', emissiveIntensity: 0.4 }); blob(drool, m, 0.2, -0.42, 0.05).scale.set(0.8, 2, 0.6); blob(drool, m, 0.2, -0.54, 0.065).scale.z = 0.6; }
  const blanket = group(pal.parts.torso); { const m = std('#ffffff', { map: tex(256, 256, (g, w) => { g.fillStyle = '#8fd0ff'; g.fillRect(0, 0, w, w); g.fillStyle = '#ffffff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(x * 56 + (y % 2) * 28, y * 56 + 20, 11, 0, 7); g.fill(); } }), roughness: 1 }); put(blanket, box(2.5, 1.55, 0.35, 0.16), m, 0, -0.3, 0.72); put(blanket, box(2.56, 0.28, 0.45, 0.12), std('#ffffff'), 0, 0.48, 0.72); }
  const zs = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { g.font = '900 108px Fredoka, Baloo, Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#24407a'; g.lineJoin = 'round'; g.strokeText('Z', 64, 68); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 68); }), transparent: true, depthWrite: false })); scene.add(s); return s; });
  const dust = H.puffs(26, '#f2e8cf'), glints = H.sparkles(8), stars = H.sparkles(7, '#ffe14a');

  // ---------- helpers ----------
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, p, l, fov = 35, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  // travelled distance: fast with Dad, crawling with Mom, slow snail, then rocket
  const dist = (t) => t < 7 ? 8 * t : t < 13.5 ? 56 + 0.6 * (t - 7) : t < 16.7 ? 59.9 + 0.3 * (t - 13.5) : 60.86 + 17 * (t - 16.7) - 3.4 * (1 - Math.exp(-(t - 16.7) * 5));
  const pivot = group();
  const track = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = ease.inOut(seg(t, a[0], b[0])); return a.slice(1).map((v, k) => lerp(v, b[k + 1], u)); };
  const upright = (a) => { a.resetPose(); a.root.visible = true; a.root.scale.set(1, 1, 1); a.root.rotation.order = 'XYZ'; a.root.rotation.set(0, 0, 0); if (a.contactShadow) a.contactShadow.visible = false; };
  const sitLegs = (a, w = 0, k = 0) => { a.joints.leftLeg.rotation.set(-1.32 + w * k, 0, 0.14); a.joints.rightLeg.rotation.set(-1.32 - w * k, 0, -0.14); };
  const SY = 0.8, FX = -0.4, K = 0.33 * 1;
  const arms = (a, lx, lz, rx, rz) => { a.joints.leftArm.rotation.set(lx, 0, lz); a.joints.rightArm.rotation.set(rx, 0, rz); };
  // farmer as a rigid body turning about his middle (p = x, y of the middle, rz)
  function thrown(x, y, rz, z = 0.02) { scene.add(pivot); pivot.position.set(x, y, z); pivot.rotation.set(0, 0, rz); pivot.add(pal.root); upright(pal); pal.root.position.set(0, -3.5 * K, 0); sitLegs(pal); }
  function seated(x, y, z = -0.02) { scene.add(pal.root); upright(pal); pal.root.position.set(x, y - 1.5 * K, z); sitLegs(pal); }
  function driver(a, dy, lean = 0) { upright(a); const k = a.rig.scale.y; a.root.position.set(0.66, 0.74 + dy - 1.5 * k, -0.08); sitLegs(a); arms(a, -1.2, -0.12, -1.2, 0.12); a.joints.torso.rotation.z = lean; a.root.updateMatrixWorld(true); const l = H.hand(a, 'left'), r = H.hand(a, 'right'); wheel.visible = true; wheel.position.set((l.x + r.x) / 2, (l.y + r.y) / 2 + 0.02, Math.max(l.z, r.z) + 0.12); wheel.position.z = Math.max(wheel.position.z, 0.5); wheel.rotation.z = lean * 3; }

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0 });
    const D = dist(t);
    for (const m of movers) { const x = (((m.x0 - D * m.par) % m.L) + m.L) % m.L; m.g.position.x = x - m.L / 2; }
    wheels.forEach((w) => { w.rotation.z = -D / 0.33; });
    const fast = t < 7 || t >= 16.7;
    lines.forEach((l) => { l.visible = fast; const front = t >= 16.7 && l.i % 3 === 0; l.position.set((((l.k[0] * 8 - t * 11) % 8) + 8) % 8 - 4, front ? (l.i % 2 ? 0.02 + l.k[1] * 0.1 : 2.6 + l.k[1] * 0.1) : l.k[1], front ? 0.9 : l.k[2]); l.scale.y = t >= 16.7 ? 2 : 1; });
    mom.root.visible = dad.root.visible = hero.root.visible = false; car.visible = wheel.visible = false; snail.visible = false; cseat.visible = true;
    splats.visible = drool.visible = blanket.visible = juice.visible = false; zs.forEach((z) => { z.visible = false; }); drops.burst(-1, 0, 0, 0); lids.forEach((l) => { l.visible = false; });
    scene.add(pal.root); pal.root.visible = true;
    let dp = 0, dpos = V(0, 0, 0), glint = 0, gpos = V(0, 0, 0), star = 0, spos = V(0, 0, 0);
    const J = pal.joints;

    if (t < 7) { // ================= Dad drives
      const bumps = [0, 1.45, 2.7, 4.5, 5.6], bump = bumps.reduce((s, b) => s + (t > b ? Math.sin((t - b) * 22) * 0.09 * Math.exp(-(t - b) * 6) : 0), 0) + Math.sin(t * 31) * 0.008;
      car.visible = true; car.position.set(0, bump, 0); car.rotation.z = Math.sin(t * 7) * 0.012;
      dad.root.visible = true; driver(dad, bump, -0.05 + Math.sin(t * 5) * 0.04); dad.joints.head.rotation.y = 0.18 + Math.sin(t * 2.1) * 0.12; dad.setFace(t < 2.2 ? 'joy' : t < 3.2 ? 'grin' : t < 4.5 ? 'happy' : 'joy');
      cseat.position.set(FX, SY + bump, -0.02);
      const w = Math.sin(t * 19);
      if (t < 2.75) {
        const [x, y, r] = track(t, [[0, -0.34, 1.8, 0.62], [0.65, -0.48, 1.92, -0.65], [1.35, -0.38, 1.46, 0.0], [1.75, -0.36, 1.74, 1.5], [2.2, -0.4, 1.7, 3.14], [2.75, FX, SY + 0.66, 6.283]]);
        thrown(x, y + bump, r); const k = 1 - seg(t, 2.45, 2.75);
        arms(pal, -0.5 + w * 0.4 * k, 2.2 * k + 0.1, -0.5 - w * 0.4 * k, -2.2 * k - 0.1); sitLegs(pal, w, 0.35 * k);
        mood(t, t < 1.35 ? 'scream' : t < 1.6 ? 'shock' : 'terror');
      } else if (t < 4.5) {
        seated(FX, SY + bump); const q = Math.exp(-(t - 2.75) * 7) * Math.cos((t - 2.75) * 18); pal.root.scale.set(1 + q * 0.07, 1 - q * 0.09, 1 + q * 0.07);
        arms(pal, -0.5, 0.35, -0.5, -0.35); J.head.rotation.z = t < 3.5 ? Math.sin(t * 9) * 0.1 : 0; splats.visible = t >= 3.0;
        mood(t, t < 3.0 ? 'dizzy' : t < 3.5 ? 'shock' : 'cry');
        star = t < 3.0 ? 1 : 0; spos = V(FX, 2.2, 0.4);
      } else {
        splats.visible = true;
        const [x, y, r] = track(t, [[4.5, FX, SY + 0.66, 0], [5.0, -0.12, 1.72, -1.15], [5.6, -0.42, 1.88, 0.18], [6.0, FX, SY + 0.66, 0], [7, FX, SY + 0.66, 0]]);
        thrown(x, y + bump, r); const k = Math.sin(Math.PI * seg(t, 4.5, 5.9));
        arms(pal, -0.5 + w * 0.4 * k, 2.2 * k + 0.35, -0.5 - w * 0.4 * k, -2.2 * k - 0.35); sitLegs(pal, w, 0.35 * k);
        mood(t, t < 5.6 ? 'terror' : 'pain'); star = t > 5.6 ? 1 : 0; spos = V(FX, 2.2, 0.45);
      }
      // the juice carton tumbles through the cabin and empties on his face
      juice.visible = t < 3.45;
      if (t < 3.0) { const [x, y, r] = track(t, [[0, 0.12, 2.22, -0.6], [0.7, 0.18, 1.75, 0.8], [1.4, 0.1, 2.3, -0.9], [2.1, 0.2, 2.1, 1.4], [2.75, -0.05, 2.35, 2.2], [3.0, FX + 0.18, 2.02, 2.6]]); juice.position.set(x, y + bump, 0.55); juice.rotation.z = r; }
      else { const u = t - 3.0; juice.position.set(FX + 0.18 + u * 1.2, 2.02 + u * 0.8 - 4 * u * u, 0.6); juice.rotation.z = 2.6 + u * 9; drops.burst(u, FX + 0.05, 1.85, 0.55, 0.35, -5); }
      const close = t >= 3.05 && t < 4.5;
      if (close) cam(t, [FX + 0.06, 1.8, 3.9], [FX + 0.06, 1.62, 0], 35);
      else cam(t, [0.08, 1.8, 6.05], [0.08, 1.48, 0], 35, [[0, 0.05, 0.4], [1.45, 0.06, 0.3], [2.7, 0.07, 0.35], [5.6, 0.07, 0.35]]);
    } else if (t < 13.5) { // ================= Mom drives
      const bump = Math.sin(t * 2.4) * 0.006;
      car.visible = true; car.position.set(0, bump, 0); car.rotation.z = 0;
      mom.root.visible = true; driver(mom, bump);
      mom.joints.head.rotation.y = t < 10.6 ? -0.35 * Math.sin(Math.PI * seg(t, 7.3, 8.6)) : 0.5 * ease.inOut(seg(t, 10.6, 11.0)) * (1 - ease.inOut(seg(t, 11.9, 12.3)));
      mom.joints.head.rotation.x = 0.2 * ease.inOut(seg(t, 10.6, 11.0)) * (1 - ease.inOut(seg(t, 11.9, 12.3)));
      mom.setFace(t < 10.8 ? 'happy' : t < 12.1 ? 'shock' : 'love');
      cseat.position.set(FX, SY + bump, -0.02); seated(FX, SY + bump); blanket.visible = true;
      const nod = ease.inOut(seg(t, 9.5, 10.1));
      J.head.rotation.z = 0.2 * nod; J.head.rotation.x = 0.06 * nod + Math.sin((t - 9) * 2.6) * 0.025 * nod;
      arms(pal, -0.15, 0.1, -0.15, -0.1);
      pal.root.scale.set(1, 1 + Math.sin((t - 9) * 2.6) * 0.012 * nod, 1);
      mood(t, t < 9.4 ? 'happy' : t < 9.9 ? 'blank' : 'sleep');
      drool.visible = t > 10.7;
      if (t > 10.0) zs.forEach((z, i) => { const u = ((t - 10.0) * 0.55 + i / 3) % 1; z.visible = (t - 10.0) * 0.55 > i / 3; z.position.set(FX + 0.34 + u * 0.3 + Math.sin(u * 7) * 0.05, 2.0 + u * 0.5, 0.5); z.scale.setScalar(0.13 + u * 0.17); z.material.opacity = Math.sin(Math.PI * clamp01(u * 0.95 + 0.04)); });
      if (t > 9.5 && t < 12.4) { // the snail overtakes
        snail.visible = true; const x = lerp(-2.35, 2.55, seg(t, 9.5, 12.4)); snail.position.set(x, Math.abs(Math.sin(t * 5)) * 0.012, 1.55); snail.scale.set(0.62 * (1 + Math.sin(t * 9) * 0.035), 0.62, 0.62); stalks.forEach((s) => { s.rotation.set(0, 0, -0.12 * s.side + Math.sin(t * 5 + s.side) * 0.07); });
      }
      const u = ease.inOut(seg(t, 12.2, 12.6));
      cam(t, [lerp(0.08, FX + 0.12, u), lerp(1.8, 1.8, u), lerp(6.05, 4.1, u)], [lerp(0.08, FX + 0.12, u), lerp(1.42, 1.62, u), 0], 35);
    } else { // ================= Hussly drives
      const ride = t >= 16.7, jolt = ride ? Math.abs(Math.sin(t * 17)) * 0.035 : 0;
      const shot = t >= 18.35 && t < 19.65 ? 'dad' : 'snail';
      const sx = -0.08 + (t > 16.7 ? 0.1 * Math.exp(-(t - 16.7) * 4) * Math.sin((t - 16.7) * 20) : 0);
      snail.visible = true; snail.position.set(sx, jolt, 0); snail.scale.set(1 + (ride ? 0.05 : Math.sin(t * 5) * 0.012), ride ? 0.96 : 1, 1);
      const back = ease.inOut(seg(t, 16.2, 16.55));
      stalks.forEach((s) => { s.rotation.set(0, 0, -0.1 * s.side + back * (ride ? 0.95 + Math.sin(t * 23 + s.side) * 0.09 : 0.45)); }); lids.forEach((l) => { l.visible = back > 0.5; l.rotation.z = -0.45; });
      cseat.position.set(sx - 0.46, 1.24 + jolt, -0.02);
      hero.root.visible = true; upright(hero); { const k = hero.rig.scale.y; hero.root.position.set(sx + 0.27, 0.52 + jolt - 1.5 * k, 0.12); hero.root.rotation.y = 0.8; sitLegs(hero); }
      const tapU = t > 15.65 && t < 16.45 ? ease.inOut(seg(t, 15.65, 15.85)) * (1 - ease.inOut(seg(t, 16.3, 16.45))) : 0;
      const tapUp = (t > 15.9 ? Math.max(0, Math.sin(Math.PI * seg(t, 15.9, 16.2))) : 0) * 0.14;
      hero.root.updateMatrixWorld(true);
      { const L = hero.joints.leftArm, R = hero.joints.rightArm; arms(hero, -0.75, 0.15, -0.75, -0.15); const q = L.quaternion.clone(); if (tapU > 0) { H.reach(hero, 'left', V(sx + 0.85, 0.85 + jolt + tapUp, 0.4)); L.quaternion.slerpQuaternions(q, L.quaternion.clone(), tapU); } }
      hero.joints.head.rotation.y = -0.55 + 0.9 * ease.inOut(seg(t, 15.55, 15.8)) * (1 - ease.inOut(seg(t, 16.45, 16.65)));
      const hx = sx - 0.32, hy = 1.86 + jolt;
      if (!ride) {
        seated(sx - 0.46, 1.24 + jolt);
        const nap = ease.inOut(seg(t, 14.95, 15.45)), wake = ease.inOut(seg(t, 16.3, 16.5));
        arms(pal, lerp(-0.4, -2.9, nap * (1 - wake)), 0.45, lerp(-0.4, -2.9, nap * (1 - wake)), -0.45);
        J.head.rotation.z = 0.14 * nap * (1 - wake); J.head.rotation.y = t > 16.3 ? 0.4 * wake : 0;
        mood(t, t < 15.1 ? 'smug' : t < 16.3 ? 'sleep' : 'sus');
      } else {
        // he flies behind like a flag, both block hands on the top of the child seat
        const go = ease.out(seg(t, 16.7, 16.98)), w = Math.sin(t * 21);
        const loop = ease.inOut(seg(t, 21.0, 22.5));
        seated(sx - 0.46, 1.24 + jolt); arms(pal, lerp(-0.4, -2.95, go), lerp(0.45, 0.06, go), lerp(-0.4, -2.95, go), lerp(-0.45, -0.06, go));
        const from = H.hand(pal, 'left').add(H.hand(pal, 'right')).multiplyScalar(0.5); // where the hands are while still sitting
        upright(pal); sitLegs(pal); arms(pal, lerp(-0.4, -2.95, go), lerp(0.45, 0.06, go), lerp(-0.4, -2.95, go), lerp(-0.45, -0.06, go));
        pal.root.position.set(0, 0, 0); scene.add(pal.root); const l = H.hand(pal, 'left'), r = H.hand(pal, 'right'), mid = l.add(r).multiplyScalar(0.5);
        scene.add(pivot); pivot.add(pal.root); pal.root.position.set(-mid.x, -mid.y, -mid.z);
        const rz = lerp(0, -0.82 + Math.sin(t * 13) * 0.13, go);
        pivot.position.set(lerp(from.x, hx, go), lerp(from.y, hy, go) + Math.sin(t * 11) * 0.03 * go, lerp(from.z, -0.04, go)); pivot.rotation.set(0, 0, rz);
        sitLegs(pal, w, 0.45); pal.joints.leftLeg.rotation.x += 1.05 * go; pal.joints.rightLeg.rotation.x += 1.05 * go;
        if (loop > 0) { // lets go and tumbles exactly into the pose of the first frame
          scene.updateMatrixWorld(true); const c = pal.root.localToWorld(V(0, 3.5 * K, 0));
          const x = lerp(c.x, -0.7, loop), y = lerp(c.y, 2.18, loop) + Math.sin(Math.PI * loop) * 0.25;
          thrown(x, y, lerp(rz, 0.62 - Math.PI * 2, loop));
          arms(pal, lerp(-2.95, -0.5, loop), lerp(0.06, 2.3, loop), lerp(-2.95, -0.5, loop), lerp(-0.06, -2.3, loop)); sitLegs(pal, w, 0.35);
        }
        mood(t, t < 16.9 ? 'shock' : t < 19.6 ? 'terror' : 'scream');
        dp = 1; dpos = V(sx - 1.05, 0.04, 0.3); glint = 1; gpos = V(sx + 0.4, 1.75, 0.5);
      }
      if (t > 15.9 && t < 16.4) { star = 1; spos = V(sx + 0.72, 1.0 + jolt, 0.6); }
      if (shot === 'dad') { // Dad, very fast himself, is overtaken
        cseat.visible = false; car.visible = true; const bump = Math.sin(t * 31) * 0.01; car.position.set(-0.05, bump, -0.9); car.rotation.z = 0;
        dad.root.visible = true; driver(dad, bump); dad.root.position.x -= 0.05; dad.root.position.z -= 0.9; wheel.position.x -= 0.05; wheel.position.z -= 0.9;
        const look = ease.inOut(seg(t, 18.5, 18.72)); dad.joints.head.rotation.y = lerp(-0.5, 0.4, seg(t, 18.5, 18.85)) * look; dad.setFace(t < 18.65 ? 'joy' : 'shock');
        // the snail rushes past in front, then only Dad's face
        const u = seg(t, 18.35, 18.82), dx = lerp(-2.7, 3.6, u);
        for (const o of [snail, hero.root]) { o.position.x += dx - sx; o.position.z += 0.5; o.position.y -= 0.72; }
        pivot.position.x += dx - sx; pivot.position.z += 0.5; pivot.position.y -= 0.72;
        dpos = V(dx - 1.05, 0.04, 1.2); glint = 0;
        cam(t, [0.55, 1.95, 4.8], [0.55, 1.65, -0.9], 35, [[18.55, 0.07, 0.4]]);
      } else if (t >= 15.6 && t < 16.45) { const u = ease.inOut(seg(t, 15.6, 15.95)); cam(t, [lerp(0.16, 0.14, u), 1.85, lerp(7.1, 6.6, u)], [lerp(0.16, 0.14, u), 1.47, 0], 35); }
      else if (t >= 19.65 && t < 21.0) cam(t, [-0.17, 1.95, 5.6], [-0.17, 1.62, 0], 35, [[19.65, 0.04, 1.3]]);
      else { const u = ease.out(seg(t, 16.7, 17.0)); cam(t, [lerp(0.16, 0.05, u), 1.85, lerp(7.1, 7.3, u)], [lerp(0.16, 0.05, u), 1.5, 0], 35, [[16.7, 0.09, 0.5]]); }
    }
    dust.update(t * (dp ? 3 : 1), dpos.x, dpos.y, dpos.z, dp, 0.55, 0.3, 0.42);
    glints.update(t, gpos.x, gpos.y, gpos.z, 0.45, glint); stars.update(t, spos.x, spos.y, spos.z, t > 15.9 && t < 16.4 ? 0.18 : 0.45, star);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.5, 0.93], exposure: 1.02 };
}
