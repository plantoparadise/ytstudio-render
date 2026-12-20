// "Nobody looks the Titans in the eye. I did." : reference scene for the AURA look (aura_kit.js).
// 0 rule | 1 except me | 2 AURA WALK (drop) | 3 friend looks down | 4 "Eyes up." | 5 friend looks up, walk, galaxy | 6 titan steps in
// 7 titan line | 8 stare | 9 "You blinked first." | 10 titan shocked -> kneels -> every titan kneels -> walk off
import { createHusslyGLB } from '../story/hero.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { createFarmer } from '../story/friend.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500);
  const N = 11, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 }));
  const S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speaking = (t, i) => WT.some(([a, b]) => a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.03);

  const mouth = makeMouth(timings);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  const L = K.night(), floor = K.floor({ w: 24, z0: -30, z1: 22 }); K.street({ z0: -30, z1: 22, x: 11 }); K.castle(-36);

  // cast
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9);
  hero.root.traverse((o) => { const m = o.material; if (o.isMesh && m?.color && !m.map && m.color.getHSL({}).l > 0.75) { o.material = m.clone(); o.material.color.set('#8f94a6'); } }); // white shoes blow out at night
  const cloth = ['#7d2233', '#2f5b8f', '#2d6b46', '#8a5a22', '#5c3b86', '#b9b2a4'];
  const folk = Array.from({ length: 16 }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i % 6], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); const s = i % 2 ? 1 : -1; return { a, s, x: s * (2.5 + ((i * 37) % 5) * 0.42), z: -9 + i * 1.12 }; });
  const T = [K.titan(), K.titan()]; // close-up giants
  const army = Array.from({ length: 16 }, (_, i) => { const a = K.titan({ lod: 'lo' }); a.s = i % 2 ? 1 : -1; a.row = i >> 1; a.root.position.set(a.s * 5.2, 0, 4 + a.row * 5.2); a.root.rotation.y = -a.s * Math.PI / 2; return a; });

  // effects
  const rocks = K.rocks(170), trails = K.trails(18), motes = K.motes(280), gal = K.galaxy({ pos: [0, 20, -38], r: 15 }), crack = K.groundBolt('#c4d6ff'), crackR = K.groundBolt('#ff3a4c', 4.2, 7);
  const sky = K.bolts([[[-24, 15, -34], [24, 19, -36], 0.09], [[-20, 27, -36], [-2, 14, -34]], [[20, 28, -36], [4, 13, -34]]]);
  const hl = new THREE.PointLight('#cfdcff', 0, 10, 1.5), face = new THREE.PointLight('#ffe9dd', 0, 7, 1.4), ember = new THREE.PointLight('#ff5a2a', 0, 16, 1.3); scene.add(hl, face, ember);
  const eyeM = new THREE.SpriteMaterial({ map: K.tex(128, 128, (g) => { g.translate(64, 64); for (const [a, b] of [[60, 3], [3, 60]]) { const q = g.createRadialGradient(0, 0, 0, 0, 0, 60); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,60,80,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill(); } }), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
  const glint = new THREE.Sprite(eyeM); scene.add(glint);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 6, aperture: 0.001, desat: 0, capY: 0.79 };
  const H = hero.height || 1.8;
  const tDrop = S(2).t0 + 0.15, tUp = S(5).t0, tGal = tUp + 4.4, tStep2 = tUp + 7.4, tIn = S(6).t0, tFoot = tIn + 0.75, tDOWN = wordT(/DOWN/, 7, S(7).t0 + 1.6), tEnd = S(10).t0, tKnee = tEnd + 2.3, tArmy = tEnd + 3.9, tOut = tEnd + 7.3;
  const kicks = [[0.35, 0.06, 0.5], [1.6, 0.06, 0.5], [2.9, 0.06, 0.5], [tDrop, 0.22, 1.0], [tStep2, 0.2, 0.9], [tFoot, 0.4, 1.0], [tDOWN, 0.12, 0.7], [tKnee, 0.45, 1.2]];
  for (let r = 0; r < 8; r++) kicks.push([tArmy + 0.75 + r * 0.22, 0.12, 0.4]);
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

  // the hero's walk: slow, heavy, hands low, never hurried
  const walk = (a, x, z, t, sp = 1.25, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.applyWalkCycle(0, { amplitude: 0.4, distanceMeters: t * sp, lean: 0.02 }); if (a.joints.head) a.joints.head.rotation.x = -0.04; };
  const still = (a, x, z, t, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.applyIdleBreathing(t, x * 7); };
  const kneel = (a, u, look = 0.75) => { const J = a.joints, e = ease.inOut(clamp01(u)); J.hips.position.y = lerp(2.0, 0.95, e); J.leftLeg.rotation.x = lerp(0, -1.42, e); J.rightLeg.rotation.x = lerp(0, 1.25, e); J.torso.rotation.x = lerp(0, 0.55, e); J.head.rotation.x = lerp(0, look, e); J.leftArm.rotation.x = lerp(0, -0.9, e); J.rightArm.rotation.x = lerp(0, -0.7, e); };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0008, capY: 0.79 });
    L.sky.uniforms.dark.value = 0; L.key.intensity = 1.7; L.rim.intensity = 3; hl.intensity = 0; face.intensity = 0; ember.intensity = 0; glint.visible = false;
    for (const a of [hero, pal]) a.root.visible = false; for (const a of T) a.root.visible = false; for (const a of army) a.root.visible = false;
    let side = 0, hx = 0, hz = 0, power = 0, galU = 0, boltU = 0, crowd = 1, liftP = 0;
    const behind = (z, dz = 7.5) => { T.forEach((g, i) => { g.root.visible = true; g.root.position.set((i ? 1 : -1) * 4.3, 0, z - dz - i * 2.6); g.root.rotation.y = i ? -0.12 : 0.12; g.face('angry'); g.walk(t + i * 0.9, 2.2); g.j.head.rotation.x = 0.35; }); };

    if (t < S(1).t0) { // ---- 0: the rule. giants tower over the street, crowd drops its eyes
      const u = seg(t, 0, S(1).t0), tt = wordT(/TITANS/, 0, 2); hz = -3 + t * 1.1; walk(hero, 0, hz, t, 1.1); behind(hz, 7);
      if (t < tt - 0.25) cam(t, mix([-1.7, 0.5, 6.4], [-1.2, 0.55, 5.6], ease.out(u)), [0.3, 4.3, -5], 52); // low: street to crowns
      else { const v = seg(t, tt - 0.25, S(1).t0); const g = T[1]; cam(t, mix([0.6, 2.2, hz + 5.5], [0.4, 2.0, hz + 4.2], ease.out(v)), mix([1.4, 7.2, hz - 8], [0.3, 3.4, hz - 4], ease.inOut(v)), 46); g.j.head.rotation.x = 0.45; }
      ember.position.set(0, 3, hz - 5); ember.intensity = 26; face.position.set(0.8, 2.2, hz + 2); face.intensity = 7;
    } else if (t < tDrop) { // ---- 1: "Except me." boot close-up
      const u = seg(t, S(1).t0, tDrop); hz = 1.2 + (t - S(1).t0) * 1.1; walk(hero, 0, hz, t, 1.1); behind(hz); cam(t, mix([-0.55, 0.22, hz + 1.9], [-0.35, 0.26, hz + 1.35], u), [0.05, 0.55, hz], 40); face.position.set(0.6, 0.8, hz + 1.5); face.intensity = 5; post.capY = 0.82;
    } else if (t < S(3).t0) { // ---- 2: AURA. stone leaves the ground
      const d = t - tDrop, v = S(3).t0 - tDrop; hz = -4 + d * 1.15; walk(hero, 0, hz, t, 1.15); behind(hz, 8.5); power = ease.out(clamp01(d / 0.9)); liftP = power;
      const a = ease.out(clamp01(d / 1.0)), b = ease.inOut(clamp01((d - 1.2) / (v - 1.4)));
      cam(t, d < 1.1 ? mix([-0.5, 0.5, hz + 2.4], [0, 1.15, hz + 7.4], a) : mix([0, 1.15, hz + 7.4], [0.15, 1.45, hz + 2.7], b), mix([0, 1.0, hz], [0, 1.35, hz], b), 44);
      post.flash = Math.max(0, 0.35 - d * 5); post.ca = Math.max(0, 1 - d * 2.2); post.blur = Math.max(0, 0.8 - d * 2.5);
    } else if (t < tUp) { // ---- 3/4: friend looks down, hero: "Eyes up."
      power = 0.8; liftP = 0.5;
      if (t < S(4).t0) { const u = seg(t, S(3).t0, S(4).t0); hz = 0 + (t - S(3).t0) * 0.7; walk(hero, -0.8, hz, t, 0.7); still(pal, 0.8, hz, t); const k = ease.inOut(clamp01((u - 0.3) / 0.45)); pal.setFace('worried'); pal.joints.head.rotation.x = 0.62 * k; pal.joints.torso.rotation.x = 0.2 * k; pal.applyWalkCycle(0, { amplitude: 0.3, distanceMeters: t * 0.7, lean: 0.05 + 0.16 * k }); pal.joints.head.rotation.x = 0.62 * k; behind(hz); cam(t, mix([0.1, 1.25, hz + 6.4], [0.15, 1.2, hz + 5.7], u), [0.02, 1.15, hz], 45); post.capY = 0.17; }
      else { const u = seg(t, S(4).t0, tUp); hz = 1.6; still(hero, -0.5, hz, t, 0.42); hero.joints.head.rotation.y = 0.22; still(pal, 1.0, hz - 0.1, t); behind(hz); cam(t, mix([0.15, 1.62, hz + 2.3], [0.08, 1.6, hz + 1.95], u), [-0.42, 1.42, hz], 40); post.aperture = 0.004; }
      hx = -0.1;
    } else if (t < tIn) { // ---- 5: he looks up. they walk. the sky opens
      const d = t - tUp; power = 0.9;
      if (d < 2.0) { hz = 1.6; const k = ease.back(clamp01((d - 0.35) / 0.55), 1.2); still(pal, 0.35, hz, t); pal.setFace(d < 0.6 ? 'worried' : 'deadpan'); pal.joints.head.rotation.x = lerp(0.6, -0.1, k); pal.joints.torso.rotation.x = lerp(0.22, -0.03, k); behind(hz); cam(t, mix([0.1, 0.95, hz + 3.6], [0.45, 1.2, hz + 4.3], ease.out(d / 2)), [0.35, 1.2, hz], 38); hx = 0.4; post.aperture = 0.003; }
      else if (d < 4.4) { const u = (d - 2) / 2.4; hz = -1 + (d - 2) * 1.2; walk(hero, -0.78, hz, t, 1.2); walk(pal, 0.78, hz - 0.1, t + 0.5, 1.2); pal.setFace('deadpan'); behind(hz); liftP = 0.7; const e = ease.inOut(u); cam(t, [lerp(0, 3.2, e * e), lerp(0.7, 1.25, e), hz + lerp(6.8, 4.2, e)], [0.02, 1.15, hz], 47); }
      else if (d < 7.4) { const v = d - 4.4; hz = -2 - v * 1.0; walk(hero, 0.8, hz, t, 1.0, Math.PI); walk(pal, -0.8, hz, t + 0.5, 1.0, Math.PI); galU = clamp01((v - 0.35) / 0.8); boltU = v < 1.2 ? 1 : 0.55 + 0.45 * Math.sin(t * 9); L.sky.uniforms.dark.value = 0.85; post.desat = 0.75; cam(t, [0.1, lerp(0.55, 0.8, v / 3), hz + 6.6], [0, lerp(4.2, 4.6, v / 3), hz - 4], 56); L.rim.intensity = 4; hl.position.set(0, 5, hz - 6); hl.intensity = 16 * galU; power = 0.5; post.flash = Math.max(0, 0.5 - Math.abs(v - 0.35) * 5); }
      else { const v = d - 7.4; hz = 3 + v * 0.9; walk(hero, -0.75, hz, t, 0.9); walk(pal, 0.85, hz - 0.2, t + 0.5, 0.9); pal.setFace('deadpan'); post.desat = 0.7; liftP = 0.5; const e = ease.out(v / 1.6); cam(t, mix([-0.9, 0.25, hz + 1.7], [0.5, 0.9, hz + 7.6], e), mix([-0.5, 0.45, hz], [0.02, 1.7, hz], e), 47); post.flash = Math.max(0, 0.3 - v * 5); }
    } else if (t < S(7).t0) { // ---- 6: the giant steps in front of them
      const d = t - tIn; side = 1; hz = 0; const g = T[0]; g.root.visible = true; g.root.rotation.y = Math.PI; power = 0.35; post.desat = 0.35;
      still(hero, -0.5, hz, t, Math.PI); still(pal, 0.8, hz + 0.2, t, Math.PI);
      if (d < 1.45) { const v = clamp01(d / 0.75); g.root.position.set(0.6, 0, -4.2); g.stand(t); const e = ease.inOut(v); g.j.rLeg.rotation.x = lerp(-1.05, 0, e * e); g.j.rKnee.rotation.x = lerp(0.95, 0, e * e); cam(t, mix([-4.6, 0.5, 4.2], [-4.2, 0.45, 4.4], clamp01(d / 1.45)), [0.3, 2.1, -4.2], 46); hero.root.visible = pal.root.visible = false; }
      else { const u = (d - 1.45) / (S(7).t0 - tIn - 1.45); g.root.position.set(0, 0, -7.2); g.stand(t); g.j.head.rotation.x = 0.45; g.j.spine.rotation.x = 0.14; cam(t, mix([0.4, 0.55, 5.4], [0.3, 0.7, 4.6], ease.out(u)), mix([0, 3.4, -5], [0, 5.2, -6], ease.inOut(u)), 54); }
      ember.position.set(2, 4, -3); ember.intensity = 20;
    } else if (t < S(9).t0) { // ---- 7/8: giant's face, then the stare
      const g = T[0]; g.root.visible = true; g.root.position.set(0, 0, -7.2); g.root.rotation.y = Math.PI * 0; g.stand(t); crowd = 0; const eye = [0, 9.45, -6.4];
      const b = t > tDOWN ? ease.out(clamp01((t - tDOWN) / 0.25)) : 0, u = seg(t, S(7).t0, S(8).t0);
      if (t < S(8).t0) { g.face('angry', mouth(t, 7), t); g.j.head.rotation.x = 0.12; cam(t, [lerp(0.5, 0.2, u), 9.2, eye[2] + lerp(4.6, 3.9, u) - b * 0.7], [0, 9.3, eye[2]], 40, 0.6); L.key.intensity = 0.9; L.rim.intensity = 2.2; ember.position.set(4.5, 6.5, -5); ember.intensity = 12; post.ca = b * Math.max(0, 1 - (t - tDOWN) * 2.5) * 0.8; post.capY = 0.82; }
      else { g.root.visible = false; hz = 0; still(hero, 0, hz, t, 0.1); power = 0.2; crowd = 1; cam(t, [0.1, 1.5, 2.6], [0.02, 1.42, 0], 36); post.aperture = 0.004; }
    } else if (t < tEnd) { // ---- 9: "You blinked first."
      const u = seg(t, S(9).t0, tEnd); hz = 0; still(hero, 0, hz, t, 0.1); hero.joints.head.rotation.x = -0.1; power = 0.25 + 0.4 * u; cam(t, mix([0.1, 1.5, 2.5], [0.05, 1.5, 1.9], ease.inOut(u)), [0.02, 1.45, 0], 36); post.aperture = 0.004; const gl = t - (tEnd - 0.4); if (gl > 0) { glint.visible = true; glint.position.set(0.17, 1.58, 0.75); glint.scale.setScalar(0.55 * Math.sin(Math.min(1, gl / 0.4) * Math.PI)); }
    } else if (t < tArmy) { // ---- 10a: shock, then his knee hits the street
      const d = t - tEnd, g = T[0]; g.root.visible = true; g.root.position.set(0, 0, -7.2); g.root.rotation.y = 0; g.face('shock'); crowd = d < 1.25 ? 0 : 1; side = 1;
      if (d < 1.25) { g.stand(t); g.j.head.rotation.y = Math.sin(d * 16) * 0.05 * Math.max(0, 1 - d); g.j.head.rotation.x = 0.1; cam(t, [0.5, 9.2, -6.4 + lerp(4.2, 3.6, ease.expo(d / 1.25))], [0, 9.35, -6.4], 40, 0.5); L.key.intensity = 1.1; L.rim.intensity = 2.2; ember.position.set(4.5, 6.5, -5); ember.intensity = 12; post.ca = Math.max(0, 0.7 - d * 2); post.blur = Math.max(0, 0.6 - d * 3); }
      else { const k = clamp01((d - 1.35) / 0.95); g.bow(k * k, t); still(hero, -1.1, -0.4, t, Math.PI); L.rim.intensity = 1.2; cam(t, mix([-3.4, 0.6, 5.4], [-2.8, 0.8, 4.6], ease.out((d - 1.25) / 2.6)), mix([0.1, 5.0, -6], [0.1, 3.4, -6], ease.inOut(k)), 54); hz = -0.4; power = 0.3; ember.position.set(1, 3, -3); ember.intensity = 14; }
    } else if (t < tOut) { // ---- 10b: from above, every giant kneels, one row after the other
      const d = t - tArmy; crowd = 0; hz = 6 + d; walk(hero, -0.5, hz, t, 1, 0); walk(pal, 0.6, hz, t + 0.4, 1, 0); hero.root.visible = pal.root.visible = true;
      army.forEach((a) => { a.root.visible = true; a.face('closed'); a.bow((d - 0.25 - a.row * 0.22) / 0.55, t + a.row); a.root.position.set(a.s * 6.4, 0, -6 + a.row * 5); });
      const e = ease.inOut(clamp01(d / 3.2)); cam(t, mix([0, 7, 20], [0, 25, 24], e), mix([0, 2.5, 2], [0, 0, 5], e), 50, 1.4); L.key.intensity = 3; hl.position.set(0, 4, hz); hl.intensity = 18; power = 0.6;
    } else { // ---- 10c: the two of them walk off toward us
      const d = t - tOut; hz = -3 + d * 1.15; walk(hero, -0.8, hz, t, 1.15); walk(pal, 0.8, hz - 0.05, t + 0.5, 1.15); pal.setFace('happy'); power = 0.75; liftP = 0.45;
      T.forEach((g, i) => { g.root.visible = true; g.root.position.set((i ? 1 : -1) * 4.6, 0, -11 - i * 1.5); g.root.rotation.y = i ? -0.3 : 0.3; g.face('closed'); g.bow(1, t + i); });
      const u = clamp01(d / 2.8); cam(t, mix([0.1, 0.75, hz + 7.2], [0, 1.1, hz + 5.2], ease.inOut(u)), [0.02, 1.25, hz], 47); ember.position.set(0, 3, hz - 5); ember.intensity = 26;
    }

    // shared
    if (hero.root.visible && !hl.intensity) { hl.position.set(hx - 1.4, 2.6, hz - 1.6); hl.intensity = 9 * power; }
    if (hero.root.visible || pal.root.visible) if (!face.intensity) { face.position.set(hx + 1.1, 2.1, hz + 2.2); face.intensity = 5; }
    floor.lift(t, hx, hz, liftP, 1.35); rocks.update(t, hx, hz, crowd ? power : 0, camera.position); trails.update(t, hx, hz, crowd ? power : 0, post.focus + 0.7); motes.update(t, hx, hz, Math.max(0.25, power));
    crack.update(t, t < tStep2 ? tDrop : tStep2, t < tStep2 ? 0 : -0.5, t < tStep2 ? -3.6 : 3.4, 1.2); crackR.update(t, tKnee, 0, -5.2, 1.0);
    gal.update(t, galU); sky.update(t, boltU);
    folk.forEach((f, i) => { f.a.root.visible = crowd > 0 && (!side || f.s === side); if (!f.a.root.visible) return; const a = f.a; a.resetPose(); let z = f.z + hz; a.root.position.set(f.x + f.s * liftP * 1.4, 0, z - 2); a.root.rotation.y = -f.s * 1.35; a.applyIdleBreathing(t, i); if (i % 3 === 0) { a.joints.head.rotation.x = 0.7; a.joints.torso.rotation.x = 0.25; } else kneel(a, clamp01((t - 0.5 - (i % 5) * 0.16) / 0.5)); a.setFace('worried'); });
    L.key.position.set(hx + 7, 15, hz + 12); L.key.target.position.set(hx, 1, hz - 2); L.rim.position.set(hx - 6, 9, hz - 14); L.rim.target.position.set(hx, 1, hz);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.42, 0.5, 1.0], exposure: 1.12 };
}
