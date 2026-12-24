// "Kid's Christmas vs Adult's Christmas": four pairs, the same place seen twice (the little farmer enjoys, the grown farmer does the work).
// Last: the label flips to "Kid's Christmas" again, and it is the tired grown farmer on the little sled, Hussly calmly pulling.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const home = H.living({ wall: '#e9cfa6' }), snow = H.yard(), kitchen = H.kitchen();

  const dad = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(dad.root); dad.fork.visible = false;
  const kid = createFarmer(avatarKit, THREE, RoundedBoxGeometry, { name: 'little' }); scene.add(kid.root); kid.fork.visible = false; kid.root.scale.setScalar(0.7); kid.joints.head.scale.setScalar(1.18); // a child: small body, big head
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  const std = H.std, put = H.put, box = H.box;
  const red = std('#d8342f', { roughness: 0.45 }), green = std('#2f8a47', { roughness: 0.8 }), gold = std('#ffcc3d', { metalness: 0.5, roughness: 0.3, emissive: '#c88a10', emissiveIntensity: 0.3 }), white = std('#f8f6f0'), woodM = H.mats.wood, dark = H.mats.darkWood, steel = H.mats.steel;
  const cyl = (p, r, h, m, x, y, z, rx = 0, rz = 0, r2 = r) => { const o = put(p, new THREE.CylinderGeometry(r, r2, h, 20), m, x, y, z); o.rotation.set(rx, 0, rz); return o; };
  const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(p, new THREE.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const present = (p, w, h, d, col, x, y, z, ry = 0) => { const g = H.group(p); g.position.set(x, y, z); g.rotation.y = ry; put(g, box(w, h, d, 0.025), std(col, { roughness: 0.5 }), 0, h / 2, 0); put(g, box(w * 0.16, h + 0.012, d + 0.012, 0.005), gold, 0, h / 2, 0); put(g, box(w + 0.012, h + 0.012, d * 0.16, 0.005), gold, 0, h / 2, 0); for (const s of [-1, 1]) put(g, new THREE.TorusGeometry(w * 0.11, 0.018, 8, 20), gold, s * w * 0.1, h + 0.035, 0).rotation.z = s * 0.7; return g; };

  // ---------- living room: tree, presents, night window, the 5:00 clock ----------
  const tree = H.group(home.group); tree.position.set(-0.82, 0, -0.9);
  cyl(tree, 0.09, 0.3, dark, 0, 0.15, 0);
  for (let i = 0; i < 4; i++) put(tree, new THREE.ConeGeometry(0.66 - i * 0.12, 0.62, 18), green, 0, 0.55 + i * 0.38, 0);
  const lights = [];
  for (let i = 0; i < 30; i++) { const u = i / 30, a = i * 2.4, y = 0.36 + u * 1.55, lvl = Math.min(3, Math.floor((y - 0.24) / 0.38)), base = 0.24 + lvl * 0.38, r = (0.66 - lvl * 0.12) * (1 - (y - base) / 0.62) + 0.015; const m = std(['#ff4040', '#ffd23c', '#4fb4ff', '#ff8ad0'][i % 4], { emissive: ['#ff2020', '#ffb000', '#2090ff', '#ff50b0'][i % 4], emissiveIntensity: 0.8 }); ball(tree, 0.035, m, Math.cos(a) * r, y, Math.sin(a) * r); lights.push(m); }
  const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.07 : 0.17, a = Math.PI / 2 + i * Math.PI / 5; starShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  put(tree, new THREE.ExtrudeGeometry(starShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 }), gold, 0, 2.11, -0.02);
  present(home.group, 0.34, 0.26, 0.3, '#d8342f', -1.05, 0, -0.2, 0.3); present(home.group, 0.26, 0.36, 0.24, '#3a7bd5', -0.68, 0, -0.34, -0.2);
  const night = H.group(home.group);
  put(night, new THREE.PlaneGeometry(1.5, 1.3), new THREE.MeshBasicMaterial({ map: H.tex(256, 224, (g, w, h) => { g.fillStyle = '#132254'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(70, 66, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { g.beginPath(); g.arc((i * 89) % w, (i * 53 + i * i * 7) % h, 1.5 + (i % 3), 0, 7); g.fill(); } }) }), 1.5, 1.9, -2.268);
  const clock = H.group(home.group); clock.position.set(0.5, 1.93, -1.2);
  put(clock, box(0.8, 0.4, 0.12, 0.08), red, 0, 0, 0);
  const ct = H.tex(384, 176, (g, w, h) => { g.fillStyle = '#14151c'; g.fillRect(0, 0, w, h); g.fillStyle = '#7dff8a'; g.font = '900 130px Fredoka, Arial Rounded MT Bold, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('5:00', w / 2, h / 2 + 8); });
  put(clock, new THREE.PlaneGeometry(0.68, 0.31), new THREE.MeshBasicMaterial({ map: ct, toneMapped: false }), 0, 0, 0.064).castShadow = false;
  for (const s of [-1, 1]) { ball(clock, 0.085, gold, s * 0.27, 0.24, 0); cyl(clock, 0.012, 0.6, dark, s * 0.3, -0.5, 0); }

  // half-built rocking horse (adult, 5 AM)
  const build = H.group(home.group);
  const horse = H.group(build); horse.position.set(0.22, 0, 0.78); horse.rotation.y = -0.35;
  for (const z of [-0.1, 0.1]) { const r = put(horse, new THREE.TorusGeometry(0.4, 0.028, 8, 32, 1.5), red, 0, 0.43, z); r.rotation.z = -Math.PI / 2 - 0.75; }
  for (const x of [-0.15, 0.15]) cyl(horse, 0.028, 0.24, woodM, x, 0.18, 0.1, 0, x > 0 ? -0.15 : 0.15);
  put(horse, box(0.46, 0.17, 0.2, 0.07), woodM, 0, 0.36, 0);
  const neck = put(horse, box(0.13, 0.27, 0.14, 0.05), woodM, 0.2, 0.52, 0); neck.rotation.z = -0.4;
  put(horse, box(0.24, 0.13, 0.13, 0.05), woodM, 0.31, 0.65, 0); ball(horse, 0.018, H.mats.black, 0.34, 0.68, 0.07);
  for (const s of [-1, 1]) put(horse, new THREE.ConeGeometry(0.03, 0.09, 8), woodM, 0.25, 0.74, s * 0.04);
  for (let i = 0; i < 4; i++) ball(horse, 0.04, red, 0.12 + i * 0.022, 0.65 - i * 0.065, 0);
  for (let i = 0; i < 9; i++) { const x = -0.55 + ((i * 37) % 100) / 100 * 0.65, z = 0.95 + ((i * 53) % 30) / 100; cyl(build, 0.012, 0.09, steel, x, 0.035, z, Math.PI / 2, i); }
  const sheet = put(build, box(0.34, 0.006, 0.26, 0.002), white, -0.5, 0.03, 0.9); sheet.rotation.y = 0.4;
  for (let i = 0; i < 4; i++) put(build, box(0.2, 0.004, 0.018, 0.001), std('#4a5a8a'), -0.5, 0.036, 0.82 + i * 0.05).rotation.y = 0.4;
  const spare = H.group(build); cyl(spare, 0.065, 0.035, steel, 0, 0.07, 0); put(spare, box(0.085, 0.012, 0.018, 0.004), H.mats.black, 0, 0.09, 0); cyl(spare, 0.026, 0.15, steel, 0, -0.02, 0, 0, 0, 0.012); for (let i = 0; i < 4; i++) put(spare, new THREE.TorusGeometry(0.026 - i * 0.003, 0.006, 6, 16), steel, 0, 0.03 - i * 0.03, 0).rotation.x = Math.PI / 2;
  const driver = H.group(build); cyl(driver, 0.035, 0.14, std('#f2b53c'), 0, 0, 0); cyl(driver, 0.011, 0.2, steel, 0, 0.16, 0);

  // present: giant teddy under flying paper (kid)
  const gift = H.group(home.group);
  const teddy = H.group(gift); teddy.position.set(0.3, 0, 0.3);
  const fur = std('#b97a3e', { roughness: 1 }), muz = std('#f0d3a6', { roughness: 1 });
  ball(teddy, 0.27, fur, 0, 0.33, 0, 1, 1.15, 0.9); ball(teddy, 0.23, fur, 0, 0.8, 0.02); ball(teddy, 0.1, muz, 0, 0.74, 0.22, 1.1, 0.85, 0.8); ball(teddy, 0.035, H.mats.black, 0, 0.78, 0.31);
  for (const s of [-1, 1]) { ball(teddy, 0.095, fur, s * 0.18, 0.99, 0); ball(teddy, 0.05, muz, s * 0.18, 0.99, 0.07); ball(teddy, 0.026, H.mats.black, s * 0.085, 0.86, 0.22); ball(teddy, 0.1, fur, s * 0.28, 0.43, 0.08, 0.9, 1.6, 0.9).rotation.z = s * 0.5; ball(teddy, 0.13, fur, s * 0.19, 0.11, 0.17, 1, 0.9, 1.3); ball(teddy, 0.07, muz, s * 0.19, 0.11, 0.33, 1, 1, 0.4); }
  put(teddy, box(0.34, 0.075, 0.1, 0.03), red, 0, 0.6, 0.2); for (const s of [-1, 1]) put(teddy, new THREE.ConeGeometry(0.07, 0.14, 12), red, s * 0.08, 0.6, 0.27).rotation.z = s * Math.PI / 2;
  const wrap = std('#2f9a57', { roughness: 0.4, side: THREE.DoubleSide }), wrapBox = H.group(gift); wrapBox.position.set(0.3, 0, 0.3);
  put(wrapBox, box(0.72, 1.06, 0.6, 0.04), wrap, 0, 0.53, 0); put(wrapBox, box(0.12, 1.075, 0.615, 0.01), gold, 0, 0.53, 0); put(wrapBox, box(0.735, 0.12, 0.615, 0.01), gold, 0, 0.6, 0);
  const scraps = Array.from({ length: 30 }, (_, i) => { const o = put(gift, new THREE.PlaneGeometry(0.12 + (i % 4) * 0.035, 0.1 + (i % 3) * 0.04), i % 5 === 0 ? std('#ffcc3d', { side: THREE.DoubleSide }) : wrap, 0, 0, 0); return o; });

  // socks (adult)
  const sockM = std('#e23b34', { roughness: 0.95 });
  const sock = (p = scene) => { const g = H.group(p); put(g, new THREE.CapsuleGeometry(0.052, 0.18, 6, 14), sockM, 0, 0, 0); put(g, new THREE.CapsuleGeometry(0.052, 0.09, 6, 14), sockM, 0.055, -0.12, 0).rotation.z = Math.PI / 2; cyl(g, 0.06, 0.06, white, 0, 0.14, 0); for (const y of [0.06, -0.02]) put(g, new THREE.TorusGeometry(0.053, 0.011, 8, 20), white, 0, y, 0).rotation.x = Math.PI / 2; ball(g, 0.054, green, 0.12, -0.12, 0); return g; };
  const sockA = sock(), sockB = sock(), flag = sock();
  const smallBox = H.group(home.group); put(smallBox, box(0.34, 0.11, 0.24, 0.02), std('#3a7bd5'), 0, 0, 0); put(smallBox, box(0.36, 0.035, 0.26, 0.01), gold, 0, -0.04, 0); put(smallBox, box(0.3, 0.02, 0.2, 0.005), white, 0, 0.06, 0);

  // ---------- snow yard ----------
  const snowT = H.tex(256, 256, (g, w) => { g.fillStyle = '#e9f1fb'; g.fillRect(0, 0, w, w); for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.8)' : 'rgba(150,180,220,.22)'; g.beginPath(); g.arc((i * 97.7) % w, (i * 41.3 + i * i * 0.53) % w, 1 + (i % 6), 0, 7); g.fill(); } }, [30, 30]);
  const snowM = std('#ffffff', { map: snowT, roughness: 0.9 }), packM = std('#f4f8ff', { roughness: 0.85 });
  snow.group.traverse((o) => { if (!o.isMesh) return; if (o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 120) o.material = snowM; else if (o.material.color?.getHexString() === 'f4f1ea') o.material = std('#b0683c'); });
  snow.light.set(0.78);
  // pines and drifts that rush past in the last shot
  const scroll = H.group(snow.group);
  const movers = Array.from({ length: 14 }, (_, i) => { const g = H.group(scroll); const near = i % 2 === 0; if (near) { ball(g, 0.3, packM, 0, 0, 0, 1.4, 0.5, 1); ball(g, 0.18, packM, 0.3, 0.02, 0.1, 1, 0.6, 1); } else { cyl(g, 0.08, 0.4, dark, 0, 0.2, 0); for (let k = 0; k < 3; k++) { put(g, new THREE.ConeGeometry(0.55 - k * 0.12, 0.6, 12), green, 0, 0.6 + k * 0.38, 0); put(g, new THREE.ConeGeometry(0.28 - k * 0.06, 0.24, 12), packM, 0, 0.8 + k * 0.38, 0); } } return { g, x: i * 0.95 - 6, z: near ? -1.2 - (i % 4) * 0.3 : -2.6 - (i % 3) * 0.35 }; });
  const flakeM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const flakes = Array.from({ length: 110 }, (_, i) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.008 + (i % 4) * 0.003, 6, 5), flakeM); snow.group.add(o); return o; });
  const sled = H.group(snow.group);
  for (const z of [-0.19, 0.19]) { put(sled, box(0.82, 0.04, 0.05, 0.018), gold, 0, 0.03, z); const tip = put(sled, new THREE.TorusGeometry(0.1, 0.022, 8, 20, 2.3), gold, 0.4, 0.125, z); tip.rotation.z = -Math.PI / 2; for (const x of [-0.28, 0.24]) cyl(sled, 0.022, 0.14, dark, x, 0.11, z); }
  for (const z of [-0.14, 0, 0.14]) put(sled, box(0.76, 0.045, 0.12, 0.018), red, -0.02, 0.19, z);
  const rope = (p) => { const o = put(p, new THREE.CylinderGeometry(0.014, 0.014, 1, 8), std('#8a5a2a'), 0, 0, 0); return o; };
  const line = rope(snow.group);
  const link = (o, a, b) => { const d = b.clone().sub(a); o.visible = true; o.position.copy(a).addScaledVector(d, 0.5); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const shovel = H.group(snow.group);
  cyl(shovel, 0.028, 0.8, woodM, 0, 0.4, 0); put(shovel, box(0.2, 0.05, 0.05, 0.02), dark, 0, 0.82, 0);
  put(shovel, box(0.34, 0.3, 0.05, 0.02), red, 0, -0.12, 0); for (const s of [-1, 1]) put(shovel, box(0.04, 0.3, 0.09, 0.012), red, s * 0.17, -0.12, 0.03);
  const load = ball(shovel, 0.14, packM, 0, -0.14, 0.09, 1.1, 0.9, 0.6);
  const pile = H.group(snow.group); for (const [x, y, z, r] of [[0, 0.1, 0, 0.42], [0.3, 0.05, 0.15, 0.3], [-0.2, 0.05, 0.25, 0.25], [0.08, 0.4, 0, 0.26], [0.04, 0.6, 0.02, 0.14]]) ball(pile, r, packM, x, y, z, 1.1, 0.85, 1);
  const spray = H.bits(34, '#ffffff', 0.03), puffs = H.puffs(16, '#ffffff');

  // ---------- kitchen: dinner table, then the mountain of plates ----------
  const TOP = 0.66, TZ = 0.8; H.table({ x: 0, y: TOP, z: TZ, w: 1.9, d: 0.62 }, kitchen.group);
  const plate = (p, x, y, z, r = 0.17) => { const g = H.group(p); g.position.set(x, y, z); cyl(g, r, 0.024, white, 0, 0, 0, 0, 0, r * 0.75); put(g, new THREE.TorusGeometry(r * 0.96, 0.009, 8, 40), std('#4f7fd0'), 0, 0.013, 0).rotation.x = Math.PI / 2; return g; };
  const dinner = H.group(kitchen.group);
  const roast = std('#b5661f', { roughness: 0.35 });
  plate(dinner, 0.26, TOP + 0.012, TZ + 0.04, 0.26); ball(dinner, 0.15, roast, 0.26, TOP + 0.12, TZ + 0.04, 1.25, 0.8, 1);
  for (const s of [-1, 1]) { const l = put(dinner, new THREE.CapsuleGeometry(0.045, 0.1, 6, 12), roast, 0.26 + s * 0.15, TOP + 0.17, TZ + 0.1); l.rotation.z = -s * 0.7; ball(dinner, 0.03, white, 0.26 + s * 0.215, TOP + 0.245, TZ + 0.1); }
  for (let i = 0; i < 7; i++) ball(dinner, 0.038, i % 2 ? green : std('#e0742a'), 0.26 + Math.cos(i * 0.9) * 0.21, TOP + 0.055, TZ + 0.04 + Math.sin(i * 0.9) * 0.16);
  cyl(dinner, 0.06, 0.15, std('#d8342f', { roughness: 0.2 }), -0.42, TOP + 0.075, TZ);
  cyl(dinner, 0.035, 0.22, white, 0.68, TOP + 0.11, TZ - 0.1); ball(dinner, 0.03, std('#ffd060', { emissive: '#ff9020', emissiveIntensity: 2 }), 0.68, TOP + 0.26, TZ - 0.1, 0.8, 1.5, 0.8);
  const leg = H.group(dinner); put(leg, new THREE.CapsuleGeometry(0.062, 0.07, 6, 14), roast, 0, 0, 0); cyl(leg, 0.018, 0.1, white, 0, -0.13, 0); ball(leg, 0.03, white, 0, -0.18, 0);
  const dishes = H.group(kitchen.group);
  const stack = [[0.4, 17], [0.68, 11], [-0.6, 8]].map(([x, n], k) => Array.from({ length: n }, (_, i) => { const p = plate(dishes, x + Math.sin(i * 1.7 + k) * 0.022, TOP + 0.015 + i * 0.037, TZ - 0.06, 0.15 - k * 0.008); if (i % 2) ball(p, 0.03, std('#a9702e'), 0.11, 0.016, 0.07, 1.4, 0.35, 1); return p; }));
  cyl(dishes, 0.23, 0.15, std('#4f9fd8', { roughness: 0.3 }), -0.14, TOP + 0.075, TZ + 0.06, 0, 0, 0.19);
  const foam = std('#ffffff', { roughness: 0.25, emissive: '#cfe8ff', emissiveIntensity: 0.25 });
  for (let i = 0; i < 16; i++) ball(dishes, 0.05 + (i % 3) * 0.015, foam, -0.14 + Math.cos(i * 2.4) * 0.17 * ((i % 5) / 5 + 0.3), TOP + 0.155 + (i % 4) * 0.008, TZ + 0.06 + Math.sin(i * 2.4) * 0.14);
  const washing = plate(dishes, 0, 0, 0, 0.16), sponge = put(dishes, box(0.12, 0.07, 0.07, 0.025), std('#ffd83c', { roughness: 1 }));
  const bubbles = Array.from({ length: 12 }, (_, i) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.01, 14, 10), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.6, roughness: 0.1, emissive: '#9fd0ff', emissiveIntensity: 0.4 })); dishes.add(o); return o; });
  const onFace = (x, y, r) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), foam); o.position.set(x, y, 0.64); o.scale.z = 0.5; dad.parts.head.add(o); return o; };
  const chinFoam = [onFace(0.0, -0.55, 0.13), onFace(0.17, -0.52, 0.1), onFace(-0.17, -0.5, 0.09), onFace(0.45, -0.18, 0.07)];
  const hatFoam = ball(dad.hat, 0.2, foam, 0.55, 0.78, 0.5, 1.2, 0.8, 1);

  const crumbs = H.bits(12, '#c8802f', 0.018), stars = H.sparkles(10);
  const face = new THREE.PointLight('#ffd8ae', 0, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0007 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.rotation.order = 'XYZ'; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = y < 0.05; a.applyIdleBreathing(0, 1); };
  const lips = callMouth(timings);
  const mood = (a, t, f) => a.setFace(talkFace(f, lips(t)));
  const D = 1.85;

  function update(t) {
    Object.assign(post, { flash: 0 });
    const k = t < 8 * D ? Math.floor(t / D) : 8, s = t - k * D;
    home.group.visible = [0, 1, 6, 7].includes(k); snow.group.visible = [2, 3, 8].includes(k); kitchen.group.visible = k === 4 || k === 5;
    night.visible = clock.visible = k < 2; sled.scale.setScalar(1); build.visible = k === 1; gift.visible = k === 6; smallBox.visible = false; dinner.visible = k === 4; dishes.visible = k === 5;
    dad.root.visible = kid.root.visible = hero.root.visible = false; sockA.visible = sockB.visible = flag.visible = false;
    chinFoam.forEach((o) => { o.visible = k === 5; }); hatFoam.visible = k === 5;
    shovel.visible = pile.visible = k === 3; line.visible = false; scroll.visible = k === 8;
    spray.burst(-1, 0, 0, 0); crumbs.burst(-1, 0, 0, 0); puffs.update(t, 0, 0, 0, 0); stars.update(t, 0, 0, 0, 0.5, 0);
    lights.forEach((m, i) => { m.emissiveIntensity = 0.5 + 0.7 * Math.max(0, Math.sin(t * 5 + i * 1.7)); });
    face.position.set(0.3, 1.5, 2.2); face.intensity = 2.6;
    flakes.forEach((o, i) => { const u = (((i * 0.618) % 1) - t * (0.22 + (i % 5) * 0.03)) % 1; o.position.set((((i * 0.381) % 1) - 0.5) * 6 - (k === 8 ? ((t * 2.5 + i) % 1) : 0), (u + 1) % 1 * 3.2, -2.5 + ((i * 0.754) % 1) * 4); });
    const J = dad.joints, Q = kid.joints;

    if (k === 0) { // ---- KID 5 AM: jumps for joy
      const hop = Math.abs(Math.sin((t * 1.9 + 0.25) * Math.PI)), x = 0.14;
      stand(kid, x, hop * 0.22, 0.5, -0.08);
      const w = Math.sin(t * 14) * 0.05;
      H.reach(kid, 'left', V(x + 0.42 + w, 1.35 + hop * 0.22, 0.6)); H.reach(kid, 'right', V(x - 0.42 + w, 1.35 + hop * 0.22, 0.6));
      Q.leftLeg.rotation.z = 0.2 * hop; Q.rightLeg.rotation.z = -0.2 * hop; Q.head.rotation.z = Math.sin(t * 7) * 0.08; mood(kid, t, 'joy');
      cam(t, mix([0.04, 1.3, 4.6], [0.04, 1.28, 4.3], s / D), [0.02, 1.08, 0]);
    } else if (k === 1) { // ---- ADULT 5 AM: still building
      stand(dad, -0.22, 0, 0.2, 0.1); H.sit(dad, -0.22, 0.06, 0.2, 0.1, 0.34);
      const look = ease.inOut(seg(s, 0.45, 0.75));
      H.reach(dad, 'left', V(0.2, lerp(0.5, 0.9, look), lerp(0.75, 0.72, look))); H.reach(dad, 'right', V(-0.55, 0.45 + Math.sin(s * 9) * 0.02 * (1 - look), 0.65));
      const l = H.hand(dad, 'left'); spare.position.set(l.x + 0.02, l.y + 0.09, l.z + 0.08); spare.rotation.set(0.5, 0, -0.35 + Math.sin(s * 3) * 0.08);
      const r = H.hand(dad, 'right'); driver.position.set(r.x, r.y + 0.04, r.z + 0.08); driver.rotation.z = -0.5;
      J.torso.rotation.x = 0.08 * (1 - look); J.head.rotation.x = lerp(0.3, 0.02, look); J.head.rotation.z = -0.12 + Math.sin(s * 2.2) * 0.04; J.head.rotation.y = 0.14 * (1 - look);
      mood(dad, t, s < 0.55 ? 'deadpan' : 'sad');
      face.position.set(-0.3, 1.2, 2.2); face.intensity = 2.8;
      cam(t, mix([0.02, 1.45, 4.95], [0.02, 1.4, 4.65], s / D), [0.0, 1.03, 0]);
    } else if (k === 2) { // ---- KID: the sled ride
      const x = lerp(-0.34, 0.26, s / D), bump = Math.abs(Math.sin(s * 8)) * 0.045;
      sled.position.set(x, bump, 0.5); sled.rotation.set(0, -0.18, Math.sin(s * 8) * 0.04);
      stand(kid, x - 0.05, 0, 0.5); H.sit(kid, x - 0.05, 0.215 + bump, 0.5, 0.62, 0.14);
      H.reach(kid, 'left', V(x + 0.46, 1.04 + Math.sin(s * 13) * 0.05, 0.6)); H.reach(kid, 'right', V(x - 0.52, 1.04 - Math.sin(s * 13) * 0.05, 0.6));
      Q.head.rotation.z = Math.sin(s * 7) * 0.1; mood(kid, t, 'joy');
      link(line, V(x + 0.44, 0.17 + bump, 0.52), V(x + 1.9, 0.6, 0.6));
      puffs.update(t * 2, x - 0.45, 0.04, 0.55, 0.9, 0.3, 0.14, 0.26);
      cam(t, [0, 1.6, 4.55], [0, 0.78, 0.3]);
    } else if (k === 3) { // ---- ADULT: shovels, the sled waits
      sled.position.set(-0.57, 0.43, 0.2); sled.rotation.set(0.5, 0.35, 1.45); // stood up, waiting
      pile.position.set(0.55, 0, 0.15); pile.scale.setScalar(0.95);
      stand(dad, -0.08, 0, 0.35, 0.25);
      const lift = ease.inOut(seg(s, 0.2, 0.7)), toss = seg(s, 0.75, 1.0), ache = ease.inOut(seg(s, 1.05, 1.3));
      const bend = lerp(0.34, 0.1, lift) - 0.26 * ache; J.torso.rotation.x = bend; J.head.rotation.x = lerp(0.05, -0.05, ache); J.head.rotation.z = ache * 0.14;
      const lo = V(0.32, 0.17, 0.82), hi = V(0.46, 0.66, 0.8), rest = V(0.4, 0.14, 0.72);
      const blade = lo.clone().lerp(hi, lift).lerp(rest, ache), grip = V(-0.3, lerp(0.74, 0.96, lift), 0.68).lerp(V(0.2, 0.9, 0.6), ache);
      const d = grip.clone().sub(blade).normalize();
      shovel.position.copy(blade).addScaledVector(d, 0.14); shovel.quaternion.setFromUnitVectors(V(0, 1, 0), d); load.visible = s < 0.75;
      H.reach(dad, 'left', blade.clone().addScaledVector(d, 0.5));
      if (ache > 0) H.reach(dad, 'right', V(-0.62, 0.9, 0.3).lerp(V(-0.34, 0.75, 0.02), ache)); else H.reach(dad, 'right', blade.clone().addScaledVector(d, 0.82));
      if (toss > 0) spray.burst(s - 0.75, hi.x, hi.y, hi.z, 0.45);
      mood(dad, t, s < 1.05 ? 'deadpan' : 'pain');
      cam(t, [0, 1.62, 4.95], [0.0, 1.11, 0.2], 36, [[k * D + 1.1, 0.02, 0.35]]);
    } else if (k === 4) { // ---- KID: the dinner
      stand(kid, -0.13, 0, 0.3); H.sit(kid, -0.13, 0.56, 0.3, 0.06);
      const bite = seg(s, 0.15, 0.4) * (1 - seg(s, 0.55, 0.8)), mo = H.mouthOf(kid);
      const at = V(-0.4, 1.0, 0.72).lerp(V(mo.x - 0.11, mo.y - 0.04, mo.z + 0.1), ease.inOut(bite));
      H.reach(kid, 'right', V(at.x - 0.08, at.y - 0.11, at.z)); leg.position.copy(at); leg.rotation.z = -0.65;
      H.reach(kid, 'left', V(0.08, TOP + 0.04, 0.62));
      if (s > 0.4) crumbs.burst(s - 0.4, mo.x, mo.y, mo.z + 0.05, 0.25, TOP);
      if (s > 0.55) { Q.head.rotation.x = Math.sin((s - 0.55) * 20) * 0.05; Q.head.rotation.z = Math.sin((s - 0.55) * 6) * 0.14; }
      mood(kid, t, s < 0.42 ? 'joy' : 'love'); if (s > 0.8) stars.update(t, -0.13, 1.3, 0.8, 0.36, 1);
      cam(t, mix([0, 1.6, 3.85], [-0.02, 1.56, 3.65], s / D), [0.0, 1.07, 0.4]);
    } else if (k === 5) { // ---- ADULT: the plates
      stand(dad, -0.14, 0, 0.18, 0.04);
      const c = s * 11, at = V(-0.14, 0.98, 0.72);
      washing.position.copy(at); washing.rotation.set(1.3, 0, 0.1);
      H.reach(dad, 'left', V(at.x + 0.19, at.y - 0.02, at.z)); const sp = V(at.x - 0.05 + Math.cos(c) * 0.06, at.y + Math.sin(c) * 0.06, at.z + 0.06); sponge.position.copy(sp); H.reach(dad, 'right', V(sp.x - 0.08, sp.y - 0.03, sp.z));
      J.head.rotation.x = 0.1 - 0.1 * seg(s, 0.6, 0.9); J.head.rotation.y = 0.45 * ease.inOut(seg(s, 0.45, 0.7)) * (1 - ease.inOut(seg(s, 1.15, 1.4)));
      stack[0].forEach((p, i) => { p.position.x = 0.4 + Math.sin(i * 1.7) * 0.022 + Math.sin(t * 5) * 0.05 * (i / 17) ** 2; });
      bubbles.forEach((o, i) => { const u = (s * 0.55 + i * 0.083) % 1; o.position.set(-0.14 + Math.sin(i * 2.4) * 0.34, TOP + 0.2 + u * 0.75, 0.9 + Math.cos(i * 1.9) * 0.08); o.visible = !(Math.abs(o.position.x + 0.14) < 0.22 && o.position.y > 1.15); });
      mood(dad, t, s < 0.5 ? 'deadpan' : 'sad');
      cam(t, mix([0, 1.68, 4.6], [0, 1.64, 4.35], s / D), [0.0, 1.29, 0.4]);
    } else if (k === 6) { // ---- KID: one rip and a giant teddy
      const R = 0.32, open = s > R;
      wrapBox.visible = !open; teddy.visible = open;
      const x = open ? lerp(-0.34, -0.13, ease.out(seg(s, 0.75, 1.1))) : -0.34;
      stand(kid, x, open ? Math.abs(Math.sin(seg(s, R, R + 0.6) * Math.PI * 2)) * 0.12 : 0, open ? lerp(0.6, 0.55, seg(s, 0.75, 1.1)) : 0.65, open ? 0.12 : 0.55);
      if (!open) { H.reach(kid, 'left', V(0.0, 0.85 - s, 0.66)); H.reach(kid, 'right', V(-0.1, 0.75 - s * 0.8, 0.8)); }
      else if (s < 0.9) { H.reach(kid, 'left', V(x + 0.4, 1.34, 0.6)); H.reach(kid, 'right', V(x - 0.4, 1.34, 0.6)); }
      else { H.reach(kid, 'left', V(0.34, 0.5, 0.55)); H.reach(kid, 'right', V(x - 0.1, 0.6, 0.75)); Q.head.rotation.z = -0.2 * seg(s, 0.9, 1.2); }
      teddy.scale.setScalar(open ? 1 + 0.12 * Math.sin(seg(s, R, R + 0.35) * Math.PI) : 1);
      scraps.forEach((o, i) => { const d = s - R; o.visible = d >= 0; if (d < 0) return; const a = i * 2.4; o.position.set(0.3 + Math.cos(a) * (0.2 + d * (0.5 + (i % 4) * 0.2)), Math.max(0.03, 0.3 + (i % 7) * 0.12 + d * (1.2 - (i % 3) * 0.3) - 1.4 * d * d), 0.55 + Math.sin(a) * 0.3 + d * 0.15); o.rotation.set(d * 6 + i, d * 4 * (i % 2 ? 1 : -1), i); if (o.position.y <= 0.031) o.rotation.set(-Math.PI / 2, 0, i); });
      post.flash = 0.25 * seg(s, R, R + 0.05) * (1 - seg(s, R + 0.05, R + 0.25));
      mood(kid, t, !open ? 'grin' : s < 0.9 ? 'joy' : 'love'); if (open) stars.update(t, 0.3, 0.85, 0.75, 0.5, 1 - seg(s, 1.4, 1.8));
      cam(t, mix([0.02, 1.3, 4.3], [0.02, 1.26, 4.1], s / D), [0.0, 0.84, 0.3], 36, [[k * D + R, 0.035, 0.35]]);
    } else if (k === 7) { // ---- ADULT: socks, true happiness
      stand(dad, 0, 0, 0.2); H.sit(dad, 0, 0.3, 0.2, 0, 0.3);
      const up = ease.back(seg(s, 0.15, 0.5), 1.3), hug = ease.inOut(seg(s, 1.0, 1.3));
      smallBox.visible = true; smallBox.position.set(0, lerp(0.42, 0.3, up), 0.85);
      const L = V(0.18, 0.55, 0.85).lerp(V(0.45, 1.02, 0.75), up).lerp(V(0.36, 1.03, 0.65), hug), Rr = V(-0.18, 0.55, 0.85).lerp(V(-0.45, 1.02, 0.75), up).lerp(V(-0.36, 1.03, 0.65), hug);
      H.reach(dad, 'left', L); H.reach(dad, 'right', Rr);
      for (const [o, side, q] of [[sockA, 'left', 1], [sockB, 'right', -1]]) { const h = H.hand(dad, side); o.visible = true; o.position.set(h.x, h.y + 0.03, h.z + 0.09); o.rotation.set(0, q > 0 ? 0 : Math.PI, 0.15 * q); o.scale.setScalar(1.15); }
      J.head.rotation.z = hug * (0.14 + Math.sin((s - 1) * 6) * 0.05);
      mood(dad, t, s < 0.25 ? 'blank' : s < 0.5 ? 'shock' : 'love'); if (s > 0.6) stars.update(t, 0, 1.15, 0.9, 0.55, 1);
      cam(t, mix([0.0, 1.42, 4.2], [0.0, 1.38, 3.85], s / D), [0.0, 0.93, 0.2]);
    } else { // ---- "Kid's Christmas" again: the grown farmer on the little sled, Hussly pulls
      const u = ease.out(seg(s, 0, 0.55)), pan = ease.inOut(seg(s, 0.95, 1.8));
      const bump = Math.abs(Math.sin(s * 8)) * 0.045, x = lerp(-1.5, -0.3, u);
      sled.position.set(x + 0.14, bump, 0.47); sled.rotation.set(0, -0.3, Math.sin(s * 8) * 0.04); sled.scale.setScalar(1.18);
      stand(dad, x - 0.08, 0, 0.45); H.sit(dad, x - 0.08, 0.215 + bump, 0.45, 0.66, 0.16);
      H.reach(dad, 'right', V(x - 0.66, 1.3 + Math.sin(s * 11) * 0.05, 0.42));
      const wave = H.reach(dad, 'left', V(x + 0.52 + Math.sin(s * 9) * 0.07, 1.42 + Math.sin(s * 11 + 1) * 0.04, 0.1));
      flag.visible = true; flag.position.set(wave.x + 0.02, wave.y + 0.1, wave.z + 0.05); flag.rotation.set(0, 0, -0.9 + Math.sin(s * 14) * 0.25);
      J.head.rotation.z = Math.sin(s * 6) * 0.09; mood(dad, t, 'joy');
      const hx = lerp(1.9, 0.66, ease.out(seg(s, 0.1, 1.2)));
      stand(hero, hx, 0, 0.5); hero.walkAlongPath(t, 14, 24, [hx - 0.001, 0.5], [hx + 0.001, 0.5], { groundY: 0, endYaw: 0.75, amplitude: 0.01 });
      hero.root.position.set(hx, 0, 0.5); hero.root.rotation.set(0, 0.75, 0);
      const step = Math.sin(t * 5.5) * 0.42; hero.joints.leftLeg.rotation.x = step; hero.joints.rightLeg.rotation.x = -step; hero.joints.rightArm.rotation.x = step * 0.6;
      const hh = H.reach(hero, 'left', V(hx - 0.1, 0.6, 0.15));
      link(line, V(x + 0.63, 0.19 + bump, 0.64), hh);
      hero.joints.head.rotation.y = -0.6 * ease.inOut(seg(s, 2.5, 2.9)) * (1 - ease.inOut(seg(s, 3.7, 4.1)));
      movers.forEach((m) => { m.g.position.set(((((m.x - t * 3.4) % 13.3) + 13.3) % 13.3) - 6.6, 0, m.z); });
      puffs.update(t * 2.2, x - 0.5, 0.05, 0.5, 1, 0.45, 0.18, 0.34);
      if (s > 0.55) spray.burst((s - 0.55) % 0.7, x - 0.45, 0.08, 0.5, 0.35);
      face.position.set(0.1, 1.5, 2.4); face.intensity = 2.4;
      cam(t, mix([x, 1.4, 4.3], [0.14, 1.57, 6.0], pan), mix([x, 0.94, 0.3], [0.13, 0.98, 0.3], pan), 36, [[k * D + 0.55, 0.03, 0.4]]);
    }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.4, 0.95], exposure: 1.0 };
}
