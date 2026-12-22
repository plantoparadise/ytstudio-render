// "1s 1m 10m 1h": the farmer toasts a marshmallow. Campfire at night, no words.
// 0-5 raw | 5-10 golden | 10-15.6 on fire | 15.6-20.6 asleep, charcoal -> dust | 20.6 Hussly's giant perfect one, the bite nobody saw
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1, spring } from '../story/fx.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const set = H.camp(); scene.fog = new THREE.Fog('#26346c', 9, 34);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const FIRE = V(-0.35, 0, 0.95), fire = H.fire(0.62); fire.position.copy(FIRE);
  const mm = H.marshmallow(0.125), big = H.marshmallow(0.23), piece = H.marshmallow(0.1); big.cook(0.42); piece.cook(0.4); piece.stick.visible = false;
  const flame = H.fire(0.34, { logs: false }), smoke = H.puffs(18, '#c9cbd6'), steam = H.puffs(10, '#ffffff'), ash = H.bits(46, '#1a1513', 0.03), stars = H.sparkles(9), crumbs = H.bits(12, '#fff4e0', 0.018);
  const face = new THREE.PointLight('#ffd2a0', 0, 6, 1.4); scene.add(face);
  const sootT = H.tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { const x = 64 + Math.cos(i * 2.4) * (i * 1.7), y = 64 + Math.sin(i * 2.4) * (i * 1.1), q = g.createRadialGradient(x, y, 0, x, y, 18); q.addColorStop(0, 'rgba(15,10,8,.55)'); q.addColorStop(1, 'rgba(15,10,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
  const soot = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({ map: sootT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); soot.position.set(0, -0.28, 0.645); pal.parts.head.add(soot);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0012 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const PX = 0.05, SEAT = set.seat, Z = set.seatZ;
  const FT = V(FIRE.x + 0.02, 0.62, FIRE.z);            // marshmallow over the flames
  const chew = (t, a, b) => (t > a && t < b ? Math.sin((t - a) * 19) * 0.035 : 0);

  // tip of the stick: over the fire -> in front of the mouth (u), hand follows; near = how close to the face
  function toast(u, t, near = 0) { // near 0 = held low beside the chest, so the face stays free; 1 = at the mouth
    const m = H.mouthOf(pal), eat = V(m.x - 0.36, m.y - 0.3, m.z + 0.1).lerp(V(m.x - 0.02, m.y - 0.06, m.z + 0.07), near); // tip in front of the mouth, stick goes down to the hand
    const tip = FT.clone().lerp(eat, u); tip.y += Math.sin(u * Math.PI) * 0.06;
    const h = H.reach(pal, 'right', V(lerp(lerp(-0.25, -0.38, u), -0.2, near), lerp(0.72, lerp(0.5, 0.68, near), u), lerp(0.6, 0.45, u)));
    H.reach(pal, 'left', V(0.34, 0.55, 0.3)); H.stickTo(mm, h, tip); mm.body.rotation.y = t * 1.6 * (1 - u);
    return tip;
  }

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0011 });
    set.light.set(1); face.intensity = 0; soot.visible = false; hero.root.visible = false; mm.visible = big.visible = piece.visible = false; mm.bite(0); mm.body.visible = true;
    pal.root.visible = true; big.bite(0);
    fire.update(t, 0.85 + noise1(t * 3) * 0.08); flame.visible = false; flame.update(t, 0); let sp = 0, sPos = V(0, 0, 0), st = 0, stPos = V(0, 0, 0), star = 0;
    ash.burst(-1, 0, 0, 0); crumbs.burst(-1, 0, 0, 0);
    H.sit(pal, PX, SEAT, Z, -0.1); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    face.position.set(0.25, 1.5, 1.6); face.intensity = 3.2;
    const MED = [[-0.1, 1.2, 3.75], [-0.05, 1.2, -0.1]];

    if (t < 5) { // ---- 1s
      const up = ease.inOut(seg(t, 0.85, 1.75)), bit = t > 2.12; mm.cook(0.02); J.head.rotation.x = lerp(0.12, -0.05, up) + chew(t, 2.2, 3.4);
      const tip = toast(up, t, ease.inOut(seg(t, 1.8, 2.12)) * (1 - seg(t, 2.25, 2.6))); mm.bite(bit ? 1 : 0); if (bit) crumbs.burst(t - 2.12, tip.x, tip.y, tip.z, 0.35);
      pal.setFace(t < 0.85 ? 'happy' : t < 2.12 ? 'joy' : t < 3.3 ? 'neutral' : t < 3.75 ? 'sus' : 'pain'); if (t > 3.75) { J.head.rotation.z = Math.sin((t - 3.75) * 22) * 0.07 * Math.exp(-(t - 3.75) * 2); J.torso.rotation.x = -0.06; }
      cam(t, mix([-0.12, 1.1, 4.1], MED[0], ease.out(seg(t, 0, 1.6))).map((v, i) => (i === 2 ? v - ease.inOut(seg(t, 3.2, 3.6)) * 0.75 : v)), mix([-0.12, 1.08, 0], [-0.05, 1.24, -0.1], ease.inOut(seg(t, 0.8, 1.7))), 38);
    } else if (t < 10) { // ---- 1m
      const s = t - 5, up = ease.inOut(seg(s, 1.75, 2.35)), bit = s > 2.62; mm.cook(lerp(0.02, 0.42, ease.inOut(seg(s, 0.1, 1.6)))); J.head.rotation.x = lerp(0.12, -0.03, up) + chew(s, 2.7, 3.6);
      const tip = toast(up, t, ease.inOut(seg(s, 2.35, 2.62)) * (1 - seg(s, 2.75, 3.1))); mm.bite(bit ? 1 : 0); st = s < 2.6 ? 0.5 : 0.3; stPos = tip.clone();
      pal.setFace(s < 1.7 ? 'happy' : s < 2.62 ? 'joy' : s < 3.2 ? 'blushing' : 'love'); if (s > 3.1) { const w = s - 3.1; J.torso.rotation.z = Math.sin(w * 7) * 0.09; J.head.rotation.z = Math.sin(w * 7 + 0.5) * 0.12; star = clamp01(w * 3); H.reach(pal, 'left', V(0.42, 1.25 + Math.sin(w * 7) * 0.06, 0.25)); }
      if (s < 1.7) cam(t, mix([-0.16, 0.86, 2.15], [-0.22, 0.8, 1.95], s / 1.7), [FT.x, FT.y + 0.05, FT.z], 30); else cam(t, mix(MED[0], [-0.06, 1.2, 3.1], ease.inOut(seg(s, 2.8, 3.4))), [-0.05, 1.24, -0.1], 38);
    } else if (t < 15.6) { // ---- 10m
      const s = t - 10, up = ease.inOut(seg(s, 1.45, 1.85)), out = s > 2.75, bit = s > 3.9; mm.cook(lerp(0.42, 0.95, seg(s, 0, 1.9))); J.head.rotation.x = lerp(0.1, 0, up);
      const near = ease.inOut(seg(s, 3.45, 3.9)) * (1 - seg(s, 4.0, 4.3)), tip = toast(up, t, near); if (s > 1.45 && !out) { tip.x += Math.sin(s * 34) * 0.02; mm.position.x = tip.x; }
      const burn = seg(s, 1.05, 1.35) * (1 - seg(s, 2.55, 2.8)); flame.visible = burn > 0; flame.position.set(tip.x, tip.y - 0.1, tip.z + 0.02); flame.update(t * 1.4, burn); mm.bite(bit ? 1 : 0); if (mm.body.scale.y < 1) mm.children[2].visible = false;
      if (out && s < 4.5) { sp = 0.8; sPos = tip.clone(); }
      pal.setFace(s < 1.45 ? 'happy' : s < 2.2 ? 'panic' : s < 2.75 ? 'shock' : s < 3.4 ? 'worried' : s < 3.9 ? 'sus' : s < 4.45 ? 'pain' : 'dizzy');
      if (s > 2.2 && s < 2.9) J.head.rotation.x = -0.1 + 0.25 * ease.inOut(seg(s, 2.3, 2.6)); if (bit) { soot.visible = true; J.head.rotation.x = chew(s, 3.9, 4.4) * 1.4; }
      if (s > 4.5) { sp = 1; sPos = H.mouthOf(pal); J.torso.rotation.x = -0.05; J.head.rotation.z = Math.sin(s * 6) * 0.08; ash.burst(-1, 0, 0, 0); }
      if (s < 1.45) cam(t, mix([-0.2, 0.84, 2.05], [-0.18, 0.86, 2.25], s / 1.45), [FT.x, FT.y + 0.09, FT.z], 31, [[11.1, 0.03, 0.3]]); else cam(t, mix(MED[0], [-0.06, 1.2, 3.05], ease.inOut(seg(s, 3.6, 4.0))), [-0.05, 1.24, -0.1], 38, [[11.45, 0.05, 0.9], [13.9, 0.03, 0.25]]);
    } else if (t < 20.6) { // ---- 1h
      const s = t - 15.6, wake = s > 1.6, up = ease.inOut(seg(s, 1.7, 2.35)), gone = s > 2.65; mm.cook(1); set.group.children[0].rotation.y = -Math.min(s, 1.6) * 0.35; fire.update(t, wake ? 0.45 : 0.55);
      if (!wake) { J.torso.rotation.x = 0.16 + Math.sin(s * 3) * 0.025; J.head.rotation.x = 0.22 + Math.sin(s * 3) * 0.05; J.head.rotation.z = 0.16; } else { const k = spring(s, 1.6, 3, 5); J.torso.rotation.x = -k * 0.12; J.head.rotation.x = s > 3.3 ? lerp(0, 0.2, ease.inOut(seg(s, 3.3, 3.9))) : -k * 0.15; }
      const tip = toast(up * 0.96, t, 0); mm.body.visible = !gone; if (gone) ash.burst(s - 2.65, tip.x, tip.y, tip.z, 0.28); sp = gone ? Math.max(0, 1 - (s - 2.65) * 0.9) : 0.55; sPos = tip.clone();
      pal.setFace(!wake ? 'sleep' : s < 2.65 ? 'shock' : s < 3.3 ? 'blank' : 'teary');
      if (!wake) cam(t, mix([-0.12, 1.1, 4.1], [-0.1, 1.1, 3.85], s / 1.6), [-0.1, 1.12, 0], 40); else cam(t, mix([-0.08, 1.2, 3.7], [-0.02, 1.22, 2.95], ease.inOut(seg(s, 2.7, 4.6))), [-0.03, 1.25, -0.1], 38);
    } else { // ---- Hussly's
      const s = t - 20.6, shareA = ease.inOut(seg(s, 3.75, 4.5)), gone = s > 5.55; fire.update(t, 0.95);
      hero.root.visible = true; H.sit(hero, 0.98, SEAT, Z, -0.18); hero.applyIdleBreathing(t, 3);
      const slide = ease.back(clamp01(s / 0.55), 1.2), give = ease.inOut(seg(s, 1.5, 2.1));
      const low = ease.inOut(seg(s, 3.2, 3.7)), tip = V(lerp(1.05, 0.52, slide), 1.02, 0.42).lerp(V(0.44, 0.98, 0.42), give).lerp(V(0.5, 0.74, 0.5), low);
      const hh = H.reach(hero, 'right', V(0.74, lerp(0.66, 0.5, low), 0.4)); H.reach(hero, 'left', V(1.42, 0.55, 0.3)); tip.lerp(hh.clone().add(V(-0.29, 0.2, 0.12)), low); H.stickTo(big, hh, tip); st = 0.45; stPos = tip.clone().add(V(0, 0.3, 0));
      hero.joints.head.rotation.y = s < 1.2 ? 0 : -0.42 * ease.inOut(seg(s, 1.2, 1.7)); hero.joints.head.rotation.x = 0.02;
      J.head.rotation.y = 0.55 * ease.inOut(seg(s, 0.45, 0.8)); H.reach(pal, 'right', V(-0.22, 0.6, 0.38)); H.reach(pal, 'left', V(0.36, 0.6, 0.35));
      pal.setFace(s < 0.6 ? 'teary' : s < 1.6 ? 'shock' : s < 3.3 ? 'love' : s < 5.55 ? 'happy' : 'shock'); star = s > 1.6 && s < 3.4 ? 1 : 0;
      if (s > 1.7 && s < 3.4) { const w = s - 1.7; J.torso.rotation.z = Math.sin(w * 8) * 0.05; H.reach(pal, 'right', V(0.12, 0.86, 0.5)); H.reach(pal, 'left', V(0.44, 0.8, 0.42)); J.torso.rotation.y = 0.18; }
      if (s > 3.3) { big.bite(1); const P = V(0.18, 1.02, 0.42).lerp(V(0.84, 1.36, 0.36), shareA); const h2 = H.reach(pal, 'left', P.clone().add(V(0, -0.1, -0.06))); piece.visible = !gone; piece.position.set(h2.x + 0.02, h2.y + 0.1, h2.z + 0.08); piece.quaternion.identity(); if (gone) crumbs.burst(s - 5.55, piece.position.x, piece.position.y, piece.position.z, 0.4); }
      if (s > 5.55) { J.head.rotation.z = spring(s, 5.55, 4, 5) * 0.12; star = 0; hero.joints.head.rotation.x += Math.sin((s - 5.6) * 20) * 0.03 * (s < 6.3 ? 1 : 0); }
      face.position.set(0.5, 1.5, 1.7); face.intensity = 4.5;
      if (s < 1.3) cam(t, mix([0, 1.22, 2.95], [0.2, 1.22, 3.4], ease.inOut(seg(s, 0, 0.6))), mix([-0.02, 1.25, -0.1], [0.2, 1.24, -0.1], ease.inOut(seg(s, 0, 0.6))), 38); else if (s < 3.5) cam(t, mix([0.5, 1.2, 5.3], [0.5, 1.2, 4.9], (s - 1.3) / 2.2), [0.5, 1.14, -0.1], 38); else cam(t, mix([0.49, 1.22, 5.1], [0.47, 1.24, 4.75], ease.inOut(seg(s, 3.5, 5.4))), [0.47, 1.18, -0.1], 38);
    }
    smoke.update(t, sPos.x, sPos.y + 0.05, sPos.z, sp, 0.75, 0.06, 0.24); steam.update(t, stPos.x, stPos.y + 0.08, stPos.z, st, 0.4, 0.05, 0.13);
    { const m = H.mouthOf(pal); stars.update(t, m.x, m.y + 0.15, m.z + 0.05, 0.5, star); }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.28, 0.5, 0.9], exposure: 1.08 };
}
