// "Getting a fly out": the window is open, the fly hits the glass right beside it. Arrow, donut, newspaper, then the whole wall goes.
// Planted from frame 0: Hussly calmly polishes that pane from outside. Last: it is so clean that the farmer walks into it himself.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const set = H.yard();
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  const WZ = -0.9, X0 = -0.22, XM = 0.36, X1 = 0.94, Y0 = 0.9, Y1 = 2.2;

  // ---------- room: wooden floor, wallpaper wall in four pieces around the window ----------
  const floorT = H.tex(512, 512, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c9925a' : '#bd864f'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(60,30,10,.45)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 197) % w, i * 64, 3, 64); } }, [2, 2]);
  const floor = H.put(scene, new THREE.PlaneGeometry(7, 7), H.std('#fff', { map: floorT, roughness: 0.55 }), 0, 0.006, WZ + 3.5); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const paper = (w, h) => { const t = H.tex(128, 128, (g) => { g.fillStyle = '#f3b85a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#eda844'; g.fillRect(0, 0, 40, 128); g.fillStyle = '#ffe2a6'; for (const [x, y] of [[84, 30], [20, 94]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 8, y + Math.sin(i * 1.257) * 8, 5.5, 0, 7); g.fill(); } }, [w / 0.55, h / 0.55]); return H.std('#fff', { map: t, roughness: 0.9 }); };
  const white = H.std('#fbf6ea', { roughness: 0.6 });
  const piece = (x0, x1, y0, y1) => { const g = H.group(); const w = x1 - x0, h = y1 - y0; g.position.set((x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.05); g.home = g.position.clone(); H.put(g, new THREE.BoxGeometry(w, h, 0.1), paper(w, h), 0, 0, 0); if (y0 === 0) H.put(g, new THREE.BoxGeometry(w, 0.14, 0.05), white, 0, -h / 2 + 0.07, 0.07); return g; };
  const walls = [piece(-3.2, X0, 0, 3.8), piece(X1, 3.2, 0, 3.8), piece(X0, X1, 0, Y0), piece(X0, X1, Y1, 3.8)];
  // a picture and a shelf on the left wall
  const pic = H.group(walls[0]); pic.position.set(1.6 - 0.8, 2.0 - 1.9, 0.08);
  H.put(pic, H.box(0.46, 0.4, 0.05, 0.02), H.std('#7a4a2a'), 0, 0, 0); H.put(pic, new THREE.PlaneGeometry(0.37, 0.31), H.std('#fff', { map: H.tex(128, 108, (g) => { g.fillStyle = '#9fd4ff'; g.fillRect(0, 0, 128, 108); g.fillStyle = '#5fa84a'; g.beginPath(); g.ellipse(60, 110, 90, 45, 0, 0, 7); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(94, 30, 15, 0, 7); g.fill(); }) }), 0, 0, 0.027);
  pic.position.set(-0.95 - walls[0].home.x, 2.0 - walls[0].home.y, 0.08);
  // ---------- the window: frame, spotless pane, open sash (it stays when the wall goes) ----------
  const win = H.group(); const bar = (x, y, w, h, d = 0.12) => H.put(win, H.box(w, h, d, 0.02), white, x, y, WZ);
  bar((X0 + X1) / 2, Y0, X1 - X0 + 0.14, 0.1, 0.2); bar((X0 + X1) / 2, Y1, X1 - X0 + 0.14, 0.09); for (const x of [X0, XM, X1]) bar(x, (Y0 + Y1) / 2, 0.07, Y1 - Y0);
  for (const x of [X0, X1]) H.put(win, H.box(0.07, Y0, 0.08, 0.02), white, x, Y0 / 2, WZ);
  const glassT = H.tex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(190,230,255,.16)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round'; for (const [x, y, l, lw] of [[40, 130, 90, 16], [78, 150, 55, 7], [150, 430, 70, 12]]) { g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.6, y - l); g.stroke(); } });
  const glassM = new THREE.MeshBasicMaterial({ map: glassT, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(XM - X0 - 0.06, Y1 - Y0 - 0.08), glassM); pane.position.set((X0 + XM) / 2, (Y0 + Y1) / 2, WZ); win.add(pane);
  const sash = H.group(win); sash.position.set(X1, (Y0 + Y1) / 2, WZ - 0.06); sash.rotation.y = -1.9; // open, swung outside
  const sw = X1 - XM - 0.06; for (const [x, y, w, h] of [[-sw / 2, 0.6, sw, 0.07], [-sw / 2, -0.6, sw, 0.07], [-0.03, 0, 0.07, 1.22], [-sw + 0.03, 0, 0.07, 1.22]]) H.put(sash, H.box(w, h, 0.05, 0.015), white, x, y, 0);
  H.put(sash, H.box(0.035, 0.12, 0.09, 0.015), H.std('#e8b43a', { metalness: 0.6, roughness: 0.3 }), -sw + 0.03, 0, 0.03);
  const curtain = H.std('#d9453a', { roughness: 1 }); const curt = H.group(walls[1]); for (let i = 0; i < 4; i++) H.put(curt, new THREE.CylinderGeometry(0.05, 0.065, 1.5, 10), curtain, X1 + 0.14 + i * 0.075 - walls[1].home.x, 1.5 - walls[1].home.y, 0.1 + (i % 2) * 0.03);
  // flower pot on the sill
  const pot = H.group(win); pot.position.set(X1 - 0.12, Y0 + 0.05, WZ + 0.08); H.put(pot, new THREE.CylinderGeometry(0.075, 0.055, 0.12, 16), H.std('#d8743f'), 0, 0.06, 0); for (let i = 0; i < 6; i++) H.put(pot, new THREE.SphereGeometry(0.04, 10, 8), H.std(i % 2 ? '#ff5d9e' : '#ffd23c'), Math.cos(i) * 0.055, 0.16 + (i % 3) * 0.025, Math.sin(i * 2) * 0.04);
  // fog / face print on the pane
  const fogT = H.tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const breath = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ map: fogT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); scene.add(breath);
  // bonk star on the glass
  const starT = H.tex(128, 128, (g) => { g.translate(64, 64); g.fillStyle = '#fff'; g.strokeStyle = '#ff8a1e'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 26 : 58, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); });
  const pow = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, transparent: true, depthWrite: false })); scene.add(pow);

  // ---------- the fly ----------
  const fly = H.group(); const dark = H.std('#23262e', { roughness: 0.35 });
  H.put(fly, new THREE.SphereGeometry(0.07, 20, 14), dark, 0, 0, -0.02).scale.set(1, 0.9, 1.2);
  H.put(fly, new THREE.SphereGeometry(0.05, 18, 12), H.std('#3b4250', { roughness: 0.4 }), 0, 0.012, 0.07);
  for (const s of [-1, 1]) { H.put(fly, new THREE.SphereGeometry(0.033, 16, 12), H.std('#ff3b2f', { roughness: 0.15, emissive: '#7a0d08', emissiveIntensity: 0.5 }), s * 0.038, 0.035, 0.098); H.put(fly, new THREE.SphereGeometry(0.009, 8, 6), H.std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8 }), s * 0.03, 0.05, 0.128); }
  const wingM = new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.75, side: THREE.DoubleSide, emissive: '#9fc8e8', emissiveIntensity: 0.4, depthWrite: false });
  const wings = [-1, 1].map((s) => { const g = H.group(fly); g.position.set(s * 0.035, 0.055, -0.015); const w = H.put(g, new THREE.SphereGeometry(0.075, 16, 8), wingM, s * 0.075, 0, -0.025); w.scale.set(1.15, 0.08, 0.6); w.castShadow = false; return g; });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) H.put(fly, new THREE.CylinderGeometry(0.006, 0.006, 0.08, 5), dark, s * 0.055, -0.065, -0.05 + i * 0.05).rotation.z = s * 0.6;

  // ---------- table with the four ideas ----------
  const TOP = 0.52, TZ = 0.9; H.table({ x: -0.18, y: TOP, z: TZ, w: 1.7, d: 0.46 });
  const X = [-0.52, -0.27, -0.01, 0.26];
  X.forEach((x, i) => { const g = H.group(); g.position.set(x, TOP, TZ + 0.12); H.put(g, H.box(0.17, 0.13, 0.1, 0.025), H.std('#2a2624', { roughness: 0.6 }), 0, 0.065, 0); const lt = H.tex(128, 96, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff2c4'; c.font = '900 76px Fredoka, Baloo, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), w / 2, h / 2 + 4); }); H.put(g, new THREE.PlaneGeometry(0.13, 0.1), new THREE.MeshStandardMaterial({ map: lt, emissive: '#fff', emissiveMap: lt, emissiveIntensity: 0.3 }), 0, 0.065, 0.051).castShadow = false; });
  // items: each group's origin is its grip
  const arrow = H.group(); { const s = new THREE.Shape(); s.moveTo(-0.17, -0.05); s.lineTo(0.03, -0.05); s.lineTo(0.03, -0.12); s.lineTo(0.19, 0); s.lineTo(0.03, 0.12); s.lineTo(0.03, 0.05); s.lineTo(-0.17, 0.05); s.closePath(); H.put(arrow, new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }), H.std('#e8261c', { roughness: 0.4, emissive: '#5a0a06', emissiveIntensity: 0.6 }), 0, 0.14, -0.018); H.put(arrow, new THREE.CylinderGeometry(0.018, 0.018, 0.2, 10), H.mats.wood, 0, 0.02, 0); }
  const donut = H.group(); { const d = H.food('donut'); d.scale.setScalar(0.62); d.position.y = 0.1; donut.add(d); }
  const newsT = H.tex(256, 256, (g) => { g.fillStyle = '#f1ede2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a4a4a'; for (let y = 16; y < 256; y += 18) for (let x = 8; x < 250; x += 64) g.fillRect(x, y, 52, 6); }, [2, 1]);
  const news = H.group(); H.put(news, new THREE.CylinderGeometry(0.055, 0.05, 0.42, 20), H.std('#fff', { map: newsT }), 0, 0.16, 0); H.put(news, new THREE.CylinderGeometry(0.057, 0.057, 0.04, 20), H.std('#d9372c'), 0, 0.1, 0);
  const hammer = H.group(); H.put(hammer, new THREE.CylinderGeometry(0.022, 0.026, 0.52, 10), H.mats.wood, 0, 0.17, 0); H.put(hammer, H.box(0.3, 0.16, 0.16, 0.03), H.std('#8b93a1', { metalness: 0.6, roughness: 0.35 }), 0, 0.44, 0); H.put(hammer, H.box(0.05, 0.17, 0.17, 0.01), H.std('#e8b43a'), 0, 0.44, 0);
  const items = [arrow, donut, news, hammer];
  const rest = (i) => { const o = items[i]; o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.position.set(X[i], TOP, TZ - 0.07); if (i === 0) { o.position.y = TOP + 0.08; o.position.x += 0.02; o.scale.setScalar(0.72); } if (i === 1) o.position.y = TOP + 0.04; if (i === 2) { o.rotation.z = -Math.PI / 2; o.position.set(X[i] - 0.13, TOP + 0.058, TZ - 0.07); o.scale.setScalar(0.72); } if (i === 3) { o.rotation.z = -Math.PI / 2; o.position.set(X[i] - 0.16, TOP + 0.075, TZ - 0.07); o.scale.setScalar(0.72); } };
  // Hussly's cloth
  const cloth = H.group(); H.put(cloth, H.box(0.22, 0.18, 0.05, 0.03), H.std('#ffdd33', { roughness: 1, emissive: '#6e5200', emissiveIntensity: 0.6 }), 0, 0, 0);
  const looseHat = pal.makeHat(); scene.add(looseHat); const sparkle = H.sparkles(7), dust = H.puffs(26, '#f1e2c4'), bits = H.bits(70, '#f3b85a', 0.06), crumbs = H.bits(14, '#ff9fca', 0.016);
  const redT = H.tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 6, 64, 64, 62); q.addColorStop(0, 'rgba(235,30,30,.9)'); q.addColorStop(0.65, 'rgba(235,40,40,.6)'); q.addColorStop(1, 'rgba(235,40,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.36), new THREE.MeshBasicMaterial({ map: redT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); mark.position.set(0.4, -0.2, 0.647); pal.parts.head.add(mark);

  const face = new THREE.PointLight('#ffe0bc', 0, 6, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings); let T = 0; const mood = (f) => pal.setFace(talkFace(f, lips(T)));

  // path through keys [time, x, y, z]; the fly trembles all the time
  const path = (t, k) => { let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const [a, b] = [k[i], k[i + 1]], u = ease.inOut(seg(t, a[0], b[0])); return V(lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)); };
  const GZ = WZ + 0.14; // fly nose on the glass
  // bonk cycle against the pane: fly back a little and slam again
  const bonkAt = (t, times, x, y) => { let last = -9, next = 99; for (const q of times) { if (q <= t) last = q; else { next = q; break; } } const back = next < 99 ? Math.min(1, (next - t) / 0.22) : 1, away = Math.min(seg(t, last, last + 0.18), back); return V(x + away * 0.07 + noise1(t * 7) * 0.02, y + Math.sin(t * 9) * 0.02 - (t - last < 0.2 ? 0.05 * Math.sin((t - last) / 0.2 * Math.PI) : 0), GZ + away * 0.3); };
  const BONKS = [0.07, 0.95, 1.9, 2.75, 7.0, 7.65, 8.35, 12.55, 13.15, 21.3, 21.95, 24.0];

  const E = (a, b) => ease.inOut(seg(T, a, b));
  const hold = (o, side, p, rz = 0) => { const h = H.reach(pal, side, p); o.visible = true; o.scale.setScalar(1); o.position.copy(h).add(V(0, 0, 0.1)); o.rotation.set(0, 0, rz); return h; };
  // pick item i up from the table: lean over to it (0..0.35), the hand closes on it, straighten up with it (0.45..0.85)
  const present = (i, t0, side) => { const q = side === 'left' ? 1 : -1, s = T - t0, o = items[i], a = ease.inOut(seg(s, 0, 0.35)), b = ease.inOut(seg(s, 0.45, 0.85)), w = a * (1 - b);
    const px = pal.root.position.x, home = V(px + q * 0.42, 0.62, 0.5), low = o.position.clone().add(V(0, 0, -0.11)), up = V(px + q * 0.42, 1.1, 0.5);
    pal.root.position.x += (low.x - home.x) * 0.4 * w; pal.root.position.z += 0.1 * w; pal.root.rotation.x = 0.3 * w;
    const h = H.reach(pal, side, home.lerp(low, a).lerp(up, b)), g = ease.inOut(seg(s, 0.27, 0.43));
    if (g > 0) { o.position.lerp(h.clone().add(V(0, 0, 0.11)), g); o.rotation.z *= 1 - b; o.scale.setScalar(lerp(o.scale.x, 1.15, b)); } };

  const step0End = (t) => t >= 29.55;
  function update(t) {
    T = t; Object.assign(post, { flash: 0, ca: 0, blur: 0, aperture: 0.0006 });
    set.light.set(step0End(t) ? 0.76 : 0.86); glassM.opacity = 1; mark.visible = false; pow.visible = false; breath.visible = false; looseHat.visible = false; pal.hat.visible = true;
    pal.parts.head.scale.set(1, 1, 1);
    pal.resetPose(); pal.root.visible = true; pal.root.position.set(-0.5, 0, 0.12); pal.root.rotation.set(0, 0.12, 0); pal.applyIdleBreathing(t, 1);
    const J = pal.joints; face.position.set(0.1, 1.5, 1.6); face.intensity = 1.6;
    walls.forEach((w) => { w.visible = true; w.position.copy(w.home); w.rotation.set(0, 0, 0); });
    items.forEach((o, i) => rest(i));
    const step = t < 3.5 ? 0 : t < 9.6 ? 1 : t < 16 ? 2 : t < 22.6 ? 3 : t < 29.55 ? 4 : 5;
    items.forEach((o, i) => { if (i < step - 1) o.visible = false; });
    let fp = bonkAt(t, BONKS, 0.1, 1.78), fry = -0.35, frz = 0, fs = 1.3;
    // Hussly: outside, calmly polishing the pane
    hero.resetPose(); hero.root.visible = true; hero.root.position.set(0.14, -0.08, -1.3); hero.root.rotation.set(0, 0, 0); hero.applyIdleBreathing(t, 3);
    let wipe = V(-0.04 + Math.cos(t * 3.2) * 0.1, 1.3 + Math.sin(t * 3.2) * 0.09, WZ - 0.05), wipeSide = 'right';

    const standL = (x, z, ry) => { pal.root.position.set(x, 0, z); pal.root.rotation.y = ry; };
    const walk = (u, amp = 0.6) => { if (u > 0 && u < 1) { const s = Math.sin(T * 11) * amp; J.leftLeg.rotation.x = s; J.rightLeg.rotation.x = -s; pal.root.position.y = Math.abs(Math.sin(T * 11)) * 0.03; } };

    const WIDE = [[-0.18, 1.5, 4.45], [-0.18, 1.27, 0]];
    if (step === 0) { // ---- "This way!"  it does not go that way
      const pointing = 1 - E(1.95, 2.3);
      H.reach(pal, 'left', V(0.42, 0.62, 0.5).lerp(V(0.3 + Math.sin(t * 9) * 0.05, 0.98, -0.2), pointing)); H.reach(pal, 'right', V(-0.86, 0.66, 0.4));
      J.head.rotation.y = t < 1.95 ? 0.0 : 0.55 * E(1.95, 2.2) * (1 - E(2.95, 3.2)); J.head.rotation.z = -0.07 * pointing;
      if (t > 3.0) J.head.rotation.x = 0.12 * E(3.0, 3.3);
      mood(t < 1.9 ? 'joy' : t < 2.3 ? 'blank' : 'worried');
      cam(t, mix([-0.16, 1.52, 4.05], WIDE[0], E(2.6, 3.4)), mix([-0.18, 1.35, -0.2], WIDE[1], E(2.6, 3.4)));
    } else if (step === 1) { // ---- an arrow
      if (t < 5.25) { present(0, 3.55, 'left'); H.reach(pal, 'right', V(-0.85, 0.66, 0.4)); mood(t < 4.0 ? 'happy' : 'smug'); J.head.rotation.z = 0.07 * E(3.9, 4.3);
        cam(t, mix(WIDE[0], [-0.28, 1.45, 3.9], E(3.9, 4.5)), mix(WIDE[1], [-0.3, 1.3, 0], E(3.9, 4.5)));
      } else if (t < 8.45) { // sticks it next to the opening; the fly reads it and bonks anyway
        standL(-0.62, -0.28, 0.35); const u = E(5.25, 5.9); const spot = V(0.1, 1.27, WZ + 0.1);
        const at = V(-0.25, 1.05, -0.15).lerp(spot, u); arrow.visible = true; arrow.scale.setScalar(1.3); arrow.rotation.set(0, 0, 0); arrow.position.copy(at); arrow.position.y -= 0.14 * 1.3 * u;
        H.reach(pal, 'right', V(-0.95, 0.8, 0.1)); H.reach(pal, 'left', t < 6.1 ? at.clone().add(V(-0.04, -0.12, 0.05)) : V(-0.05, 1.27, -0.1).lerp(V(-0.2, 0.75, 0.1), E(6.1, 6.5)));
        if (t >= 5.9) { arrow.position.copy(spot).y -= 0.18; arrow.position.x += Math.sin(t * 8) * 0.012 * (t < 6.9 ? 1 : 0); }
        J.head.rotation.y = 0.35; mood(t < 7.0 ? 'smug' : t < 7.65 ? 'shock' : 'angry');
        if (t < 7.0) fp = path(t, [[5.25, 0.45, 1.85, -0.5], [6.1, 0.3, 1.55, -0.5], [6.55, 0.08, 1.55, -0.45], [6.8, 0.5, 1.6, -0.45], [7.0, 0.14, 1.66, GZ]]);
        cam(t, [-0.08, 1.46, 3.55], [-0.18, 1.38, WZ + 0.4], 36, [[7.0, 0.012, 0.2], [7.65, 0.012, 0.2]]);
      } else { // face: oh come on
        standL(-0.5, 0.12, 0.05); J.head.rotation.y = 0; J.torso.rotation.x = 0.05; H.reach(pal, 'left', V(0.06, 0.66, 0.25)); H.reach(pal, 'right', V(-1.06, 0.66, 0.25));
        arrow.visible = false; mood('deadpan'); fp = bonkAt(t, [8.7, 9.25], 0.12, 1.66);
        cam(t, [-0.34, 1.46, 3.45], [-0.36, 1.36, 0]);
      }
    } else if (step === 2) { // ---- a donut
      arrow.visible = false;
      if (t < 11.5) { present(1, 9.75, 'left'); H.reach(pal, 'right', V(-0.85, 0.66, 0.4)); mood(t < 10.2 ? 'happy' : 'joy'); J.head.rotation.z = 0.08 * E(10.1, 10.4); J.head.rotation.y = -0.1;
        cam(t, mix(WIDE[0], [-0.28, 1.45, 3.9], E(10.1, 10.7)), mix(WIDE[1], [-0.3, 1.3, 0], E(10.1, 10.7)));
      } else if (t < 13.55) { // holds it out of the open half
        standL(-0.02, -0.18, 0.5); const u = E(11.5, 12.0); hold(donut, 'left', V(0.4, 0.9, 0.2).lerp(V(0.5, 1.08, -0.55), u)); H.reach(pal, 'right', V(-0.45, 0.66, 0.1));
        donut.position.y -= 0.08; donut.position.z += 0.15; J.head.rotation.y = -0.05; mood(t < 12.55 ? 'happy' : t < 13.15 ? 'sus' : 'worried');
        if (t < 12.55) fp = path(t, [[11.5, -0.3, 1.9, -0.4], [12.0, 0.55, 1.75, -0.4], [12.3, 0.45, 1.65, -0.35], [12.55, 0.14, 1.66, GZ]]);
        cam(t, [0.14, 1.5, 3.5], [0.12, 1.36, WZ + 0.55], 36, [[12.55, 0.012, 0.2], [13.15, 0.012, 0.2]]);
      } else { // it wants his nose instead
        standL(-0.4, 0.12, 0); H.reach(pal, 'left', V(0.15, 0.8, 0.4)); donut.visible = true; hold(donut, 'left', V(0.12, 0.82, 0.45)); H.reach(pal, 'right', V(-0.85, 0.66, 0.4));
        const mo = H.mouthOf(pal), nose = V(mo.x, mo.y + 0.03, mo.z + 0.11); const u = E(13.55, 14.05);
        fp = V(0.35, 1.8, 0.3).lerp(nose, u); fry = 0; fs = 0.7; if (t > 14.05) fp.x += Math.sin(t * 40) * 0.003;
        mood(t < 14.05 ? 'sus' : t < 14.95 ? 'shock' : 'panic'); if (t > 14.95) { const w = Math.sin((t - 14.95) * 24) * 0.14 * (1 - E(15.6, 15.95)); J.head.rotation.y = w; fp = path(t, [[14.95, nose.x, nose.y, nose.z], [15.3, 0.2, 1.75, 0.5], [15.95, 0.05, 1.9, -0.4]]); }
        cam(t, [-0.34, 1.45, 3.25], [-0.36, 1.34, 0]);
      }
    } else if (step === 3) { // ---- newspaper
      arrow.visible = donut.visible = false;
      if (t < 17.8) { present(2, 16.1, 'left'); H.reach(pal, 'right', V(-0.85, 0.66, 0.4)); mood(t < 16.6 ? 'angry' : 'smug'); J.head.rotation.z = 0.06 * E(16.5, 16.8);
        cam(t, mix(WIDE[0], [-0.28, 1.45, 3.9], E(16.5, 17.1)), mix(WIDE[1], [-0.3, 1.3, 0], E(16.5, 17.1)));
      } else { standL(-0.4, 0.12, 0);
        const hit = 19.55, mo = () => pal.parts.head.localToWorld(V(0.42, -0.2, 0.8));
        J.head.rotation.y = t < 18.75 ? Math.sin((t - 17.8) * 5.5) * 0.3 : -0.06; if (t > hit) { J.head.rotation.z = -0.16 * Math.exp(-(t - hit) * 2) + Math.sin((t - hit) * 16) * 0.05 * Math.exp(-(t - hit) * 2); }
        pal.root.updateMatrixWorld(true); const c = mo(); const wind = E(19.3, 19.48), slam = ease.in(seg(t, 19.48, hit)), off = E(19.85, 20.25);
        const hp = V(0.06, 1.05, 0.5).lerp(V(0.45, 1.25, 0.65), wind).lerp(V(c.x + 0.14, c.y - 0.1, c.z + 0.02), slam).lerp(V(0.08, 0.8, 0.5), off);
        hold(news, 'left', hp, lerp(0, 1.0, slam) * (1 - off) - 0.25 * off); news.position.z += 0.0; H.reach(pal, 'right', V(-0.85, 0.66, 0.4));
        if (t < 18.75) { const a = (t - 17.8) * 6.5; fp = V(-0.4 + Math.cos(a) * 0.5, 1.55 + Math.sin(a * 1.7) * 0.16, 0.45 + Math.sin(a) * 0.3); fp.lerp(c, E(18.4, 18.75)); }
        else if (t < 19.53) { fp = mo(); fp.z += 0.04; } else fp = path(t, [[19.53, c.x, c.y, c.z + 0.05], [19.9, 0.25, 1.95, 0.2], [20.7, 0.1, 1.68, GZ + 0.3], [21.3, 0.12, 1.68, GZ]]);
        if (t > 21.3) fp = bonkAt(t, BONKS, 0.12, 1.68);
        fry = t < 19.6 ? 0 : -0.35; fs = t < 19.6 ? 0.72 : 1.3; mark.visible = t >= hit;
        mood(t < 18.4 ? 'sus' : t < 18.8 ? 'shock' : t < hit ? 'deadpan' : t < 20.9 ? 'pain' : t < 21.4 ? 'blank' : 'angry');
        post.flash = t > hit ? 0.18 * (1 - seg(t, hit, hit + 0.15)) : 0;
        cam(t, mix([-0.34, 1.45, 3.35], WIDE[0], E(21.0, 21.4)), mix([-0.35, 1.35, 0], WIDE[1], E(21.0, 21.4)), 36, [[hit, 0.05, 0.4]]);
      }
    } else if (step === 4) { // ---- no more wall
      arrow.visible = donut.visible = news.visible = false; const BOOM = 24.75;
      if (t < 23.95) { present(3, 22.65, 'left'); H.reach(pal, 'right', V(-0.85, 0.66, 0.4)); mood(t < 23.1 ? 'angry' : 'evil');
        cam(t, mix(WIDE[0], [-0.28, 1.45, 4.0], E(23.0, 23.5)), mix(WIDE[1], [-0.3, 1.33, 0], E(23.0, 23.5)));
      } else if (t < 27.3) {
        standL(-0.55, -0.1, t < BOOM + 0.5 ? 0.55 : lerp(0.55, 0.1, E(BOOM + 0.5, BOOM + 1)));
        const up = E(23.95, 24.5), down = ease.in(seg(t, 24.55, BOOM)), back = E(25.4, 25.9);
        const hp = V(-0.08, 1.1, 0.5).lerp(V(0.02, 1.62, 0.15), up).lerp(V(-0.1, 1.05, -0.6), down).lerp(V(0.06, 0.74, 0.3), back);
        hold(hammer, 'left', hp, -(lerp(0, 0.6, up) * (1 - down)) + 0.9 * down * (1 - back) - 3.0 * back); hammer.rotation.x = -0.9 * down * (1 - back); H.reach(pal, 'right', V(-0.95, 0.75, 0.2));
        J.head.rotation.y = 0.3 * E(25.6, 26.0) * (1 - E(26.6, 26.9));
        mood(t < BOOM ? 'angry' : t < 25.5 ? 'shock' : t < 26.5 ? 'joy' : 'grin');
        fp = t < BOOM ? bonkAt(t, BONKS, 0.12, 1.68) : path(t, [[BOOM, 0.3, 1.75, -0.5], [25.4, 0.0, 2.0, -0.7], [26.1, 0.2, 1.7, -0.55], [26.6, 0.66, 1.6, -0.7], [27.3, 0.68, 1.65, -1.7]]);
        const w = E(BOOM, BOOM + 0.6); cam(t, mix([-0.26, 1.55, 4.1], [-0.05, 1.65, 5.0], w), mix([-0.28, 1.38, -0.4], [-0.08, 1.38, -0.6], w), 36, [[BOOM, 0.09, 0.8]]);
      } else { // free! he runs to wave goodbye
        const u = seg(t, 27.9, 29.55); standL(lerp(-0.55, 0.07, ease.inOut(u)), lerp(-0.1, -0.56, u), lerp(0.1, Math.PI - 0.0, E(27.8, 28.3))); walk(u);
        const wv = Math.sin(t * 12) * 0.15; H.reach(pal, 'left', pal.root.localToWorld(V(0, 0, 0)).add(V(-0.35 + wv, 1.75, -0.2))); H.reach(pal, 'right', V(pal.root.position.x + 0.45 - wv, 1.75, pal.root.position.z - 0.2));
        mood('joy'); fp = V(0.7 + Math.sin(t * 6) * 0.05, 1.65 + Math.sin(t * 9) * 0.05, -1.7);
        cam(t, mix([-0.05, 1.65, 5.0], [0.05, 1.62, 4.4], u), mix([-0.08, 1.38, -0.6], [0.1, 1.38, -0.8], u));
      }
      const b = t - BOOM; if (b >= 0) walls.forEach((w, i) => { const d = Math.max(0, b - i * 0.04), dir = [[-4.2, 2.4], [4.2, 2.4], [0.5, 1.2], [0.3, 6]][i]; w.position.set(w.home.x + dir[0] * d, w.home.y + dir[1] * d - 4.5 * d * d, w.home.z - 3.0 * d); w.rotation.set(-d * 2.2, 0, (i === 0 ? 1 : -1) * d * 2.5); w.visible = d < 1.3; });
    } else { // ---- the cleanest glass in the world (seen from outside)
      arrow.visible = donut.visible = news.visible = hammer.visible = false; walls.forEach((w) => { w.visible = false; });
      const BK = 29.6, s = t - BK; const slide = ease.inOut(seg(t, 30.9, 31.8)), away = ease.out(seg(t, 31.95, 32.4));
      pal.root.position.set(0.07, -0.16 * slide, -0.49 + 0.34 * away); pal.root.rotation.y = Math.PI;
      pal.parts.head.scale.set(1 + 0.13 * (1 - away), 1 - 0.04 * (1 - away), 1 - 0.18 * (1 - away));
      H.reach(pal, 'left', V(-0.4, lerp(1.62, 1.05, slide), WZ + 0.3).lerp(V(-0.4, 0.7, -0.3), away)); H.reach(pal, 'right', V(0.54, lerp(1.62, 1.05, slide), WZ + 0.3).lerp(V(0.55, 0.7, -0.3), away));
      pal.root.updateMatrixWorld(true);
      { const front = pal.parts.head.localToWorld(V(0, 0, 0.66)); pal.root.position.z += (WZ + 0.015 - front.z) * (1 - away); }
      J.head.rotation.z = Math.sin(t * 5) * 0.06 * (1 - away) + 0.1 * slide * (1 - away); J.head.rotation.y = -0.42 * E(32.5, 32.9) * (1 - E(34.0, 34.4));
      glassM.opacity = 0.3; pal.hat.visible = false; looseHat.visible = true; const h = clamp01(s / 0.55); looseHat.position.set(0.07 + 0.55 * h, lerp(1.78, 0.05, h * h) + Math.sin(h * Math.PI) * 0.12, -0.5 + 0.35 * h); looseHat.rotation.set(h * 0.2, h * 5, h * 0.15); looseHat.scale.setScalar(0.27);
      mood(t < 30.35 ? 'dizzy' : t < 31.9 ? 'pain' : t < 32.7 ? 'blank' : t < 33.5 ? 'shock' : 'teary');
      breath.visible = true; breath.position.set(0.07, 1.27 - 0.3 * slide, WZ - 0.012); breath.material.opacity = (0.35 + 0.25 * Math.sin(t * 5)) * (1 - seg(t, 33.0, 34.0)) * seg(s, 0.1, 0.5); breath.scale.setScalar(0.8);
      if (s >= 0 && s < 0.35) { pow.visible = true; pow.position.set(-0.19, 1.82, WZ - 0.1); pow.scale.setScalar(0.3 + s * 0.6); pow.material.opacity = 1 - seg(s, 0.2, 0.35); }
      hero.root.position.set(-0.5, -0.04, -0.2); hero.root.rotation.y = Math.PI + 0.12; wipe = V(-0.34 + Math.cos(t * 3.2) * 0.04, 1.02 + Math.sin(t * 3.2) * 0.07, -0.66);
      fp = path(t, [[BK, 0.55, 1.7, -1.5], [31.6, 0.46, 1.75, -1.3], [32.4, 0.55, 1.62, -0.95], [33.2, 0.48, 1.57, -0.72], [36, 0.45, 1.55, -0.68]]); fp.y += Math.sin(t * 11) * 0.025; fry = Math.PI + 0.45; fs = 1.3;
      face.position.set(0.1, 1.6, -2.4); face.intensity = 3.4;
      cam(t, mix([0.01, 1.52, -4.4], [0.03, 1.52, -4.15], E(29.6, 31)), [0.02, 1.34, -0.8], 36, [[BK, 0.07, 0.5]]);
    }
    if (t >= 8.45 && step < 5) { // still stuck beside the opening, then it flies off with the wall
      const d = Math.max(0, t - 24.75); arrow.visible = d < 1.3; arrow.scale.setScalar(1.3); arrow.rotation.set(-d * 2.2, 0, d * 3); arrow.position.set(0.1 - 1.6 * d, 1.09 + 2.0 * d - 4.5 * d * d, WZ + 0.1 + 0.3 * d); }
    if (step === 4 && t > 26.7) { // lets go of the hammer: it falls and stays on the floor
      const f = ease.in(seg(t, 26.7, 27.15)); hold(hammer, 'left', V(0.06, 0.74, 0.3), -3.0); const from = hammer.position.clone(); hammer.position.lerpVectors(from, V(0.25, 0.09, 0.4), f); hammer.rotation.set(0, 0, lerp(-3.0, -Math.PI / 2, f)); }
    // Hussly steps out of the way just before the dash: the pane is spotless now
    if (step === 4 && t > 27.3) { const m = E(27.3, 28.1); hero.root.position.set(lerp(0.14, -0.62, m), lerp(-0.08, -0.12, m), lerp(-1.3, -1.3, m)); wipe = V(lerp(wipe.x, -0.42, m), wipe.y, lerp(WZ - 0.05, -1.2, m)); }
    { const sh = H.reach(hero, wipeSide, wipe); H.reach(hero, wipeSide === 'right' ? 'left' : 'right', V(hero.root.position.x + (step === 5 ? -0.45 : 0.45), 0.55, hero.root.position.z)); cloth.position.copy(sh).add(V(0, 0.04, step === 5 ? -0.12 : 0.09)); cloth.rotation.z = Math.sin(t * 3.2) * 0.3; }
    hero.joints.head.rotation.y = Math.sin(t * 0.8) * 0.06; hero.joints.head.rotation.x = 0.08;
    fly.position.copy(fp); fly.rotation.set(0.15, fry, frz + Math.sin(t * 13) * 0.06); fly.scale.setScalar(fs);
    const sitting = (t > 14.05 && t < 14.95) || (t > 18.75 && t < 19.53);
    wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (sitting ? 0.15 : 0.35 + 0.55 * Math.sin(t * 95)); });
    for (const q of [...BONKS, 8.7, 9.25]) { const d = t - q; const active = (q === 8.7 || q === 9.25) ? (t > 8.45 && t < 9.6) : !(t > 8.45 && t < 9.6) && !(t > 13.55 && t < 15.95) && !(t > 17.8 && t < 21.0); if (active && d >= 0 && d < 0.2 && step < 4.5) { pow.visible = true; pow.position.set(fp.x - 0.04, fp.y + 0.02, WZ + 0.04); pow.scale.setScalar(0.26 + d * 1.1); pow.material.opacity = 1 - seg(d, 0.1, 0.2); } }
    const bb = t - 24.75; bits.burst(bb < 1.2 ? bb : -1, -0.2, 1.3, WZ, 1.3); dust.update(t, -0.1, 0.1, WZ - 0.2, bb >= 0 ? clamp01(1 - bb / 1.6) : 0, 1.6, 0.9, 0.8);
    sparkle.update(t, (X0 + XM) / 2, 1.35, WZ + 0.03, 0.3, (t > 27.4 && t < 28.3) ? 1 : 0);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.5, 0.92], exposure: 1.02 };
}
