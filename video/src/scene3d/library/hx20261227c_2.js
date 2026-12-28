// "When I'm rich": no lid licking, no crusts, a whole roll for one drop, one bite of a donut. Hussly catches it all.
// Last: Hussly sells him his own yogurt lid for the whole money bag, then throws a coin away himself.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  H.living({ wall: '#7b55b0', sofaColor: '#c8373a' });
  const fr = (v) => v - Math.floor(v);
  const FONT = 'Fredoka, Baloo, "Arial Rounded MT Bold", Arial, sans-serif';
  const gold = std('#ffc83a', { metalness: 0.65, roughness: 0.28, emissive: '#6a4200', emissiveIntensity: 0.55 });
  const silver = std('#b9c0cc', { metalness: 0.45, roughness: 0.55 });
  const coinG = new THREE.CylinderGeometry(0.06, 0.06, 0.016, 20);

  // ---------- the rich room: red carpet, gold piles, coins drifting down ----------
  put(scene, box(2.1, 0.012, 3.6, 0.004), std('#b3202c', { roughness: 0.9 }), 0, 0.006, 0.2);
  for (const s of [-1, 1]) put(scene, box(0.07, 0.016, 3.6, 0.004), gold, s * 0.99, 0.008, 0.2);
  for (const [x, z, n] of [[-1.15, -0.2, 60], [1.15, -0.4, 70], [0.95, 0.5, 30]]) for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 0.34 * Math.sqrt(i / n); put(scene, coinG, gold, x + Math.cos(a) * r, 0.02 + (1 - r / 0.34) * 0.34 + (i % 3) * 0.008, z + Math.sin(a) * r).rotation.set(Math.sin(i) * 0.3, 0, Math.cos(i * 2) * 0.3); }
  const falling = Array.from({ length: 16 }, () => put(scene, coinG, gold));

  // ---------- table with everything ready ----------
  const TOP = 0.74, TZ = 0.92; H.table({ x: 0, y: TOP, z: TZ, w: 1.5, d: 0.48, dark: true });
  put(scene, box(1.52, 0.014, 0.03, 0.004), gold, 0, TOP - 0.02, TZ + 0.245);
  const label = (w, h, draw) => new THREE.MeshBasicMaterial({ map: tex(w, h, draw) });
  const tag = (word, x) => { const g0 = group(); const m = label(256, 96, (g, w, h) => { g.fillStyle = '#20222e'; g.fillRect(0, 0, w, h); g.fillStyle = '#d4d6e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${word.length > 4 ? 60 : 68}px ${FONT}`; g.fillText(word, w / 2, h / 2 + 4); }); put(g0, box(0.29, 0.11, 0.04, 0.012), std('#20222e'), x, TOP + 0.055, TZ + 0.215); put(g0, new THREE.PlaneGeometry(0.27, 0.1), m, x, TOP + 0.055, TZ + 0.237); return g0; };
  const XS = [-0.45, -0.15, 0.15, 0.45];
  const tags = ['LID', 'CRUST', 'PAPER', 'BITE'].map((w, i) => tag(w, XS[i]));

  // yogurt cup and lid (the lid faces +z: pink cream on the front)
  const cup = group(); { put(cup, new THREE.CylinderGeometry(0.12, 0.095, 0.22, 32), std('#ffffff', { roughness: 0.3 })); put(cup, new THREE.CylinderGeometry(0.117, 0.107, 0.1, 32), std('#ff4f87', { roughness: 0.4 })); for (const s of [-1, 0, 1]) put(cup, new THREE.SphereGeometry(0.022, 12, 10), std('#d81f3f'), s * 0.045, s ? -0.015 : 0.02, 0.11); put(cup, new THREE.CylinderGeometry(0.108, 0.108, 0.012, 32), std('#ff9ec0', { roughness: 0.25 }), 0, 0.11, 0); }
  const cream = std('#f26a9e', { roughness: 0.4, emissive: '#5a1030', emissiveIntensity: 0.25 }), white = std('#d9b8c6', { roughness: 0.65 });
  const lid = group(); const drip = []; {
    put(lid, new THREE.CylinderGeometry(0.135, 0.135, 0.012, 36), silver).rotation.x = Math.PI / 2;
    put(lid, box(0.07, 0.06, 0.012, 0.004), silver, 0, 0.15, 0);
    for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = 0.092 * Math.sqrt(i / 16); put(lid, new THREE.SphereGeometry(0.038, 14, 10), cream, Math.cos(a) * r, Math.sin(a) * r, 0.012).scale.z = 0.55; }
    for (let i = 0; i < 26; i++) { const u = i / 26, a = u * 11; put(lid, new THREE.SphereGeometry(0.013, 8, 6), white, Math.cos(a) * u * 0.085, Math.sin(a) * u * 0.085, 0.036); }
    for (const x of [-0.05, 0.045]) { const d = put(lid, new THREE.SphereGeometry(0.022, 12, 10), cream, x, -0.11, 0.02); drip.push(d); }
  }
  const drop = put(scene, new THREE.SphereGeometry(0.018, 10, 8), cream);

  // bread with four crusts
  const bread = group(); const crusts = []; let mid; {
    mid = put(bread, box(0.17, 0.17, 0.06, 0.02), std('#ffe9b4', { roughness: 0.85 }));
    const cm = std('#b0621f', { roughness: 0.7 });
    for (const [x, y, w, h] of [[0, 0.11, 0.27, 0.05], [0.11, 0, 0.05, 0.17], [0, -0.11, 0.27, 0.05], [-0.11, 0, 0.05, 0.17]]) { const c = put(bread, box(w, h, 0.068, 0.018), cm, x, y, 0); c.home = V(x, y, 0); crusts.push(c); }
  }
  const loose = crusts.map((c) => { const m = put(scene, c.geometry, c.material); m.visible = false; return m; });
  const knife = group(); put(knife, box(0.045, 0.2, 0.014, 0.006), silver, 0, 0.09, 0); put(knife, box(0.052, 0.1, 0.035, 0.012), gold, 0, -0.05, 0);

  // paper roll, drop of juice, mountain of paper
  const paper = std('#ffffff', { roughness: 0.95, emissive: '#404048', emissiveIntensity: 0.4 });
  const roll = group(); const rollBody = group(roll); put(rollBody, new THREE.CylinderGeometry(0.11, 0.11, 0.24, 32), paper); put(rollBody, new THREE.CylinderGeometry(0.04, 0.04, 0.244, 20), std('#b88a54'));
  for (const y of [-0.04, 0.04]) put(rollBody, new THREE.TorusGeometry(0.111, 0.004, 6, 32), std('#9cc4ff'), 0, y, 0).rotation.x = Math.PI / 2;
  const juice = put(scene, new THREE.SphereGeometry(0.055, 20, 14), std('#ff9a12', { roughness: 0.08, emissive: '#c25a00', emissiveIntensity: 0.6 })); juice.scale.y = 0.45;
  const DROP = V(0.06, TOP + 0.018, TZ + 0.06);
  const sheets = Array.from({ length: 70 }, (_, i) => { const m = put(scene, box(0.17, 0.028, 0.13, 0.008), paper); const a = i * 2.39996, k = i / 70, r = (0.24 - k * 0.2) * Math.sqrt(fr(i * 0.618) * 0.8 + 0.2); m.home = V(DROP.x + Math.cos(a) * r, TOP + 0.02 + k * 0.4, DROP.z - 0.02 + Math.sin(a) * r * 0.5); m.rotation.set(Math.sin(i * 3) * 0.25, a, Math.cos(i * 5) * 0.3); return m; });
  const ribbon = put(scene, box(0.13, 1, 0.006, 0.002), paper);
  const ball = group(); for (let i = 0; i < 22; i++) { const a = i * 2.39996, y = 1 - (i / 21) * 2, r = Math.sqrt(1 - y * y); put(ball, new THREE.IcosahedronGeometry(0.1, 0), paper, Math.cos(a) * r * 0.13, y * 0.13, Math.sin(a) * r * 0.13).rotation.set(i, i * 2, 0); }

  // donut, whole and bitten
  const donut = group(); const whole = group(donut), bitten = group(donut);
  for (const [g, arc] of [[whole, Math.PI * 2], [bitten, Math.PI * 1.55]]) {
    const d = group(g); d.rotation.z = arc < 6 ? 0.95 : 0;
    put(d, new THREE.TorusGeometry(0.12, 0.066, 18, 40, arc), std('#d99a52')); put(d, new THREE.TorusGeometry(0.12, 0.062, 18, 40, arc), std('#ff5fa8', { roughness: 0.3 }), 0, 0, 0.018);
    if (arc < 6) for (const a of [0, arc]) put(d, new THREE.SphereGeometry(0.062, 14, 10), std('#ffdca0'), Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.004).scale.set(1, 0.55, 1);
    for (let i = 0; i < 30; i++) { const a = (i / 30) * (arc - 0.2) + 0.1, r = 0.12 + Math.sin(i * 7) * 0.03; const s = put(d, box(0.026, 0.009, 0.009, 0.003), std(['#ffffff', '#ffd23c', '#46c8ff', '#7ae04a'][i % 4]), Math.cos(a) * r, Math.sin(a) * r, 0.08); s.rotation.z = i * 2.1; }
  }

  // the money bag on its pedestal (planted)
  const PX = 0.66, PZ = 0.06, PH = 1.2;
  put(scene, new THREE.CylinderGeometry(0.19, 0.15, 0.07, 28), gold, PX, PH - 0.035, PZ); put(scene, new THREE.CylinderGeometry(0.06, 0.08, PH - 0.12, 20), std('#f4efe4', { roughness: 0.4 }), PX, (PH - 0.12) / 2 + 0.05, PZ); put(scene, new THREE.CylinderGeometry(0.17, 0.19, 0.06, 28), gold, PX, 0.03, PZ);
  const sack = group(); { const burlap = std('#d9a648', { roughness: 0.85 });
    put(sack, new THREE.LatheGeometry([[0.001, 0], [0.12, 0.005], [0.165, 0.07], [0.16, 0.15], [0.11, 0.23], [0.055, 0.28], [0.05, 0.3], [0.095, 0.36]].map(([x, y]) => new THREE.Vector2(x, y)), 32), burlap);
    put(sack, new THREE.TorusGeometry(0.057, 0.018, 8, 24), std('#c22a2a'), 0, 0.285, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 9; i++) put(sack, coinG, gold, Math.cos(i * 2.4) * 0.05, 0.34 + (i % 3) * 0.018, Math.sin(i * 2.4) * 0.05).rotation.set(Math.sin(i), 0, Math.cos(i));
    const s = tex(128, 128, (g) => { g.fillStyle = '#1f6a2c'; g.font = `900 112px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 64, 70); });
    put(sack, new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshBasicMaterial({ map: s, transparent: true }), 0, 0.11, 0.172); }

  // Hussly's silver tray and the red velvet cushion with its price (a money bag)
  const tray = group(); put(tray, new THREE.CylinderGeometry(0.27, 0.25, 0.028, 36), silver); put(tray, new THREE.TorusGeometry(0.265, 0.014, 8, 40), gold, 0, 0.016, 0).rotation.x = Math.PI / 2;
  const cush = group(); { const red = std('#d21f36', { roughness: 0.8 }); put(cush, box(0.36, 0.09, 0.26, 0.045), red, 0, 0.045, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) put(cush, new THREE.SphereGeometry(0.028, 12, 10), gold, a * 0.17, 0.05, b * 0.12); }
  const price = group(); { const m = label(192, 128, (g, w, h) => { g.fillStyle = '#20222e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b24a'; g.beginPath(); g.arc(96, 82, 36, 0, 7); g.fill(); g.beginPath(); g.moveTo(78, 52); g.lineTo(62, 14); g.lineTo(130, 14); g.lineTo(114, 52); g.fill(); g.fillStyle = '#e8352c'; g.fillRect(74, 44, 44, 11); g.fillStyle = '#14481e'; g.font = `900 54px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 96, 86); });
    put(price, box(0.23, 0.16, 0.03, 0.01), gold); put(price, new THREE.PlaneGeometry(0.21, 0.14), m, 0, 0, 0.017); }
  const coin = put(scene, new THREE.CylinderGeometry(0.125, 0.125, 0.03, 32), gold);
  put(coin, new THREE.TorusGeometry(0.085, 0.012, 8, 28), std('#a86a00', { metalness: 0.5, roughness: 0.4 }), 0, 0.017, 0).rotation.x = Math.PI / 2;

  const spray = Array.from({ length: 16 }, () => put(scene, coinG, gold));

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // marks, one step each
  const dot = (col, x, y, r, o = {}) => { const m = put(pal.parts.head, new THREE.SphereGeometry(r, 14, 10), std(col, o), x, y, 0.65); m.scale.z = 0.35; m.castShadow = false; return m; };
  const crumbFace = [[-0.34, -0.36, 0.055], [-0.22, -0.43, 0.035], [0.32, -0.38, 0.045], [-0.43, -0.26, 0.032]].map(([x, y, r]) => dot('#c4802e', x, y, r));
  const icing = [dot('#ff5fa8', -0.45, -0.2, 0.11, { roughness: 0.3 }), dot('#ff5fa8', -0.34, -0.3, 0.06)];
  const nose = [dot('#ff86b4', 0.02, -0.06, 0.1, { emissive: '#8a2050', emissiveIntensity: 0.4 }), dot('#ff86b4', 0.4, -0.3, 0.07, { emissive: '#8a2050', emissiveIntensity: 0.4 })]; nose[0].position.z = 0.69;

  const crumbs = H.bits(28, '#e0a050', 0.018), bitsD = H.bits(22, '#ff7fb5', 0.018), shine = H.sparkles(12), puff = H.puffs(14, '#ffffff');
  const ht = tex(128, 128, (c) => { c.fillStyle = '#ff3b6b'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-20, 56, 22, -4, 64, 40); c.bezierCurveTo(106, -4, 148, 56, 64, 112); c.fill(); });
  const hearts = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, transparent: true, depthWrite: false })); scene.add(s); return s; });

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, a, b, u, kicks = []) => { const p = a[0].map((v, i) => lerp(v, b[0][i], u)), l = a[1].map((v, i) => lerp(v, b[1][i], u)); const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const close = (t, p, t0, t1, d = 1.5) => cam(t, [[p.x + 0.06, p.y + 0.08, p.z + d + 0.12], [p.x, p.y, p.z]], [[p.x + 0.03, p.y + 0.05, p.z + d - 0.1], [p.x, p.y, p.z]], seg(t, t0, t1));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); if (a.contactShadow) a.contactShadow.visible = true; };
  const walk = (a, t) => { const s = Math.sin(t * 13); a.joints.leftLeg.rotation.x = s * 0.55; a.joints.rightLeg.rotation.x = -s * 0.55; a.root.position.y = Math.abs(Math.cos(t * 13)) * 0.035; };
  const low = (a, side) => V(a.root.position.x + (side === 'left' ? 0.42 : -0.42), 0.62, a.root.position.z + 0.08);
  const front = (h, dy = 0.05, dz = 0.14) => h.clone().add(V(0, dy, dz));
  const arc = (a, b, u, h) => { const p = a.clone().lerp(b, u); p.y += Math.sin(Math.PI * u) * h; return p; };

  const MAIN = [[-0.08, 1.68, 4.65], [-0.08, 1.37, 0.3]], NEAR = [[-0.04, 1.68, 4.4], [-0.04, 1.42, 0.3]], WIDE = [[-0.1, 1.76, 5.3], [-0.1, 1.33, 0.3]], FACE = [[-0.03, 1.72, 4.3], [-0.03, 1.42, 0.3]];
  const HOME = { cup: V(XS[0], TOP + 0.11, TZ), bread: V(XS[1], TOP + 0.17, TZ - 0.04), roll: V(XS[2], TOP + 0.13, TZ - 0.04), donut: V(XS[3], TOP + 0.19, TZ - 0.04) };

  function update(t) {
    [cup, lid, drop, bread, knife, roll, juice, ribbon, ball, donut, cush, price, coin, ...spray, ...loose, ...sheets, ...crumbFace, ...icing, ...nose, ...hearts].forEach((o) => { o.visible = false; });
    [cup, lid, bread, knife, roll, ball, donut, cush, price, coin, sack].forEach((o) => { o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
    crusts.forEach((c) => { c.visible = true; }); rollBody.rotation.set(0, 0, 0);
    pal.hat.position.set(0, 0.5, -0.04);
    // the row on the table: one less after each step
    if (t < 0) cup.visible = true;
    if (t < 7.35) { bread.visible = true; bread.position.copy(HOME.bread); bread.rotation.x = -0.12; }
    if (t < 14.55) { roll.visible = true; roll.position.copy(HOME.roll); }
    if (t < 22.1) { donut.visible = true; donut.position.copy(HOME.donut); }
    whole.visible = true; bitten.visible = false;
    [3.85, 7.35, 14.55, 22.1].forEach((t1, i) => { tags[i].visible = t < t1; });
    sack.visible = true; sack.position.set(PX, PH, PZ);

    // ---------- Hussly with the silver tray ----------
    const go = E(t, 28.45, 29.8);
    stand(hero, lerp(-0.74, -0.72, go), lerp(-0.75, 0.22, go), lerp(0.3, 0.42, go)); if (go > 0 && go < 1) walk(hero, t * 0.8); hero.applyIdleBreathing(t, 3);
    const hx = hero.root.position.x, hz = hero.root.position.z;
    // little dip each time something lands
    let dip = 0; for (const t0 of [4.6, 11.8, 20.6, 26.65, 33.2]) dip += Math.sin(Math.PI * seg(t, t0, t0 + 0.3)) * 0.07;
    const th = H.reach(hero, 'left', V(lerp(hx + 0.22, hx + 0.1, go), lerp(1.16, 0.88, go) - dip, lerp(hz + 0.45, hz + 0.3, go)));
    tray.position.set(th.x - 0.04, th.y + 0.12, th.z + 0.1); tray.rotation.set(0.08, 0, 0);
    const slot = (x, y, z) => V(tray.position.x + x, tray.position.y + y, tray.position.z + z);
    // the red cushion is in his other hand from the start
    if (t < 28.4) { const h = H.reach(hero, 'right', V(hx - 0.34, 0.95, hz + 0.2)); cush.visible = true; cush.position.set(h.x + 0.1, h.y + 0.04, h.z + 0.12); }

    // ---------- the farmer ----------
    const aside = E(t, 29.1, 29.8), px = lerp(0, 0.24, aside);
    stand(pal, px, 0.2, 0); if (aside > 0 && aside < 1) walk(pal, t);
    const J = pal.joints;
    const R = (v) => H.reach(pal, 'right', v), L = (v) => H.reach(pal, 'left', v);

    // lid lands on the tray and stays until Hussly serves it
    const lidTray = slot(-0.08, 0.07, 0.06);
    if (t >= 4.6 && t < 28.6) { lid.visible = true; lid.position.copy(lidTray); lid.rotation.set(-1.15, 0, 0.3); }
    // crusts, paper, donut also pile up
    if (t >= 11.8) loose.forEach((c, i) => { c.visible = true; c.position.copy(slot(0.06 + (i % 2) * 0.07, 0.04 + i * 0.025, -0.1 + i * 0.03)); c.rotation.set(Math.PI / 2, 0, i * 1.3); });
    if (t >= 20.6) { ball.visible = true; ball.position.copy(slot(-0.06, 0.15, -0.09)); ball.scale.setScalar(0.72); }
    if (t >= 26.65) { donut.visible = true; whole.visible = false; bitten.visible = true; donut.position.copy(slot(0.12, 0.09, 0.08)); donut.rotation.set(-1.0, 0, 0.4); }

    if (t < 7.2) { // ================= 1: the lid
      const peel = ease.back(seg(t, -0.25, 0.45), 1.1);
      const flickW = E(t, 3.45, 3.75), flick = E(t, 3.75, 3.95);
      const cupAt = V(0.27, 1.24, 0.7);
      const lh = L(cupAt.clone().add(V(0.03, -0.02, -0.14))); cup.visible = true; cup.position.copy(front(lh, 0.02, 0.14));
      const beside = V(-0.46, 1.52, 0.55);
      const hand = V(-0.05, 1.18, 0.62).lerp(beside, E(t, 0.15, 0.6)).lerp(V(-0.5, 1.72, 0.35), flickW).lerp(V(-0.66, 1.6, -0.1), flick).lerp(low(pal, 'right'), E(t, 4.15, 4.55));
      const rh = R(hand);
      const held = front(rh, 0.1, 0.16);
      if (t < 3.85) { lid.visible = true; lid.position.copy(cup.position).add(V(0, 0.14, 0)).lerp(held, Math.min(1, peel)); lid.rotation.x = Math.PI / 2 * (1 - Math.min(1, peel)) * 0.8; lid.rotation.z = Math.sin(t * 5) * 0.04; }
      else if (t < 4.6) { const u = seg(t, 3.85, 4.6); const a = front(H.hand(pal, 'right'), 0.1, 0.16); R(V(-0.66, 1.6, -0.1)); const from = front(H.hand(pal, 'right'), 0.1, 0.16); R(hand); lid.visible = true; lid.position.copy(arc(from, lidTray, u, 0.55)); lid.rotation.set(-1.15 + (1 - u) * 9, 0, 0.3); }
      drip.forEach((d, i) => { const k = seg(t, 1.0 + i * 0.5, 3.4); d.position.y = -0.11 - k * 0.04; d.scale.set(1, 1 + k * 1.6, 1); });
      if (t > 2.45 && t < 3.3) { const u = seg(t, 2.45, 3.1); drop.visible = true; drop.position.copy(lid.position).add(V(-0.05, -0.17 - u * u * 0.4, 0.03)); drop.scale.set(1, 1.8, 1); }
      mood(t, t < 3.4 ? 'smug' : t < 4.6 ? 'blank' : 'smug');
      J.head.rotation.z = -0.1 * E(t, 3.4, 3.8); J.head.rotation.x = -0.12 * E(t, 3.4, 3.8);
      if (t >= 4.7) { J.head.rotation.x = -0.14 + Math.sin(t * 18) * 0.04; }
      if (t < 1.95) cam(t, NEAR, FACE, seg(t, 0, 1.9));
      else if (t < 3.35) close(t, lid.position, 1.95, 3.35, 1.45);
      else cam(t, MAIN, MAIN, 0);
    } else if (t < 14.4) { // ================= 2: the crusts
      const up = E(t, 7.3, 7.85);
      const beside = V(-0.34, 1.42, 0.68);
      const lh = L(V(0.42, 0.62, 0.3));
      const mid2 = E(t, 8.8, 9.15) * (1 - E(t, 11.0, 11.1));
      const rh = R(low(pal, 'right').lerp(V(XS[1] - 0.05, 0.95, 0.75), E(t, 7.2, 7.4)).lerp(beside, up).lerp(V(-0.2, 1.2, 0.84), mid2));
      const held = front(rh, 0.12, 0.17);
      const eat = E(t, 11.9, 12.2) * (1 - E(t, 12.45, 12.75));
      if (t >= 7.35) { bread.visible = true; bread.position.copy(HOME.bread).lerp(held, up); }
      const CUT = [9.4, 9.8, 10.2, 10.6];
      CUT.forEach((t0, i) => { if (t < t0) return; const c = crusts[i]; c.visible = false; const l = loose[i];
        const a = bread.position.clone().add(c.home), fallTo = bread.position.clone().add(V([-0.14, 0.2, 0.12, -0.19][i], [-0.27, -0.23, -0.34, -0.33][i], 0.07));
        l.visible = true;
        if (t < 11.1) { const u = ease.out(seg(t, t0, t0 + 0.3)); l.position.copy(a).lerp(fallTo, u); l.rotation.set(0, 0, u * (i % 2 ? 0.7 : -0.7)); }
        else if (t < 11.8) { const u = seg(t, 11.1 + i * 0.03, 11.71 + i * 0.03); l.position.copy(arc(fallTo, slot(0.06 + (i % 2) * 0.07, 0.04 + i * 0.025, -0.1 + i * 0.03), u, 0.5)); l.rotation.set(Math.PI / 2 * u, 0, u * 8 + i * 1.3); }
      });
      // golden knife in the other hand
      if (t >= 9.05 && t < 11.0) {
        const P = [[0.0, 0.11], [0.11, 0.0], [0.0, -0.11], [-0.11, 0.0]]; let k = 0; CUT.forEach((t0, i) => { if (t >= t0 - 0.25) k = i; });
        const prev = P[Math.max(0, k - 1)], m = E(t, CUT[k] - 0.25, CUT[k]), x = lerp(prev[0], P[k][0], m), y = lerp(prev[1], P[k][1], m);
        const tip = bread.position.clone().add(V(x, y, 0.08));
        const h = front(L(bread.position.clone().add(V(0.3, -0.08 + y * 0.4, -0.04))), 0.02, 0.15), d = tip.sub(h);
        knife.visible = true; knife.position.copy(h).addScaledVector(d.clone().normalize(), 0.11); knife.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); knife.scale.set(1, Math.min(1.5, (d.length() - 0.11) / 0.18), 1);
      }
      if (t >= 11.85 && t < 12.2) { const mo = H.mouthOf(pal); const target = V(-0.2, mo.y - 0.2, 0.72); const h = R(beside.clone().lerp(target, eat)); bread.position.copy(front(h, 0.12, 0.17)).lerp(V(mo.x - 0.03, mo.y - 0.02, mo.z + 0.08), eat); }
      if (t >= 12.2) { bread.visible = false; const mo = H.mouthOf(pal); R(V(-0.2, mo.y - 0.2, 0.72).lerp(low(pal, 'right'), E(t, 12.25, 12.65))); crumbFace.forEach((c) => { c.visible = true; }); crumbs.burst(t - 12.2, mo.x, mo.y - 0.04, mo.z + 0.08, 0.3, TOP); } else crumbs.burst(-1, 0, 0, 0, 0);
      mood(t, t < 9.1 ? 'smug' : t < 11.0 ? 'sus' : t < 11.85 ? 'smug' : t < 12.2 ? 'joy' : 'love');
      if (t > 12.5) J.head.rotation.z = Math.sin((t - 12.5) * 6) * 0.09;
      if (t < 9.05) cam(t, FACE, FACE, 0);
      else if (t < 11.0) cam(t, [[-0.14, 1.66, 3.55], [-0.14, 1.45, 0.84]], [[-0.14, 1.65, 3.4], [-0.14, 1.44, 0.84]], seg(t, 9.05, 11.0));
      else cam(t, MAIN, MAIN, 0);
    } else if (t < 22.0) { // ================= 3: the paper
      crumbs.burst(-1, 0, 0, 0, 0);
      const up = E(t, 14.5, 15.05);
      const beside = V(-0.38, 1.42, 0.66);
      const toPile = E(t, 16.55, 16.75);
      const rh = R(low(pal, 'right').lerp(V(XS[2] - 0.2, 0.95, 0.75), E(t, 14.4, 14.6)).lerp(beside, up).lerp(V(-0.34, 1.34, 0.7), toPile).lerp(low(pal, 'right'), E(t, 18.9, 19.2)));
      L(low(pal, 'left'));
      juice.visible = t >= 16.0 && t < 19.9; juice.position.copy(DROP);
      if (t < 19.2) { roll.visible = t >= 14.55; roll.position.copy(HOME.roll).lerp(front(rh, 0.1, 0.17), up); roll.rotation.z = 0.25 * up; if (t >= 17.1) { rollBody.rotation.y = -(t - 17.1) * 16; const k = 1 - 0.55 * seg(t, 17.1, 18.8); rollBody.scale.set(k, 1, k); } else rollBody.scale.set(1, 1, 1); }
      // the mountain of paper over one tiny drop
      const flat = E(t, 19.15, 19.35);
      if (t >= 17.15 && t < 19.5) sheets.forEach((s, i) => { const t0 = 17.15 + i * 0.022; if (t < t0) return; const u = ease.in(seg(t, t0, t0 + 0.22)); s.visible = true; s.position.copy(front(rh, 0.05, 0.1)).lerp(s.home, u); s.position.y -= (s.home.y - TOP) * 0.35 * flat; });
      if (t >= 17.1 && t < 18.85) { const a = roll.position.clone().add(V(0.05, -0.08, 0.05)), b = V(DROP.x, TOP + 0.04 + 0.4 * seg(t, 17.3, 18.8), DROP.z); const d = a.clone().sub(b); ribbon.visible = true; ribbon.position.copy(a).add(b).multiplyScalar(0.5); ribbon.scale.y = d.length(); ribbon.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
      // one gentle pat, then the whole mountain becomes a ball and flies away
      if (t >= 18.9 && t < 19.5) { const p = E(t, 18.9, 19.15) * (1 - 0.35 * E(t, 19.3, 19.5)); L(low(pal, 'left').lerp(V(DROP.x + 0.2, TOP + 0.36, DROP.z - 0.05), p)); }
      if (t >= 19.5) { L(V(0.18, 1.0, 0.75).lerp(V(-0.2, 1.75, 0.45), E(t, 19.55, 19.9)).lerp(low(pal, 'left'), E(t, 20.1, 20.5))); }
      if (t >= 19.5 && t < 20.6) { const start = V(DROP.x, TOP + 0.2, DROP.z), over = V(-0.3, 1.85, 0.4); ball.visible = true; ball.scale.setScalar(t < 19.9 ? 1.15 : lerp(1.15, 0.72, seg(t, 19.9, 20.6))); ball.position.copy(t < 19.9 ? start.lerp(over, E(t, 19.55, 19.9)) : arc(over, slot(-0.06, 0.15, -0.09), seg(t, 19.9, 20.6), 0.45)); ball.rotation.set(t * 7, t * 4, 0); }
      mood(t, t < 16.6 ? 'happy' : t < 17.1 ? 'worried' : t < 19.0 ? 'smug' : t < 20.4 ? 'sus' : 'joy');
      J.head.rotation.x = t > 16.6 && t < 19.3 ? 0.08 : t > 20.4 ? -0.12 : 0;
      if (t < 16.55) cam(t, FACE, FACE, 0);
      else if (t < 17.1) cam(t, [[0.1, 1.45, 2.35], [0.06, 0.82, 0.95]], [[0.1, 1.4, 2.2], [0.06, 0.82, 0.95]], seg(t, 16.55, 17.1));
      else if (t < 18.9) cam(t, [[0.0, 1.88, 4.4], [-0.02, 1.33, 0.7]], [[0.0, 1.85, 4.2], [-0.02, 1.31, 0.7]], seg(t, 17.1, 18.9));
      else cam(t, MAIN, MAIN, 0);
    } else if (t < 28.4) { // ================= 4: one bite
      crumbs.burst(-1, 0, 0, 0, 0);
      const up = E(t, 22.05, 22.55);
      const beside = V(-0.42, 1.46, 0.6);
      L(low(pal, 'left'));
      const mo0 = V(-0.02, 1.5, 0.75);
      const near = E(t, 23.95, 24.3) * (1 - E(t, 24.55, 24.95));
      const tossW = E(t, 25.45, 25.8), tossF = E(t, 25.8, 26.0);
      const hand = low(pal, 'right').lerp(V(XS[3] - 0.5, 0.95, 0.75), E(t, 22.0, 22.15)).lerp(beside, up).lerp(V(-0.34, 1.28, 0.74), near).lerp(V(-0.5, 1.72, 0.35), tossW).lerp(V(-0.66, 1.6, -0.1), tossF).lerp(low(pal, 'right'), E(t, 26.2, 26.6));
      const rh = R(hand); const mo = H.mouthOf(pal);
      if (t < 25.9) { donut.visible = t >= 22.1; donut.position.copy(HOME.donut).lerp(front(rh, 0.1, 0.17), up).lerp(V(mo.x - 0.11, mo.y - 0.02, mo.z + 0.1), near); whole.visible = t < 24.35; bitten.visible = t >= 24.35; }
      else if (t < 26.65) { R(V(-0.66, 1.6, -0.1)); const from = front(H.hand(pal, 'right'), 0.1, 0.17); R(hand); const u = seg(t, 25.9, 26.65); donut.visible = true; whole.visible = false; bitten.visible = true; donut.position.copy(arc(from, slot(0.12, 0.09, 0.08), u, 0.55)); donut.rotation.set(-1.0 - (1 - u) * 8, 0, 0.4); }
      if (t >= 24.35) icing.forEach((m) => { m.visible = true; });
      bitsD.burst(t - 24.35, mo.x - 0.08, mo.y - 0.04, mo.z + 0.1, 0.35, TOP);
      mood(t, t < 23.9 ? 'happy' : t < 24.35 ? 'joy' : t < 24.95 ? 'love' : t < 26.7 ? 'blank' : 'smug');
      if (t > 26.7) { J.head.rotation.x = -0.14 * E(t, 26.7, 27.1); L(low(pal, 'left').lerp(V(0.55, 1.05, 0.45), E(t, 26.8, 27.2))); R(low(pal, 'right').lerp(V(-0.55, 1.05, 0.45), E(t, 26.8, 27.2))); }
      if (t < 23.7) cam(t, FACE, FACE, 0);
      else if (t < 25.0) cam(t, [[-0.14, 1.66, 3.5], [-0.14, 1.48, 0.5]], [[-0.14, 1.66, 3.3], [-0.14, 1.48, 0.5]], seg(t, 23.7, 25.0), [[24.35, 0.03, 0.3]]);
      else cam(t, MAIN, MAIN, 0);
    } else { // ================= his own lid, for sale
      crumbs.burst(-1, 0, 0, 0, 0); bitsD.burst(-1, 0, 0, 0, 0);
      const place = E(t, 29.8, 30.4);
      const CUSH = V(-0.1, TOP, TZ);
      // Hussly: cushion with the lid in his right hand, then puts it on the table
      const handC = V(hx - 0.34, 0.95, hz + 0.2);
      let hh = H.reach(hero, 'right', handC.clone().lerp(V(CUSH.x - 0.22, TOP + 0.06, CUSH.z - 0.1), place).lerp(V(hx - 0.36, 0.66, hz + 0.15), E(t, 30.45, 30.95)));
      cush.visible = true;
      cush.position.set(hh.x + 0.1, hh.y + 0.04, hh.z + 0.12).lerp(CUSH, E(t, 29.95, 30.4));
      const onCush = V(cush.position.x, cush.position.y + 0.23, cush.position.z);
      if (t >= 28.6 && t < 33.5) { lid.visible = true; lid.position.copy(onCush); lid.rotation.set(-0.18, 0, 0); if (t < 29.0) { const u = E(t, 28.6, 29.0); lid.position.copy(lidTray).lerp(onCush, u); lid.position.y += Math.sin(Math.PI * u) * 0.25; lid.rotation.x = lerp(-1.15, -0.18, u); } }
      drip.forEach((d, i) => { const k = seg(t, 30.4, 32.6); d.position.y = -0.11 - k * 0.02; d.scale.set(1, 1 + k * 0.9, 1); });
      price.visible = t >= 30.4; price.position.set(CUSH.x + 0.31, TOP + 0.09 + (1 - ease.back(seg(t, 30.4, 30.7), 1.6)) * 0.3, TZ + 0.06); price.rotation.y = -0.15;
      if (t >= 30.3 && t < 33.5) shine.update(t, onCush.x, onCush.y, onCush.z + 0.05, 0.28, 1); else shine.update(t, 0, -9, 0, 0.1, 0);
      hero.joints.head.rotation.y = 0.35 * E(t, 30.8, 31.2) * (1 - E(t, 35.3, 35.6));

      // the farmer: no... no... take my money
      let rt = low(pal, 'right'), lt = low(pal, 'left');
      const turn = E(t, 31.75, 32.0) * (1 - E(t, 32.45, 32.7));
      J.head.rotation.y = 0.65 * turn; J.head.rotation.x = -0.12 * turn + 0.12 * E(t, 30.5, 30.8) * (1 - E(t, 31.6, 31.8)) + 0.12 * E(t, 32.55, 32.8) * (1 - E(t, 33.0, 33.2));
      if (t >= 31.95 && t < 32.5) { J.head.rotation.y += Math.sin((t - 31.95) * 26) * 0.14; }
      // grab the bag, onto the tray
      const grab = E(t, 32.65, 32.85), give = seg(t, 32.85, 33.2);
      const sackTray = slot(-0.02, 0.03, 0.02);
      if (t >= 32.65 && t < 33.4) lt = low(pal, 'left').lerp(V(PX - 0.02, PH + 0.18, PZ + 0.1), grab).lerp(V(-0.25, 1.5, 0.6), E(t, 32.85, 33.15)).lerp(low(pal, 'left'), E(t, 33.2, 33.4));
      if (t >= 32.85) { sack.position.copy(arc(V(PX, PH, PZ), sackTray, give, 0.75)); sack.rotation.z = Math.sin(Math.PI * give) * 0.5; }
      // lick!
      const take = E(t, 33.45, 33.8), mo = H.mouthOf(pal);
      const lick = E(t, 33.8, 34.0) * (1 - E(t, 34.25, 34.5));
      if (t >= 33.45) {
        rt = low(pal, 'right').lerp(V(-0.14, 1.34, 0.72), take).lerp(V(-0.02, 1.32, 0.76), lick).lerp(V(-0.06, 1.0, 0.72), E(t, 35.1, 35.5));
        const h = R(rt); lid.visible = true; lid.position.copy(onCush).lerp(front(h, 0.1, 0.17), take).lerp(V(mo.x - 0.02, mo.y + 0.0, mo.z + 0.1), lick); lid.rotation.set(0, 0, lick * Math.sin(t * 22) * 0.25);
      } else R(rt);
      L(lt);
      if (t >= 34.0) nose.forEach((m) => { m.visible = true; });
      mood(t, t < 29.2 ? 'smug' : t < 30.45 ? 'sus' : t < 31.6 ? 'shock' : t < 32.5 ? 'angry' : t < 32.65 ? 'love' : t < 33.45 ? 'cry' : t < 34.0 ? 'joy' : t < 36.5 ? 'love' : 'shock');
      if (t > 34.4 && t < 36.4) J.head.rotation.z = Math.sin((t - 34.4) * 4) * 0.1;
      if (t > 34.3 && t < 36.4) hearts.forEach((s, i) => { const u = (t - 34.3 - i * 0.18) / 1.2; s.visible = u > 0 && u < 1; if (!s.visible) return; s.position.set(px + (i % 2 ? 0.45 : -0.55) + Math.sin(i * 2.4 + u * 3) * 0.08, 1.55 + u * 0.55, 0.6); s.scale.setScalar(0.1 * Math.sin(Math.PI * u) + 0.03); });
      // Hussly, the rich one now: takes a coin and throws it away without looking
      if (t >= 35.2) {
        const pick = E(t, 35.25, 35.6), up = E(t, 35.65, 35.95), fl = E(t, 36.0, 36.2);
        const rest = V(hx - 0.36, 0.66, hz + 0.15);
        hh = H.reach(hero, 'right', rest.clone().lerp(V(tray.position.x - 0.2, tray.position.y + 0.3, tray.position.z), pick).lerp(V(hx - 0.42, 1.75, hz + 0.45), up).lerp(V(hx - 0.35, 1.9, hz - 0.1), fl));
        if (t >= 35.55) { coin.visible = true; if (t < 36.15) coin.position.copy(front(hh, 0.1, 0.18)); else { const u = seg(t, 36.15, 37.6); coin.position.copy(arc(front(hh, 0.1, 0.18), V(-1.15, 0.2, -0.3), u, 0.75)); } coin.rotation.set(Math.PI / 2 + (t > 36.15 ? (t - 36.15) * 14 : 0), 0, 0); if (t < 36.15) shine.update(t, coin.position.x, coin.position.y, coin.position.z + 0.05, 0.24, 1); }
        // ...and a whole spray of coins goes after it
        spray.forEach((c, i) => { const u = (t - 36.2 - i * 0.055) / 1.15; if (u < 0 || u > 1) return; c.visible = true; c.position.copy(arc(V(hx - 0.34, 1.82, hz + 0.3), V(-1.3 + fr(i * 0.618) * 1.2, 0.1, -0.5 + fr(i * 0.414) * 0.9), u, 0.55 + fr(i * 0.732) * 0.55)); c.scale.setScalar(1.25); c.rotation.set(t * 11 + i, 0, t * 7 + i * 2); });
        pal.hat.position.y = 0.5 + Math.sin(Math.PI * seg(t, 36.55, 37.05)) * 0.4;
        if (t > 36.4) J.head.rotation.y = -0.4 * E(t, 36.4, 36.65);
      }
      if (t < 30.45) cam(t, MAIN, WIDE, E(t, 28.4, 29.4));
      else if (t < 31.6) cam(t, [[0.04, 1.75, 4.45], [0.02, 1.34, 0.7]], [[0.04, 1.73, 4.25], [0.02, 1.33, 0.7]], seg(t, 30.45, 31.6));
      else if (t < 33.6) cam(t, WIDE, WIDE, 0, [[33.2, 0.03, 0.3]]);
      else if (t < 35.2) cam(t, [[0.04, 1.66, 3.75], [0.04, 1.42, 0.3]], [[0.06, 1.66, 3.55], [0.06, 1.43, 0.3]], seg(t, 33.6, 35.2));
      else cam(t, WIDE, [[-0.34, 1.84, 5.9], [-0.34, 1.33, 0.3]], E(t, 35.0, 35.6));
    }
    falling.forEach((c, i) => { const u = fr(t * (0.16 + fr(i * 0.37) * 0.08) + i * 0.618); c.position.set(fr(i * 0.7548) * 3.2 - 1.6, 3.0 - u * 3.0, -1.55 - fr(i * 0.5698) * 0.5); c.rotation.set(t * 3 + i, t * 2 + i * 2, 0); });
    const burstAt = t >= 20.6 && t < 21.1 ? 20.6 : null;
    puff.update(t, tray.position.x, tray.position.y + 0.1, tray.position.z + 0.1, burstAt ? 1 - seg(t, 20.6, 21.1) : 0, 0.3, 0.1, 0.12);
    if (t < 28.4) shine.update(t, PX, PH + 0.3, PZ + 0.1, 0.24, t < 3.4 ? 0.9 : 0);
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.45, 0.95], exposure: 1.06 };
}
