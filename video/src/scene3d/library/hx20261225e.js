// "How Mom sees it / How I see it": pots = rock concert, broom = horse, laundry basket = pirate ship.
// Last: the cardboard box. Hussly, on the sofa since frame 0, lights a match beside it and MOM sees the rocket for real.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const sky = (g, top, low, stars = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * 0.55); q.addColorStop(0, top); q.addColorStop(1, low); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < stars; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc((i * 397) % w, (i * 211) % (h * 0.5), 1 + (i % 3) * 0.6, 0, 7); c.fill(); } }) })); g.add(m); return m; };
  const limb = (g, a, b, r, m) => { const d = b.clone().sub(a), o = put(g, new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 6, 14), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };

  // ---------- cast ----------
  const kid = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(kid.root); kid.fork.visible = false; const KS = 0.72; kid.root.scale.setScalar(KS);
  const mom = avatarKit.createAvatar({ skin: '#e0ac69', shirt: '#b8372f', pants: '#3b4a66', shoe: '#5a3a28', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#2b1a12', height: 1.0 }, { name: 'mom' }); scene.add(mom.root);
  put(mom.parts.head, new THREE.SphereGeometry(0.34, 24, 16), std('#2b1a12', { roughness: 0.7 }), 0, 0.78, -0.3);
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- Mom's living room ----------
  const room = H.living({ wall: '#f3dcae' });
  const card = tex(256, 256, (g, w) => { g.fillStyle = '#c79358'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(110,70,30,.28)'; g.lineWidth = 3; for (let x = 6; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, w); g.stroke(); } });
  const drawn = tex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#e23b30'; g.strokeStyle = '#7a1f18'; g.beginPath(); g.moveTo(128, 20); g.quadraticCurveTo(185, 90, 165, 185); g.lineTo(91, 185); g.quadraticCurveTo(71, 90, 128, 20); g.fill(); g.stroke(); g.fillStyle = '#7ed3ff'; g.beginPath(); g.arc(128, 100, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffb21c'; g.beginPath(); g.moveTo(98, 190); g.lineTo(128, 245); g.lineTo(158, 190); g.fill(); });
  const cardM = std('#ffffff', { map: card, roughness: 0.95 });
  const makeBox = () => { const g = group(), W = 0.82, D = 0.52, Hh = 0.4; put(g, box(W, 0.03, D, 0.008), cardM, 0, 0.015, 0); for (const s of [-1, 1]) { put(g, box(W, Hh, 0.03, 0.008), cardM, 0, Hh / 2, s * D / 2); put(g, box(0.03, Hh, D, 0.008), cardM, s * W / 2, Hh / 2, 0); const f = put(g, box(0.24, 0.02, D, 0.006), cardM, s * (W / 2 + 0.09), Hh + 0.04, 0); f.rotation.z = s * 0.6; } const p = put(g, new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ map: drawn, transparent: true, roughness: 0.9 }), 0, 0.2, D / 2 + 0.018); p.castShadow = false; return g; };
  const boxO = makeBox();
  const wicker = tex(128, 128, (g, w) => { g.fillStyle = '#2e9bd6'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 24) { g.fillStyle = ((x / 24 + y / 16) % 2) ? '#62c0ee' : '#1f7fb8'; g.fillRect(x + 2, y + 2, 20, 12); } }, [5, 2]);
  const basket = group(); { const m = std('#ffffff', { map: wicker, roughness: 0.7, side: THREE.DoubleSide }); put(basket, new THREE.CylinderGeometry(0.46, 0.39, 0.36, 40, 1, true), m, 0, 0.18, 0); put(basket, new THREE.TorusGeometry(0.46, 0.03, 10, 48), std('#f4f1ea'), 0, 0.36, 0).rotation.x = Math.PI / 2; basket.scale.z = 0.72; }
  const broom = group(); // stick along +z, straw at the back end
  { limb(broom, V(0, 0, -0.35), V(0, 0, 0.62), 0.028, std('#b9814a')); const straw = std('#e8c052', { roughness: 1 }); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.02 + (i % 4) * 0.016; limb(broom, V(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, -0.38), V(Math.cos(a) * r * 2.4, Math.sin(a) * r * 2.4, -0.66), 0.011, straw); } put(broom, new THREE.CylinderGeometry(0.055, 0.055, 0.07, 14), std('#d9573f'), 0, 0, -0.39).rotation.x = Math.PI / 2; }
  // pots and spoons
  const potsG = group(), steel = std('#cfd6de', { metalness: 0.7, roughness: 0.28 });
  put(potsG, box(0.86, 0.26, 0.34, 0.04), H.mats.wood, 0, 0.13, 0);
  const pots = [[-0.22, '#e0423a'], [0.22, '#2f8fd8']].map(([x, c]) => { const p = group(potsG); p.position.set(x, 0.26, 0); put(p, new THREE.CylinderGeometry(0.15, 0.17, 0.18, 32), std(c, { roughness: 0.3, metalness: 0.2 }), 0, 0.09, 0); put(p, new THREE.CylinderGeometry(0.155, 0.155, 0.015, 32), steel, 0, 0.185, 0); put(p, new THREE.TorusGeometry(0.17, 0.014, 8, 32), steel, 0, 0.012, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) put(p, box(0.09, 0.035, 0.05, 0.012), H.mats.black, s * 0.2, 0.05, 0); return p; });
  const spoon = () => { const g = group(); limb(g, V(0, 0, 0), V(0, 0.24, 0), 0.018, std('#d9a45f')); put(g, new THREE.SphereGeometry(0.05, 18, 12), std('#d9a45f'), 0, 0.29, 0).scale.set(1, 1.25, 0.5); return g; };
  const spoons = [spoon(), spoon()];
  const tube = group(); put(tube, new THREE.CylinderGeometry(0.05, 0.05, 0.3, 24, 1, true), std('#b98550', { side: THREE.DoubleSide }));
  const mug = group(); put(mug, new THREE.CylinderGeometry(0.075, 0.065, 0.15, 28), std('#fff6e8', { roughness: 0.3 })); put(mug, new THREE.CylinderGeometry(0.066, 0.066, 0.008, 28), std('#5a2f18', { roughness: 0.2 }), 0, 0.074, 0); put(mug, new THREE.TorusGeometry(0.045, 0.014, 8, 20), std('#fff6e8'), 0.085, 0, 0); put(mug, new THREE.CylinderGeometry(0.0775, 0.072, 0.04, 28), std('#b8372f'));
  const shards = H.bits(18, '#fff6e8', 0.03);
  const match = group(); limb(match, V(0, 0, 0), V(0, 0.16, 0), 0.012, std('#e0b36a')); put(match, new THREE.SphereGeometry(0.026, 12, 10), std('#c9372c'), 0, 0.17, 0); const matchFire = H.fire(0.16, { logs: false });
  const boost = [H.fire(0.55, { logs: false }), H.fire(0.55, { logs: false })], smoke = H.puffs(26, '#e8e4dc'), debris = H.bits(36, '#f3e3c0', 0.06);
  // ceiling with a jagged hole (only after the launch)
  const HX = 0.2, HZ = -0.6, CY = 2.45;
  const ceil = group(); { const s = new THREE.Shape(); s.moveTo(-5, -5); s.lineTo(5, -5); s.lineTo(5, 5); s.lineTo(-5, 5); s.closePath(); const h = new THREE.Path(), jag = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = (i % 2 ? 0.44 : 0.66); jag.push(V(Math.cos(a) * r + HX, Math.sin(a) * r - HZ, 0)); } jag.forEach((p, i) => (i ? h.lineTo(p.x, p.y) : h.moveTo(p.x, p.y))); s.holes.push(h); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#e6d2ac', side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = CY; ceil.add(m); const disc = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ color: '#56aef0', side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2; disc.position.set(HX, CY + 0.03, HZ); ceil.add(disc); for (let i = 0; i < 18; i++) limb(ceil, V(jag[i].x, CY, -jag[i].y), V(jag[i + 1].x, CY, -jag[i + 1].y), 0.022, std('#8a6238')); for (let i = 1; i < 18; i += 3) { const p = put(ceil, box(0.2, 0.03, 0.3, 0.008), std('#e6d2ac'), jag[i].x, CY - 0.13, -jag[i].y); p.rotation.set(0.9 * Math.sin(i), i, 0.8 * Math.cos(i)); } }

  // ---------- I see it 1: rock concert ----------
  const stage = group(); sky(stage, '#1a0840', '#7a1f8f'); H.rig(stage, { key: '#ffe2c0', k: 2.0, rim: '#ff4fd0', r: 2.6, fill: 0.8, top: '#a98cff', low: '#3a1550', front: 1.1 });
  put(stage, box(6, 0.5, 3, 0.05), std('#2a1648', { roughness: 0.35 }), 0, -0.25, 0); for (let i = -8; i <= 8; i++) put(stage, new THREE.SphereGeometry(0.04, 10, 8), std('#ffe27a', { emissive: '#ffcf3a', emissiveIntensity: 2 }), i * 0.2, 0.0, 1.5);
  const beams = ['#ff3fb0', '#3fd8ff', '#ffe23f', '#7bff6a'].map((c, i) => { const g = group(stage); g.position.set(-1.8 + i * 1.2, 4.2, -1.8); const m = new THREE.Mesh(new THREE.ConeGeometry(0.6, 4.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.y = -2.3; g.add(m); put(g, new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshBasicMaterial({ color: c })); return g; });
  const fans = Array.from({ length: 27 }, (_, i) => { const g = group(stage), col = ['#ff6a8a', '#ffd23c', '#4fd1ff', '#8cff7a', '#c58cff'][i % 5], m = std(col, { emissive: col, emissiveIntensity: 0.3 }); g.position.set(((i % 9) - 4) * 0.42 + (Math.floor(i / 9) % 2) * 0.2, -0.35 + Math.floor(i / 9) * 0.3, -1.75 - Math.floor(i / 9) * 0.45); put(g, new THREE.CapsuleGeometry(0.11, 0.2, 6, 12), m, 0, 0.3, 0); put(g, new THREE.SphereGeometry(0.11, 16, 12), std(['#ffdbac', '#c68642', '#8d5524'][i % 3]), 0, 0.6, 0); for (const s of [-1, 1]) limb(g, V(s * 0.1, 0.45, 0), V(s * 0.22, 0.85, 0), 0.04, m); return g; });
  const kit = group(stage); { const gold = std('#ffcf4a', { metalness: 0.8, roughness: 0.25, emissive: '#7a5200', emissiveIntensity: 0.35 }); const drum = (x, y, z, r, h, c, tilt) => { const g = group(kit); g.position.set(x, y, z); g.rotation.x = tilt; put(g, new THREE.CylinderGeometry(r, r, h, 36), std(c, { roughness: 0.25, metalness: 0.3 })); for (const s of [-1, 1]) put(g, new THREE.TorusGeometry(r, 0.018, 8, 36), gold, 0, s * h / 2, 0).rotation.x = Math.PI / 2; put(g, new THREE.CircleGeometry(r * 0.94, 36), std('#fff7e6'), 0, h / 2 + 0.004, 0).rotation.x = -Math.PI / 2; return g; };
    const bass = drum(0, 0.22, 0.78, 0.22, 0.2, '#e0342c', Math.PI / 2); const star = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.283 - 1.571, r = i % 2 ? 0.07 : 0.16; i ? star.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } put(kit, new THREE.ShapeGeometry(star), std('#e0342c'), 0, 0.22, 0.89); drum(-0.3, 0.4, 0.6, 0.15, 0.14, '#2f8fd8', 0.25); drum(0.3, 0.4, 0.6, 0.15, 0.14, '#2f8fd8', 0.25); for (const s of [-1, 1]) { limb(kit, V(s * 0.55, 0, 0.5), V(s * 0.55, 0.55, 0.5), 0.014, H.mats.steel); const c = put(kit, new THREE.CylinderGeometry(0.19, 0.19, 0.012, 36), gold, s * 0.55, 0.57, 0.5); c.rotation.z = s * 0.18; } }
  const jets = [-1, 1].map((s) => { const f = H.fire(0.7, { logs: false }, stage); f.position.set(s * 0.85, 0, -0.3); return f; });
  const starShades = group(kid.parts.head); { const m = new THREE.MeshStandardMaterial({ color: '#ff2f9a', emissive: '#c0106a', emissiveIntensity: 0.5, roughness: 0.25 }); for (const s of [-1, 1]) { const sh = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.283 + 1.571, r = i % 2 ? 0.14 : 0.29; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const o = put(starShades, new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), m, s * 0.27, 0.06, 0.66); const l = put(o, new THREE.CircleGeometry(0.1, 20), std('#141022', { roughness: 0.15 }), 0, 0, 0.046); l.castShadow = false; } limb(starShades, V(-0.08, 0.08, 0.68), V(0.08, 0.08, 0.68), 0.025, m); }

  // ---------- I see it 2: desert and horse ----------
  const desert = group(); sky(desert, '#2f8fe8', '#ffe0a8'); H.rig(desert, { key: '#fff0d0', k: 2.6, top: '#fff2d8', low: '#c0783c', rim: '#ffd0a0' });
  { const f = put(desert, new THREE.PlaneGeometry(160, 160), std('#e8a95a', { roughness: 1 })); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
  for (const [x, z, w, h] of [[-7, -18, 3.4, 4.2], [-2, -30, 5, 3.4], [6, -22, 2.8, 5.4], [11, -28, 4, 3]]) { put(desert, new THREE.CylinderGeometry(w * 0.55, w * 0.75, h, 9), std('#c0603a', { roughness: 1, flatShading: true }), x, h / 2, z); put(desert, new THREE.CylinderGeometry(w * 0.57, w * 0.57, 0.5, 9), std('#d9804a', { flatShading: true }), x, h, z); }
  { const sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: '#fff2b0', fog: false })); sun.position.set(-9, 8, -45); desert.add(sun); }
  const scroll = []; for (let i = 0; i < 16; i++) { const g = group(desert), m = std('#3f9a52', { roughness: 0.8 }); if (i % 2) { limb(g, V(0, 0, 0), V(0, 0.9, 0), 0.12, m); limb(g, V(0, 0.45, 0), V(0.3, 0.5, 0), 0.07, m); limb(g, V(0.3, 0.5, 0), V(0.3, 0.8, 0), 0.07, m); limb(g, V(0, 0.3, 0), V(-0.26, 0.36, 0), 0.06, m); limb(g, V(-0.26, 0.36, 0), V(-0.26, 0.6, 0), 0.06, m); } else put(g, new THREE.DodecahedronGeometry(0.16, 0), std('#b0683c', { flatShading: true }), 0, 0.08, 0); g.userData = { x: i * 0.95, z: -1.4 - (i % 5) * 1.1 }; scroll.push(g); }
  const horse = group(desert), legs = []; { const coat = std('#8a4f2a', { roughness: 0.75 }), mane = std('#33190c', { roughness: 0.9 }), hoof = std('#2a1c14');
    limb(horse, V(-0.34, 0.74, 0), V(0.3, 0.74, 0), 0.23, coat); limb(horse, V(0.34, 0.8, 0), V(0.62, 1.1, 0), 0.12, coat); const head = group(horse); head.position.set(0.66, 1.17, 0); head.rotation.z = -0.5; limb(head, V(-0.02, 0, 0), V(0.2, 0, 0), 0.12, coat); put(head, new THREE.SphereGeometry(0.1, 20, 14), std('#c98a5a'), 0.27, -0.01, 0); for (const s of [-1, 1]) { put(head, new THREE.ConeGeometry(0.045, 0.14, 10), coat, -0.02, 0.15, s * 0.065); put(head, new THREE.SphereGeometry(0.034, 14, 10), std('#ffffff'), 0.08, 0.05, s * 0.105); put(head, new THREE.SphereGeometry(0.02, 12, 8), std('#111111', { roughness: 0.1 }), 0.095, 0.05, s * 0.133); put(head, new THREE.SphereGeometry(0.017, 8, 6), hoof, 0.35, 0.01, s * 0.045); }
    for (let i = 0; i < 9; i++) { const u = i / 8; limb(horse, V(lerp(0.66, 0.24, u), lerp(1.29, 0.98, u), 0), V(lerp(0.54, 0.1, u), lerp(1.31, 1.02, u), 0), 0.045, mane); } for (const z of [-0.06, 0, 0.06]) limb(horse, V(-0.55, 0.82, z), V(-0.85, 0.5, z * 2), 0.04, mane);
    put(horse, box(0.34, 0.07, 0.5, 0.03), std('#d9372c'), -0.04, 0.955, 0);
    for (const [x, z] of [[0.3, 0.13], [0.3, -0.13], [-0.34, 0.13], [-0.34, -0.13]]) { const g = group(horse); g.position.set(x, 0.66, z); limb(g, V(0, 0, 0), V(0, -0.56, 0), 0.06, coat); put(g, new THREE.CylinderGeometry(0.065, 0.078, 0.09, 14), hoof, 0, -0.61, 0); legs.push(g); } }
  const dust = H.puffs(22, '#ffd9a0', desert);

  // ---------- I see it 3: pirate ship ----------
  const sea = group(); sky(sea, '#1f7fe0', '#c8ecff'); H.rig(sea, { key: '#fff4e0', k: 2.6, top: '#e0f4ff', low: '#2f6f90' });
  const waterG = new THREE.PlaneGeometry(60, 60, 120, 120); waterG.rotateX(-Math.PI / 2); const water = put(sea, waterG, std('#1f86c8', { roughness: 0.25, metalness: 0.15, flatShading: true })); water.castShadow = false; const wp = waterG.attributes.position, wx = Float32Array.from({ length: wp.count }, (_, i) => wp.getX(i)), wz = Float32Array.from({ length: wp.count }, (_, i) => wp.getZ(i));
  const ship = group(sea); { const s = new THREE.Shape(); s.moveTo(-0.85, 0.42); s.lineTo(1.0, 0.5); s.quadraticCurveTo(0.8, -0.05, 0.45, -0.2); s.lineTo(-0.6, -0.2); s.quadraticCurveTo(-0.85, 0, -0.85, 0.42); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05 }); put(ship, geo, H.mats.darkWood, 0, 0, -0.35); put(ship, box(1.85, 0.07, 0.04, 0.015), std('#ffcf4a', { metalness: 0.6, roughness: 0.3 }), 0.03, 0.43, 0.41); for (const x of [-0.45, 0, 0.45]) { put(ship, new THREE.TorusGeometry(0.09, 0.022, 10, 28), std('#ffcf4a', { metalness: 0.7, roughness: 0.3 }), x, 0.19, 0.42); put(ship, new THREE.CircleGeometry(0.075, 24), std('#173046', { roughness: 0.2 }), x, 0.19, 0.415); }
    limb(ship, V(-0.45, 0.4, -0.2), V(-0.45, 1.75, -0.2), 0.04, H.mats.wood); const sg = new THREE.PlaneGeometry(0.95, 0.9, 16, 4), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.18 * Math.cos(sp.getX(i) / 0.95 * Math.PI)); sg.computeVertexNormals(); put(ship, sg, std('#ffffff', { side: THREE.DoubleSide, map: tex(128, 128, (g, w) => { g.fillStyle = '#fff6e2'; g.fillRect(0, 0, w, w); g.fillStyle = '#e0423a'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, w); }) }), -0.45, 1.14, -0.16); const sock = group(ship); sock.position.set(-0.45, 1.72, -0.2); limb(sock, V(0.05, 0, 0), V(0.28, 0, 0), 0.06, std('#3fbf6a')); limb(sock, V(0.28, 0, 0), V(0.33, -0.14, 0), 0.06, std('#3fbf6a')); put(sock, new THREE.SphereGeometry(0.065, 12, 10), std('#ffd23c'), 0.335, -0.16, 0); ship.userData.sock = sock; }
  const whale = group(sea); { const blue = std('#4a5fb8', { roughness: 0.35 }); put(whale, new THREE.SphereGeometry(0.65, 40, 28), blue).scale.set(1.15, 0.9, 0.9); put(whale, new THREE.SphereGeometry(0.6, 40, 28), std('#cfe0ff'), 0, -0.2, 0.08).scale.set(1.1, 0.7, 0.9); for (const s of [-1, 1]) { put(whale, new THREE.SphereGeometry(0.11, 20, 14), std('#ffffff'), s * 0.36, 0.12, 0.52); put(whale, new THREE.SphereGeometry(0.06, 16, 12), std('#101018', { roughness: 0.1 }), s * 0.35, 0.12, 0.62); } }
  const spout = H.puffs(22, '#e8f8ff', sea);

  // ---------- the sky above the house ----------
  const air = group(); sky(air, '#0b3f9e', '#4fa6f0'); H.rig(air, { key: '#fff4e0', k: 1.9, top: '#e0f4ff', low: '#90a8c0', fill: 0.7, front: 0.6 });
  const clouds = Array.from({ length: 9 }, (_, i) => { const g = group(air), m = std('#ffffff', { emissive: '#8fa8d0', emissiveIntensity: 0.3, roughness: 1 }); for (let k = 0; k < 4; k++) put(g, new THREE.SphereGeometry(0.34 - Math.abs(k - 1.5) * 0.07, 18, 14), m, (k - 1.5) * 0.3, (k % 2) * 0.09, 0).castShadow = false; g.userData = { x: ((i * 0.618) % 1) * 5 - 2.5, z: -1.6 - (i % 3) * 1.3, o: (i * 0.377) % 1 }; return g; });
  const house = group(air); { put(house, box(1.3, 0.8, 0.8, 0.04), std('#f3dcae'), 0, 0, 0); const roof = put(house, new THREE.ConeGeometry(1.05, 0.6, 4), std('#c9473a', { flatShading: true }), 0, 0.68, 0); roof.rotation.y = Math.PI / 4; put(house, new THREE.CircleGeometry(0.2, 9), std('#1a0f0a'), 0.05, 0.69, 0.56).rotation.x = -0.6; for (const x of [-0.35, 0.35]) put(house, box(0.28, 0.28, 0.03, 0.01), std('#7ed3ff', { emissive: '#3f90d0', emissiveIntensity: 0.4 }), x, 0.04, 0.41); }
  const trail = H.puffs(24, '#f0f0f4', air), sparks = H.sparkles(10);

  const face = new THREE.PointLight('#fff0dc', 1.4, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0008 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const lips = callMouth(timings), mood = (t, f) => kid.setFace(talkFace(f, lips(t)));
  const put3 = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); };
  const legsOn = (v) => { kid.parts.leftLeg.visible = kid.parts.rightLeg.visible = v; };
  const spoonAt = (s, side, rx, rz) => { const h = H.hand(kid, side); s.visible = true; s.position.copy(h); s.rotation.set(rx, 0, rz); };
  const BX = 0.62, BZ = -0.1, KX = -0.68, KZ = -0.05; // box and basket stand ready left and right
  const LAUNCH = 17.15;

  function update(t) {
    Object.assign(post, { flash: 0, aperture: 0.0008 });
    for (const g of [room.group, stage, desert, sea, air, ceil, potsG, boxO, basket, broom, mug, match, tube, ...spoons, starShades]) g.visible = false;
    mom.root.visible = hero.root.visible = false; legsOn(true); matchFire.visible = false; matchFire.update(t, 0); boost.forEach((f) => { f.visible = false; f.update(t, 0); });
    smoke.update(t, 0, 0, 0, 0); boost.forEach((f) => { f.rotation.z = 0; }); debris.burst(-1, 0, 0, 0); shards.burst(-1, 0, 0, 0); sparks.update(t, 0, 0, 0, 0, 0);
    kid.root.scale.setScalar(KS); if (kid.contactShadow) kid.contactShadow.visible = true;
    const J = kid.joints, M = mom.joints;
    const momView = (t < 1.6) || (t >= 4.4 && t < 5.9) || (t >= 8.7 && t < 10.2) || (t >= 13.0 && t < 19.4);

    if (momView) {
      room.group.visible = true; room.light.set(1); face.position.set(0.3, 1.5, 2.2); face.intensity = 1.3;
      mom.root.visible = true; put3(mom, -0.38, 0, -0.55, 0.22); mom.applyIdleBreathing(t, 5);
      hero.root.visible = true; H.sit(hero, 0.52, 0.56, -1.05, -0.2); hero.applyIdleBreathing(t, 3); H.reach(hero, 'left', V(0.64, 0.86, -0.62)); H.reach(hero, 'right', V(0.34, 0.86, -0.62));
      // everything stands ready from frame 0
      basket.visible = boxO.visible = broom.visible = true; basket.position.set(KX, 0, KZ); basket.rotation.set(0, 0, 0); boxO.position.set(BX, 0, BZ); boxO.rotation.set(0, -0.2, 0); broom.position.set(0.98, 0.68, -0.6); broom.rotation.set(-1.35, 0, -0.1);
      mug.visible = true; mug.rotation.set(0, 0, 0);
      const mugHand = (x, y, z) => { const h = H.reach(mom, 'left', V(x, y, z)); mug.position.set(h.x, h.y + 0.04, h.z + 0.08); };
      if (t < 1.6) { // pots
        mugHand(-0.2, 1.02, -0.2); potsG.visible = true; potsG.position.set(0, 0, 0.78);
        put3(kid, 0, 0, 0.4); const b = t * 3.4, L = Math.abs(Math.sin(Math.PI * b)), R = Math.abs(Math.cos(Math.PI * b));
        J.torso.rotation.z = Math.sin(Math.PI * b) * 0.07; J.head.rotation.z = Math.sin(Math.PI * b) * 0.14; kid.root.position.y = Math.abs(Math.sin(Math.PI * 2 * b)) * 0.015;
        H.reach(kid, 'left', V(0.27, 0.6 + L * 0.2, 0.66)); H.reach(kid, 'right', V(-0.27, 0.6 + R * 0.2, 0.66)); spoonAt(spoons[0], 'left', 1.25 + 0.9 * (1 - L), -0.15); spoonAt(spoons[1], 'right', 1.25 + 0.9 * (1 - R), 0.15);
        pots.forEach((p, i) => { p.scale.y = 1 - 0.07 * Math.max(0, 1 - (i ? R : L) * 4); });
        mood(t, 'joy'); mom.setFace(t < 0.6 ? 'deadpan' : 'pain'); if (t > 0.6) { M.head.rotation.z = -0.14; H.reach(mom, 'right', V(-0.68, 1.56, -0.4)); }
        cam(t, mix([0, 1.48, 3.75], [0, 1.48, 3.9], t / 1.6), [0, 0.98, 0.1], 36, [[0.02, 0.02, 0.3], [0.9, 0.02, 0.3]]);
      } else if (t < 5.9) { // broom
        mugHand(-0.2, 1.05, -0.2);
        const s = t - 4.4, hop = Math.abs(Math.sin(s * 8)), x = lerp(-0.14, 0.12, s / 1.5);
        put3(kid, x, hop * 0.1, 0.45, 0.45); J.leftLeg.rotation.x = Math.sin(s * 8) * 0.6; J.rightLeg.rotation.x = -Math.sin(s * 8) * 0.6; J.head.rotation.x = -0.05 - hop * 0.08;
        broom.position.set(x + 0.02, 0.36 + hop * 0.1, 0.45); broom.rotation.set(-0.34, 0.45, 0, 'YXZ');
        broom.updateMatrixWorld(true); H.reach(kid, 'left', broom.localToWorld(V(0.02, 0, 0.36))); H.reach(kid, 'right', broom.localToWorld(V(-0.02, 0, 0.36)));
        mood(t, 'joy'); mom.setFace('blank'); M.head.rotation.y = lerp(-0.2, 0.2, s / 1.5);
        cam(t, [0, 1.45, 3.9], [0, 0.98, 0.1]);
      } else if (t < 10.2) { // basket
        mugHand(-0.22, 1.1, -0.2);
        const s = t - 8.7, rock = Math.sin(s * 5) * 0.07; basket.position.set(0, 0, 0.45); basket.rotation.z = rock;
        put3(kid, 0, -0.22, 0.45); legsOn(false); J.torso.rotation.z = rock; J.head.rotation.y = lerp(-0.3, 0.25, E(s, 0.2, 1.3));
        kid.root.updateMatrixWorld(true); const mo = H.mouthOf(kid), eye = V(mo.x - 0.07, mo.y + 0.13, mo.z + 0.14);
        tube.visible = true; tube.position.copy(eye); tube.rotation.set(Math.PI / 2, 0, 0.25); H.reach(kid, 'right', V(eye.x - 0.09, eye.y - 0.06, eye.z + 0.04)); H.reach(kid, 'left', V(0.3, 0.44, 0.8));
        mood(t, 'happy'); mom.setFace('sus'); M.head.rotation.z = 0.12;
        cam(t, [0, 1.42, 3.8], [0, 0.96, 0.1]);
      } else if (t < 18.0) { // the box
        const s = t - 13.0, go = Math.pow(seg(t, LAUNCH, 17.75), 2), rumble = E(t, 16.45, 16.8) * (1 - seg(t, LAUNCH, LAUNCH + 0.2));
        const bx = lerp(0, HX, go) + Math.sin(t * 61) * 0.012 * rumble, by = go * 2.9, bz = lerp(0.45, HZ, go);
        boxO.position.set(bx, by, bz); boxO.rotation.set(0, 0, Math.sin(t * 47) * 0.04 * rumble);
        put3(kid, bx, by - 0.22, bz); legsOn(false); if (kid.contactShadow) kid.contactShadow.visible = false;
        H.reach(kid, 'left', V(bx + 0.3, by + 0.45, bz + 0.3)); H.reach(kid, 'right', V(bx - 0.3, by + 0.45, bz + 0.3));
        const count = Math.abs(Math.sin(s * 6)) * (s > 0.3 && s < 1.9 ? 1 : 0); J.head.rotation.x = -0.05 * count;
        if (t > 15.5 && t < LAUNCH) { J.head.rotation.y = 0.55 * E(t, 15.6, 15.9) * (1 - E(t, 16.7, 16.9)); J.head.rotation.x = 0.12 * (1 - E(t, 16.7, 16.9)); }
        mood(t, t < 15.7 ? (t < 14.6 ? 'smug' : 'joy') : t < 16.45 ? 'sus' : t < LAUNCH ? 'shock' : 'joy');
        // Mom sips her coffee, sure it is just a box
        const sip = E(s, 0.2, 0.7) * (1 - E(t, 16.4, 16.7)); mugHand(lerp(-0.2, -0.3, sip), lerp(1.02, 1.3, sip), lerp(-0.2, -0.18, sip));
        mom.setFace(t < 16.45 ? 'happy' : t < LAUNCH ? 'blank' : 'shock'); M.head.rotation.x = t < 16.4 ? -0.06 : -0.3 * go; M.head.rotation.z = t < 16.4 ? 0.08 : 0;
        // Hussly gets up, walks over, lights one match
        if (t > 15.0) { const w = E(t, 15.05, 15.85), kneel = E(t, 15.85, 16.2), away = E(t, 16.7, 17.0);
          if (t < 15.85) { put3(hero, lerp(0.62, 0.72, w), 0, lerp(-0.75, 0.35, w), -0.35); hero.joints.leftLeg.rotation.x = Math.sin((t - 15) * 14) * 0.45; hero.joints.rightLeg.rotation.x = -Math.sin((t - 15) * 14) * 0.45; }
          else { put3(hero, 0.72 + 0.12 * away, -0.2 * kneel * (1 - away), 0.35, -0.5); hero.joints.torso.rotation.x = 0.22 * kneel * (1 - away); hero.joints.head.rotation.y = -0.25; }
          hero.applyIdleBreathing(t, 3);
          if (t > 15.85) { const reach = E(t, 16.05, 16.45) * (1 - away); const h = H.reach(hero, 'right', V(lerp(0.55, 0.4, reach), lerp(0.75, 0.12, reach), lerp(0.55, 0.72, reach))); if (t < 16.75) { match.visible = true; match.position.copy(h); match.rotation.set(0.2, 0, 1.15); if (t > 16.4) { match.updateMatrixWorld(true); const tip = match.localToWorld(V(0, 0.17, 0)); matchFire.visible = true; matchFire.position.set(tip.x, tip.y - 0.03, tip.z + 0.02); matchFire.update(t, 0.9); } } }
        }
        if (t > 16.55 && t < 17.95) { const pw = E(t, 16.55, LAUNCH); boost.forEach((f, i) => { f.visible = true; const q = i ? 1 : -1; f.position.set(bx + q * 0.3, by + 0.03 - 0.6 * pw, bz + 0.18); f.scale.setScalar(0.35 + 0.35 * pw); f.update(t * 1.7, 0.45 + 0.35 * pw); f.light.intensity *= 0.3; if (by < 0.6) { f.position.y = Math.max(0.02, f.position.y); f.scale.y = 0.3 + 0.45 * clamp01(go * 3); } }); smoke.update(t * 2, bx, 0.05, bz + 0.1, pw, 0.6, 0.55, 0.42); }
        if (t > 17.55) { ceil.visible = true; debris.burst(t - 17.55, HX, CY - 0.1, HZ, 0.45, 0); post.flash = 0.35 * (1 - seg(t, 17.55, 17.8)); }
        const near = E(t, 14.8, 15.4), up = E(t, LAUNCH, 17.7);
        cam(t, mix(mix([0, 1.4, 3.5], [0.14, 1.45, 4.2], near), [0.05, 1.0, 5.6], up), mix(mix([0, 0.95, 0.1], [0.14, 0.94, 0.1], near), [0.05, 1.95, -0.3], up), 36, [[16.55, 0.02, 0.6], [LAUNCH, 0.07, 0.6], [17.55, 0.07, 0.4]]);
      } else { // Mom sees it: a hole in her roof
        const s = t - 18.0; ceil.visible = true; boxO.visible = false; kid.root.visible = false; debris.burst(t - 17.55, HX, CY - 0.1, HZ, 0.45, 0);
        put3(mom, -0.2, 0, 0.15, 0.1); mom.applyIdleBreathing(t, 5); M.head.rotation.x = -0.34 * (1 - E(s, 0.65, 0.85)) - 0.3 * E(s, 1.05, 1.3);
        const fall = Math.max(0, s - 0.3), h = H.reach(mom, 'left', V(0.2, 1.1, 0.5)); H.reach(mom, 'right', V(-0.55, 1.12, 0.45));
        if (s < 0.3) mug.position.set(h.x, h.y + 0.04, h.z + 0.08); else { const y = 1.1 - 4.9 * fall * fall; mug.position.set(h.x + 0.03, Math.max(0.07, y), h.z + 0.1); mug.rotation.z = -fall * 6; if (y < 0.07) { mug.visible = false; shards.burst(s - 0.76, h.x, 0.1, h.z + 0.1, 0.35, 0); } }
        mom.setFace(s < 0.65 ? 'scream' : 'shock'); H.sit(hero, 0.62, 0.56, -1.05, -0.2); H.reach(hero, 'left', V(0.74, 0.86, -0.62)); H.reach(hero, 'right', V(0.44, 0.86, -0.62));
        smoke.update(t, HX, 0.05, 0.4, 0.8 * (1 - seg(s, 0.2, 1.3)), 0.7, 0.45, 0.35);
        face.position.set(0, 1.3, 2.4); cam(t, mix([0, 0.95, 3.9], [-0.05, 0.98, 3.65], s / 1.4), [-0.1, 1.55, -0.3], 36, [[18.76, 0.03, 0.3]]);
      }
    } else if (t < 4.4) { // ---- rock star
      stage.visible = true; face.position.set(0, 1.6, 2.2); face.intensity = 1.8; const s = t - 1.6, b = t * 3.2;
      beams.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.2 + i * 1.7) * 0.45; g.rotation.x = 0.15; });
      fans.forEach((g, i) => { g.position.y = -0.35 + Math.floor(i / 9) * 0.3 + Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.16; });
      put3(kid, 0, 0.12, 0.16); kit.visible = true; starShades.visible = true;
      const L = Math.abs(Math.sin(Math.PI * b)), R = Math.abs(Math.cos(Math.PI * b)), solo = E(t, 3.3, 3.55);
      J.head.rotation.z = Math.sin(Math.PI * b) * 0.16 * (1 - solo); J.head.rotation.x = 0.1 * Math.abs(Math.sin(Math.PI * b * 2)) * (1 - solo) - 0.1 * solo; J.torso.rotation.z = Math.sin(Math.PI * b) * 0.06;
      H.reach(kid, 'left', mixV(V(0.34, 0.62 + L * 0.25, 0.58), V(0.46, 1.34, 0.45), solo)); H.reach(kid, 'right', mixV(V(-0.34, 0.62 + R * 0.25, 0.58), V(-0.46, 1.34, 0.45), solo));
      spoonAt(spoons[0], 'left', lerp(1.2 + 0.9 * (1 - L), 0.1, solo), -0.15 - 0.3 * solo); spoonAt(spoons[1], 'right', lerp(1.2 + 0.9 * (1 - R), 0.1, solo), 0.15 + 0.3 * solo);
      jets.forEach((f) => { f.update(t * 1.5, 0.85 * E(t, 3.35, 3.55)); f.light.intensity *= 0.35; });
      mood(t, t < 2.15 ? 'joy' : t < 3.4 ? 'smug' : 'joy');
      cam(t, mix([0, 1.25, 4.3], [0, 1.2, 3.55], E(s, 0, 1.6)), [0, 0.92, 0.1], 36, [[3.35, 0.05, 0.5]]);
      if (t > 3.4) sparks.update(t, 0, 0.8, 0.7, 0.72, 0.8);
    } else if (t < 8.7) { // ---- the horse
      desert.visible = true; face.position.set(0.2, 1.8, 2.4); face.intensity = 1.2; const s = t - 5.9, b = s * 11, up = Math.abs(Math.sin(b * 0.5)) * 0.09, leap = Math.sin(Math.PI * seg(t, 7.35, 8.15)) * 0.32;
      scroll.forEach((g) => { g.position.set((((g.userData.x - s * 4.2) % 15.2) + 15.2) % 15.2 - 7.6, 0, g.userData.z); });
      horse.position.set(-0.05, up + leap, 0); horse.rotation.set(0, -0.62, 0, 'YXZ'); horse.rotation.z = Math.sin(b * 0.5 + 0.8) * 0.06 + 0.16 * Math.sin(seg(t, 7.35, 8.15) * 6.283);
      legs.forEach((g, i) => { g.rotation.z = Math.sin(b * 0.9 + (i < 2 ? 0 : 2.4) + (i % 2) * 0.7) * 0.75 * (1 - leap * 2) + (i < 2 ? 1 : -1) * leap * 2.6; });
      put3(kid, 0, 0.99 - 2 * 0.3 * KS * 0.78 + up + leap, 0.02, 0.05); J.leftLeg.rotation.set(-0.9, 0, 0.42); J.rightLeg.rotation.set(-0.9, 0, -0.42); if (kid.contactShadow) kid.contactShadow.visible = false;
      J.head.rotation.z = Math.sin(b * 0.5) * 0.06; J.torso.rotation.x = 0.05 * Math.sin(b);
      const wave = E(t, 6.45, 6.7); H.reach(kid, 'left', V(lerp(0.3, 0.55 + Math.sin(t * 12) * 0.08, wave), lerp(1.05 + up + leap, 1.75 + leap, wave), 0.4)); H.reach(kid, 'right', V(-0.14, 1.0 + up + leap, 0.4));
      dust.update(t * 1.6, -0.5, 0.05, -0.2, 0.9, 0.55, 0.35, 0.4);
      mood(t, t < 7.35 ? 'joy' : t < 7.8 ? 'shock' : 'smug');
      cam(t, mix([0.1, 1.55, 5.0], [0.1, 1.6, 4.55], E(s, 0, 2.8)), [0.1, 1.33, 0], 36, [[8.15, 0.05, 0.4]]);
    } else { // ---- pirate ship or the flight
      if (t < 13.0) {
        sea.visible = true; face.position.set(0.3, 1.7, 2.6); face.intensity = 1.2; const s = t - 10.2, roll = Math.sin(t * 2.6) * 0.06, bob = Math.sin(t * 2.6 + 1) * 0.05;
        for (let i = 0; i < wp.count; i++) wp.setY(i, Math.sin(wx[i] * 1.6 + t * 2.6) * 0.09 + Math.sin(wz[i] * 2.1 - t * 2.1 + wx[i] * 0.7) * 0.07); wp.needsUpdate = true;
        ship.position.set(0, 0.12 + bob, 0.2); ship.rotation.z = roll; ship.userData.sock.rotation.y = Math.sin(t * 9) * 0.3;
        put3(kid, 0.14, 0.34 + bob, 0.2); kid.root.rotation.z = roll; if (kid.contactShadow) kid.contactShadow.visible = false;
        const lookU = 1 - E(t, 10.75, 11.0);
        kid.root.updateMatrixWorld(true); const mo = H.mouthOf(kid), eye = V(mo.x - 0.07, mo.y + 0.13, mo.z + 0.15);
        const rest = V(-0.3, 0.86 + bob, 0.66); tube.visible = true; const tp = rest.clone().lerp(eye, lookU); tube.position.copy(tp); tube.rotation.set(Math.PI / 2 * lookU, 0, 0.25 * lookU + 0.5 * (1 - lookU));
        H.reach(kid, 'right', V(tp.x - 0.09, tp.y - 0.07, tp.z + 0.02)); const hail = E(t, 11.0, 11.2) * (1 - E(t, 11.8, 12.0)); H.reach(kid, 'left', V(0.14 + 0.4 + 0.06 * Math.sin(t * 11) * hail, lerp(0.72, 1.45, hail) + bob, 0.55));
        const rise = ease.back(seg(t, 11.6, 12.15), 1.2); whale.visible = t > 11.55; whale.position.set(0.42, lerp(-1.0, 1.08, rise) + bob * 0.5, -1.55); whale.rotation.z = Math.sin(t * 3) * 0.06;
        spout.update(t * 2.2, 0.42, 1.65, -1.5, rise > 0.9 ? 1 : 0, 0.9, 0.3, 0.24);
        J.head.rotation.y = 0.5 * E(t, 12.0, 12.2) * (1 - E(t, 12.5, 12.7));
        mood(t, t < 11.0 ? 'happy' : t < 12.05 ? 'smug' : t < 12.55 ? 'shock' : 'joy');
        cam(t, mix([0.08, 1.55, 4.15], [0.12, 1.5, 3.7], E(s, 0, 2.8)), [0.12, 1.08, 0], 36, [[11.95, 0.05, 0.5]]);
      } else { // Hi, Mom!
        air.visible = true; face.position.set(0.3, 1.8, 2.6); face.intensity = 0.5; const s = t - 19.4;
        const by = 0.75 + ease.out(seg(s, 0, 0.7)) * 0.3 + Math.sin(t * 4) * 0.035, bx = Math.sin(t * 2.3) * 0.06, tilt = Math.sin(t * 2.3) * 0.08;
        boxO.visible = true; boxO.position.set(bx, by, 0.2); boxO.rotation.set(0, 0, tilt);
        put3(kid, bx, by - 0.22, 0.2); kid.root.rotation.z = tilt; legsOn(false); if (kid.contactShadow) kid.contactShadow.visible = false;
        H.reach(kid, 'left', V(bx + 0.52 + Math.sin(t * 13) * 0.09, by + 0.98, 0.5)); H.reach(kid, 'right', V(bx - 0.3, by + 0.44, 0.5));
        boost.forEach((f, i) => { f.visible = true; f.position.set(bx + (i ? 0.25 : -0.25), by + 0.02, 0.2); f.rotation.z = Math.PI; f.scale.setScalar(0.62); f.update(t * 1.8, 0.85); });
        trail.update(t * 2.4, bx, by - 0.55, 0.0, 0.9, -1.1, 0.2, 0.32);
        clouds.forEach((c) => { const u = (c.userData.o + s * 0.45) % 1; c.position.set(c.userData.x, lerp(4.2, -1.2, u), c.userData.z); });
        house.position.set(-0.45, lerp(0.55, 0.15, seg(s, 0, 2.5)), -1.2); house.scale.setScalar(lerp(0.75, 0.42, ease.out(seg(s, 0, 2.5))));
        mood(t, s < 0.15 ? 'joy' : s < 1.4 ? 'joy' : 'love'); J.head.rotation.z = -0.1 + Math.sin(t * 4) * 0.04;
        sparks.update(t, bx, by + 0.45, 0.6, 0.65, s > 0.5 ? 1 : 0);
        cam(t, mix([0, 1.6, 4.2], [0, 1.6, 4.6], E(s, 0, 3)), [0, 1.48, 0]);
      }
    }
  }
  function mixV(a, b, u) { return a.lerp(b, u); }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.5, 0.92], exposure: 1.05 };
}
