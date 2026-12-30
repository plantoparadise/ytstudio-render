// "When I miss the bus": the farmer goes full action hero (roofs, rope swing, slide, trampoline over the bus) and beats it.
// Planted from frame 0: Hussly reads calmly at the first stop. Last: Hussly lifts one finger and the bus drives BACKWARDS to him.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const set = H.yard();
  set.group.children.forEach((c) => { if (c.isMesh && (Math.abs(c.position.z + 4) < 0.01 || Math.abs(c.position.z + 4.06) < 0.01)) c.visible = false; else if (c.isGroup && c.position.z <= -8) c.visible = false; });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  const driver = avatarKit.createAvatar({ skin: '#c98d62', shirt: '#2f6fd0', pants: '#27324a', shoe: '#222222', shirtStyle: 'tee', hair: 'short', hairColor: '#2a1a10', height: 0.9 }, { name: 'driver', contactShadow: false });

  const S = (c, o) => H.std(c, o), put = H.put, box = H.box, grp = H.group;
  const cyl = (p, r1, r2, h, m, x, y, z, n = 20) => put(p, new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
  const ball = (p, r, m, x, y, z) => put(p, new THREE.SphereGeometry(r, 20, 14), m, x, y, z);
  const white = S('#fbf6ea', { roughness: 0.6 }), dark = S('#2a2d36', { roughness: 0.6 }), red = S('#e5483b', { roughness: 0.4 }), steel = S('#c9d0d8', { metalness: 0.6, roughness: 0.35 });
  const leaf = S('#4f9b45', { roughness: 1 }), leaf2 = S('#6cb54e', { roughness: 1 }), trunk = S('#7a5030', { roughness: 0.95 });

  // ---------- street: sidewalk, road, houses, trees ----------
  const walk = H.tex(128, 128, (g) => { g.fillStyle = '#d9d2c3'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#b7ae9c'; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128); }, [80, 4]);
  const sw = put(scene, new THREE.PlaneGeometry(64, 2.6), S('#fff', { map: walk }), 18, 0.012, 0.35); sw.rotation.x = -Math.PI / 2; sw.castShadow = false;
  const road = put(scene, new THREE.PlaneGeometry(64, 1.9), S('#565b66', { roughness: 0.95 }), 18, 0.014, -1.9); road.rotation.x = -Math.PI / 2; road.castShadow = false;
  for (let x = -12; x < 48; x += 1.2) put(scene, new THREE.BoxGeometry(0.55, 0.008, 0.09), white, x, 0.02, -1.9);
  put(scene, new THREE.BoxGeometry(64, 0.09, 0.1), white, 18, 0.045, -0.95);
  const HC = ['#f2a65a', '#7fb8e6', '#f28b82', '#a7d68a', '#ffd76a', '#c3a0e0'];
  for (let i = 0; i < 24; i++) {
    const x = -9 + i * 2.6, g = grp(); g.position.set(x, 0, -5.4 - (i % 3) * 0.5); const h = 1.7 + ((i * 7) % 4) * 0.35;
    put(g, box(1.9, h, 1.1, 0.05), S(HC[i % 6]), 0, h / 2, 0);
    const roof = put(g, new THREE.ConeGeometry(1.45, 0.85, 4), S(i % 2 ? '#b5503c' : '#7a4a68'), 0, h + 0.42, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.65;
    for (const sx of [-0.45, 0.45]) { put(g, box(0.45, 0.45, 0.04), white, sx, h - 0.55, 0.56); put(g, box(0.35, 0.35, 0.05), S('#7ec8f2', { roughness: 0.2 }), sx, h - 0.55, 0.57); }
    put(g, box(0.4, 0.7, 0.05), S('#8a5a36'), 0, 0.35, 0.56);
    const t = grp(); t.position.set(x + 1.3, 0, -4.2); cyl(t, 0.09, 0.12, 0.7, trunk, 0, 0.35, 0); ball(t, 0.5, i % 2 ? leaf : leaf2, 0, 1.05, 0); ball(t, 0.35, leaf2, 0.22, 1.4, 0.1);
  }
  for (let i = 0; i < 70; i++) { const x = -8 + i * 0.75 + Math.sin(i * 7) * 0.2; ball(scene, 0.05, S(['#ff5d9e', '#ffd23c', '#ffffff', '#ff7a3c'][i % 4]), x, 0.07, -3.2 - (i % 4) * 0.18); ball(scene, 0.11, leaf, x + 0.3, 0.05, -3.35); }

  const signT = H.tex(256, 256, (g) => { g.fillStyle = '#1f4fa8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(52, 56, 152, 120, 22); g.fill(); g.fillStyle = '#1f4fa8'; g.fillRect(70, 74, 50, 46); g.fillRect(136, 74, 50, 46); for (const x of [88, 168]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 188, 22, 0, 7); g.fill(); g.fillStyle = '#1f4fa8'; g.beginPath(); g.arc(x, 188, 8, 0, 7); g.fill(); } });
  const stopSign = (x, z) => { const g = grp(); g.position.set(x, 0, z); cyl(g, 0.035, 0.035, 1.9, steel, 0, 0.95, 0); put(g, box(0.5, 0.5, 0.06, 0.04), S('#1f4fa8'), 0, 2.02, 0); put(g, new THREE.PlaneGeometry(0.44, 0.44), S('#fff', { map: signT }), 0, 2.02, 0.034); };
  const bench = (x, z) => { const g = grp(); g.position.set(x, 0, z); const w = S('#c0803f', { roughness: 0.6 }); put(g, box(1.15, 0.08, 0.45), w, 0, 0.43, 0); for (const y of [0.68, 0.88]) put(g, box(1.15, 0.13, 0.06), w, 0, y, -0.25); for (const s of [-0.5, 0.5]) { put(g, box(0.07, 0.42, 0.4), dark, s, 0.21, 0); put(g, box(0.06, 0.55, 0.06), dark, s, 0.68, -0.27); } };
  const BX = -0.72, BZ = -0.55; bench(BX, BZ); stopSign(-1.55, -0.75); stopSign(35.25, -0.7); bench(36.3, -0.55);

  // ---------- section A: two flat roofs, a gap, a clothesline ----------
  const RY = 1.25;
  const house = (x0, x1, col, trim) => { const w = x1 - x0, g = grp(); g.position.set((x0 + x1) / 2, 0, -0.05); put(g, box(w, RY - 0.08, 0.95, 0.04), S(col), 0, (RY - 0.08) / 2, 0); put(g, box(w + 0.14, 0.11, 1.1, 0.03), S(trim), 0, RY - 0.055, 0); for (let x = -w / 2 + 0.5; x < w / 2 - 0.3; x += 0.85) { put(g, box(0.48, 0.52, 0.04), white, x, 0.62, 0.49); put(g, box(0.38, 0.42, 0.05), S('#7ec8f2', { roughness: 0.2 }), x, 0.62, 0.5); put(g, box(0.56, 0.08, 0.14), S(trim), x, 0.33, 0.53); for (let i = 0; i < 4; i++) ball(g, 0.045, S(i % 2 ? '#ff5d9e' : '#ffd23c'), x - 0.18 + i * 0.12, 0.41, 0.55); } };
  house(3.5, 6.0, '#f6c85f', '#b5503c'); house(7.2, 10.5, '#8fc7a0', '#3f6f8a');
  for (const x of [8.55, 10.15]) cyl(scene, 0.03, 0.03, 2.3, trunk, x, RY + 1.15, -0.45);
  cyl(scene, 0.008, 0.008, 1.6, white, 9.35, RY + 2.27, -0.45, 6).rotation.z = Math.PI / 2;
  const sock = (x, c) => { put(scene, box(0.11, 0.28, 0.04, 0.02), S(c), x, RY + 2.11, -0.45); put(scene, box(0.18, 0.1, 0.045, 0.02), S(c), x + 0.035, RY + 1.96, -0.45); };
  sock(8.75, '#4aa3ff'); sock(9.95, '#ff7fb5');
  // polka-dot boxer shorts: hang on the line, then sit on his hat
  const dots = H.tex(128, 128, (g) => { g.fillStyle = '#e5483b'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; for (let y = 16; y < 128; y += 34) for (let x = (y / 34 % 2 < 1 ? 14 : 31); x < 128; x += 34) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } });
  const makeShorts = () => { const g = grp(), m = S('#fff', { map: dots, roughness: 0.9 }); put(g, box(0.5, 0.17, 0.09, 0.03), m, 0, 0.09, 0); put(g, box(0.52, 0.05, 0.1, 0.02), white, 0, 0.19, 0); for (const s of [-1, 1]) put(g, box(0.22, 0.2, 0.09, 0.03), m, s * 0.14, -0.07, 0).rotation.z = s * 0.15; return g; };
  const shorts = makeShorts();
  const worn = grp(pal.hat); { const m = S('#fff', { map: dots, roughness: 0.9 }); put(worn, box(2.0, 0.5, 0.3, 0.08), m, 0, 0.9, 0.62); put(worn, box(2.04, 0.16, 0.34, 0.05), white, 0, 1.19, 0.62); for (const s of [-1, 1]) put(worn, box(0.82, 0.85, 0.3, 0.08), m, s * 0.66, 0.36, 0.8).rotation.z = s * 0.2; put(worn, box(1.6, 0.2, 0.9, 0.08), m, 0, 0.78, 0.15); }

  // ---------- section B: big tree, rope, pond ----------
  const PIV = V(15.3, 4.35, 0.15);
  { const g = grp(); cyl(g, 0.22, 0.34, 4.6, trunk, 12.3, 2.3, -0.75); const br = cyl(g, 0.11, 0.16, 3.4, trunk, 13.85, 4.42, -0.35); br.rotation.z = Math.PI / 2 - 0.02; br.rotation.y = -0.34; for (const [x, y, r] of [[11.8, 4.9, 0.8], [12.8, 5.2, 0.9], [13.9, 5.1, 0.7], [15.4, 4.85, 0.55], [12.1, 4.2, 0.6]]) ball(g, r, r > 0.65 ? leaf : leaf2, x, y, -0.8);
    const w = put(g, new THREE.CircleGeometry(1.25, 40), S('#4fb8ea', { roughness: 0.12, metalness: 0.2 }), 15.3, 0.022, 0.25); w.rotation.x = -Math.PI / 2; w.scale.y = 0.55; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; const s = ball(g, 0.11, S(i % 2 ? '#9a9ca6' : '#7f818c'), 15.3 + Math.cos(a) * 1.3, 0.03, 0.25 + Math.sin(a) * 0.73); s.scale.y = 0.6; } for (const [x, z] of [[14.6, 0.35], [15.9, 0.05]]) { cyl(g, 0.16, 0.16, 0.012, leaf2, x, 0.032, z); ball(g, 0.05, S('#ff8fc0'), x, 0.07, z); }
    for (const [x, y, r] of [[18.3, 0.35, 0.45], [18.75, 0.65, 0.5], [18.0, 0.2, 0.3]]) ball(g, r, leaf, x, y, -0.55); }
  const rope = cyl(scene, 0.028, 0.028, 1, S('#b8975c'), 0, 0, 0, 8);
  const ropeTo = (end) => { const d = end.clone().sub(PIV), L = d.length(); rope.position.copy(PIV).addScaledVector(d, 0.5); rope.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); rope.scale.y = L; };
  const bird = grp(); { const blue = S('#3fa9f5'), org = S('#ff9a1e'); ball(bird, 0.13, blue, 0, 0.12, 0); ball(bird, 0.09, blue, 0.02, 0.27, 0.05); ball(bird, 0.06, white, 0, 0.09, 0.09); for (const s of [-1, 1]) { ball(bird, 0.022, dark, 0.02 + s * 0.04, 0.29, 0.13); ball(bird, 0.07, S('#2a7fd0'), s * 0.12, 0.13, -0.02).scale.set(0.35, 0.8, 1.1); cyl(bird, 0.008, 0.008, 0.08, org, s * 0.04, 0.0, 0.02, 6); } const bk = put(bird, new THREE.ConeGeometry(0.035, 0.09, 8), org, 0.02, 0.25, 0.17); bk.rotation.x = Math.PI / 2; bird.beak = bk; }
  const leafM = S('#5fb04a', { side: THREE.DoubleSide }); const hatLeaves = [[-0.34, 0.06, 0.2], [0.3, 0.02, 0.25], [0.1, 0.2, -0.15], [-0.12, 0.17, 0.1]].map(([x, y, z], i) => { const l = ball(scene, 0.09, leafM, 0, 0, 0); l.scale.set(1.4, 0.16, 0.75); l.off = V(x, y, z); l.rot = i * 1.3; return l; });

  // ---------- section C: tower, red slide, paddling pool ----------
  const S0 = V(21.0, 1.75, -0.1), S1 = V(23.45, 0.34, 0.45);
  { const g = grp(); for (const x of [20.2, 21.0]) for (const z of [-0.5, 0.3]) cyl(g, 0.055, 0.055, 1.75, S('#2f6fd0'), x, 0.875, z); put(g, box(1.0, 0.1, 1.0), S('#ffd23c'), 20.6, 1.7, -0.1); for (let i = 1; i < 6; i++) cyl(g, 0.025, 0.025, 0.8, S('#ffd23c'), 20.15, i * 0.28, -0.1, 8).rotation.x = Math.PI / 2;
    const roof = put(g, new THREE.ConeGeometry(0.85, 0.55, 4), S('#e5483b'), 20.45, 3.75, -0.5); roof.rotation.y = Math.PI / 4; for (const x of [20.1, 20.8]) cyl(g, 0.035, 0.035, 1.8, S('#2f6fd0'), x, 2.65, -0.6);
    const d = S1.clone().sub(S0), L = d.length(), s = grp(); s.position.copy(S0).addScaledVector(d, 0.5); s.quaternion.setFromUnitVectors(V(1, 0, 0), d.clone().normalize()); put(s, box(L, 0.07, 0.68, 0.03), red, 0, -0.04, 0); for (const z of [-0.36, 0.36]) put(s, box(L, 0.17, 0.07, 0.03), S('#ffd23c'), 0, 0.04, z); }
  const PX = 24.1, PZ_ = 0.55;
  { const g = grp(); g.position.set(PX, 0, PZ_); const ring = put(g, new THREE.TorusGeometry(0.82, 0.13, 14, 48), S('#ff8fc0', { roughness: 0.35 }), 0, 0.14, 0); ring.rotation.x = Math.PI / 2; ring.scale.y = 0.8; const w = put(g, new THREE.CircleGeometry(0.8, 40), S('#5cc8f2', { roughness: 0.1, transparent: true, opacity: 0.82 }), 0, 0.2, 0); w.rotation.x = -Math.PI / 2; w.scale.y = 0.8; }
  const drops = H.bits(44, '#9fe4ff', 0.045);
  const duck = grp(); { const y = S('#ffd81e', { roughness: 0.3 }), org = S('#ff8a1e'); ball(duck, 0.17, y, 0, 0.13, -0.02).scale.set(1, 0.8, 1.2); ball(duck, 0.11, y, 0, 0.3, 0.09); put(duck, box(0.11, 0.045, 0.1, 0.02), org, 0, 0.27, 0.21); for (const s of [-1, 1]) { ball(duck, 0.02, dark, s * 0.05, 0.33, 0.18); ball(duck, 0.08, y, s * 0.15, 0.14, -0.04).scale.set(0.35, 0.7, 1.1); } }

  // ---------- section D: trampoline, sunglasses, juice box ----------
  const TX = 27.0;
  const mat = (() => { const g = grp(); g.position.set(TX, 0, 0.1); const r = put(g, new THREE.TorusGeometry(0.72, 0.09, 12, 40), S('#2f6fd0'), 0, 0.5, 0); r.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.3; cyl(g, 0.035, 0.035, 0.5, steel, Math.cos(a) * 0.68, 0.25, Math.sin(a) * 0.68, 8); } const m = cyl(g, 0.66, 0.66, 0.035, dark, 0, 0.49, 0, 40); return m; })();
  const shades = grp(pal.parts.head); { const bk = S('#0d0e12', { roughness: 0.15, metalness: 0.4 }); for (const s of [-1, 1]) { put(shades, box(0.46, 0.27, 0.06, 0.025), bk, s * 0.29, 0, 0); put(shades, box(0.09, 0.05, 0.01), white, s * 0.29 - 0.11, 0.06, 0.035); put(shades, box(0.06, 0.07, 0.7, 0.02), bk, s * 0.69, 0.04, -0.34); } put(shades, box(0.2, 0.06, 0.05, 0.02), bk, 0, 0.06, 0); }
  const juice = grp(); put(juice, box(0.16, 0.23, 0.11, 0.02), S('#ff9a1e'), 0, 0, 0); ball(juice, 0.045, S('#ffd23c'), 0, -0.01, 0.055).scale.z = 0.2; cyl(juice, 0.012, 0.012, 0.16, white, 0.03, 0.18, 0, 8).rotation.z = -0.25;

  // ---------- the bus: real window openings, rolling wheels, folding door, driver inside ----------
  const bus = grp(); const yel = S('#ffc61a', { roughness: 0.35 }), glass = new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.07, roughness: 0.1, depthWrite: false });
  put(bus, box(3.5, 0.74, 1.3, 0.09), yel, 0, 0.68, 0); put(bus, box(3.5, 0.3, 1.3, 0.12), yel, 0, 1.96, 0); put(bus, box(3.52, 0.07, 1.32, 0.02), dark, 0, 0.93, 0);
  for (const z of [-0.6, 0.6]) for (const x of [-1.66, -0.82, 0.04, 0.9, 1.66]) put(bus, box(0.14, 0.8, 0.08, 0.02), yel, x, 1.43, z);
  put(bus, box(0.08, 0.8, 1.2, 0.02), yel, -1.71, 1.43, 0); put(bus, box(3.3, 0.8, 0.05), S('#d9c4e4'), 0, 1.43, -0.56);
  const panes = [-1.24, -0.39, 0.47, 1.28].map((x) => { const g = put(bus, new THREE.PlaneGeometry(0.72, 0.75), glass, x, 1.43, 0.63); g.castShadow = false; return g; });
  const wheels = [-1.12, 1.12].flatMap((x) => [-0.64, 0.64].map((z) => { const w = grp(bus); w.position.set(x, 0.32, z); cyl(w, 0.32, 0.32, 0.2, dark, 0, 0, 0, 28).rotation.x = Math.PI / 2; cyl(w, 0.15, 0.15, 0.22, steel, 0, 0, 0, 20).rotation.x = Math.PI / 2; put(w, box(0.26, 0.05, 0.23), dark, 0, 0, 0); return w; }));
  for (const z of [-0.4, 0.4]) { ball(bus, 0.09, S('#fff6c8', { emissive: '#fff0a0', emissiveIntensity: 0.6 }), 1.76, 0.6, z); }
  const tail = [-0.42, 0.42].map((z) => ball(bus, 0.09, new THREE.MeshStandardMaterial({ color: '#ff2a1e', emissive: '#ff1a0a', emissiveIntensity: 0.4 }), -1.75, 0.68, z));
  const rev = [-0.18, 0.18].map((z) => ball(bus, 0.07, new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0 }), -1.75, 0.68, z));
  const door = grp(bus); door.position.set(1.28, 0.34, 0.665); { put(door, box(0.62, 1.38, 0.03, 0.02), S('#e8a500'), 0, 0.69, 0); put(door, box(0.46, 0.72, 0.04, 0.02), S('#7ec8f2', { roughness: 0.15 }), 0, 0.96, 0.005); put(door, box(0.025, 1.36, 0.045), dark, 0, 0.69, 0.005); }
  const doorway = put(bus, box(0.58, 1.34, 0.02), S('#3a2f3f'), 1.28, 1.02, 0.648);
  bus.add(driver.root); driver.root.position.set(1.18, 0.02, -0.05); driver.root.rotation.y = 0.55; driver.setFace('happy');
  { const cap = grp(driver.parts.head); put(cap, box(1.45, 0.35, 1.45, 0.14), S('#1f3f8a'), 0, 0.72, 0); put(cap, box(1.1, 0.09, 0.5, 0.04), S('#1f3f8a'), 0, 0.6, 0.85); }

  const dust = H.puffs(16, '#e8dcc4'), exhaust = H.puffs(9, '#c9ccd4'), crumbs = H.bits(26, '#5fb04a', 0.05), stars = H.sparkles(9);
  // newspaper on Hussly's lap, low: never near the mask
  const paperT = H.tex(128, 96, (g) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#333'; g.fillRect(10, 8, 108, 14); g.fillStyle = '#999'; for (let y = 30; y < 90; y += 9) { g.fillRect(10, y, 48, 3); g.fillRect(70, y, 48, 3); } g.fillStyle = '#555'; g.fillRect(63, 0, 2, 96); });
  const news = put(scene, new THREE.PlaneGeometry(0.56, 0.38), S('#fff', { map: paperT, side: THREE.DoubleSide, color: '#d8d4c8' }), 0, 0, 0);

  const face = new THREE.PointLight('#ffe0bd', 0, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 5, aperture: 0.0007 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
    face.position.set(l[0] + 0.3, l[1] + 0.3, l[2] + 2.2); face.intensity = 3.2;
    const K = set.light.key; K.position.set(l[0] + 2.5, 4.2 + Math.max(0, l[1] - 1), 4); K.target.position.set(l[0], Math.max(0.8, l[1] - 0.3), 0); K.target.updateMatrixWorld(); };
  // frame the farmer: fx/fy = his feet, d = distance, h = look height above the feet
  const on = (t, x, y, d, h = 1.08, z = 0, kicks = []) => cam(t, [x, y + h + 0.35, z + d], [x, y + h, z], kicks);
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const J = pal.joints;
  const place = (x, y, z, ry) => { pal.root.position.set(x, y, z); pal.root.rotation.order = 'ZYX'; pal.root.rotation.set(0, ry, 0); };
  const run = (ph, amp = 1) => { const s = Math.sin(ph); J.leftLeg.rotation.x = s * 0.85 * amp; J.rightLeg.rotation.x = -s * 0.85 * amp; J.leftArm.rotation.x = -s * 1.2 * amp; J.rightArm.rotation.x = s * 1.2 * amp; J.leftArm.rotation.z = 0.18; J.rightArm.rotation.z = -0.18; J.torso.rotation.x = 0.13 * amp; pal.root.position.y += Math.abs(Math.cos(ph)) * 0.09 * amp; };
  const armsUp = (u, wave = 0) => { J.leftArm.rotation.z = 2.5 * u + wave; J.rightArm.rotation.z = -2.5 * u + wave; };
  const hop = (u, x0, y0, x1, y1, h) => [lerp(x0, x1, u), lerp(y0, y1, u) + 4 * h * u * (1 - u)];
  const hatTop = (dx = 0, dy = 0, dz = 0) => { pal.root.updateMatrixWorld(true); return pal.hat.localToWorld(V(dx, 0.78 + dy, dz)); };
  const onHat = (o, dy, yaw) => { o.position.copy(hatTop(0, dy, 0)); o.rotation.set(0, yaw, 0); o.visible = true; };

  const A = 3.0, B = 8.0, C = 13.0, D = 18.0, E = 23.0, HU = 25.9, R = 26.9, F = 28.7;
  let busX = 0;
  const setBus = (x, open = 0) => { busX = x; bus.position.set(x, 0, -1.9); for (const w of wheels) w.rotation.z = -x / 0.32; door.scale.x = 1 - 0.88 * open; door.position.x = 1.28 - 0.27 * open; doorway.visible = open > 0.02; };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0007 });
    set.light.set(1); pal.resetPose(); pal.root.visible = true; hero.resetPose(); hero.root.visible = true; hero.joints.leftLeg.scale.y = hero.joints.rightLeg.scale.y = 1; hero.root.position.set(0, 0, 0); hero.root.rotation.set(0, 0, 0);
    worn.visible = shorts.visible = bird.visible = duck.visible = shades.visible = juice.visible = false; hatLeaves.forEach((l) => { l.visible = false; });
    panes[2].visible = t < F; drops.burst(-1, 0, 0, 0); crumbs.burst(-1, 0, 0, 0); mat.position.y = 0.49;
    rev.forEach((r) => { r.material.emissiveIntensity = 0; });
    let du = 0, duP = V(0, 0, 0), ex = 0.5, star = 0; setBus(-30);
    // Hussly on the bench, reading
    let sitting = true; H.sit(hero, BX, 0.47, BZ + 0.04, 0.18); news.visible = true;
    hero.joints.head.rotation.x = 0.1; hero.joints.head.rotation.y = 0.05;

    // the rope hangs still until he takes it
    ropeTo(V(14.25, 2.0, 0.3)); shorts.position.set(9.35, RY + 2.02, -0.45); shorts.rotation.set(0, 0, 0); shorts.visible = true;

    if (t < A) { // ---- the bus leaves
      setBus(1.0 + 1.2 * t + 0.25 * t * t);
      if (t < 1.25) { const u = t / 1.25, x = 0.28 + 0.72 * ease.in(u) + 0.25 * u; place(x, 0, 0.85, 0.75); run(t * 13 + 1.1); J.head.rotation.y = -0.5; J.head.rotation.x = -0.08; J.leftArm.rotation.x = -1.5; J.leftArm.rotation.z = 0.5; J.rightArm.rotation.x = 0.7; J.rightArm.rotation.z = -0.2; mood(t, 'panic');
        cam(t, mix([-0.02, 1.55, 5.7], [0.7, 1.55, 5.9], ease.in(u)), mix([-0.05, 1.12, 0], [0.7, 1.12, 0], ease.in(u))); }
      else if (t < 2.2) { const u = seg(t, 1.25, 2.2); place(1.3, 0, 0.85, lerp(0.75, 0.15, ease.out(seg(t, 1.25, 1.45)))); J.torso.rotation.x = 0.06; J.head.rotation.x = 0.08; mood(t, t < 1.5 ? 'worried' : 'evil'); const g = ease.back(seg(t, 1.6, 1.9), 1.5); const k = 1 - ease.inOut(seg(t, 1.25, 1.45)); J.leftArm.rotation.x = -1.5 * k - 0.9 * g; J.rightArm.rotation.x = 0.7 * k - 0.9 * g; J.leftArm.rotation.z = 0.5 * k + 0.35 * g; J.rightArm.rotation.z = -0.2 * k - 0.35 * g; J.leftLeg.rotation.x = -0.85 * k; J.rightLeg.rotation.x = 0.85 * k;
        on(t, 1.3, 0, lerp(4.3, 4.0, u), 1.28, 0.85); }
      else { const u = seg(t, 2.2, A), [x, y] = hop(u, 1.3, 0, 4.0, RY, 1.0); place(x, y, lerp(0.85, 0.1, u), 0.85); const a = ease.out(seg(u, 0, 0.3)); armsUp(a * (1 - 0.5 * u)); J.leftArm.rotation.z += 0.35 * (1 - a); J.rightArm.rotation.z -= 0.35 * (1 - a); J.leftArm.rotation.x = J.rightArm.rotation.x = -0.9 * (1 - a); J.leftLeg.rotation.x = -0.9 * Math.sin(u * 3.1); J.rightLeg.rotation.x = 0.6 * Math.sin(u * 3.1); J.head.rotation.y = -0.5; mood(t, 'joy');
        on(t, pal.root.position.x, Math.max(0, pal.root.position.y - 0.12), lerp(5.6, 6.4, u), 1.45, pal.root.position.z * 0.5); }
    } else if (t < B) { // ---- roofs
      setBus(t < 5.9 ? lerp(4.6, 10.4, seg(t, A, 5.9)) : lerp(10.4, 16, seg(t, 5.9, B)));
      let x, y = RY, z = 0.1, yaw = 0.85, f = 'joy';
      if (t < 4.2) { x = lerp(4.0, 5.85, seg(t, A, 4.2)); place(x, y, z, yaw); run(t * 13); J.head.rotation.y = -0.5; f = 'evil'; }
      else if (t < 5.2) { const u = seg(t, 4.2, 5.2), p = hop(u, 5.85, RY, 7.5, RY, 0.85); [x, y] = p; place(x, y, z, yaw); armsUp(Math.sin(u * Math.PI) * 0.9); J.leftLeg.rotation.x = -1.1 * Math.sin(u * 3.14); J.rightLeg.rotation.x = 0.9 * Math.sin(u * 3.14); J.head.rotation.y = -0.55; }
      else if (t < 5.85) { x = lerp(7.5, 9.35, seg(t, 5.2, 5.85)); place(x, y, z, yaw); run(t * 13); J.head.rotation.y = -0.5; f = 'smug'; }
      else if (t < 7.55) { x = 9.35; yaw = lerp(0.85, 0.08, ease.out(seg(t, 5.85, 6.15))); place(x, y, z, yaw); pal.applyIdleBreathing(t, 1); f = t < 6.3 ? 'shock' : t < 7.0 ? 'sus' : 'deadpan'; J.head.rotation.z = -0.07 * seg(t, 6.3, 6.6); }
      else { const u = seg(t, 7.55, B); [x, y] = hop(u, 9.35, RY, 10.6, RY, 0.5); place(x, y, z, lerp(0.08, 0.85, ease.out(seg(u, 0, 0.5)))); armsUp(Math.sin(u * 2.6) * 0.8); f = 'angry'; }
      mood(t, f);
      const fall = ease.in(seg(t, 5.72, 5.88)); if (t > 5.72) shorts.position.lerp(hatTop(0, 0.1, 0.1), fall); worn.visible = fall >= 1; shorts.visible = fall < 1;
      const close = ease.inOut(seg(t, 5.85, 6.25)) * (1 - ease.inOut(seg(t, 7.5, B)));
      on(t, pal.root.position.x + lerp(0.25, 0, close), RY + (t > 4.2 && t < 5.2 ? 0.7 * Math.sin(seg(t, 4.2, 5.2) * 3.14) : 0) + (t > 7.55 ? pal.root.position.y - RY : 0), lerp(6.4, 4.8, close), lerp(1.2, 1.38, close), 0.1, [[5.86, 0.05, 0.4]]);
    } else if (t < C) { // ---- rope swing over the pond, lands in the bush, a bird moves in
      setBus(lerp(13.5, 20, seg(t, B, C)));
      if (t < 10.3) { // swings
        const u = ease.inOut(seg(t, 8.35, 10.3)), th = lerp(-0.72, 0.78, u), L = 2.4, gx = PIV.x + Math.sin(th) * L, gy = PIV.y - Math.cos(th) * L, K = 1.78;
        place(gx + Math.sin(th) * K, gy - Math.cos(th) * K, 0.3, 0.35); pal.root.rotation.z = th * 0.8;
        J.leftLeg.rotation.x = -0.7 - 0.4 * u; J.rightLeg.rotation.x = -0.4 - 0.4 * u; J.leftArm.rotation.z = 1.1; J.leftArm.rotation.x = -0.3; J.head.rotation.y = -0.2;
        const grip = V(gx - 0.8, gy - 0.12, 0.4); const h = H.reach(pal, 'right', grip); ropeTo(h); mood(t, t < 8.75 ? 'evil' : 'joy');
        on(t, pal.root.position.x - Math.sin(pal.root.rotation.z), pal.root.position.y * 0.85, 6.4, 1.45, 0.3);
      } else {
        const u = seg(t, 10.3, 10.85), [x, y] = hop(u, 18.25, 1.38, 18.75, 0, 0.45);
        const th = 0.78, gx = PIV.x + Math.sin(th) * 2.4, gy = PIV.y - Math.cos(th) * 2.4; place(gx + Math.sin(th) * 1.78, gy - Math.cos(th) * 1.78, 0.3, 0.35); pal.root.rotation.z = th * 0.8;
        const h0 = H.reach(pal, 'right', V(gx - 0.8, gy - 0.12, 0.4)), q0 = J.rightArm.quaternion.clone(), k = ease.out(seg(t, 10.3, 10.55)); J.rightArm.rotation.set(0, 0, 0);
        place(x, y, lerp(0.3, 0.45, u), lerp(0.35, 0.05, u)); pal.root.rotation.z = 0.624 * (1 - ease.out(u));
        ropeTo(h0.clone().lerp(V(14.9, 2.05, 0.25), ease.inOut(seg(t, 10.3, 11.4))));
        if (u < 1) { armsUp(1 - u * 0.6); const q1 = J.rightArm.quaternion.clone(); J.rightArm.quaternion.slerpQuaternions(q0, q1, k); J.leftArm.rotation.z = lerp(1.1, J.leftArm.rotation.z, k); J.leftArm.rotation.x = -0.3 * (1 - k); J.leftLeg.rotation.x = -1.1 * (1 - k); J.rightLeg.rotation.x = -0.8 * (1 - k); J.head.rotation.y = -0.2 * (1 - k); mood(t, 'joy'); } else {
          const d = 1 - ease.out(seg(t, 10.85, 11.1)); J.leftArm.rotation.z += 1.0 * d; J.rightArm.rotation.z -= 1.0 * d;
          pal.applyIdleBreathing(t, 2); hatLeaves.forEach((l, i) => { const p = hatTop(l.off.x * 2.6, l.off.y - 0.25 + (i === 2 ? 0.2 : 0), l.off.z * 2.6); l.visible = true; l.position.copy(p); l.rotation.set(0.2, l.rot, 0.15); });
          J.head.rotation.x = -0.1 * seg(t, 11.6, 11.9) * (1 - seg(t, 12.5, 12.8)); J.head.rotation.z = 0.08 * Math.sin((t - 11.6) * 9) * seg(t, 12.0, 12.2) * (1 - seg(t, 12.6, 12.9));
          mood(t, t < 11.35 ? 'happy' : t < 12.0 ? 'sus' : 'angry'); }
        if (t > 11.15) { const l = ease.out(seg(t, 11.15, 11.45)), p = hatTop(0, -0.02, 0); bird.visible = true; bird.position.set(p.x + (1 - l) * 0.6, p.y + (1 - l) * 0.5, p.z); bird.rotation.set(0, -0.25, Math.sin(t * 7) * 0.05); bird.scale.setScalar(1.15); bird.beak.scale.y = 1 + 0.6 * Math.max(0, Math.sin(t * 16)) * (t > 11.5 && t < 12.3 ? 1 : 0); }
        crumbs.burst(t - 10.82, 18.75, 1.0, 0.3, 0.55);
        const close = ease.inOut(seg(t, 10.85, 11.3));
        on(t, pal.root.position.x - Math.sin(pal.root.rotation.z), pal.root.position.y * 0.85, lerp(6.4, 5.2, close), lerp(1.45, 1.5, close), lerp(0.3, 0.45, close), [[10.83, 0.05, 0.4]]);
      }
    } else if (t < D) { // ---- the slide into the paddling pool
      setBus(lerp(20.5, 26.5, seg(t, C, D)));
      const d = S1.clone().sub(S0), yaw = Math.atan2(d.x, d.z) * 0.55, tilt = Math.atan2(S0.y - S1.y, S1.x - S0.x);
      const seat = (p, r) => { H.sit(pal, p.x, p.y, p.z, yaw); pal.root.rotation.order = 'ZYX'; pal.root.rotation.z = -r; };
      if (t < 15.0) {
        const u = ease.in(seg(t, 13.75, 15.0)), p = S0.clone().lerp(S1, u * 0.96 + 0.02); seat(p, tilt * 0.45); J.head.rotation.y = -0.45; J.head.rotation.z = -tilt * 0.3;
        if (t < 13.75) { J.leftArm.rotation.x = -0.6; J.rightArm.rotation.x = -0.6; J.torso.rotation.x = 0.12 * Math.sin(seg(t, 13.3, 13.75) * 3.14) - 0.02; mood(t, t < 13.35 ? 'worried' : 'evil'); }
        else { const a = ease.out(seg(t, 13.75, 14.05)); armsUp(a * 0.86, Math.sin(t * 25) * 0.1 * a); J.leftArm.rotation.x = J.rightArm.rotation.x = -0.6 * (1 - a); J.head.rotation.y = -0.2; J.torso.rotation.x = -0.15; mood(t, 'scream'); }
        on(t, p.x + 0.15, Math.max(0, p.y - 0.55), lerp(5.4, 6.0, u), 1.25, p.z);
      } else {
        const c = t - 15.0, u = seg(t, 15.0, 15.4), p = S1.clone().lerp(V(PX, 0.12, PZ_ + 0.05), ease.out(u)); p.y += Math.sin(u * 3.14) * 0.3;
        H.sit(pal, p.x, p.y, p.z, lerp(yaw, 0.05, ease.out(seg(c, 0.1, 0.6)))); J.leftArm.rotation.z = lerp(lerp(2.15, 2.5, seg(c, 0, 0.15)), 0.5, ease.inOut(seg(c, 0.25, 0.7))); J.rightArm.rotation.z = -J.leftArm.rotation.z;
        drops.burst(c - 0.3, PX, 0.3, PZ_ + 0.1, 0.55);
        if (c > 0.85) { const l = ease.in(seg(c, 0.85, 1.15)), q = hatTop(0, -0.03, 0.05); onHat(duck, -0.03, -0.1); duck.position.set(q.x, q.y + (1 - l) * 1.1, q.z); duck.scale.setScalar(1.2 + 0.25 * Math.max(0, Math.sin((c - 1.15) * 20)) * Math.exp(-(c - 1.15) * 6) * (c > 1.15 ? 1 : 0)); }
        J.head.rotation.x = -0.14 * seg(c, 1.35, 1.6) * (1 - seg(c, 2.1, 2.35)); if (c > 2.4) J.head.rotation.z = Math.sin((c - 2.4) * 8) * 0.09;
        mood(t, c < 0.35 ? 'scream' : c < 0.9 ? 'joy' : c < 1.2 ? 'shock' : c < 2.1 ? 'sus' : 'happy');
        const close = ease.inOut(seg(c, 0.5, 1.0));
        on(t, lerp(p.x, PX, close), 0, lerp(6.0, 5.0, close), lerp(1.0, 1.22, close), lerp(S1.z, PZ_, close), [[15.3, 0.06, 0.4]]);
      }
    } else if (t < E) { // ---- trampoline: over the bus, in slow motion, with a juice
      // flight progress: fast up, floating in the middle, fast down
      const u = t < 18.55 ? 0 : t < 19.2 ? 0.34 * ease.out(seg(t, 18.55, 19.2)) : t < 22.0 ? 0.34 + 0.32 * seg(t, 19.2, 22.0) : 0.66 + 0.34 * ease.in(seg(t, 22.0, 22.55));
      setBus(lerp(28.2, 29.9, seg(t, D, E)));
      let x, y;
      if (t < 18.55) { const c = t - D; x = lerp(25.6, TX, seg(c, 0, 0.3)); const dip = Math.sin(seg(c, 0.3, 0.55) * 3.14) * 0.22; y = (c < 0.3 ? hop(seg(c, 0, 0.3), 0, 0, 1, 0.5, 0.85)[1] : 0.5 - dip); mat.position.y = 0.49 - dip; place(x, y, 0.1, 0.5); armsUp(0.3); J.head.rotation.y = -0.3; mood(t, 'evil'); }
      else { x = lerp(TX, 33.6, u); y = 0.5 * (1 - u) + 2.35 * 4 * u * (1 - u); place(x, y, 0.1, lerp(0.5, 0.2, seg(u, 0, 0.3))); const fl = seg(t, 18.6, 19.2) * (1 - seg(t, 22.0, 22.3));
        J.leftLeg.rotation.x = -0.45 * fl; J.rightLeg.rotation.x = 0.25 * fl; J.head.rotation.y = -0.15 * fl;
        if (t > 19.3 && t < 22.2) { shades.visible = true; const sl = ease.back(seg(t, 19.3, 19.65), 1.4); shades.position.set(0, lerp(0.75, 0.06, sl), 0.71); }
        const b = 0.75 * (1 - ease.inOut(seg(t, 18.55, 19.1))); J.leftArm.rotation.z = b + 0.9 * fl; J.rightArm.rotation.z = -b; J.leftArm.rotation.x = -0.2 * fl;
        if (t > 19.7 && t < 22.0) { const sip = ease.inOut(seg(t, 19.9, 20.3)) * (1 - ease.inOut(seg(t, 20.9, 21.2))); pal.root.updateMatrixWorld(true); const m = H.mouthOf(pal); H.reach(pal, 'right', V(x - 0.55, y + 0.9, 0.5).lerp(V(m.x - 0.34, m.y - 0.24, m.z + 0.05), sip)); const q = J.rightArm.quaternion.clone(); J.rightArm.quaternion.identity().slerp(q, ease.inOut(seg(t, 19.7, 19.95))); const h = H.hand(pal, 'right'); juice.scale.setScalar(ease.out(seg(t, 19.7, 19.9))); juice.visible = true; juice.position.set(h.x, h.y + 0.05, h.z + 0.14); juice.rotation.set(0, 0, -0.35 * sip); }
        else if (t >= 22.0) { // arms go up from the juice pose, then spread for the landing
          pal.root.updateMatrixWorld(true); const h0 = H.reach(pal, 'right', V(x - 0.55, y + 0.9, 0.5)), q0 = J.rightArm.quaternion.clone(), k = ease.inOut(seg(t, 22.0, 22.3)), lz = J.leftArm.rotation.z, lx = J.leftArm.rotation.x; J.rightArm.rotation.set(0, 0, 0);
          armsUp(lerp(1, 0.48, ease.inOut(seg(t, 22.3, 22.55)))); const q1 = J.rightArm.quaternion.clone(); J.rightArm.quaternion.slerpQuaternions(q0, q1, k); J.leftArm.rotation.z = lerp(lz, J.leftArm.rotation.z, k); J.leftArm.rotation.x = lx * (1 - k);
          if (t < 22.15) { const h = H.hand(pal, 'right'); juice.visible = true; juice.scale.setScalar(1 - seg(t, 22.0, 22.15)); juice.position.set(h.x, h.y + 0.05, h.z + 0.14); juice.rotation.set(0, 0, 0); } }
        mood(t, t < 19.3 ? 'joy' : t < 22.0 ? 'smug' : 'evil'); }
      if (t >= 22.55) { const c = t - 22.55; x = 33.6; y = 0; place(x, 0, 0.1, 0.15); const sq = 1 - seg(c, 0.2, 0.42); J.leftLeg.rotation.x = -0.75 * sq; J.rightLeg.rotation.x = 0.65 * sq; J.torso.rotation.x = 0.32 * sq; J.head.rotation.x = -0.25 * sq; const a = ease.out(seg(c, 0, 0.18)); J.leftArm.rotation.z = 1.2; J.rightArm.rotation.z = -lerp(1.2, 0.35, a); J.rightArm.rotation.x = -0.9 * sq * a; du = 1 - seg(c, 0.1, 0.45); duP = V(x, 0, 0.3); mood(t, 'evil'); }
      const close = ease.inOut(seg(t, 19.2, 19.8)) * (1 - ease.inOut(seg(t, 21.8, 22.2)));
      on(t, t < 18.55 ? lerp(26.0, TX, ease.inOut(seg(t, D, D + 0.4))) : x, Math.max(0, y - 0.05 * seg(t, 18.55, 18.8)), lerp(6.4, 5.7, close), lerp(1.1, 0.92, close), 0.1, [[22.55, 0.11, 0.45]]);
    } else if (t < HU) { // ---- first at the stop
      const stop = ease.out(seg(t, 23.2, 24.6)); setBus(lerp(29.9, 32.35, stop), ease.out(seg(t, 24.75, 25.1))); ex = 0.6 * (1 - stop * 0.6);
      const turn = ease.inOut(seg(t, 24.5, 24.9)); place(lerp(33.6, 34.5, ease.inOut(seg(t, 23.0, 23.4))), 0, lerp(0.1, 0.05, turn), lerp(0.1, -0.55, turn)); pal.applyIdleBreathing(t, 1);
      if (t < 24.6) { const g = ease.back(seg(t, 23.15, 23.45), 1.5); J.leftArm.rotation.z = 2.5 * g; J.rightArm.rotation.z = -0.45 * g; J.rightArm.rotation.x = -0.3 * g; J.torso.rotation.x = -0.07 * g; J.head.rotation.x = -0.1 * g; pal.root.position.y = Math.abs(Math.sin((t - 23.15) * 10)) * 0.07 * (t < 24.1 ? 1 : 0); mood(t, 'grin'); }
      else { const o = ease.inOut(seg(t, 24.6, 25.0)); J.leftArm.rotation.z = lerp(2.5, 1.5, o); J.rightArm.rotation.z = lerp(-0.45, -1.5, o); J.rightArm.rotation.x = -0.3 * (1 - o); J.torso.rotation.x = -0.07 * (1 - o); J.head.rotation.y = 0.4 * turn; J.head.rotation.x = lerp(-0.1, -0.08, o); mood(t, t < 25.0 ? 'joy' : 'love'); star = seg(t, 25.1, 25.3); }
      on(t, lerp(pal.root.position.x, 34.1, ease.inOut(seg(t, 23.9, 24.6))), 0, lerp(4.7, 6.0, ease.inOut(seg(t, 23.9, 24.6))), 1.15, 0, [[24.6, 0.02, 0.3]]);
    } else if (t < R) { // ---- meanwhile, at the first stop: one finger
      setBus(-30); const c = t - HU, up = ease.back(seg(c, 0.35, 0.65), 1.7);
      hero.joints.head.rotation.x = 0.1 * (1 - ease.out(seg(c, 0.1, 0.4))); hero.joints.head.rotation.y = 0.2 * ease.inOut(seg(c, 0.55, 0.85));
      hero.joints.leftArm.rotation.z = 2.55 * up; hero.joints.leftArm.rotation.x = -0.25 * up;
      pal.root.visible = false;
      cam(t, [BX + 0.15, 1.45, mix([4.1], [3.6], seg(c, 0, 1))[0]], [BX + 0.12, 1.18, BZ]);
    } else if (t < F) { // ---- the bus drives BACKWARDS
      const c = t - R, blink = Math.sin(c * 18) > 0 ? 1.6 : 0.1; rev.forEach((r) => { r.material.emissiveIntensity = blink; }); ex = 0.7;
      if (t < 27.85) { // away from the farmer
        setBus(32.35 - 0.35 * ease.out(seg(c, 0, 0.3)) - 6.5 * ease.in(seg(c, 0.3, 0.95)), 0);
        const turn = ease.out(seg(c, 0.15, 0.45)); place(34.5, 0, 0.3, lerp(-0.55, -0.35, turn)); const o = 1 - ease.out(seg(c, 0.2, 0.55)); J.leftArm.rotation.z = 1.5 * o + 0.06; J.rightArm.rotation.z = -1.5 * o - 0.06; J.head.rotation.y = 0.35 * (1 - turn) - 0.25 * turn * (1 - seg(c, 0.6, 0.8)); mood(t, c < 0.2 ? 'happy' : c < 0.55 ? 'blank' : 'shock');
        const z = ease.inOut(seg(c, 0.5, 0.9)); cam(t, mix([34.1, 1.5, 6.0], [34.3, 1.55, 4.9], z), mix([34.1, 1.15, 0], [34.3, 1.25, 0.2], z));
      } else { // arrives at Hussly, who stands up and steps in
        const a = ease.out(seg(t, 27.85, 28.35)), bx = lerp(3.2, -0.55, a); setBus(bx, ease.out(seg(t, 28.25, 28.45)));
        pal.root.visible = false;
        if (t >= 28.05) { const st = seg(t, 28.15, 28.7), k = seg(st, 0, 0.45), m = seg(st, 0.45, 1); hero.resetPose(); news.visible = false; sitting = false;
          hero.root.position.set(st < 0.45 ? lerp(BX, 0.1, k) : lerp(0.1, 0.62, m), 0.16 * m, st < 0.45 ? lerp(-0.1, -0.3, k) : lerp(-0.3, -1.15, m));
          hero.root.rotation.set(0, st <= 0 ? 0.15 : st < 0.45 ? 1.7 : lerp(1.7, 2.6, ease.out(seg(m, 0, 0.4))), 0); if (st > 0 && st < 1) hero.applyWalkCycle(st * 14, 0.45); }
        cam(t, [-0.05, 1.75, 5.9], [-0.05, 1.12, -0.6]);
      }
    } else { // ---- and leaves again, with Hussly; same picture as the very first second
      const c = t - F; setBus(-0.55 + 0.3 * c + 0.12 * c * c); sitting = false; news.visible = false;
      hero.resetPose(); hero.root.position.set(busX + 0.47, -0.06, -1.5); hero.joints.leftLeg.scale.y = hero.joints.rightLeg.scale.y = 0.05; hero.root.rotation.set(0, 0.12, 0); hero.joints.head.rotation.y = 0.1;
      hero.joints.leftArm.rotation.z = 2.5 + Math.sin(c * 6) * 0.22 * seg(c, 0.3, 0.5);
      const x = -0.85 + 0.35 * ease.out(seg(c, 0, 1.1)) + 0.5 * Math.max(0, c - 1.1); place(x, 0, 0.85, lerp(1.0, 0.7, seg(c, 0.2, 0.8))); run(t * 13); J.head.rotation.y = -0.5; J.head.rotation.x = -0.08; J.leftArm.rotation.x = -1.0; J.leftArm.rotation.z = 0.35; J.rightArm.rotation.x = 0.7; J.rightArm.rotation.z = -0.2; mood(t, c < 1.4 ? 'angry' : 'panic');
      cam(t, mix([-0.05, 1.75, 5.9], [-0.02, 1.55, 5.7], ease.inOut(seg(c, 0, 0.6))), mix([-0.05, 1.12, -0.6], [-0.05, 1.12, 0], ease.inOut(seg(c, 0, 0.6))));
      // keep him and the bus in frame as they move off
      if (c > 0.9) { const k = ease.inOut(seg(c, 0.9, 2.8)); camera.position.x += 0.4 * k; }
    }
    driver.root.visible = true;
    if (news.visible) { hero.joints.leftArm.rotation.x = t >= HU && t < R ? hero.joints.leftArm.rotation.x : -0.95; hero.joints.rightArm.rotation.x = -0.95; const up = t >= HU && t < R; news.position.set(BX + (up ? -0.17 : 0.02), up ? 0.74 : 0.83, BZ + 0.56); news.rotation.set(-0.35, 0.18, up ? 0.12 : 0); }
    exhaust.update(t, busX - 1.85, 0.3, -1.6, ex * (busX > -20 ? 1 : 0), 0.45, 0.08, 0.24);
    dust.update(t, duP.x, duP.y, duP.z, du, 0.35, 0.55, 0.42);
    { pal.root.updateMatrixWorld(true); const h = pal.parts.head.getWorldPosition(V(0, 0, 0)); stars.update(t, h.x, h.y + 0.15, h.z + 0.4, 0.5, star); }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.5, 0.92], exposure: 1.06 };
}
