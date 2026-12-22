// "1s 1m 10m 1h": four marshmallows stand ready on the camp table, the farmer walks in, shows each one and says its time himself.
// What went wrong stays on him: goo on the chin -> burned mouth -> soot and a smoking hat. Last: Hussly's giant one and the bite nobody saw.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1, spring } from '../story/fx.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const set = H.camp(); set.group.children.forEach((c) => { if (c.isGroup && c.position.x === -2.5 && c.position.z === -2.6) c.visible = false; }); // no tent behind the close-ups
  scene.fog = new THREE.Fog('#26346c', 9, 34);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const TOP = 0.5, TZ = 0.86, PZ = 0.22; H.table({ x: 0.3, y: TOP, z: TZ, w: 3.4, d: 0.62 });
  const FIRE = V(-2.05, 0, 0.95), fire = H.fire(0.62); fire.position.copy(FIRE);
  // four ready sticks in labelled blocks
  const NAMES = ['1s', '1m', '10m', '1h'], X = [-0.5, -0.17, 0.17, 0.5];
  const mms = X.map((x, i) => { const m = H.marshmallow(0.085); const g = H.group(); g.position.set(x, TOP, TZ); H.put(g, H.box(0.25, 0.15, 0.17, 0.035), H.std('#2a2624', { roughness: 0.6 }), 0, 0.075, 0);
    const lt = H.tex(160, 96, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e2'; c.font = '900 64px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], w / 2, h / 2 + 4); });
    const l = H.put(g, new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshStandardMaterial({ map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.35, roughness: 0.7 }), 0, 0.075, 0.0865); l.castShadow = false; return m; });
  const big = H.marshmallow(0.23), piece = H.marshmallow(0.1); big.cook(0.42); piece.cook(0.4); piece.stick.visible = false;
  const flame = H.fire(0.3, { logs: false }), smoke = H.puffs(18, '#c9cbd6'), hatSmoke = H.puffs(10, '#b9bcc8'), steam = H.puffs(12, '#ffffff'), ash = H.bits(46, '#1a1513', 0.03), stars = H.sparkles(9), crumbs = H.bits(12, '#fff4e0', 0.016);
  const face = new THREE.PointLight('#ffd2a0', 0, 7, 1.4); scene.add(face);
  const sootT = H.tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { const x = 64 + Math.cos(i * 2.4) * (i * 1.7), y = 64 + Math.sin(i * 2.4) * (i * 1.1), q = g.createRadialGradient(x, y, 0, x, y, 18); q.addColorStop(0, 'rgba(15,10,8,.55)'); q.addColorStop(1, 'rgba(15,10,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
  const smear = (x, y, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sootT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); m.position.set(x, y, 0.645); pal.parts.head.add(m); return m; };
  const soot = [smear(0, -0.34, 0.9, 0.5), smear(-0.42, 0.12, 0.4, 0.4), smear(0.4, 0.2, 0.34, 0.3)];
  const gooM = H.std('#fff6e6', { roughness: 0.35 }), goo = [[0.2, -0.47, 0.1], [0.06, -0.53, 0.085], [0.31, -0.36, 0.06], [-0.1, -0.5, 0.055], [0.13, -0.62, 0.05]].map(([x, y, r]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), gooM); o.position.set(x, y, 0.64); o.scale.z = 0.5; pal.parts.head.add(o); return o; });
  // hot face: warm the skin of the head only
  const skins = []; pal.parts.head.traverse((o) => { if (o.isMesh && o.material?.color && !Array.isArray(o.material) && o.material.color.getHexString() === new THREE.Color('#dba673').getHexString()) { o.material = o.material.clone(); skins.push([o.material, o.material.color.clone()]); } });
  const HOT = new THREE.Color('#e2452c'), setHot = (u) => skins.forEach(([m, c]) => m.color.copy(c).lerp(HOT, u));
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0011 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const chew = (t, a, b) => (t > a && t < b ? Math.sin((t - a) * 19) * 0.035 : 0);
  // spoken lines (the mouth moves in these windows); same anchors as "calls" in queue/hx20261222b.json
  const SAY = [[1.25, 1.85], [2.75, 3.6], [6.45, 7.5], [8.4, 9.15], [12.1, 12.8], [13.85, 15.05], [15.9, 16.85], [19.0, 20.0], [25.45, 26.6], [31.45, 32.35], [33.45, 34.3], [38.6, 39.0]];
  const talks = (t) => SAY.some(([a, b]) => t >= a && t < b) && Math.sin(t * 24) > -0.25;
  const mood = (t, f) => pal.setFace(talks(t) ? 'talk' : f);
  const WIDE = [[0, 1.3, 4.75], [0, 1.13, 0]], MED = [[0, 1.32, 3.9], [0, 1.27, 0]], CLOSE = [[0, 1.36, 3.4], [0, 1.33, 0]];
  const T = [2.1, 7.8, 15.3, 25.0], CU = [[3.75, 4.75], [9.3, 11.1], [16.9, 18.9], [26.6, 29.0]], TE = 32.6;

  function pose(mm, side, hand, tip) { const h = H.reach(pal, side, hand); H.stickTo(mm, h, tip); return tip; }
  const rest = (side) => H.reach(pal, side, V(side === 'left' ? 0.36 : -0.36, TOP + 0.06, 0.56));

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0011 });
    set.light.set(1); hero.root.visible = false; big.visible = piece.visible = false; big.bite(0); setHot(0);
    fire.update(t, 0.85 + noise1(t * 3) * 0.08); flame.visible = false; flame.update(t, 0); ash.burst(-1, 0, 0, 0); crumbs.burst(-1, 0, 0, 0);
    let sp = 0, sPos = V(0, 0, 0), st = 0, stPos = V(0, 0, 0), star = 0;
    const step = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : t < TE ? 3 : 4;
    mms.forEach((m, i) => { m.visible = i > step; m.bite(0); m.body.visible = true; m.cook(0); if (i > step) { m.position.set(X[i], TOP + 0.44, TZ); m.quaternion.identity(); m.stick.scale.y = 0.36; m.stick.position.y = -0.18; } });
    goo.forEach((g, i) => { g.visible = t > 5.4 && t < 11.75; if (g.visible) g.scale.set(1, 1 + 0.25 * seg(t, 5.4 + i * 0.2, 8), 0.5); });
    const sooty = t > 22.05; soot.forEach((s) => { s.visible = sooty; });
    stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    face.position.set(0.3, 1.55, 2.0); face.intensity = 4.2;

    if (step < 0) { // ---- walks in, all four are ready
      if (t < 1.1) { pal.walkAlongPath(t, 0, 1.1, [0.5, PZ], [0, PZ], { groundY: 0, endYaw: 0, amplitude: 0.55 }); J.head.rotation.y += 0.95; mood(t, 'happy'); }
      else { const w = ease.inOut(seg(t, 1.1, 1.35)); J.head.rotation.x = 0.16 * w; J.head.rotation.y = lerp(-0.4, 0.4, ease.inOut(seg(t, 1.2, 1.95))) * w; rest('left'); rest('right'); J.torso.position.y += Math.abs(Math.sin((t - 1.1) * 9)) * 0.03; mood(t, 'joy'); }
      cam(t, mix([0, 1.28, 4.9], WIDE[0], ease.out(seg(t, 0, 2))), WIDE[1], 36);
    } else if (step < 4) {
      const s = t - T[step], m = mms[step], side = step < 2 ? 'right' : 'left', q = side === 'right' ? -1 : 1, [ca, cb] = CU[step];
      m.visible = true;
      if (t < ca) { // picks it up, shows it, says the time
        const grab = ease.inOut(seg(s, 0, 0.3)), lift = ease.back(seg(s, 0.3, 0.6), 1.3), at = V(X[step], TOP + 0.44, TZ);
        const home = V(q * 0.36, TOP + 0.06, 0.56), low = V(X[step], TOP + 0.24, TZ - 0.08), up = V(q * 0.47, 0.98 + Math.sin(s * 5) * 0.008, 0.6);
        const hp = home.lerp(low, grab).lerp(up, lift); H.reach(pal, side, hp); rest(side === 'left' ? 'right' : 'left');
        const h = H.hand(pal, side), tip = lift > 0 ? at.clone().lerp(h.clone().add(V(q * 0.05, 0.36, 0.08)), lift) : at; if (lift > 0) H.stickTo(m, h, tip); else { m.position.copy(at); m.quaternion.identity(); m.stick.scale.y = 0.36; m.stick.position.y = -0.18; }
        const f = [['joy', 'happy'], ['worried', 'neutral'], ['smug', 'smug'], ['deadpan', 'deadpan']][step]; mood(t, s < 0.5 ? f[1] : f[0]);
        J.head.rotation.y = lerp(q * 0.3, q * 0.1, lift); J.head.rotation.z = q * -0.08 * lift; J.torso.rotation.y = q * 0.1 * lift; if (step === 3) { J.torso.rotation.x = 0.06; J.head.rotation.x = 0.08; }
        if (step === 2) J.head.rotation.x = -0.1 * lift;
        cam(t, mix(WIDE[0], [q * 0.05, 1.3, 4.35], ease.inOut(seg(s, 0.3, 1.1))), mix(WIDE[1], [q * 0.05, 1.17, 0], ease.inOut(seg(s, 0.3, 1.1))), 36);
      } else if (t < cb) { // over the fire
        const u = seg(t, ca, cb), c = t - ca, dip = step === 0 ? Math.sin(Math.PI * clamp01(c / 1.0)) : ease.out(seg(c, 0, 0.3));
        m.cook([0.02, lerp(0.02, 0.42, ease.inOut(seg(u, 0.12, 0.9))), lerp(0.05, 0.9, seg(u, 0.05, 0.85)), lerp(0.1, 1, seg(u, 0, 0.7))][step]);
        stand(pal, FIRE.x + 0.78, 0.5, -0.55); const wob = Math.sin(t * 3) * 0.012, tip = V(FIRE.x - 0.04, 1.02 - 0.2 * dip + wob, FIRE.z + 0.02); pose(m, 'right', V(FIRE.x + 0.5, tip.y - 0.13, FIRE.z - 0.02), tip); m.rotateY(t * (step ? 1.1 : 0));
        face.position.set(FIRE.x - 0.35, 1.5, 2.3); face.intensity = 3.4;
        const burn = step === 2 ? seg(u, 0.68, 0.8) : 0; if (burn > 0) { flame.visible = true; flame.position.set(tip.x, tip.y - 0.12, tip.z + 0.03); flame.update(t * 1.4, burn); }
        if (step === 3) { fire.update(t, lerp(0.8, 0.4, u)); sp = 0.6 * seg(u, 0.3, 0.6); sPos = tip.clone(); set.group.children[0].rotation.y = -c * 0.35; }
        if (step === 1) { st = 0.4; stPos = tip.clone(); }
        cam(t, mix([FIRE.x + 0.04, 0.92, 3.1], [FIRE.x + 0.04, 0.9, 2.92], u), [FIRE.x + 0.02, 0.76, FIRE.z], 32, step === 2 ? [[ca + 1.4, 0.04, 0.4]] : []);
      } else { // tastes it
        const c = t - cb, B = [0.6, 0.6, 4.3, 99][step], near = ease.inOut(seg(c, B - 0.3, B)) * (1 - seg(c, B + 0.14, B + 0.45)), bit = c > B;
        m.cook([0.02, 0.42, 0.95, 1][step]); m.bite(bit ? 1 : 0);
        const mo = H.mouthOf(pal), tip = V(q * 0.4, mo.y + 0.02, 0.66).lerp(V(mo.x + q * 0.03, mo.y - 0.03, mo.z + 0.06), near), hand = V(q * lerp(0.44, 0.3, near), lerp(0.98, 0.9, near), 0.58);
        if (step === 2 && c > 0.05 && c < 1.5) { tip.x += Math.sin(t * 30) * 0.03; hand.x += Math.sin(t * 30) * 0.03; }
        pose(m, side, hand, tip); rest(side === 'left' ? 'right' : 'left'); if (bit) crumbs.burst(c - B, mo.x, mo.y, mo.z + 0.05, 0.3);
        if (step === 0) { // raw and sticky
          J.head.rotation.x = chew(c, 0.65, 1.6) * 1.3; mood(t, c < 0.6 ? 'joy' : c < 1.35 ? 'happy' : c < 1.65 ? 'sus' : 'pain');
          if (c > 1.65) { J.head.rotation.z = Math.sin((c - 1.65) * 20) * 0.09 * Math.exp(-(c - 1.65) * 1.1); J.torso.rotation.x = -0.05; }
          cam(t, mix(MED[0], CLOSE[0], ease.inOut(seg(c, 1.3, 1.75))), mix(MED[1], CLOSE[1], ease.inOut(seg(c, 1.3, 1.75))), 36);
        } else if (step === 1) { // hot, then heaven
          const hot = seg(c, 0.8, 1.05) * (1 - seg(c, 2.35, 2.75)); setHot(hot * 0.75);
          if (hot > 0) { st = hot * 1.2; stPos = mo.clone().add(V(0, 0.02, 0.1)); J.head.rotation.x = -0.12 * hot; J.head.rotation.z = Math.sin(c * 17) * 0.09 * hot; H.reach(pal, 'left', V(0.3 + Math.sin(c * 34) * 0.07, 1.05, 0.62)); }
          if (c > 2.75) { const w = c - 2.75; J.torso.rotation.z = Math.sin(w * 7) * 0.08; J.head.rotation.z = Math.sin(w * 7 + 0.5) * 0.12; star = clamp01(w * 3); H.reach(pal, 'left', V(0.34, 1.0 + Math.sin(w * 7) * 0.05, 0.5)); }
          mood(t, c < 0.8 ? 'joy' : c < 2.6 ? 'panic' : 'love');
          cam(t, mix(MED[0], CLOSE[0], ease.inOut(seg(c, 0.7, 1.05))), mix(MED[1], CLOSE[1], ease.inOut(seg(c, 0.7, 1.05))), 36, [[cb + 0.8, 0.03, 0.4]]);
        } else if (step === 2) { // on fire: the first blow makes it bigger
          const boom = seg(c, 1.85, 2.0) * (1 - seg(c, 2.45, 2.6)), out = c > 3.05, burn = (1 - seg(c, 2.95, 3.1)) * (0.75 + boom * 0.6);
          if (!out) { flame.visible = true; flame.position.set(tip.x, tip.y - 0.12, tip.z + 0.03); flame.scale.setScalar(1 + boom * 2.1); flame.update(t * 1.4, burn); } if (c > 3.05 && c < 4.3) { sp = 0.9; sPos = tip.clone(); }
          const b1 = seg(c, 1.5, 1.65) * (1 - seg(c, 1.85, 1.95)), b2 = seg(c, 2.7, 2.85) * (1 - seg(c, 3.1, 3.2)); J.head.rotation.x = -0.1 * seg(c, 1.35, 1.5) * (1 - b1) * (1 - seg(c, 1.85, 2)) + 0.1 * (b1 + b2); J.head.rotation.y = q * 0.32 * (c > 0.2 && c < 3.2 ? 1 : 0);
          if (boom > 0) { J.torso.rotation.x = -0.18 * boom; J.head.rotation.x = -0.15 * boom; }
          mood(t, c < 1.4 ? 'panic' : c < 1.88 ? 'angry' : c < 2.6 ? 'terror' : c < 3.1 ? 'angry' : c < 4.15 ? 'deadpan' : c < 4.75 ? 'sus' : c < 5.9 ? 'pain' : 'dizzy');
          if (bit) J.head.rotation.x = chew(c, 4.35, 4.8) * 1.6; if (c > 4.8 && c < 5.9) { J.torso.rotation.x = 0.1 * Math.abs(Math.sin((c - 4.8) * 7)); sp = 0.8; sPos = mo.clone().add(V(-0.24, -0.06, 0.2)); }
          post.flash = 0.25 * boom * (1 - seg(c, 2.0, 2.2));
          const z = ease.inOut(seg(c, 3.0, 3.35)); cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), 36, [[cb + 0.05, 0.03, 1.3], [cb + 1.87, 0.09, 0.7], [cb + 4.3, 0.025, 0.3]]);
        } else { // fell asleep: charcoal, then dust
          const wake = c > 0.75, gone = c > 1.6; m.body.visible = !gone;
          if (!wake) { J.torso.rotation.x = 0.1 + Math.sin(c * 3) * 0.02; J.head.rotation.x = 0.2 + Math.sin(c * 3) * 0.04; J.head.rotation.z = -0.18; } else { const k = spring(c, 0.75, 3, 5); J.torso.rotation.x = -k * 0.12; J.head.rotation.x = c > 2.4 ? 0.18 * ease.inOut(seg(c, 2.4, 2.9)) : -k * 0.15; J.head.rotation.y = q * 0.3 * seg(c, 0.8, 1) * (1 - seg(c, 2.1, 2.5)); }
          if (gone) ash.burst(c - 1.6, tip.x, tip.y, tip.z, 0.26, TOP); sp = gone ? Math.max(0, 1 - (c - 1.6)) : 0.5; sPos = tip.clone();
          mood(t, !wake ? 'sleep' : c < 1.6 ? 'shock' : c < 2.4 ? 'blank' : 'teary');
          cam(t, mix(MED[0], CLOSE[0], ease.inOut(seg(c, 1.7, 3.4))), mix(MED[1], CLOSE[1], ease.inOut(seg(c, 1.7, 3.4))), 36);
        }
      }
    } else { // ---- Hussly's
      const s = t - TE, shareA = ease.inOut(seg(s, 3.75, 4.5)), gone = s > 5.55;
      stand(hero, 0.98, PZ, -0.14); hero.applyIdleBreathing(t, 3);
      const slide = ease.back(clamp01(s / 0.55), 1.2), give = ease.inOut(seg(s, 1.5, 2.1)), low = ease.inOut(seg(s, 3.2, 3.7));
      const tip = V(lerp(1.2, 0.5, slide), 1.06, 0.72).lerp(V(0.44, 1.02, 0.72), give).lerp(V(0.5, 0.84, 0.74), low);
      const hh = H.reach(hero, 'right', V(0.76, lerp(0.7, 0.6, low), 0.62)); H.reach(hero, 'left', V(1.34, TOP + 0.06, 0.56)); H.stickTo(big, hh, tip); st = 0.45; stPos = tip.clone().add(V(0, 0.28, 0));
      hero.joints.head.rotation.y = s < 1.2 ? 0 : -0.42 * ease.inOut(seg(s, 1.2, 1.7)); hero.joints.head.rotation.x = 0.02;
      J.head.rotation.y = 0.5 * ease.inOut(seg(s, 0.4, 0.7)); rest('right'); rest('left');
      mood(t, s < 0.55 ? 'teary' : s < 1.6 ? 'shock' : s < 3.3 ? 'love' : s < 5.55 ? 'happy' : 'shock'); star = s > 1.6 && s < 3.4 ? 1 : 0;
      if (s > 1.7 && s < 3.4) { const w = s - 1.7; J.torso.rotation.z = Math.sin(w * 8) * 0.05; H.reach(pal, 'right', V(0.1, 0.88, 0.62)); H.reach(pal, 'left', V(0.42, 0.82, 0.6)); }
      if (s > 3.3) { big.bite(1); const P = V(0.2, 1.04, 0.62).lerp(V(0.82, 1.3, 0.62), shareA); const h2 = H.reach(pal, 'left', P.clone().add(V(0, -0.1, -0.06))); piece.visible = !gone; piece.position.set(h2.x + 0.02, h2.y + 0.12, h2.z + 0.1); piece.quaternion.identity(); if (gone) crumbs.burst(s - 5.55, piece.position.x, piece.position.y, piece.position.z, 0.4, TOP); }
      if (s > 5.55) { J.head.rotation.z = spring(s, 5.55, 4, 5) * 0.12; star = 0; hero.joints.head.rotation.x += Math.sin((s - 5.6) * 20) * 0.03 * (s < 6.5 ? 1 : 0); }
      face.position.set(0.5, 1.6, 2.2); face.intensity = 5.2;
      if (s < 1.3) { const u = ease.inOut(seg(s, 0, 0.6)); cam(t, mix(CLOSE[0], [0.25, 1.36, 3.8], u), mix(CLOSE[1], [0.25, 1.3, 0], u), 36); } else { const u = ease.inOut(seg(s, 1.3, 5.4)); cam(t, mix([0.44, 1.28, 5.6], [0.44, 1.28, 5.15], u), [0.44, 1.12, 0], 38); }
    }
    smoke.update(t, sPos.x, sPos.y + 0.05, sPos.z, sp, 0.6, 0.05, 0.2); steam.update(t, stPos.x, stPos.y + 0.06, stPos.z, st, 0.35, 0.05, 0.12);
    { const h = pal.hat.getWorldPosition(V(0, 0, 0)); hatSmoke.update(t, h.x + 0.1, h.y + 0.16, h.z, t > 22.05 && !(t > CU[3][0] && t < CU[3][1]) ? 0.4 : 0, 0.3, 0.05, 0.12); const m = H.mouthOf(pal); stars.update(t, m.x, m.y + 0.15, m.z + 0.05, 0.42, star); }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.28, 0.5, 0.9], exposure: 1.08 };
}
