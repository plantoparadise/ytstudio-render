// "Me with food / Hussly with food": the farmer builds a mega sandwich with a whole fish on top, spits and throws it away.
// Hussly catches it, flicks the fish into the sky, makes neat lunches and gives them to a grandpa and a girl.
// Last: the girl shares with the hungry farmer, and the fish comes down again, into his lunch.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, std = H.std, put = H.put, box = H.box;
  const set = H.yard(); set.light.set(0.92);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  const gramps = avatarKit.createAvatar({ skin: '#c99470', shirt: '#7a5a9c', pants: '#5a5348', shoe: '#3a2a20', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#e9e6e0', height: 0.93 }, { name: 'gramps' }); scene.add(gramps.root);
  const girl = avatarKit.createAvatar({ skin: '#a8714c', shirt: '#f2b521', pants: '#3a86b4', shoe: '#f4f4f4', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#24140e', height: 0.8 }, { name: 'girl' }); scene.add(girl.root);
  { const h = girl.parts.head, m = std('#24140e'); for (const s of [-1, 1]) { put(h, new THREE.SphereGeometry(0.34, 18, 14), m, s * 0.88, 0.2, -0.1); put(h, new THREE.TorusGeometry(0.16, 0.07, 8, 18), std('#e8445a'), s * 0.68, 0.3, -0.08).rotation.y = Math.PI / 2; } }
  { const h = gramps.parts.head, m = std('#f1eee8'); for (const s of [-1, 1]) { const q = put(h, box(0.38, 0.13, 0.12, 0.06), m, s * 0.17, -0.27, 0.67); q.rotation.z = s * -0.25; put(h, new THREE.TorusGeometry(0.19, 0.028, 8, 24), std('#3a3f4a'), s * 0.29, 0.06, 0.72); } put(h, box(0.2, 0.035, 0.035), std('#3a3f4a'), 0, 0.09, 0.73); }

  // ---------- garden things ----------
  const TOP = 0.45, TZ = 0.78, TX = 0.34;
  H.table({ x: 0.05, y: TOP, z: TZ, w: 1.75, d: 0.62 });
  const cloth = H.tex(256, 256, (g, w) => { g.fillStyle = '#fbf3e6'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(214,60,50,.6)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, w); g.fillRect(0, i * 32, w, 32); } }, [3, 1]);
  put(scene, box(1.8, 0.025, 0.66, 0.008), std('#ffffff', { map: cloth }), 0.05, TOP + 0.008, TZ); const T0 = TOP + 0.022;
  const flower = (x, z, c) => { put(scene, new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), std('#3f8f46'), x, 0.14, z); for (let i = 0; i < 6; i++) { const a = i * 1.047; put(scene, new THREE.SphereGeometry(0.05, 10, 8), std(c), x + Math.cos(a) * 0.055, 0.3 + Math.sin(a) * 0.055, z); } put(scene, new THREE.SphereGeometry(0.04, 10, 8), std('#ffd23f'), x, 0.3, z + 0.03); };
  for (let i = 0; i < 34; i++) flower(-3.6 + i * 0.22 + noise1(i * 3.1) * 0.1, -3.4 - (i % 3) * 0.2, ['#ff6f91', '#ffffff', '#b07cff', '#ff9f45'][i % 4]);
  for (let i = 0; i < 22; i++) { const a = -2 + i * 0.19, c = put(scene, new THREE.ConeGeometry(0.09, 0.2, 3), std(['#ff5a4f', '#ffd23f', '#3fb6e8', '#7ac74f'][i % 4]), a * 1.3, 2.75 - 0.22 * Math.sin((i / 21) * Math.PI), -3.2); c.rotation.x = Math.PI; }
  // bin
  const bin = H.group(); bin.position.set(1.22, 0, 0.35); put(bin, new THREE.CylinderGeometry(0.25, 0.2, 0.62, 28), std('#3f9c5a', { roughness: 0.45 }), 0, 0.31, 0); put(bin, new THREE.TorusGeometry(0.25, 0.028, 10, 32), std('#2f7a46'), 0, 0.62, 0).rotation.x = Math.PI / 2; put(bin, new THREE.CylinderGeometry(0.22, 0.22, 0.02, 28), std('#16301f'), 0, 0.622, 0); const lid = put(bin, new THREE.CylinderGeometry(0.27, 0.27, 0.05, 28), std('#2f7a46'), 0.2, 0.75, -0.2); lid.rotation.x = -1.2;
  // bench for the two hungry neighbours
  const BX = 4.3; { const w = H.mats.wood; put(scene, box(2.1, 0.1, 0.55), w, BX, 0.45, -0.3); put(scene, box(2.1, 0.45, 0.08), w, BX, 0.95, -0.6); for (const s of [-1, 1]) for (const z of [-0.55, -0.08]) put(scene, box(0.1, 0.45, 0.1), H.mats.darkWood, BX + s * 0.95, 0.22, z); }

  // ---------- the mega sandwich ----------
  const tower = H.group(); let y = 0;
  const layer = (h, make, dx = 0) => { const g = new THREE.Group(); g.position.set(dx, y + h / 2, 0); tower.add(g); make(g, h); y += h; return g; };
  const disc = (r, c, o) => (g, h) => put(g, box(r * 2, h, r * 1.6, h / 2.2), std(c, o));
  layer(0.085, disc(0.2, '#d9933f'));
  layer(0.04, (g) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; put(g, new THREE.SphereGeometry(0.06, 10, 8), std('#6fbf3f'), Math.cos(a) * 0.17, Math.sin(i * 3) * 0.008, Math.sin(a) * 0.13).scale.y = 0.35; } put(g, box(0.34, 0.035, 0.27), std('#6fbf3f')); }, 0.012);
  layer(0.065, disc(0.19, '#6b3a22', { roughness: 0.9 }), -0.015);
  layer(0.028, (g) => { put(g, box(0.38, 0.024, 0.3, 0.008), std('#ffc422', { roughness: 0.4 })); for (const [x, z] of [[-0.14, 0.15], [0.05, 0.155], [0.16, 0.14]]) put(g, new THREE.CapsuleGeometry(0.022, 0.05, 4, 10), std('#ffc422', { roughness: 0.4 }), x, -0.035, z); });
  layer(0.045, (g) => { for (const [x, z] of [[-0.1, 0.05], [0.1, 0.05], [0, -0.05]]) put(g, new THREE.CylinderGeometry(0.095, 0.095, 0.042, 24), std('#e23b2e', { roughness: 0.35 }), x, 0, z); }, 0.02);
  layer(0.105, (g) => { const d = H.food('donut'); g.add(d); d.rotation.x = -Math.PI / 2; d.scale.setScalar(0.8); d.position.y = -0.008; }, -0.02);
  layer(0.04, (g) => { const d = H.food('egg'); g.add(d); d.scale.setScalar(0.82); }, 0.025);
  layer(0.05, (g) => { const d = H.food('pizza'); g.add(d); d.rotation.x = -Math.PI / 2; d.rotation.z = 0.9; d.scale.setScalar(0.85); d.position.y = -0.012; }, -0.02);
  layer(0.035, (g) => { for (let i = 0; i < 5; i++) { const x = -0.16 + i * 0.08; put(g, new THREE.CylinderGeometry(0.055, 0.055, 0.028, 18), std('#8fae2e', { roughness: 0.3 }), x, 0, 0.09 - (i % 2) * 0.05); put(g, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), std('#c7d86a'), x, 0.002, 0.09 - (i % 2) * 0.05); } put(g, box(0.34, 0.03, 0.24), std('#f3e3b0')); }, 0.015);
  layer(0.06, disc(0.19, '#6b3a22'), -0.01);
  for (const [x, yy, c] of [[-0.19, 0.2, '#d8241c'], [0.18, 0.33, '#f4d21f'], [0.15, 0.12, '#d8241c'], [-0.17, 0.42, '#f4d21f']]) { put(tower, new THREE.CapsuleGeometry(0.018, 0.09, 4, 10), std(c, { roughness: 0.25 }), x, yy - 0.04, 0.13); put(tower, new THREE.SphereGeometry(0.028, 10, 8), std(c, { roughness: 0.25 }), x, yy, 0.12); }
  const HT = y;
  // top bun (the part he breaks off)
  const cap = H.group(); { const b = put(cap, new THREE.SphereGeometry(0.19, 32, 16, 0, 6.283, 0, Math.PI / 2), std('#e0a04a', { roughness: 0.5 })); b.scale.set(1.05, 0.62, 0.85); put(cap, new THREE.CylinderGeometry(0.19, 0.19, 0.03, 32), std('#f4d9a4'), 0, -0.012, 0).scale.set(1.05, 1, 0.85); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.04 + (i % 4) * 0.033; put(cap, new THREE.SphereGeometry(0.011, 8, 6), std('#fff3cf'), Math.cos(a) * r, 0.118 * Math.sqrt(Math.max(0, 1 - (r / 0.2) ** 2)), Math.sin(a) * r * 0.85); } }
  // the fish: tail at the origin, nose down
  const fish = H.group(); { const body = std('#4fa9c9', { roughness: 0.3, metalness: 0.25 }), fin = std('#2f7896', { roughness: 0.4 }), belly = std('#cfe9ee', { roughness: 0.35 });
    put(fish, new THREE.SphereGeometry(0.1, 28, 18), body, 0, -0.27, 0).scale.set(0.95, 1.8, 0.62); put(fish, new THREE.SphereGeometry(0.085, 24, 16), belly, 0.028, -0.28, 0.008).scale.set(0.8, 1.7, 0.68);
    const s = new THREE.Shape(); s.moveTo(0, -0.11); s.lineTo(-0.11, 0.03); s.quadraticCurveTo(0, -0.02, 0.11, 0.03); s.closePath(); put(fish, new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 }), fin, 0, -0.02, -0.008);
    put(fish, new THREE.ConeGeometry(0.05, 0.13, 10), fin, -0.1, -0.24, 0).rotation.z = 0.9;
    for (const z of [0.06, -0.06]) { put(fish, new THREE.SphereGeometry(0.035, 16, 12), std('#ffffff', { roughness: 0.2 }), 0.01, -0.36, z); put(fish, new THREE.SphereGeometry(0.018, 12, 10), std('#10141a', { roughness: 0.2 }), 0.014, -0.364, z + Math.sign(z) * 0.027); }
    put(fish, new THREE.TorusGeometry(0.025, 0.012, 8, 18), std('#e8766a'), 0, -0.45, 0).rotation.x = Math.PI / 2; }
  // fish centred at c, turned by rz (0 = nose down, PI/2 = lying, nose to +x)
  const setFish = (cx, cy, cz, rz, s = 1) => { fish.visible = true; fish.scale.setScalar(s); fish.rotation.set(0, 0, rz); fish.position.set(cx - 0.25 * s * Math.sin(rz), cy + 0.25 * s * Math.cos(rz), cz); };

  // wrapped lunches, half sandwiches, tray
  const lunch = () => { const g = H.group(); const bun = std('#e5a345', { roughness: 0.55 });
    const t = put(g, new THREE.SphereGeometry(0.125, 28, 14, 0, 6.283, 0, Math.PI / 2), bun, 0, 0.022, 0); t.scale.y = 0.62;
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.025 + (i % 3) * 0.028; put(g, new THREE.SphereGeometry(0.009, 8, 6), std('#fff3cf'), Math.cos(a) * r, 0.022 + 0.078 * Math.sqrt(1 - (r / 0.125) ** 2), Math.sin(a) * r); }
    put(g, new THREE.CylinderGeometry(0.135, 0.135, 0.018, 9), std('#5fb83a'), 0, 0.016, 0); put(g, new THREE.CylinderGeometry(0.122, 0.122, 0.025, 24), std('#e23b2e'), 0, -0.004, 0); put(g, box(0.21, 0.016, 0.21, 0.006), std('#ffc422'), 0, -0.022, 0).rotation.y = 0.6; put(g, new THREE.CylinderGeometry(0.122, 0.12, 0.028, 24), std('#6b3a22'), 0, -0.041, 0); put(g, new THREE.CylinderGeometry(0.122, 0.11, 0.045, 28), bun, 0, -0.076, 0); return g; };
  const lunches = [lunch(), lunch(), lunch()], half = lunch();
  const tray = H.group(); put(tray, new THREE.CylinderGeometry(0.31, 0.29, 0.035, 40), std('#eef2f8', { roughness: 0.35, emissive: '#8a94a8', emissiveIntensity: 0.25 }));
  const poof = H.puffs(26, '#ffffff'), stink = H.puffs(14, '#8fd33a'), sparks = H.sparkles(10), sparks2 = H.sparkles(7), crumbs = H.bits(16, '#e9b96a', 0.022), splash = H.bits(26, '#8fd6f2', 0.02);
  const face = new THREE.PointLight('#ffe0bd', 0, 7, 1.4); scene.add(face);
  const goo = new THREE.Group(); pal.parts.head.add(goo); for (const [x, yy, r] of [[0.34, -0.34, 0.11], [0.46, -0.24, 0.075], [0.22, -0.46, 0.065]]) put(goo, new THREE.SphereGeometry(r, 16, 12), std('#7fbf2a', { roughness: 0.3 }), x, yy, 0.64).scale.z = 0.45;
  const skins = []; pal.parts.head.traverse((o) => { if (o.isMesh && o.material?.color && !Array.isArray(o.material) && o.material.color.getHexString() === new THREE.Color('#dba673').getHexString()) { o.material = o.material.clone(); skins.push([o.material, o.material.color.clone()]); } });
  const GREEN = new THREE.Color('#9fbf5a'), setGreen = (u) => skins.forEach(([m, c]) => m.color.copy(c).lerp(GREEN, u));

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mixv = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = true; };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const towerAt = (x, yy, z, rz = 0) => { tower.visible = true; tower.position.set(x, yy, z); tower.rotation.set(0, 0, rz); };
  const topOfTower = () => V(tower.position.x - Math.sin(tower.rotation.z) * HT, tower.position.y + Math.cos(tower.rotation.z) * HT, tower.position.z);
  const capOn = () => { const p = topOfTower(); cap.visible = true; cap.position.set(p.x, p.y + 0.015, p.z); cap.rotation.set(0, 0, tower.rotation.z); };

  const FX = -0.34, PZ = 0.2;

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0009 });
    for (const o of [tower, cap, fish, half, tray, ...lunches]) o.visible = false; cap.scale.setScalar(1);
    goo.visible = false; setGreen(0); crumbs.burst(-1, 0, 0, 0); splash.burst(-1, 0, 0, 0);
    stand(pal, FX, PZ); stand(hero, 0.72, -0.65, -0.25); hero.applyIdleBreathing(t, 3); pal.applyIdleBreathing(t, 1);
    stand(gramps, BX - 0.5, -0.3); stand(girl, BX + 0.5, -0.3); H.sit(gramps, BX - 0.45, 0.5, -0.3); H.sit(girl, BX + 0.55, 0.5, -0.3);
    gramps.setFace('sad'); girl.setFace('sad');
    let st = 0, stP = V(0, 0, 0), pf = 0, pfP = V(0, 0, 0), sp = 0, spP = V(0, 0, 0), sp2 = 0, sp2P = V(0, 0, 0);
    const J = pal.joints, HJ = hero.joints;
    face.position.set(0, 1.5, 2.2); face.intensity = 2.6;

    if (t < 5.0) { // ---------- he builds it, bites it
      const wob = Math.sin(t * 9) * 0.018 + (t > 1.25 ? Math.sin((t - 1.25) * 22) * 0.07 * Math.exp(-(t - 1.25) * 3.5) : 0);
      towerAt(TX, T0, TZ - 0.08, wob);
      if (t < 2.2) { // fish held high, then dropped on top
        const hp = V(0.24, 1.45 + Math.sin(t * 8) * 0.015, 0.6);
        H.reach(pal, 'right', V(-0.62, 0.95, 0.5));
        const down = ease.inOut(seg(t, 1.45, 2.0)); const h = H.reach(pal, 'left', hp.clone().lerp(V(0.2, 1.0, 0.7), down).lerp(V(TX + 0.12, T0 + HT, TZ - 0.12), ease.inOut(seg(t, 2.0, 2.2))));
        cap.visible = true; const top = topOfTower();
        const HF = V(h.x + 0.03, h.y + 0.08, h.z + 0.2);
        if (t < 1.05) { setFish(HF.x, HF.y, HF.z, Math.PI / 2 + Math.sin(t * 10) * 0.12, 1.2); capOn(); st = 0.9; stP = V(HF.x, HF.y + 0.08, HF.z); }
        else { // falls and lands, the bun hops on top of it
          const u = seg(t, 1.05, 1.3), from = HF.clone(), land = V(top.x, top.y + 0.06, top.z), c = from.clone().lerp(land, ease.in(u));
          setFish(c.x, c.y, c.z, Math.PI / 2 + Math.sin(u * Math.PI) * 0.4, lerp(1.2, 1.05, u)); const up = seg(t, 1.1, 1.55);
          cap.position.set(top.x, top.y + 0.015 + 0.1 * clamp01(u) + Math.sin(Math.PI * up) * 0.1, top.z); cap.rotation.set(0, 0, wob);
          st = 0.8; stP = land.clone(); if (t > 1.3) splash.burst(t - 1.3, land.x, land.y, land.z + 0.05, 0.3, T0);
        }
        J.head.rotation.y = 0.2; J.head.rotation.z = -0.04; mood(t, t < 1.3 ? 'grin' : 'joy');
        cam(t, mixv([0.02, 1.36, 4.0], [0.05, 1.34, 3.85], ease.out(seg(t, 0, 2))), [0.04, 1.17, 0.5], 36, [[1.3, 0.04, 0.4]]);
      } else { // takes the top, bites
        const c = t - 2.2, up = ease.inOut(seg(c, 0, 0.6)), mo = H.mouthOf(pal), bit = t > 2.95, away = ease.inOut(seg(t, 3.15, 3.55)), back = ease.inOut(seg(t, 4.45, 4.98));
        const top = topOfTower(), at = V(top.x, top.y + 0.07, top.z), eat = V(mo.x + 0.13, mo.y - 0.23, mo.z + 0.17), low = V(0.3, 0.96, 0.78);
        const p = at.clone().lerp(eat, up); p.y += Math.sin(up * Math.PI) * 0.08; p.lerp(low, away).lerp(at, back);
        const sm = 1 - 0.2 * up * (1 - back); setFish(p.x, p.y, p.z, Math.PI / 2, 1.05 * sm); cap.visible = true; cap.scale.setScalar(sm); cap.position.set(p.x, p.y + 0.075 * sm, p.z); cap.rotation.set(0, 0, 0);
        const lh = H.reach(pal, 'left', V(p.x + 0.12, p.y - 0.07, p.z - 0.04)), fz = lerp(p.z, Math.max(p.z, lh.z + 0.19), up * (1 - back)); fish.position.z = cap.position.z = fz; H.reach(pal, 'right', V(-0.62, 0.95, 0.5));
        if (bit) crumbs.burst(t - 2.95, mo.x, mo.y, mo.z + 0.08, 0.35, T0);
        const ew = seg(t, 3.3, 3.55) * (1 - back); setGreen(ew * 0.75); goo.visible = t >= 3.25;
        J.head.rotation.z = Math.sin(t * 24) * 0.09 * ew; J.head.rotation.x = t > 2.95 && t < 3.3 ? Math.sin((t - 2.95) * 20) * 0.07 : -0.06 * ew;
        if (ew > 0) H.reach(pal, 'right', V(-0.62, 0.95, 0.5).lerp(V(-0.55 + Math.sin(t * 28) * 0.08, 1.15, 0.65), ease.inOut(clamp01(ew * 1.5))));
        st = 0.7; stP = p.clone().add(V(0, 0.05, 0));
        mood(t, t < 2.9 ? 'love' : t < 3.25 ? 'happy' : t < 4.55 ? 'pain' : 'angry');
        const z = ease.inOut(seg(t, 2.9, 3.35)) * (1 - back);
        cam(t, mixv([0.05, 1.34, 3.85], [-0.1, 1.36, 3.15], z), mixv([0.04, 1.17, 0.5], [-0.12, 1.22, 0.4], z), 36, [[3.3, 0.03, 0.5]]);
      }
      face.position.set(-0.2, 1.4, 2.2);
    } else if (t < 7.7) { // ---------- throws it away, Hussly catches
      const go = seg(t, 5.55, 6.3), inx = ease.inOut(seg(t, 5.3, 6.0));
      stand(hero, lerp(0.8, 0.88, inx), lerp(-0.65, 0.25, inx), -0.3); if (inx > 0 && inx < 1) { hero.joints.leftLeg.rotation.x = Math.sin(t * 16) * 0.4; hero.joints.rightLeg.rotation.x = -Math.sin(t * 16) * 0.4; }
      const catchY = 0.51 - 0.04 * Math.sin(Math.PI * seg(t, 6.3, 6.6)), C = V(0.66, catchY, 0.76);
      tray.visible = true; const tr = V(0.95, 0.62, 0.0).lerp(C, inx); tray.position.copy(tr);
      H.reach(hero, 'right', V(tr.x + 0.24, tr.y - 0.2, tr.z - 0.08)); H.reach(hero, 'left', V(tr.x - 0.24, tr.y - 0.2, tr.z - 0.08));
      const from = V(TX, T0, TZ - 0.08), to = V(C.x, C.y + 0.02, C.z), p = from.clone().lerp(to, go); p.y += Math.sin(go * Math.PI) * 0.55; towerAt(p.x, p.y, p.z, -Math.sin(go * Math.PI) * 0.45);
      capOn(); const top = topOfTower(); setFish(top.x, top.y + 0.06, top.z, Math.PI / 2 + tower.rotation.z, 1.05); cap.position.y += 0.1;
      st = 0.5; stP = top.clone();
      const sw = ease.in(seg(t, 5.3, 5.6)), rec = ease.inOut(seg(t, 5.75, 6.3));
      H.reach(pal, 'left', V(0.3, 0.95, 0.75).lerp(V(0.55, 1.2, 0.6), sw).lerp(V(0.3, 0.8, 0.5), rec)); H.reach(pal, 'right', V(-0.55, 0.85, 0.4));
      J.head.rotation.y = 0.25 * seg(t, 6.3, 6.6); J.torso.rotation.z = -0.07 * sw * (1 - rec);
      mood(t, t < 6.35 ? 'angry' : 'shock'); hero.joints.head.rotation.y = -0.15;
      if (t > 6.3) { sp = 1; spP = V(C.x, C.y + 0.55, C.z + 0.1); }
      cam(t, mixv([0.2, 1.45, 5.1], [0.3, 1.4, 5.0], ease.inOut(seg(t, 5.9, 7.2))), mixv([0.22, 1.14, 0.5], [0.3, 1.12, 0.5], seg(t, 5.9, 7.2)), 36, [[6.3, 0.03, 0.35]]);
    } else if (t < 11.4) { // ---------- Hussly fixes it: fish into the sky, three neat lunches
      stand(pal, -0.56, -0.05, 0.2); stand(hero, 0.14, 0.12, 0); hero.applyIdleBreathing(t, 3);
      const made = t > 10.25;
      const flick = ease.in(seg(t, 8.25, 8.4)), fly = seg(t, 8.4, 9.35);
      if (!made) { tray.visible = true; tray.position.set(TX, T0 + 0.018, TZ - 0.06); towerAt(TX, T0 + 0.035, TZ - 0.08, t > 9.6 ? Math.sin(t * 60) * 0.05 : 0); capOn(); }
      const top = V(TX, T0 + HT + 0.135, TZ - 0.08);
      if (fly <= 0) { setFish(top.x, top.y, top.z, Math.PI / 2, 1.05); if (!made) cap.position.y += 0.1; }
      else if (fly < 1) { const u = ease.out(fly); setFish(lerp(top.x, 0.2, u), lerp(top.y, 5.6, u), lerp(top.z, -1.6, u), Math.PI / 2 + fly * 16, lerp(1.05, 0.8, fly)); }
      if (t < 9.35) { const wind = ease.inOut(seg(t, 7.9, 8.25)); const h0 = V(0.62, 0.8, 0.5), h1 = V(TX + 0.28, top.y - 0.14, top.z - 0.05), h2 = V(0.55, 1.75, 0.45);
        H.reach(hero, 'right', h0.lerp(h1, wind).lerp(h2, flick)); H.reach(hero, 'left', V(-0.28, 0.75, 0.5)); }
      else if (!made) { const k = t * 34, go = ease.inOut(seg(t, 9.35, 9.6)); H.reach(hero, 'right', V(0.55, 1.75, 0.45).lerp(V(0.42 + Math.sin(k) * 0.14, 0.95 + Math.cos(k * 1.3) * 0.2, 0.75), go)); H.reach(hero, 'left', V(-0.28, 0.75, 0.5).lerp(V(0.12 + Math.cos(k) * 0.14, 0.95 + Math.sin(k * 1.1) * 0.2, 0.75), go)); }
      else { H.reach(hero, 'right', V(0.55, 0.78, 0.55)); H.reach(hero, 'left', V(-0.2, 0.78, 0.55)); }
      if (t > 9.6 && t < 10.6) { pf = 1 - seg(t, 10.25, 10.6); pfP = V(TX, T0 + 0.1, TZ); }
      if (made) { lunches.forEach((l, i) => { l.visible = true; const u = ease.back(seg(t, 10.25 + i * 0.08, 10.55 + i * 0.08), 1.8); l.position.set(-0.02 + i * 0.28, T0 + 0.08, TZ); l.scale.setScalar(Math.max(0.01, u) * 1.08); l.rotation.y = 0.15 * (i - 1); }); sp = 1; spP = V(0.33, T0 + 0.25, TZ + 0.1); }
      const lookUp = ease.inOut(seg(t, 8.45, 8.75)) * (1 - ease.inOut(seg(t, 9.35, 9.65)));
      if (t > 8.9 && t < 9.55) { sp2 = 1.6; sp2P = V(0.2, 5.6, -1.55); }
      J.head.rotation.x = -0.35 * lookUp; J.head.rotation.y = 0.2; hero.joints.head.rotation.y = -0.1;
      H.reach(pal, 'left', V(-0.28, 0.75, 0.3)); mood(t, t < 8.4 ? 'sus' : t < 10.3 ? 'shock' : 'happy');
      cam(t, mixv([-0.02, 1.47, 5.0], [0.0, 1.1, 5.6], lookUp), mixv([-0.02, 1.08, 0.5], [0.1, 4.0, -0.9], lookUp), 36);
    } else if (t < 15.4) { // ---------- the hungry neighbours
      const g1 = 12.2, g2 = 13.3;
      stand(hero, BX, -1.05, 0); hero.applyIdleBreathing(t, 3);
      const sits = [[gramps, BX - 0.5, g1, 'right'], [girl, BX + 0.58, g2, 'left']];
      sits.forEach(([a, x, when, hs], i) => { const got = t > when, T1 = when - 0.55, u = seg(t, T1, when), l = lunches[i]; l.visible = true;
        const sd = i ? 1 : -1, rest0 = V(BX + sd * 0.3, 1.22, -0.55), held = V(x, i ? 0.86 : 0.94, 0.22);
        const toss = ease.inOut(seg(t, T1 - 0.3, T1)) * (1 - ease.inOut(seg(t, T1, T1 + 0.25)));
        const hp = rest0.clone().add(V(sd * 0.1 * toss, 0.22 * toss, 0)); const h = H.reach(hero, i ? 'left' : 'right', t < T1 ? hp : V(BX + sd * 0.45, lerp(1.45, 1.05, seg(t, T1 + 0.1, T1 + 0.5)), -0.6));
        const from = V(h.x, h.y + 0.11, h.z + 0.06), p = t < T1 ? from : V(BX + sd * 0.4, 1.45, -0.55).lerp(held, u);
        if (t >= T1) p.y += Math.sin(u * Math.PI) * 0.4; if (got) p.y += Math.sin((t - when) * 9) * 0.012 * (1 - seg(t, when + 1, when + 1.4));
        l.position.copy(p); l.scale.setScalar(1.3); l.rotation.set(0.12, u < 1 && t > T1 ? u * 6.283 : 0, 0);
        if (got) { H.reach(a, 'left', V(p.x + 0.19, p.y - 0.06, p.z - 0.04)); H.reach(a, 'right', V(p.x - 0.19, p.y - 0.06, p.z - 0.04)); a.setFace(t > when + 0.25 ? (i ? 'joy' : 'love') : 'shock'); a.joints.head.rotation.z = Math.sin((t - when) * 6) * 0.07; sp = 1; spP = V(x, p.y + 0.15, 0.4); }
        else { const c = ease.inOut(seg(t, T1, when - 0.1)); H.reach(a, 'left', V(x + 0.05, 0.72, 0.12).lerp(V(held.x + 0.19, held.y - 0.06, 0.18), c)); H.reach(a, 'right', V(x - 0.05, 0.72, 0.12).lerp(V(held.x - 0.19, held.y - 0.06, 0.18), c)); a.joints.head.rotation.x = 0.2 * (1 - c); a.setFace(c > 0.1 ? 'shock' : 'sad'); }
      });
      hero.joints.head.rotation.y = t > g1 - 0.9 && t < g1 ? -0.25 : t > g2 - 0.9 && t < g2 ? 0.25 : 0;
      cam(t, mixv([BX, 1.5, 6.0], [BX, 1.42, 5.65], ease.inOut(seg(t, 12.0, 15.0))), [BX, 1.1, 0], 36);
      face.position.set(BX, 1.5, 2.4);
    } else if (t < 17.1) { // ---------- he watched, and now HE is hungry
      const s = t - 15.4, rum = seg(t, 16.0, 16.15) * (1 - seg(t, 16.6, 16.8));
      stand(pal, -0.05, PZ, 0); pal.applyIdleBreathing(t, 1); hero.root.visible = false;
      H.reach(pal, 'left', V(0.3, 0.88, 0.45).lerp(V(0.05, 0.8, 0.42), seg(t, 16.05, 16.3))); H.reach(pal, 'right', V(-0.4, 0.88, 0.45).lerp(V(-0.19, 0.78, 0.42), seg(t, 16.05, 16.3)));
      J.head.rotation.z = 0.12 * (1 - seg(t, 16.0, 16.2)); J.head.rotation.x = 0.2 * seg(t, 16.2, 16.45); J.torso.rotation.z = Math.sin(t * 45) * 0.025 * rum;
      mood(t, t < 16.0 ? 'love' : t < 16.35 ? 'shock' : 'sad');
      cam(t, [-0.05, 1.36, lerp(3.6, 3.4, s / 1.7)], [-0.05, 1.18, 0.3], 36);
    } else { // ---------- she shares; the fish comes home
      const come = ease.out(seg(t, 17.1, 17.9)), give = ease.inOut(seg(t, 18.35, 18.85)), lift = ease.inOut(seg(t, 19.5, 20.2)), HIT = 20.6, hit = t > HIT, sh = ease.inOut(seg(t, 22.7, 23.4));
      stand(pal, -0.2, PZ, lerp(0.12, 0, seg(t, 18.8, 19.4))); pal.applyIdleBreathing(t, 1); hero.root.visible = false;
      stand(girl, lerp(1.3, 0.42, come), lerp(0.5, 0.42, come), lerp(-1.2, -0.45, come));
      if (come < 1) { girl.joints.leftLeg.rotation.x = Math.sin(t * 15) * 0.45; girl.joints.rightLeg.rotation.x = -Math.sin(t * 15) * 0.45; }
      stand(gramps, BX - 0.5, -0.3);
      const mo = H.mouthOf(pal), hers = V(0.34, 0.82, 0.68), off = V(0.19, 0.95, 0.68), his = V(-0.04, 0.9, 0.68), eat = V(mo.x + 0.04, mo.y - 0.23, mo.z + 0.16);
      const p = hers.clone().lerp(off, ease.inOut(seg(t, 17.75, 18.15))).lerp(his, give).lerp(eat, lift);
      if (hit) { const k = ease.out(seg(t, HIT, HIT + 0.3)); p.copy(eat).lerp(V(-0.02, 0.93, 0.72), k); }
      half.visible = true; half.position.copy(p); half.scale.setScalar(1.35); half.rotation.y = -0.2;
      const let_ = ease.inOut(seg(t, 18.6, 18.95));
      H.reach(girl, 'right', V(p.x + 0.08, p.y - 0.09, p.z - 0.04).lerp(V(p.x + 0.45, p.y - 0.2, 0.5), let_).lerp(V(0.66, 0.6, 0.45), ease.inOut(seg(t, 18.95, 19.35))));
      const l0 = H.hand(pal, 'left'); if (t > 18.0) H.reach(pal, 'left', l0.lerp(V(p.x + 0.16, p.y - 0.09, p.z - 0.05), ease.inOut(seg(t, 18.0, 18.4))));
      H.reach(pal, 'right', V(-0.55, 0.85, 0.45).lerp(V(p.x - 0.16, p.y - 0.09, p.z - 0.05), ease.inOut(seg(t, 18.45, 18.85))));
      J.head.rotation.y = 0.28 * (1 - seg(t, 19.3, 19.7)); J.head.rotation.x = 0.1 * seg(t, 17.5, 17.9) * (1 - lift) - 0.08 * lift * (hit ? 0 : 1);
      girl.root.position.x += 0.09 * sh;
      girl.setFace(t < HIT + 0.25 ? 'happy' : t < 21.3 ? 'shock' : 'joy'); girl.joints.head.rotation.y = -0.25; girl.joints.head.rotation.z = 0.08 * Math.sin(t * 3);
      if (t > 21.3) girl.root.position.y += Math.abs(Math.sin((t - 21.3) * 11)) * 0.035;
      if (!hit) { if (t > HIT - 0.55) { const u = seg(t, HIT - 0.55, HIT); setFish(lerp(0.25, p.x, u), lerp(3.3, p.y + 0.2, u * u), p.z, lerp(9, 0, u), 1.05); } }
      else {
        // nose stuck in the sandwich, tail up and wagging
        const wag = Math.sin((t - HIT) * 20) * 0.45 * Math.exp(-(t - HIT) * 1.6) + Math.sin(t * 5) * 0.06;
        const c = V(p.x, p.y + 0.21, p.z + 0.03); setFish(c.x, c.y, c.z, wag, 1.05); splash.burst(t - HIT, p.x, p.y + 0.1, p.z + 0.1, 0.5, 0);
        J.head.rotation.x = t < HIT + 0.35 ? -0.16 : 0.08; J.head.rotation.z = Math.sin((t - HIT) * 25) * 0.08 * Math.exp(-(t - HIT) * 3);
        st = 0.6; stP = V(p.x, p.y + 0.05, p.z);
        if (sh > 0) { // holds it up by the tail again, like at the start
          const h = H.reach(pal, 'left', V(p.x + 0.16, p.y - 0.09, p.z - 0.05).lerp(V(0.04, 0.98, 0.76), sh).add(V(0.1 * Math.sin(Math.PI * sh), 0.3 * Math.sin(Math.PI * sh), 0))); const tail = V(c.x, c.y + 0.26, c.z).lerp(V(h.x + 0.03, h.y + 0.02, h.z + 0.08), sh); fish.rotation.set(0, 0, wag * (1 - sh) + 0.12 * sh); fish.position.copy(tail);
          const q = clamp01(sh * 2.2); half.position.set(p.x - 0.18 * q, p.y - 0.08 * q, p.z); H.reach(pal, 'right', V(half.position.x - 0.16, half.position.y - 0.09, p.z - 0.05)); st = 0.8; stP = V(h.x, h.y - 0.4, h.z + 0.08); }
      }
      mood(t, t < 17.6 ? 'sad' : t < 18.1 ? 'shock' : t < 19.5 ? 'love' : t < 20.0 ? 'happy' : t < HIT ? 'joy' : t < 21.0 ? 'shock' : t < 22.5 ? 'angry' : 'deadpan');
      const z = ease.inOut(seg(t, 19.4, 20.1));
      cam(t, mixv([0.18, 1.36, 4.9], [0.12, 1.35, 4.45], z), mixv([0.18, 1.06, 0.4], [0.12, 1.15, 0.4], z), 36, [[HIT, 0.08, 0.5]]);
      post.flash = hit ? 0.2 * (1 - seg(t, HIT, HIT + 0.2)) : 0;
    }
    stink.update(t, stP.x, stP.y, stP.z, st, 0.3, 0.09, 0.11); poof.update(t * 3, pfP.x, pfP.y, pfP.z, pf, 0.5, 0.22, 0.34);
    sparks.update(t, spP.x, spP.y, spP.z, 0.34, sp); sparks2.update(t * 2, sp2P.x, sp2P.y, sp2P.z, 0.25, sp2);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.45, 0.92], exposure: 1.04 };
}
