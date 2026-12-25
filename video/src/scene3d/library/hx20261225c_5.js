// "Ice bath 1s 1m 10m 1h": four sand timers stand ready on the bath board, the farmer says each time and sits down in the ice.
// Planted: Hussly sits beside with a warm lemonade (no ice). Last: the farmer is one big ice block, Hussly flicks a cube off him into his glass.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  H.yard();
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; }); // Hussly sits close: his red hair light must not paint the farmer's cheek
  const FX = -0.14, WY = 0.54, SIT = -0.36;

  // ---------- tub, water, ice ----------
  const tubM = H.std('#d62f2a', { roughness: 0.55, side: THREE.DoubleSide }), rimM = H.std('#e8c98f', { roughness: 0.75 });
  const tub = H.group(); tub.position.x = FX;
  H.put(tub, new THREE.LatheGeometry([[0.001, 0.012], [0.6, 0.012], [0.64, 0.05], [0.71, 0.61], [0.66, 0.62], [0.59, 0.07], [0.001, 0.06]].map(([x, y]) => new THREE.Vector2(x, y)), 56), tubM);
  for (const [r, y, th] of [[0.695, 0.625, 0.038], [0.668, 0.26, 0.022]]) H.put(tub, new THREE.TorusGeometry(r, th, 12, 56), rimM, 0, y, 0).rotation.x = Math.PI / 2;
  const water = H.put(tub, new THREE.CircleGeometry(0.645, 48), H.std('#3fc4ee', { roughness: 0.15, transparent: true, opacity: 0.8 }), 0, WY, 0); water.rotation.x = -Math.PI / 2; water.castShadow = false;
  const iceM = H.std('#dff6ff', { roughness: 0.3, metalness: 0.0, transparent: true, opacity: 0.88, emissive: '#7fc9ee', emissiveIntensity: 0.1 });
  const cubes = Array.from({ length: 17 }, (_, i) => { const a = i / 17 * 6.283 + 0.2, r = 0.5 + 0.07 * Math.sin(i * 7); const c = H.put(tub, H.box(0.13, 0.11, 0.13, 0.025), iceM, Math.cos(a) * r, WY + 0.02, Math.sin(a) * r * (Math.sin(a) > 0.3 ? 0.62 : 1)); c.rotation.set(Math.sin(i) * 0.3, i * 1.3, Math.cos(i * 2) * 0.3); return c; });

  // heaped ice above the rim, spilled cubes on the grass, a snowflake on the tub
  [[0.5, 0.63, 0.14], [0.55, 0.67, -0.1], [0.45, 0.76, 0.0], [0.45, 0.65, 0.3], [0.36, 0.63, -0.38], [0.5, 0.6, -0.27]].forEach(([x, y, z], i) => { for (const q of [-1, 1]) { const c = H.put(tub, H.box(0.18, 0.16, 0.18, 0.03), iceM, q * x, y + (q > 0 ? 0.01 : 0), z); c.rotation.set(0.3 * Math.sin(i + q), i * 1.1 + q, 0.35 * Math.cos(i * 2 + q)); } });
  [[-0.46, 0.93], [-0.27, 1.02], [0.3, 0.98], [0.47, 0.86]].forEach(([x, z], i) => { H.put(tub, H.box(0.14, 0.12, 0.14, 0.025), iceM, x, 0.07, z).rotation.y = i * 0.9; });
  const flake = H.tex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 17; g.lineCap = 'round'; g.translate(128, 128); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -110); g.moveTo(0, -62); g.lineTo(-30, -90); g.moveTo(0, -62); g.lineTo(30, -90); g.stroke(); } });
  H.put(tub, new THREE.CylinderGeometry(0.71, 0.676, 0.3, 24, 1, true, -0.215, 0.43), new THREE.MeshStandardMaterial({ map: flake, transparent: true, roughness: 0.5, emissive: '#ffffff', emissiveMap: flake, emissiveIntensity: 0.15 }), 0, 0.43, 0).castShadow = false;

  // ---------- bath board with four sand timers ----------
  const BY = 0.705, BZ = 0.56;
  H.put(tub, H.box(1.16, 0.055, 0.34, 0.02), H.mats.wood, 0, BY - 0.028, BZ + 0.02);
  const NAMES = ['1s', '1m', '10m', '1h'], X = [-0.42, -0.14, 0.14, 0.42], SAND = ['#ffd23c', '#7be06a', '#ff9a2e', '#b56bff'];
  const glassM = new THREE.MeshStandardMaterial({ color: '#eaf8ff', transparent: true, opacity: 0.45, roughness: 0.08 });
  const timer = (col) => { const g = H.group(); for (const y of [-0.105, 0.105]) H.put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.028, 24), H.mats.darkWood, 0, y, 0); for (const s of [-1, 1]) H.put(g, new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8), H.mats.darkWood, s * 0.058, 0, 0); H.put(g, new THREE.ConeGeometry(0.05, 0.09, 20), glassM, 0, -0.047, 0); H.put(g, new THREE.ConeGeometry(0.05, 0.09, 20), glassM, 0, 0.047, 0).rotation.x = Math.PI; const sm = H.std(col, { emissive: col, emissiveIntensity: 0.35 }); H.put(g, new THREE.ConeGeometry(0.043, 0.055, 20), sm, 0, -0.063, 0); H.put(g, new THREE.ConeGeometry(0.026, 0.035, 16), sm, 0, 0.028, 0).rotation.x = Math.PI; return g; };
  const timers = NAMES.map((n, i) => { const lt = H.tex(160, 96, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e2'; c.font = '900 66px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, h / 2 + 4); });
    const b = H.put(tub, H.box(0.24, 0.125, 0.05, 0.015), H.std('#2a2624'), X[i], BY - 0.04, BZ + 0.2); b.name = n;
    const l = H.put(tub, new THREE.PlaneGeometry(0.2, 0.11), new THREE.MeshBasicMaterial({ map: lt, color: '#e6e0d4' }), X[i], BY - 0.04, BZ + 0.227); l.castShadow = false; return timer(SAND[i]); });

  // ---------- garden colour ----------
  const flower = (x, z, col, k = 1) => { const g = H.group(); g.position.set(x, 0, z); g.scale.setScalar(k); H.put(g, new THREE.CylinderGeometry(0.014, 0.018, 0.3, 8), H.std('#3f8f46'), 0, 0.15, 0); for (let i = 0; i < 6; i++) H.put(g, new THREE.SphereGeometry(0.055, 12, 8), H.std(col), Math.cos(i * 1.047) * 0.065, 0.31 + Math.sin(i * 1.047) * 0.065, 0).scale.z = 0.5; H.put(g, new THREE.SphereGeometry(0.042, 12, 8), H.std('#ffd23c'), 0, 0.31, 0.025); };
  for (let i = 0; i < 30; i++) flower(-2.9 + i * 0.2 + Math.sin(i * 9) * 0.07, -2.2 - (i % 4) * 0.42, ['#ff5c8a', '#ffffff', '#ff9a2e', '#b56bff'][i % 4], 1 + (i % 3) * 0.22);
  H.plant(scene, -1.15, -1.0, 1.5); H.plant(scene, 1.65, -1.5, 1.7);
  { const ball = H.group(); ball.position.set(-0.98, 0.22, -0.2); for (let i = 0; i < 6; i++) H.put(ball, new THREE.SphereGeometry(0.22, 8, 20, i * 1.047, 1.047), H.std(['#ff4438', '#ffffff', '#2f8cff', '#ffffff', '#ffd23c', '#ffffff'][i])); }
  const HX = 0.57, HZ = -0.46;
  const stool = H.group(); stool.position.set(HX, 0, HZ); H.put(stool, new THREE.CylinderGeometry(0.27, 0.27, 0.07, 28), H.mats.wood, 0, 0.5, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; H.put(stool, new THREE.CylinderGeometry(0.035, 0.03, 0.5, 10), H.mats.darkWood, Math.cos(a) * 0.18, 0.24, Math.sin(a) * 0.18); }

  // ---------- Hussly's warm lemonade ----------
  const glass = H.group(); H.put(glass, new THREE.CylinderGeometry(0.085, 0.07, 0.23, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#f4fbff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, roughness: 0.05 }));
  H.put(glass, new THREE.CylinderGeometry(0.076, 0.066, 0.17, 28), H.std('#ffcf2a', { emissive: '#ffb300', emissiveIntensity: 0.3 }), 0, -0.022, 0); H.put(glass, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), H.std('#ff3d5a'), 0.035, 0.09, 0).rotation.z = -0.25; H.put(glass, new THREE.CylinderGeometry(0.055, 0.055, 0.015, 20), H.std('#ffe45c'), -0.08, 0.115, 0).rotation.set(1.571, 0, 0.3);
  const cube = () => H.put(scene, H.box(0.085, 0.08, 0.085, 0.015), iceM); const c1 = cube(), c2 = cube();
  const sweat = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), H.std('#8fdcff', { roughness: 0.05, emissive: '#3aa8e0', emissiveIntensity: 0.35 })); sweat.scale.set(1, 1.6, 0.6); (hero.parts?.head || hero.joints.head).add(sweat);

  // ---------- frost on the farmer ----------
  const skins = []; pal.parts.head.traverse((o) => { if (o.isMesh && o.material?.color && !Array.isArray(o.material) && o.material.color.getHexString() === new THREE.Color('#dba673').getHexString()) { o.material = o.material.clone(); skins.push([o.material, o.material.color.clone()]); } });
  const BLUE = new THREE.Color('#6d9fe8'), setCold = (u) => skins.forEach(([m, c]) => m.color.copy(c).lerp(BLUE, u));
  const snowM = H.std('#ffffff', { emissive: '#cfe9ff', emissiveIntensity: 0.1 });
  const snow = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = i < 8 ? 0.45 : 1.15 + 0.2 * Math.sin(i), o = H.put(pal.hat, new THREE.SphereGeometry(0.13 + 0.06 * Math.abs(Math.sin(i * 5)), 12, 8), snowM, Math.cos(a) * r, i < 8 ? 0.73 : 0.06, Math.sin(a) * r); o.scale.y = 0.6; return o; });
  const hang = [-1.25, -0.95, 0.95, 1.25].map((x, i) => { const o = H.put(pal.hat, new THREE.ConeGeometry(0.085, 0.45 + (i % 2) * 0.2, 10), iceM, x, -0.3 - (i % 2) * 0.1, Math.sqrt(Math.max(0.1, 2 - x * x))); o.rotation.x = Math.PI; return o; });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.3, 12), iceM); nose.rotation.x = Math.PI; pal.parts.head.add(nose);
  const flyer = H.put(scene, new THREE.ConeGeometry(0.05, 0.24, 12), iceM);
  // the block: clear ice with white edges and shine streaks
  const block = H.group(); block.position.set(FX, WY, 0.04);
  const BW = 0.98, BH = 1.16, BD = 0.8;
  const shell = new THREE.Mesh(H.box(BW, BH, BD, 0.09), new THREE.MeshBasicMaterial({ map: H.tex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(130,208,246,.24)'; g.fillRect(0, 0, w, w); for (const [x0, y0, x1, y1] of [[0, 0, 44, 0], [w, 0, w - 44, 0], [0, 0, 0, 44], [0, w, 0, w - 44]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(235,250,255,.95)'); q.addColorStop(1, 'rgba(235,250,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); } for (let i = 0; i < 90; i++) { const a = i * 2.4, x = w / 2 + Math.cos(a) * w * 0.47, y = w / 2 + Math.sin(a) * w * 0.47; g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x, y, 3 + (i % 5) * 2, 0, 7); g.fill(); } }), transparent: true, depthWrite: false })); shell.position.y = BH / 2; shell.renderOrder = 3; block.add(shell);
  const edge = new THREE.MeshBasicMaterial({ color: '#d6f2ff', transparent: true, opacity: 0.55 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) H.put(block, new THREE.CylinderGeometry(0.022, 0.022, BH - 0.12, 8), edge, sx * (BW / 2 - 0.025), BH / 2, sz * (BD / 2 - 0.025)).castShadow = false;
  for (const sz of [-1, 1]) H.put(block, new THREE.CylinderGeometry(0.012, 0.012, BW - 0.12, 8), edge, 0, BH - 0.025, sz * (BD / 2 - 0.025)).rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) H.put(block, new THREE.CylinderGeometry(0.012, 0.012, BD - 0.12, 8), edge, sx * (BW / 2 - 0.025), BH - 0.025, 0).rotation.x = Math.PI / 2;
  for (const [x, y, l] of [[-0.39, 0.75, 0.3], [-0.33, 0.7, 0.16], [0.4, 0.26, 0.2]]) H.put(block, new THREE.PlaneGeometry(0.022, l), edge, x, y, BD / 2 + 0.003).rotation.z = -0.6;

  const splash = H.bits(36, '#bfefff', 0.024), chips = H.bits(14, '#e8fbff', 0.022), stars = H.sparkles(9), frost = H.puffs(14, '#eaf8ff');
  const face = new THREE.PointLight('#ffe6c8', 0, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const WIDE = [[0.0, 1.75, 4.5], [-0.02, 1.09, 0]], NEAR = [[FX, 1.6, 3.7], [FX, 0.98, 0]], TWO = [[0.21, 1.6, 5.45], [0.13, 1.08, 0]];
  const T = [0, 5.0, 11.6, 19.5, 26.0], DOWN = [1.45, 6.75, 13.35, 21.35];

  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = false; };
  const armsLow = (y) => { H.reach(pal, 'left', V(FX + 0.46, y, 0.2)); H.reach(pal, 'right', V(FX - 0.46, y, 0.2)); };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0 });
    const step = t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : t < T[4] ? 3 : 4;
    cubes.forEach((c, i) => { c.position.y = WY + 0.02 + Math.sin(t * 2.3 + i * 1.7) * 0.012; });
    splash.burst(-1, 0, 0, 0); chips.burst(-1, 0, 0, 0); setCold(0);
    snow.forEach((s) => { s.visible = false; }); hang.forEach((s) => { s.visible = false; }); nose.visible = false; flyer.visible = false; block.visible = false; c1.visible = c2.visible = false;
    let star = 0, sx = 0, sy = 0, sz = 0, fr = 0;
    timers.forEach((m, i) => { m.visible = i > step || (step === 4 && i === 3); m.position.set(FX + X[i], BY + 0.12, BZ); m.rotation.set(0, 0, 0); });
    face.position.set(FX + 0.3, 1.5, 2.1); face.intensity = 2.0;

    // ---- Hussly on the stool with the lemonade (steps 0..3 and the start of 4)
    H.sit(hero, HX, 0.53, HZ, -0.22); hero.applyIdleBreathing(t, 3);
    let gp = V(HX - 0.04, 0.99 + Math.sin(t * 1.7) * 0.006, 0.08);
    const sip = seg(t, 2.9, 3.3) * (1 - seg(t, 3.7, 4.1)) + seg(t, 26.2, 26.65) * (1 - seg(t, 27.0, 27.35));
    gp.lerp(V(HX - 0.04, 1.1, -0.08), ease.inOut(sip));
    hero.joints.head.rotation.y = -0.3; hero.joints.head.rotation.x = -0.05;
    const no = (a) => (t > a && t < a + 0.8 ? Math.sin((t - a) * 16) * 0.22 * Math.sin(Math.PI * (t - a) / 0.8) : 0);
    hero.joints.head.rotation.y += no(4.0) + no(27.3);
    sweat.visible = true; { const u = (t * 0.45) % 1; sweat.position.set(0.56, 0.28 - u * 0.4, 0.82); }

    if (step < 4) {
      const s = t - T[step], d = DOWN[step];
      const sitU = ease.inOut(seg(t, d, d + 0.3));
      let y = lerp(0, SIT, sitU);
      if (step === 0) { const up = ease.back(seg(t, 2.72, 3.02), 1.6); y = lerp(y, -0.06, up) + Math.abs(Math.sin((t - 2.72) * 11)) * 0.06 * seg(t, 3.0, 3.1) * (1 - seg(t, 4.4, 5)); }
      stand(pal, FX, y, -0.03, 0); pal.applyIdleBreathing(t, 1);
      const J = pal.joints;
      const tm = timers[step];
      if (t < d) { // picks the timer up, shows it, says the time, stands it back on the board
        const put = ease.inOut(seg(t, d - 0.45, d - 0.15)), back = ease.inOut(seg(t, d - 0.15, d));
        tm.visible = true;
        const g = step === 0 ? 1 : ease.inOut(seg(s, 0.05, 0.35)), l = step === 0 ? 1 : ease.inOut(seg(s, 0.35, 0.65));
        const home = V(FX - 0.46, 0.8, 0.25), at = tm.position.clone(), grab = at.clone().add(V(0, -0.02, -0.06)), up = V(FX - 0.32, 1.1 + Math.sin(t * 5) * 0.01, 0.48);
        H.reach(pal, 'right', home.lerp(grab, g).lerp(up, l).lerp(grab, put).lerp(V(FX - 0.46, 0.75, 0.2), back)); H.reach(pal, 'left', V(FX + 0.46, 0.78, 0.2));
        const h = H.hand(pal, 'right'); if (l > 0 && put < 1) { tm.position.copy(at.clone().lerp(h.add(V(0.0, 0.1, 0.07)), l).lerp(at, put)); tm.rotation.z = 0.12 * l * (1 - put); }
        J.head.rotation.y = -0.18 * l; J.head.rotation.z = 0.07 * l; if (step === 3) { J.head.rotation.x = 0.12; J.torso.rotation.x = 0.05; }
        mood(t, ['grin', 'happy', 'smug', 'deadpan'][step]);
        cam(t, mix([0.0, 1.72, 4.25], [0.0, 1.72, 4.4], ease.out(seg(s, 0, 1.4))), [-0.01, 1.13, 0], 36);
      } else {
        armsLow(Math.max(0.5, 0.75 + y));
        splash.burst((t - d - 0.18) * 0.85, FX, WY + 0.02, 0.22, step === 0 ? 0.55 : 0.34, 0.05);
        const c = t - d;
        const k0 = ease.out(seg(c, 0, 0.32)), close = [mix([0.0, 1.72, 4.4], NEAR[0], k0), mix([-0.01, 1.13, 0], NEAR[1], k0)];
        if (step === 0) {
          if (t < 2.72) { const k = seg(t, d + 0.3, d + 0.55); setCold(0.35 * k); mood(t, t < d + 0.35 ? 'grin' : 'shock'); J.head.rotation.x = -0.08 * k; pal.root.position.x = FX + Math.sin(t * 55) * 0.008 * k;
            cam(t, mix(close[0], [FX, 1.58, 3.65], seg(t, d, 2.72)), close[1], 36, [[d + 0.2, 0.03, 0.4]]); }
          else { setCold(0.35 * (1 - seg(t, 3.4, 4.8))); splash.burst((t - 2.74) * 0.85, FX, WY + 0.02, 0.22, 0.55, 0.05);
            const w = Math.sin(t * 24); H.reach(pal, 'left', V(FX + 0.55, 1.1 + w * 0.12 + y, 0.02)); H.reach(pal, 'right', V(FX - 0.55, 1.1 - w * 0.12 + y, 0.02));
            J.head.rotation.z = Math.sin(t * 20) * 0.08 * (1 - seg(t, 4.2, 5)); mood(t, t < 4.5 ? 'panic' : 'pain');
            cam(t, WIDE[0], [-0.02, 1.17, 0], 36, [[2.75, 0.04, 0.4]]); }
        } else if (step === 1) {
          const cold = ease.inOut(seg(c, 1.0, 2.4)); setCold(0.55 * cold);
          const sh = seg(c, 1.4, 2.4); pal.root.position.x = FX + Math.sin(t * 48) * 0.011 * sh; J.head.rotation.z = Math.sin(t * 40) * 0.035 * sh + (1 - sh) * 0.1 * seg(c, 0.4, 0.8);
          J.head.rotation.x = -0.08 * (1 - cold); mood(t, c < 1.2 ? 'smug' : c < 2.0 ? 'sus' : c < 2.4 ? 'worried' : 'panic');
          if (c > 2.4) { H.reach(pal, 'left', V(FX - 0.08, 0.72 + y + 0.2, 0.36)); H.reach(pal, 'right', V(FX + 0.08, 0.66 + y + 0.2, 0.4)); }
          fr = 0.18 * seg(c, 1.5, 2.4);
          cam(t, mix(close[0], [FX, 1.57, 3.55], ease.inOut(seg(c, 0.8, 2.6))), close[1], 36);
        } else if (step === 2) {
          const cold = ease.inOut(seg(c, 0.4, 2.2)); setCold(0.8 * cold);
          snow.forEach((o, i) => { const k = ease.out(seg(c, 0.5 + i * 0.07, 0.9 + i * 0.07)); o.visible = k > 0; o.scale.set(k, 0.6 * k, k); });
          hang.forEach((o, i) => { const k = seg(c, 0.9 + i * 0.2, 2.0 + i * 0.2); o.visible = k > 0; o.scale.setScalar(Math.max(0.01, k)); });
          const grow = seg(c, 1.0, 2.2), CH = 3.3; // sneeze at d + CH, on the "choo"
          nose.visible = grow > 0 && c < CH; nose.scale.setScalar(Math.max(0.01, grow)); nose.position.set(0, -0.02 - 0.12 * grow, 0.72);
          const wind = seg(c, 2.6, CH - 0.12), snap = seg(c, CH - 0.12, CH);
          J.head.rotation.x = -0.24 * ease.inOut(wind) * (1 - snap) + 0.03 * snap * (1 - seg(c, CH + 0.3, CH + 0.7)); J.torso.rotation.x = -0.1 * wind * (1 - snap) + 0.03 * snap * (1 - seg(c, CH + 0.3, CH + 0.7));
          if (c < 2.6) pal.root.position.x = FX + Math.sin(t * 48) * 0.01 * cold;
          mood(t, c < 0.9 ? 'smug' : c < 2.0 ? 'worried' : c < 2.6 ? 'teary' : c < CH ? 'pain' : c < CH + 0.45 ? 'shock' : c < 5.2 ? 'deadpan' : 'sad');
          fr = 0.22 * cold;
          const top = V(HX - 0.04, 1.8, HZ + 0.34); // in the hair, above the eyes
          if (c >= CH) { const u = seg(c, CH, CH + 0.4); flyer.visible = true; flyer.scale.setScalar(1.3); const from = V(FX, 0.98, 0.36); flyer.position.lerpVectors(from, top, u); flyer.position.y += Math.sin(u * Math.PI) * 0.22; flyer.rotation.set(0, 0, u < 1 ? Math.PI - u * (4 * Math.PI + 0.55) : Math.PI - 0.55 + Math.sin((c - CH - 0.4) * 30) * 0.2 * Math.exp(-(c - CH - 0.4) * 6)); }
          if (c < CH) cam(t, mix(close[0], [FX, 1.57, 3.5], ease.inOut(seg(c, 0.4, 2.4))), close[1], 36);
          else if (c < 5.0) cam(t, WIDE[0], WIDE[1], 36, [[d + CH, 0.05, 0.35]]);
          else cam(t, close[0], close[1], 36);
        } else {
          const cold = ease.inOut(seg(c, 0.3, 1.8)); setCold(0.82 * cold);
          snow.forEach((o, i) => { const k = ease.out(seg(c, 0.4 + i * 0.05, 0.8 + i * 0.05)); o.visible = k > 0; o.scale.set(k, 0.6 * k, k); });
          const rise = ease.inOut(seg(c, 1.4, 3.1)); block.visible = rise > 0; block.scale.y = Math.max(0.02, rise);
          if (rise < 1) pal.root.position.x = FX + Math.sin(t * 46) * 0.011 * cold * (1 - rise);
          J.head.rotation.x = 0.1 * (1 - cold);
          mood(t, c < 0.6 ? 'deadpan' : c < 2.2 ? 'worried' : c < 3.0 ? 'terror' : 'blank');
          fr = 0.2 * cold; star = c > 3.1 && c < 4.2 ? 1 : 0; sx = FX; sy = 1.25; sz = 0.5; post.flash = c > 3.1 ? 0.18 * (1 - seg(c, 3.1, 3.5)) : 0;
          cam(t, mix(close[0], [FX, 1.6, 3.95], ease.inOut(seg(c, 1.2, 3.0))), mix(close[1], [FX, 1.03, 0], ease.inOut(seg(c, 1.2, 3.0))), 36, [[d + 3.1, 0.035, 0.4]]);
        }
      }
    } else { // ---- the ice block and Hussly
      stand(pal, FX, SIT, -0.03, 0); setCold(0.82); armsLow(0.5); block.visible = true; block.scale.y = 1;
      snow.forEach((o) => { o.visible = true; o.scale.set(1, 0.6, 1); });
      const angry = t > 31.35;
      if (angry) { pal.joints.head.rotation.y = 0.3 * ease.inOut(seg(t, 31.35, 31.65)); if (t < 33.3) pal.root.position.x = FX + Math.sin(t * 40) * 0.006; }
      mood(t, !angry ? 'blank' : t < 33.4 ? 'angry' : t < 34.6 ? 'shock' : 'deadpan');
      const up = ease.inOut(seg(t, 27.95, 28.5)); // stands up and steps to the block
      if (t >= 27.95) {
        stand(hero, lerp(HX, 0.83, up), 0, lerp(HZ + 0.3, 0.2, up), lerp(-0.22, -0.42, up)); hero.applyIdleBreathing(t, 3); hero.root.position.y = Math.sin(up * Math.PI) * 0.06;
        hero.joints.head.rotation.y = -0.25; hero.joints.head.rotation.x = -0.03;
      }
      // glass in the outer hand, finger flick with the inner one
      const drink = ease.inOut(seg(t, 30.15, 30.55)) * (1 - ease.inOut(seg(t, 31.0, 31.3))) + ease.inOut(seg(t, 35.0, 35.45));
      if (t >= 27.95) gp = gp.lerp(V(0.86, 0.97, 0.62), up).lerp(V(0.66, 1.12, 0.62), drink);
      const hit = [29.0, 33.6];
      if (t >= 28.3) {
        const wind = (h) => ease.inOut(seg(t, h - 0.45, h - 0.12)) * (1 - seg(t, h - 0.1, h)), tap = (h) => seg(t, h - 0.1, h) * (1 - ease.inOut(seg(t, h + 0.15, h + 0.55)));
        const rest = V(0.6, 0.72, 0.45), back = V(0.58, 1.2, 0.55), on = V(FX + 0.53, 1.08, 0.42);
        const q = rest.clone().lerp(back, wind(hit[0]) + wind(hit[1])).lerp(on, Math.max(tap(hit[0]), tap(hit[1])));
        H.reach(hero, 'right', q.lerpVectors(V(0.55, 0.7, 0.3), q, ease.inOut(seg(t, 28.3, 28.6))));
      }
      [c1, c2].forEach((cu, i) => {
        const h = hit[i], u = seg(t, h, h + 0.75);
        if (t >= h) { chips.burst(t - h, FX + BW / 2, 1.08, 0.4, 0.3, 0.02); cu.visible = true; const from = V(FX + BW / 2 + 0.03, 1.08, 0.42), to = gp.clone().add(V(-0.02 + i * 0.035, 0.085 + i * 0.03, 0.01)); cu.position.lerpVectors(from, to, u); cu.position.y += Math.sin(u * Math.PI) * 0.45; cu.rotation.set(u * 9 + i, u * 6, i * 0.5); if (u >= 1) cu.rotation.set(0.2, 0.5 + i, 0.15); cu.scale.setScalar(lerp(1.75, 1.15, ease.inOut(seg(u, 0.75, 1)))); }
      });
      if (t > 30.55 && t < 31.3) { star = 1; sx = gp.x - 0.1; sy = gp.y + 0.2; sz = gp.z + 0.1; hero.joints.head.rotation.z = 0.12 * seg(t, 30.55, 30.75); }
      sweat.visible = t < 30.4; hero.setFace(t > 30.55 ? 'happy' : 'neutral');
      face.position.set(0.3, 1.6, 2.3); face.intensity = 2.2;
      if (t < 27.95) cam(t, [0.14, 1.55, 5.0], [0.08, 1.08, -0.1], 36);
      else if (t < 31.3) cam(t, mix(TWO[0], [0.21, 1.58, 5.25], seg(t, 28, 31.3)), TWO[1], 36, [[29.0, 0.06, 0.4]]);
      else if (t < 33.1) cam(t, mix([FX, 1.6, 3.75], [FX, 1.57, 3.55], seg(t, 31.3, 33.1)), [FX, 1.0, 0], 36);
      else cam(t, TWO[0], TWO[1], 36, [[33.6, 0.06, 0.4]]);
    }
    if (step < 4) hero.setFace('neutral');
    // glass: the hand holds it from below/behind
    { const side = step < 4 || t < 27.95 ? 'right' : 'left'; H.reach(hero, side, gp.clone().add(V(side === 'left' ? 0.07 : 0.05, -0.04, -0.08))); glass.position.copy(gp); }
    frost.update(t, FX, 0.6, 0.45, fr, 0.3, 0.5, 0.22);
    stars.update(t, sx, sy, sz, 0.32, star);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.1, 0.4, 0.98], exposure: 0.9 };
}
