// "Real costume vs Imagined costume": pot = knight, glass bowl = astronaut, green blanket = dragon.
// Last: Hussly, who was cutting cardboard since frame 0, dresses up as THE FARMER, and in his head that is the most epic hero of all.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const PI = Math.PI;
  const sky = (g, top, low, stars = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(2048, 1024, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * 0.54); q.addColorStop(0, top); q.addColorStop(1, low); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < stars; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc((i * 797) % w, (i * 431) % (h * 0.6), 0.8 + (i % 4) * 0.5, 0, 7); c.fill(); } }) })); g.add(m); return m; };
  const limb = (g, a, b, r, m) => { const d = b.clone().sub(a), o = put(g, new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 6, 14), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const noShadow = (o) => { o.traverse((c) => { c.castShadow = false; }); return o; };
  const extr = (pts, depth, bevel = 0.02) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); };
  const starPts = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * PI * 2 + PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });

  // ---------- materials ----------
  const cardTex = tex(256, 256, (g, w) => { g.fillStyle = '#c99a5f'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(105,65,25,.25)'; g.lineWidth = 3; for (let x = 6; x < w; x += 13) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, w); g.stroke(); } });
  const card = std('#ffffff', { map: cardTex, roughness: 0.95 });
  const silver = std('#dfe6ee', { metalness: 0.45, roughness: 0.28, emissive: '#39424e', emissiveIntensity: 0.6 });
  const gold = std('#ffcc40', { metalness: 0.55, roughness: 0.28, emissive: '#8a5a00', emissiveIntensity: 0.55 });
  const pot = std('#d8453a', { roughness: 0.25, metalness: 0.2 });
  const steel = std('#d4dbe2', { metalness: 0.6, roughness: 0.3, emissive: '#2a3038', emissiveIntensity: 0.5 });
  const wood = std('#d9a45f', { roughness: 0.6 });
  const red = std('#d8362c', { roughness: 0.8, side: THREE.DoubleSide });
  const green = std('#4cbb4a', { roughness: 0.95, side: THREE.DoubleSide });
  const dgreen = std('#2f8a3a', { roughness: 0.9, side: THREE.DoubleSide });
  const yellow = std('#ffd23c', { roughness: 0.7 });
  const white = std('#f6f4ef', { roughness: 0.6 });
  const black = std('#17181c', { roughness: 0.4 });

  // ---------- cast ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const P = pal.parts;

  // ---------- wearables (children of the body, head units: head is 1.36 wide) ----------
  const wear = (parent) => { const g = new THREE.Group(); parent.add(g); g.visible = false; return g; };
  const suit = (parts, mat, extra = 0.1) => { const all = []; const t = wear(parts.torso); put(t, box(2 + extra, 2 + extra * 0.4, 1.16 + extra, 0.18), mat, 0, 0, 0); all.push(t); for (const k of ['leftArm', 'rightArm', 'leftLeg', 'rightLeg']) { const g = wear(parts[k]); put(g, box(0.98 + extra, 1.7, 0.98 + extra, 0.2), mat, 0, k.endsWith('Arm') ? 0.14 : 0.14, 0); all.push(g); } return all; };
  // pot helmet + pot lid + wooden spoon
  const potHat = wear(P.head);
  { put(potHat, new THREE.CylinderGeometry(0.8, 0.86, 0.72, 40), pot, 0, 0.78, 0); put(potHat, new THREE.TorusGeometry(0.86, 0.07, 10, 48), steel, 0, 0.44, 0).rotation.x = PI / 2; put(potHat, new THREE.CylinderGeometry(0.72, 0.8, 0.08, 40), pot, 0, 1.17, 0); for (const s of [-1, 1]) { const h = put(potHat, new THREE.TorusGeometry(0.2, 0.065, 10, 24), black, s * 0.9, 0.76, 0); h.rotation.x = PI / 2; } for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; put(potHat, new THREE.SphereGeometry(0.07, 10, 8), white, Math.cos(a) * 0.83, 0.82, Math.sin(a) * 0.83); } }
  const towel = wear(P.torso);
  const checkTex = tex(256, 256, (g, w) => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(214,60,45,.75)'; for (let i = 0; i < 6; i++) { g.fillRect(i * 44, 0, 20, w); g.fillRect(0, i * 44, w, 20); } });
  { const geo = new THREE.PlaneGeometry(2.5, 2.9, 8, 8), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -0.25 * (1.45 - y) * 0.5 + 0.1 * Math.sin(p.getX(i) * 5)); p.setX(i, p.getX(i) * (1 + (1.45 - y) * 0.14)); } geo.computeVertexNormals(); put(towel, geo, std('#ffffff', { map: checkTex, side: THREE.DoubleSide }), 0, -0.4, -0.72); for (const s of [-1, 1]) put(towel, box(0.3, 0.14, 1.35, 0.05), red, s * 0.82, 1.05, -0.05); }
  const lid = group(); { lid.scale.setScalar(0.8); put(lid, new THREE.CylinderGeometry(0.29, 0.29, 0.035, 48), steel).rotation.x = PI / 2; put(lid, new THREE.TorusGeometry(0.29, 0.022, 10, 48), steel, 0, 0, 0.01); put(lid, new THREE.TorusGeometry(0.17, 0.012, 8, 40), steel, 0, 0, 0.025); put(lid, new THREE.SphereGeometry(0.07, 20, 14), black, 0, 0, 0.06); }
  const spoon = group(); { limb(spoon, V(0, 0, 0), V(0, 0.42, 0), 0.028, wood); put(spoon, new THREE.SphereGeometry(0.09, 20, 14), wood, 0, 0.52, 0).scale.set(1, 1.35, 0.45); limb(spoon, V(-0.09, 0.08, 0), V(0.09, 0.08, 0), 0.025, wood); }
  // knight armour (imagined)
  const armour = suit(P, silver, 0.14);
  const helm = wear(P.head), cape = wear(P.torso);
  { const dome = put(helm, new THREE.SphereGeometry(0.9, 40, 20, 0, PI * 2, 0, PI * 0.36), silver, 0, 0.08, 0); dome.scale.set(1, 1.05, 0.98); put(helm, new THREE.TorusGeometry(0.82, 0.075, 10, 48), gold, 0, 0.5, 0).rotation.x = PI / 2; for (const s of [-1, 1]) put(helm, box(0.14, 0.95, 0.7, 0.06), silver, s * 0.76, 0.02, 0.05); for (let i = 0; i < 11; i++) { const u = i / 10; put(helm, new THREE.SphereGeometry(0.27 - u * 0.1, 16, 12), red, 0, 1.12 + Math.sin(u * PI * 0.8) * 0.3 - u * 0.2, 0.2 - u * 1.1); }
    const t = armour[0]; put(t, box(2.2, 0.3, 1.34, 0.08), gold, 0, -0.78, 0); put(t, new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); starPts(0.48, 0.2).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; })(), { depth: 0.06, bevelEnabled: false }), gold, 0, 0.12, 0.66); for (const s of [-1, 1]) put(t, new THREE.SphereGeometry(0.55, 24, 16), gold, s * 1.15, 0.75, 0).scale.set(1, 0.7, 1.1); }
  const capeGeo = new THREE.PlaneGeometry(3.0, 3.8, 14, 14); const capeBase = Float32Array.from(capeGeo.attributes.position.array);
  put(cape, capeGeo, red, 0, -0.85, -0.85);
  const flutter = (geo, base, t, amp) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = (1.9 - y) / 3.8; p.setXYZ(i, x * (1 + u * 0.7) + Math.sin(t * 7 + y * 2) * 0.12 * u * amp, y + Math.sin(t * 9 + x * 2.2) * 0.1 * u * amp, -u * 0.6 + Math.sin(t * 8 + x * 2.5 + y * 2) * 0.28 * u * amp); } p.needsUpdate = true; geo.computeVertexNormals(); };
  const sword = group(); { put(sword, extr([[-0.06, 0.12], [0.06, 0.12], [0.06, 0.86], [0, 0.99], [-0.06, 0.86]], 0.02, 0.012), std('#eaf6ff', { metalness: 0.4, roughness: 0.2, emissive: '#7fc8ff', emissiveIntensity: 0.9 }), 0, 0, -0.01); put(sword, box(0.34, 0.07, 0.08, 0.025), gold, 0, 0.1, 0); limb(sword, V(0, -0.08, 0), V(0, 0.06, 0), 0.03, std('#6a3a20')); put(sword, new THREE.SphereGeometry(0.05, 16, 12), gold, 0, -0.11, 0); }
  const shield = group(); { put(shield, extr([[-0.27, 0.3], [0.27, 0.3], [0.25, -0.05], [0, -0.38], [-0.25, -0.05]], 0.04), gold); put(shield, extr([[-0.21, 0.24], [0.21, 0.24], [0.2, -0.04], [0, -0.3], [-0.2, -0.04]], 0.02, 0.008), std('#1f5fd0', { roughness: 0.35 }), 0, 0, 0.05); put(shield, extr(starPts(0.13, 0.055), 0.02, 0.006), gold, 0, 0.02, 0.085); }
  // astronaut
  const glassM = new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.13, depthWrite: false });
  const bowl = wear(P.head), mitts = [group(), group()];
  { const b = put(bowl, new THREE.SphereGeometry(1.04, 40, 28, 0, PI * 2, 0, PI * 0.76), glassM, 0, 0.06, 0); b.castShadow = false; put(bowl, new THREE.TorusGeometry(0.66, 0.08, 10, 48), std('#a9d8f0', { roughness: 0.5 }), 0, -0.85, 0).rotation.x = PI / 2; for (const [r, a0, len] of [[1.045, 2.0, 0.7], [1.045, 0.2, 0.3]]) { const arc = put(bowl, new THREE.TorusGeometry(r * 0.86, 0.022, 8, 30, len), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), 0, 0.06, r * 0.5); arc.rotation.z = a0; arc.castShadow = false; } }
  for (const m of mitts) { put(m, new THREE.SphereGeometry(0.1, 20, 14), red).scale.set(1, 1.15, 0.8); put(m, new THREE.SphereGeometry(0.045, 12, 10), red, 0.09, 0.02, 0.02); put(m, new THREE.CylinderGeometry(0.085, 0.085, 0.07, 20), white, 0, 0.11, 0); }
  const fogC = document.createElement('canvas'); fogC.width = fogC.height = 256; const fogT = new THREE.CanvasTexture(fogC); fogT.colorSpace = THREE.SRGBColorSpace;
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.95), new THREE.MeshBasicMaterial({ map: fogT, transparent: true, depthWrite: false })); P.head.add(fog); fog.position.set(0, 0.06, 1.16); fog.renderOrder = 5;
  const paintFog = (amount, wipe) => { const g = fogC.getContext('2d'); g.clearRect(0, 0, 256, 256); fog.visible = amount > 0.01; if (!fog.visible) return; const q = g.createRadialGradient(128, 138, 10, 128, 128, 126); q.addColorStop(0, `rgba(240,248,255,${amount})`); q.addColorStop(0.75, `rgba(232,244,252,${amount * 0.93})`); q.addColorStop(1, 'rgba(232,244,252,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 14 + (i * 37) % 92; g.fillStyle = `rgba(255,255,255,${amount * 0.8})`; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2 + i % 4, 0, 7); g.fill(); } if (wipe > 0) { g.globalCompositeOperation = 'destination-out'; g.lineWidth = 44; g.lineCap = 'round'; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(84, 108); const n = Math.ceil(wipe * 20); for (let i = 1; i <= n; i++) { const u = i / 20; g.lineTo(84 + u * 90, 108 + Math.sin(u * PI * 3) * 14); } g.stroke(); g.globalCompositeOperation = 'source-over'; } fogT.needsUpdate = true; };
  const tanks = wear(P.torso);
  { for (const s of [-1, 1]) { put(tanks, new THREE.CylinderGeometry(0.42, 0.42, 2.0, 24), std('#8fe0a0', { transparent: true, opacity: 0.75, roughness: 0.15 }), s * 0.55, 0.3, -0.98); put(tanks, new THREE.CylinderGeometry(0.16, 0.16, 0.3, 16), red, s * 0.55, 1.45, -0.98); } const panel = put(tanks, box(1.25, 0.82, 0.16, 0.06), std('#aeb8c4', { roughness: 0.7 }), 0, 0.05, 0.68); [['#e0342c', -0.35], ['#ffd23c', 0], ['#2f9be0', 0.35]].forEach(([c, x]) => put(panel, new THREE.SphereGeometry(0.13, 16, 12), std(c, { roughness: 0.2 }), x, 0.14, 0.09)); put(panel, box(0.85, 0.14, 0.05, 0.02), black, 0, -0.2, 0.09); }
  const spaceSuit = suit(P, std('#c9ced8', { roughness: 0.65 }), 0.18);
  const spaceBits = wear(P.torso); { const t = spaceBits; put(t, box(1.1, 0.75, 0.2, 0.08), std('#5a6170'), 0, 0.2, 0.7); [['#ff4a3c', -0.28], ['#4cf08a', 0], ['#4ac8ff', 0.28]].forEach(([c, x]) => put(t, new THREE.SphereGeometry(0.1, 12, 10), std(c, { emissive: c, emissiveIntensity: 1 }), x, 0.3, 0.8)); put(t, box(1.5, 1.8, 0.7, 0.2), silver, 0, 0.3, -0.98); put(t, new THREE.TorusGeometry(0.72, 0.16, 12, 40), gold, 0, 1.08, 0).rotation.x = PI / 2; for (const s of [-1, 1]) put(t, new THREE.CylinderGeometry(0.22, 0.32, 0.5, 20), black, s * 0.45, -0.8, -1.0); }
  const jets = [-1, 1].map(() => { const f = H.fire(0.42, { logs: false }); return f; });
  // dragon (cheap: green blanket)
  const hood = wear(P.head);
  const makeHood = (g, big) => { const shell = put(g, new THREE.SphereGeometry(0.98, 36, 22, PI / 2 + 1.05, PI * 2 - 2.1, 0, PI * 0.8), green, 0, 0.02, -0.05); shell.scale.set(1, 1, 0.98); put(g, new THREE.SphereGeometry(0.985, 36, 10, 0, PI * 2, 0, PI * 0.25), green, 0, 0.04, -0.05);
    for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(0.25, 20, 14), white, s * 0.4, 0.98, 0.36); put(g, new THREE.SphereGeometry(0.12, 14, 10), black, s * 0.4, 0.99, 0.58); put(g, new THREE.ConeGeometry(0.17, big ? 0.85 : 0.4, 14), big ? gold : yellow, s * 0.62, 1.05, -0.12).rotation.z = -s * 0.55; }
    for (let i = 0; i < 6; i++) put(g, new THREE.ConeGeometry(0.17, 0.34, 8), yellow, 0, 1.08 - i * i * 0.05, -0.1 - i * 0.2).rotation.x = -i * 0.34;
    for (let i = 0; i < 6; i++) { const x = -0.45 + i * 0.18; put(g, new THREE.ConeGeometry(0.075, 0.18, 8), white, x, 0.66 - x * x * 0.3, 0.68).rotation.x = PI; } };
  makeHood(hood, false);
  const blanket = wear(P.torso);
  { const geo = new THREE.PlaneGeometry(2.8, 3.5, 10, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -0.3 * (1.75 - y) * 0.4 + 0.14 * Math.sin(p.getX(i) * 6)); p.setX(i, p.getX(i) * (1 + (1.75 - y) * 0.12)); } geo.computeVertexNormals(); put(blanket, geo, green, 0, -0.75, -0.7); for (const s of [-1, 1]) put(blanket, box(0.55, 2.1, 0.14, 0.06), green, s * 0.86, 0.02, 0.62); put(blanket, new THREE.SphereGeometry(0.17, 14, 10), yellow, 0, 0.82, 0.72); }
  const blower = group(); const strip = std('#ff3f6a', { side: THREE.DoubleSide }), stripe = std('#ffd83c'), segs = Array.from({ length: 22 }, (_, i) => put(blower, box(0.042, 0.075, 0.02, 0.006), i % 3 === 0 ? stripe : strip)); put(blower, new THREE.CylinderGeometry(0.028, 0.028, 0.12, 14), std('#2f9be0'), 0, 0, 0).rotation.z = PI / 2;
  const blow = (at, u) => { blower.visible = true; blower.position.copy(at); let x = 0.06, y = 0, a = -0.1; const L = 0.1 + 0.62 * u; segs.forEach((s, i) => { const step = L / segs.length, k = i / (segs.length - 1); const bend = (1 - u) * 0.75 * k + (k > 0.82 ? 0.35 : 0); a += bend * (i > 4 ? 1 : 0.2) * 0.55; x += Math.cos(a) * step; y += Math.sin(a) * step; s.position.set(x, y, 0); s.rotation.z = a; s.scale.x = step / 0.038; }); };
  // dragon (imagined)
  const scales = tex(256, 256, (g, w) => { g.fillStyle = '#2faa48'; g.fillRect(0, 0, w, w); for (let y = 0; y < 10; y++) for (let x = 0; x < 9; x++) { g.fillStyle = (x + y) % 3 ? '#3cc257' : '#228a39'; g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 28, 17, 0, PI); g.fill(); } });
  const scaleM = std('#ffffff', { map: scales, roughness: 0.5 });
  const dragonSkin = suit(P, scaleM, 0.16);
  const dragonHead = wear(P.head), dragonBits = wear(P.torso);
  makeHood(dragonHead, true); dragonHead.children.forEach((c) => { if (c.material === green) c.material = std('#ffffff', { map: scales, roughness: 0.5, side: THREE.DoubleSide }); });
  const wings = [-1, 1].map((s) => { const g = new THREE.Group(); dragonBits.add(g); g.position.set(s * 0.7, 0.7, -0.7); const pts = [[0, 0], [1.3, 1.7], [3.4, 2.1], [2.9, 0.9], [3.1, -0.2], [2.1, 0.15], [1.8, -0.8], [1.0, -0.3], [0.3, -0.8]].map(([x, y]) => [x * s, y]); put(g, extr(s > 0 ? pts : pts.slice().reverse(), 0.06, 0.04), std('#ff8a2a', { roughness: 0.6, emissive: '#7a2a00', emissiveIntensity: 0.4, side: THREE.DoubleSide })); for (const [a, b] of [[[0, 0], [1.3, 1.7]], [[1.3, 1.7], [3.4, 2.1]], [[1.3, 1.7], [3.1, -0.2]], [[1.3, 1.7], [1.8, -0.8]]]) limb(g, V(a[0] * s, a[1], 0.08), V(b[0] * s, b[1], 0.08), 0.1, dgreen); return g; });
  { put(dragonBits, box(1.35, 1.9, 0.2, 0.1), std('#ffd86a', { roughness: 0.6 }), 0, -0.1, 0.66); for (let i = 0; i < 4; i++) put(dragonBits, box(1.2, 0.09, 0.08, 0.03), std('#e8a83a'), 0, 0.48 - i * 0.42, 0.78);
    let prev = V(0, -0.8, -0.6); for (let i = 1; i <= 8; i++) { const u = i / 8, p = V(Math.sin(u * 2.4) * 2.6, -0.8 - Math.sin(u * PI) * 1.3 + u * u * 1.2, -0.6 - Math.sin(u * PI) * 0.7); limb(dragonBits, prev, p, 0.42 * (1 - u) + 0.12, scaleM); put(dragonBits, new THREE.ConeGeometry(0.16, 0.36, 8), yellow, p.x, p.y + 0.42 * (1 - u) + 0.2, p.z); prev = p; } put(dragonBits, extr([[0, 0.4], [0.3, -0.1], [-0.3, -0.1]], 0.1), yellow, prev.x, prev.y + 0.1, prev.z); }
  const flame = group(), tongues = [];
  { const lay = [['#e81c10', 1, 0], ['#ff7a0a', 0.68, 1], ['#ffd21c', 0.4, 2]]; for (const [c, k, j] of lay) { const m = std(c, { emissive: c, emissiveIntensity: 0.55, roughness: 0.9 }); for (let i = 0; i < 16; i++) { const o = put(flame, new THREE.SphereGeometry(0.1, 16, 12), m); o.castShadow = false; o.userData = { i, k, j }; tongues.push(o); } } }
  const breathe = (at, power, t) => { flame.visible = power > 0.02; flame.position.copy(at); tongues.forEach((o) => { const { i, k, j } = o.userData, u = ((i / 16 + t * 1.9 + j * 0.02) % 1), wide = 0.35 + u * 1.55, a = i * 2.4 + t * 6; o.position.set(u * 0.72 * power, Math.sin(a) * 0.11 * u * power + u * u * 0.07, Math.cos(a) * 0.06 * u + j * 0.11); const q = wide * k * power * (u > 0.82 ? (1 - u) / 0.18 : 1); o.scale.set(q * 1.35, q, q * 0.7); }); };
  const glow = new THREE.PointLight('#ff7a20', 0, 3, 1.5); scene.add(glow);

  // Hussly's cardboard farmer costume
  const paint = (draw, w = 256, h = 256) => std('#ffffff', { map: tex(w, h, draw), roughness: 0.95 });
  const straw = (g, w, h) => { g.fillStyle = '#c99a5f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23c'; g.lineCap = 'round'; for (let i = 0; i < 130; i++) { g.lineWidth = 9; const x = (i * 71) % w, y = (i * 43) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y + 8); g.stroke(); } };
  const cHat = wear(hero.joints.head); cHat.position.set(0, 1.62, 0.02); cHat.rotation.set(-0.1, 0, 0.05);
  { const sm = paint(straw); put(cHat, new THREE.CylinderGeometry(1.3, 1.3, 0.07, 9), [card, sm, card]); put(cHat, new THREE.CylinderGeometry(0.55, 0.72, 0.6, 9), [sm, sm, card], 0, 0.32, 0); put(cHat, new THREE.CylinderGeometry(0.7, 0.73, 0.18, 9), std('#d8362c'), 0, 0.14, 0); for (const s of [-1, 1]) put(cHat, box(0.42, 0.14, 0.03, 0.01), std('#dfe8ef', { roughness: 0.3 }), s * 0.34, 0.34, 0.66).rotation.z = s * 0.5; }
  const cChest = wear(hero.joints.torso);
  { const m = paint((g, w) => { g.fillStyle = '#c99a5f'; g.fillRect(0, 0, w, w); g.strokeStyle = '#d0532e'; g.lineWidth = 15; for (let i = 14; i < w; i += 46) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 4, 122); g.stroke(); g.beginPath(); g.moveTo(0, i * 0.55); g.lineTo(w, i * 0.55 + 4); g.stroke(); } g.fillStyle = '#3f6fc4'; g.fillRect(0, 160, w, 96); g.fillRect(66, 88, 124, 80); g.fillRect(34, 0, 24, 170); g.fillRect(198, 0, 24, 170); g.fillStyle = '#ffd23c'; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 106, 12, 0, 7); g.fill(); } g.strokeStyle = '#223c74'; g.lineWidth = 5; g.strokeRect(96, 118, 64, 36); g.fillStyle = '#7fae58'; g.fillRect(24, 190, 52, 46); g.strokeStyle = '#fff'; g.setLineDash([8, 6]); g.strokeRect(24, 190, 52, 46); });
    const b = put(cChest, box(2.05, 2.15, 0.08, 0.03), [card, card, card, card, m, card], 0, 0.72, 0.8); b.material = m; for (const s of [-1, 1]) put(cChest, box(0.22, 0.12, 1.2, 0.04), card, s * 0.62, 1.82, 0.25); }
  const cFork = group(); { limb(cFork, V(0, -0.55, 0), V(0, 0.55, 0), 0.028, std('#b9814a')); put(cFork, box(0.34, 0.07, 0.035, 0.012), card, 0, 0.58, 0); for (const x of [-0.14, 0, 0.14]) put(cFork, extr([[-0.035, 0], [0.035, 0], [0, 0.3]], 0.025, 0.006), std('#c9d2da', { roughness: 0.4 }), x, 0.6, -0.012); }

  // loose real straw hat
  const realHat = pal.makeHat(); scene.add(realHat); realHat.scale.setScalar(0.33);

  // ---------- the living room ----------
  const room = H.living({ wall: '#f6ddaa', sofaColor: '#3f8fa0' });
  { const g = room.group;
    // shelf with toys, bunting, paint, cardboard scraps
    put(g, box(1.3, 0.05, 0.26, 0.015), H.mats.wood, 0.15, 1.82, -2.14); [['#e0423a', -0.4], ['#2f9be0', -0.22], ['#ffd23c', -0.05]].forEach(([c, x], i) => put(g, box(0.15, 0.24 + i * 0.04, 0.18, 0.02), std(c), x, 1.97 + i * 0.02, -2.14)); put(g, new THREE.SphereGeometry(0.12, 24, 18), std('#ff7a3c'), 0.28, 1.97, -2.14); put(g, new THREE.ConeGeometry(0.09, 0.3, 20), std('#8a5ad0'), 0.56, 2.0, -2.14);
    for (let i = 0; i < 17; i++) { const x = -2.4 + i * 0.3, y = 2.72 - Math.sin(i / 16 * PI) * 0.2; const f = put(g, extr([[-0.11, 0], [0.11, 0], [0, -0.24]], 0.012, 0.004), std(['#e0423a', '#ffd23c', '#2f9be0', '#5cc46a', '#ff7fb5'][i % 5]), x, y, -2.24); f.rotation.z = Math.sin(i * 2) * 0.08; }
    for (const [x, z, c] of [[0.93, -0.25, '#ffd23c'], [1.06, -0.45, '#3f6fc4'], [0.34, -0.28, '#d8362c']]) { put(g, new THREE.CylinderGeometry(0.08, 0.07, 0.13, 24), white, x, 0.08, z); put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.01, 24), std(c, { roughness: 0.2 }), x, 0.15, z); }
    for (let i = 0; i < 12; i++) { const s = put(g, extr([[0, 0], [0.16 + (i % 3) * 0.05, 0.02], [0.05, 0.13]], 0.012, 0.003), card, -1.0 + ((i * 0.618) % 1) * 2.1, 0.035, -0.55 + ((i * 0.377) % 1) * 0.65); s.rotation.set(-PI / 2, 0, i * 2.1); }
    // tall dresser where the next costumes (and his straw hat) wait, and Hussly's crate
    put(g, box(0.66, 1.3, 0.42, 0.05), std('#3f7fc4', { roughness: 0.6 }), -0.74, 0.65, -0.75); put(g, box(0.72, 0.07, 0.46, 0.025), yellow, -0.74, 1.33, -0.75); for (let i = 0; i < 3; i++) { put(g, box(0.56, 0.33, 0.04, 0.02), std('#5b97d8'), -0.74, 0.27 + i * 0.4, -0.53); put(g, new THREE.SphereGeometry(0.035, 12, 10), yellow, -0.74, 0.27 + i * 0.4, -0.5); }
    put(g, box(0.48, 0.5, 0.44, 0.04), H.mats.wood, 0.66, 0.25, -0.82); }
  const spareBowl = group(); { const b = put(spareBowl, new THREE.SphereGeometry(0.2, 32, 20, 0, PI * 2, 0, PI * 0.75), std('#cfeeff', { transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false })); b.castShadow = false; put(spareBowl, new THREE.TorusGeometry(0.14, 0.018, 8, 32), white, 0, -0.14, 0).rotation.x = PI / 2; }
  const spareGreen = group(); { put(spareGreen, box(0.34, 0.1, 0.3, 0.05), green, 0, 0.05, 0); put(spareGreen, box(0.3, 0.09, 0.27, 0.045), green, 0.01, 0.13, 0); for (let i = 0; i < 4; i++) put(spareGreen, new THREE.ConeGeometry(0.045, 0.1, 8), yellow, -0.1 + i * 0.07, 0.22, 0); for (const s of [-1, 1]) { put(spareGreen, new THREE.SphereGeometry(0.045, 14, 10), white, s * 0.07, 0.11, 0.16); put(spareGreen, new THREE.SphereGeometry(0.022, 10, 8), black, s * 0.07, 0.11, 0.2); } }
  const work = group(); { const m = paint(straw); put(work, new THREE.CylinderGeometry(0.23, 0.23, 0.02, 9), [card, m, card]); }
  const scissors = group(); { for (const s of [-1, 1]) { const g = new THREE.Group(); scissors.add(g); g.userData.s = s; limb(g, V(0, 0, 0), V(0.16, 0, 0), 0.01, steel); put(g, new THREE.TorusGeometry(0.035, 0.012, 8, 20), red, -0.06, s * 0.02, 0); } }

  // ---------- imagined 1: castle ----------
  const castle = group(); sky(castle, '#3a52c8', '#ffb86a'); H.rig(castle, { key: '#ffe6b8', k: 2.6, rim: '#ffd27a', r: 2.4, top: '#cfe0ff', low: '#6a8a48', fill: 0.85 });
  const flags = [];
  { const f = put(castle, new THREE.PlaneGeometry(160, 160), std('#6aa84a', { roughness: 1 })); f.rotation.x = -PI / 2; f.position.y = -0.4; put(castle, new THREE.CylinderGeometry(1.1, 1.8, 0.45, 11), std('#8a8f9c', { flatShading: true }), 0, -0.23, 0);
    const st = std('#d9d3ea', { roughness: 0.9 }), roof = std('#d8453a', { roughness: 0.7 }), win = std('#ffd76a', { emissive: '#ffb830', emissiveIntensity: 1 });
    const tower = (x, z, r, h) => { put(castle, new THREE.CylinderGeometry(r, r * 1.08, h, 20), st, x, h / 2 - 0.4, z); put(castle, new THREE.ConeGeometry(r * 1.35, r * 2.4, 20), roof, x, h - 0.4 + r * 1.2, z); for (let k = 0; k < 2; k++) put(castle, box(r * 0.35, r * 0.7, 0.1, 0.05), win, x, h * 0.35 + k * h * 0.3, z + r * 1.04); limb(castle, V(x, h - 0.4 + r * 2.3, z), V(x, h - 0.4 + r * 3.6, z), 0.04, H.mats.darkWood); const fl = put(castle, extr([[0, 0], [r * 1.3, -r * 0.3], [0, -r * 0.6]], 0.03, 0.01), yellow, x, h - 0.4 + r * 3.6, z); flags.push(fl); };
    tower(-2.6, -10, 0.65, 2.8); tower(2.7, -10, 0.65, 3.2); tower(-1.0, -12, 0.55, 4.0); tower(1.1, -12.5, 0.55, 3.5); put(castle, box(5.2, 1.7, 0.6, 0.05), st, 0, 0.4, -10.4); for (let i = 0; i < 12; i++) put(castle, box(0.25, 0.3, 0.6, 0.03), st, -2.4 + i * 0.44, 1.38, -10.4); put(castle, box(0.9, 1.1, 0.1, 0.3), H.mats.darkWood, 0, 0.1, -10.05);
    for (let i = 0; i < 24; i++) { const x = -9 + i * 0.8, z = -5 - (i % 4); if (Math.abs(x) < 1.8) continue; put(castle, new THREE.ConeGeometry(0.45, 1.3, 9), std('#3f7d43', { flatShading: true }), x, 0.2, z); } }
  const castleStars = H.sparkles(16, '#fff2b0', castle), works = [['#ff5aa8', -0.8, 2.5], ['#6ae8ff', 0.9, 2.7], ['#ffe24a', -0.5, 2.9]].map(([c]) => H.sparkles(22, c, castle));

  // ---------- imagined 2: space ----------
  const space = group(); sky(space, '#02031a', '#1a1450', 1400); H.rig(space, { key: '#ffffff', k: 1.7, rim: '#5aa8ff', r: 1.6, top: '#9fb4ff', low: '#3a3450', fill: 0.6, front: 0.6 });
  const moonM = std('#c4c2cc', { roughness: 1 });
  { put(space, new THREE.SphereGeometry(14, 64, 40), moonM, 0, -14.2, -1.5); for (let i = 0; i < 22; i++) { const x = -3 + ((i * 0.618) % 1) * 6, z = -4.5 + ((i * 0.377) % 1) * 4.5, y = -14.2 + Math.sqrt(196 - x * x - (z + 1.5) ** 2); const r = 0.12 + (i % 4) * 0.07; put(space, new THREE.TorusGeometry(r, r * 0.22, 8, 24), moonM, x, y, z).rotation.x = -PI / 2; const d = put(space, new THREE.CircleGeometry(r, 24), std('#9896a6', { roughness: 1 }), x, y + 0.012, z); d.rotation.x = -PI / 2; } }
  const earth = put(space, new THREE.SphereGeometry(2.4, 48, 32), std('#ffffff', { roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.25, map: tex(1024, 512, (g, w, h) => { g.fillStyle = '#2a78e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#4cbf5a'; for (let i = 0; i < 26; i++) { const x = (i * 283) % w, y = 80 + (i * 131) % (h - 160); for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 2) * 40, y + Math.sin(k * 3) * 28, 38, 26, k, 0, 7); g.fill(); } } g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse((i * 167) % w, (i * 97) % h, 50, 9, 0.1, 0, 7); g.fill(); } }) }), 2.3, 4.0, -14); earth.material.emissiveMap = earth.material.map;
  const ufo = group(space); { put(ufo, new THREE.SphereGeometry(0.35, 32, 16), silver).scale.set(1.6, 0.35, 1.6); put(ufo, new THREE.SphereGeometry(0.2, 24, 16), std('#7affc8', { emissive: '#30d090', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 0, 0.12, 0); for (let i = 0; i < 6; i++) put(ufo, new THREE.SphereGeometry(0.05, 10, 8), std('#ffe24a', { emissive: '#ffd000', emissiveIntensity: 1.5 }), Math.cos(i) * 0.5, -0.03, Math.sin(i) * 0.5); }
  const spaceStars = H.sparkles(14, '#cfe8ff', space);

  // ---------- imagined 3: volcano ----------
  const volc = group(); sky(volc, '#24061e', '#b83818'); H.rig(volc, { key: '#ffd8b0', k: 2.4, rim: '#ffb040', r: 3, top: '#ffc0a0', low: '#60241a', fill: 0.85 });
  { const f = put(volc, new THREE.PlaneGeometry(160, 160), std('#4a2a2c', { roughness: 1 })); f.rotation.x = -PI / 2; const rock = std('#6a3a3c', { roughness: 1, flatShading: true }), lava = std('#ff7a1a', { emissive: '#ff5a00', emissiveIntensity: 1.8 });
    for (const [x, z, r, h] of [[0.6, -16, 6, 5], [-7, -20, 4, 3.5], [8, -18, 3.5, 3]]) { put(volc, new THREE.CylinderGeometry(r * 0.22, r, h, 14), rock, x, h / 2, z); put(volc, new THREE.CylinderGeometry(r * 0.2, r * 0.23, 0.3, 14), lava, x, h, z); for (let k = -1; k <= 1; k++) limb(volc, V(x + k * r * 0.14, h, z + r * 0.23), V(x + k * r * 0.36, h * 0.35, z + r * 0.7), 0.13, lava); }
    for (let i = 0; i < 26; i++) { const x = -5 + ((i * 0.618) % 1) * 10, z = -7 + ((i * 0.377) % 1) * 5.5; const s = put(volc, new THREE.DodecahedronGeometry(0.15 + (i % 4) * 0.09, 0), rock, x, 0.06, z); s.rotation.set(i, i * 2, 0); } }
  const embers = H.bits(30, '#ffb040', 0.035, volc);

  // ---------- imagined 4: the greatest farmer of all ----------
  const field = group(); sky(field, '#2f7ae0', '#ffe08a'); H.rig(field, { key: '#fff0c8', k: 2.5, rim: '#ffd050', r: 3.2, top: '#fff4d0', low: '#a8862a', fill: 0.9 });
  const rays = group(field); rays.position.set(0, 1.55, -6);
  { const f = put(field, new THREE.PlaneGeometry(160, 160), std('#e8b83a', { roughness: 1 })); f.rotation.x = -PI / 2; f.position.y = -0.35; put(field, new THREE.CylinderGeometry(0.95, 1.7, 0.4, 24), std('#8cbc48', { roughness: 1 }), 0, -0.2, 0);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(1.35, 48), new THREE.MeshBasicMaterial({ color: '#fff0a0', fog: false })); rays.add(sun); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; const r = new THREE.Mesh(extr([[-0.05, 1.4], [0.05, 1.4], [0.36, 7], [-0.36, 7]], 0.01, 0.001), new THREE.MeshBasicMaterial({ color: '#ffe680', transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); r.rotation.z = a; r.position.z = -0.05; rays.add(r); }
    const wheat = std('#f2c84a', { roughness: 0.9 }); for (let i = 0; i < 260; i++) { const x = -4.5 + ((i * 0.618) % 1) * 9, z = -5 + ((i * 0.377) % 1) * 5.6; if (Math.abs(x) < 1.0 && z > -1) continue; const h = 0.4 + (i % 5) * 0.06; limb(field, V(x, -0.35, z), V(x + Math.sin(i) * 0.05, h - 0.35, z), 0.012, wheat); put(field, new THREE.SphereGeometry(0.035, 8, 6), wheat, x + Math.sin(i) * 0.05, h - 0.3, z).scale.y = 2.2; }
    for (const [x, z, k] of [[-0.82, 0.35, 1], [0.85, 0.15, 0.8], [-1.3, -1.2, 1.2], [1.35, -1.6, 1.3]]) { const p = group(field); p.position.set(x, 0.02, z); p.scale.setScalar(k); for (let i = 0; i < 6; i++) put(p, new THREE.SphereGeometry(0.14, 16, 12), std('#f0862a', { roughness: 0.6 }), Math.cos(i) * 0.08, 0, Math.sin(i) * 0.08).scale.set(0.8, 1, 0.8); limb(p, V(0, 0.1, 0), V(0.04, 0.2, 0), 0.025, dgreen); } }
  const hens = [[-0.58, 0.55], [0.6, 0.55], [-0.98, -0.2], [1.0, -0.3]].map(([x, z], i) => { const g = group(field); g.userData = { x, z }; put(g, new THREE.SphereGeometry(0.13, 20, 14), white, 0, 0.14, 0).scale.set(1.1, 1, 1); put(g, new THREE.SphereGeometry(0.075, 16, 12), white, 0, 0.3, 0.07); put(g, new THREE.ConeGeometry(0.025, 0.07, 10), std('#ff9a1a'), 0, 0.3, 0.16).rotation.x = PI / 2; put(g, new THREE.SphereGeometry(0.028, 10, 8), red, 0, 0.385, 0.07); for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.014, 8, 6), black, s * 0.035, 0.32, 0.135); const w = [-1, 1].map((s) => { const q = put(g, new THREE.SphereGeometry(0.08, 14, 10), white, s * 0.14, 0.15, 0); q.scale.set(0.3, 0.7, 1); return q; }); g.wings = w; return g; });
  const goldHat = wear(P.head); goldHat.position.set(0, 0.52, -0.04); goldHat.rotation.set(-0.16, 0.3, 0.05); { const h = pal.makeHat(); h.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffa800'); o.material.emissiveIntensity = 0.3; o.material.color.set('#ffdf60'); } }); goldHat.add(h); put(goldHat, extr(starPts(0.24, 0.1), 0.06, 0.01), gold, 0, 0.32, 0.78); }
  const goldSuit = wear(P.torso);
  { for (const s of [-1, 1]) put(goldSuit, new THREE.SphereGeometry(0.55, 24, 16), gold, s * 1.15, 0.75, 0).scale.set(1, 0.7, 1.1); put(goldSuit, extr(starPts(0.3, 0.13), 0.06, 0.01), gold, 0, 0.14, 0.62); put(goldSuit, box(2.22, 0.2, 1.24, 0.06), gold, 0, -0.42, 0); }
  const gFork = group(); { limb(gFork, V(0, -0.7, 0), V(0, 0.55, 0), 0.032, gold); put(gFork, box(0.38, 0.06, 0.06, 0.02), gold, 0, 0.58, 0); for (const x of [-0.16, 0, 0.16]) put(gFork, new THREE.ConeGeometry(0.032, 0.34, 14), gold, x, 0.77, 0); }
  const fieldStars = H.sparkles(20, '#fff6c0', field), confetti = Array.from({ length: 70 }, (_, i) => { const c = put(field, box(0.035, 0.055, 0.006, 0.002), std(['#ff4a6a', '#ffd23c', '#4ac8ff', '#6ae06a', '#c86aff'][i % 5], { emissive: '#333333' })); c.castShadow = false; return c; });

  // ---------- acting ----------
  const face = new THREE.PointLight('#fff0dc', 1.0, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0007 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); if (a.contactShadow) a.contactShadow.visible = true; };
  const at = (o, p, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); };
  const headW = (a, x, y, z) => { a.root.updateMatrixWorld(true); return a.parts.head.localToWorld(V(x, y, z)); };
  const vis = (list, v) => list.forEach((o) => { o.visible = v; });
  const all = [potHat, towel, ...armour, helm, cape, bowl, tanks, ...spaceSuit, spaceBits, hood, blanket, ...dragonSkin, dragonHead, dragonBits, cHat, cChest, goldHat, goldSuit];
  const props = [lid, spoon, sword, shield, ...mitts, blower, cFork, gFork, work, scissors, realHat, spareBowl, spareGreen];
  const T = { k1: 2.8, k2: 5.8, a0: 7.8, a1: 10.2, a2: 13.2, d0: 15.6, d1: 18.0, d2: 21.0, h0: 23.0, h1: 26.0, h2: 29.4 };
  const FX = -0.14, FZ = 0.25;                 // where the farmer stands for every "real" beat
  const realCam = (t, t0, dur, kicks = []) => cam(t, mix([0, 1.45, 4.0], [-0.02, 1.43, 3.85], E(t, t0, t0 + dur)), [0, 1.3, 0.1], kicks);

  // Hussly in the back, cutting and painting cardboard (planted from frame 0)
  function crafting(t) {
    H.sit(hero, 0.66, 0.5, -0.8, -0.3, 0.3); hero.applyIdleBreathing(t, 3); hero.joints.torso.rotation.x = 0.1; hero.joints.head.rotation.x = 0.22; hero.joints.head.rotation.y = -0.1;
    H.reach(hero, 'left', V(0.72, 0.98, -0.36)); const h = H.reach(hero, 'right', V(0.4 + Math.sin(t * 5) * 0.02, 1.0, -0.34));
    at(work, V(0.62, 1.0, -0.28), 1.1, 0.2, 0); at(scissors, V(h.x + 0.04, h.y + 0.02, h.z + 0.08), 0, 0, -0.1); scissors.children.forEach((g) => { g.rotation.z = g.userData.s * (0.08 + 0.2 * Math.abs(Math.sin(t * 9))); });
  }
  // what waits on the chest
  function chest(showBowl, showGreen, showHat) {
    realHat.scale.setScalar(0.33); if (showBowl) at(spareBowl, V(-0.9, 1.55, -0.72)); if (showGreen) at(spareGreen, V(-0.55, 1.37, -0.68), 0, 0.2, 0);
    if (showHat) at(realHat, showBowl ? V(-0.64, showGreen ? 1.66 : 1.41, -0.74) : V(-0.8, 1.41, -0.72), 0.15, 0.3, 0);
  }

  // faster cut: the slow ends of four shots are skipped (scene times below stay as written)
  const CUTS = [[1.5, 2.8], [5.1, 5.8], [12.4, 13.2], [20.3, 21.0]];
  function update(tv) {
    let t = tv; for (const [a, b] of CUTS) if (t >= a - 1e-6) t += b - a;
    Object.assign(post, { flash: 0, aperture: 0.0007 });
    vis(all, false); vis(props, false); fog.visible = false; pal.hat.visible = false; pal.root.visible = false; pal.root.rotation.set(0, 0, 0);
    for (const g of [room.group, castle, space, volc, field]) g.visible = false;
    flame.visible = false; glow.intensity = 0;
    for (const f of jets) { f.visible = false; f.update(t, 0); f.position.set(0, -5, 0); f.rotation.set(0, 0, 0); }
    hero.root.visible = false; hero.setFace('neutral'); face.intensity = 1.0; face.position.set(0.3, 1.6, 2.2);

    const real = t < T.k1 || (t >= T.k2 && t < T.a1) || (t >= T.a2 && t < T.d1) || (t >= T.d2 && t < T.h1) || t >= T.h2;
    if (real) { room.group.visible = true; room.light.set(0.95); }

    if (t < T.k1) { // ---- real knight: the pose
      chest(true, true, true); crafting(t);
      const lunge = Math.sin(PI * seg(t, 0, 0.45)), jab = Math.sin(PI * seg(t, 1.55, 2.05));
      stand(pal, FX, 0, FZ, 0.04); pal.root.position.y = lunge * 0.06 + jab * 0.04 + Math.abs(Math.sin(t * 5)) * 0.012;
      pal.joints.head.rotation.z = Math.sin(t * 4) * 0.06 - 0.04; pal.joints.torso.rotation.z = jab * -0.08;
      potHat.visible = towel.visible = true; potHat.rotation.z = Math.sin(t * 8) * 0.05 * (1 - seg(t, 0, 1)); potHat.position.set(0, 0, 0);
      const r = H.reach(pal, 'right', V(FX - 0.27 - jab * 0.04, 1.2 + lunge * 0.12 + jab * 0.1, FZ + 0.6)); const l = H.reach(pal, 'left', V(FX + 0.34, 0.86, FZ + 0.55));
      at(spoon, V(r.x, r.y, r.z + 0.07), 0, 0, 0.12 + jab * 0.25 - lunge * 0.2); at(lid, V(l.x + 0.03, l.y + 0.03, l.z + 0.09), 0, 0.12, 0);
      mood(t, t < 1.5 ? 'joy' : 'smug'); realCam(t, 0, T.k1, [[0.02, 0.02, 0.3]]);
    } else if (t < T.k2) { // ---- imagined knight
      castle.visible = true; const s = t - T.k1; face.position.set(0.2, 1.8, 2.2); face.intensity = 1.1;
      stand(pal, 0, 0.0, 0, 0.1); pal.joints.leftLeg.rotation.z = 0.12; pal.joints.rightLeg.rotation.z = -0.12;
      vis(armour, true); helm.visible = cape.visible = true; flutter(capeGeo, capeBase, t, 1);
      const up = ease.back(seg(s, 0.15, 0.55), 1.6);
      const r = H.reach(pal, 'right', V(lerp(-0.6, -0.56, up), lerp(0.95, 1.66, up), 0.3)); const l = H.reach(pal, 'left', V(0.42, 0.95, 0.5));
      at(sword, r, 0, 0, lerp(1.2, 0.2, up)); at(shield, V(l.x + 0.06, l.y + 0.02, l.z + 0.12), 0, 0.18, -0.06);
      pal.joints.head.rotation.x = -0.08 * up;
      mood(t, s < 0.5 ? 'angry' : s < 2.1 ? 'joy' : 'smug');
      flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 5 + i) * 0.3; });
      castleStars.update(t, -0.62, 2.1, 0.5, 0.28, s > 0.5 ? 1 : 0);
      works.forEach((w, i) => { const u = s - 0.9 - i * 0.5; w.update(t, [-0.9, 1.0, -0.2][i] * 3.2, [3.4, 3.9, 4.6][i], -8, 0.2 + Math.max(0, u) * 1.4, u > 0 && u < 0.9 ? 3.2 * (1 - u) : 0); });
      post.flash = 0.45 * (1 - seg(s, 0, 0.18));
      cam(t, mix([0.25, 0.75, 4.6], [-0.05, 0.95, 3.9], E(s, 0, 2.6)), [0, 1.34, 0], [[T.k1 + 0.55, 0.035, 0.35]]);
    } else if (t < T.a0) { // ---- real knight: the pot slides down
      const s = t - T.k2; chest(true, true, true); crafting(t);
      stand(pal, FX, 0, FZ, 0.04); potHat.visible = towel.visible = true;
      const slip = Math.pow(seg(s, 0.3, 0.55), 2); potHat.position.set(0, -0.56 * slip, 0.04 * slip); potHat.rotation.z = -0.12 * slip + Math.sin((s - 0.55) * 22) * 0.09 * (s > 0.55 ? Math.max(0, 1 - (s - 0.55) * 1.6) : 0);
      const r = H.reach(pal, 'right', V(FX - 0.36, lerp(1.2, 0.82, E(s, 0.7, 1.2)), FZ + 0.58)); const l = H.reach(pal, 'left', V(FX + 0.34 + E(s, 0.7, 1.2) * 0.1, lerp(0.86, 0.76, E(s, 0.7, 1.2)), FZ + 0.55));
      at(spoon, V(r.x, r.y, r.z + 0.07), 0, 0, lerp(0.12, 2.6, E(s, 0.7, 1.2))); at(lid, V(l.x + 0.03, l.y + 0.03, l.z + 0.09), 0, 0.12, -0.2 * E(s, 0.7, 1.2));
      pal.joints.head.rotation.x = 0.06 * slip;
      mood(t, s < 0.3 ? 'smug' : 'sad'); realCam(t, T.k2, 2, [[T.k2 + 0.55, 0.03, 0.3]]);
    } else if (t < T.a1) { // ---- real astronaut
      const s = t - T.a0; chest(false, true, true); crafting(t);
      const hop = Math.abs(Math.sin(s * 3.6)) * 0.07 * (1 - seg(s, 1.7, 2.2));
      stand(pal, FX, hop, FZ, Math.sin(s * 1.8) * 0.12); bowl.visible = tanks.visible = true; pal.joints.head.rotation.z = Math.sin(s * 3.6) * 0.07;
      const r = H.reach(pal, 'right', V(FX - 0.66, 1.18 + Math.sin(s * 7) * 0.07, FZ + 0.3)); const l = H.reach(pal, 'left', V(FX + 0.66, 1.18 - Math.sin(s * 7) * 0.07, FZ + 0.3));
      at(mitts[0], r, 0, 0, -0.9); at(mitts[1], l, 0, 0, 0.9);
      mood(t, s < 1.4 ? 'joy' : 'happy'); realCam(t, T.a0, 2.4);
    } else if (t < T.a2) { // ---- imagined astronaut
      space.visible = true; const s = t - T.a1; face.position.set(0.2, 1.9, 2.2); face.intensity = 0.8;
      const fy = 0.12 + ease.out(seg(s, 0, 2.6)) * 0.28 + Math.sin(t * 2.4) * 0.04;
      stand(pal, -0.02, fy, 0, 0.12 - s * 0.06); pal.root.rotation.z = Math.sin(t * 1.7) * 0.1; if (pal.contactShadow) pal.contactShadow.visible = false;
      vis(spaceSuit, true); spaceBits.visible = bowl.visible = true;
      pal.joints.leftLeg.rotation.set(-0.35 + Math.sin(t * 3) * 0.2, 0, 0.18); pal.joints.rightLeg.rotation.set(0.2 - Math.sin(t * 3) * 0.2, 0, -0.18);
      const r = H.reach(pal, 'right', V(-0.68, fy + 1.3 + Math.sin(t * 3) * 0.1, 0.25)); H.reach(pal, 'left', V(0.66, fy + 1.0, 0.35));
      jets.forEach((f, i) => { f.visible = true; const x = (i ? 0.16 : -0.16) - 0.02 + Math.sin(t * 1.7) * -0.06; f.position.set(x, fy + 0.66, -0.34); f.rotation.z = PI; f.update(t * 2, 0.9); f.light.intensity *= 0.3; });
      earth.rotation.y = t * 0.12; ufo.position.set(lerp(-2.6, 2.4, seg(s, 0.3, 2.8)), 2.75 + Math.sin(t * 4) * 0.08, -3.5); ufo.rotation.z = Math.sin(t * 5) * 0.15;
      spaceStars.update(t, 0, 1.6, -1, 1.15, 1);
      mood(t, s < 0.8 ? 'joy' : s < 2.0 ? 'shock' : 'joy'); post.flash = 0.4 * (1 - seg(s, 0, 0.18));
      cam(t, mix([0, 1.15, 4.4], [0, 1.4, 4.05], E(s, 0, 3)), [0, 1.45, 0]);
    } else if (t < T.d0) { // ---- real astronaut: the bowl fogs up
      const s = t - T.a2; chest(false, true, true); crafting(t);
      stand(pal, FX, 0, FZ, 0.02); bowl.visible = tanks.visible = true;
      const wipeU = seg(s, 1.45, 2.1);
      paintFog(0.97 * E(s, 0.15, 0.8), wipeU);
      const l = H.reach(pal, 'left', V(FX + 0.62, 0.95, FZ + 0.3)); at(mitts[1], l, 0, 0, 0.6);
      const up = E(s, 1.1, 1.45) * (1 - E(s, 2.1, 2.35));
      const mo = headW(pal, -0.55 + wipeU * 1.1, -0.15 + Math.sin(wipeU * PI * 3) * 0.12, 1.3);
      const r = H.reach(pal, 'right', V(lerp(FX - 0.62, mo.x - 0.06, up), lerp(0.95, mo.y - 0.14, up), lerp(FZ + 0.3, mo.z + 0.1, up))); at(mitts[0], r, 0, 0, lerp(-0.6, 3.0, up));
      pal.joints.head.rotation.z = Math.sin(s * 9) * 0.05 * (s < 1.2 ? 1 : 0); pal.joints.head.rotation.y = Math.sin(s * 6) * 0.14 * E(s, 0.5, 0.8) * (1 - E(s, 1.2, 1.4));
      mood(t, s < 0.45 ? 'happy' : s < 1.6 ? 'worried' : 'deadpan'); realCam(t, T.a2, 2.4);
    } else if (t < T.d1) { // ---- real dragon
      const s = t - T.d0; chest(false, false, true); crafting(t);
      const stomp = Math.abs(Math.sin(s * 5.2)) * (1 - seg(s, 1.7, 2.1));
      stand(pal, FX, stomp * 0.04, FZ, Math.sin(s * 2.6) * 0.14); hood.visible = blanket.visible = true; pal.joints.torso.rotation.z = Math.sin(s * 5.2) * 0.07;
      H.reach(pal, 'right', V(FX - 0.52, 1.32 + Math.sin(s * 10) * 0.05, FZ + 0.5)); H.reach(pal, 'left', V(FX + 0.52, 1.32 - Math.sin(s * 10) * 0.05, FZ + 0.5));
      mood(t, s < 1.5 ? 'angry' : 'evil'); realCam(t, T.d0, 2.4, [[T.d0 + 0.05, 0.02, 0.3]]);
    } else if (t < T.d2) { // ---- imagined dragon
      volc.visible = true; const s = t - T.d1; face.position.set(-0.3, 1.8, 2.2); face.intensity = 1.2;
      const rise = ease.out(seg(s, 0, 0.6));
      stand(pal, -0.3, 0.08 * rise + Math.sin(t * 6) * 0.035, 0, 0.42); if (pal.contactShadow) pal.contactShadow.visible = false;
      vis(dragonSkin, true); dragonHead.visible = dragonBits.visible = true;
      wings.forEach((g, i) => { const q = i ? 1 : -1; g.rotation.y = q * (0.15 + Math.sin(t * 6) * 0.45); g.rotation.z = q * Math.sin(t * 6) * 0.15; });
      H.reach(pal, 'right', V(-0.82, 1.2, 0.3)); H.reach(pal, 'left', V(0.1, 0.72, 0.5));
      pal.joints.head.rotation.x = s < 0.9 ? -0.25 * E(s, 0.4, 0.8) : 0.08;
      const power = E(s, 0.95, 1.15);
      const mo = headW(pal, 0, -0.36, 0.75);
      breathe(V(mo.x + 0.08, mo.y - 0.02, mo.z + 0.04), power, t); glow.position.set(mo.x + 0.4, mo.y, mo.z + 0.3); glow.intensity = power * 1.6;
      mood(t, s < 0.9 ? 'smug' : 'angry');
      embers.list.forEach((b, i) => { b.visible = true; b.position.set(-1.8 + ((i * 0.618) % 1) * 3.6, ((i * 0.377 + t * 0.35) % 1) * 3, -1 - (i % 4) * 0.4); });
      post.flash = 0.4 * (1 - seg(s, 0, 0.18));
      cam(t, mix([0.1, 0.85, 5.1], [0.1, 1.05, 4.45], E(s, 0, 2.6)), [0.02, 1.38, 0], [[T.d1 + 0.95, 0.06, 0.8]]);
    } else if (t < T.h0) { // ---- real dragon: the fire is a party blower
      const s = t - T.d2; chest(false, false, true); crafting(t);
      stand(pal, FX - 0.1, 0, FZ, 0.3); hood.visible = blanket.visible = true;
      const u = s < 0.45 ? 0 : s < 0.75 ? ease.back(seg(s, 0.45, 0.75), 1.4) : s < 1.1 ? 1 : 1 - E(s, 1.1, 1.35);
      const mo = headW(pal, 0.05, -0.34, 0.74); blow(mo, u);
      pal.joints.head.rotation.x = s < 0.45 ? -0.14 * E(s, 0.05, 0.4) : 0.05;
      H.reach(pal, 'right', V(FX - 0.55, 1.2 - E(s, 1.3, 1.7) * 0.45, FZ + 0.4)); H.reach(pal, 'left', V(FX + 0.4, 1.2 - E(s, 1.3, 1.7) * 0.45, FZ + 0.4));
      mood(t, s < 0.45 ? 'angry' : s < 1.25 ? 'blank' : 'sad'); realCam(t, T.d2, 2);
    } else if (t < T.h1) { // ---- Hussly stands up in his costume
      const s = t - T.h0; chest(false, false, true);
      const inU = ease.out(seg(s, 0, 0.5));
      stand(hero, lerp(0.62, 0.17, inU), Math.abs(Math.sin(inU * PI * 2)) * 0.04, lerp(-0.6, 0.0, inU), -0.12); hero.applyIdleBreathing(t, 3);
      cHat.visible = cChest.visible = true;
      const h = H.reach(hero, 'left', V(hero.root.position.x + 0.37, 0.98, hero.root.position.z + 0.5)); at(cFork, V(h.x + 0.02, h.y + 0.1, h.z + 0.06), 0, 0, -0.08);
      hero.joints.head.rotation.z = 0.12 * E(s, 1.9, 2.2);
      stand(pal, -0.47, 0, 0.36, 0.55 - E(s, 1.3, 1.7) * 0.35); pal.hat.visible = false; pal.joints.head.rotation.y = -0.1 * E(s, 1.3, 1.7); pal.joints.head.rotation.z = 0.08;
      pal.root.position.y = Math.abs(Math.sin(PI * 2 * seg(s, 1.2, 1.9))) * 0.07;
      mood(t, s < 0.5 ? 'blank' : s < 1.2 ? 'shock' : 'happy');
      cam(t, mix([0, 1.48, 4.75], [-0.02, 1.45, 4.55], E(s, 0, 3)), [-0.03, 1.32, 0.1]);
    } else if (t < T.h2) { // ---- imagined: the greatest farmer in the world
      field.visible = true; const s = t - T.h1; face.position.set(0.3, 1.7, 2.3); face.intensity = 0.7;
      const rise = ease.out(seg(s, 0, 0.9));
      stand(pal, 0, lerp(-0.12, 0.02, rise), 0, 0.08); pal.joints.leftLeg.rotation.z = 0.12; pal.joints.rightLeg.rotation.z = -0.12;
      goldHat.visible = goldSuit.visible = cape.visible = true; flutter(capeGeo, capeBase, t, 1.1);
      const up = ease.back(seg(s, 0.5, 0.95), 1.6);
      const r = H.reach(pal, 'right', V(lerp(-0.5, -0.56, up), lerp(0.9, 1.55, up), 0.35)); H.reach(pal, 'left', V(0.4, 0.86, 0.3));
      at(gFork, V(r.x, r.y + 0.05, r.z + 0.04), 0, 0, lerp(0.02, 0.14, up));
      pal.joints.head.rotation.x = -0.06 * up;
      mood(t, s < 1.7 ? 'joy' : 'smug');
      rays.rotation.z = t * 0.25; rays.children[0].rotation.z = 0;
      hens.forEach((g, i) => { const j = Math.abs(Math.sin(t * 7 + i * 1.9)); g.position.set(g.userData.x, 0.0 + j * 0.14 - (Math.abs(g.userData.x) > 0.9 ? 0.35 : 0), g.userData.z); g.rotation.y = -g.userData.x * 0.5; g.wings.forEach((w, k) => { w.rotation.z = (k ? -1 : 1) * j * 1.2; }); });
      confetti.forEach((c, i) => { const u = ((i * 0.618 + s * 0.22) % 1); c.visible = s > 0.9; c.position.set(-1.4 + ((i * 0.377) % 1) * 2.8 + Math.sin(t * 3 + i) * 0.05, 2.8 - u * 2.9, -0.8 + ((i * 0.737) % 1) * 1.3); c.rotation.set(t * 5 + i, t * 3 + i * 2, i); });
      fieldStars.update(t, 0, 1.35, 0.5, 0.85, s > 0.6 ? 1 : 0);
      post.flash = 0.5 * (1 - seg(s, 0, 0.22));
      cam(t, mix([0, 0.7, 4.9], [-0.05, 1.0, 4.25], E(s, 0, 3.2)), [-0.05, 1.33, 0], [[T.h1 + 0.95, 0.04, 0.4]]);
    } else { // ---- back: he gives Hussly the real hat
      const s = t - T.h2;
      stand(hero, 0.2, 0, 0.0, -0.12 - 0.2 * E(s, 1.0, 1.4)); hero.applyIdleBreathing(t, 3); cChest.visible = true;
      const h = H.reach(hero, 'left', V(0.6, 0.98, 0.5)); at(cFork, V(h.x + 0.02, h.y + 0.1, h.z + 0.06), 0, 0, -0.08);
      stand(pal, -0.42, 0, 0.3, 0.5); pal.joints.head.rotation.z = -0.06;
      // the real hat: from his hands onto Hussly's head
      const lift = E(s, 0.75, 1.25), down = E(s, 1.25, 1.6);
      hero.root.updateMatrixWorld(true); const top = hero.joints.head.localToWorld(V(0, 1.6, 0.02));
      cHat.visible = s < 1.0;
      const a = V(-0.26, 0.9, 0.68), mid = V(top.x - 0.04, top.y + 0.2, top.z + 0.06), p = a.clone().lerp(mid, lift).lerp(top, down);
      at(realHat, p, lerp(0.35, -0.08, lift), 0.3, 0.04); realHat.scale.setScalar(lerp(0.33, 0.4, lift));
      const hug = E(s, 1.75, 2.15);
      if (hug <= 0) { H.reach(pal, 'left', V(p.x - 0.22, p.y - 0.06, p.z + 0.06)); }
      else { pal.root.position.x += 0.04 * hug; pal.root.rotation.z = -0.08 * hug; H.reach(pal, 'left', V(lerp(p.x - 0.22, 0.16, hug), lerp(p.y - 0.06, 1.08, hug), lerp(0.2, -0.05, hug))); hero.joints.head.rotation.z = 0.14 * hug; }
      mood(t, s < 1.7 ? 'teary' : 'love');
      cam(t, mix([0, 1.48, 4.35], [-0.02, 1.46, 4.05], E(s, 0, 3.6)), [-0.02, 1.33, 0.1]);
    }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.5, 0.92], exposure: 1.04 };
}
