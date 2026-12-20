// lx20261220 chapter 4 "The Big Fog": why they lied, the fog at 6 AM, the choice, Rolla gets her battery and becomes the village bus, Mia sleepwalks off with it.
// segs: 0 kid begs | 1 woman "Big Fog" | 2 window + van | 3 fog | 4 captain 200 + snail | 5 kid giant who thinks small | 6 ant | 7 grow back | 8 stay tiny
// 9 PAUSE | 10 look at faces | 11 dial into pocket | 12 "very large bus" | 13 roll battery | 14 click | 15 hug | 16 salute | 17 board | 18 lens | 19 "got the key?"
// 20 key + cheer | 21 midnight hallway | 22 giant shadow Mia | 23 scoop
import { createHusslyGLB } from '../../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush, noise1 } from '../../story/fx.js';
import { makeWorld, CAST, PALETTE } from './world.js';

const DBG = '';
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 700);
  const N = 24;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3.8, t1: i * 3.8 + 3.7 }));
  const S = (i) => SEG[i];
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speakingIn = (t, i) => { for (const [a, b] of WT) if (a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.04) return true; return false; };
  const mat = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const glow = (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });
  const box = (w, h, d, m, r = 0.04) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), m); o.castShadow = o.receiveShadow = true; return o; };
  const cyl = (rt, rb, h, m, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.castShadow = true; return o; };
  const sph = (r, m, s = 16) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.7)), m); o.castShadow = true; return o; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  // ---------------- world ----------------
  const world = makeWorld(THREE, RoundedBoxGeometry, { seed: 44 });
  scene.add(world.root);
  scene.background = new THREE.Color('#2a1b1d');
  // village extras (as chapter 2)
  const vx = new THREE.Group(); scene.add(vx);
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), mat('#8a7560', 1)); f.rotation.x = -Math.PI / 2; f.position.set(0, -0.02, 50); f.receiveShadow = true; vx.add(f);
    const skirt = box(76, 16, 2.4, mat(PALETTE.sofa, 0.95), 0.6); skirt.position.set(0, 19, 21); vx.add(skirt);
    for (const sx of [-1, 1]) { const w = box(1.2, 12, 40, mat('#4a2c35', 1), 0.2); w.position.set(sx * 36, 6, 0); vx.add(w); }
    const g = new THREE.PointLight('#fff2dc', 520, 120, 1.5); g.position.set(0, 26, 44); vx.add(g); }

  // living-room extras: real window opening in the right wall, night garden + van outside, charging pad, ramp
  const lx = new THREE.Group(); scene.add(lx);
  world.living.children.forEach((c) => { if (c.isMesh && Math.abs(c.position.x - 70) < 0.1 && c.geometry?.parameters?.height > 40) c.visible = false; });
  { const wm = mat('#cdb4f6', 0.9); const WZ0 = -13, WZ1 = 17, WY0 = 11, WY1 = 37;
    const wp = (y0, y1, z0, z1) => { const b = box(0.8, y1 - y0, z1 - z0, wm, 0.02); b.position.set(70, (y0 + y1) / 2, (z0 + z1) / 2); lx.add(b); };
    wp(0, WY0, -45, 45); wp(WY1, 44, -45, 45); wp(WY0, WY1, -45, WZ0); wp(WY0, WY1, WZ1, 45);
    const fm = mat('#fff', 0.5); const cz = (WZ0 + WZ1) / 2, cy = (WY0 + WY1) / 2;
    const m1 = box(1, WY1 - WY0, 1.2, fm, 0.1); m1.position.set(69.5, cy, cz); lx.add(m1); const m2 = box(1, 1.2, WZ1 - WZ0, fm, 0.1); m2.position.set(69.5, cy, cz); lx.add(m2);
    const sill = box(5, 1.4, WZ1 - WZ0 + 4, fm, 0.2); sill.position.set(68, WY0, cz); lx.add(sill);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), mat('#245a33', 1)); lawn.rotation.x = -Math.PI / 2; lawn.position.set(270, 0.5, 0); lawn.receiveShadow = true; lx.add(lawn);
    const hedge = box(14, 26, 260, mat('#1c4d2b', 1), 3); hedge.position.set(190, 13, 0); lx.add(hedge);
    const moon = sph(16, new THREE.MeshBasicMaterial({ color: '#fff7d6' }), 20); moon.position.set(300, 120, -50); lx.add(moon);
    // pest van, headlights toward the window
    const van = new THREE.Group(); van.position.set(104, 0.5, -3); van.rotation.y = Math.PI - 0.55; lx.add(van);
    const v = (w, h, d, c, x, y, z, r = 1) => { const b = box(w, h, d, mat(c, 0.5), r); b.position.set(x, y, z); van.add(b); return b; };
    v(46, 26, 22, '#f8fafc', 0, 15, 0, 1.2); v(14, 14, 21, '#e2e8f0', 28, 9, 0, 1); v(46.4, 5, 22.4, '#65a30d', 0, 11, 0, 0.5); v(4, 7, 20, '#1e3a5f', 31, 12, 0, 0.5);
    const tank = cyl(5, 5, 22, mat('#9ca3af', 0.4, { metalness: 0.6 }), 18); tank.rotation.x = Math.PI / 2; tank.position.set(-8, 30, 0); van.add(tank);
    for (const [x, z] of [[-14, 11.5], [14, 11.5], [-14, -11.5], [14, -11.5]]) { const wh = cyl(4.5, 4.5, 2.4, mat('#111', 0.8), 18); wh.rotation.x = Math.PI / 2; wh.position.set(x, 4.5, z); van.add(wh); }
    for (const z of [-7, 7]) { const hl = sph(1.0, glow('#fff6c2', 1.2), 10); hl.position.set(36.2, 8, z); van.add(hl); }
    const vl = new THREE.PointLight('#fff1b8', 120, 90, 1.6); vl.position.set(82, 12, -2); lx.add(vl); lx.userData.vanLight = vl;
    lx.userData.van = van;
    // charging pad (Rolla's spot)
    const pad = box(22, 0.5, 22, mat('#1e293b', 0.6), 1.5); pad.position.set(22, 0.25, 12); lx.add(pad); const led = box(2, 0.3, 1, glow('#22c55e', 2.2), 0.1); led.position.set(22, 0.6, 22.4); lx.add(led);
    // ramp from the floor onto Rolla (a cardboard flap)
    const ramp = box(6, 0.5, 9.4, mat('#c9a06a', 0.9), 0.15); ramp.position.set(22, 1.5, -1.5); ramp.rotation.x = -0.32; lx.add(ramp);
    // fog from the van tank
    const pm = new THREE.MeshBasicMaterial({ color: '#e8f0e6', transparent: true, opacity: 0.5, depthWrite: false });
    const puffs = []; for (let i = 0; i < 60; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(5, 10, 8), pm); p.userData = { ph: i * 1.7, k: (i % 20) / 20, z: -14 + (i * 37 % 28), y: 1 + (i * 13 % 8), s: 0.9 + (i % 5) * 0.35 }; lx.add(p); puffs.push(p); }
    lx.userData.puffs = puffs;
  }
  const lights = lx.userData;

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.updateMatrixWorld(true);
  const mk = (spec, name) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name }); scene.add(a.root); return a; };
  const captain = mk(CAST.captainCrumb, 'captain');
  const kid = mk(CAST.pocket, 'kid');
  const woman = mk({ ...CAST.grandmaThimble, hat: 'beanie', hatColor: '#cbd5e1', hair: 'bob' }, 'woman');
  const mia = mk({ ...CAST.mia, shirt: '#fbcfe8', hat: undefined }, 'mia'); mia.root.scale.setScalar(12);
  const folk = [[-9, 2.6], [-14.5, 5.5], [12.5, 4.2], [-17, -4.5], [15.5, -4.8], [-6, -7.5]].map(([x, z], i) => ({ a: mk(CAST.villagers[i % 5], 'v' + i), x, z }));
  // repair NaN shoe vertices (hero.js)
  for (const a of [hero, captain, kid, woman, mia, ...folk.map((f) => f.a)]) a.root.traverse((o) => { const pa = o.isMesh && o.geometry?.attributes?.position; if (!pa) return; let bad = false; for (let i = 0; i < pa.count; i++) { if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) { bad = true; pa.setXYZ(i, 0, 0, 0); } } const na = o.geometry.attributes.normal; if (na) for (let i = 0; i < na.count; i++) if (!isFinite(na.getX(i) + na.getY(i) + na.getZ(i))) { bad = true; break; } if (bad) { pa.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); console.error('FIXNAN', o.name); } });

  // labels
  const label = (txt, color = '#fde68a', w = 4.4) => {
    const tex = canvasTex(512, 128, (g, cw, ch) => { g.fillStyle = 'rgba(20,12,30,.8)'; g.beginPath(); g.roundRect ? g.roundRect(6, 14, cw - 12, ch - 28, 26) : g.rect(6, 14, cw - 12, ch - 28); g.fill(); g.fillStyle = color; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cw / 2, ch / 2 + 2); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.scale.set(w, w / 4, 1); s.renderOrder = 10; s.visible = false; scene.add(s); return s;
  };
  const pickleLabel = label('MRS. PICKLE\u2019S SNAIL', '#bbf7d0', 5.6), clockLabel = label('12:00 AM \u00b7 6 HOURS LEFT', '#fca5a5', 14);
  const glowSprite = (c) => { const tex = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, c); gr.addColorStop(0.35, c.replace('1)', '.35)')); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s); return s; };
  const lensGlow = glowSprite('rgba(255,244,200,1)');

  // ---------------- props ----------------
  // dial (hand-held), parented to the right arm
  const dial = new THREE.Group();
  { const d1 = cyl(0.36, 0.36, 0.12, mat('#d9a441', 0.3, { metalness: 0.8 }), 20); d1.rotation.x = Math.PI / 2; dial.add(d1); const d2 = cyl(0.24, 0.24, 0.14, glow('#38bdf8', 1.6), 16); d2.rotation.x = Math.PI / 2; dial.add(d2);
    const ptr = box(0.05, 0.3, 0.16, mat('#fff'), 0.01); ptr.position.y = 0.1; dial.add(ptr); const dl = new THREE.PointLight('#7dd3fc', 14, 9, 1.6); dl.position.z = 0.5; dial.add(dl); dial.userData.light = dl; }
  dial.position.set(0, -0.78, 0.18); hero.joints.rightArm.add(dial); dial.visible = false;
  const key = new THREE.Group();
  { const gm = mat('#fbbf24', 0.25, { metalness: 0.9, emissive: '#b45309', emissiveIntensity: 0.5 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 18), gm); key.add(ring); const sh = box(0.1, 0.7, 0.1, gm, 0.02); sh.position.y = -0.5; key.add(sh); const t1 = box(0.22, 0.09, 0.09, gm, 0.02); t1.position.set(0.1, -0.7, 0); key.add(t1); const t2 = box(0.16, 0.09, 0.09, gm, 0.02); t2.position.set(0.08, -0.55, 0); key.add(t2);
    const kl = new THREE.PointLight('#ffd966', 30, 12, 1.6); key.add(kl); key.userData.light = kl; }
  key.position.set(0, -0.85, 0.1); hero.joints.rightArm.add(key); key.visible = false;
  const lens = new THREE.Group();
  { const lm = mat('#d9a441', 0.3, { metalness: 0.8 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.36, 10, 28), lm); lens.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(2.0, 28), new THREE.MeshStandardMaterial({ color: '#fff8d6', emissive: '#fff1b0', emissiveIntensity: 0.25, transparent: true, opacity: 0.35, roughness: 0.05 })); gl.position.z = 0.05; lens.add(gl); lens.userData.glass = gl;
    const hl = new THREE.PointLight('#fff1c4', 0, 60, 1.6); hl.position.z = 6; lens.add(hl); lens.userData.light = hl; }
  scene.add(lens); lens.visible = false;
  // snail
  const snail = new THREE.Group(); snail.position.set(-12, 0, 9); snail.rotation.y = 0.4; scene.add(snail);
  { const sh = sph(1.0, mat('#f59e0b', 0.5), 16); sh.position.set(-0.2, 1.4, 0); sh.scale.set(1, 1, 0.8); snail.add(sh);
    for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.9 - i * 0.28, 0.07, 6, 20), mat('#92400e', 0.6)); r.position.set(-0.2, 1.4, 0.82 - i * 0.05); snail.add(r); }
    const b = box(2.6, 0.55, 0.8, mat('#d6c7a1', 0.8), 0.25); b.position.set(0.3, 0.3, 0); snail.add(b); const hd = sph(0.42, mat('#d6c7a1', 0.8), 10); hd.position.set(1.6, 0.6, 0); snail.add(hd);
    for (const z of [-0.2, 0.2]) { const st = cyl(0.04, 0.04, 0.7, mat('#d6c7a1'), 6); st.position.set(1.7, 1.0, z); snail.add(st); const e = sph(0.1, mat('#111', 0.3), 8); e.position.set(1.7, 1.38, z); snail.add(e); } }
  // ant (macro shot)
  const ant = new THREE.Group(); ant.position.set(0.55, 0.12, 12.7); scene.add(ant);
  { const am = mat('#2a1a14', 0.5); const a1 = sph(0.1, am, 10); a1.position.set(-0.18, 0.14, 0); a1.scale.set(1.5, 1, 1); ant.add(a1); const a2 = sph(0.07, am, 10); a2.position.set(0.02, 0.14, 0); ant.add(a2); const a3 = sph(0.09, am, 10); a3.position.set(0.17, 0.15, 0); ant.add(a3);
    for (let i = 0; i < 6; i++) { const l = cyl(0.012, 0.012, 0.2, am, 4); l.position.set(0.02 + (i % 3 - 1) * 0.06, 0.06, (i < 3 ? -1 : 1) * 0.07); l.rotation.x = (i < 3 ? 1 : -1) * 0.5; ant.add(l); }
    const wl = cyl(0.012, 0.012, 0.18, am, 4); wl.position.set(0.2, 0.28, 0.06); wl.rotation.x = 0.4; ant.add(wl); ant.userData.wave = wl; }
  // ghost giant (the "grow back and walk away" you), made of primitives
  const ghost = new THREE.Group(); scene.add(ghost);
  { const gm = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.0, depthWrite: false }); ghost.userData.m = gm;
    const tors = box(2.2, 3.2, 1.2, gm, 0.5); tors.position.y = 4.8; ghost.add(tors); const hd = sph(0.9, gm, 12); hd.position.y = 7.1; ghost.add(hd);
    ghost.userData.legs = [-1, 1].map((s) => { const l = box(0.9, 3.4, 0.9, gm, 0.3); l.geometry.translate(0, -1.7, 0); l.position.set(s * 0.6, 3.3, 0); ghost.add(l); return l; });
    ghost.traverse((o) => { o.castShadow = false; }); ghost.scale.setScalar(1.9); }
  ghost.visible = false;

  // Rolla
  const rolla = world.makeRolla(); scene.add(rolla); rolla.visible = false;
  const rU = rolla.userData;
  { // reshape: no top plate, eye + port on the front rim, headlight bracket
    rolla.children[2].visible = false;
    rU.eye.position.set(-1.8, 1.0, 8.6); rU.eye.scale.setScalar(0.8);
    const port = box(2.4, 1.3, 0.5, mat('#0b0f1a', 0.4), 0.15); port.position.set(2.6, 0.2, 8.85); rolla.add(port);
    const br = box(0.5, 2, 0.5, mat('#334155', 0.5), 0.1); br.position.set(0, 2.5, 8.1); rolla.add(br);
    rolla.traverse((o) => { if (o.isMesh && o.material && o.material.roughness !== undefined && o !== rU.eye) { o.material = o.material.clone(); o.material.roughness = Math.max(o.material.roughness, 0.8); o.material.metalness = 0; if (o.material.color.getHex() === 0xe5e7eb) o.material.color.set('#aab4c6'); } });
    rU.deckY = 1.55; }
  const RX = 22, RZ = 12; const ROLLA_P = V3(RX, 1.5, RZ);
  const rollaSetYaw = (th) => { rolla.rotation.set(0, th, 0); };
  const rLocal = (x, y, z, out = V3()) => { rolla.updateMatrixWorld(true); return rolla.localToWorld(out.set(x, y, z)); };

  // battery
  const bat = new THREE.Group(); scene.add(bat); bat.visible = false;
  { const inner = new THREE.Group(); inner.rotation.x = Math.PI / 2; bat.add(inner); const b1 = cyl(0.9, 0.9, 4.2, mat('#d97706', 0.35, { metalness: 0.4 }), 18); inner.add(b1); const b2 = cyl(0.55, 0.55, 0.7, mat('#e5e7eb', 0.25, { metalness: 0.8 }), 12); b2.position.y = 2.4; inner.add(b2);
    const bl = new THREE.PointLight('#ff6b6b', 0, 10, 1.6); bat.add(bl); bat.userData.light = bl; }
  // fishbowl
  const bowl = new THREE.Group(); scene.add(bowl); bowl.visible = false;
  { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.85, 18, 14), new THREE.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.35, roughness: 0.05 })); bowl.add(gl); const fish = sph(0.22, mat('#fb923c', 0.4), 10); fish.scale.set(1.6, 1, 0.6); bowl.add(fish); bowl.userData.fish = fish; }
  // hearts
  const heartTex = canvasTex(64, 64, (g) => { g.fillStyle = '#fb7185'; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(2, 30, 10, 6, 32, 20); g.bezierCurveTo(54, 6, 62, 30, 32, 54); g.fill(); });
  const hearts = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthTest: false })); s.visible = false; s.renderOrder = 9; scene.add(s); return s; });
  // confetti
  const NC = 70; const conf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.04, 0.18), mat('#fff', 0.7), NC); scene.add(conf);
  { const cc = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#fb7185']; for (let i = 0; i < NC; i++) conf.setColorAt(i, new THREE.Color(cc[i % 6])); conf.instanceColor.needsUpdate = true; }
  // Mia's shadow (silhouette on the floor)
  const shadowTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.78)'; g.beginPath(); g.arc(128, 60, 34, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(176, 50, 18, 46, 0.7, 0, 6.3); g.fill();
    g.fillRect(96, 90, 64, 150); g.save(); g.lineWidth = 22; g.strokeStyle = 'rgba(0,0,0,.78)'; g.beginPath(); g.moveTo(100, 110); g.lineTo(30, 250); g.moveTo(156, 110); g.lineTo(226, 250); g.stroke(); g.restore(); g.fillRect(100, 230, 22, 270); g.fillRect(134, 230, 22, 270); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(26, 52), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9 })); shadow.rotation.x = -Math.PI / 2; shadow.rotation.z = Math.PI; shadow.visible = false; scene.add(shadow);
  // bunny slippers feel: pyjama bunny ears on Mia
  { const em = mat('#fbcfe8', 0.9); for (const s of [-1, 1]) { const e = box(0.16, 0.7, 0.1, em, 0.05); e.position.set(s * 0.14, 0.52, 0); mia.joints.head.add(e); e.rotation.z = -s * 0.15; } }

  // peg crowd (instanced: body, head, hats, pots)
  const NP = 110;
  const pegBody = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.46, 1.1, 8), mat('#fff', 0.8), NP);
  const pegHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.38, 10, 8), mat('#f3c9a0', 0.8), NP);
  const pegHat = new THREE.InstancedMesh(new THREE.ConeGeometry(0.4, 0.55, 8), mat('#dc2626', 0.7), NP);
  const pegPot = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.26, 0.38, 10), mat('#c7ccd4', 0.3, { metalness: 0.8 }), NP);
  for (const o of [pegBody, pegHead, pegHat, pegPot]) { o.castShadow = true; scene.add(o); o.frustumCulled = false; }
  const pegCols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6', '#ec4899', '#eab308'];
  const pegs = []; { let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < NP; i++) { const ring = i % 3; let x = (r() - 0.5) * 62, z = ring === 0 ? -8.5 + r() * 2.5 : ring === 1 ? 9 + r() * 12 : 2.5 + r() * 3.5; if (ring === 1) x = (x < 0 ? -1 : 1) * (22 + Math.abs(x) * 0.3);
      if (ring === 2 && Math.abs(x) < 4.5) x += x < 0 ? -5 : 5; if (ring === 1 && z > 12 && Math.abs(x) < 10) x += x < 0 ? -9 : 9;
      pegs.push({ hx: Math.max(-31, Math.min(31, x)), hz: z, ph: r() * 6.3, s: 0.75 + r() * 0.5, wx: 2 + (i % 22) * 1.15 + (r() - 0.5) * 0.4, wz: -12.4 + Math.floor(i / 22) * 0.55 + r() * 0.3, hat: i % 4 === 0, pot: i % 9 === 3, ord: r() });
      pegBody.setColorAt(i, new THREE.Color(pegCols[i % 8])); }
    pegBody.instanceColor.needsUpdate = true;
    // slots on Rolla's deck (local), avoid avatar spots and the lens strip
    const av = [[2.2, 5.6], [-3.4, 5.4], [-1, -2.2], [3.6, -2.6], [0, 7.6]];
    pegs.forEach((p, i) => { let ok = false, x = 0, z = 0, k = 0; while (!ok && k++ < 30) { const a = r() * 6.283, rr = 1 + Math.sqrt(r()) * 7.2; x = Math.cos(a) * rr; z = Math.sin(a) * rr; ok = Math.hypot(x, z) < 7.7 && av.every(([ax, az]) => Math.hypot(x - ax, z - az) > 1.5) && z < 7.2; } p.lx = x; p.lz = z; }); }
  const dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), dp = new THREE.Vector3(), ds = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 6, aperture: 0.0025 };

  // ---------------- timing ----------------
  const tSnail = wordT(/snail/i, 4, S(4).t0 + 3.4);
  const tClick = wordT(/click/i, 14, S(14).t0 + 1.4);
  const tHug = wordT(/hug/i, 15, S(15).t0 + 2.4);
  const tHides = wordT(/hides/i, 16, S(16).t0 + 2.0);
  const tCheer = wordT(/cheers/i, 20, S(20).t0 + 2.2);
  const tPocket = wordT(/pocket/i, 11, S(11).t0 + 1.4);
  const tFog = wordT(/fog/i, 3, S(3).t0 + 1.4);
  const tScoop = S(23).t0 + 0.4;
  const tLens = wordT(/lens/i, 18, S(18).t0 + 0.6);
  const tBoardEnd = S(18).t0 + 0.2;
  const shakes = [[S(2).t0 + 1.4, 0.05, 0.4], [tFog, 0.07, 0.5], [tSnail, 0.05, 0.3], [tClick, 0.09, 0.35], [tHug, 0.05, 0.3], [S(18).t0 + 1.9, 0.07, 0.4], [tCheer, 0.1, 0.5], [S(21).t0, 0.12, 1.4], [S(22).t0 + 1.0, 0.1, 0.8], [S(22).t0 + 2.4, 0.18, 1.2], [tScoop, 0.7, 1.6]];
  const faceYaw = (a, x, z) => Math.atan2(x - a.root.position.x, z - a.root.position.z);
  const look = (a, x, z) => { a.root.rotation.y = faceYaw(a, x, z); };
  const talk = (a, t, i, k = 1) => { if (speakingIn(t, i)) { a.joints.rightArm.rotation.x += -0.8 * k * (0.5 + 0.5 * Math.sin(t * 9)); a.joints.leftArm.rotation.z += 0.15 * k * Math.sin(t * 7); a.joints.head.rotation.x += 0.05 * Math.sin(t * 11); } };
  const U = (i, t) => seg(t, S(i).t0, S(i).t1);
  const hp = hero.root.position;
  const heroStand = (t, i = 1) => { hero.resetPose(); hero.applyIdleBreathing(t, i); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; };
  const inK = ease.inOut;

  // Rolla state
  let rollaOn = false;
  function poseRolla(t) {
    rolla.visible = rollaOn = t >= S(13).t0;
    if (!rollaOn) return;
    let th = -Math.PI / 2, pos = ROLLA_P.clone(), wob = 0;
    if (t >= S(15).t0 && t < S(17).t0) wob = Math.max(0, seg(t, S(15).t0 + 0.2, S(15).t0 + 0.5)) * (1 - seg(t, S(15).t1 - 0.5, S(15).t1)) * 0.16 * Math.sin((t - S(15).t0) * 11);
    if (t >= S(20).t0 + 2.2 && t < S(21).t0) th = lerp(-Math.PI / 2, -Math.PI, ease.out(seg(t, S(20).t0 + 2.2, S(21).t0 - 0.1)));
    if (t >= S(21).t0 - 0.1) th = -Math.PI;
    if (t >= S(21).t0) {
      const u = seg(t, S(21).t0 + 0.2, S(21).t1 - 0.3); pos.set(0, 1.5, lerp(14, -8, ease.out(u)));
      if (t >= S(22).t0) pos.set(0, 1.5, -8);
    }
    const bounce = (t >= S(15).t0 && t < S(16).t0 ? 0.35 * Math.abs(Math.sin((t - S(15).t0) * 7)) * (t > S(15).t0 + 0.2 ? 1 : 0) : 0) + (t >= tCheer ? 0.1 * Math.abs(Math.sin((t - tCheer) * 9)) * (1 - seg(t, tCheer + 1.5, tCheer + 2.0)) : 0);
    rolla.position.set(pos.x, pos.y + bounce, pos.z); rolla.rotation.set(0, th + wob, 0);
    const driving = t >= S(21).t0 + 0.2 && t < S(22).t0;
    rU.spin(t * (driving ? 1.6 : 0.5));
    // eye
    const blue = t >= tClick;
    if (!blue) { const blink = Math.sin(t * 9) > 0 ? 3.0 : 0.25; rU.eyeMat.color.set('#ef4444'); rU.eyeMat.emissive.set('#ef4444'); rU.eyeMat.emissiveIntensity = t >= S(13).t0 ? blink : 1; }
    else { rU.setMood('friendly'); rU.eyeMat.emissiveIntensity = 2.6 + 0.6 * Math.sin(t * 6); }
    // MIA scoop
    if (t >= tScoop) { const hp2 = V3(0, 10.0 + 0.3 * Math.sin((t - tScoop) * 3), -11.5); const k = ease.out(seg(t, tScoop, tScoop + 0.7)); rolla.position.lerp(hp2, k); rolla.rotation.x = 0.3 * k * Math.sin((t - tScoop) * 5); rolla.rotation.z = 0.25 * k * Math.sin((t - tScoop) * 4 + 1); }
    // lens + headlight
    const lensOn = t >= tLens;
    lens.visible = t >= S(18).t0 - 0.2;
    if (lens.visible) {
      const target = rLocal(0, 3.6, 9.0, V3()); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, th + wob, 0));
      if (t < tLens + 0.3) { const u = ease.out(seg(t, S(18).t0 + 0.3, tLens + 0.3)); const from = V3(hp.x, hp.y + 1.8, hp.z); lens.position.copy(from.lerp(target, u)); lens.position.y += Math.sin(u * Math.PI) * 1.4; lens.quaternion.setFromEuler(new THREE.Euler(0, th + wob, 0)); lens.scale.setScalar(lerp(0.3, 0.75, u)); }
      else { lens.position.copy(target); lens.quaternion.copy(rolla.quaternion); lens.scale.setScalar(0.75); }
      const gl = lensOn ? ease.out(seg(t, tLens + 0.3, tLens + 1.4)) : 0; lens.userData.light.intensity = 14 * gl; lens.userData.glass.material.emissiveIntensity = 0.25 + 0.9 * gl;
      lensGlow.visible = gl > 0.01; lensGlow.position.copy(target).add(V3(Math.sin(th) * 0.8, 0.2, Math.cos(th) * 0.8)); lensGlow.scale.setScalar(3 + 4 * gl);
      lensGlow.material.opacity = 0.55 * gl;
    } else lensGlow.visible = false;
  }
  function miaHand() { mia.root.updateMatrixWorld(true); const a = V3(), b = V3(); mia.joints.leftArm.localToWorld(a.set(0.05, -0.75, 0.15)); mia.joints.rightArm.localToWorld(b.set(-0.05, -0.75, 0.15)); return a.add(b).multiplyScalar(0.5).add(V3(0, 0.6, 0)); }

  // riders boarding Rolla
  const slotW = (lx_, lz_, out) => rLocal(lx_, rU.deckY + 0.02, lz_, out);
  function boardPose(a, t, t0, dur, fromW, slot) { // walk to the ramp foot, up the ramp, onto Rolla slot
    const u = seg(t, t0, t0 + dur); const to = slotW(slot[0], slot[1], V3());
    const F = V3(RX + (slot[0] > 0 ? 0.8 : -0.8), 0, -6.3), C = V3(RX + (slot[0] > 0 ? 0.8 : -0.8), 3.1, 2.4);
    let p; if (u < 0.4) p = fromW.clone().lerp(F, u / 0.4); else if (u < 0.7) p = F.clone().lerp(C, (u - 0.4) / 0.3); else p = C.clone().lerp(to, (u - 0.7) / 0.3);
    p.y += Math.abs(Math.sin(u * 14)) * 0.12 * (u < 1 ? 1 : 0);
    a.root.position.copy(p); a.root.rotation.y = Math.atan2((u < 0.4 ? F : u < 0.7 ? C : to).x - p.x, (u < 0.4 ? F : u < 0.7 ? C : to).z - p.z); return u;
  }
  const ridePose = (a, slot, yawOff = 0) => { const p = slotW(slot[0], slot[1], V3()); a.root.position.copy(p); a.root.quaternion.setFromEuler(new THREE.Euler(0, rolla.rotation.y + yawOff, 0)).premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rolla.rotation.x, 0, rolla.rotation.z))); };
  const SLOT = { hero: [2.2, 5.6], kid: [-3.4, 5.4], captain: [-1, -2.2], woman: [3.6, -2.6] };
  const handWorld = (a, side, off, out) => { a.root.updateMatrixWorld(true); return a.joints[side + 'Arm'].localToWorld(out.set(off[0], off[1], off[2])); };

  // ---------------- poses by phase ----------------
  function posePeople(t) {
    const inVillage = t < S(2).t0 || (t >= S(4).t0 && t < S(13).t0);
    const atWindow = t >= S(2).t0 && t < S(4).t0;
    const living = t >= S(13).t0 && t < S(21).t0;
    const hall = t >= S(21).t0;
    const sofaMouthPos = { w: V3(52, 0, -2.6), h: V3(52.4, 0, 0.2) };
    for (const a of [hero, kid, woman, captain, ...folk.map((f) => f.a)]) a.root.visible = false;
    // ---- hero ----
    hero.root.visible = true; hero.root.scale.setScalar(1); hero.root.quaternion.identity();
    dial.visible = false; key.visible = false;
    if (inVillage || atWindow) {
      if (atWindow) { heroStand(t, 2); hp.copy(sofaMouthPos.h); hero.root.rotation.y = Math.PI / 2 - 0.2; hero.setFace('worried'); }
      else {
        heroStand(t, 1); hp.set(1, 0, 11); hero.root.rotation.y = Math.PI; hero.setFace(t < S(1).t0 ? 'sus' : 'deadpan');
        if (t >= S(5).t0 && t < S(7).t0) { look(hero, -3.2, 7.2); hero.setFace('worried'); }
        if (t >= S(6).t0 && t < S(7).t0) { hero.setFace('smug'); }
        if (t >= S(7).t0 && t < S(9).t0) { // turns to the camera (side of the crowd), holds the dial
          hero.root.rotation.y = lerp(Math.PI - 2 * Math.PI, -0.6, ease.out(seg(t, S(7).t0, S(7).t0 + 0.7))); dial.visible = true; const up = ease.back(seg(t, S(7).t0 + 0.2, S(7).t0 + 0.8)); hero.joints.rightArm.rotation.x = -1.3 * up; hero.joints.rightArm.rotation.z = -0.15; hero.setFace(t < S(8).t0 ? 'worried' : 'deadpan');
          dial.userData.light.intensity = 14 + 8 * Math.sin(t * 4); dial.rotation.z = t * 1.5; }
        if (t >= S(9).t0 && t < S(11).t0 + (tPocket - S(11).t0)) {
          hero.root.rotation.y = -0.6; dial.visible = true; hero.joints.rightArm.rotation.x = -1.3; hero.joints.rightArm.rotation.z = -0.15; dial.rotation.z = t * 1.5;
          hero.setFace(t < S(10).t0 ? 'deadpan' : 'worried'); if (t >= S(10).t0) { const lk = [[-3.2, 7.2], [9.4, 3.6], [0, 2]]; const k = Math.min(2, Math.floor(U(10, t) * 3)); hero.root.rotation.y = faceYaw(hero, lk[k][0], lk[k][1]); }
          if (t >= S(11).t0) { const d = seg(t, tPocket - 0.3, tPocket + 0.2); hero.joints.rightArm.rotation.x = lerp(-1.3, 0.12, ease.out(d)); hero.joints.rightArm.rotation.z = lerp(-0.15, -0.4, d); dial.visible = d < 0.8; hero.root.rotation.y = 2.9; } }
        if (t >= S(11).t0 && t >= tPocket + 0.2) { hero.setFace('smug'); hero.root.rotation.y = 2.9; }
        if (t >= S(12).t0) { hero.root.rotation.y = faceYaw(hero, 3.4, 7.2); hero.setFace('smug'); }
        if (t >= S(11).t0 && t < tPocket - 0.3) { hero.setFace('deadpan'); }
      }
    } else if (living || hall) {
      // 13 push battery; 14 slide in; 15 hug; 16-17 bystander; 18+ aboard
      if (t < S(14).t0) { const bxp = batPos(t).x; hero.resetPose(); hp.set(bxp - 2.4, 0, batZ); hero.root.rotation.y = Math.PI / 2; hero.applyWalkCycle(0, { distanceMeters: bxp * 0.6, amplitude: 0.35, lean: 0.1 });
        hero.joints.leftArm.rotation.x = -1.3; hero.joints.rightArm.rotation.x = -1.3; hero.joints.torso.rotation.x = 0.35; hero.setFace('deadpan'); }
      else if (t < S(15).t0) { heroStand(t, 3); hp.set(batEnd.x - 2.4, 0, batZ); hero.root.rotation.y = Math.PI / 2; const f = seg(t, S(14).t0, tClick); hero.joints.leftArm.rotation.x = -1.2; hero.joints.rightArm.rotation.x = -1.2; hero.joints.torso.rotation.x = 0.25 * (1 - seg(t, tClick, tClick + 0.3)); hero.setFace(t >= tClick ? 'happy' : 'sus'); }
      else if (t < S(16).t0) { heroStand(t, 4); const u = seg(t, S(15).t0 + 0.4, tHug); hp.set(lerp(batEnd.x - 2.4, ROLLA_P.x - 10.2, ease.out(u)), 0, batZ - 0.3 * u); hero.root.rotation.y = Math.PI / 2; const h = ease.back(seg(t, tHug - 0.2, tHug + 0.3));
        hero.joints.leftArm.rotation.x = -1.5 * h - 0.2; hero.joints.rightArm.rotation.x = -1.5 * h - 0.2; hero.joints.leftArm.rotation.z = 0.5 * h; hero.joints.rightArm.rotation.z = -0.5 * h; hero.joints.torso.rotation.x = 0.2 * h; hero.setFace('joy'); }
      else if (t < S(18).t0) { heroStand(t, 5); hp.set(RX - 5.6, 0, -5.6); hero.root.rotation.y = Math.PI / 2 - 0.5; hero.setFace(t < S(17).t0 ? 'smug' : 'deadpan');
        if (t >= S(17).t0 + 0.4) { hero.root.rotation.y = faceYaw(hero, RX, -4); hero.joints.rightArm.rotation.x = -1.4 * ease.back(seg(t, S(17).t0 + 0.4, S(17).t0 + 0.8)); } }
      else if (t < S(19).t0) { const u = boardPose(hero, t, S(18).t0 - 0.1, 0.9, V3(RX - 5.6, 0, -5.6), SLOT.hero); if (u < 1) { hero.resetPose(); hero.applyWalkCycle(0, { distanceMeters: u * 5, amplitude: 0.4, lean: 0.05 }); } else { ridePose(hero, SLOT.hero); heroStand(t, 6); hero.joints.rightArm.rotation.x = -1.5 * ease.back(seg(t, tLens - 0.3, tLens + 0.1)) * (1 - seg(t, tLens + 0.3, tLens + 0.8)); }
        hero.setFace('smug'); if (u < 1) hero.root.position.y += 0; }
      else { ridePose(hero, SLOT.hero); heroStand(t, 7); hero.setFace(t >= S(20).t0 ? 'joy' : 'smug');
        if (t >= S(20).t0 - 0.0 && t < S(21).t0) { key.visible = true; const up = ease.back(seg(t, S(20).t0 + 0.7, S(20).t0 + 1.3)); hero.joints.rightArm.rotation.x = -2.8 * up; hero.joints.rightArm.rotation.z = -0.15; key.userData.light.intensity = 30 + 12 * Math.sin(t * 6); key.rotation.z = 0.3 * Math.sin(t * 5); }
        if (t >= S(21).t0) { hero.setFace('smug'); hero.joints.torso.rotation.x = 0.05 * Math.sin(t * 8); }
        if (t >= S(22).t0) { hero.setFace('terror'); hero.joints.leftArm.rotation.x = -0.4; hero.joints.rightArm.rotation.x = -0.4; }
        if (t >= tScoop) { hero.setFace('shock'); } }
    }
    // ---- kid ----
    if (inVillage) { const k = kid; k.root.visible = true; k.resetPose(); k.root.position.set(-3.2, 0, 7.2); look(k, 1, 11); k.applyIdleBreathing(t, 7);
      k.setFace(t < S(1).t0 ? 'worried' : speakingIn(t, 5) || speakingIn(t, 6) ? 'grin' : t >= S(12).t0 ? 'joy' : 'worried');
      if (t < S(1).t0) { k.joints.leftArm.rotation.x = -1.2; k.joints.rightArm.rotation.x = -1.2; k.joints.leftArm.rotation.z = -0.3; k.joints.rightArm.rotation.z = 0.3; }
      talk(k, t, 0, 1.2); talk(k, t, 5, 1); talk(k, t, 6, 1); if (t >= S(12).t0) { k.joints.leftArm.rotation.x = -2.6 * (0.5 + 0.5 * Math.sin(t * 8)); k.joints.rightArm.rotation.x = -2.6 * (0.5 + 0.5 * Math.cos(t * 8)); } }
    else if (atWindow) { /* off */ }
    else if (t >= S(15).t0 + 1.5 && t < S(16).t0 + 2.0) { const k = kid; k.root.visible = true; k.resetPose(); k.applyIdleBreathing(t, 7); k.root.position.set(RX - 10.2, 0, -2.8); look(k, RX - 6, RZ); k.setFace('joy'); if (t >= S(16).t0) k.setFace('worried'); }
    else if (t >= S(16).t0 + 2.0 && t < S(17).t0 + 0.4) { const k = kid; k.root.visible = true; k.resetPose(); k.applyIdleBreathing(t, 7); k.root.position.set(RX - 10.2, 0, -2.8); look(k, RX - 6, RZ); k.setFace('joy'); }
    if (t >= S(17).t0 + 0.4 && living) { const k = kid; k.root.visible = true; const u = boardPose(k, t, S(17).t0 + 0.4, 1.8, V3(RX - 10.2, 0, -2.8), SLOT.kid); if (u < 1) { k.resetPose(); k.applyWalkCycle(0, { distanceMeters: u * 8, amplitude: 0.4, lean: 0.05 }); } else { ridePose(k, SLOT.kid); k.resetPose(); k.applyIdleBreathing(t, 8); k.setFace(speakingIn(t, 19) ? 'grin' : 'joy'); talk(k, t, 19, 1.2); if (t >= S(19).t0 && t < S(20).t0) { k.joints.leftArm.rotation.x = -2.4; } if (t >= S(20).t0) { k.joints.leftArm.rotation.x = -2.8 * (0.5 + 0.5 * Math.sin(t * 9)); k.joints.rightArm.rotation.x = -2.8 * (0.5 + 0.5 * Math.cos(t * 9)); } } }
    if (hall) { const k = kid; k.root.visible = true; ridePose(k, SLOT.kid); k.resetPose(); k.applyIdleBreathing(t, 8); k.setFace(t >= S(22).t0 ? 'terror' : 'joy'); if (t >= S(21).t0 && t < S(22).t0) { k.joints.leftArm.rotation.x = -2.6; } }
    // ---- woman ----
    if (inVillage) { const wm = woman; wm.root.visible = true; wm.resetPose(); wm.root.position.set(3.4, 0, 7.2); look(wm, 1, 11); wm.applyIdleBreathing(t, 9); wm.setFace(t < S(1).t0 ? 'worried' : speakingIn(t, 1) || speakingIn(t, 12) ? 'happy' : 'neutral'); talk(wm, t, 1, 0.9); talk(wm, t, 12, 0.9);
      if (t >= S(12).t0 + 1.4) wm.joints.rightArm.rotation.x = -1.3; }
    else if (atWindow) { const wm = woman; wm.root.visible = true; wm.resetPose(); wm.root.position.copy(sofaMouthPos.w); wm.root.rotation.y = Math.PI / 2 - 0.1; wm.applyIdleBreathing(t, 9); wm.setFace('worried'); wm.joints.rightArm.rotation.x = -1.55 * ease.back(seg(t, S(2).t0 + 0.2, S(2).t0 + 0.6)); }
    else if (t >= S(17).t0 + 1.0 || hall) { const wm = woman; wm.root.visible = true; const u = t < S(17).t0 + 1.0 ? 0 : boardPose(wm, t, S(17).t0 + 1.0, 2.0, V3(RX - 13, 0, -8.2), SLOT.woman);
      if (u < 1 && !hall) { wm.resetPose(); wm.applyWalkCycle(0, { distanceMeters: u * 8, amplitude: 0.35, lean: 0.05 }); } else { ridePose(wm, SLOT.woman); wm.resetPose(); wm.applyIdleBreathing(t, 9); wm.setFace(t >= S(22).t0 ? 'terror' : 'happy'); } }
    // ---- captain ----
    if (inVillage) { const c = captain; c.root.visible = true; c.resetPose(); c.root.position.set(9.4, 0, 3.6); look(c, 1, 11); c.applyIdleBreathing(t, 3); c.setFace(speakingIn(t, 4) ? 'furious' : t >= S(10).t0 ? 'worried' : 'sus'); talk(c, t, 4, 1.2); if (t >= S(4).t0 && t < S(5).t0) c.joints.leftArm.rotation.x = -1.2; }
    else if (t >= S(16).t0 - 1.0 && living) { const c = captain; c.root.visible = true; c.resetPose();
      if (t < S(16).t0 + 0.5) { const u = seg(t, S(16).t0 - 1.0, S(16).t0 + 0.5); c.root.position.set(lerp(RX - 19, RX - 12.6, ease.out(u)), 0, lerp(-5.5, -0.8, ease.out(u))); look(c, RX - 6, RZ); c.applyWalkCycle(0, { distanceMeters: u * 6, amplitude: 0.4, lean: 0.05 }); c.setFace('furious'); }
      else if (t < tHides - 0.1) { c.root.position.set(RX - 12.6, 0, -0.8); look(c, RX - 6, RZ); c.applyIdleBreathing(t, 3); c.joints.rightArm.rotation.x = -2.5 * ease.back(seg(t, S(16).t0 + 0.5, S(16).t0 + 0.9)); c.joints.rightArm.rotation.z = -0.3; c.setFace('furious'); }
      else if (t < S(17).t0 + 1.0) { const u = seg(t, tHides - 0.1, tHides + 0.5); c.root.position.set(lerp(RX - 12.6, RX - 12.0, ease.out(u)), 0, lerp(-0.8, -5.3, ease.out(u))); look(c, RX - 6, RZ); c.applyIdleBreathing(t, 3); c.setFace('worried'); c.joints.leftArm.rotation.x = -0.4; }
      else { const u = boardPose(c, t, S(17).t0 + 1.0, 2.0, V3(RX - 12.0, 0, -5.3), SLOT.captain); if (u < 1) { c.resetPose(); c.applyWalkCycle(0, { distanceMeters: u * 8, amplitude: 0.4, lean: 0.05 }); c.setFace('worried'); } else { ridePose(c, SLOT.captain); c.resetPose(); c.applyIdleBreathing(t, 3); c.setFace(t >= tCheer ? 'joy' : 'worried'); if (t >= tCheer) c.joints.rightArm.rotation.x = -2.8 * (0.5 + 0.5 * Math.sin(t * 9)); } } }
    else if (hall) { const c = captain; c.root.visible = true; ridePose(c, SLOT.captain); c.resetPose(); c.applyIdleBreathing(t, 3); c.setFace(t >= S(22).t0 ? 'terror' : 'joy'); }
    if (hall && !(t >= S(21).t0)) { /* n/a */ }
    // ---- folk (village only) ----
    folk.forEach((f, i) => { const a = f.a; if (!inVillage) return; a.root.visible = true; a.resetPose(); a.root.position.set(f.x, 0, f.z); a.applyIdleBreathing(t, i + 2); look(a, 1, 10); a.setFace(t >= S(7).t0 && t < S(12).t0 ? 'worried' : 'sus'); if (t >= S(12).t0) { a.setFace('joy'); if (i % 2 === 0) a.joints.rightArm.rotation.x = -2.7 * (0.5 + 0.5 * Math.sin(t * 8 + i)); } });
    // ---- snail + ant + ghost ----
    snail.visible = inVillage; if (inVillage) { snail.userData.p = 0; snail.position.x = -12 + 0.05 * Math.sin(t); }
    ant.visible = inVillage && t >= S(5).t0 && t < S(8).t0; if (ant.visible) { ant.rotation.y = -0.5 + 0.1 * Math.sin(t * 3); ant.userData.wave.rotation.z = 0.5 * Math.sin(t * 14); }
    pickleLabel.visible = inVillage && t > tSnail - 0.3 && t < S(5).t0; { const p = snail.position; pickleLabel.position.set(p.x + 0.6, 3.6, p.z); }
    // ghost giant: appears in seg 7, strides away
    ghost.visible = false && t >= S(7).t0 && t < S(8).t0 + 0.6; if (ghost.visible) { const u = seg(t, S(7).t0 + 0.4, S(8).t0 + 0.5); ghost.userData.m.opacity = 0.35 * Math.sin(Math.min(1, seg(t, S(7).t0, S(7).t0 + 0.8)) * Math.PI / 2) * (1 - seg(t, S(8).t0, S(8).t0 + 0.6));
      ghost.position.set(2, -0.2, lerp(30, 60, u)); ghost.rotation.y = 0; const ph = (t - S(7).t0) * 3.2; ghost.userData.legs[0].rotation.x = 0.5 * Math.sin(ph); ghost.userData.legs[1].rotation.x = -0.5 * Math.sin(ph); }
    clockLabel.visible = hall && t >= S(21).t0 && t < S(21).t0 + 3.0; clockLabel.position.set(0, 12, rolla.position.z - 8);
    // ---- pegs ----
    const rideT = S(17).t0 - 0.2, rideDur = 2.6;
    for (let i = 0; i < NP; i++) { const p = pegs[i]; let x, y = 0, z, yaw, vis = true, sc = p.s;
      const bob = 0.05 * Math.sin(t * 3 + p.ph);
      if (inVillage) { x = p.hx; z = p.hz; y = bob; yaw = Math.atan2(1 - x, 10 - z); if (t >= S(12).t0 + 1.2) y += 0.35 * Math.abs(Math.sin(t * 7 + p.ph)); if (t >= S(8).t0 && t < S(9).t0) y += 0.18 * Math.abs(Math.sin(t * 5 + p.ph)); }
      else if (atWindow) vis = false;
      else if (t < rideT + p.ord * 1.3) { x = p.wx; z = p.wz; y = bob; yaw = 0; vis = living && t >= S(13).t0 - 0.5; if (living && t >= S(20).t0 - 99 && false) y = 0; }
      else { const u = seg(t, rideT + p.ord * 1.3, rideT + p.ord * 1.3 + rideDur); const to = rLocal(p.lx, rU.deckY + 0.55 * sc, p.lz, V3());
        if (u < 1 && living) { const A = V3(p.wx, 0.55 * sc, p.wz), B = V3(RX + (p.ord - 0.5) * 3.4, 0.55 * sc, -6.6 - p.ord); const C = V3(RX + (p.ord - 0.5) * 3, 0.55 * sc + 3.0, 2.6); const v = u < 0.4 ? A.clone().lerp(B, u / 0.4) : u < 0.7 ? B.clone().lerp(C, (u - 0.4) / 0.3) : C.clone().lerp(to, (u - 0.7) / 0.3); x = v.x; y = v.y + Math.abs(Math.sin(u * 20 + p.ph)) * 0.18; z = v.z; yaw = Math.atan2(to.x - x, to.z - z); }
        else { x = to.x; y = to.y; z = to.z; yaw = rolla.rotation.y; if (t >= tCheer && t < tCheer + 2.4) y += 0.35 * Math.abs(Math.sin(t * 8 + p.ph)); if (t >= S(22).t0) y += 0.1 * Math.abs(Math.sin(t * 25 + p.ph)); if (hall || (t >= tScoop)) { /* follow rolla fully */ } }
        vis = living || hall; }
      if (!vis) { ds.set(0, 0, 0); dm.compose(dp.set(0, -50, 0), dq.identity(), ds); pegBody.setMatrixAt(i, dm); pegHead.setMatrixAt(i, dm); pegHat.setMatrixAt(i, dm); pegPot.setMatrixAt(i, dm); continue; }
      ds.set(sc, sc, sc); dq.setFromAxisAngle(UP, yaw); if (rollaOn && t >= S(18).t0 && !inVillage) dq.copy(rolla.quaternion);
      dm.compose(dp.set(x, y + 0.55 * sc * (inVillage || (t < rideT + p.ord * 1.3) ? 1 : 0), z), dq, ds); pegBody.setMatrixAt(i, dm);
      const base = y + (inVillage || (t < rideT + p.ord * 1.3) ? 0.55 * sc : 0);
      dm.compose(dp.set(x, base + 0.8 * sc, z), dq, ds); pegHead.setMatrixAt(i, dm);
      if (p.hat) dm.compose(dp.set(x, base + 1.25 * sc, z), dq, ds); else ds.set(0, 0, 0), dm.compose(dp.set(0, -50, 0), dq, ds); pegHat.setMatrixAt(i, dm); ds.set(sc, sc, sc);
      if (p.pot && !p.hat) dm.compose(dp.set(x, base + 1.2 * sc, z), dq, ds); else { ds.set(0, 0, 0); dm.compose(dp.set(0, -50, 0), dq, ds); } pegPot.setMatrixAt(i, dm); }
    for (const o of [pegBody, pegHead, pegHat, pegPot]) o.instanceMatrix.needsUpdate = true;
    // fishbowl hops aboard in seg 17
    bowl.visible = living && t >= S(17).t0 + 1.2 || hall; if (bowl.visible) { const u = seg(t, S(17).t0 + 1.2, S(17).t0 + 2.4); const to = rLocal(-4.6, rU.deckY + 0.9, 1.2, V3()); const from = V3(RX - 4, 0.9, -7); const p = u < 1 ? from.lerp(to, ease.out(u)) : to; if (u < 1) p.y += Math.sin(u * Math.PI) * 3; bowl.position.copy(p); bowl.userData.fish.position.set(0.1 * Math.sin(t * 2), -0.1 + 0.08 * Math.sin(t * 3), 0); }
    // hearts
    hearts.forEach((h, i) => { const u = seg(t, tHug + i * 0.15, tHug + 1.3 + i * 0.15); h.visible = living && t >= tHug && t < S(16).t0 && u > 0 && u < 1; const p = rLocal(-3 + i * 2, 4.2, 6, V3()); h.position.set(p.x, p.y + u * 4, p.z); h.scale.setScalar(1.6 * Math.sin(u * Math.PI) + 0.1); });
    // confetti
    conf.visible = living && t >= tCheer && t < tCheer + 3.5; if (conf.visible) { for (let i = 0; i < NC; i++) { const u = t - tCheer; const cx = 20 + ((i * 53) % 29) - 6, cz = 2 + ((i * 31) % 17); const y = 22 - u * (4 + (i % 5)) + 0; ds.set(1, 1, 1); dm.compose(dp.set(cx + Math.sin(u * 2 + i) * 1.6, Math.max(0.1, y), cz), dq.setFromEuler(new THREE.Euler(u * 3 + i, u * 2, i)), ds); conf.setMatrixAt(i, dm); } conf.instanceMatrix.needsUpdate = true; }
  }
  function poseMia(t) {
    const hall = t >= S(21).t0;
    mia.root.visible = hall && t >= S(22).t0 - 1.5;
    // ---- Mia ----
    if (mia.root.visible) { mia.resetPose(); mia.setFace('sleep'); const wu = seg(t, S(22).t0 - 1.5, S(22).t0 + 2.9); const zMia = lerp(-70, -22, ease.out ? wu * (2 - wu) : wu);
      mia.root.position.set(0, 0, zMia); mia.root.rotation.y = 0;
      if (t < tScoop) { mia.walkAlongPath ? mia.applyWalkCycle(0, { distanceMeters: wu * 60, amplitude: 0.4, lean: 0.0 }) : 0; mia.joints.leftArm.rotation.x = -1.5; mia.joints.rightArm.rotation.x = -1.5; mia.joints.head.rotation.z = 0.12 * Math.sin(t * 2); mia.joints.torso.rotation.z = 0.04 * Math.sin(t * 3); }
      else { const k = ease.back(seg(t, tScoop - 0.3, tScoop + 0.35), 1.3); mia.joints.torso.rotation.x = 0.85 * k; mia.joints.leftArm.rotation.x = -1.6 - 0.1 * k; mia.joints.rightArm.rotation.x = -1.6 - 0.1 * k; mia.joints.leftArm.rotation.z = 0.12; mia.joints.rightArm.rotation.z = -0.12; mia.root.position.z = -22 + 3 * ease.out(seg(t, tScoop - 0.3, tScoop + 0.3)); }
    }
    shadow.visible = hall && t >= S(22).t0 - 1.2 && t < tScoop + 0.15;
    if (shadow.visible) { const wu = seg(t, S(22).t0 - 1.5, S(22).t0 + 2.9); const zMia = lerp(-70, -22, wu * (2 - wu)); shadow.position.set(0, 0.12, zMia + 26 - 4); shadow.material.opacity = 0.9 * clamp01(seg(t, S(22).t0 - 1.2, S(22).t0 - 0.2)); shadow.scale.setScalar(1 + 0.6 * wu); }
  }
  // battery path
  const batZ = RZ + 2.6; const batEnd = V3(RX - 10.6, 0.9, batZ);
  function batPos(t) { const u = seg(t, S(13).t0 + 0.2, S(14).t0 - 0.1); return V3(lerp(0, RX - 10.6, inK(u)), 0.9, batZ); }
  function poseBattery(t) {
    bat.visible = t >= S(13).t0 - 0.2 && t < S(14).t0 + 1.4 + 99 && t < S(15).t0 && t >= S(13).t0 - 0.2;
    if (!bat.visible) return;
    if (t < S(14).t0) { const p = batPos(t); bat.position.copy(p); bat.rotation.set(0, 0, -p.x / 0.9); bat.userData.light.intensity = Math.sin(t * 9) > 0 ? 18 : 0; }
    else { const u = ease.out(seg(t, S(14).t0 + 0.2, tClick)); const p = V3(lerp(RX - 10.6, RX - 6.8, u), 0.9, batZ); bat.position.copy(p); bat.rotation.set(0, 0, -p.x / 0.9); bat.userData.light.intensity = t >= tClick ? 0 : 12; if (t >= tClick + 0.05) bat.visible = false; }
  }

  // ---------------- camera ----------------
  const cam = (pos, lk, fov, t, k = 1, aper = 0.002) => {
    const s = shake(t, shakes);
    camera.position.set(pos[0] + s.x * k, pos[1] + s.y * k, pos[2]);
    camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(lk[0] + s.x * 0.5 * k, lk[1] + s.y * 0.5 * k, lk[2]);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    post.focus = Math.hypot(pos[0] - lk[0], pos[1] - lk[1], pos[2] - lk[2]); post.aperture = aper;
  };
  const headPos = (a, out = V3()) => { a.root.updateMatrixWorld(true); a.joints.head.getWorldPosition(out); return out; };
  const hv = V3(), ev = V3();
  const mixA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

  function shoot(t) {
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45];
    scene.updateMatrixWorld(true);
    const L = (i) => t >= S(i).t0 && t < S(i).t1;
    if (L(0)) { const u = U(0, t); const hh = headPos(kid, hv); cam([-1.2 + u * 0.5, 1.45, 14.2 - u * 1.0], [-3.2, hh.y - 0.05, 7.2], 36 - u * 4, t, 0.3, 0.003); post.blur = 0.45 * (1 - seg(t, 0, 0.6)); }
    else if (L(1)) { const u = U(1, t); const hh = headPos(woman, hv); cam([3.9 - u * 0.4, 1.7, 12.6 - u * 0.8], [3.4, hh.y, 7.2], 30 - u * 3, t, 0.3, 0.003); }
    else if (L(2)) { const u = U(2, t); cam([lerp(30, 36, ease.out(u)), 3.4, -1.4], [lerp(70, 62, u), 9, -1.4], 52 - u * 6, t, 0.35, 0.0015); }
    else if (L(3)) { const u = U(3, t); cam([lerp(36, 52, u), 16, lerp(-12, -8, u)], [104, 11 + u * 1.5, -3], lerp(46, 34, u), t, 0.5, 0.001); post.ca = 0.4 * Math.max(0, 1 - Math.abs(t - tFog) / 0.3); }
    else if (L(4)) { const u = U(4, t); const k = ease.expo(seg(t, tSnail - 0.25, tSnail + 0.15)); const look1 = [9.4, 1.7, 3.6], look2 = [-12, 1.2, 9];
      cam([lerp(-1, -4, u), lerp(2.0, 3.4, u), lerp(14, 17, u)], mixA(look1, look2, k), lerp(32, 42, k), t, 0.3, 0.003); post.blur = 0.2 * Math.max(0, 1 - Math.abs(t - tSnail) / 0.25); }
    else if (L(5)) { const u = U(5, t); const hh = headPos(kid, hv); cam([-1.2, 2.1, 12.4 - u * 0.5], [-3.2, hh.y - 0.02, 7.2], 28 - u * 4, t, 0.25, 0.004); }
    else if (L(6)) { const u = U(6, t); const a = ant.position; cam([a.x - 0.5 - u * 0.15, 0.5, a.z + 1.9 - u * 0.4], [a.x, 0.26, a.z], 30, t, 0.15, 0.006); post.focus = 2.0; }
    else if (L(7)) { const u = U(7, t); const hh = headPos(hero, hv); cam([-3.8 + u * 0.5, 1.5, 15.6 - u * 0.8], [hh.x + 0.1, hh.y - 0.05, hh.z], 32 - u * 3, t, 0.3, 0.003); }
    else if (L(8)) { const u = U(8, t); cam([lerp(-16, 12, inK(u)), 1.0, 12.5], [lerp(-12, 12, inK(u)) , 1.4, 3], 46, t, 0.3, 0.003); post.ca = 0.12; }
    else if (L(9)) { const u = U(9, t); const hh = headPos(hero, hv); cam([lerp(-3.4, -1.0, ease.out(u)), hh.y + 0.0, lerp(15.2, 13.0, ease.out(u))], [hh.x, hh.y - 0.02, hh.z], lerp(30, 20, u), t, 0.1, 0.005); post.blur = 0.1 * u; post.center = [0.5, 0.5]; }
    else if (L(10)) { const u = U(10, t); const lk = [[-3.2, 1.5, 7.2], [9.4, 1.7, 3.6], [0, 1.3, 1]]; const k = Math.min(2, Math.floor(u * 3)); const f = ease.expo(seg(u * 3 - k, 0, 0.35)); const a = lk[Math.max(0, k - 1)], b = lk[k];
      cam([2.8, 2.5, 14.6], k === 0 ? lk[0] : mixA(a, b, f), 36, t, 0.3, 0.003); post.blur = 0.2 * (1 - f) * (k > 0 ? 1 : 0); }
    else if (L(11)) { const u = U(11, t); const hh = headPos(hero, hv); cam([hh.x + 2.6 - u * 0.4, 1.2, hh.z - 2.4], [hh.x, 1.05, hh.z], 30, t, 0.25, 0.004); post.blur = 0.05; }
    else if (L(12)) { const u = U(12, t); const hh = headPos(woman, hv); cam([lerp(8, 4.2, u), 1.5, lerp(14, 11.6, u)], [3.4 - u * 0.8, hh.y - 0.05, 7.2], 32, t, 0.3, 0.003); }
    // ---- living / hall ----
    else if (L(13)) { const u = U(13, t); const bx = batPos(t).x; const p = rush(t, S(13).t0, 1.4, [-6, 16, 32], [bx - 5, 2.8, 22], 0.03); cam(p, [bx + 5, 1.2, RZ + 2], lerp(54, 40, u), t, 0.4); post.blur = 0.4 * (1 - seg(t, S(13).t0, S(13).t0 + 0.6)); }
    else if (L(14)) { const u = U(14, t); const tg = rLocal(2.2, 1.2, 9, ev); const click = ease.expo(seg(t, tClick, tClick + 0.3)); cam([tg.x - 7.0 + u * 1.2, 2.4 + u * 0.4, RZ + 7.5], [tg.x + 0.5, 1.6, RZ + 0.8], lerp(36, 32, click), t, 0.35, 0.003); post.ca = 0.5 * Math.max(0, 1 - (t - tClick) / 0.3) * (t > tClick ? 1 : 0); post.flash = 0.18 * Math.max(0, 1 - (t - tClick) / 0.12) * (t > tClick ? 1 : 0); }
    else if (L(15)) { const u = U(15, t); cam([lerp(0, 3, u), 3.4, RZ + 13], [RX - 6, 3.0, RZ + 1], 40, t, 0.3, 0.003); }
    else if (L(16)) { const u = U(16, t); cam([lerp(-1.5, 0.5, u), 1.7, -9.6], [RX - 11 + u * 0.4, 1.6, -2.6], 34, t, 0.3, 0.003); }
    else if (L(17)) { const u = U(17, t); const p = rush(t, S(17).t0, 2.0, [-2, 15, 30], [2, 10, 24], 0.04); cam(p, [RX - 4, 2.4, 2], 52 - u * 6, t, 0.35, 0.002); }
    else if (L(18)) { const u = U(18, t); const tg = rLocal(0, 3.4, 9.0, ev); cam([RX - 24 + u * 2.5, 5.2, RZ + 6 - u * 1.5], [RX - 8, 4.0, RZ + 1.5], 36 - u * 3, t, 0.35, 0.003); post.blur = 0.15 * Math.max(0, 1 - Math.abs(t - tLens - 0.4) / 0.3); }
    else if (L(19)) { const u = U(19, t); const kp = rLocal(SLOT.kid[0], 3.3, SLOT.kid[1], ev); cam([kp.x - 11 + u * 1.2, 4.3, kp.z - 5.4], [kp.x, kp.y + 0.15, kp.z], 28 - u * 2, t, 0.3, 0.003); }
    else if (L(20)) { const u = U(20, t); const hpp = rLocal(SLOT.hero[0], 3.4, SLOT.hero[1], ev); cam([hpp.x - 9 + u * 1.0, 6.4, hpp.z + 5.5], [hpp.x, hpp.y + 1.6, hpp.z], 34 - u * 2, t, 0.4, 0.003); }
    else if (L(21)) { const u = U(21, t); const rz = rolla.position.z; cam([lerp(-7, 7, u), lerp(4.5, 3.6, u), rz + lerp(30, 17, u)], [0, 4.2, rz - 2], 46, t, 0.45, 0.003); post.blur = 0.25 * (1 - seg(t, S(21).t0, S(21).t0 + 0.5)); }
    else if (L(22)) { const u = U(22, t); const zM = mia.root.position.z; cam([lerp(-3, 2.5, u), 5.2, 16], [0, lerp(5, 13, ease.inOut(u)), lerp(-35, zM - 2, u)], 50, t, 0.5, 0.0015); post.blur = 0.1; if (u > 0.9) post.ca = 0.3; }
    else { const u = U(23, t); const rp = rolla.position; const k = ease.expo(seg(t, tScoop - 0.05, tScoop + 0.4)); const w = seg(t, tScoop + 0.6, S(23).t1);
      const pre = [-1.5, 5.5, 14], post1 = [lerp(5, -3, w), 9 + 1.5 * w, 12 - 3 * w];
      cam(mixA(pre, post1, k), mixA([0, 9, -19], [0, 12.5, -13], k), lerp(48, 46, k), t, 0.7, 0.002);
      if (t >= tScoop - 0.01) { const d = t - tScoop; post.impact = d < 0.05 ? 1 : d < 0.12 ? 0.8 : 0; post.flash = 0.55 * Math.max(0, 1 - d / 0.3); post.ca = 0.8 * Math.max(0, 1 - d / 0.6); post.blur = 0.4 * Math.max(0, 1 - d / 0.5); } }
  }

  function update(t) {
    const village = t < S(2).t0 || (t >= S(4).t0 && t < S(13).t0);
    const living = (t >= S(2).t0 && t < S(4).t0) || (t >= S(13).t0 && t < S(21).t0);
    const hall = t >= S(21).t0;
    world.show(village ? 'village' : living ? 'living' : 'hallway');
    vx.visible = village; lx.visible = living;
    if (village) { world.hemi.intensity = 1.25; world.hemi.color.set('#ffe2b8'); world.sun.intensity = 0.9; world.fill.intensity = 0; scene.background.set('#2a1b1d'); }
    else if (living) { world.tune.night(); world.hemi.intensity = 0.95; world.fill.intensity = 520; scene.background.set('#10153a'); }
    else { world.tune.night(); world.hemi.intensity = 1.1; world.hemi.color.set('#aab4ff'); world.fill.intensity = 700; world.sun.intensity = 0.9; scene.background.set('#17142e'); }
    // window / van / fog
    if (living) { const u = seg(t, tFog - 0.3, S(3).t1 + 4); lx.userData.puffs.forEach((p, i) => { const d = p.userData; const vis = t >= S(2).t0 + 1.2; p.visible = vis; const f = clamp01(((t - (S(2).t0 + 1.2)) * 0.25 + d.k * 0.3) % 1 * 1.0) ; const prog = t < tFog - 0.3 ? 0.04 * d.k : ease.out(seg(t, tFog - 0.3, tFog + 3.5)); p.position.set(lerp(98, 74, prog * (0.6 + 0.4 * d.k)) + Math.sin(t * 0.6 + d.ph) * 1.4, d.y + prog * 3 + Math.sin(t + d.ph) * 0.4, d.z + Math.sin(d.ph) * 2); p.scale.setScalar(d.s * (0.3 + prog * 0.5)); p.material.opacity = 0.3; p.visible = vis && t < S(4).t0; });
      lx.userData.van.position.y = 0.5 + 0.1 * Math.abs(Math.sin(t * 22)) * (t >= tFog - 0.3 ? 1 : 0); }
    poseMia(t); poseRolla(t); posePeople(t); poseBattery(t); poseRolla(t);
    shoot(t);
    if (DBG.includes('x')) console.error('DBGCAM', t.toFixed(2), JSON.stringify([camera.position.toArray(), camera.fov, hp.toArray(), hero.root.visible, woman.root.position.toArray(), woman.root.visible, world.living.visible, world.village.visible]));
    if (DBG.includes('y')) hero.root.rotation.y = 3.14; if (DBG.includes('z')) hero.joints.rightArm.rotation.set(0, 0, 0); if (DBG.includes('f')) hero.setFace('deadpan'); if (DBG.includes('o')) hero.root.rotation.y = 0.6;
    if (DBG.includes('x')) hero.root.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.visible = false; });
    if (DBG.includes('G')) { if (hero.glb) hero.glb.visible = false; }
    if (DBG.includes('n')) { let n = 0; hero.root.traverse((o) => { if (o.isMesh) { const pa = o.geometry.attributes.position; let bad = 0; for (let i = 0; i < pa.count; i++) if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) bad++; if (bad || o.isSkinnedMesh) console.error('MESH', o.name, o.geometry.type, o.isSkinnedMesh, bad, o.material.type, o.material.transparent); } }); }
    if (DBG.includes('d')) dial.visible = false; if (DBG.includes('g')) ghost.visible = false; if (DBG.includes('k')) kid.root.visible = false; if (DBG.includes('p')) for (const o of [pegBody, pegHead, pegHat, pegPot]) o.visible = false;
    if (DBG.includes('l')) { lens.visible = false; lensGlow.visible = false; } if (DBG.includes('L')) scene.traverse((o) => { if (o.isLight && o.parent !== world.lights && o.parent?.parent !== world.lights) o.intensity = 0; });
    if (DBG.includes('h')) hero.root.visible = false; if (DBG.includes('w')) scene.traverse((o) => { if (o.isSprite) o.visible = false; });
    if (DBG.includes('r')) rolla.visible = false; if (DBG.includes('s')) shadow.visible = false;
  }

  update(0);
  scene.traverse((o) => { if (o.isMesh && o.geometry?.parameters && Object.values(o.geometry.parameters).some((v) => typeof v === 'number' && !isFinite(v))) console.log('NANGEO', o.geometry.type, JSON.stringify(o.geometry.parameters), o.parent?.type); });
  return { scene, camera, update, post, dof: true };
}
