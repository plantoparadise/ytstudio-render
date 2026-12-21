// "Nobody stands taller than the King." The farmer grows a sunflower. Golden-hour royal garden where everything is cut flat.
// 0 rule (giant golden shears snip a tree) | 1 sunflower | 2 AURA WALK, shears shatter on him | 3 "I can cut it" | 4 "Let it grow"
// 5 flower shoots into the sky, farmer rides a leaf | 6 King "BOW!" | 7 "He's really heavy" | 8 it bows: the King becomes its face, farmer waters him
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, makeShockwave } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, width / height, 0.05, 600);
  const N = 9, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 }));
  const S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const mouth = makeMouth(timings);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  let sd = 991; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- golden hour ----------
  const L = K.night({ top: '#123c63', low: '#ff9a48', fog: '#c9785a', near: 24, far: 110 });
  scene.traverse((o) => { if (o.material === L.sky) o.visible = false; });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { dk: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform float dk; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float y = clamp(vD.y,0.,1.); vec3 lo = vec3(.98,.46,.16), mid = vec3(.62,.24,.30), hi = vec3(.035,.13,.27); vec3 c = mix(lo, mid, smoothstep(0.02,.22,y)); c = mix(c, hi, smoothstep(.2,.62,y));
      vec2 q = vec2(vD.x*3.2 + vD.z*1.3, y*14.); float cl = n(q)*.6 + n(q*2.7)*.4; c = mix(c, vec3(1.,.62,.36), smoothstep(.56,.82,cl)*(1.-smoothstep(.15,.7,y))*.75); c *= 1. - dk*.45; gl_FragColor = vec4(c,1.); }` }));
  scene.add(sky);
  L.key.color.set('#ffd29a'); L.rim.color.set('#ffb057'); L.fill.color.set('#8ab4ff');
  scene.add(new THREE.HemisphereLight('#ffe2b8', '#3c5a2a', 0.55));

  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const mesh = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const grassT = K.tex(512, 512, (g, w) => { g.fillStyle = '#5d8a35'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.strokeStyle = ['#79a843', '#456c27', '#8fb84c', '#3f6123'][i % 4]; g.lineWidth = 2; const x = rnd() * w, y = rnd() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 6 - rnd() * 8); g.stroke(); } }, [30, 30]);
  const ground = mesh(new THREE.PlaneGeometry(240, 240), std('#ffffff', { map: grassT }), 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  const pathT = K.tex(256, 256, (g, w) => { g.fillStyle = '#a98a68'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = `hsl(30,28%,${50 + rnd() * 16}%)`; g.beginPath(); g.roundRect(x * 44 + (y % 2) * 20 - 16, y * 32 + 2, 40, 28, 8); g.fill(); } }, [2, 16]);
  const path = mesh(new THREE.PlaneGeometry(4.4, 60), std('#ffffff', { map: pathT }), 0.3, 0.012, 6); path.rotation.x = -Math.PI / 2; path.castShadow = false;
  const soil = mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.16, 28), std('#4a2e1c'), -1.2, 0.06, -0.6);
  { const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.24, 4), std('#6f9c3a'), 1400), o = new THREE.Object3D(); for (let i = 0; i < 1400; i++) { let x = (rnd() - 0.5) * 26; if (Math.abs(x - 0.3) < 2.4) x += x > 0.3 ? 2.6 : -2.6; o.position.set(x, 0.09, (rnd() - 0.6) * 26); o.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5); o.scale.setScalar(0.6 + rnd()); o.updateMatrix(); tuft.setMatrixAt(i, o.matrix); } scene.add(tuft);
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), std('#ffffff', { emissive: '#553322' }), 260), c = new THREE.Color(); for (let i = 0; i < 260; i++) { const s = rnd() > 0.5 ? 1 : -1; o.position.set(0.3 + s * (2.4 + rnd() * 6), 0.17, (rnd() - 0.55) * 22); o.scale.setScalar(1); o.updateMatrix(); fl.setMatrixAt(i, o.matrix); fl.setColorAt(i, c.set(['#ff6b6b', '#ffd6e8', '#ffffff', '#c79bff'][i % 4])); } scene.add(fl); }
  // the whole town is trimmed flat: hedges, trees and roofs all cut to the same line
  const leafT = K.tex(256, 256, (g, w) => { g.fillStyle = '#2f5a2a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = ['#4a7d35', '#234a22', '#659443'][i % 3]; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 7, 4, rnd() * 3, 0, 7); g.fill(); } }, [3, 1]);
  const leafM = std('#ffffff', { map: leafT, bumpMap: leafT, bumpScale: 4 }), trunkM = std('#6b4528');
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) mesh(new RoundedBoxGeometry(1.4, 1.5, 3, 2, 0.12), leafM, 0.3 + s * 7.6, 0.75, 8 - i * 3.4);
  for (let i = -8; i <= 8; i++) mesh(new RoundedBoxGeometry(3.2, 1.6, 1.4, 2, 0.12), leafM, i * 3.4, 0.8, -15);
  const flatTree = (x, z, h = 2.6) => { mesh(new THREE.CylinderGeometry(0.16, 0.24, h, 10), trunkM, x, h / 2, z); mesh(new THREE.CylinderGeometry(1.15, 0.95, 0.8, 18), leafM, x, h + 0.4, z); };
  for (const [x, z] of [[-6.2, -7], [6.6, -9], [-9.5, -12], [9, -3], [-9, 1], [3.6, -12], [-3.4, -12.5]]) flatTree(x, z);
  const wallC = ['#e8cfa8', '#d9a07a', '#b9c7c4', '#e5d6b8'];
  for (let i = -7; i <= 7; i++) { const x = i * 5 + (rnd() - 0.5), z = -21 - rnd() * 3; mesh(new THREE.BoxGeometry(3.8, 3.4, 3), std(wallC[(i + 7) % 4]), x, 1.7, z); mesh(new THREE.BoxGeometry(4.2, 0.35, 3.3), std('#9a3f33'), x, 3.55, z); for (const dx of [-0.9, 0.9]) mesh(new THREE.BoxGeometry(0.7, 0.9, 0.1), std('#ffd27a', { emissive: '#ff9a2a', emissiveIntensity: 0.7 }), x + dx, 1.9, z + 1.53); }
  for (let i = 0; i < 22; i++) { const m = mesh(new THREE.SphereGeometry(9, 20, 10), std(i % 2 ? '#5a6b45' : '#465a40'), -105 + i * 10, -3, -48 - (i % 3) * 7); m.scale.set(1.3, 0.55 + (i % 4) * 0.1, 0.6); }

  // ---------- cast ----------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { const m = o.material; if (o.isMesh && m?.color && !m.map && m.color.getHSL({}).l > 0.75) { o.material = m.clone(); o.material.color.set('#8f94a6'); } });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9);
  const king = K.fabric(avatarKit.createAvatar({ skin: '#f2c29b', shirt: '#a3142c', pants: '#4a1030', shoe: '#c8963a', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#d8d4cc', height: 1.0 }, { name: 'king' })); scene.add(king.root);
  const gold = std('#ffc540', { metalness: 0.85, roughness: 0.28, emissive: '#6a3a00', emissiveIntensity: 0.45 }), ruby = std('#e0203c', { metalness: 0.4, roughness: 0.2, emissive: '#7a0014' });
  // royal robe: ermine collar + cape (rides his torso)
  { const T = king.parts.torso; mesh(new RoundedBoxGeometry(2.3, 0.5, 1.4, 3, 0.2), std('#f4efe4'), 0, 0.85, 0, T); for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.07, 8, 6), std('#151010'), -0.9 + i * 0.3, 0.83, 0.72, T); mesh(new RoundedBoxGeometry(2.3, 3.4, 0.14, 2, 0.06), std('#6d0c22'), 0, -0.85, -0.68, T).rotation.x = 0.06; mesh(new THREE.OctahedronGeometry(0.2), gold, 0, 0.45, 0.56, T); }
  const crown = new THREE.Group(); { mesh(new THREE.CylinderGeometry(0.66, 0.6, 0.34, 24), gold, 0, 0, 0, crown); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; mesh(new THREE.ConeGeometry(0.15, 0.55, 8), gold, Math.cos(a) * 0.54, 0.4, Math.sin(a) * 0.54, crown); mesh(new THREE.SphereGeometry(0.08, 8, 8), ruby, Math.cos(a) * 0.54, 0.72, Math.sin(a) * 0.54, crown); } mesh(new THREE.OctahedronGeometry(0.15), ruby, 0, 0.02, 0.66, crown); }
  scene.add(crown);
  const cloth = ['#2f5b8f', '#2d6b46', '#8a5a22', '#5c3b86', '#b9b2a4', '#1f6f73'];
  const spots = [[-3.3, -2.6], [-4.3, -0.8], [-3.6, -4.6], [-5.3, -3.2], [4.2, -3.4], [4.6, -1.2], [3.7, -5.4], [5.6, -4.6]];
  const folk = spots.map(([x, z], i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i % 6], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); return { a, x, z }; });

  // podium: the King always stands on it so he is the tallest
  const podium = new THREE.Group(); podium.position.set(1.5, 0, -1.6); scene.add(podium);
  { const stone = std('#e9dcc4'), red = std('#8f1730'); mesh(new RoundedBoxGeometry(2.3, 0.6, 1.9, 2, 0.08), stone, 0, 0.3, 0, podium); mesh(new RoundedBoxGeometry(1.8, 0.6, 1.5, 2, 0.08), stone, 0, 0.9, 0, podium); mesh(new RoundedBoxGeometry(1.3, 0.5, 1.15, 2, 0.08), red, 0, 1.45, 0, podium); for (const y of [0.6, 1.2, 1.7]) mesh(new THREE.BoxGeometry(y > 1.5 ? 1.34 : y > 1 ? 1.84 : 2.34, 0.07, y > 1.5 ? 1.19 : y > 1 ? 1.54 : 1.94), gold, 0, y, 0, podium); }

  // ---------- the royal shears ----------
  const shears = new THREE.Group(); scene.add(shears); const blades = [];
  { const steel = std('#f4f7ff', { metalness: 0.35, roughness: 0.3, emissive: '#8a8f9c', emissiveIntensity: 0.55 }), edge = K.glow('#ff3b2a', 1.5);
    for (const s of [-1, 1]) { const g = new THREE.Group(); shears.add(g); blades.push({ g, s }); const sh = new THREE.Shape(); sh.moveTo(-0.3, -0.12 * s); sh.lineTo(2.9, 0); sh.lineTo(-0.3, 0.46 * s); sh.closePath(); mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }), steel, 0, 0, s * 0.07, g);
      const e = mesh(new THREE.BoxGeometry(2.6, 0.035, 0.03), edge, 1.35, -0.045 * s, s * 0.07 + 0.14, g); e.rotation.z = 0.04 * s;
      mesh(new THREE.BoxGeometry(1.3, 0.2, 0.14), gold, -0.85, 0.22 * s, s * 0.09, g).rotation.z = -s * 0.15; mesh(new THREE.TorusGeometry(0.46, 0.13, 10, 28), ruby, -1.9, 0.44 * s, s * 0.09, g); }
    mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 16), gold, 0, 0.05, 0, shears).rotation.x = Math.PI / 2; }
  const setShears = (x, y, z, open, rz = 0, k = 1) => { shears.visible = true; shears.scale.setScalar(k); shears.position.set(x, y, z); shears.rotation.z = rz; for (const b of blades) b.g.rotation.z = b.s * open; };
  const shards = Array.from({ length: 70 }, (_, i) => { const m = mesh(i % 3 ? new THREE.TetrahedronGeometry(0.1 + rnd() * 0.2) : new THREE.BoxGeometry(0.5, 0.1, 0.06), i % 7 ? gold : ruby); m.v = V((rnd() - 0.5) * 13, 1 + rnd() * 8, (rnd() - 0.62) * 9); m.k = rnd(); return m; });

  // the tree the shears snip in the first line
  const snipTrunk = mesh(new THREE.CylinderGeometry(0.13, 0.2, 3.5, 10), trunkM, -1.9, 1.75, -2.0);
  const snipTop = new THREE.Group(); scene.add(snipTop); { mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.8, 10), trunkM, 0, 0.4, 0, snipTop); for (const [x, y, z, r] of [[0, 1.15, 0, 0.75], [-0.55, 0.85, 0, 0.5], [0.55, 0.85, 0, 0.5], [0, 1.65, 0, 0.45]]) mesh(new THREE.IcosahedronGeometry(r, 2), leafM, x, y, z, snipTop); }

  // ---------- the sunflower ----------
  const stemM = std('#5f9a2c', { roughness: 0.7 }), leafG = std('#66a832', { side: THREE.DoubleSide, emissive: '#16300a' });
  const stem = mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), stemM); stem.frustumCulled = false;
  const head = new THREE.Group(); scene.add(head);
  { const seed = K.tex(256, 256, (g, w) => { g.fillStyle = '#4a2a10'; g.fillRect(0, 0, w, w); for (let i = 1; i < 420; i++) { const r = Math.sqrt(i) * 6.1, a = i * 2.39996; g.fillStyle = i % 2 ? '#8a5418' : '#2c1606'; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4.6, 0, 7); g.fill(); } });
    const disc = mesh(new THREE.CylinderGeometry(1, 0.92, 0.3, 48), [std('#5a3412'), std('#ffffff', { map: seed, bumpMap: seed, bumpScale: 3 }), std('#3f6b1e')], 0, 0, -0.15, head); disc.rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.98, 0.09, 10, 48), std('#c87a12'), 0, 0, -0.02, head);
    const pet = new THREE.Shape(); pet.moveTo(0, 0); pet.quadraticCurveTo(0.34, 0.3, 0, 0.82); pet.quadraticCurveTo(-0.34, 0.3, 0, 0);
    const pg = new THREE.ExtrudeGeometry(pet, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 20; i++) { const a = (i + ring * 0.5) / 20 * 6.283, p = mesh(pg, std(ring ? '#ffa814' : '#ffd21f', { emissive: ring ? '#7a3a00' : '#8a5a00', emissiveIntensity: 0.55 }), Math.cos(a) * 0.93, Math.sin(a) * 0.93, -0.1 - ring * 0.09, head); p.rotation.order = 'ZXY'; p.rotation.z = a - Math.PI / 2; p.rotation.x = -0.12 * ring; p.castShadow = false; }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, p = mesh(pg, leafG, Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.36, head); p.rotation.z = a - Math.PI / 2; p.scale.set(1.2, 1.1, 1); } }
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(0.2, 0.55, 0.85, 0.5, 1.3, 0); leafShape.bezierCurveTo(0.85, -0.5, 0.2, -0.55, 0, 0);
  const leaves = [[0.22, -1, 0.6], [0.34, 1, 0.55], [0.55, -1, 1], [0.7, 1, 0.8]].map(([u, s, k]) => { const g = new THREE.Group(); scene.add(g); const m = mesh(new THREE.ShapeGeometry(leafShape, 20), leafG, 0, 0, 0, g); m.rotation.x = -1.1; mesh(new THREE.BoxGeometry(1.1, 0.04, 0.04), stemM, 0.55, 0.01, 0, g); return { g, u, s, k }; });
  const seat = new THREE.Group(); scene.add(seat); { const m = mesh(new THREE.ShapeGeometry(leafShape, 20), leafG, 0, 0, 0, seat); m.rotation.x = -Math.PI / 2 + 0.5; m.scale.set(1.7, 1.8, 1); m.position.set(0, -0.12, 0); mesh(new THREE.BoxGeometry(1.7, 0.08, 0.08), stemM, 0.85, -0.05, 0, seat); }
  const BASE = V(-1.2, 0.05, -0.6);
  let curve = null;
  // headC = centre of the flower face, R = disc radius, ctrl = bend point of the stem, face = where the flower looks
  function flower(headC, R, ctrl, look = V(0, 0.08, 1)) {
    head.visible = stem.visible = true; head.position.copy(headC); head.scale.setScalar(R); head.lookAt(headC.clone().add(look));
    curve = new THREE.QuadraticBezierCurve3(BASE, ctrl, headC.clone().addScaledVector(look.clone().normalize(), -0.42 * R));
    stem.geometry.dispose(); stem.geometry = new THREE.TubeGeometry(curve, 48, 0.07 + 0.13 * R, 10, false);
    leaves.forEach((l) => { const p = curve.getPoint(l.u); l.g.visible = p.y > 0.5; l.g.position.copy(p); l.g.rotation.set(0, l.s > 0 ? -0.2 : Math.PI + 0.2, 0.28); l.g.scale.setScalar(l.k * (0.35 + R * 0.75)); });
  }
  const stand = (h, R, sway = 0) => flower(V(-1.2 + sway, h, -0.55), R, V(-1.45, h * 0.55, -0.9));

  // ---------- payoff props ----------
  const can = new THREE.Group(); scene.add(can); { const tin = std('#9fb6c4', { metalness: 0.7, roughness: 0.35 }); mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.38, 20), tin, 0, 0, 0, can); mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 20, Math.PI), tin, -0.02, 0.19, 0, can); const sp = mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.46, 10), tin, 0.34, 0.06, 0, can); sp.rotation.z = -1.05; mesh(new THREE.CylinderGeometry(0.1, 0.05, 0.08, 14), tin, 0.55, 0.18, 0, can).rotation.z = -1.05; }
  const drops = Array.from({ length: 40 }, (_, i) => mesh(new THREE.SphereGeometry(0.028, 6, 6), new THREE.MeshBasicMaterial({ color: '#c4ecff' })));
  const dust = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: '#e8cfa0', transparent: true, opacity: 0.7, roughness: 1, depthWrite: false })); m.a = rnd() * 6.283; m.r = 0.7 + rnd() * 0.6; m.s = 0.15 + rnd() * 0.3; scene.add(m); return m; });
  const petals = Array.from({ length: 90 }, (_, i) => { const m = mesh(new THREE.CircleGeometry(0.09, 8), new THREE.MeshStandardMaterial({ color: i % 3 ? '#ffd21f' : '#ffa814', emissive: '#7a4a00', side: THREE.DoubleSide })); m.scale.y = 1.8; m.k = [rnd(), rnd(), rnd()]; return m; });
  const glowT = K.tex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,240,190,1)'); q.addColorStop(0.35, 'rgba(255,190,70,.45)'); q.addColorStop(1, 'rgba(255,150,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); scene.add(halo);

  const rocks = K.rocks(90), trails = K.trails(14, '#ffe0a0'), motes = K.motes(240, '#ffe29a'), crack = K.groundBolt('#ffd060', 5, 10), crack2 = K.groundBolt('#ffd060', 6, 10);
  const wave = makeShockwave(THREE, '#ffcf6a'); wave.position.set(-1.2, 0, -0.3); scene.add(wave);
  const face = new THREE.PointLight('#fff0dd', 0, 8, 1.3), hl = new THREE.PointLight('#ffc060', 0, 10, 1.4); scene.add(face, hl);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.25, focus: 6, aperture: 0.0006, desat: 0, capY: 0.79 };

  const tTall = wordT(/TALLER/, 0, S(0).t0 + 1.8), tKing = wordT(/than/i, 0, tTall + 0.5) + 0.15, tSun = wordT(/sunflower/i, 1, S(1).t0 + 1.2), t2 = S(2).t0, tHit = t2 + 2.2, t5 = S(5).t0, t8 = S(8).t0, tLand = t8 + 1.3, tBow = wordT(/BOW/, 6, S(6).t1 - 0.6);
  const kicks = [[tTall, 0.1, 0.5], [tHit, 0.4, 1.0], [t5 + 0.9, 0.2, 1.8], [tBow, 0.14, 0.6], [tLand, 0.5, 1.2]];
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const still = (a, x, y, z, t, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); a.applyIdleBreathing(t, x * 7); };
  const light = (x, y, z, i = 6) => { face.position.set(x, y, z); face.intensity = i; };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0005, capY: 0.79 });
    sky.material.uniforms.dk.value = 0; L.key.intensity = 1.8; L.rim.intensity = 2.2; face.intensity = 0; hl.intensity = 0; halo.visible = false;
    for (const o of [shears, can, snipTop, snipTrunk, seat, ...shards, ...drops, ...dust, ...petals]) o.visible = false;
    soil.visible = true; podium.visible = true; king.root.visible = true; podium.position.y = 0; podium.scale.y = 1;
    king.joints.head.scale.setScalar(1);
    still(king, 1.5, 1.72, -1.6, t, -0.12); king.setFace('angry'); king.joints.rightArm.rotation.set(-0.25, 0, -0.25);
    let crownOn = true, bent = 1, look = 0, rocksP = 0, hx = 0, hz = 0, moteP = 0.35;
    folk.forEach((f) => (f.a.root.visible = true));
    still(hero, 0.6, 0, 0.7, t, -0.2); still(pal, -2.25, 0, 0.3, t, 0.35); pal.setFace('worried');

    if (t < S(1).t0) { // ---- 0: the rule. the shears snip anything taller
      head.visible = stem.visible = false; leaves.forEach((l) => (l.g.visible = false)); soil.visible = false; hero.root.visible = pal.root.visible = false;
      snipTrunk.visible = snipTop.visible = true; const d = t - tTall, fall = Math.max(0, d);
      const open = d < -0.12 ? 0.42 + Math.sin(t * 3) * 0.04 : lerp(0.42, 0.015, clamp01((d + 0.12) / 0.14));
      setShears(-1.3, 3.75, -1.6, open, Math.PI - 0.06, 0.62);
      snipTop.position.set(-1.9 - fall * 0.5, 3.5 - fall * fall * 3.2, -2.0 + fall * 0.5); snipTop.rotation.z = fall * 1.3;
      if (t < tKing) cam(t, mix([-0.1, 0.9, 7.6], [-0.3, 1.0, 6.7], ease.out(seg(t, 0, tKing))), [-0.3, 3.0, -1.6], 59);
      else { const u = seg(t, tKing, S(1).t0); cam(t, mix([0.6, 2.2, 3.0], [0.9, 2.5, 2.3], u), [1.45, 3.15, -1.6], 40); light(0.4, 3.6, 0.8, 6); crown.visible = true; }
      post.ca = d > 0 ? Math.max(0, 0.7 - d * 3) : 0;
    } else if (t < t2) { // ---- 1: the sunflower shoots up past the King
      const g = ease.back(clamp01((t - tSun + 0.45) / 0.7)); stand(lerp(1.3, 4.4, g), lerp(0.22, 0.62, g), Math.sin(t * 2) * 0.03);
      still(pal, -1.95, 0, 0.3, t, 0.45); pal.setFace(t > tSun ? 'happy' : 'neutral'); pal.joints.head.rotation.x = -0.35 * g; pal.joints.rightArm.rotation.x = -0.6; hero.root.visible = false;
      can.visible = true; can.position.set(-1.52, 0.95, 0.65); can.rotation.set(0, 0.3, -0.45 * (1 - g)); if (g < 0.1) drops.slice(0, 14).forEach((m, i) => { m.visible = true; const u = (t * 2 + i / 14) % 1; m.position.set(-1.28 - 0.05 * u, 1.0 - u * u * 0.85, 0.5 - u * 0.9); });
      king.setFace(g > 0.6 ? 'shock' : 'angry'); king.joints.head.rotation.set(-0.25 * g, -0.5 * g, 0);
      cam(t, mix([-0.5, 1.5, 9.0], [-0.55, 1.7, 8.5], seg(t, S(1).t0, t2)), [-0.35, 2.45, -0.6], 50); light(-1.2, 2.6, 2.4, 6);
    } else if (t < S(3).t0) { // ---- 2: the shears come for it. he walks in
      const d = t - t2; stand(4.4, 0.62, Math.sin(t * 7) * 0.04);
      still(pal, -2.35, 0, 0.4, t, 0.7 + Math.sin(t * 40) * 0.03); pal.setFace('terror'); pal.joints.leftArm.rotation.x = -2.0; pal.joints.rightArm.rotation.x = -2.0; pal.joints.torso.rotation.x = -0.15;
      king.setFace('smug'); king.joints.rightArm.rotation.set(-2.0, 0, -0.3);
      const open = 0.45 + Math.sin(t * 9) * 0.1;
      if (d < 0.85) { hero.root.visible = false; setShears(lerp(-4.3, -3.05, ease.out(d / 0.85)), lerp(4.6, 2.7, ease.out(d / 0.85)), -0.25, open, lerp(-0.35, 0, d / 0.85), 0.72); cam(t, [-1.2, 0.8, 8.2], [-2.0, 2.8, -0.5], 52); light(-2, 2, 3, 5); }
      else if (t < tHit) { king.root.visible = false; crownOn = false; const u = seg(t, t2 + 0.85, tHit), z = lerp(-0.2, 0.8, u); still(hero, -0.1, 0, z, t, 0); hero.resetPose(); hero.applyWalkCycle(0, { amplitude: 0.38, distanceMeters: (t - t2) * 0.55, lean: 0.02 }); setShears(-3.05 + u * 0.35, 2.7, -0.25, open, 0, 0.72); hx = -0.1; hz = z; rocksP = u + 0.25; moteP = 1; 
        cam(t, mix([0.5, 0.55, z + 3.7], [0.15, 0.8, z + 3.0], ease.inOut(u)), [-0.1, 1.55, z], 46); light(1.0, 2.0, z + 1.8, 5); hl.position.set(-1.4, 2.4, z - 1); hl.intensity = 10; }
      else { const q = t - tHit; still(hero, -0.35, 0, 0.15, t, -0.55); hero.joints.head.rotation.y = -0.15; hx = -0.35; hz = 0.15; rocksP = 1; moteP = 1;
        shards.forEach((m) => { m.visible = true; const s = q < 0.5 ? q : 0.5 + (q - 0.5) * 0.35; m.position.set(-1.45 + m.v.x * s * 0.55, Math.max(0.08, 2.3 + m.v.y * s * 0.5 - 4.5 * s * s), 0 + m.v.z * s * 0.35); m.rotation.set(s * 9 * m.k, s * 7, m.k * 6); });
        king.setFace('shock'); king.joints.torso.rotation.x = -0.2; king.joints.leftArm.rotation.x = -2.2;
        cam(t, mix([0.2, 1.1, 6.6], [0.1, 1.3, 7.6], ease.out(q / 1.9)), [-0.35, 2.15, -0.5], 50); light(0.8, 2.4, 3, 6); hl.position.set(-1.4, 2.2, 1); hl.intensity = 26 * Math.max(0, 1 - q * 1.4) + 4;
        post.impact = q < 0.09 ? 1 : 0; post.flash = Math.max(0, 0.5 - q * 3); post.ca = Math.max(0, 1 - q * 1.6); post.blur = Math.max(0, 0.6 - q * 2); }
    } else if (t < S(4).t0) { // ---- 3: the farmer, hiding behind him
      stand(4.4, 0.62); const u = seg(t, S(3).t0, S(4).t0); king.root.visible = false; crownOn = false; podium.visible = false; still(hero, 0.25, 0, 0.8, t, 0.1); still(pal, -0.55, 0, 0.3, t, 0.15 + Math.sin(t * 38) * 0.015); const J = pal.joints; J.head.rotation.set(0.08, 0, 0.1); J.leftArm.rotation.set(-0.7, 0, -0.35); J.rightArm.rotation.set(-0.7, 0, 0.35); pal.setFace(talkFace('worried', mouth(t, 3)));
      cam(t, mix([-0.6, 1.35, 5.8], [-0.55, 1.35, 5.2], u), [-0.2, 1.35, 0.4], 38); light(-1.4, 2.0, 2.8, 5); post.aperture = 0.002;
    } else if (t < t5) { // ---- 4: "Let it grow."
      stand(4.4, 0.62); const u = seg(t, S(4).t0, t5); king.root.visible = false; crownOn = false; podium.visible = false; still(hero, 0.25, 0, 0.8, t, -0.12); hero.joints.head.rotation.x = 0.05 + Math.max(0, mouth(t, 4)) * 0.08; still(pal, -1.6, 0, -0.7, t, 0.35); hx = 0.25; hz = 0.8; rocksP = 0.45; moteP = 1;
      cam(t, mix([0.55, 1.45, 3.7], [0.4, 1.45, 3.15], ease.out(u)), [0.2, 1.45, 0.8], 36); light(1.2, 2.0, 2.6, 4); hl.position.set(-0.8, 2.4, -0.4); hl.intensity = 9;
    } else if (t < S(6).t0) { // ---- 5: it grows
      const d = t - t5, g = ease.inOut(clamp01((d - 0.7) / 3.6)), h = lerp(4.4, 13.5, g), R = lerp(0.62, 2.3, g); stand(h, R, Math.sin(t * 1.6) * 0.12 * g);
      hx = -1.2; hz = -0.6; rocksP = clamp01(d); moteP = 1; king.setFace('shock'); king.joints.head.rotation.x = -0.5 * g; bent = 1 - g; look = g;
      still(hero, 0.1, 0, 0.6, t, -0.75); hero.joints.rightArm.rotation.x = -1.0 * ease.inOut(clamp01(d / 0.7));
      // the farmer's leaf carries him up
      const sy = lerp(0.35, 6.6, ease.inOut(clamp01((d - 1.2) / 3.0))), sp = V(-1.2, sy, -0.45);
      if (d > 1.2) { seat.visible = true; seat.position.set(-1.25, sy, -0.1); seat.rotation.set(0, -0.25, Math.sin(t * 2) * 0.03); still(pal, 0.05, sy - 0.48, 0.02, t, -0.1); const J = pal.joints; J.leftLeg.rotation.set(-1.2, 0, 0.12); J.rightLeg.rotation.set(-1.2, 0, -0.12); J.leftArm.rotation.set(-0.5, 0, 0.7 + Math.sin(t * 8) * 0.1); J.rightArm.rotation.set(-0.5, 0, -0.7 - Math.sin(t * 8) * 0.1); pal.setFace('shock'); }
      else { still(pal, -2.3, 0, 0.45, t, 0.6); pal.setFace('shock'); pal.joints.head.rotation.x = -0.3; }
      if (d < 1.6) { cam(t, mix([0.6, 0.6, 7.2], [0.8, 0.5, 8.4], d / 1.6), [-0.8, lerp(2.3, 3.9, ease.inOut(clamp01((d - 0.5) / 1.1))), -0.3], 56); light(0.8, 2.0, 3, 5); hl.position.set(-0.4, 1.4, 0.8); hl.intensity = 6; post.ca = Math.max(0, 0.7 - Math.abs(d - 0.75) * 2); }
      else if (d < 3.2) { const u = seg(d, 1.6, 3.2); cam(t, mix([1.6, 0.5, 11.5], [2.2, 0.5, 13.5], u), [-0.6, lerp(4.2, 6.6, ease.inOut(u)), -0.8], 62); light(0.5, 3, 4, 5); hl.position.set(-1.2, h - 1, 2); hl.intensity = 8; }
      else if (d < 4.9) { const u = seg(d, 3.2, 4.9); pal.setFace(u > 0.55 ? 'happy' : 'shock'); cam(t, mix([0.9, sy + 0.2, 4.4], [0.5, sy + 0.5, 3.9], u), [-0.1, sy + 0.35, 0], 42); light(1.0, sy + 1.2, 2.2, 5); post.aperture = 0.002; }
      else { const u = ease.inOut(seg(d, 4.9, 6.8)); pal.setFace('happy'); cam(t, mix([7, 9, 19], [3.5, 11, 23], u), [-0.6, 7.6, -1.5], 54); halo.visible = true; halo.position.set(-1.2, h, -3.2); halo.scale.setScalar(13 * clamp01((d - 4.9) * 3)); hl.position.set(-1.2, h, 2); hl.intensity = 14; post.flash = Math.max(0, 0.3 - (d - 5.0) * 1.5) * (d > 5.0 ? 1 : 0); }
      petals.forEach((m) => { m.visible = d > 4.0; const [a, b, c] = m.k; m.position.set(-8 + a * 15, ((b * 14 - (t - t5) * (0.6 + c)) % 14 + 14) % 14, -5 + c * 9); m.rotation.set(t * 2 * a + b * 6, t * b, c * 6); if (m.position.distanceTo(camera.position) < 3) m.visible = false; });
    } else if (t < t8) { // ---- 6 / 7: the King orders it, the farmer warns him
      stand(13.5, 2.3, Math.sin(t * 1.4) * 0.1); bent = 0; look = 1; moteP = 0.8; sky.material.uniforms.dk.value = 0;
      seat.visible = true; seat.position.set(-1.25, 6.6, -0.1); seat.rotation.set(0, -0.25, 0);
      still(pal, 0.05, 6.12, 0.02, t, -0.1); const J = pal.joints; J.leftLeg.rotation.set(-1.2, 0, 0.12); J.rightLeg.rotation.set(-1.2, 0, -0.12); J.leftArm.rotation.set(-0.45, 0, -0.25); J.rightArm.rotation.set(-0.45, 0, 0.25);
      if (t < S(7).t0) { const u = seg(t, S(6).t0, S(7).t0), m = mouth(t, 6), k = t > tBow ? ease.out(clamp01((t - tBow) / 0.2)) : 0; still(king, 1.5, 1.72, -1.6, t, 0); king.setFace(talkFace('angry', m)); king.joints.head.rotation.x = -0.06 + Math.max(0, m) * 0.05; king.joints.rightArm.rotation.set(lerp(-2.6, -1.3, k), 0, -0.25); king.joints.leftArm.rotation.set(0, 0, 0.5);
        cam(t, [lerp(2.1, 1.75, u), 2.55, lerp(1.6, 1.05, u) - k * 0.35], [1.5, 3.15, -1.6], 40, 0.6); light(0.4, 3.7, 0.6, 6); post.ca = k * Math.max(0, 0.8 - (t - tBow) * 2); post.capY = 0.82; }
      else { const u = seg(t, S(7).t0, t8), m = mouth(t, 7); pal.setFace(talkFace('worried', m)); J.head.rotation.set(0.1 + Math.max(0, m) * 0.04, Math.sin(t * 2.4) * 0.12, 0.08); cam(t, mix([0.6, 7.5, 3.9], [0.45, 7.45, 3.45], u), [0.0, 6.82, 0], 40); light(1.2, 7.6, 2, 5); post.aperture = 0.002; post.capY = 0.82; }
    } else { // ---- 8: it bows
      const d = t - t8, u = clamp01((d - 0.25) / 1.05), e = u * u * u, q = t - tLand, set = q > 0;
      const KX = 1.5, KZ = -0.4; // where the King ends up
      const bounce = set ? Math.exp(-q * 5) * Math.sin(q * 16) * 0.22 : 0;
      const hp = V(lerp(-1.2, KX, e), lerp(13.5, 1.22, e) + bounce, lerp(-0.55, KZ + 0.17, e));
      const ctrl = V(lerp(-1.45, 0.4, e), lerp(7.4, 6.2, e), lerp(-0.9, -2.2, e));
      flower(hp, lerp(2.3, 1.05, ease.inOut(u)), ctrl);
      bent = 0; look = set ? 0.15 : 1; moteP = 0.5;
      if (!set) { still(king, KX, 1.72, lerp(-1.6, KZ, 0), t, 0); king.setFace('terror'); king.joints.head.rotation.x = -0.6 * clamp01(d / 0.6); king.joints.leftArm.rotation.x = -2.8; king.joints.rightArm.rotation.x = -2.8; }
      else { podium.visible = false; still(king, KX, -0.23, KZ, 0, 0); king.joints.head.scale.setScalar(1.75); crownOn = false; const wet = d > 4.9; king.setFace(d < 2.9 ? 'shock' : wet ? 'sad' : 'deadpan'); king.joints.head.rotation.z = Math.sin(t * 2) * 0.05; king.root.position.y = -0.2 + bounce; }
      podium.visible = !set;
      // farmer hops off his leaf and waters him; Hussly watches
      if (!set) { const sy = lerp(6.6, 0.5, e); seat.visible = true; seat.position.set(lerp(-1.25, -2.6, e), sy, 0); still(pal, seat.position.x + 1.3, sy - 0.48, 0.1, t, -0.1); const J = pal.joints; J.leftLeg.rotation.set(-1.2, 0, 0.12); J.rightLeg.rotation.set(-1.2, 0, -0.12); pal.setFace('terror'); J.leftArm.rotation.z = 0.8; J.rightArm.rotation.z = -0.8; still(hero, 3.3, 0, 1.0, t, -0.6); }
      else { const pour = d > 4.6; still(pal, pour ? KX - 1.12 : KX - 1.6, 0, KZ + 0.75, t, 0.15); pal.setFace(d > 6.0 ? 'happy' : 'worried'); pal.joints.head.rotation.x = -0.05; if (pour) { pal.joints.leftArm.rotation.set(0, 0, 2.5); pal.joints.head.rotation.z = -0.08; }
        still(hero, KX + 1.08, 0, KZ + 0.9, t, -0.45); hero.joints.head.rotation.y = -0.3 * ease.inOut(clamp01((d - 6.2) / 0.6));
        if (pour) { can.visible = true; const k = ease.inOut(clamp01((d - 4.6) / 0.35)); pal.root.updateMatrixWorld(true); pal.hands.left.getWorldPosition(can.position); can.position.y += 0.56; can.position.x -= 0.05; can.position.z += 0.08; can.rotation.set(0, 0.25, -0.55 * k);
          if (d > 4.9) drops.forEach((m, i) => { m.visible = true; const v = (t * 1.7 + i / 40) % 1; const c0 = can.position; m.position.set(lerp(c0.x + 0.56, KX - 0.02, v) + Math.sin(i * 7) * 0.025, c0.y - 0.13 + v * 0.1 - v * v * Math.max(0.1, c0.y - 1.72), lerp(c0.z, KZ + 0.24, v) + Math.cos(i * 5) * 0.025); }); } }
      if (set && q < 2.2) { const a = ease.out(clamp01(q / 1.6)); dust.forEach((m) => { m.visible = true; m.position.set(KX + Math.cos(m.a) * (1.9 + a * 3.2 * m.r), 0.08 + a * 0.2 * m.r, KZ + Math.sin(m.a) * (0.7 + a * 1.8 * m.r) - 0.3); m.scale.setScalar(m.s * (0.45 + a * 0.6)); m.material.opacity = (Math.sin(m.a) > 0.4 ? 0 : 0.55) * (1 - clamp01(q / 2.2)); }); }
      if (set) petals.forEach((m) => { const [a, b, c] = m.k, s = Math.min(q, 0.6) + Math.max(0, q - 0.6) * 0.25, y = 2 + b * 5 * s - 1.4 * s * s - Math.max(0, q - 0.6) * 0.25; m.visible = y > 0.05 && q < 3.5; m.position.set(KX + (a - 0.5) * 9 * s, y, KZ - 0.3 + (c - 0.7) * 3 * s); m.rotation.set(t * 3 * a, t * b * 3, c * 6); });
      if (d >= 2.8 && d < 4.6) hero.root.visible = pal.root.visible = false;
      king.parts.head.receiveShadow = !set;
      // crown pops off and lands on the grass
      if (set) { const s = clamp01(q / 0.8); crown.position.set(lerp(KX, KX - 0.15, s) - Math.sin(Math.PI * Math.sqrt(s)) * 1.15, lerp(2.6, 0.16, s * s) + Math.sin(Math.PI * s) * 1.6, lerp(KZ, KZ + 2.0, s)); crown.rotation.set(s * 6.28, 0, s * 0.25); }
      if (d < 1.3) { cam(t, mix([0.6, 2.2, 15], [0.6, 1.6, 12.5], ease.inOut(d / 1.3)), [0, lerp(7.2, 3.6, e), -0.6], 60); light(1, 3, 3, 5); }
      else if (d < 2.8) { cam(t, mix([1.2, 1.45, 8.4], [1.25, 1.5, 7.8], seg(d, 1.3, 2.8)), [1.25, 1.6, -0.2], 48); light(1.0, 3, 2.5, 5); post.impact = q < 0.09 ? 1 : 0; post.flash = Math.max(0, 0.45 - q * 2.5); post.ca = Math.max(0, 1 - q * 1.5); post.blur = Math.max(0, 0.5 - q * 2); }
      else if (d < 4.6) { const v = seg(d, 2.8, 4.6); cam(t, mix([KX + 0.1, 1.35, KZ + 5.0], [KX, 1.33, KZ + 4.1], ease.out(v)), [KX, 1.22, KZ], 38); light(KX - 0.8, 2.1, KZ + 2, 4); post.aperture = 0.0015; }
      else { const v = ease.inOut(seg(d, 4.6, 8.0)); cam(t, mix([1.2, 1.4, 6.8], [1.4, 1.7, 7.9], v), mix([1.35, 1.4, 0], [1.4, 1.6, -0.3], v), 46); light(0.2, 2.8, 2.8, 5); }
    }

    wave.userData.update(t, t < tLand - 1 ? tHit : tLand, 6, 0.9); if (t >= tLand - 1) wave.position.set(1.5, 0, -0.4); else wave.position.set(-1.2, 0, -0.3);

    if (t >= tLand - 0.01) crack.update(t, tLand, 1.5, -0.4, 1.3); else if (t >= t5) crack.update(t, t5 + 0.5, -1.2, -0.6, 1.6); else crack.update(t, t2 + 0.85, -0.1, 0.5, 1.4);
    crack2.update(t, t5 + 1.6, -1.2, -0.6, 1.6);

    // crown sits on the King's head until the flower lands
    if (crownOn) { king.root.updateMatrixWorld(true); const m = king.parts.head; const p = m.localToWorld(V(0, 0.76, 0)); crown.position.copy(p); m.getWorldQuaternion(crown.quaternion); }
    crown.visible = king.root.visible; crown.scale.setScalar(crownOn ? avatarKit.STUD_TO_METER : 0.4);
    folk.forEach((f, i) => { const a = f.a; still(a, f.x, 0, f.z, t, f.x > 0 ? -0.55 : 0.55); if (bent > 0.5) { a.joints.torso.rotation.x = 0.6; a.joints.head.rotation.x = -0.35; a.setFace('worried'); } else { a.joints.head.rotation.x = -0.45 * look; a.setFace(t > tLand ? 'happy' : 'shock'); if (t > tLand && i % 2) { a.joints.leftArm.rotation.x = -2.7 - Math.sin(t * 6 + i) * 0.2; a.joints.rightArm.rotation.x = -2.7 + Math.sin(t * 6 + i) * 0.2; } } });
    if (t < S(1).t0) folk.forEach((f, i) => { f.a.root.visible = t < tKing && (i === 0 || i === 2); if (i === 0) f.a.root.position.set(-1.0, 0, -3.4); if (i === 2) f.a.root.position.set(0.0, 0, -5.0); });
    if (t >= S(1).t0 && t < t2) folk.forEach((f) => { if (f.x < 0) f.a.root.visible = false; });
    if (t >= S(6).t0 && t < S(7).t0) folk.forEach((f) => (f.a.root.visible = false));
    if (t >= t8 + 2.8 && t < t8 + 4.6) crown.visible = false;
    rocks.update(t, hx, hz, rocksP * 0.8, camera.position); trails.update(t, hx, hz, rocksP, post.focus + 0.6); motes.update(t, hx, hz, moteP);
    L.key.position.set(8, 14, 12); L.key.target.position.set(0, 1, -1); L.rim.position.set(-7, 8, -12); L.rim.target.position.set(0, 2, 0);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.3, 0.45, 1.05], exposure: 1.05 };
}
