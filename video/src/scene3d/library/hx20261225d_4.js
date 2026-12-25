// "What Mom sees / What I see": bath time, split screen. Top: a wet kid in a tub. Bottom: the same moves in a storm with a duck as big as a ship.
// Hussly holds a closed umbrella in the bathroom from frame 0. The imagined wave crosses the line: Mom is drenched, Hussly stays dry.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const SPLIT = 0.53, TH = Math.round(height * SPLIT), BH = height - TH;
  const bath = new THREE.Scene(), sea = new THREE.Scene(), scene = new THREE.Scene();
  const H = makeHomeKit(THREE, RoundedBoxGeometry, bath), S = makeHomeKit(THREE, RoundedBoxGeometry, sea);
  const V = H.V, { std, put, box, group, tex } = H;
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const easeIn = (u) => u * u * u;
  let sd = 909; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const limb = (K, g, a, b, r, m) => { const d = b.clone().sub(a), o = K.put(g, new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 6, 14), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const ball = (K, g, m, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = K.put(g, new THREE.SphereGeometry(r, 28, 20), m, x, y, z); o.scale.set(sx, sy, sz); return o; };

  // ================= the bathroom =================
  H.rig(bath, { key: '#fff3e0', k: 1.7, rim: '#bfe0ff', r: 1.1, fill: 0.95, top: '#ffffff', low: '#c9b59a', front: 0.75 });
  const tiles = (a, b, grout, rep) => tex(256, 256, (g, w) => { g.fillStyle = grout; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 3 ? a : b; g.beginPath(); g.roundRect(x * 64 + 3, y * 64 + 3, 58, 58, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x * 64 + 10, y * 64 + 9, 30, 6); } }, rep);
  { const room = group(bath);
    put(room, new THREE.PlaneGeometry(9, 2.0), std('#ffffff', { map: tiles('#63c3cf', '#8ed8df', '#eafafa', [9, 2]), roughness: 0.35 }), 0, 1.0, -1.25).castShadow = false;
    put(room, new THREE.PlaneGeometry(9, 4), std('#ffdf9e', { roughness: 0.9 }), 0, 4.0, -1.25).castShadow = false;
    put(room, box(9, 0.09, 0.07, 0.02), std('#ffffff'), 0, 2.02, -1.22);
    const f = put(room, new THREE.PlaneGeometry(9, 10), std('#ffffff', { map: tiles('#f3eadb', '#d9a77a', '#b9a58c', [9, 10]), roughness: 0.4 }), 0, 0, 2); f.rotation.x = -Math.PI / 2; f.castShadow = false;
    // round window with sky
    const wt = tex(256, 256, (g, w) => { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#54a8ee'); q.addColorStop(1, '#d6f0ff'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 160, 28], [95, 148, 36], [132, 164, 26]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
    const win = put(room, new THREE.CircleGeometry(0.34, 48), new THREE.MeshBasicMaterial({ map: wt }), 0.12, 1.72, -1.2); win.castShadow = false;
    put(room, new THREE.TorusGeometry(0.34, 0.045, 12, 48), std('#ffffff'), 0.12, 1.72, -1.19); put(room, box(0.68, 0.035, 0.04, 0.01), std('#ffffff'), 0.12, 1.72, -1.19); put(room, box(0.035, 0.68, 0.04, 0.01), std('#ffffff'), 0.12, 1.72, -1.19);
    // shelf with bottles
    put(room, box(0.62, 0.05, 0.2, 0.012), H.mats.wood, -0.74, 1.42, -1.14);
    [['#ff6f91', 0.24], ['#ffc53d', 0.18], ['#7bd389', 0.28], ['#a78bfa', 0.16]].forEach(([c, h], i) => { const x = -0.97 + i * 0.15; put(room, new THREE.CylinderGeometry(0.055, 0.06, h, 20), std(c, { roughness: 0.3 }), x, 1.445 + h / 2, -1.14); put(room, new THREE.CylinderGeometry(0.024, 0.024, 0.05, 12), std('#ffffff'), x, 1.445 + h + 0.025, -1.14); });
    // towel rail with a striped towel
    limb(H, room, V(0.62, 1.44, -1.17), V(1.22, 1.44, -1.17), 0.018, H.mats.steel);
    put(room, box(0.42, 0.56, 0.06, 0.025), std('#ffffff', { map: tex(64, 128, (g, w, h) => { g.fillStyle = '#ff8fa3'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 88, w, 10); g.fillRect(0, 106, w, 5); }), roughness: 1 }), 0.92, 1.18, -1.14);
    H.plant(room, -1.55, -0.9, 0.9);
    const mat = put(room, box(1.3, 0.035, 0.5, 0.015), std('#ff9e57', { roughness: 1 }), 0, 0.018, 0.66); mat.castShadow = false;
  }

  // ---------- the tub (the same one is the ship at sea) ----------
  const makeTub = (K, parent, water) => {
    const g = K.group(parent), white = K.std('#fbfdff', { roughness: 0.18, metalness: 0.05, side: THREE.DoubleSide }), gold = K.std('#f3c450', { metalness: 0.75, roughness: 0.3 });
    const pts = [[0.001, 0.07], [0.34, 0.07], [0.47, 0.14], [0.55, 0.3], [0.58, 0.46], [0.615, 0.47], [0.62, 0.50], [0.59, 0.53], [0.545, 0.50], [0.52, 0.43], [0.47, 0.25], [0.36, 0.16], [0.001, 0.14]].map(([x, y]) => new THREE.Vector2(x, y));
    const sh = K.put(g, new THREE.LatheGeometry(pts, 64), white); sh.scale.set(1.28, 1, 0.74);
    for (const x of [-0.46, 0.46]) for (const z of [-0.24, 0.24]) { ball(K, g, gold, 0.07, x, 0.085, z, 1, 1.1, 1); }
    if (water) { const w = K.put(g, new THREE.CircleGeometry(0.53, 56), K.std('#5fd2f2', { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.9 }), 0, 0.445, 0); w.rotation.x = -Math.PI / 2; w.scale.set(1.28, 0.74, 1); w.castShadow = false; g.water = w; }
    return g;
  };
  const tubA = makeTub(H, bath, true);
  const foam = std('#ffffff', { roughness: 0.55, emissive: '#cfe6ff', emissiveIntensity: 0.22 });
  const bubbles = [];
  for (let i = 0; i < 54; i++) { const a = rnd() * 6.283, r = 0.3 + rnd() * 0.2, x = Math.cos(a) * r * 1.28, z = Math.sin(a) * r * 0.74; if (z > 0.2 && Math.abs(x) < 0.25 && rnd() > 0.5) continue; const b = ball(H, tubA, foam, 0.03 + rnd() * 0.05, x, 0.455 + rnd() * 0.02, z); b.y0 = b.position.y; bubbles.push(b); }
  const floaters = Array.from({ length: 9 }, (_, i) => { const s = put(bath, new THREE.SphereGeometry(0.018 + rnd() * 0.022, 16, 12), new THREE.MeshStandardMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#9fd0ff', emissiveIntensity: 0.35 })); s.castShadow = false; s.k = [rnd(), rnd(), rnd()]; return s; });

  // ---------- rubber duck (tiny in the bath, a ship at sea) ----------
  const makeDuck = (K, parent) => {
    const g = K.group(parent), y = K.std('#ffd21f', { roughness: 0.28, emissive: '#7a5200', emissiveIntensity: 0.18 }), o = K.std('#ff7a1a', { roughness: 0.35 }), w = K.std('#ffffff', { roughness: 0.2 }), k = K.std('#14121a', { roughness: 0.1 });
    ball(K, g, y, 0.5, 0, 0.42, 0, 1.15, 0.82, 0.95); const tail = K.put(g, new THREE.ConeGeometry(0.22, 0.42, 24), y, -0.54, 0.68, 0); tail.rotation.z = 0.85;
    for (const s of [-1, 1]) ball(K, g, y, 0.26, -0.08, 0.48, s * 0.4, 1.25, 0.75, 0.45);
    const head = K.group(g); head.position.set(0.18, 1.05, 0.06); ball(K, head, y, 0.37, 0, 0, 0);
    for (const s of [-1, 1]) { ball(K, head, w, 0.095, s * 0.15, 0.09, 0.31); ball(K, head, k, 0.055, s * 0.15, 0.09, 0.39); ball(K, head, w, 0.018, s * 0.15 - 0.018, 0.115, 0.44); }
    const up = ball(K, head, o, 0.15, 0, -0.075, 0.38, 1.25, 0.42, 1.1), low = ball(K, head, o, 0.12, 0, -0.14, 0.34, 1.15, 0.36, 1.05);
    g.head = head; g.beak = (u) => { low.position.y = -0.14 - 0.12 * u; up.position.y = -0.075 + 0.03 * u; };
    return g;
  };
  const toy = makeDuck(H, bath); // in his hand
  const toy2 = makeDuck(H, bath); toy2.scale.setScalar(0.17);

  // ---------- cast ----------
  const KS = 0.9;
  const mkKid = (parent) => { const k = createFarmer(avatarKit, THREE, RoundedBoxGeometry); parent.add(k.root); k.fork.visible = false; k.root.scale.setScalar(KS); if (k.contactShadow) k.contactShadow.visible = false; return k; };
  const kidA = mkKid(bath), kidB = mkKid(sea);
  const mom = avatarKit.createAvatar({ skin: '#e0ac69', shirt: '#b8372f', pants: '#3b4a66', shoe: '#5a3a28', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2b1a12', height: 1.0 }, { name: 'mom' }); bath.add(mom.root);
  const hairM = std('#2b1a12', { roughness: 0.65 }); ball(H, mom.parts.head, hairM, 0.38, 0, 0.82, -0.28);
  const wetHair = group(mom.parts.head); for (const [x, len] of [[-0.56, 0.62], [-0.34, 0.36], [-0.08, 0.28], [0.2, 0.42], [0.42, 0.3], [0.6, 0.66]]) { limb(H, wetHair, V(x * 0.9, 0.62, 0.64), V(x, 0.62 - len, 0.72), 0.055, hairM); }
  const shirtM = []; { const skin = new THREE.Color('#e0ac69').getHexString(); for (const part of [mom.parts.torso, mom.parts.leftArm, mom.parts.rightArm]) part.traverse((o) => { let inHead = false; for (let q = o; q; q = q.parent) if (q === mom.parts.head || q === mom.joints.head) inHead = true; if (!inHead && o.isMesh && !o.material?.map && !Array.isArray(o.material) && o.material?.color && o.material.color.getHexString() !== skin) { o.material = o.material.clone(); shirtM.push([o.material, o.material.color.clone()]); } }); }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); bath.add(hero.root);

  // Mom's towel
  const towel = group(bath); { const m = std('#ffffff', { map: tex(128, 128, (g, w) => { g.fillStyle = '#ffb02e'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff4d6'; g.fillRect(0, 86, w, 13); g.fillRect(0, 108, w, 6); for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(rnd() * w, rnd() * w, 2, 2); } }), roughness: 1 }); put(towel, box(0.46, 0.42, 0.07, 0.03), m, 0, -0.19, 0); put(towel, box(0.48, 0.07, 0.1, 0.03), m, 0, 0.02, 0); }

  // shampoo bottle (spyglass at his eye) and a golden telescope at sea
  const bottle = group(bath); put(bottle, new THREE.CylinderGeometry(0.055, 0.06, 0.26, 24), std('#7bd389', { roughness: 0.3 })); put(bottle, new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16), std('#ffffff'), 0, 0.16, 0); put(bottle, new THREE.CylinderGeometry(0.062, 0.063, 0.09, 24), std('#ffffff'));
  const scope = S.group(sea); { const gold = S.std('#ffcf4a', { metalness: 0.75, roughness: 0.25, emissive: '#6a4a00', emissiveIntensity: 0.3 }); S.put(scope, new THREE.CylinderGeometry(0.05, 0.05, 0.16, 24), gold, 0, -0.06, 0); S.put(scope, new THREE.CylinderGeometry(0.068, 0.068, 0.17, 24), S.std('#7a4a24'), 0, 0.08, 0); S.put(scope, new THREE.TorusGeometry(0.07, 0.014, 10, 24), gold, 0, 0.17, 0).rotation.x = Math.PI / 2; }
  // foam beard (the mark of the captain step only)
  const beard = (K, kid) => { const g = K.group(kid.parts.head), m = K.std('#ffffff', { roughness: 0.6, emissive: '#cfe0ff', emissiveIntensity: 0.3 }); [[-0.56, -0.3, 0.17], [-0.45, -0.52, 0.2], [-0.24, -0.66, 0.21], [0.02, -0.72, 0.23], [0.27, -0.66, 0.21], [0.47, -0.52, 0.2], [0.57, -0.3, 0.17], [-0.1, -0.92, 0.18], [0.16, -0.91, 0.17], [0.02, -1.08, 0.12]].forEach(([x, y, r]) => ball(K, g, m, r, x, y, 0.66, 1, 1, 0.65)); return g; };
  const beardA = beard(H, kidA), beardB = beard(S, kidB);

  // umbrella: closed he holds it like a stick; open it is a dome
  const umb = group(bath), canopyOpen = group(umb), canopyShut = group(umb);
  { const red = std('#e8303a', { roughness: 0.45, side: THREE.DoubleSide }), yel = std('#ffd23c', { roughness: 0.45, side: THREE.DoubleSide });
    limb(H, umb, V(0, -0.08, 0), V(0, 0.78, 0), 0.016, H.mats.steel); const hook = put(umb, new THREE.TorusGeometry(0.05, 0.018, 10, 24, Math.PI), H.mats.darkWood, 0.05, -0.1, 0); hook.rotation.z = Math.PI;
    for (let i = 0; i < 8; i++) { const c = put(canopyOpen, new THREE.SphereGeometry(0.52, 8, 12, i * Math.PI / 4, Math.PI / 4, 0, Math.PI * 0.36), i % 2 ? red : yel, 0, 0.34, 0); c.castShadow = false; }
    for (let i = 0; i < 8; i++) { put(canopyShut, new THREE.ConeGeometry(0.1, 0.56, 6, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? red : yel, 0, 0.47, 0); }
    ball(H, umb, H.mats.darkWood, 0.028, 0, 0.86, 0); }

  // splashes: ballistic drops that restart at each hit
  const drops = (K, parent, n, r, color) => { const m = K.std(color, { roughness: 0.08, metalness: 0.1, emissive: color, emissiveIntensity: 0.3 }); const a = Array.from({ length: n }, () => { const o = K.put(parent, new THREE.SphereGeometry(r * (0.5 + rnd()), 10, 8), m); o.castShadow = false; o.k = [rnd() - 0.5, rnd(), rnd() - 0.5]; o.visible = false; return o; }); return (d, x, y, z, vx, vy, life = 0.7) => a.forEach((o) => { o.visible = d >= 0 && d < life; if (!o.visible) return; o.position.set(x + o.k[0] * vx * d, y + (0.45 + o.k[1]) * vy * d - 4.9 * d * d, z + o.k[2] * vx * 0.6 * d); o.scale.set(1, 1.5, 1); }); };
  const splA = [drops(H, bath, 16, 0.022, '#8fe0ff'), drops(H, bath, 16, 0.022, '#8fe0ff')];
  const splB = [drops(S, sea, 46, 0.03, '#cdefff'), drops(S, sea, 46, 0.03, '#cdefff')];
  const soak = drops(H, bath, 70, 0.03, '#8fe0ff');

  // drips from drenched Mom, a puddle, and the fish on her head
  const drip = Array.from({ length: 26 }, () => { const o = put(bath, new THREE.SphereGeometry(0.023, 10, 8), std('#8fdcff', { roughness: 0.05, emissive: '#5fc0f0', emissiveIntensity: 0.5 })); o.castShadow = false; o.k = [rnd(), rnd(), rnd()]; return o; });
  const puddle = put(bath, new THREE.CircleGeometry(0.5, 48), std('#7fd6f5', { roughness: 0.05, transparent: true, opacity: 0.6 }), 0, 0.045, 0.4); puddle.rotation.x = -Math.PI / 2; puddle.castShadow = false;
  const fish = group(bath), fishTail = group(fish); { const m = std('#ff7a2a', { roughness: 0.3, emissive: '#8a2a00', emissiveIntensity: 0.25 }), fin = std('#ffb347', { side: THREE.DoubleSide }); ball(H, fish, m, 0.11, 0, 0, 0, 1.5, 0.85, 0.6); fishTail.position.x = -0.14; const t = put(fishTail, new THREE.ConeGeometry(0.085, 0.13, 4), fin, -0.06, 0, 0); t.rotation.z = -Math.PI / 2; t.scale.z = 0.25; for (const s of [-1, 1]) { ball(H, fish, std('#ffffff'), 0.035, 0.08, 0.025, s * 0.05); ball(H, fish, std('#101014'), 0.019, 0.095, 0.025, s * 0.076); } ball(H, fish, std('#d94a2a'), 0.025, 0.165, -0.015, 0); }

  // ================= the storm =================
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.55); q.addColorStop(0, '#10123f'); q.addColorStop(0.7, '#262b78'); q.addColorStop(1, '#4a4fa8'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { const x = rnd() * w, y = rnd() * h * 0.54, r = 8 + rnd() * 30; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, rnd() > 0.5 ? 'rgba(150,140,220,.4)' : 'rgba(20,20,70,.45)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }) });
  sea.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), skyM));
  const seaRig = S.rig(sea, { key: '#ffe9c8', k: 2.2, rim: '#7ff0ff', r: 2.6, fill: 1.0, top: '#b9c4ff', low: '#1c5a7a', front: 1.0 });
  const bolt = S.group(sea), boltM = new THREE.MeshBasicMaterial({ color: '#fff7a8', fog: false });
  { const p = [V(0, 1.7, 0), V(-0.2, 1.15, 0), V(0.08, 1.1, 0), V(-0.22, 0.45, 0), V(0.02, 0.42, 0), V(-0.2, -0.2, 0)]; for (let i = 0; i < p.length - 1; i++) limb(S, bolt, p[i], p[i + 1], 0.04 - i * 0.005, boltM); }
  const waterM = new THREE.MeshStandardMaterial({ color: '#0f76ab', roughness: 0.22, metalness: 0.2, flatShading: true, emissive: '#06304a', emissiveIntensity: 0.5 });
  const wg = new THREE.PlaneGeometry(40, 40, 140, 140); wg.rotateX(-Math.PI / 2); const water = new THREE.Mesh(wg, waterM); water.receiveShadow = true; sea.add(water);
  const wp = wg.attributes.position, wx = Float32Array.from({ length: wp.count }, (_, i) => wp.getX(i)), wz = Float32Array.from({ length: wp.count }, (_, i) => wp.getZ(i));
  // rolling crests with white foam behind the ship
  const crest = (z, h, col) => { const g = S.group(sea); g.position.z = z; const geo = new THREE.PlaneGeometry(14, 1, 160, 1); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.18 })); g.add(m); const fm = S.std('#eefbff', { emissive: '#9fd8ee', emissiveIntensity: 0.35 }); const f = Array.from({ length: 110 }, () => { const o = S.put(g, new THREE.SphereGeometry(0.018 + rnd() * 0.034, 10, 8), fm); o.castShadow = false; o.k = [rnd(), rnd()]; return o; }); g.set = (t, sp, ph, amp) => { const P = geo.attributes.position, top = (x) => h + amp * (0.17 * Math.sin(x * 2.3 + t * sp + ph) + 0.08 * Math.sin(x * 5.1 - t * sp * 1.4)); for (let i = 0; i < P.count; i++) P.setY(i, i <= 160 ? top(P.getX(i)) : -0.6); P.needsUpdate = true; geo.computeVertexNormals(); f.forEach((o, i) => { const x = (i / 110 - 0.5) * 9 + (o.k[0] - 0.5) * 0.1; o.position.set(x, top(x) - o.k[1] * 0.07, 0.02); o.scale.set(1.5, 0.6, 1); }); }; return g; };
  const c1 = crest(-0.85, 0.16, '#1591bd'), c2 = crest(-2.9, 0.34, '#1d579e');
  const big = makeDuck(S, sea);
  const tubB = makeTub(S, sea, false);
  { const m = S.std('#c48a4e'); limb(S, tubB, V(-0.55, 0.3, -0.25), V(-0.55, 1.5, -0.25), 0.022, m); const sg = new THREE.PlaneGeometry(0.46, 0.5, 16, 4), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.09 * Math.cos(sp.getX(i) / 0.46 * Math.PI)); sg.computeVertexNormals(); const sail = S.put(tubB, sg, S.std('#ffffff', { side: THREE.DoubleSide, map: tex(128, 128, (g, w) => { g.fillStyle = '#ffb02e'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff4d6'; g.fillRect(0, 86, w, 13); g.fillRect(0, 108, w, 6); }) }), -0.78, 1.12, -0.25); tubB.sail = sail; }
  const rain = (() => { const m = new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.45, depthWrite: false }); const geo = new THREE.CylinderGeometry(0.004, 0.004, 0.22, 4); return Array.from({ length: 150 }, () => { const o = new THREE.Mesh(geo, m); o.k = [rnd(), rnd(), rnd()]; o.rotation.z = -0.22; sea.add(o); return o; }); })();
  // the giant wave of the last step
  const giant = crest(-1.7, 0, '#22b4d6');

  // ================= the two pictures on screen =================
  const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const rtTop = rt(width, TH), rtBot = rt(width, BH), rtFull = rt(width, height);
  const camA = new THREE.PerspectiveCamera(30, width / TH, 0.05, 300), camB = new THREE.PerspectiveCamera(26.7, width / BH, 0.05, 300), camF = new THREE.PerspectiveCamera(30, width / height, 0.05, 300);
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 100); camera.position.set(0, 0, 10);
  const FH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(18)), FW = FH * width / height, yOf = (f) => FH / 2 - f * FH; // f = fraction from the top of the screen
  const panel = (target, sub, cam, f0, f1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH * (f1 - f0)), new THREE.MeshBasicMaterial({ map: target.texture })); m.position.y = yOf((f0 + f1) / 2); m.frustumCulled = false; scene.add(m);
    m.onBeforeRender = (renderer) => { const old = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.clear(); renderer.render(sub, cam); renderer.setRenderTarget(old); }; return m; };
  const pTop = panel(rtTop, bath, camA, 0, SPLIT), pBot = panel(rtBot, sea, camB, SPLIT, 1), pFull = panel(rtFull, bath, camF, 0, 1);
  // divider with the second tag
  const flat = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, ...o });
  const div = new THREE.Group(); scene.add(div);
  { const line = new THREE.Mesh(new THREE.PlaneGeometry(FW, 0.075), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false })); line.position.y = yOf(SPLIT); line.renderOrder = 5; div.add(line);
    const tag = tex(1024, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '700 132px Fredoka, Arial Rounded MT Bold, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText('What I see', w / 2, h / 2 + 13); g.strokeStyle = '#111'; g.lineWidth = 22; g.strokeText('What I see', w / 2, h / 2); g.fillStyle = '#ffe14d'; g.fillText('What I see', w / 2, h / 2); });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(FW * 0.66, FW * 0.66 * 192 / 1024), flat(tag)); q.position.set(0, yOf(SPLIT + 0.035), 0.01); q.renderOrder = 6; div.add(q); }
  // the water that crosses the line and fills the screen
  const waveLayer = (col, op, edge, order) => { const N = 90, geo = new THREE.PlaneGeometry(FW * 1.06, 1, N, 1), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false, depthWrite: false })); m.renderOrder = order; m.frustumCulled = false; scene.add(m);
    const fm = new THREE.MeshBasicMaterial({ color: edge, transparent: true, depthTest: false, depthWrite: false }); const foamB = Array.from({ length: 64 }, () => { const o = new THREE.Mesh(new THREE.CircleGeometry(0.04 + rnd() * 0.11, 18), fm); o.renderOrder = order + 0.5; o.k = [rnd(), rnd()]; scene.add(o); return o; });
    return (t, level, hump, ph) => { m.visible = level > 0.001; foamB.forEach((o) => { o.visible = m.visible; }); if (!m.visible) return; const top = (x) => yOf(1 - level) + 0.13 * Math.sin(x * 2.6 + t * 9 + ph) + 0.07 * Math.sin(x * 6.3 - t * 13) + hump * Math.exp(-(((x + 0.75) / 0.8) ** 2)); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, i <= N ? top(P.getX(i)) : -FH / 2 - 0.5); P.needsUpdate = true; foamB.forEach((o, i) => { const x = (i / 64 - 0.5) * FW * 1.05; o.position.set(x, top(x) - o.k[0] * 0.17 + 0.03, 0.02); }); }; };
  const waveA = waveLayer('#1678c0', 0.9, '#bfeaff', 10), waveB = waveLayer('#2fb6e0', 0.93, '#ffffff', 12);
  const airB = Array.from({ length: 40 }, () => { const o = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.055, 24), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.8, depthTest: false, depthWrite: false })); o.k = [rnd(), rnd(), rnd()]; o.renderOrder = 14; scene.add(o); return o; });

  // the same rubber duck tumbles through the flood (transparent, so it draws over the water layers)
  const swim = makeDuck(S, scene); swim.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.renderOrder = 15; o.castShadow = false; } });
  swim.scale.setScalar(0.72);
  { const sun = new THREE.DirectionalLight('#fff3e0', 1.6); sun.position.set(-1, 2, 4); scene.add(sun, new THREE.HemisphereLight('#ffffff', '#3a6a8a', 0.9)); }
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0 };
  const lips = callMouth(timings);
  const faceA = new THREE.PointLight('#fff0dc', 1.0, 6, 1.4); faceA.position.set(0.1, 1.2, 1.8); bath.add(faceA);
  const faceB = new THREE.PointLight('#fff0dc', 1.6, 6, 1.4); faceB.position.set(0.2, 1.2, 1.8); sea.add(faceB);

  const T1 = 3.6, T2 = 7.2, T3 = 10.4, BURST = 12.62; // steps, then the wave
  const aim = (cam, x, y, z, ly, fov, t, kicks = []) => { const s = shake(t, kicks); cam.position.set(x + s.x, y + s.y, z); cam.up.set(s.r, 1, 0); cam.lookAt(x * 0.3 + s.x * 0.5, ly + s.y * 0.5, 0); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } };

  // the same movements for both kids (by is how high his tub floats)
  function actKid(kid, t, by, wetView) {
    kid.resetPose(); kid.root.visible = true; const k = kid.rig.scale.y * KS; kid.root.position.set(0, by + 0.445 - 2.62 * k, 0); kid.root.rotation.set(0, 0, 0);
    kid.parts.leftLeg.visible = kid.parts.rightLeg.visible = false;
    const J = kid.joints, rest = (s) => V(s * 0.4, by + 0.55, 0.36);
    let hl = rest(1), hr = rest(-1), f = 'joy';
    if (t < T1) { // the duck
      const up = 1, squeak = Math.max(0, 1 - Math.abs(t - 1.75) / 0.18);
      hr = V(-0.47, by + 0.86 + 0.03 * Math.sin(t * 5) * up - 0.02 * squeak, 0.4);
      J.head.rotation.z = 0.07 * Math.sin(t * 4); J.head.rotation.y = -0.22 * E(t, 1.85, 2.05) * (1 - E(t, 2.9, 3.2));
      f = t < 1.95 ? 'joy' : t < 3.0 ? 'shock' : 'grin';
      if (!wetView) hl = V(0.45, by + 0.62 + (t > 2.0 && t < 3.0 ? 0.35 : 0), 0.4);
      else hl = V(0.45, by + 0.62 + 0.35 * (t > 2.0 && t < 3.0 ? 1 : 0), 0.4);
    } else if (t < T2) { // slapping the water
      const s = t - T1, b = s * 2.2, L = Math.abs(Math.cos(Math.PI * b * 0.5)), R = Math.abs(Math.sin(Math.PI * b * 0.5));
      hl = V(0.56, by + 0.48 + 0.48 * L, 0.44); hr = V(-0.56, by + 0.48 + 0.48 * R, 0.44);
      J.head.rotation.z = 0.12 * Math.sin(Math.PI * b); J.torso.rotation.z = 0.06 * Math.sin(Math.PI * b);
      f = s < 0.25 ? 'joy' : s < 2.2 ? 'angry' : 'grin';
    } else if (t < T3) { // captain
      f = t < 9.0 ? 'smug' : 'joy';
      J.head.rotation.y = 0.24 * Math.sin((t - T2) * 1.6) * E(t, 8.9, 9.3);
      hl = V(0.5, by + 0.72 + (t > 9.0 ? 0.1 * Math.sin(t * 9) : 0), 0.45);
    } else { // big wave
      const up = E(t, T3, T3 + 0.35), slam = easeIn(seg(t, 11.65, 11.85));
      const y = lerp(0.55, 1.42, up) - 0.95 * slam;
      hl = V(lerp(0.4, 0.62, up), by + y, 0.42); hr = V(-lerp(0.4, 0.62, up), by + y, 0.42);
      J.head.rotation.x = -0.1 * up * (1 - slam) + 0.06 * slam; kid.root.position.y += 0.07 * up * (1 - slam);
      f = t < 11.0 ? 'shock' : t < 11.65 ? 'grin' : 'joy';
    }
    if (t >= BURST) { hl = V(0.52, by + 0.55, 0.42); hr = V(-0.52, by + 0.55, 0.42); J.head.rotation.set(0, -0.3 * E(t, 13.3, 13.6) * (1 - E(t, 14.9, 15.2)), 0.06); J.torso.rotation.z = 0; f = t < 13.45 ? 'blank' : t < 14.7 ? 'worried' : 'grin'; }
    H.reach(kid, 'left', hl); H.reach(kid, 'right', hr);
    kid.setFace(talkFace(f, lips(t)));
    return { l: H.hand(kid, 'left'), r: H.hand(kid, 'right'), mouth: H.mouthOf(kid) };
  }

  function update(t) {
    post.flash = 0; post.ca = 0;
    const after = t >= BURST;
    pTop.visible = pBot.visible = div.visible = !after; pFull.visible = after;
    const step = t < T1 ? 0 : t < T2 ? 1 : t < T3 ? 2 : 3;

    // ---------- bathroom ----------
    const A = actKid(kidA, t, 0, true);
    tubA.water.position.y = 0.445 + Math.sin(t * 3) * 0.003;
    bubbles.forEach((b, i) => { b.position.y = b.y0 + Math.sin(t * 3 + i) * 0.006 + (step === 1 ? 0.012 * Math.sin(t * 14 + i * 2) : 0); });
    floaters.forEach((s) => { const u = (s.k[1] + t * (0.09 + s.k[2] * 0.08)) % 1; s.position.set((s.k[0] - 0.5) * 1.8 + Math.sin(t * 1.4 + s.k[2] * 9) * 0.05, 0.6 + u * 1.3, 0.1 - s.k[2] * 0.7); s.visible = !after; });
    toy2.position.set(0.4 + Math.sin(t * 1.3) * 0.02, 0.43 + Math.sin(t * 3.1) * 0.008, 0.24); toy2.rotation.set(0, -0.5, Math.sin(t * 2.4) * 0.08); toy2.visible = step !== 0;
    toy.visible = step === 0; if (toy.visible) { const sq = Math.max(0, 1 - Math.abs(t - 1.75) / 0.18); toy.scale.set(0.2 * (1 + 0.2 * sq), 0.2 * (1 - 0.3 * sq), 0.2); toy.position.set(A.r.x - 0.03, A.r.y + 0.02, A.r.z + 0.05); toy.rotation.set(0, 0.35, 0); toy.beak(sq); }
    bottle.visible = step === 2; if (bottle.visible) { const eye = V(A.mouth.x - 0.09, A.mouth.y + 0.14, A.mouth.z + 0.16), rest = V(-0.42, 0.72, 0.42), u = E(t, T2 + 0.1, T2 + 0.55) * (1 - E(t, 9.4, 9.7)); const p = rest.lerp(eye, u); bottle.position.copy(p); bottle.rotation.set(Math.PI / 2 * u, 0, 0.25 * u); H.reach(kidA, 'right', V(p.x - 0.07, p.y - 0.07, p.z - 0.01)); }
    beardA.visible = beardB.visible = step === 2;
    // little splashes
    if (step === 1) { const s = t - T1; const b = s * 2.2; for (let i = 0; i < 2; i++) { const d = ((b + (i ? 0 : 1)) % 2) / 2.2; splA[i](d, i ? -0.56 : 0.56, 0.48, 0.34, 0.9, 2.0, 0.45); } }
    else if (step === 3) { splA[0](t - 11.82, 0.5, 0.48, 0.34, 1.2, 2.4, 0.55); splA[1](t - 11.82, -0.5, 0.48, 0.34, 1.2, 2.4, 0.55); }
    else { splA[0](-1, 0, 0, 0, 0, 0); splA[1](-1, 0, 0, 0, 0, 0); }

    // Mom kneels with the towel
    mom.resetPose(); mom.root.visible = true; mom.root.rotation.set(0, 0.3, 0);
    shirtM.forEach(([m, c]) => { m.color.copy(c).multiplyScalar(after ? 0.62 : 1); m.roughness = after ? 0.3 : 0.8; });
    const M = mom.joints; wetHair.visible = after; fish.visible = puddle.visible = after; drip.forEach((d) => { d.visible = after; });
    if (!after) {
      mom.root.position.set(-0.86, -0.38, -0.25); mom.applyIdleBreathing(t, 5);
      const lift = step === 3 ? E(t, 11.9, 12.2) : 0;
      M.head.rotation.z = step === 1 ? -0.12 : step === 2 ? 0.1 : 0.05; M.head.rotation.y = 0.1;
      M.head.rotation.x = 0.04; if (lift > 0) { M.head.rotation.y = 0.55 * lift; M.head.rotation.x = -0.28 * lift; }
      const hl = H.reach(mom, 'left', V(-0.66, 0.72 + 0.28 * lift, 0.2)), hr = H.reach(mom, 'right', V(-1.08, 0.72 + 0.28 * lift, 0.12));
      towel.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2, (hl.z + hr.z) / 2 + 0.04); towel.rotation.set(0, 0.2, 0); towel.scale.set(1, 1, 1);
      mom.setFace(t < 1.9 ? 'happy' : step === 0 ? 'happy' : step === 1 ? 'deadpan' : step === 2 ? 'joy' : t < 12.1 ? 'sus' : 'shock');
    } else {
      const s = t - BURST;
      mom.root.position.set(-0.54, 0.17, -0.42); mom.root.rotation.y = 0.14;
      M.head.rotation.x = 0.03; M.head.rotation.z = -0.06 * E(t, 14.5, 14.7) + 0.16 * Math.max(0, 1 - Math.abs(t - 14.62) / 0.14); M.head.rotation.y = 0.42 * E(t, 15.3, 15.8);
      const hl = H.reach(mom, 'left', V(-0.5, 0.92, 0.1)), hr = H.reach(mom, 'right', V(-0.96, 0.92, 0.02));
      towel.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2, (hl.z + hr.z) / 2 + 0.05); towel.rotation.set(0, 0.14, Math.sin(s * 3) * 0.02); towel.scale.set(0.96, 1.2, 0.8);
      mom.setFace(t < 14.05 ? 'shock' : t < 14.62 ? 'blank' : t < 15.35 ? 'pain' : 'deadpan');
    }

    // Hussly and his umbrella
    hero.resetPose(); hero.root.visible = true;
    const open = E(t, 11.45, 11.8);
    hero.root.position.set(after ? 0.64 : 0.9, after ? -0.02 : -0.17, after ? -0.25 : -0.3); hero.root.rotation.set(0, -0.28, 0); hero.applyIdleBreathing(t, 3);
    hero.joints.head.rotation.y = after ? -0.5 * E(t, 14.7, 15.2) : t < 10.4 ? -0.18 : -0.18 * (1 - open);
    const hx = after ? 0.43 : lerp(0.7, 0.64, open), hy = after ? 1.13 : lerp(0.68, 0.9, open), hz = after ? 0.34 : lerp(0.05, 0.1, open);
    const hh = H.reach(hero, 'right', V(hx, hy, hz));
    umb.position.copy(hh); umb.rotation.set(0, t * 0.0, lerp(0.2, after ? -0.22 : -0.14, open)); canopyOpen.visible = open > 0.35; canopyShut.visible = !canopyOpen.visible; canopyOpen.scale.setScalar(lerp(0.4, after ? 1.0 : 1.05, ease.back(seg(t, 11.55, 11.95), 1.6)));

    // drenched
    if (after) {
      const s = t - BURST;
      soak(t - 12.85, -0.4, 1.7, 0.3, 2.2, 1.6, 1.1);
      drip.forEach((d, i) => { const u = (d.k[0] + t * (1.1 + d.k[1] * 0.6)) % 1; const onTowel = i % 3 === 0; const x = onTowel ? -0.92 + d.k[2] * 0.4 : -0.85 + d.k[2] * 0.66; d.position.set(x, onTowel ? 0.6 - u * 0.4 : 1.65 - u * u * 0.62 - (i % 2) * 0.22, onTowel ? 0.2 : -0.08); d.scale.set(1, 2.2, 1); d.visible = s < 6 && d.k[1] > 0.12; });
      puddle.position.set(-0.6, 0.045, 0.5); puddle.scale.set(0.4 + 0.8 * ease.out(seg(t, 13.1, 14.8)), 0.25 + 0.4 * ease.out(seg(t, 13.1, 14.8)), 1);
      mom.root.updateMatrixWorld(true);
      const top = mom.parts.head.localToWorld(V(0.12, 0.98, 0.28)), slide = E(t, 14.35, 14.62), cheek = mom.parts.head.localToWorld(V(-0.92, -0.12, 0.5));
      const flap = Math.sin(t * 19) * (t > 13.5 ? 1 : 0.3);
      fish.position.copy(top).lerp(cheek, slide); fish.position.y += Math.abs(flap) * 0.035 * (1 - slide); fish.rotation.set(0, 0.25, flap * 0.22 + slide * 1.25); fishTail.rotation.y = Math.sin(t * 27) * 0.7; fish.scale.setScalar(1.15);
    } else soak(-1, 0, 0, 0, 0, 0);

    // ---------- storm ----------
    const surf = (x, z) => Math.sin(x * 1.5 + t * 2.7) * 0.085 + Math.sin(z * 2.0 - t * 2.3 + x * 0.6) * 0.07 + Math.sin(x * 3.7 - z * 1.1 + t * 4) * 0.025;
    if (!after) {
      for (let i = 0; i < wp.count; i++) wp.setY(i, surf(wx[i], wz[i]) * (1 + 0.6 * clamp01(-wz[i] / 2))); wp.needsUpdate = true;
      const rough = step === 1 ? 1.5 : step === 3 ? 1.3 : 1, roll = Math.sin(t * 2.5) * 0.035 * rough, by = -0.1 + Math.sin(t * 2.5 + 1) * 0.04 * rough;
      tubB.position.set(0, by, 0); tubB.rotation.z = roll * 0.6; tubB.sail.rotation.y = Math.sin(t * 8) * 0.18;
      const B = actKid(kidB, t, by, false); kidB.root.rotation.z = roll * 0.6;
      c1.set(t, 3.2, 0, rough); c2.set(t, -2.4, 2, rough * 1.2);
      const honk = Math.max(0, 1 - Math.abs(t - 2.05) / 0.45);
      big.position.set(0.72 - 0.12 * honk, -0.1 + Math.sin(t * 2.1) * 0.07 * rough + (step === 1 ? 0.14 * Math.abs(Math.sin((t - T1) * 4.4)) : 0), -1.8 + 0.45 * honk);
      big.scale.setScalar(1.27 * (1 + 0.08 * honk)); big.rotation.set(0.14 * honk, -0.45 + (step === 2 ? 0.2 * Math.sin((t - T2) * 1.3) : 0), Math.sin(t * 2.3) * 0.06 * rough - 0.05 * honk); big.beak(honk + (step === 3 ? E(t, 11.0, 11.3) * 0.8 : 0));
      const tele = step === 2; scope.visible = tele; if (tele) { const eye = V(B.mouth.x - 0.09, B.mouth.y + 0.14, B.mouth.z + 0.16), rest = V(-0.42, by + 0.72, 0.42), u = E(t, T2 + 0.1, T2 + 0.55) * (1 - E(t, 9.4, 9.7)); const p = rest.lerp(eye, u); scope.position.copy(p); scope.rotation.set(Math.PI / 2 * u, 0, 0.25 * u); H.reach(kidB, 'right', V(p.x - 0.07, p.y - 0.07, p.z - 0.01)); }
      if (step === 1) { const b = (t - T1) * 2.2; for (let i = 0; i < 2; i++) { const d = ((b + (i ? 0 : 1)) % 2) / 2.2; splB[i](d, i ? -0.84 : 0.84, by + 0.3, 0.3, 1.3, 3.6, 0.7); } }
      else if (step === 3) { splB[0](t - 11.82, 0.65, by + 0.4, 0.3, 2.2, 4.4, 0.9); splB[1](t - 11.82, -0.65, by + 0.4, 0.3, 2.2, 4.4, 0.9); }
      else if (step === 0) { splB[0](t - 2.0, 0.55, 0.15, -1.0, 2.6, 3.4, 0.8); splB[1](t - 0.0, -0.75, 0.1, 0.2, 1.0, 2.8, 0.7); }
      else { splB[0](-1, 0, 0, 0, 0, 0); splB[1](-1, 0, 0, 0, 0, 0); }
      const rise = E(t, 11.75, 12.6); giant.visible = step === 3; if (giant.visible) { giant.position.z = lerp(-3.4, -1.2, rise); giant.set(t, 5, 1, 1.8); giant.position.y = lerp(-0.3, 2.3, rise); giant.children[0].scale.y = 1; }
      // lightning
      let fl = 0, bx = -0.75; for (const [a, x] of [[0.05, -0.8], [2.0, -1.0], [4.0, -0.9], [5.5, 0.95], [8.9, -0.95], [11.0, 0.8]]) { const d = t - a; if (d >= 0 && d < 0.3) { fl = Math.max(fl, d < 0.07 || (d > 0.13 && d < 0.22) ? 1 : 0.2); bx = x; } }
      bolt.visible = fl > 0.5; bolt.position.set(bx, 0.55, -2.2); seaRig.fill.intensity = 1.0 + fl * 1.2; skyM.color.setScalar(1 + fl * 1.1);
      rain.forEach((o) => { const u = (o.k[1] + t * (1.5 + o.k[2] * 0.5)) % 1; o.position.set((o.k[0] - 0.5) * 4.6 + u * 0.55, 3.0 - u * 3.2, -2.4 + o.k[2] * 2.9); });
    }

    // ---------- cameras (same framing top and bottom) ----------
    const z = [0, 0.04, 0.02, 0.05][step], push = E(t, [0, T1, T2, T3][step], [T1, T2, T3, BURST][step]) * 0.12;
    aim(camA, 0, 1.47, 5.02 - push - z, 1.25, 30, t, step === 1 ? [[T1 + 0.1, 0.012, 2.6]] : [[11.82, 0.035, 0.4]]);
    aim(camB, 0, 1.0, 5.02 - push - z, 0.6, 26.7, t, [[2.0, 0.05, 0.5], [T1 + 0.1, 0.03, 3.2], [11.82, 0.09, 0.9]]);
    if (after) { const u = E(t, 13.2, 16.6); aim(camF, 0.0, lerp(1.55, 1.5, u), lerp(5.9, 5.55, u), lerp(1.2, 1.18, u), 34, t, [[13.0, 0.06, 0.45], [14.62, 0.025, 0.25]]); }
    faceA.intensity = after ? 1.4 : 1.0;

    // ---------- the wave over the line ----------
    const up = easeIn(seg(t, 12.05, BURST)), down = seg(t, BURST + 0.08, 13.12);
    const lvl = t < 12.05 ? 0 : t < BURST + 0.08 ? lerp(0.3, 1.12, up) : lerp(1.12, -0.12, down);
    const hump = t < BURST ? 1.5 * Math.sin(Math.PI * seg(t, 12.05, 12.75)) : 0;
    waveA(t, lvl > 0 ? lvl + 0.035 * (1 - seg(t, 12.95, 13.1)) : 0, hump * 1.05, 2.1); waveB(t, Math.max(0, lvl), hump, 0);
    const sw = seg(t, 12.4, 12.9); swim.visible = sw > 0 && sw < 1; swim.position.set(lerp(-1.7, 1.7, sw), lerp(-1.6, -0.9, sw) + 0.25 * Math.sin(sw * 9), 0.6); swim.rotation.set(0, -0.3, -sw * 6.283);
    airB.forEach((o) => { const x = (o.k[0] - 0.5) * FW, yy = -FH / 2 + ((o.k[1] + t * (0.5 + o.k[2])) % 1) * FH; o.visible = lvl > 0.05 && yy < yOf(1 - lvl) - 0.2 && t > 12.05 && t < 13.12; o.position.set(x, yy, 0.05); o.scale.setScalar(0.5 + o.k[2] * 1.6); });
  }
  update(0);
  return { scene, camera, update, post, dof: false, bloom: [0.16, 0.45, 0.95], exposure: 1.05 };
}
