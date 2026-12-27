// "Mom's love": Mom keeps her little farmer dry (umbrella, splash, last cookie). He is too small to do it for her: "One day."
// 20 years later he does. Last: Hussly brings Mom the little red stool, she climbs up and covers her big boy again.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;

  // ---------- the rainy garden ----------
  const yard = H.yard(); yard.light.set(0.86);
  yard.group.children[0].material.color.set('#aebdd6'); // soft rain sky
  const g = yard.group;
  const FL = ['#ff4a5c', '#ffd23c', '#ff8ad0', '#ffffff', '#8a6aff'];
  for (let i = 0; i < 90; i++) { const x = ((i * 0.6180339) % 1) * 9 - 4.5, z = -2.3 - ((i * 0.414) % 1) * 1.5; put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), std('#3f7f32'), x, 0.14, z); put(g, new THREE.SphereGeometry(0.075, 10, 8), std(FL[i % 5]), x, 0.3, z).scale.y = 0.6; }
  { // a little house with a red roof and warm windows
    const house = group(g); house.position.set(1.7, 0, -5.6); house.rotation.y = -0.25;
    put(house, box(2.4, 1.8, 1.6, 0.06), std('#f3d9a4'), 0, 0.9, 0);
    for (const s of [-1, 1]) { const r = put(house, box(1.7, 0.14, 1.9, 0.04), std('#d84a3a', { roughness: 0.6 }), s * 0.66, 2.22, 0); r.rotation.z = -s * 0.62; }
    const glow = std('#ffe2a0', { emissive: '#ffb648', emissiveIntensity: 0.9 });
    for (const x of [-0.65, 0.65]) { put(house, box(0.55, 0.55, 0.05, 0.02), H.mats.white, x, 1.05, 0.81); put(house, box(0.45, 0.45, 0.05, 0.02), glow, x, 1.05, 0.83); put(house, box(0.04, 0.45, 0.02, 0.01), H.mats.white, x, 1.05, 0.87); put(house, box(0.45, 0.04, 0.02, 0.01), H.mats.white, x, 1.05, 0.87); }
    put(house, box(0.45, 0.9, 0.06, 0.03), std('#3f7f86'), 0, 0.45, 0.82);
  }
  // puddles with rings
  const pud = std('#9fc4e8', { roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.8 });
  const PUD = [[-0.75, 0.55, 0.3], [0.85, 0.35, 0.34], [0.05, 1.05, 0.26], [-1.1, -0.7, 0.45], [1.3, -0.9, 0.5]];
  PUD.forEach(([x, z, r]) => { const p = put(g, new THREE.CircleGeometry(r, 28), pud, x, 0.006, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; });
  const rings = Array.from({ length: 15 }, () => { const r = put(g, new THREE.TorusGeometry(1, 0.045, 6, 28), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, depthWrite: false })); r.rotation.x = Math.PI / 2; r.castShadow = false; return r; });

  // ---------- rain (none under the umbrella) ----------
  const NR = 420, rain = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.17, 4), new THREE.MeshBasicMaterial({ color: '#e4f1ff', transparent: true, opacity: 0.6, depthWrite: false }), NR);
  rain.frustumCulled = false; g.add(rain);
  const fr = (v) => v - Math.floor(v), dummy = new THREE.Object3D();

  // ---------- umbrella ----------
  const UR = 0.72, TH = 0.82, RIM = UR * Math.sin(TH), DEEP = UR * (1 - Math.cos(TH));
  const umb = group(); {
    for (let i = 0; i < 8; i++) { const m = put(umb, new THREE.SphereGeometry(UR, 8, 10, i * Math.PI / 4, Math.PI / 4, 0, TH), std(i % 2 ? '#ff9d1c' : '#ffd21f', { roughness: 0.4, side: THREE.DoubleSide, emissive: i % 2 ? '#5a2c00' : '#5a4400' }), 0, -UR, 0); m.receiveShadow = m.castShadow = false; }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; put(umb, new THREE.SphereGeometry(0.022, 8, 6), H.mats.steel, -Math.cos(a) * RIM, -DEEP, Math.sin(a) * RIM); }
    put(umb, new THREE.CylinderGeometry(0.014, 0.02, 0.1, 10), H.mats.darkWood, 0, 0.04, 0);
  }
  const shaft = put(umb, new THREE.CylinderGeometry(0.018, 0.018, 1, 10), H.mats.steel);
  const hook = put(umb, new THREE.TorusGeometry(0.06, 0.022, 8, 18, Math.PI), std('#c8373a', { roughness: 0.4 }));
  const UP = V(0, 1, 0), drips = Array.from({ length: 44 }, () => put(scene, new THREE.SphereGeometry(0.009, 8, 6), std('#d8efff', { roughness: 0.1, emissive: '#4a8fd0', emissiveIntensity: 0.4, transparent: true, opacity: 0.8 })));
  // handle at h (in the hand), top of the canopy at top
  const umbrella = (h, top) => { umb.visible = true; const d = top.clone().sub(h), L = d.length(); umb.position.copy(top); umb.quaternion.setFromUnitVectors(UP, d.normalize()); const len = L + 0.08; shaft.scale.y = len; shaft.position.y = -len / 2; hook.position.set(0.06, -len, 0); hook.rotation.z = Math.PI; };
  // water running off one side of the rim
  const pour = (t, dir, fall = 0.6, power = 1) => { umb.updateMatrixWorld(true); drips.forEach((d, i) => { d.visible = umb.visible && i < 44 * power; if (!d.visible) return; const u = fr(t * 1.7 + i * 0.6180339), a = dir + (fr(i * 0.414) - 0.5) * 1.3; const p = umb.localToWorld(V(Math.cos(a) * RIM, -DEEP, Math.sin(a) * RIM)); d.position.set(p.x + Math.cos(a) * u * 0.05, p.y - u * u * fall, p.z + 0.02); d.scale.set(1, 2.0 + u * 2.6, 1); }); };

  // ---------- the little red stool ----------
  const ST = 0.3, stool = group(); { const red = std('#e8352c', { roughness: 0.4 }); put(stool, box(0.5, 0.07, 0.36, 0.03), red, 0, ST - 0.035, 0); for (const s of [-1, 1]) { put(stool, box(0.07, ST - 0.05, 0.32, 0.02), red, s * 0.19, (ST - 0.05) / 2, 0).rotation.z = s * 0.1; } put(stool, box(0.34, 0.05, 0.05, 0.02), red, 0, 0.1, 0.1); put(stool, box(0.2, 0.012, 0.1, 0.004), H.mats.white, 0, ST + 0.002, 0); }

  // ---------- the car that splashes ----------
  const car = group(g); { const red = std('#e23b2e', { roughness: 0.25, metalness: 0.3 }); put(car, box(1.5, 0.42, 0.7, 0.14), red, 0, 0.42, 0); put(car, box(0.8, 0.38, 0.64, 0.14), red, 0.12, 0.76, 0); put(car, box(0.62, 0.24, 0.66, 0.05), std('#bfe4ff', { roughness: 0.1, metalness: 0.4 }), 0.12, 0.79, 0); for (const x of [-0.48, 0.5]) for (const z of [-0.36, 0.36]) { put(car, new THREE.CylinderGeometry(0.19, 0.19, 0.12, 24), H.mats.black, x, 0.19, z).rotation.x = Math.PI / 2; put(car, new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16), H.mats.steel, x, 0.19, z).rotation.x = Math.PI / 2; } put(car, new THREE.SphereGeometry(0.07, 12, 10), std('#fff3b0', { emissive: '#ffd54a', emissiveIntensity: 1 }), -0.75, 0.46, 0.22); }
  const wave = Array.from({ length: 260 }, (_, i) => put(g, new THREE.SphereGeometry(0.01 + fr(i * 0.37) * 0.022, 8, 6), std(i % 4 ? '#8fd0ff' : '#ffffff', { roughness: 0.1, transparent: true, opacity: 0.9, emissive: '#2a70b0', emissiveIntensity: 0.4 })));

  // ---------- the kitchen ----------
  const kit = H.kitchen(); const TOP = 0.74;
  const table = H.table({ x: 0, y: TOP, z: 0.78, w: 1.7, d: 0.55 }, kit.group);
  const plate = group(kit.group); put(plate, new THREE.CylinderGeometry(0.2, 0.15, 0.03, 36), std('#ffffff', { roughness: 0.25 }), 0, 0.015, 0); put(plate, new THREE.TorusGeometry(0.19, 0.012, 8, 36), std('#3f8fe0'), 0, 0.032, 0).rotation.x = Math.PI / 2;
  const cookie = H.food('cookie'); kit.group.add(cookie);
  { const glass = group(kit.group); glass.position.set(0.55, TOP, 0.78); put(glass, new THREE.CylinderGeometry(0.065, 0.055, 0.2, 24), std('#ffffff', { roughness: 0.2 }), 0, 0.1, 0); const red = std('#e8352c'); put(glass, new THREE.CylinderGeometry(0.067, 0.064, 0.05, 24), red, 0, 0.11, 0);
    const vase = group(kit.group); vase.position.set(-0.66, TOP, 0.7); put(vase, new THREE.CylinderGeometry(0.06, 0.08, 0.2, 20), std('#3f8fe0', { roughness: 0.3 }), 0, 0.1, 0); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.05; put(vase, new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), std('#3f7f32'), x * 0.7, 0.26, 0).rotation.z = -x * 2; put(vase, new THREE.SphereGeometry(0.045, 12, 10), std(FL[i]), x, 0.36 - Math.abs(x) * 0.3, 0); } }
  const crumbs = H.bits(26, '#b97a3a', 0.018, kit.group);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const mkMom = (hairCol, old) => { const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: hairCol, height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
    const h = mom.parts.head, m = std(hairCol); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12;
    if (old) { const fm = std('#6a4a8a', { roughness: 0.3, metalness: 0.3 }); for (const s of [-1, 1]) put(h, new THREE.TorusGeometry(0.21, 0.028, 8, 28), fm, s * 0.26, 0.06, 0.74); put(h, box(0.14, 0.035, 0.035, 0.01), fm, 0, 0.1, 0.74); }
    return mom; };
  const young = mkMom('#2c1a12', false), oldMom = mkMom('#c9c6c4', true);
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // Mom's wet marks (first step only) and the leaf, the boy's crumbs (cookie step only)
  const wetM = std('#a8dcff', { roughness: 0.05, emissive: '#3a80c0', emissiveIntensity: 0.55 });
  const wet = [[-0.45, 0.3], [0.42, 0.38], [0.5, -0.12], [-0.5, -0.2], [0.18, 0.47], [-0.16, 0.5], [0.36, -0.33]].map(([x, y]) => { const m = put(young.parts.head, new THREE.SphereGeometry(0.055, 10, 8), wetM, x, y, 0.66); m.scale.set(0.9, 1.4, 0.5); return m; });
  const leaf = put(young.parts.head, new THREE.SphereGeometry(0.24, 14, 10), std('#59b53a'), 0.3, 0.8, 0.36); leaf.scale.set(1.4, 0.25, 0.8); leaf.rotation.z = -0.4;
  const crumbFace = [[-0.36, -0.28, 0.05], [-0.26, -0.36, 0.035], [0.34, -0.3, 0.045], [-0.44, -0.2, 0.03]].map(([x, y, r]) => { const m = put(pal.parts.head, new THREE.DodecahedronGeometry(r), std('#a8692e'), x, y, 0.66); m.scale.z = 0.4; return m; });
  const shoulder = [[0.5, 0.9], [0.8, 0.75], [0.95, 0.42], [0.66, 0.5]].map(([x, y]) => { const m = put(pal.parts.torso, new THREE.SphereGeometry(0.075, 10, 8), wetM, x, y, 0.66); m.scale.set(0.8, 1.5, 0.6); return m; });
  const faceDrops = (a) => [[-0.45, 0.3], [0.42, 0.38], [0.5, -0.14], [-0.5, -0.22], [0.16, 0.47]].map(([x, y]) => { const m = put(a.parts.head, new THREE.SphereGeometry(0.05, 10, 8), wetM, x, y, a === oldMom ? 0.66 : 0.665); m.scale.set(0.9, 1.4, 0.5); m.y0 = y; return m; });
  const palWet = faceDrops(pal), oldWet = faceDrops(oldMom);
  const drench = (list, t) => list.forEach((w, i) => { w.visible = true; w.position.y = [0.3, 0.38, -0.12, -0.2, 0.47, 0.5, -0.33][i] - fr(t * 0.35 + i * 0.3) * 0.12; });
  const hearts = (() => { const ht = tex(128, 128, (c) => { c.fillStyle = '#ff3b6b'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-20, 56, 22, -4, 64, 40); c.bezierCurveTo(106, -4, 148, 56, 64, 112); c.fill(); }); return Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, transparent: true, depthWrite: false })); scene.add(s); return s; }); })();
  const love = (t, t0, p) => hearts.forEach((s, i) => { const u = (t - t0 - i * 0.18) / 1.5; s.visible = u > 0 && u < 1; if (!s.visible) return; s.position.set(p.x + Math.sin(i * 2.4 + u * 3) * 0.22, p.y + u * 0.5, p.z); s.scale.setScalar(0.11 * Math.sin(Math.PI * u) + 0.03); });

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0005 };
  const cam = (t, a, b, u, kicks = []) => { const p = a[0].map((v, i) => lerp(v, b[0][i], u)), l = a[1].map((v, i) => lerp(v, b[1][i], u)); const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const lips = callMouth(timings);
  const mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0, k = 1, y = 0) => { a.resetPose(); a.root.visible = true; a.root.scale.setScalar(k); a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = y === 0; };
  const headPos = (a) => { a.root.updateMatrixWorld(true); return a.parts.head.getWorldPosition(V(0, 0, 0)); };
  const walk = (a, t) => { const s = Math.sin(t * 12); a.joints.leftLeg.rotation.x = s * 0.5; a.joints.rightLeg.rotation.x = -s * 0.5; a.root.position.y += Math.abs(Math.cos(t * 12)) * 0.03; };
  const hang = (a, side) => { const k = a.root.scale.y; return H.reach(a, side, V(a.root.position.x + (side === 'left' ? 0.42 : -0.42) * k, a.root.position.y + 0.6 * k, a.root.position.z + 0.08)); };
  const sitHero = (x, z, ry, t) => { H.sit(hero, x, ST, z, ry); hero.applyIdleBreathing(t, 3); hang(hero, 'left'); hang(hero, 'right'); };
  const KID = 0.7;

  function update(t) {
    const inKitchen = t >= 7.0 && t < 14.5;
    yard.group.visible = !inKitchen; kit.group.visible = inKitchen;
    pal.root.visible = hero.root.visible = true; young.root.visible = oldMom.root.visible = false;
    umb.visible = false; car.visible = false; stool.visible = true; stool.rotation.set(0, 0, 0);
    [...drips, ...wave, ...crumbFace].forEach((o) => { o.visible = false; }); hearts.forEach((h) => { h.visible = false; });
    wet.forEach((w) => { w.visible = false; }); [...shoulder, ...palWet, ...oldWet].forEach((w) => { w.visible = false; }); leaf.visible = false; pal.hat.position.set(0, 0.5, -0.04);
    let noRain = null; // [x, z, height] under the canopy

    if (t < 7.0) { // ================= the umbrella and the splash
      const mom = young, hit = E(t, 2.6, 3.05), after = E(t, 3.2, 3.6);
      const mx = lerp(0.54, 0.48, hit), kx = -0.36;
      stand(pal, kx, 0.28, 0.12, KID); stand(mom, mx, 0.1, -0.1 + 0.75 * hit * (1 - E(t, 3.6, 4.2)));
      hang(pal, 'left'); hang(pal, 'right'); pal.joints.head.rotation.x = -0.12 * (1 - E(t, 2.6, 2.9)); pal.joints.head.rotation.y = 0.3 * (1 - E(t, 2.3, 2.6)) + 0.35 * E(t, 4.6, 5.0);
      hang(mom, 'left');
      const h = H.reach(mom, 'right', V(mx - 0.5, 1.12, 0.45));
      const top = V(kx + 0.09 - 0.1 * hit, 1.96 + Math.sin(t * 2.2) * 0.012, 0.2);
      umbrella(h, top); noRain = [top.x, top.z, top.y - DEEP]; pour(t, 0.15, 0.62);
      mom.joints.head.rotation.z = 0.1 * E(t, 4.4, 5.0); mom.joints.head.rotation.y = -0.3 * E(t, 4.4, 5.0);
      if (t > 5.3) { const k = E(t, 5.3, 5.8); H.reach(pal, 'left', V(kx + 0.3, 0.42, 0.34).lerp(V(mx - 0.3, 0.72, 0.3), k)); }
      // the car drives by behind them
      car.visible = t > 1.9 && t < 4.1; car.position.set(lerp(3.4, -3.4, seg(t, 2.0, 4.0)), 0, -1.35);
      wave.forEach((d, i) => { const u = (t - 2.62 - fr(i * 0.29) * 0.22) / 0.75; d.visible = u > 0 && u < 1.25; if (!d.visible) return; const a = fr(i * 0.618), b = fr(i * 0.414), c = fr(i * 0.732);
        const to = V(mx + 0.12 + (a - 0.3) * 0.55, 0.9 + b * 0.95, 0.15 + c * 0.45), from = V(1.45 + a * 0.3, 0.05, -0.9);
        if (u < 0.6) { const q = u / 0.6; d.position.lerpVectors(from, to, q); d.position.y += Math.sin(Math.PI * q) * 0.7; } else { const q = (u - 0.6) / 0.65; d.position.set(to.x + (a - 0.3) * q * 0.7, to.y - q * q * 1.7, to.z + (c - 0.5) * q * 0.4); }
        d.scale.set(1, 2.1, 1); });
      drench(wet, t); leaf.visible = t >= 3.05;
      mom.setFace(t < 2.75 ? 'happy' : t < 3.05 ? 'shock' : t < 4.4 ? 'blank' : 'love');
      mood(t, t < 2.45 ? 'worried' : t < 3.3 ? 'shock' : t < 5.1 ? 'shock' : 'love');
      love(t, 5.5, V(0.02, 1.52, 0.5));
      const A = [[0.07, 1.5, 4.35], [0.08, 1.28, 0.2]], B = [[0.07, 1.55, 4.8], [0.09, 1.22, 0.2]], C = [[0.07, 1.48, 4.15], [0.08, 1.26, 0.2]];
      if (t < 4.5) cam(t, A, B, E(t, 1.8, 2.5), [[3.05, 0.06, 0.45]]); else cam(t, B, C, E(t, 4.5, 6.8));
      sitHero(-0.82, -1.35, 0.25, t); stool.position.set(-0.82, 0, -1.35);
    } else if (inKitchen) { // ================= the last cookie
      const mom = young, kx = -0.2, mx = 0.62;
      stand(pal, kx, 0.22, 0.12, 0.8); stand(mom, mx, 0.15, -0.18);
      const push = E(t, 7.0, 7.55), px = lerp(0.2, -0.14, push);
      plate.position.set(px, TOP, 0.82);
      // Mom pushes the plate to him, then pats her tummy: "not hungry"
      const pat = E(t, 8.7, 9.0) * (1 - E(t, 10.0, 10.3)) + E(t, 12.6, 12.85) * (1 - E(t, 13.8, 14.1));
      const touch = V(px + 0.2, TOP + 0.08, 0.8), rest = V(mx - 0.45, 0.68, 0.34);
      H.reach(mom, 'right', touch.lerp(rest, E(t, 7.6, 8.1)).lerp(V(mx - 0.16, 0.92 + Math.sin(t * 14) * 0.03, 0.46), pat));
      hang(mom, 'left');
      mom.joints.head.rotation.y = -0.3 + Math.sin((t - 9) * 11) * 0.28 * E(t, 8.8, 9.0) * (1 - E(t, 9.8, 10.0));
      // the boy takes it, shows it, eats it
      const lift = E(t, 7.55, 8.05), mo = H.mouthOf(pal), bite = E(t, 10.0, 10.45) * (1 - E(t, 10.75, 11.1));
      const onPlate = V(px, TOP + 0.055, 0.82);
      const target = V(kx - 0.28, TOP + 0.12, 0.62).lerp(V(kx - 0.23, 1.12, 0.6), lift).lerp(V(kx - 0.2, mo.y - 0.12, 0.66), bite);
      const h = H.reach(pal, 'right', target); hang(pal, 'left');
      cookie.visible = true; const up = E(t, 7.6, 8.05);
      const held = V(h.x, h.y + 0.1, h.z + 0.14).lerp(V(mo.x - 0.05, mo.y - 0.02, mo.z + 0.07), bite);
      cookie.position.copy(onPlate).lerp(held, up); cookie.rotation.set(-Math.PI / 2 * (1 - up), 0, t * 0); cookie.scale.setScalar(t < 10.55 ? 1.05 : 0.72);
      if (t >= 10.55) crumbFace.forEach((c) => { c.visible = true; });
      crumbs.burst(t - 10.55, mo.x, mo.y - 0.05, mo.z + 0.08, 0.35, TOP);
      if (t > 10.9) pal.joints.head.rotation.z = Math.sin((t - 10.9) * 7) * 0.08 * (1 - E(t, 12.4, 12.8));
      // her tummy rumbles
      const rum = t > 12.7 && t < 13.5;
      if (rum) { mom.root.position.x += Math.sin(t * 60) * 0.012; }
      mom.setFace(t < 8.6 ? 'happy' : t < 10.6 ? 'grin' : t < 12.7 ? 'love' : t < 13.5 ? 'worried' : 'happy');
      mood(t, t < 8.7 ? 'joy' : t < 10.0 ? 'sus' : t < 10.55 ? 'joy' : t < 12.9 ? 'love' : 'blank');
      if (t > 12.9) pal.joints.head.rotation.y = 0.4 * E(t, 12.9, 13.2);
      const A = [[0.06, 1.56, 4.4], [0.07, 1.22, 0.3]], B = [[0.04, 1.55, 4.2], [0.05, 1.22, 0.3]];
      cam(t, A, B, E(t, 9.8, 10.3), [[12.75, 0.012, 0.8]]);
      sitHero(-0.92, -1.2, 0.3, t); stool.position.set(-0.92, 0, -1.2);
    } else if (t < 22.5) { // ================= too small
      const mom = young, kx = -0.36, mx = 0.52;
      stool.position.set(kx, 0, 0.2);
      const stretch = E(t, 16.0, 16.8), fall = E(t, 17.05, 17.45), lift = E(t, 19.1, 19.9);
      stand(pal, kx, 0.2, 0.1, KID, ST); stand(mom, mx, 0.08, -0.22);
      pal.root.scale.y = KID * (1 + 0.04 * stretch * (1 - fall)); if (t > 15.9 && t < 17.1) { pal.root.rotation.z = Math.sin(t * 17) * 0.05 * stretch; }
      const hl = H.reach(pal, 'left', V(kx + 0.3, lerp(1.1, 1.32, stretch), 0.55));
      // the umbrella: over Mom if only he were taller, then down over his own head
      const tryTop = V(lerp(0.02, 0.2, stretch) + Math.sin(t * 15) * 0.035 * stretch, lerp(1.82, 1.9, stretch), 0.2);
      const headP = headPos(pal);
      const capTop = V(kx - 0.02, headP.y + 0.42, headP.z + 0.3), momTop = V(kx - 0.04, 1.96, 0.2);
      const mh = V(mx - 0.5, 1.12, 0.45);
      if (t < 19.1) { const top = tryTop.clone().lerp(capTop, fall); const hp = hl.clone().lerp(V(kx + 0.34, headP.y - 0.32, 0.55), fall); umbrella(hp, top); hang(mom, 'right'); if (t > 18.4) H.reach(mom, 'right', V(mx - 0.45, 0.6, 0.2).lerp(hl, E(t, 18.4, 19.1))); }
      else { const h = H.reach(mom, 'right', hl.clone().lerp(mh, lift)); umbrella(h, capTop.clone().lerp(momTop, lift)); pour(t, 0.15, 0.62, seg(t, 19.6, 20.0)); }
      noRain = [umb.position.x, umb.position.z, umb.position.y - DEEP];
      H.reach(pal, 'right', t < 17.05 ? V(kx + 0.02, lerp(0.98, 1.16, stretch), 0.62) : V(kx - 0.34, ST + 0.45, 0.4).lerp(V(kx + 0.02, 1.0, 0.62), 1 - E(t, 17.05, 17.5)));
      if (t > 19.3) { hang(pal, 'left'); const det = E(t, 20.3, 20.7); H.reach(pal, 'right', V(kx - 0.3, ST + 0.42, 0.26).lerp(V(kx - 0.36, 1.2, 0.55), det)); }
      hang(mom, 'left');
      mom.joints.head.rotation.y = -0.25 * E(t, 17.5, 17.9); mom.joints.head.rotation.z = t > 18.0 && t < 19.0 ? Math.sin(t * 20) * 0.05 : 0;
      mom.setFace(t < 16.6 ? 'happy' : t < 17.45 ? 'worried' : t < 19.4 ? 'joy' : 'love');
      mood(t, t < 15.9 ? 'joy' : t < 17.2 ? 'pain' : t < 19.5 ? 'blank' : 'angry');
      const A = [[0.04, 1.55, 4.5], [0.06, 1.25, 0.2]], B = [[0.03, 1.55, 4.2], [0.04, 1.25, 0.2]];
      cam(t, A, B, E(t, 17.2, 17.7) * (1 - E(t, 18.8, 19.5)) + E(t, 20.2, 20.8), [[17.4, 0.04, 0.35]]);
      stand(hero, -0.95, -1.35, 0.3); hang(hero, 'left'); hang(hero, 'right'); hero.applyIdleBreathing(t, 3);
    } else { // ================= 20 years later
      const mom = oldMom, K = 1.08, fx = -0.46, MK = 0.9;
      const bring = E(t, 30.1, 32.4), place = E(t, 32.2, 32.6), climb = E(t, 33.0, 33.9), take = E(t, 34.3, 34.9), raise = E(t, 34.9, 35.7);
      const SX = 0.36, SZ = 0.34, mx = lerp(0.48, SX, climb), mz = lerp(0.1, SZ, climb);
      const my = t < 33.0 ? 0 : ST * ease.out(seg(t, 33.1, 33.65)) + Math.sin(Math.PI * seg(t, 33.1, 33.75)) * 0.12;
      stand(pal, fx, 0.14, 0.14, K); stand(mom, mx, mz, -0.14, MK, my); if (t > 33.0 && t < 33.8) walk(mom, t); mom.root.rotation.x = 0;
      // Hussly: sits, then brings the stool
      const HS = V(1.06, 0, -1.1), HE = V(0.98, 0, 0.36);
      if (t < 30.1) { sitHero(HS.x, HS.z, -0.3, t); stool.position.copy(HS); }
      else {
        stand(hero, lerp(HS.x, HE.x, bring), lerp(HS.z, HE.z, bring), lerp(-0.3, -0.45, bring)); if (bring < 1) walk(hero, t); hero.applyIdleBreathing(t, 3);
        const pick = E(t, 30.1, 30.55);
        const carry = V(hero.root.position.x - 0.34, 0.68, hero.root.position.z + 0.2);
        const sp = V(HS.x, 0, HS.z).lerp(V(carry.x - 0.1, carry.y - ST, carry.z + 0.06), pick).lerp(V(SX, 0, SZ), place);
        stool.position.copy(sp);
        hang(hero, 'left');
        if (place < 1) { const hh = H.reach(hero, 'right', V(sp.x + 0.2, sp.y + ST, sp.z)); stool.position.lerp(V(hh.x - 0.2, hh.y - ST + 0.02, hh.z + 0.04), pick * (1 - place)); } else H.reach(hero, 'right', V(SX + 0.18, ST, SZ).lerp(V(HE.x - 0.4, 0.66, HE.z + 0.1), E(t, 32.6, 33.0)));
        hero.joints.head.rotation.y = -0.25 * E(t, 32.6, 33.0);
        const back = E(t, 33.3, 34.2); if (back > 0) { hero.root.position.z -= 0.3 * back; hero.root.position.x -= 0.1 * back; if (back < 1) walk(hero, t); }
      }
      // the umbrella changes hands
      const ph = V(fx + 0.48, 1.04, 0.52), mhT = V(mx - 0.44, my + 0.96, mz + 0.4);
      const topMom = V(0.4 + Math.sin(t * 2) * 0.012, 1.98, 0.2), topBoy = V(fx - 0.06, 2.3, 0.22);
      const hl = H.reach(pal, 'left', ph);
      hang(pal, 'right'); hang(mom, 'left');
      topMom.y += 0.36 * E(t, 33.0, 33.45); // up with her, so her head never goes through it
      let h = hl.clone(), top = topMom;
      if (t < 33.9) { hang(mom, 'right'); umbrella(h, top); }
      else {
        const want = hl.clone().lerp(mhT, take);
        const hr = H.reach(mom, 'right', V(mx - 0.38, my + 0.55, mz + 0.1).lerp(want, E(t, 33.9, 34.3)));
        h = hl.clone().lerp(hr, take); top = topMom.clone().lerp(topBoy, raise); umbrella(h, top);
        if (t > 34.9) { const k = E(t, 34.9, 35.4); H.reach(pal, 'left', ph.clone().lerp(V(fx + 0.42 * K, 0.66, 0.22), k)); }
      }
      noRain = [top.x, top.z, top.y - DEEP];
      pour(t, t < 34.9 ? Math.PI - 0.15 : 0.12, t < 34.9 ? 0.75 : 0.72, t > 34.7 && t < 35.6 ? 0 : 1);
      shoulder.forEach((w, i) => { w.visible = t > 24.0 && t < 35.4; w.position.y = [0.9, 0.75, 0.42, 0.5][i] - fr(t * 0.6 + i * 0.27) * 0.3; });
      drench(palWet, t); if (t > 36.0) { drench(oldWet, t); }
      // looks and faces
      const up = E(t, 24.6, 25.1);
      mom.joints.head.rotation.y = -0.38 * up * (1 - E(t, 32.4, 32.8)) - 0.25 * E(t, 36.4, 36.8);
      mom.joints.head.rotation.x = -0.16 * up * (1 - E(t, 28.6, 28.9));
      pal.joints.head.rotation.y = 0.28 * E(t, 23.0, 23.4) * (1 - E(t, 31.4, 31.7)) + 0.3 * E(t, 33.4, 33.8) - 0.22 * E(t, 36.0, 36.3);
      if (t > 31.4 && t < 33.4) { pal.joints.head.rotation.y = 0.5 * E(t, 31.4, 31.8); pal.joints.head.rotation.x = 0.14 * E(t, 31.4, 31.8); }
      mom.setFace(t < 24.7 ? 'happy' : t < 28.6 ? 'love' : t < 31.5 ? 'worried' : t < 33.9 ? 'happy' : t < 36.3 ? 'grin' : 'joy');
      mood(t, t < 25.6 ? 'happy' : t < 31.4 ? 'love' : t < 33.9 ? 'sus' : t < 35.4 ? 'shock' : t < 36.2 ? 'blank' : 'teary');
      love(t, 26.2, V(-0.02, 1.2, 0.8));
      const A = [[0.0, 1.62, 4.5], [0.0, 1.38, 0.2]], B = [[0.02, 1.58, 3.9], [0.02, 1.36, 0.2]], M = [[-0.04, 1.66, 4.3], [-0.04, 1.38, 0.2]], W = [[0.12, 1.72, 5.5], [0.12, 1.28, 0.1]], F = [[0.04, 1.78, 5.4], [0.04, 1.48, 0.2]];
      if (t < 28.7) cam(t, A, B, E(t, 23.0, 28.5));
      else if (t < 29.9) cam(t, M, M, 0); // Mom sees his wet shoulder
      else if (t < 35.6) cam(t, W, W, 0, [[32.55, 0.02, 0.2]]);
      else cam(t, W, F, E(t, 35.6, 36.3));
    }

    // rain and rings
    for (let i = 0; i < NR; i++) {
      const x = fr(i * 0.6180339) * 6.4 - 3.2, z = fr(i * 0.4142135) * 4.6 - 3.0, y = 3.6 - fr(t * (1.25 + fr(i * 0.27) * 0.35) + i * 0.7320508) * 3.6;
      let k = 1; if (noRain && Math.hypot(x - noRain[0], z - noRain[1]) < RIM + 0.03 && y < noRain[2] + 0.12) k = 0;
      dummy.position.set(x, y, z); dummy.scale.setScalar(k); dummy.updateMatrix(); rain.setMatrixAt(i, dummy.matrix);
    }
    rain.instanceMatrix.needsUpdate = true;
    rings.forEach((r, i) => { const [px, pz, pr] = PUD[i % 5]; const u = fr(t * 1.3 + i * 0.618); r.position.set(px + (fr(i * 0.37) - 0.5) * pr, 0.012, pz + (fr(i * 0.59) - 0.5) * pr); r.scale.setScalar(0.02 + u * pr * 0.5); r.material.opacity = (1 - u) * 0.8; });
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.45, 0.96], exposure: 1.08 };
}
