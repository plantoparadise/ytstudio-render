// "Me / Mom" frying fish in hot oil. Me: pot lid shield and a throw, then a fishing rod, then a spoon catapult behind a cardboard fort.
// Mom: bare hand, on the phone, picks the golden fish by the tail. Last: Hussly (one corn kernel since frame 0) drops it in: popcorn flood, fearless Mom hides behind the lid.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  H.kitchen({ wall: '#ffdf9e', cab: '#2f8f98' });
  const TOP = 0.7, TZ = 0.73; H.table({ x: 0, y: TOP, z: TZ, w: 1.8, d: 0.55 });
  const cloth = tex(256, 256, (g, w) => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(224,70,55,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, w); g.fillRect(0, i * 64, w, 32); } }, [4, 1]);
  put(scene, box(1.82, 0.012, 0.57, 0.004), std('#ffffff', { map: cloth, roughness: 0.95 }), 0, TOP + 0.004, TZ);

  // ---------- burner + pan of hot oil ----------
  const PX = -0.18, OY = TOP + 0.17, R = 0.27;
  const pan = group(); pan.position.set(PX, 0, TZ);
  { put(pan, box(0.46, 0.05, 0.4, 0.015), std('#e8483a', { roughness: 0.4 }), 0, TOP + 0.03, 0);
    const iron = std('#2b2e36', { metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide });
    put(pan, new THREE.CylinderGeometry(R + 0.025, R - 0.03, 0.11, 48, 1, true), iron, 0, TOP + 0.125, 0);
    put(pan, new THREE.CylinderGeometry(R - 0.03, R - 0.03, 0.012, 48), iron, 0, TOP + 0.074, 0);
    put(pan, new THREE.TorusGeometry(R + 0.025, 0.016, 10, 56), std('#8d95a5', { metalness: 0.7, roughness: 0.3 }), 0, TOP + 0.182, 0).rotation.x = Math.PI / 2;
    put(pan, box(0.3, 0.035, 0.07, 0.015), std('#1c1d22'), -(R + 0.16), TOP + 0.165, 0); }
  const oil = put(pan, new THREE.CircleGeometry(R + 0.008, 48), std('#ffb414', { emissive: '#c56a00', emissiveIntensity: 0.55, roughness: 0.15 }), 0, OY, 0); oil.rotation.x = -Math.PI / 2; oil.castShadow = false;
  const flameM = new THREE.MeshBasicMaterial({ color: '#3f9bff', transparent: true, opacity: 0.85 });
  const flames = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return put(pan, new THREE.ConeGeometry(0.022, 0.07, 8), flameM, Math.cos(a) * 0.19, TOP + 0.075, Math.sin(a) * 0.16 + 0.04); });
  const bubM = std('#ffe27a', { emissive: '#d98a00', emissiveIntensity: 0.6, roughness: 0.1 });
  const bubs = Array.from({ length: 22 }, (_, i) => put(pan, new THREE.SphereGeometry(0.022, 10, 8), bubM, Math.cos(i * 2.4) * R * 0.9 * Math.sqrt((i + 0.5) / 22), OY, Math.sin(i * 2.4) * R * 0.9 * Math.sqrt((i + 0.5) / 22)));
  const spit = Array.from({ length: 10 }, () => put(scene, new THREE.SphereGeometry(0.012, 8, 6), bubM));
  const dropM = std('#ffc21e', { emissive: '#e07a00', emissiveIntensity: 0.6, roughness: 0.1 });
  const drops = Array.from({ length: 44 }, () => put(scene, new THREE.SphereGeometry(0.017, 10, 8), dropM));
  const splash = (d, power = 1) => drops.forEach((b, i) => { const a = i * 2.4, k = 0.35 + ((i * 7) % 11) / 16; b.visible = d >= 0 && d < 0.85; if (!b.visible) return; b.position.set(PX + Math.cos(a) * k * d * 1.3 * power + Math.cos(a) * 0.1, OY + (1.3 + ((i * 5) % 9) / 6) * power * d - 3.6 * d * d, TZ + Math.sin(a) * k * d * 0.6); b.scale.set(1, 1.5, 1).multiplyScalar(0.7 + (i % 4) * 0.22); if (b.position.y < TOP + 0.02) b.visible = false; });

  // ---------- fish ----------
  const RAW = new THREE.Color('#6fc3ee'), GOLD = new THREE.Color('#ee9a22');
  function fish() {
    const g = group(), m = std('#6fc3ee', { roughness: 0.35, emissive: '#000000' }), m2 = std('#3f97d0', { roughness: 0.45 });
    put(g, new THREE.SphereGeometry(0.1, 28, 18), m).scale.set(1.65, 0.85, 0.6);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.11, 0.09); s.quadraticCurveTo(-0.07, 0, -0.11, -0.09); s.closePath();
    put(g, new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }), m2, -0.14, 0, -0.011);
    put(g, new THREE.ConeGeometry(0.045, 0.07, 4), m2, -0.01, 0.09, 0).scale.z = 0.3;
    for (const z of [1, -1]) { put(g, new THREE.SphereGeometry(0.026, 12, 10), std('#ffffff', { roughness: 0.2 }), 0.09, 0.02, z * 0.045); put(g, new THREE.SphereGeometry(0.014, 10, 8), std('#14101a', { roughness: 0.2 }), 0.097, 0.02, z * 0.067); }
    g.cook = (u) => { if (u < 0.5) m.color.copy(RAW).lerp(new THREE.Color('#ffd978'), u > 0.2 ? 1 : 0); else m.color.copy(GOLD); m2.color.set(u > 0.2 ? '#d98a22' : '#3f97d0'); };
    return g;
  }
  const F = [fish(), fish(), fish(), fish()];
  // a fish lying in the pan, a bit upright so the camera sees it
  const inPan = (f, t, dx = 0, dz = 0, ry = 0, cook = 0) => { f.visible = true; f.position.set(PX + dx, OY + 0.015 + Math.sin(t * 9 + dx * 20) * 0.005, TZ + dz); f.rotation.set(-0.75, ry, 0); f.cook(cook); };
  const arc = (f, a, b, u, h, spin = 0) => { f.visible = true; f.position.lerpVectors(a, b, u); f.position.y += Math.sin(Math.PI * u) * h; f.rotation.set(0, 0, spin * u); };

  // ---------- props ----------
  const steel = std('#d3dae4', { metalness: 0.65, roughness: 0.28 });
  const lid = group(); { const d = put(lid, new THREE.SphereGeometry(0.42, 48, 16, 0, Math.PI * 2, 0, 0.82), steel); d.rotation.x = Math.PI / 2; d.position.z = -0.29; const r = 0.42 * Math.sin(0.82); put(lid, new THREE.TorusGeometry(r, 0.022, 10, 56), std('#e8483a', { roughness: 0.35 }), 0, 0, -0.005); put(lid, new THREE.SphereGeometry(0.055, 18, 12), std('#22232a', { roughness: 0.35 }), 0, 0, 0.16); }
  const rod = group(); const rodM = std('#7a4a22'); const stick = put(rod, new THREE.CylinderGeometry(0.014, 0.024, 1, 10), rodM); const line = put(rod, new THREE.CylinderGeometry(0.005, 0.005, 1, 6), std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.3 })); const reel = put(rod, new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), std('#e8483a')); reel.rotation.z = Math.PI / 2;
  const span = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const card = tex(256, 256, (g, w) => { g.fillStyle = '#c99a5c'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(90,55,20,.25)'; g.lineWidth = 3; for (let x = 6; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, w); g.stroke(); } g.fillStyle = 'rgba(235,225,190,.85)'; g.fillRect(105, 0, 46, w); });
  const cm = std('#ffffff', { map: card, roughness: 0.95 });
  const fort = group(); { put(fort, box(0.62, 0.3, 0.05, 0.012), cm, 0, 0.15, 0); for (const x of [-0.24, 0, 0.24]) put(fort, box(0.13, 0.11, 0.05, 0.012), cm, x, 0.35, 0); } fort.position.set(0.36, TOP, TZ - 0.05);
  const cata = group(); { const wd = std('#d99a52', { roughness: 0.6 }); const w = put(cata, new THREE.CylinderGeometry(0.05, 0.05, 0.2, 3), std('#2f6fd0'), 0, 0.045, 0); w.rotation.x = Math.PI / 2; const arm = group(cata); arm.position.y = 0.09; put(arm, box(0.46, 0.03, 0.05, 0.012), wd); put(arm, new THREE.SphereGeometry(0.075, 20, 14), wd, -0.26, 0, 0).scale.set(1.2, 0.35, 0.9); cata.arm = arm; } cata.position.set(0.47, TOP + 0.005, TZ + 0.15);
  const phone = group(); put(phone, box(0.09, 0.19, 0.03, 0.015), std('#ff5f9e', { roughness: 0.3 })); put(phone, box(0.07, 0.15, 0.008, 0.003), std('#bfeaff', { emissive: '#4fb0ff', emissiveIntensity: 0.5 }), 0, 0, 0.018);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const colander = group(pal.parts.head); { const holes = tex(256, 128, (g, w, h) => { g.fillStyle = '#dbe2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a4252'; for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(i * 18.3 + (j % 2) * 9 + 6, 40 + j * 26, 5, 0, 7); g.fill(); } }); const m = std('#ffffff', { map: holes, metalness: 0.4, roughness: 0.35, side: THREE.DoubleSide }); put(colander, new THREE.SphereGeometry(0.93, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), m).scale.y = 0.72; put(colander, new THREE.TorusGeometry(0.93, 0.07, 10, 48), steel).rotation.x = Math.PI / 2; for (const s of [-1, 1]) put(colander, new THREE.TorusGeometry(0.2, 0.06, 8, 20), std('#e8483a'), s * 1.02, 0.08, 0).rotation.x = Math.PI / 2; colander.position.y = 0.45; }
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2c1a12', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#2c1a12'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- corn kernel, popcorn, cup ----------
  const kernel = group(); put(kernel, new THREE.SphereGeometry(0.038, 20, 14), std('#ffcf1f', { emissive: '#c88a00', emissiveIntensity: 0.55, roughness: 0.25 })).scale.set(1, 1.2, 0.85); put(kernel, new THREE.SphereGeometry(0.018, 10, 8), std('#fff6d8'), 0, -0.03, 0.02);
  const popGeo = new THREE.IcosahedronGeometry(0.058, 2); { const p = popGeo.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); v.multiplyScalar(1 + 0.34 * Math.sin(n.x * 5.1 + 1) * Math.sin(n.y * 4.3 + 2) * Math.sin(n.z * 4.7) + 0.22 * Math.abs(Math.sin(n.x * 3 + n.y * 4 + n.z * 2))); p.setXYZ(i, v.x, v.y, v.z); } popGeo.computeVertexNormals(); }
  const N = 1500, pop = new THREE.InstancedMesh(popGeo, std('#ffffff', { roughness: 0.85, emissive: '#7a4a00', emissiveIntensity: 0.25 }), N); pop.castShadow = pop.receiveShadow = true; pop.frustumCulled = false; scene.add(pop);
  let sd = 99; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const P = Array.from({ length: N }, (_, i) => {
    const x = (rnd() - 0.5) * 2.3, front = i % 3 === 0, z = front ? 1.02 + rnd() * 0.22 : -0.15 + rnd() * 1.15;
    const top = 0.89 + 0.17 * Math.max(0, 1 - Math.abs(x - PX) / 0.75) + 0.04 * Math.sin(x * 9);
    const y = front ? top - 0.02 - Math.pow(rnd(), 1.7) * 0.75 : top - Math.pow(rnd(), 2.2) * 0.3;
    const col = new THREE.Color(['#ffeeb0', '#fff8da', '#ffd45e', '#ffe591'][i % 4]); pop.setColorAt(i, col);
    return { to: V(x, y, z), d: (i / N) * 0.8 + rnd() * 0.12, s: 0.7 + rnd() * 0.65, r: rnd() * 6, fly: 0.4 + rnd() * 0.25, h: 0.15 + rnd() * 0.7 };
  });
  const dummy = new THREE.Object3D();
  const popcorn = (d) => { pop.visible = d >= 0; if (d < 0) return; const from = V(PX, OY, TZ); P.forEach((k, i) => { const u = clamp01((d - k.d) / k.fly); if (d < k.d) dummy.scale.setScalar(0); else { dummy.position.lerpVectors(from, k.to, u); dummy.position.y += Math.sin(Math.PI * u) * k.h; dummy.rotation.set(k.r + u * 7, k.r * 2 + u * 5, k.r * 3); dummy.scale.setScalar(k.s); if (d > 2.3 && i % 29 === 0) { const v = (d * 1.3 + k.r) % 1; dummy.position.y += Math.sin(Math.PI * v) * 0.22; dummy.rotation.x += v * 6; } } dummy.updateMatrix(); pop.setMatrixAt(i, dummy.matrix); }); pop.instanceMatrix.needsUpdate = true; };
  const cup = group(); { const st = tex(256, 64, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8342c'; g.fillRect(i * w / 12, 0, w / 12 + 1, h); } }); put(cup, new THREE.CylinderGeometry(0.13, 0.09, 0.24, 32), std('#ffffff', { map: st })); for (let i = 0; i < 14; i++) put(cup, popGeo, std('#fff3cc', { roughness: 0.85 }), Math.cos(i * 2.4) * 0.09 * Math.sqrt(i / 14), 0.13 + (1 - i / 14) * 0.07, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i / 14)); }
  const single = put(scene, popGeo, std('#fff3cc', { roughness: 0.85, emissive: '#6a5020', emissiveIntensity: 0.25 }));
  const steam = H.puffs(14, '#ffffff'), stars = H.sparkles(8);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0005 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const camTo = (t, a, b, u, k) => cam(t, mix(a[0], b[0], u), mix(a[1], b[1], u), k);
  const lips = callMouth(timings), C = timings?.calls || [];
  const lineAt = (t) => { let k = -1; C.forEach((c, i) => { if (t >= c[0] - 0.05 && t < c[0] + c[1].length / 30 + 0.05) k = i; }); return k; };
  const MOM = [2, 4, 7, 8, 9];
  const mood = (t, f) => pal.setFace(MOM.includes(lineAt(t)) || lineAt(t) < 0 ? f : talkFace(f, lips(t)));
  const momMood = (t, f) => mom.setFace(MOM.includes(lineAt(t)) ? talkFace(f, lips(t)) : f);
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); };
  const at = (h, dx = 0, dy = 0, dz = 0.13) => h.clone().add(V(dx, dy, dz));
  const eyesUp = (a, k) => { a.joints.head.rotation.x = k; };
  // the shield: the block hand is behind the lid
  const holdLid = (target, s = 1) => { const h = H.reach(pal, 'left', target); lid.visible = true; lid.position.copy(at(h, -0.04, 0.0, 0.17)); lid.rotation.set(0, -0.15, 0); lid.scale.setScalar(s); return h; };
  // Hussly in the back, holding up his one kernel
  const waiting = (t, x, z) => { stand(hero, x, z, 0.25); hero.applyIdleBreathing(t, 3); const h = H.reach(hero, 'right', V(x - 0.25, 1.32, z + 0.55)); kernel.visible = true; kernel.position.copy(at(h, 0.02, 0.07, 0.12)); kernel.scale.setScalar(1.25); kernel.rotation.set(0, t * 1.5, 0.2); hero.joints.head.rotation.y = -0.12; hero.joints.head.rotation.z = -0.06; };

  const MAIN = [[0, 2.06, 4.05], [0, 1.34, 0.3]], PUSH = [[0, 2.02, 3.8], [0, 1.34, 0.3]], FAR = [[0, 2.19, 4.8], [0, 1.29, 0.2]];
  const HB = [-0.36, -0.8];

  function update(t) {
    [mom, pal].forEach((a) => { a.root.visible = false; });
    [...F, lid, rod, fort, cata, phone, kernel, cup, single, pop, colander, ...spit].forEach((o) => { o.visible = false; });
    pal.hat.visible = true; splash(-1);
    let steamP = 0.35, st = 0, stP = V(0, 0, 0);
    flames.forEach((f, i) => f.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(t * 17 + i * 2)), 1));
    bubs.forEach((b, i) => { const u = (t * (2.1 + (i % 5) * 0.3) + i * 0.37) % 1; b.scale.setScalar(0.3 + u * 0.9); b.visible = u < 0.85; });
    const spitting = (p) => spit.forEach((d, i) => { const u = (t * 2.3 + i * 0.31) % 1; d.visible = p > 0; d.position.set(PX + Math.cos(i * 2.4) * (0.08 + u * 0.2), OY + Math.sin(Math.PI * u) * (0.1 + (i % 4) * 0.05) * p, TZ + Math.sin(i * 2.4) * 0.14); });

    if (t < 2.4) { // ====================== Me: shield and throw
      waiting(t, HB[0], HB[1]);
      const hit = 1.35, duck = E(t, 1.38, 1.55), peek = E(t, 1.95, 2.25);
      const wind = E(t, 0.45, 0.85), thr = E(t, 0.85, 1.02);
      stand(pal, 0.22 + 0.04 * duck, 0.16, -0.12); const J = pal.joints;
      J.torso.rotation.z = -0.09 * (1 - thr) - 0.06 * duck * (1 - peek);
      J.head.rotation.z = -0.1 * duck; J.head.rotation.x = 0.04 * Math.sin(t * 30) * (t < 0.45 ? 1 : 0);
      holdLid(V(0.2, 1.0, 0.8).lerp(V(0.14, 1.12, 0.85), duck), 0.85);
      lid.position.x += 0.02;
      const hr = H.reach(pal, 'right', V(-0.18, 1.3, 0.7).lerp(V(-0.2, 1.7, 0.2), wind).lerp(V(-0.35, 1.05, 0.85), thr));
      if (t < 0.93) { F[0].visible = true; F[0].position.copy(at(hr, -0.04, 0.03, 0.13)); F[0].rotation.set(0, 0, 0.3 + Math.sin(t * 26) * 0.18); F[0].cook(0); }
      else if (t < hit) arc(F[0], V(-0.2, 1.55, 0.7), V(PX, OY, TZ), seg(t, 0.93, hit), 0.5, -7);
      else inPan(F[0], t, 0, 0, 0.2, 0.1);
      splash(t - hit, 1); spitting(t < hit ? 0.8 : 1.7); oil.scale.setScalar(1);
      mood(t, t < 0.85 ? 'panic' : t < 1.33 ? 'sus' : t < 2.0 ? 'scream' : 'worried');
      pal.root.position.y = Math.abs(Math.sin(t * 22)) * 0.03 * seg(t, 1.4, 1.55) * (1 - seg(t, 1.9, 2.1));
      camTo(t, MAIN, PUSH, E(t, 0, 2.4), [[hit, 0.05, 0.35]]);
    } else if (t < 4.8) { // ====================== Mom: bare hand
      waiting(t, HB[0], HB[1]);
      const down = E(t, 2.5, 3.2), back = E(t, 3.3, 3.75);
      stand(mom, 0.22, 0.18, -0.08); eyesUp(mom, 0.12 * down * (1 - back));
      const hr = H.reach(mom, 'right', V(-0.3, 1.45, 0.8).lerp(V(-0.3, 0.95, 0.86), down).lerp(V(-0.22, 1.25, 0.7), back));
      H.reach(mom, 'left', V(0.5, 0.8, 0.45));
      const drop = E(t, 3.12, 3.38);
      if (t < 3.12) { F[0].visible = true; F[0].position.copy(at(hr, -0.04, -0.02, 0.12)); F[0].rotation.set(0, 0, 0.05); F[0].cook(0); }
      else { inPan(F[0], t, 0, 0, 0.2 * drop, 0); F[0].position.lerp(V(-0.24, 1.07, 0.9), 1 - drop); }
      spitting(0.5);
      momMood(t, t < 3.3 ? 'happy' : 'smug');
      camTo(t, MAIN, PUSH, E(t, 2.4, 4.8));
    } else if (t < 8.2) { // ====================== Me: fishing rod
      waiting(t, HB[0], HB[1]);
      pal.hat.visible = false; colander.visible = true;
      const hit = 6.45, flinch = E(t, 6.5, 6.7);
      stand(pal, 0.42, -0.6 - 0.14 * flinch, -0.2); const J = pal.joints;
      J.torso.rotation.z = -0.05 * flinch; J.head.rotation.z = t > 7.2 ? Math.sin(t * 16) * 0.06 : 0;
      holdLid(V(0.55, 1.05, 0.0).lerp(V(0.46, 1.2, 0.0), flinch), 0.95);
      const hr = H.reach(pal, 'right', V(0.05, 1.15, -0.1));
      const butt = at(hr, 0.04, -0.03, 0.1), tip = V(PX + 0.08, 1.86 + 0.1 * flinch, 0.45);
      rod.visible = true; span(stick, butt, tip); reel.position.copy(butt).lerp(tip, 0.14);
      const low = E(t, 5.0, 6.45), sw = Math.sin(t * 6.5) * 0.14 * (1 - low);
      const end = V(PX + sw, lerp(1.55, OY + 0.05, low), lerp(0.55, TZ, low));
      if (t < hit) { F[1].visible = true; F[1].position.copy(end); F[1].rotation.set(0, 0, 1.35 + sw); F[1].cook(0); span(line, tip, end.clone().add(V(-0.02, 0.16, 0))); }
      else { inPan(F[1], t, 0.02, 0, -0.3, 0.1); const up = E(t, 6.55, 6.85); span(line, tip, V(PX, OY + 0.05, TZ).lerp(V(PX + 0.1 + Math.sin(t * 7) * 0.1, 1.45, 0.5), up)); }
      inPan(F[0], t, -0.09, -0.08, 2.6, 0.45);
      splash(t - hit, 0.85); spitting(t < hit ? 0.7 : 1.5);
      mood(t, t < 6.1 ? 'sus' : t < 6.45 ? 'worried' : t < 7.7 ? 'panic' : 'worried');
      camTo(t, FAR, [[0, 2.15, 4.55], [0, 1.3, 0.2]], E(t, 4.8, 8.2), [[hit, 0.035, 0.3]]);
    } else if (t < 10.8) { // ====================== Mom: on the phone, without looking
      waiting(t, HB[0], HB[1]);
      stand(mom, 0.12, 0.18, 0.05); const J = mom.joints;
      J.head.rotation.set(-0.04, 0.16, 0.1 + Math.sin(t * 5) * 0.03);
      const hl = H.reach(mom, 'left', V(0.34, 1.75, 0.95));
      phone.visible = true; phone.position.copy(at(hl, -0.04, 0.1, 0.14)); phone.rotation.set(0, -0.2, -0.25); phone.scale.setScalar(1.25);
      const T = [9.3, 10.1];
      const dip = Math.max(...T.map((a) => Math.sin(Math.PI * seg(t, a - 0.35, a + 0.25))));
      const hr = H.reach(mom, 'right', V(-0.35, 1.3, 0.75).lerp(V(-0.3, 0.95, 0.86), dip));
      inPan(F[0], t, -0.11, -0.07, 2.7, 0.4); inPan(F[1], t, 0.11, -0.09, 0.5, 0.25);
      // both fish are in her hand from the cut; each one slips off and falls into the pan
      [F[2], F[3]].forEach((f, i) => { const a = T[i], held = at(hr, -0.04, -0.02 + 0.11 * i, 0.12 - 0.03 * i); if (t < a) { f.visible = true; f.position.copy(held); f.rotation.set(0, 0, 0.1); f.cook(0); } else { inPan(f, t, i ? 0.08 : -0.08, 0.09, i ? -0.4 : 3.3, 0); f.position.lerp(held, 1 - E(t, a, a + 0.16)); } });
      spitting(0.5);
      momMood(t, t < 10.2 ? 'happy' : 'joy');
      camTo(t, PUSH, MAIN, E(t, 8.2, 10.8));
    } else if (t < 14.4) { // ====================== Me: catapult from the fort
      waiting(t, HB[0], HB[1]);
      pal.hat.visible = false; colander.visible = true; fort.visible = true; cata.visible = true;
      const go = 11.65, land = 12.75;
      stand(pal, 0.34, 0.0, -0.1); const J = pal.joints;
      const slap = E(t, 11.45, 11.65);
      H.reach(pal, 'left', V(0.75, 1.6, 0.55).lerp(V(0.68, 0.93, 0.87), slap).lerp(V(0.7, 0.95, 0.55), E(t, 11.9, 12.3)));
      H.reach(pal, 'right', V(0.0, 0.85, 0.5));
      cata.arm.rotation.z = lerp(0.42, -0.75, ease.out(seg(t, go - 0.02, go + 0.12)));
      const spoon = V(0.47 - 0.24, TOP + 0.02, TZ + 0.15);
      const onHead = () => pal.parts.head.localToWorld(V(-0.05, 0.98, 0.5));
      if (t < go) { F[1].visible = true; F[1].position.copy(spoon).add(V(0, 0.06, 0)); F[1].rotation.set(0, 0, -0.4); F[1].cook(0); }
      else if (t < 12.2) { const u = seg(t, go, 12.2); F[1].visible = true; F[1].position.set(lerp(spoon.x, 0.36, u), lerp(TOP + 0.1, 3.3, ease.out(u)), lerp(spoon.z, 0.4, u)); F[1].rotation.set(0, 0, u * 9); F[1].cook(0); }
      J.head.rotation.x = -0.22 * E(t, 11.75, 12.1) * (1 - E(t, 12.6, 12.75));
      const bonk = t >= land ? Math.sin(Math.PI * seg(t, land, land + 0.3)) : 0;
      pal.root.position.y = -0.06 * bonk;
      J.head.rotation.z = t > 13.5 ? -0.07 * E(t, 13.5, 13.8) : 0;
      if (t >= 12.2) { const u = seg(t, 12.2, land); const h = onHead(); F[1].visible = true; F[1].position.set(h.x, lerp(3.2, h.y, u * u), h.z); F[1].rotation.set(0, 0, lerp(9, 6.0, u)); F[1].scale.setScalar(1.1); F[1].cook(0); if (t > land) F[1].rotation.z = 6.0 + Math.sin((t - land) * 22) * 0.2 * Math.exp(-(t - land) * 2); } else F[1].scale.setScalar(1);
      inPan(F[0], t, -0.11, -0.07, 2.7, 0.55); inPan(F[2], t, 0.1, -0.06, 0.5, 0.45); inPan(F[3], t, -0.02, 0.1, 3.3, 0.35);
      spitting(0.8);
      mood(t, t < 11.6 ? 'evil' : t < 12.05 ? 'grin' : t < land ? 'worried' : t < 13.0 ? 'dizzy' : 'deadpan');
      camTo(t, MAIN, PUSH, E(t, 12.9, 13.6), [[land, 0.04, 0.3]]);
    } else if (t < 17.0) { // ====================== Mom: dinner
      F[1].scale.setScalar(1);
      waiting(t, HB[0], HB[1]);
      stand(mom, 0.24, 0.18, -0.06); const J = mom.joints;
      const grab = E(t, 14.5, 14.85), lift = E(t, 14.95, 15.4);
      const hr = H.reach(mom, 'right', V(-0.3, 1.2, 0.75).lerp(V(-0.25, 1.02, 0.85), grab).lerp(V(-0.3, 1.68, 0.95), lift));
      H.reach(mom, 'left', V(0.5, 0.8, 0.45));
      J.head.rotation.z = 0.08 * lift;
      inPan(F[1], t, 0.09, -0.08, 0.5, 1); inPan(F[2], t, -0.1, -0.07, 2.7, 0.9); inPan(F[3], t, -0.02, 0.1, 3.3, 0.85);
      F[0].cook(1); F[0].visible = true;
      const held = at(hr, -0.05, -0.13, 0.13);
      if (t < 14.95) { F[0].position.set(PX + 0.06, OY + 0.08, TZ + 0.02); F[0].rotation.set(0, 0, -1.25); }
      else { F[0].position.set(PX + 0.06, OY + 0.08, TZ + 0.02).lerp(held, E(t, 14.95, 15.1)); F[0].rotation.set(0, 0, -1.4); }
      F[0].scale.setScalar(1 + 0.15 * lift);
      spitting(0.3); if (t > 15.2) { st = 1; stP = F[0].position.clone(); }
      momMood(t, t < 15.1 ? 'happy' : 'joy');
      camTo(t, MAIN, PUSH, E(t, 14.9, 15.6));
    } else { // ====================== Hussly and the one kernel
      F[0].scale.setScalar(1);
      const drop = 18.9, boom = 20.2, d = t - boom;
      const come = E(t, 17.0, 17.9), aside = E(t, boom + 0.1, boom + 0.6), step = E(t, boom - 0.05, boom + 0.2);
      stand(hero, lerp(lerp(HB[0], PX + 0.1, come), -0.8, aside), lerp(lerp(HB[1], 0.15, come), -0.5, step), lerp(0.25, 0.1, come)); hero.applyIdleBreathing(t, 3);
      hero.root.position.y += Math.abs(Math.sin(t * 9)) * 0.03 * (come > 0 && come < 1 ? 1 : 0);
      const over = E(t, 17.7, 18.5), back = E(t, 19.0, 19.5);
      const hh = H.reach(hero, 'right', V(lerp(HB[0] - 0.25, PX - 0.15, come), 1.32, lerp(HB[1] + 0.55, 0.5, come)).lerp(V(PX - 0.02, 1.35, 0.95), over).lerp(V(PX - 0.2, 1.12, 0.75), back));
      hero.joints.head.rotation.y = lerp(-0.12, 0.0, come); hero.joints.head.rotation.x = 0.1 * over * (1 - back);
      const holdAt = at(hh, 0.02, 0.06, 0.12), over0 = V(PX, 1.3, TZ);
      if (t < drop) { kernel.visible = true; kernel.position.copy(holdAt).lerp(over0, E(t, 18.3, 18.7)); kernel.scale.setScalar(1.4); }
      else if (t < boom) { const u = seg(t, drop, drop + 0.25); kernel.visible = true; kernel.position.copy(over0).lerp(V(PX, OY + 0.04, TZ + 0.02), u * u); const sw = E(t, 19.3, boom); kernel.scale.setScalar(1.4 + sw * 2); kernel.position.x += Math.sin(t * 70) * 0.012 * sw; kernel.position.y += 0.035 * sw; }
      spitting(t > drop + 0.25 && t < boom ? 0.7 : 0.2);
      if (t >= drop + 0.25 && t < drop + 0.8) splash(t - drop - 0.25, 0.3);
      // farmer at the right, behind his lid
      stand(pal, 0.6, 0.2, -0.2); const hide = E(t, 19.0, 19.4);
      const eat = E(t, 21.65, 22.0), eatBack = E(t, 22.2, 22.55), guard = E(t, boom + 0.15, boom + 0.6);
      holdLid(V(0.62, 0.95, 0.75).lerp(V(0.56, 1.15, 0.8), hide).lerp(V(0.15, 1.2, 0.9), guard), 0.85);
      lid.position.x += -0.04 * (1 - guard) - 0.1 * guard;
      const mouth = H.mouthOf(pal);
      const hr = H.reach(pal, 'right', V(0.32, 0.8, 0.45).lerp(mouth.clone().add(V(-0.12, -0.02, 0.14)), eat).lerp(V(0.3, 0.9, 0.55), eatBack));
      if (t > 21.3 && t < 22.03) { single.visible = true; single.position.copy(at(hr, 0.02, 0.05, 0.12)); single.scale.setScalar(1.3); }
      mood(t, t < 18.9 ? 'sus' : t < boom ? 'worried' : t < 21.2 ? 'shock' : t < 21.5 ? 'blank' : t < 22.0 ? 'happy' : 'joy');
      // Mom: leans in from the left, then flees behind him
      const lean = E(t, 17.6, 18.2) * (1 - E(t, boom, boom + 0.15)), flee = E(t, boom + 0.1, boom + 0.75);
      stand(mom, lerp(-0.72, 0.0, flee), lerp(0.2, -0.2, flee), lerp(0.3, 0.1, flee)); const J = mom.joints;
      J.torso.rotation.z = -0.1 * lean; J.head.rotation.z = -0.14 * lean + 0.08 * flee; J.head.rotation.x = 0.12 * lean;
      mom.root.position.y = Math.sin(Math.PI * seg(t, boom + 0.05, boom + 0.75)) * 0.25 + (flee >= 1 ? Math.abs(Math.sin(t * 24)) * 0.012 : 0) + 0.07 * flee;
      H.reach(mom, 'left', V(-0.2, 0.6, 0.25).lerp(V(0.45, 1.2, 0.2), flee)); H.reach(mom, 'right', V(-1.1, 0.8, 0.4).lerp(V(-0.46, 0.45, -0.18), flee));
      momMood(t, t < 18.9 ? 'love' : t < boom ? 'happy' : 'terror');
      // the explosion
      popcorn(d);
      steamP = d > 0 ? 0 : 0.3;
      if (t > 21.6) { const up = ease.back(seg(t, 21.6, 22.2), 1.3); const h = H.reach(hero, 'left', V(-0.62, 1.45, 0.4)); cup.visible = true; cup.position.copy(at(h, 0, 0.04, 0.16)); cup.position.y = lerp(0.8, cup.position.y, up); }
      const WIDE = [[0, 2.22, 5.7], [0, 1.32, 0.3]], PANC = [[-0.02, 2.2, 5.5], [-0.02, 1.29, 0.4]];
      if (t < 18.5) camTo(t, WIDE, PANC, E(t, 17.9, 18.5));
      else if (t < boom) camTo(t, PANC, [[-0.03, 2.18, 5.35], [-0.03, 1.29, 0.4]], E(t, 19.0, boom));
      else camTo(t, [[0, 2.18, 5.3], [0, 1.3, 0.3]], WIDE, E(t, boom, boom + 1.2), [[boom, 0.08, 0.6], [boom + 0.45, 0.03, 0.8]]);
      post.flash = d >= 0 && d < 0.15 ? 0.35 * (1 - d / 0.15) : 0;
    }
    if (t < 17.0) post.flash = 0;
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
    steam.update(t, PX, OY + 0.05, TZ - 0.1, steamP, 0.5, 0.12, 0.16);
    stars.update(t, stP.x, stP.y, stP.z + 0.08, 0.2, st);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.45, 0.95], exposure: 1.02 };
}
