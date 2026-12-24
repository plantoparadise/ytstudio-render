// "Egg 1s 1m 10m 1h": four eggs stand ready. Raw down the chin, perfect soft yolk, a rubber ball, a stone.
// Planted from frame 0: Hussly calmly sits on a nest like a hen, the real hen is not amused.
// Last: what hatches is a tiny Hussly. It squeezes the stone egg open. "There's TWO of you?!"
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const rr = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const kit = H.kitchen({ wall: '#f4d9a8' });

  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const baby = await createHusslyGLB(avatarKit, THREE, { name: 'baby' }); scene.add(baby.root); const BS = 0.5; baby.root.scale.setScalar(BS); if (baby.contactShadow) baby.contactShadow.visible = false; baby.root.traverse((o) => { if (o.isPointLight) o.intensity = 0.25; });
  baby.root.updateMatrixWorld(true); const HAIR = new THREE.Box3().setFromObject(baby.glb).max.y - baby.joints.head.localToWorld(new THREE.Vector3()).y;
  const TOP = 0.5, TZ = 0.86, PX = -0.3, PZ = 0.22;
  H.table({ x: 0.02, y: TOP, z: TZ, w: 1.8, d: 0.55 });

  // ---------- eggs ----------
  const eggGeo = (lo = -1, hi = 1) => { const pts = []; for (let i = 0; i <= 24; i++) { const v = lerp(lo, hi, i / 24), a = v * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * (1 - 0.13 * Math.sin(a))), Math.sin(a) * 1.3)); } return new THREE.LatheGeometry(pts, 32); };
  const R = 0.074, whole = eggGeo(), botGeo = eggGeo(-1, 0.12), topGeo = eggGeo(0.12, 1);
  const shellM = () => std('#f6dcb8', { roughness: 0.45, emissive: '#5a3a1c', emissiveIntensity: 0.18, side: THREE.DoubleSide });
  const mkEgg = (col) => { const g = group(), m = shellM(); if (col) { m.color.set(col); m.emissive.set('#000000'); } const e = put(g, whole, m); e.scale.setScalar(R); g.mesh = e; g.mat = m; return g; };
  const yolkM = std('#ffb000', { roughness: 0.18, emissive: '#b85c00', emissiveIntensity: 0.35 }), whiteM = std('#fffdf4', { roughness: 0.2, emissive: '#77746a', emissiveIntensity: 0.25 });
  const rawM = new THREE.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.05, transparent: true, opacity: 0.72, emissive: '#8a99a0', emissiveIntensity: 0.3, depthWrite: false });
  const ball = (p, m, r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = put(p, new THREE.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  // half shells with what is inside
  const half = (geo, inner) => { const g = group(), s = put(g, geo, shellM()); s.scale.setScalar(R); if (inner) { const w = put(g, new THREE.CylinderGeometry(R * 0.97, R * 0.97, 0.008, 32), whiteM, 0, R * 0.14, 0); w.castShadow = false; ball(g, yolkM, R * 0.6, 0, R * 0.2, 0, 1, 0.7, 1); } return g; };
  const hb = half(botGeo, false), ht = half(topGeo, false), soft = half(botGeo, true), open1 = half(botGeo, true), open2 = half(botGeo, true);

  // row: four eggs in red cups with a name block each
  const NAMES = ['1s', '1m', '10m', '1h'], X = [-0.52, -0.24, 0.04, 0.32];
  const cupM = std('#e0342c', { roughness: 0.3 });
  const eggHome = (i) => V(X[i], TOP + 0.2, TZ - 0.07);
  X.forEach((x, i) => { const c = group(); c.position.set(x, TOP, TZ - 0.07); put(c, new THREE.CylinderGeometry(0.062, 0.04, 0.13, 24, 1, true), cupM, 0, 0.065, 0).material.side = THREE.DoubleSide; put(c, new THREE.CylinderGeometry(0.055, 0.065, 0.012, 24), cupM, 0, 0.006, 0);
    const g = group(); g.position.set(x, TOP, TZ + 0.14); put(g, box(0.23, 0.13, 0.08, 0.025), std('#2a2624', { roughness: 0.6 }), 0, 0.066, 0);
    const lt = tex(160, 96, (c2, w, h) => { c2.fillStyle = '#2a2624'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#fff6e2'; c2.font = '900 66px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(NAMES[i], w / 2, h / 2 + 4); });
    const l = put(g, new THREE.PlaneGeometry(0.19, 0.11), new THREE.MeshStandardMaterial({ map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.4 }), 0, 0.066, 0.042); l.castShadow = false; });
  const row = [0, 1, 2, 3].map(() => mkEgg());
  const held = mkEgg(), stone = mkEgg('#8d9a78');
  { const crack = std('#3c4232', { roughness: 1 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -0.8 + (i % 6) * 0.3; const d = put(stone, new THREE.DodecahedronGeometry(0.009 + rr(i) * 0.008, 0), crack, Math.cos(a) * R * Math.cos(y * 0.9), y * R, Math.sin(a) * R * Math.cos(y * 0.9)); d.castShadow = false; } }

  // ---------- the hen ----------
  const hen = group(), henHead = group(hen);
  { const w = std('#fbf6ec', { roughness: 0.9, emissive: '#55504a', emissiveIntensity: 0.2 }), red = std('#e2342a', { roughness: 0.5 }), or = std('#f59a14', { roughness: 0.5 }), dk = std('#17151a', { roughness: 0.3 });
    ball(hen, w, 0.11, 0, 0.11, 0, 1, 0.92, 1.15); for (let i = -1; i <= 1; i++) { const t = ball(hen, w, 0.05, i * 0.035, 0.19, -0.12, 0.55, 1.5, 0.8); t.rotation.x = -0.5; t.rotation.z = -i * 0.35; }
    for (const s of [-1, 1]) ball(hen, w, 0.07, s * 0.095, 0.12, -0.01, 0.4, 0.85, 1.2);
    henHead.position.set(0, 0.22, 0.07); ball(henHead, w, 0.065, 0, 0.03, 0); for (let i = 0; i < 3; i++) ball(henHead, red, 0.02, 0, 0.098 - Math.abs(i - 1) * 0.012, -0.025 + i * 0.027);
    const b = put(henHead, new THREE.ConeGeometry(0.024, 0.055, 12), or, 0, 0.025, 0.085); b.rotation.x = Math.PI / 2; ball(henHead, red, 0.018, 0, -0.015, 0.058, 0.8, 1.4, 0.8);
    for (const s of [-1, 1]) { ball(henHead, dk, 0.012, s * 0.036, 0.048, 0.05); const br = put(henHead, box(0.04, 0.009, 0.01, 0.003), dk, s * 0.034, 0.072, 0.055); br.rotation.z = s * 0.45; } }
  hen.position.set(0.66, TOP, TZ - 0.08); hen.scale.setScalar(1.05);

  // ---------- the nest on a high stool, the big egg in it ----------
  const NX = 0.7, NZ = -0.3, NY = 0.46, BR = 0.152, BY = NY + 0.18;
  { put(scene, new THREE.CylinderGeometry(0.3, 0.3, 0.06, 32), H.mats.wood, NX, NY - 0.05, NZ); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; const l = put(scene, new THREE.CylinderGeometry(0.028, 0.034, NY - 0.06, 10), H.mats.darkWood, NX + Math.cos(a) * 0.2, (NY - 0.08) / 2, NZ + Math.sin(a) * 0.2); l.rotation.set(-Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1); }
    const straw = ['#e8bc4e', '#c9932e', '#f4d67c'].map((c) => std(c, { roughness: 1 }));
    for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 0.2 + rr(i) * 0.12, s = put(scene, new THREE.CylinderGeometry(0.007, 0.007, 0.14 + rr(i + 3) * 0.1, 5), straw[i % 3], NX + Math.cos(a) * r, NY + rr(i + 7) * 0.11, NZ + Math.sin(a) * r); s.rotation.set((rr(i + 1) - 0.5) * 0.9, -a, Math.PI / 2 + (rr(i + 2) - 0.5) * 0.9); s.rotation.order = 'YXZ'; }
  }
  const big = group(); const bigWhole = put(big, whole, shellM()); bigWhole.scale.setScalar(BR); bigWhole.material.color.set('#fbeed8');
  const bigBot = put(big, botGeo, bigWhole.material); bigBot.scale.setScalar(BR);
  const bigTop = put(scene, topGeo, bigWhole.material); bigTop.scale.setScalar(BR);
  const cap = put(scene, eggGeo(0.3, 1), shellM()); cap.material.color.set('#fbeed8');
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, c = put(cap, new THREE.ConeGeometry(0.2, 0.42, 4), cap.material, Math.cos(a) * 0.78, 0.4, Math.sin(a) * 0.78); c.rotation.x = Math.PI; }
  const cracks = group(big); { const m = std('#5a3d20', { roughness: 1 }); let px = -0.11, py = 0.06; for (let i = 0; i < 8; i++) { const nx = -0.11 + (i + 1) * 0.0275, ny = 0.022 + (i % 2 ? 0.04 : -0.012); const dx = nx - px, dy = ny - py, L = Math.hypot(dx, dy), mx = (px + nx) / 2; const b = put(cracks, box(L, 0.009, 0.008, 0.002), m, mx, (py + ny) / 2, Math.sqrt(Math.max(0, (BR * 0.985) ** 2 - mx * mx))); b.rotation.set(0, Math.asin(mx / BR), Math.atan2(dy, dx)); px = nx; py = ny; } }

  // ---------- the pot on the stove ----------
  const OX = -3.0, OZ = -0.3, OY = 0.66, PR = 0.19;
  { const st = group(); st.position.set(OX, 0, OZ); put(st, box(0.85, OY - 0.05, 0.6, 0.05), std('#f4f1ea', { roughness: 0.35 }), 0, (OY - 0.05) / 2, 0); put(st, box(0.88, 0.05, 0.63, 0.02), H.mats.black, 0, OY - 0.025, 0);
    put(st, new THREE.TorusGeometry(0.16, 0.018, 10, 40), H.mats.steel, 0, OY + 0.005, 0).rotation.x = Math.PI / 2; for (let i = -1; i <= 1; i++) put(st, new THREE.CylinderGeometry(0.035, 0.035, 0.035, 18), H.mats.black, i * 0.2, OY - 0.14, 0.31).rotation.x = Math.PI / 2; }
  const potM = std('#2f8fd8', { roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide });
  { const g = group(); g.position.set(OX, OY + 0.02, OZ); put(g, new THREE.CylinderGeometry(PR, PR * 0.86, 0.17, 40, 1, true), potM, 0, 0.085, 0); put(g, new THREE.CylinderGeometry(PR * 0.86, PR * 0.86, 0.012, 40), potM, 0, 0.008, 0); put(g, new THREE.TorusGeometry(PR, 0.013, 10, 48), H.mats.steel, 0, 0.17, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) put(g, box(0.08, 0.03, 0.055, 0.012), H.mats.black, s * (PR + 0.035), 0.14, 0); }
  const waterM = new THREE.MeshStandardMaterial({ color: '#8fdcff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.6, depthWrite: false });
  const water = put(scene, new THREE.CylinderGeometry(PR * 0.95, PR * 0.9, 0.008, 40), waterM, OX, OY + 0.15, OZ); water.castShadow = false;
  const bubM = new THREE.MeshStandardMaterial({ color: '#eafaff', roughness: 0.05, transparent: true, opacity: 0.8, emissive: '#8fc8e0', emissiveIntensity: 0.4 });
  const bubbles = Array.from({ length: 36 }, (_, i) => { const b = put(scene, new THREE.SphereGeometry(0.014, 10, 8), bubM); b.castShadow = false; return b; });
  const flames = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, f = put(scene, new THREE.ConeGeometry(0.022, 0.07, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#2f8cff' : '#ff9a20' }), OX + Math.cos(a) * 0.175, OY + 0.035, OZ + Math.sin(a) * 0.175); f.castShadow = false; return f; });
  const potEgg = mkEgg();

  // ---------- toast soldier ----------
  const toast = group(); put(toast, box(0.045, 0.2, 0.03, 0.008), std('#e3a14a', { roughness: 0.8 })); put(toast, box(0.049, 0.035, 0.034, 0.006), std('#a9662c'), 0, 0.1, 0);
  const dip = ball(toast, yolkM, 0.032, 0, -0.09, 0, 0.9, 1.3, 0.8);

  // ---------- what stays on him ----------
  const on = (m, r, x, y, z, sx, sy, sz) => ball(pal.parts.head, m, r, x, y, z, sx, sy, sz);
  const goo = [on(rawM, 0.17, 0.08, -0.55, 0.62, 1.5, 0.75, 0.45), on(rawM, 0.07, -0.2, -0.68, 0.6, 0.8, 2.0, 0.6), on(rawM, 0.06, 0.34, -0.7, 0.6, 0.8, 1.8, 0.6), on(yolkM, 0.085, 0.14, -0.57, 0.68, 1.2, 0.9, 0.55)];
  const run = [[0.16, 0.6, 0.09, yolkM], [-0.3, 0.5, 0.07, rawM], [0.46, 0.42, 0.06, rawM], [-0.04, 0.3, 0.055, yolkM]].map(([x, y, w, m]) => { const g = new THREE.Group(); g.position.set(x, 0.98, 0.64); pal.parts.torso.add(g); ball(g, m, w, 0, -y / 2, 0, 1, y / 2 / w, 0.35); ball(g, m, w * 1.35, 0, -y, 0.01, 1, 1.1, 0.5); return g; });
  const yolkOn = [on(yolkM, 0.06, -0.24, -0.47, 0.66, 1.4, 0.9, 0.4), on(yolkM, 0.035, -0.3, -0.57, 0.65, 0.8, 1.6, 0.5)];
  const bumpM = std('#ee4438', { roughness: 0.45, emissive: '#6a0c08', emissiveIntensity: 0.35 });
  const bump = [on(bumpM, 0.15, 0.46, -0.24, 0.6, 1, 1, 0.7)];
  const plaster = put(pal.parts.head, box(0.23, 0.07, 0.03, 0.01), std('#f6d9a8'), 0.46, -0.23, 0.72); plaster.rotation.z = 0.5;
  const drips = H.bits(18, '#ffd34a', 0.018), crumbs = H.bits(14, '#e8b45e', 0.018), shards = H.bits(20, '#fbeed8', 0.028), chips = H.bits(14, '#b9c2a8', 0.016);
  const smoke = H.puffs(20, '#2c2a2e'), steam = H.puffs(12, '#ffffff'), sparks = H.sparkles(10);
  const face = new THREE.PointLight('#ffe0bc', 0, 6, 1.4); scene.add(face);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const rest = (side) => H.reach(pal, side, V(PX + (side === 'left' ? 0.36 : -0.36), TOP + 0.06, 0.56));
  const place = (o, p, s = 1, rz = 0, rx = 0) => { o.visible = true; o.position.copy(p); o.scale.setScalar(s); o.rotation.set(rx, 0, rz); };
  // the hand goes just under / beside the thing
  const grip = (side, p) => H.reach(pal, side, V(p.x + (side === 'left' ? 0.05 : -0.05), p.y - 0.09, p.z - 0.03));
  stand(pal, PX, PZ, 0); pal.root.updateMatrixWorld(true);
  const MY = H.mouthOf(pal).y;

  const WIDE = [[0.09, 1.52, 4.9], [0.09, 1.2, 0]], MED = [[-0.28, 1.38, 3.85], [-0.28, 1.22, 0]];
  const T = [0, 6.4, 12.6, 19.2], CU = [[1.65, 2.8], [8.0, 9.1], [14.2, 15.4], [20.8, 22.4]], REV = 25.8;

  function update(t) {
    Object.assign(post, { flash: 0 });
    kit.light.set(0.86);
    [hb, ht, soft, open1, open2, held, stone, potEgg, toast, cap, bigTop, bigBot, cracks, water].forEach((o) => (o.visible = false));
    bubbles.forEach((b) => (b.visible = false)); flames.forEach((f) => (f.visible = false)); baby.root.visible = false;
    drips.burst(-1, 0, 0, 0); crumbs.burst(-1, 0, 0, 0); shards.burst(-1, 0, 0, 0); chips.burst(-1, 0, 0, 0);
    let sm = 0, smP = V(0, 0, 0), st = 0, stP = V(0, 0, 0), star = 0, starP = V(0, 0, 0), sr = 0.3;
    const step = t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : t < REV ? 3 : 4;
    row.forEach((e, i) => { const taken = i < step || (i === step && (step === 0 || t > T[step] + 0.45)); e.visible = !taken; if (!taken) place(e, eggHome(i), 1); });
    goo.forEach((g) => (g.visible = t > 3.55 && t < T[1])); run.forEach((g, i) => { g.visible = t > 3.55 && t < T[1]; g.scale.y = lerp(0.2, 1, ease.out(seg(t, 3.55 + i * 0.15, 5.6 + i * 0.3))); }); yolkOn.forEach((g) => (g.visible = t > 10.4 && t < T[2])); bump.forEach((g) => (g.visible = t > 17.0 && t < T[3])); plaster.visible = false;
    stand(pal, PX, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    face.position.set(0.1, 1.55, 2.1); face.intensity = 2.3;

    // Hussly on his nest, calm like a hen. The real hen stares at him.
    const bigP = V(NX, BY, NZ);
    place(big, bigP, 1); bigWhole.visible = true;
    H.sit(hero, NX, BY + 0.13, NZ - 0.06, -0.2, 0.4); hero.applyIdleBreathing(t, 3);
    hero.joints.head.rotation.y = -0.12 + 0.1 * Math.sin(t * 0.7); H.reach(hero, 'left', V(NX + 0.3, 0.95, NZ + 0.15)); H.reach(hero, 'right', V(NX - 0.3, 0.95, NZ + 0.15));
    hen.visible = true; hen.rotation.y = -0.45; henHead.rotation.set(-0.25 + 0.06 * Math.sin(t * 2.3), -0.15, (t % 3.1) < 1.4 ? 0.22 : -0.08);

    if (step === 0) {
      const c = t - CU[0][1];
      if (t < CU[0][0]) { // frame 0: already beside his face, "One second!"
        const bob = Math.abs(Math.sin(t * 6)) * 0.02 * (1 - seg(t, 1.0, 1.4)), p = V(PX - 0.2, 1.13 + bob, 0.86);
        place(held, p, 1.9, 0.15 + Math.sin(t * 5) * 0.06); grip('right', p); rest('left');
        J.head.rotation.set(0, -0.1, 0.09); mood(t, 'joy');
        cam(t, mix([0.07, 1.5, 4.65], [0.09, 1.52, 4.9], ease.out(seg(t, 0, 1.6))), [0.08, 1.21, 0], 36);
      } else if (t >= CU[0][1]) { // cracks it over his mouth: all raw
        const up = ease.inOut(seg(c, 0, 0.5)), cr = 0.7, mo = H.mouthOf(pal), at = V(PX - 0.02, MY - 0.2, mo.z + 0.2);
        if (c < cr) { const p = V(PX - 0.2, 1.13, 0.86).lerp(at, up); place(held, p, 1.6, -0.4 * up); grip('right', p); H.reach(pal, 'left', V(PX + 0.3, 0.6, 0.6).lerp(V(p.x + 0.13, p.y - 0.07, p.z - 0.03), up)); }
        else { const open = ease.out(seg(c, cr, cr + 0.25)), drop = ease.inOut(seg(c, 1.2, 1.7)), L = V(at.x - 0.11 - 0.16 * open, at.y - 0.1 * open - 0.5 * drop, at.z), Rr = V(at.x + 0.11 + 0.16 * open, at.y - 0.1 * open - 0.5 * drop, at.z);
          place(hb, L, 1.6, 0.9 * open); place(ht, Rr, 1.6, -2.2 * open); grip('right', L); grip('left', Rr);
          drips.burst(c - cr, at.x, at.y + 0.08, at.z, 0.34, TOP); }
        J.head.rotation.x = c > 0.3 && c < cr ? 0.12 : 0;
        if (c > 1.9) { J.head.rotation.z = Math.sin((c - 1.9) * 19) * 0.1 * Math.exp(-(c - 1.9) * 0.8); J.torso.rotation.x = -0.05; }
        mood(t, c < 0.7 ? 'joy' : c < 1.15 ? 'shock' : c < 1.45 ? 'blank' : 'pain');
        const z = ease.inOut(seg(c, 0.6, 1.3)); cam(t, mix(MED[0], [-0.32, 1.38, 3.35], z), mix(MED[1], [-0.32, 1.25, 0], z), 36, [[CU[0][1] + 0.72, 0.03, 0.3]]);
      }
    } else if (step < 4) {
      const s = t - T[step], [ca, cb] = CU[step], c = t - cb;
      if (t < ca) { // picks it up and says the time
        const side = 'right', q = -1, grab = ease.inOut(seg(s, 0, 0.45)), lift = ease.back(seg(s, 0.45, 0.8), 1.2), at = eggHome(step);
        const show = V(PX - 0.22, 1.13 + Math.sin(s * 5) * 0.008, 0.74);
        if (s >= 0.45) { const p = at.clone().lerp(show, lift); place(held, p, lerp(1, 1.9, clamp01(lift)), 0.12); grip(side, p); }
        else { H.reach(pal, side, V(PX - 0.36, TOP + 0.06, 0.56).lerp(V(at.x - 0.04, at.y, at.z - 0.08), grab)); }
        rest('left');
        mood(t, [null, s < 0.5 ? 'happy' : 'worried', s < 0.5 ? 'happy' : 'smug', s < 0.5 ? 'sad' : 'deadpan'][step]);
        J.head.rotation.set(step === 2 ? -0.09 : step === 3 ? 0.08 : 0, lerp(q * 0.3, q * 0.1, lift), 0.08 * lift); if (step === 3) J.torso.rotation.x = 0.07;
        const z = ease.inOut(seg(s, 0.1, 0.8)); cam(t, mix(WIDE[0], [0.04, 1.5, 4.75], z), mix(WIDE[1], [0.04, 1.2, 0], z), 36);
      } else if (t >= cb) {
        const mo = H.mouthOf(pal);
        if (step === 1) { // soft and perfect: toast into the yolk
          const cupP = V(PX - 0.28, 0.98, 0.74); place(soft, cupP, 1.9); grip('right', cupP);
          const dipU = ease.inOut(seg(c, 0.15, 0.55)), outU = ease.inOut(seg(c, 0.65, 1.05)), bite = 1.25, near = ease.inOut(seg(c, 0.85, bite)), away = ease.inOut(seg(c, 1.45, 1.85));
          const above = V(cupP.x + 0.02, cupP.y + 0.3, cupP.z + 0.03), inEgg = V(cupP.x, cupP.y + 0.13, cupP.z + 0.02), atM = V(mo.x - 0.06, mo.y - 0.13, mo.z + 0.14);
          const tp = above.clone().lerp(inEgg, dipU).lerp(above, outU).lerp(atM, near).lerp(V(PX + 0.34, 0.9, 0.72), away);
          place(toast, tp, 1.3, 0.25 * (1 - near) + 0.55 * near * (1 - away)); if (c > bite) toast.scale.y = 0.85; dip.visible = c > 0.55 && c < bite;
          H.reach(pal, 'left', V(tp.x + 0.08, tp.y - 0.07, tp.z - 0.03));
          if (c > bite) crumbs.burst(c - bite, mo.x, mo.y - 0.05, mo.z + 0.1, 0.22, TOP);
          if (c > bite && c < 2.0) J.head.rotation.x = Math.sin((c - bite) * 19) * 0.04;
          if (c > 2.0) { const w = c - 2.0; J.torso.rotation.z = Math.sin(w * 6.5) * 0.06; J.head.rotation.z = Math.sin(w * 6.5 + 0.5) * 0.11; grip('right', cupP); star = 1; starP = V(mo.x, mo.y + 0.18, mo.z + 0.1); sr = 0.42; }
          mood(t, c < 0.85 ? 'joy' : c < 1.3 ? 'happy' : c < 1.8 ? 'happy' : 'love');
          st = 0.4; stP = V(cupP.x, cupP.y + 0.1, cupP.z);
          const z = ease.inOut(seg(c, 1.6, 2.2)); cam(t, mix(MED[0], [-0.32, 1.38, 3.4], z), mix(MED[1], [-0.32, 1.26, 0], z), 36);
        } else if (step === 2) { // a rubber ball: table, table, FACE, gone
          const drop = 0.5, start = V(PX - 0.34, 1.12, 0.78), hit1 = V(PX - 0.28, TOP + 0.13, 0.9), hit2 = V(PX + 0.34, TOP + 0.13, 0.9), cheek = V(mo.x + 0.13, mo.y + 0.02, mo.z + 0.14), BONK = 1.8;
          const arc = (a, b, u, h) => a.clone().lerp(b, u).add(V(0, Math.sin(Math.PI * u) * h, 0));
          let p, sq = 0;
          if (c < drop) { p = start; grip('right', p); }
          else if (c < 0.8) { const u = seg(c, drop, 0.8); p = start.clone().lerp(hit1, u * u); }
          else if (c < 1.4) p = arc(hit1, hit2, seg(c, 0.8, 1.4), 0.75);
          else if (c < BONK) p = hit2.clone().lerp(cheek, ease.out(seg(c, 1.4, BONK)));
          else if (c < 2.5) p = arc(cheek, V(1.1, 2.4, 0.9), seg(c, BONK, 2.5), 0.25);
          else p = null;
          for (const h of [0.8, 1.4, BONK]) sq = Math.max(sq, 1 - clamp01(Math.abs(c - h) / 0.08));
          if (p) { place(held, p, 1.75, c > drop ? (c - drop) * 7 * (1 - sq) : 0.12); held.scale.set(1.75 * (1 + sq * 0.35), 1.75 * (1 - sq * 0.35), 1.75); }
          if (c >= drop) { rest('left'); H.reach(pal, 'right', V(PX - 0.45, 0.85, 0.7)); }
          else rest('left');
          if (c < BONK) { J.head.rotation.x = c > drop ? (p.y < 0.8 ? 0.14 : 0) : -0.06; J.head.rotation.y = c > drop ? clamp01((p.x - PX) / 0.4 + 0.5) * 0.3 - 0.15 : -0.1; }
          else { const k = c - BONK; J.head.rotation.z = Math.sin(k * 16) * 0.14 * Math.exp(-k * 2); J.head.rotation.x = -0.14 * Math.exp(-k * 1.5); J.torso.rotation.x = -0.1 * Math.exp(-k * 2); if (k < 0.9) { star = 1 - k; starP = V(cheek.x + 0.05, cheek.y + 0.1, cheek.z + 0.1); } if (k > 0.35) H.reach(pal, 'left', V(PX + 0.34, 1.12, 0.74)); }
          mood(t, c < 0.5 ? 'smug' : c < 0.8 ? 'happy' : c < 1.5 ? 'shock' : c < 1.8 ? 'terror' : c < 2.9 ? 'pain' : 'angry');
          const z = ease.inOut(seg(c, 2.3, 2.9)); cam(t, mix([-0.18, 1.38, 4.3], [-0.3, 1.38, 3.4], z), mix([-0.18, 1.14, 0], [-0.32, 1.26, 0], z), 36, [[cb + BONK, 0.07, 0.45]]);
        } else { // one hour: a stone
          const bite = 0.75, SLAM = 2.0, near = ease.inOut(seg(c, 0.3, bite)) * (1 - ease.inOut(seg(c, 1.0, 1.3))), lift = ease.inOut(seg(c, 1.4, 1.8)), slam = seg(c, 1.85, SLAM);
          const home = V(PX - 0.36, 1.05, 0.74), atM = V(mo.x - 0.05, mo.y - 0.04, mo.z + 0.13), high = V(PX - 0.2, 1.45, 0.78), low = V(PX - 0.06, TOP + 0.17, 0.9);
          const p = home.clone().lerp(atM, near).lerp(high, lift).lerp(low, slam * slam);
          if (c > SLAM) p.y += Math.abs(Math.sin((c - SLAM) * 14)) * 0.08 * Math.exp(-(c - SLAM) * 5);
          place(stone, p, 1.75, 0.12 * (1 - slam));
          if (c < 2.35) grip('right', p); else H.reach(pal, 'right', V(PX - 0.36, TOP + 0.06, 0.6)); rest('left');
          if (c > bite && c < 1.3) { J.head.rotation.z = Math.sin((c - bite) * 30) * 0.08; J.head.rotation.x = -0.1; star = 1 - seg(c, bite, 1.3); starP = V(mo.x, mo.y, mo.z + 0.15); chips.burst(c - bite, atM.x, atM.y, atM.z + 0.05, 0.25, TOP); }
          if (c > SLAM) { chips.burst(c - SLAM, low.x, TOP + 0.02, low.z + 0.05, 0.4, TOP); J.head.rotation.x = 0.17 * seg(c, SLAM, SLAM + 0.3); J.torso.rotation.x = 0.06; }
          mood(t, c < 0.3 ? 'worried' : c < bite ? 'happy' : c < 1.45 ? 'pain' : c < SLAM + 0.15 ? 'angry' : c < 2.5 ? 'blank' : 'teary');
          const z = ease.inOut(seg(c, 2.4, 3.0)); cam(t, mix([-0.26, 1.38, 4.05], [-0.3, 1.36, 3.55], z), mix([-0.26, 1.18, 0], [-0.3, 1.2, 0], z), 36, [[cb + bite, 0.05, 0.35], [cb + SLAM, 0.09, 0.5]]);
        }
      }
    } else { // ---- the nest: what was Hussly sitting on?
      const s = t - REV, E = (a, b) => ease.inOut(seg(s, a, b)), HATCH = 1.9;
      const up = E(0.5, 1.15);
      if (up > 0) { // he calmly gets up and steps back beside the nest
        stand(hero, lerp(NX, 0.88, up), lerp(NZ - 0.04, -0.72, up), -0.3 * up); if (up < 0.999) { H.sit(hero, NX, BY + 0.13, NZ - 0.06, -0.2, 0.4); hero.root.position.lerp(V(0.88, 0, -0.72), up); for (const l of ['leftLeg', 'rightLeg']) hero.joints[l].rotation.x *= 1 - up; hero.root.rotation.y = lerp(-0.2, -0.35, up); } else { stand(hero, 0.88, -0.72, -0.35); } hero.applyIdleBreathing(t, 3); }
      const rattle = s < HATCH ? (seg(s, 0.8, 1.0) * (0.06 + 0.1 * seg(s, 1.2, HATCH))) * Math.sin(s * 34) : 0;
      const bigC = V(NX, BY, NZ + 0.02);
      big.rotation.z = rattle; cracks.visible = s > 1.25 && s < HATCH;
      if (s >= HATCH) { bigWhole.visible = false; bigBot.visible = true; big.rotation.z = 0; const f = s - HATCH; bigTop.visible = f < 0.55; bigTop.position.set(NX + f * 1.5, BY + f * 2.4 - f * f * 5, NZ + f * 0.3); bigTop.rotation.z = -f * 9; shards.burst(f, NX, BY + 0.1, NZ + 0.15, 0.35, NY); }
      // the tiny one
      const HOP0 = 2.9, LAND = 3.6, EGGP = V(-0.02, TOP + 0.135, 0.9), nestP = V(NX, BY - 0.16, NZ + 0.01), tableP = V(0.22, TOP, 0.88);
      if (s >= HATCH) {
        const rise = ease.back(seg(s, HATCH, HATCH + 0.35), 1.8), h = E(HOP0, LAND);
        baby.resetPose(); baby.root.visible = true;
        const p = nestP.clone(); p.y = lerp(BY - 0.45, BY - 0.1, rise); if (s > HOP0) p.lerpVectors(V(NX, BY - 0.1, NZ + 0.01), tableP, h).y += Math.sin(Math.PI * h) * 0.45;
        baby.root.position.copy(p); baby.root.rotation.set(0, -0.55 * E(LAND, LAND + 0.3) * (1 - E(6.0, 6.3)), 0); baby.applyIdleBreathing(t, 5);
      }
      const STONE_UP = 4.0, CRACK = 4.55, over = V(0.0, 0.93, 0.98);
      if (s < CRACK) { const lf = E(STONE_UP, STONE_UP + 0.4); const p = EGGP.clone().lerp(over, lf); if (s > CRACK - 0.2) p.x += Math.sin(s * 60) * 0.008; place(stone, p, 1.75, lf > 0 ? 0.1 : 1.45); if (s > LAND + 0.1) { const g = E(LAND + 0.1, STONE_UP); H.reach(baby, 'right', V(p.x + 0.1, p.y, p.z - 0.02).lerp(baby.root.position.clone().add(V(-0.15, 0.3, 0.1)), 1 - g)); H.reach(baby, 'left', V(p.x + 0.2, p.y - 0.06, p.z + 0.05).lerp(baby.root.position.clone().add(V(0.15, 0.3, 0.1)), 1 - g)); } }
      else { const o = ease.back(seg(s, CRACK, CRACK + 0.35), 1.6), a = V(over.x - 0.13 * o - 0.01, over.y, over.z), b = V(over.x + 0.13 * o + 0.01, over.y, over.z);
        place(open1, a, 1.75, 0.22 * o, 0.75); place(open2, b, 1.75, -0.22 * o, 0.75); H.reach(baby, 'right', V(a.x, a.y - 0.08, a.z - 0.03)); H.reach(baby, 'left', V(b.x + 0.02, b.y - 0.08, b.z - 0.03));
        chips.burst(s - CRACK, over.x, over.y, over.z, 0.35, TOP); if (s < CRACK + 1.3) { star = 1; starP = V(over.x, over.y + 0.08, over.z + 0.1); sr = 0.3; } st = 0.4; stP = V(over.x, over.y + 0.06, over.z); post.flash = 0.18 * (1 - seg(s, CRACK, CRACK + 0.2)); }
      if (baby.root.visible) { cap.visible = true; baby.root.updateMatrixWorld(true); cap.position.copy(baby.joints.head.localToWorld(V(0, 0, 0))).add(V(-0.01, HAIR - 0.175, 0.2)); cap.scale.setScalar(0.17); cap.rotation.set(0, 0, -0.22); }
      // calm heads: both turn to us at the same time
      const turn = E(6.6, 6.95);
      hero.joints.head.rotation.y = s < 1.15 ? -0.1 : lerp(-0.25, 0.3, turn); hero.joints.head.rotation.x = 0.16 * E(1.2, 1.6) * (1 - turn);
      if (baby.root.visible) { baby.joints.head.rotation.y = s < HOP0 ? Math.sin((s - HATCH) * 7) * 0.3 * (1 - E(2.5, 2.8)) : 0.55 * E(LAND, LAND + 0.3) * (1 - E(6.0, 6.3)) + 0.02; baby.joints.head.rotation.x = 0.1 * E(LAND, LAND + 0.3) * (1 - turn); }
      // the farmer
      pal.root.position.x = PX - 0.08 * E(0.1, 0.8);
      rest('right'); rest('left');
      J.head.rotation.y = 0.55 * E(0.15, 0.5) * (1 - E(3.0, 3.6)); J.head.rotation.x = s < 0.2 ? 0.16 : s > 3.5 && s < 5.3 ? 0.18 : -0.02;
      if (s > 5.2) { J.head.rotation.y = 0.5 * E(5.4, 5.7) * (1 - E(6.0, 6.3)); J.head.rotation.x = 0.16 * (1 - E(5.4, 5.7)); }
      if (s > 6.0) { H.reach(pal, 'left', V(PX + 0.5, 1.12, 0.68)); H.reach(pal, 'right', V(PX - 0.5, 1.12, 0.68)); J.torso.rotation.x = -0.06; }
      mood(t, s < 0.3 ? 'teary' : s < HATCH ? 'sus' : s < 3.3 ? 'shock' : s < CRACK ? 'worried' : s < 5.35 ? 'joy' : s < 6.0 ? 'sus' : s < 7.6 ? 'shock' : 'blank');
      face.position.set(0.3, 1.6, 2.2); face.intensity = 2.5;
      const toNest = E(0.3, 1.3), toBoth = E(2.8, 3.6), end = E(5.3, 6.1);
      let P = mix([-0.3, 1.36, 3.55], [0.48, 1.35, 3.1], toNest), L = mix([-0.3, 1.2, 0], [0.62, 0.98, -0.45], toNest);
      P = mix(P, [0.02, 1.45, 4.1], toBoth); L = mix(L, [0.02, 1.08, 0.2], toBoth);
      P = mix(P, [0.12, 1.5, 4.85], end); L = mix(L, [0.12, 1.17, 0], end);
      cam(t, P, L, 36, [[REV + HATCH, 0.05, 0.4], [REV + CRACK, 0.05, 0.35]]);
      if (s > 0.5) hen.rotation.y = -0.45 - 0.5 * E(0.5, 0.9) * (1 - E(3, 3.4));
    }
    if (step < 4 && t >= CU[step][0] && t < CU[step][1]) { // ---- in the pot
      const [ca, cb] = CU[step];
        const k = t - ca, u = seg(t, ca, cb), boil = [0.7, 0.9, 1, 0][step], lvl = step === 3 ? lerp(0.12, 0.02, ease.out(seg(u, 0, 0.5))) : 0.15;
        water.visible = lvl > 0.025; water.position.y = OY + 0.02 + lvl; water.scale.setScalar(0.92 + 0.08 * clamp01(lvl / 0.15));
        flames.forEach((f, i) => { f.visible = true; f.scale.y = 1 + noise1(t * 11 + i * 3) * 0.35; });
        if (water.visible) bubbles.forEach((b, i) => { if (i > 36 * boil) return; const ph = (t * (1.6 + rr(i)) + rr(i + 5)) % 1, a = i * 2.4, r = PR * 0.84 * Math.sqrt(rr(i + 9)); b.visible = true; b.position.set(OX + Math.cos(a) * r, water.position.y + ph * 0.018, OZ + Math.sin(a) * r); b.scale.setScalar(0.4 + ph * 1.3); });
        let y = OY + 0.155 + Math.sin(t * 13) * 0.008, rz = 0.55 + Math.sin(t * 7) * 0.2;
        if (step === 0) { const d = Math.sin(Math.PI * clamp01((k - 0.1) / 0.9)); y = lerp(OY + 0.55, OY + 0.13, d); rz = 0.2; }
        if (step === 3) { const g = seg(u, 0.25, 0.7); potEgg.mat.color.set('#f6dcb8').lerp(new THREE.Color('#8d9a78'), g); potEgg.mat.emissiveIntensity = 0.18 * (1 - g); y = OY + 0.14 + (g > 0.99 ? Math.abs(Math.sin(t * 22)) * 0.02 : 0); sm = 1.6 * seg(u, 0.15, 0.45); smP = V(OX, OY + 0.14, OZ - 0.02); }
        else { potEgg.mat.color.set('#f6dcb8'); potEgg.mat.emissiveIntensity = 0.18; st = step === 0 ? 0.3 : 0.55; stP = V(OX, OY + 0.2, OZ - 0.08); }
        place(potEgg, V(OX, y, OZ + 0.03), 1.7, rz);
        face.intensity = 0.8; face.position.set(OX + 0.6, 1.6, 1.6);
        cam(t, mix([OX, 1.72, 2.05], [OX, 1.62, 1.8], u), [OX, 0.88, OZ], 32);
      }
    smoke.update(t, smP.x, smP.y, smP.z, sm, 0.45, 0.1, 0.17);
    steam.update(t, stP.x, stP.y, stP.z, st, 0.28, 0.05, 0.09);
    sparks.update(t, starP.x, starP.y, starP.z, sr, star);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.16, 0.4, 1.05], exposure: 0.98 };
}
