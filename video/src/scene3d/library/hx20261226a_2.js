// "Me / Mom" cutting onions. Me: one chop and fountains of tears, goggles fill up, a fish bowl helmet fills up, give up.
// Mom: ten onions, no blink, one right at her eye. Last: Hussly raises the knife at the little sprout onion, it wakes up and cries, and NOW Mom cries.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.kitchen({ wall: '#ffe2a8', cab: '#2f8f98' });
  const TOP = 0.7, TZ = 0.73; H.table({ x: 0, y: TOP, z: TZ, w: 1.7, d: 0.5 });
  const BT = TOP + 0.04; // top of the cutting board
  const board = put(scene, box(0.74, 0.04, 0.36, 0.015), std('#e8b770', { roughness: 0.6 }), -0.02, TOP + 0.02, TZ);
  const cloth = tex(256, 256, (g, w) => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(224,70,55,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, w); g.fillRect(0, i * 64, w, 32); } }, [4, 1]);
  put(scene, box(1.72, 0.012, 0.52, 0.004), std('#ffffff', { map: cloth, roughness: 0.95 }), 0, TOP + 0.004, TZ);

  // ---------- onions ----------
  const skinT = tex(256, 128, (g, w, h) => { g.fillStyle = '#9b2d78'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { g.strokeStyle = x % 18 ? 'rgba(255,170,220,.55)' : 'rgba(70,5,50,.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 7, h * 0.3, x - 7, h * 0.7, x, h); g.stroke(); } });
  const cutT = tex(256, 256, (g, w) => { g.fillStyle = '#9b2d78'; g.fillRect(0, 0, w, w); for (let r = 120, i = 0; r > 4; r -= 13, i++) { g.fillStyle = i % 2 ? '#d9a0cc' : '#fdf3fa'; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); } });
  const skinM = std('#ffffff', { map: skinT, roughness: 0.35 }), cutM = std('#ffffff', { map: cutT, roughness: 0.55, side: THREE.DoubleSide }), tipM = std('#e9c98a'), green = std('#57b53f', { roughness: 0.6 });
  function onion(r, sprout = false) {
    const g = group(), whole = group(g), halves = [-1, 1].map((s) => { const h = group(g); const half = put(h, new THREE.SphereGeometry(r, 32, 20, s < 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), skinM, 0, 0, 0); half.material = skinM; const c = put(h, new THREE.CircleGeometry(r, 32), cutM, 0, 0, 0); c.rotation.y = Math.PI / 2; h.s = s; return h; });
    const body = put(whole, new THREE.SphereGeometry(r, 32, 22), skinM); body.scale.y = 0.95;
    put(whole, new THREE.ConeGeometry(r * 0.3, r * 0.55, 14), skinM, 0, r * 1.05, 0); put(whole, new THREE.ConeGeometry(r * 0.1, r * 0.35, 8), tipM, 0, r * 1.4, 0);
    if (sprout) for (const s of [-1, 0, 1]) { const l = put(whole, new THREE.CapsuleGeometry(r * 0.09, r * 0.8, 4, 8), green, s * r * 0.28, r * (1.65 - Math.abs(s) * 0.12), 0); l.rotation.z = -s * 0.55; }
    g.whole = whole; g.halves = halves; g.r = r;
    g.cut = (u) => { whole.visible = u <= 0; halves.forEach((h) => { h.visible = u > 0; const k = ease.out(clamp01(u)); h.position.set(h.s * (0.012 + 0.5 * r * k), -0.25 * r * k, 0); h.rotation.set(0, -h.s * 0.75 * k, -h.s * 0.45 * k); }); };
    g.cut(0); return g;
  }
  const R = 0.125, main = onion(R), OX = -0.02, OY = BT + R * 0.95;
  const ten = Array.from({ length: 10 }, (_, i) => { const o = onion(0.06); o.position.set(-0.48 + i * 0.108, BT + 0.057, TZ + (i % 2) * 0.03); return o; });
  const baby = onion(0.105, true), BX = 0.36;
  const slice = onion(0.06); // the cut half Mom holds to her eye
  const KR = V(-0.04, BT + 0.012, TZ + 0.16), MR = V(0.3, BT + 0.012, TZ + 0.13), MH = V(0.06, 0.86, 0.68); // knife rests
  // the little onion's face (only when it wakes up)
  const bf = group(baby.whole); const white = std('#ffffff', { roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.25 }), ink = std('#14101a', { roughness: 0.2 });
  const eyes = [-1, 1].map((s) => { const e = group(bf); e.position.set(s * 0.043, 0.015, 0.092); put(e, new THREE.SphereGeometry(0.036, 18, 12), white).scale.z = 0.55; put(e, new THREE.SphereGeometry(0.022, 14, 10), ink, 0, 0, 0.018).scale.z = 0.5; put(e, new THREE.SphereGeometry(0.007, 8, 6), white, 0.008, 0.009, 0.03); return e; });
  const bmouth = put(bf, new THREE.SphereGeometry(0.028, 16, 10), ink, 0, -0.048, 0.092);
  const brows = [-1, 1].map((s) => { const b = put(bf, box(0.045, 0.01, 0.01, 0.004), ink, s * 0.045, 0.064, 0.089); b.rotation.z = -s * 0.45; return b; });

  // ---------- knife, goggles, fish bowl, tissues ----------
  const knife = group(); { put(knife, box(0.13, 0.045, 0.04, 0.012), std('#1c1d22'), 0, 0, 0); const sh = new THREE.Shape(); sh.moveTo(0.06, 0.028); sh.lineTo(0.36, 0.028); sh.quadraticCurveTo(0.44, 0.02, 0.45, -0.005); sh.quadraticCurveTo(0.36, -0.06, 0.06, -0.055); sh.closePath(); put(knife, new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), std('#aab6c6', { metalness: 0.15, roughness: 0.55 }), 0, 0, -0.006); }
  const gwater = new THREE.MeshStandardMaterial({ color: '#0f7cf5', emissive: '#0a5ac0', emissiveIntensity: 0.55, transparent: true, opacity: 0.84, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const rim = std('#ff9a1f', { roughness: 0.35 }), glass = (o) => new THREE.MeshStandardMaterial({ color: '#d6f4ff', transparent: true, opacity: o, roughness: 0.05, depthWrite: false });
  const water = new THREE.MeshStandardMaterial({ color: '#1f8fff', emissive: '#0a4aa0', emissiveIntensity: 0.35, transparent: true, opacity: 0.66, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const GR = 0.215, levels = Array.from({ length: 21 }, (_, i) => { const u = i / 20, a = Math.acos(1 - 2 * Math.max(0.001, u)); return new THREE.CircleGeometry(GR - 0.012, 32, -Math.PI / 2 - a, 2 * a); });
  // chord shape (not a pie): water filling a round lens from the bottom
  levels.forEach((geo, i) => { const u = Math.max(0.02, i / 20), r = GR - 0.012, a = Math.acos(1 - 2 * u), s = new THREE.Shape(); s.absarc(0, 0, r, -Math.PI / 2 - a, -Math.PI / 2 + a, false); s.closePath(); levels[i] = new THREE.ShapeGeometry(s, 24); geo.dispose(); });
  function goggles() {
    const g = new THREE.Group(), lens = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.set(s * 0.245, 0, 0); g.add(l); put(l, new THREE.TorusGeometry(GR, 0.038, 12, 40), rim, 0, 0, 0.02); const gl = put(l, new THREE.CircleGeometry(GR, 32), glass(0.18), 0, 0, 0.03); gl.castShadow = false; const w = put(l, levels[0], gwater, 0, 0, 0.035); w.castShadow = false; l.w = w; return l; });
    put(g, box(0.1, 0.05, 0.05, 0.02), rim, 0, 0.02, 0.02); for (const s of [-1, 1]) { put(g, box(0.34, 0.09, 0.03, 0.012), rim, s * 0.57, 0, -0.02); put(g, box(0.03, 0.09, 0.66, 0.012), rim, s * 0.72, 0, -0.34); }
    g.fill = (u) => lens.forEach((l) => { l.w.visible = u > 0.01; l.w.geometry = levels[Math.round(clamp01(u) * 20)]; });
    g.fill(0); return g;
  }
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const onFace = goggles(); onFace.position.set(0, 0.075, 0.71); pal.parts.head.add(onFace);
  const loose = goggles(); scene.add(loose); loose.scale.setScalar(0.33);
  // fish bowl helmet (radius in world units)
  const BR = 0.37, BOT = -0.82;
  const bowl = group(); { const sh = put(bowl, new THREE.SphereGeometry(BR, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.8), glass(0.2)); sh.castShadow = false; sh.renderOrder = 3; const edge = put(bowl, new THREE.SphereGeometry(BR * 1.012, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.8), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.4, side: THREE.BackSide, depthWrite: false })); edge.castShadow = false; const lip = put(bowl, new THREE.TorusGeometry(BR * Math.sin(Math.PI * 0.8), 0.022, 10, 48), std('#ff4a38', { roughness: 0.3 }), 0, BR * Math.cos(Math.PI * 0.8), 0); lip.rotation.x = Math.PI / 2;
    for (const [a, b, l] of [[-0.8, 0.45, 0.17], [-0.95, 0.15, 0.07]]) { const hl = put(bowl, new THREE.CapsuleGeometry(0.011, l, 4, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }), Math.sin(a) * BR * Math.cos(b), Math.sin(b) * BR, Math.cos(a) * BR * Math.cos(b)); hl.rotation.z = -0.55; hl.castShadow = false; } }
  const bw = put(bowl, new THREE.BufferGeometry(), water, 0, 0, 0); bw.castShadow = false; const surf = put(bowl, new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0); surf.rotation.x = -Math.PI / 2; surf.castShadow = false;
  const bwG = Array.from({ length: 21 }, (_, i) => { const y = lerp(BOT, 0.34, i / 20), th = Math.acos(clamp01((y + 1) / 2) * 2 - 1); return new THREE.SphereGeometry(BR * 0.97, 48, 16, 0, Math.PI * 2, th, Math.max(0.01, Math.PI * 0.8 - th)); });
  const fillBowl = (u) => { bw.visible = surf.visible = u > 0.01; const i = Math.round(clamp01(u) * 20); bw.geometry = bwG[i]; const y = lerp(BOT, 0.34, i / 20); surf.position.y = BR * 0.97 * y; surf.scale.setScalar(BR * 0.97 * Math.sqrt(Math.max(0, 1 - y * y))); };
  const fish = group(); { const o = std('#ff8a1f', { emissive: '#c04800', emissiveIntensity: 0.45, roughness: 0.35 }); put(fish, new THREE.SphereGeometry(0.05, 18, 12), o).scale.set(1.35, 0.95, 0.7); const tl = put(fish, new THREE.ConeGeometry(0.04, 0.06, 4), o, -0.085, 0, 0); tl.rotation.z = -Math.PI / 2; tl.scale.z = 0.35; put(fish, new THREE.SphereGeometry(0.014, 10, 8), white, 0.035, 0.012, 0.032); put(fish, new THREE.SphereGeometry(0.008, 8, 6), ink, 0.04, 0.012, 0.044); }
  const bubbles = Array.from({ length: 7 }, () => put(scene, new THREE.SphereGeometry(0.017, 12, 8), new THREE.MeshBasicMaterial({ color: '#eafaff', transparent: true, opacity: 0.85 })));
  const stool = group(); put(stool, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 28), std('#2f6fd0'), 0, 0.72, 0); put(stool, new THREE.CylinderGeometry(0.05, 0.07, 0.7, 12), H.mats.steel, 0, 0.36, 0); stool.position.set(0.82, 0, 0.0);
  const tissues = group(); { put(tissues, box(0.3, 0.15, 0.17, 0.035), std('#ff6fa8', { roughness: 0.6 })); put(tissues, box(0.14, 0.01, 0.05, 0.004), std('#8a2450'), 0, 0.078, 0); const p = put(tissues, new THREE.ConeGeometry(0.065, 0.13, 7), std('#ffffff'), 0, 0.14, 0); p.rotation.z = 0.2; for (const s of [-1, 1]) put(tissues, new THREE.SphereGeometry(0.022, 12, 8), std('#ffffff'), s * 0.075, 0, 0.087).scale.z = 0.3; }
  const tissue = group(); { const m = std('#ffffff', { roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.04 }); put(tissue, box(0.13, 0.13, 0.015, 0.005), m).rotation.z = 0.25; put(tissue, box(0.09, 0.1, 0.015, 0.005), m, 0.02, -0.02, 0.012).rotation.z = -0.35; }
  const looseHat = pal.makeHat(); looseHat.scale.setScalar(0.3); scene.add(looseHat);

  // ---------- people ----------
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2c1a12', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#2c1a12'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- tears, fumes ----------
  const tearM = std('#3fb4ff', { roughness: 0.08, emissive: '#0f6fd0', emissiveIntensity: 0.55 });
  const mkDrops = (n, r) => Array.from({ length: n }, () => put(scene, new THREE.SphereGeometry(r, 10, 8), tearM));
  const tearsA = mkDrops(56, 0.021), tearsM = mkDrops(56, 0.021), tearsB = mkDrops(30, 0.012);
  // two arcs of drops out of the eyes (pw 0..1)
  const spray = (list, t, eyesW, pw, sp = 0.55, up = 0.75) => list.forEach((d, i) => { const s = i % 2 ? 1 : 0, u = (t * 1.7 + (i >> 1) / (list.length / 2)) % 1, side = s ? 1 : -1, k = u * 0.55; d.visible = pw > 0.02; const e = eyesW[s]; d.position.set(e.x + side * sp * k * pw, e.y + up * pw * k - 2.6 * k * k, e.z + 0.03 + k * 0.25); d.scale.set(1, 1.4, 1).multiplyScalar(0.65 + 0.55 * pw * (1 - u * 0.4)); });
  const eyesOf = (a) => { a.root.updateMatrixWorld(true); return [-1, 1].map((s) => a.parts.head.localToWorld(V(s * 0.22, 0.05, 0.68))); };
  const fumes = H.puffs(16, '#b6f26a'), splash = H.bits(40, '#4fbcff', 0.028), chips = H.bits(14, '#f3d5ec', 0.018), stars = H.sparkles(8);
  const puddle = put(scene, new THREE.CircleGeometry(0.3, 40), water, -0.42, TOP + 0.016, TZ + 0.08); puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1, 0.5, 1); puddle.castShadow = false;

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const camTo = (t, a, b, u, k) => cam(t, mix(a[0], b[0], u), mix(a[1], b[1], u), k);
  const lips = callMouth(timings), C = timings?.calls || [];
  const lineAt = (t) => { let k = -1; C.forEach((c, i) => { if (t >= c[0] - 0.05 && t < c[0] + c[1].length / 30 + 0.05) k = i; }); return k; };
  const MOM_LINES = [6, 8];
  const mood = (t, f) => pal.setFace(MOM_LINES.includes(lineAt(t)) ? f : talkFace(f, lips(t)));
  const momMood = (t, f) => mom.setFace(MOM_LINES.includes(lineAt(t)) ? talkFace(f, lips(t)) : f);
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); };
  const front = (h, dx = 0, dy = 0, dz = 0.13) => h.clone().add(V(dx, dy, dz));
  const holdKnife = (a, target, tilt = 0) => { const h = H.reach(a, 'right', target); knife.visible = true; knife.position.copy(front(h, 0.02, 0, 0.14)); knife.rotation.set(0, 0, tilt); return h; };

  const WIDE = [[0, 1.55, 4.15], [0, 1.24, 0.3]], NEAR = [[0, 1.55, 3.65], [0, 1.31, 0.3]], MOMW = [[-0.04, 1.77, 4.85], [-0.04, 1.2, 0.3]];
  const PZ = 0.2, GAT = V(0.23, TOP + 0.07, 0.93);

  function update(t) {
    Object.assign(post, { flash: 0 });
    [mom, pal].forEach((a) => { a.root.visible = false; });
    [knife, onFace, loose, bowl, fish, tissue, looseHat, puddle].forEach((o) => { o.visible = false; });
    [...tearsA, ...tearsM, ...tearsB, ...bubbles].forEach((d) => { d.visible = false; });
    ten.forEach((o, n) => { o.visible = false; o.scale.setScalar(1); o.position.set(-0.48 + n * 0.108, BT + 0.057, TZ + (n % 2) * 0.03); }); slice.visible = false; main.visible = false; bf.visible = false; pal.hat.visible = true; board.visible = true;
    onFace.fill(0); fillBowl(0); splash.burst(-1, 0, 0, 0); chips.burst(-1, 0, 0, 0);
    let fu = 0, fuP = V(OX, OY, TZ), st = 0, stP = V(0, 0, 0);
    stool.visible = t < 10.2;
    // the little onion with the green sprout waits from the first frame
    baby.visible = true; baby.position.set(BX + 0.08, TOP + 0.11, TZ + 0.06); baby.rotation.set(0, -0.2, 0); baby.scale.setScalar(1);
    // Hussly: calm behind, holding a box of tissues
    const HX = -0.62, HZ = -0.5; stand(hero, HX, HZ, 0.3); hero.applyIdleBreathing(t, 3);
    { const h = H.reach(hero, 'left', V(HX + 0.28, 0.95, HZ + 0.5)), h2 = H.reach(hero, 'right', V(HX - 0.06, 0.92, HZ + 0.5)); tissues.visible = true; tissues.position.copy(h).lerp(h2, 0.5).add(V(0, 0.05, 0.14)); tissues.rotation.set(0, 0.2, 0); }
    hero.joints.head.rotation.y = 0.1;

    // goggles / bowl waiting for their turn
    if (t < 4.55) { loose.visible = true; loose.position.copy(GAT); loose.rotation.set(-0.35, -0.15, 0); }
    if (t < 10.2) { bowl.visible = true; bowl.position.set(0.82, 0.75 + BR * 0.82, 0.0); bowl.rotation.set(0, 0, 0); }

    if (t < 4.4) { // ====================== one chop
      stand(pal, 0, PZ, 0); const J = pal.joints;
      const chop = seg(t, 0.06, 0.2), away = E(t, 1.9, 2.3);
      const ky = lerp(1.14, 0.86, chop * chop) + 0.1 * E(t, 0.35, 0.7);
      holdKnife(pal, V(-0.34, ky, 0.53), lerp(-0.25, 0, chop));
      const hl = H.reach(pal, 'left', V(0.3, 0.9, 0.53));
      if (t > 1.9) { const w = Math.sin(t * 24) * 0.05 * away; H.reach(pal, 'left', V(0.3, 0.9, 0.53).lerp(V(0.55 + w, 1.4 - w, 0.5), away)); holdKnife(pal, V(-0.34, ky, 0.53).lerp(V(-0.34, 0.82, 0.6), away), -0.2 * away); }
      main.visible = true; main.position.set(OX, OY, TZ); main.cut(seg(t, 0.17, 0.3));
      if (t > 0.17) chips.burst(t - 0.17, OX, OY + 0.08, TZ, 0.35, BT);
      fu = seg(t, 0.2, 0.5) * 0.9; 
      J.head.rotation.x = t < 0.55 ? 0.14 : lerp(0.14, -0.08, E(t, 0.55, 0.8));
      J.head.rotation.z = t > 0.7 ? Math.sin((t - 0.7) * 9) * 0.07 : 0;
      mood(t, t < 0.4 ? 'teary' : t < 0.62 ? 'shock' : 'cry');
      pal.root.position.y = t > 1.9 ? Math.abs(Math.sin(t * 13)) * 0.04 : 0;
      const pw = seg(t, 0.62, 0.9); if (pw > 0) spray(tearsA, t, eyesOf(pal), pw * (1 + 0.35 * away));
      camTo(t, [[0, 1.55, 3.95], [0, 1.24, 0.3]], WIDE, E(t, 0.3, 2.0), [[0.18, 0.05, 0.35]]);
    } else if (t < 10.2) { // ====================== goggles
      stand(pal, 0, PZ, 0); const J = pal.joints;
      const grab = E(t, 4.4, 4.6), lift = ease.back(seg(t, 4.6, 5.0), 1.2), don = E(t, 5.9, 6.25), up = E(t, 6.35, 6.65), chop = seg(t, 6.95, 7.08);
      const hl = H.reach(pal, 'left', V(0.3, 0.9, 0.53).lerp(V(0.2, 0.78, 0.66), grab).lerp(V(0.55, 1.36, 0.55), lift).lerp(V(0.2, 1.45, 0.65), don).lerp(V(0.3, 0.9, 0.53), up));
      if (t < 5.9) { if (t >= 4.55) { loose.visible = true; const got = E(t, 4.58, 4.75); loose.position.copy(GAT).lerp(front(hl, -0.03, 0.05, 0.14), got); loose.rotation.set(-0.35 * (1 - got), -0.15 * (1 - got), 0); } }
      else if (t < 6.25) { loose.visible = true; const to = pal.parts.head.localToWorld(V(0, 0.075, 0.75)); loose.position.copy(front(hl, -0.03, 0.05, 0.14)).lerp(to, don); loose.rotation.set(0, 0, 0); }
      else onFace.visible = true;
      const ky = lerp(0.9, 1.14, E(t, 6.4, 6.85)); holdKnife(pal, V(-0.34, t < 6.95 ? ky : lerp(1.14, 0.86, chop * chop) + 0.08 * E(t, 7.2, 7.5), 0.53), t < 6.95 ? -0.25 * E(t, 6.4, 6.85) : lerp(-0.25, 0, chop));
      main.visible = true; main.position.set(OX, OY, TZ); main.cut(seg(t, 7.05, 7.18));
      if (t > 7.05) { chips.burst(t - 7.05, OX, OY + 0.08, TZ, 0.35, BT); fu = 0.9; }
      const fl = E(t, 7.6, 9.3); onFace.fill(fl * 0.93);
      J.head.rotation.x = t > 6.9 && t < 7.7 ? 0.12 : 0;
      J.head.rotation.z = t > 8.3 ? Math.sin((t - 8.3) * 14) * 0.08 : t > 6.25 && t < 6.9 ? -0.08 : 0;
      mood(t, t < 6.25 ? 'happy' : t < 7.5 ? 'smug' : t < 8.1 ? 'worried' : 'cry');
      if (t > 9.35) { const s = eyesOf(pal); spray(tearsA, t, s.map((p, i) => p.add(V(i ? 0.04 : -0.04, -0.02, 0.05))), seg(t, 9.35, 9.55), 0.8, 0.9); }
      camTo(t, WIDE, NEAR, E(t, 7.35, 7.8), [[7.07, 0.04, 0.3]]);
    } else if (t < 16.6) { // ====================== helmet
      stand(pal, 0, PZ, 0); const J = pal.joints; pal.hat.visible = false;
      looseHat.visible = true; looseHat.position.set(-0.56, TOP + 0.04, TZ - 0.02); looseHat.rotation.set(0, 0.4, 0);
      const up = ease.inOut(seg(t, 10.2, 10.75)), don = E(t, 11.6, 12.05), back = E(t, 12.1, 12.4), chop = seg(t, 12.75, 12.88);
      const headC = () => pal.parts.head.localToWorld(V(0, 0.02, 0));
      const hi = V(0, 2.02, 0.42), side = V(0.44, 1.42, 0.8);
      J.head.rotation.x = t > 12.7 && t < 13.4 ? 0.1 : 0;
      J.head.rotation.z = t > 14.3 ? Math.sin((t - 14.3) * 7) * 0.06 : 0;
      const hc = headC();
      bowl.visible = true;
      if (t < 11.6) { bowl.position.set(0.82, 0.75 + BR * 0.82, 0.0).lerp(side, up); bowl.position.y += Math.sin(Math.PI * up) * 0.15; bowl.scale.setScalar(lerp(1, 0.78, up)); }
      else { bowl.position.copy(side).lerp(hi, E(t, 11.55, 11.8)).lerp(hc, E(t, 11.8, 12.05)); bowl.scale.setScalar(lerp(0.78, 1.04, E(t, 11.55, 11.85))); }
      if (t < 12.1) { const k = E(t, 10.2, 10.45); H.reach(pal, 'left', V(0.3, 0.9, 0.53).lerp(V(0.7, 1.15, 0.45), k).lerp(V(0.55, 1.05, 0.75), up).lerp(V(0.45, 1.75, 0.45), don)); H.reach(pal, 'right', V(-0.34, 0.9, 0.53).lerp(V(-0.45, 1.0, 0.6), up).lerp(V(-0.45, 1.75, 0.45), don)); }
      else { const lift = E(t, 12.4, 12.7), got = E(t, 12.4, 12.55);
        H.reach(pal, 'left', V(0.45, 1.75, 0.45).lerp(V(0.3, 0.9, 0.53), back));
        const h = H.reach(pal, 'right', V(-0.45, 1.75, 0.45).lerp(V(-0.1, 0.8, 0.7), back).lerp(V(-0.34, 1.14, 0.53), lift).lerp(V(-0.34, 0.86, 0.53), chop * chop).add(V(0, 0.08 * E(t, 13.0, 13.3), 0)));
        knife.position.copy(KR).lerp(front(h, 0.02, 0, 0.14), got); knife.rotation.set(-Math.PI / 2 * (1 - got), 0, t < 12.75 ? lerp(0.05, -0.25, lift) : lerp(-0.25, 0, chop)); }
      if (t < 12.4) { knife.position.copy(KR); knife.rotation.set(-Math.PI / 2, 0, 0.05); }
      knife.visible = true;
      main.visible = true; main.position.set(OX, OY, TZ); main.cut(seg(t, 12.85, 12.98));
      if (t > 12.85) { chips.burst(t - 12.85, OX, OY + 0.08, TZ, 0.35, BT); fu = 0.9; }
      const fl = E(t, 13.6, 15.7); fillBowl(t > 13.55 ? Math.max(0.05, fl * 0.74) : 0);
      mood(t, t < 11.5 ? 'happy' : t < 13.3 ? 'smug' : t < 14.1 ? 'worried' : t < 15.6 ? 'panic' : 'dizzy');
      if (t > 13.35) { const s = eyesOf(pal); spray(tearsB, t, s, seg(t, 13.35, 13.6), 0.16, 0.35); }
      if (t > 14.3) { fish.visible = true; const w = (t - 14.3) * 2.6; fish.position.copy(hc).add(V(Math.cos(w) * 0.21, -0.17 + Math.sin(w * 2) * 0.02, 0.19 + Math.sin(w) * 0.09)); fish.rotation.y = Math.sin(w) > 0 ? Math.atan2(-Math.cos(w), -Math.sin(w)) : (Math.sin(w) < 0 ? Math.PI : 0); fish.rotation.y = -w - Math.PI / 2; }
      if (t > 14.0) bubbles.forEach((b, i) => { const u = (t * 1.1 + i / 7) % 1; b.visible = fl > 0.3; b.position.copy(hc).add(V(0.09 * Math.sin(i * 2.3) + Math.sin(t * 6 + i) * 0.012, -0.12 + u * 0.3, 0.29)); b.scale.setScalar(0.5 + u * 0.8); });
      camTo(t, WIDE, NEAR, E(t, 13.3, 13.8), [[12.87, 0.04, 0.3]]);
    } else if (t < 19.2) { // ====================== give up
      stand(pal, 0, PZ, 0); const J = pal.joints; pal.hat.visible = false; looseHat.visible = true; looseHat.position.set(-0.56, TOP + 0.04, TZ - 0.02); looseHat.rotation.set(0, 0.4, 0);
      const sag = E(t, 17.0, 17.7);
      J.torso.rotation.x = 0.2 * sag; J.head.rotation.x = 0.16 * sag; J.head.rotation.z = -0.2 * sag;
      const drop = E(t, 16.6, 16.95);
      H.reach(pal, 'left', V(0.3, 0.9, 0.53).lerp(V(0.4, 0.75, 0.6), drop));
      const hr0 = H.reach(pal, 'right', V(-0.34, 0.94, 0.53).lerp(V(-0.4, 0.75, 0.6), drop));
      knife.visible = true; knife.position.copy(front(hr0, 0.02, 0, 0.14)).lerp(KR, drop); knife.rotation.set(-Math.PI / 2 * drop, 0, 0.05 * drop);
      const fly = seg(t, 16.6, 17.15); if (fly < 1) { bowl.visible = true; bowl.position.copy(pal.parts.head.localToWorld(V(0, 0.02, 0))).lerp(V(1.6, 1.5, 0.6), fly); bowl.position.y += Math.sin(Math.PI * fly) * 0.55; bowl.rotation.set(0, 0, -2.2 * fly); bowl.scale.setScalar(1.04); }
      puddle.visible = true;
      splash.burst(t - 16.6, 0, 1.45, 0.45, 0.6, TOP);
      main.visible = true; main.position.set(OX, OY, TZ); main.cut(1); fu = 0.45;
      mood(t, 'teary');
      spray(tearsA, t * 0.6, eyesOf(pal), 0.22, 0.2, 0.1);
      camTo(t, NEAR, [[0.02, 1.52, 3.4], [0.02, 1.24, 0.3]], E(t, 16.8, 18.8));
    } else if (t < 25.9) { // ====================== Mom
      stand(hero, HX - 0.12, HZ - 0.25, 0.3); hero.applyIdleBreathing(t, 3); { const h = H.reach(hero, 'left', V(HX + 0.16, 0.95, HZ + 0.25)), h2 = H.reach(hero, 'right', V(HX - 0.18, 0.92, HZ + 0.25)); tissues.position.copy(h).lerp(h2, 0.5).add(V(0, 0.05, 0.14)); }
      board.visible = true; board.scale.set(1.9, 1, 1);
      const T0 = 20.2, DT = 0.25, k = (t - T0) / DT, i = Math.max(0, Math.min(9, Math.floor(k))), u = clamp01(k - i), done = t >= T0 + 10 * DT;
      const mx = lerp(-0.2, 0.24, clamp01(k / 9)) * (1 - E(t, 22.8, 23.3)) ;
      stand(mom, mx, PZ, 0); const J = mom.joints;
      ten.forEach((o, n) => { o.visible = true; o.cut(seg(t, T0 + n * DT + 0.12, T0 + n * DT + 0.2)); });
      const lay = E(t, 22.7, 22.9);
      if (t < 22.9) { const x = lerp(ten[Math.max(0, i - 1)].position.x, ten[i].position.x, E(u, 0, 0.4)), down = t < T0 ? 0 : done ? 0.25 * (1 - lay) : u < 0.5 ? (u / 0.5) ** 2 : 1 - (u - 0.5) / 0.5 * 0.75;
        H.reach(mom, 'right', V(x - 0.2, lerp(1.08, 0.82, down), 0.53).lerp(MH, lay)); const h = H.hand(mom, 'right'); knife.visible = true; knife.position.set(x - 0.25, h.y - 0.01, TZ - 0.0); knife.position.copy(front(h, 0.02, 0, 0.14)); knife.position.x = lerp(knife.position.x, x - 0.22, 0.6); knife.position.lerp(MR, lay); knife.rotation.set(-Math.PI / 2 * lay, 0, -0.2 * (1 - down) * (1 - lay));
        H.reach(mom, 'left', V(mx + 0.4, 0.82, 0.55).lerp(V(0.4, 0.75, 0.55), lay)); }
      else { knife.visible = true; knife.position.copy(MR); knife.rotation.set(-Math.PI / 2, 0, 0);
        const pick = E(t, 22.9, 23.2), lift = ease.inOut(seg(t, 23.25, 23.75));
        const eye = eyesOf(mom)[0]; const h = H.reach(mom, 'right', MH.clone().lerp(V(ten[4].position.x - 0.08, 0.8, 0.66), pick).lerp(V(eye.x - 0.08, eye.y - 0.11, eye.z + 0.02), lift)); H.reach(mom, 'left', V(0.4, 0.75, 0.55));
        if (t > 23.12) { const k = E(t, 23.12, 23.3), src = ten[4].halves[0]; src.visible = false; // that half is now in her hand
            slice.visible = true; slice.cut(1); slice.halves[1].visible = false; slice.halves[0].position.set(0, 0, 0); slice.halves[0].rotation.set(0, 0, 0);
            slice.position.copy(ten[4].position).add(src.position).lerp(front(h, 0.07, 0.04, 0.12), k); slice.quaternion.copy(src.quaternion).slerp(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.85), k); slice.scale.setScalar(lerp(1, 1.45, k)); }
        J.head.rotation.x = -0.1 * E(t, 23.9, 24.2) * (1 - E(t, 24.5, 24.8)); }
      momMood(t, t < 23.8 ? 'deadpan' : t < 24.4 ? 'blank' : 'happy');
      camTo(t, MOMW, [[-0.04, 1.58, 3.55], [-0.04, 1.33, 0.3]], E(t, 23.2, 23.9), [0, 2, 4, 6, 8].map((n) => [T0 + n * DT + 0.14, 0.018, 0.2]));
    } else if (t < 27.5) { // ====================== WHAT?!
      stand(pal, 0, PZ, 0); const J = pal.joints; H.reach(pal, 'left', V(0.45, 0.78, 0.5)); H.reach(pal, 'right', V(-0.45, 0.78, 0.5));
      const jump = E(t, 26.4, 26.6);
      H.reach(pal, 'left', V(0.45, 0.78, 0.5).lerp(V(0.62, 1.45, 0.45), jump)); H.reach(pal, 'right', V(-0.45, 0.78, 0.5).lerp(V(-0.62, 1.45, 0.45), jump));
      pal.root.position.y = Math.sin(Math.PI * seg(t, 26.4, 26.8)) * 0.07;
      J.head.rotation.z = t > 26.85 ? Math.sin(t * 20) * 0.03 : 0;
      ten.forEach((o) => { o.visible = true; o.cut(1); o.scale.setScalar(1); }); board.scale.set(1.9, 1, 1);
      baby.visible = true;
      mood(t, t < 26.4 ? 'blank' : 'terror');
      camTo(t, NEAR, [[0, 1.55, 3.45], [0, 1.32, 0.3]], E(t, 25.9, 27.5), [[26.45, 0.04, 0.4]]);
    } else { // ====================== Hussly and the little onion
      board.scale.set(1, 1, 1);
      const raise = E(t, 27.75, 28.35), lower = E(t, 30.0, 30.45);
      const wake = t >= 28.6, cry = seg(t, 29.25, 29.55);
      const calm = seg(t, 36.0, 36.3);
      // Hussly steps up behind the table with the knife
      const go = E(t, 27.5, 28.0); stand(hero, lerp(HX, 0.02, go), lerp(HZ, -0.02, go), lerp(0.3, 0.15, go)); hero.applyIdleBreathing(t, 3);
      tissues.visible = true; tissues.position.set(-0.5, TOP + 0.085, TZ - 0.04); tissues.rotation.set(0, 0.3, 0);
      const hugK = E(t, 32.0, 32.6);
      // Mom at the right, the farmer at the left
      stand(mom, 0.68, -0.04, -0.25); const J = mom.joints;
      const hr = H.reach(hero, 'right', V(-0.4, 0.9, 0.45).lerp(V(-0.26, 1.18, 0.55), raise).lerp(V(-0.28, 0.82, 0.5), lower));
      H.reach(hero, 'left', V(0.28, 0.85, 0.45));
      if (t < 30.45) { const put2 = E(t, 30.25, 30.45); knife.visible = true; knife.position.copy(front(hr, 0.03, 0, 0.12)).lerp(V(-0.3, BT + 0.012, TZ + 0.12), put2); knife.rotation.set(-Math.PI / 2 * put2, 0, lerp(0, -0.25, raise) * (1 - lower) + 0.1 * put2); }
      else { knife.visible = true; knife.position.set(-0.3, BT + 0.012, TZ + 0.12); knife.rotation.set(-Math.PI / 2, 0, 0.1); }
      hero.joints.head.rotation.y = 0.25 * (1 - E(t, 34.9, 35.2)); hero.joints.head.rotation.x = 0.12;
      // the little onion
      const home = V(0.2, TOP + 0.11, TZ + 0.04);
      baby.position.set(BX + 0.08, TOP + 0.11, TZ + 0.06).lerp(home, E(t, 27.5, 27.9));
      baby.position.y = TOP + 0.11 + Math.sin(Math.PI * seg(t, 27.5, 27.9)) * 0.12 + Math.sin(Math.PI * seg(t, 28.6, 28.85)) * 0.06;
      bf.visible = wake; const blink = ease.back(seg(t, 28.6, 28.8), 2) || 0.01;
      eyes.forEach((e) => e.scale.set(1, t > 29.25 && t < 35.4 ? 0.82 : blink, 1));
      bmouth.scale.set(1 + cry * 0.3, t < 29.25 ? 0.55 : t < 35.4 ? 0.8 + 0.5 * Math.abs(Math.sin(t * 9)) : 0.25, 0.4);
      brows.forEach((b) => { b.visible = t > 28.85 && t < 36.0; });
      if (t > 28.85 && t < 29.3) baby.position.x += Math.sin(t * 60) * 0.006;
      // Mom picks it up and hugs it
      const momArm = V(0.38, 0.65, 0.1).lerp(V(0.3, 0.9, 0.7), E(t, 31.8, 32.1)).lerp(V(0.42, 1.0, 0.42), hugK);
      const mh = H.reach(mom, 'right', momArm); H.reach(mom, 'left', V(0.95, 0.75, 0.15).lerp(V(0.68, 1.0, 0.42), hugK));
      if (hugK > 0) { const at = V(0.55, 1.08, 0.48); baby.position.lerpVectors(home, at, hugK); baby.position.y += Math.sin(Math.PI * hugK) * 0.12; baby.rotation.y = -0.2 * (1 - hugK); baby.scale.setScalar(1 + 0.2 * hugK); }
      if (t > 32.6) { J.head.rotation.z = 0.1 + Math.sin(t * 8) * 0.05; J.head.rotation.x = 0.1; }
      momMood(t, t < 28.7 ? 'happy' : t < 29.5 ? 'shock' : t < 30.6 ? 'teary' : t < 36.3 ? 'cry' : 'love');
      if (t > 30.7 && t < 36.3) spray(tearsM, t, eyesOf(mom), seg(t, 30.7, 30.95) * 0.9, 0.35, 0.6);
      // farmer
      stand(pal, -0.68, 0.14, 0.2); const P = pal.joints;
      const point = E(t, 33.35, 33.6);
      const pk = point * (1 - E(t, 34.25, 34.6)); H.reach(pal, 'left', V(-0.34, 0.68, 0.2).lerp(V(-0.2, 0.98, 0.65), pk)); H.reach(pal, 'right', V(-0.8, 0.7, 0.45).lerp(V(-0.95, 1.15, 0.45), pk));
      P.head.rotation.y = t < 33.2 ? 0.35 : lerp(0.35, -0.2, E(t, 33.2, 33.45));
      mood(t, t < 28.6 ? 'sus' : t < 30.6 ? 'shock' : t < 33.3 ? 'blank' : t < 35.3 ? 'angry' : 'deadpan');
      // the little onion's own tears
      if (cry > 0 && t < 35.4) { baby.updateMatrixWorld(true); spray(tearsB, t * 1.2, [-1, 1].map((s) => baby.localToWorld(V(s * 0.045, 0.0, 0.11))), cry, 0.45, 0.75); }
      // one tissue for the little one
      if (t > 34.6) { const give = E(t, 34.95, 35.45); const from = tissues.position.clone().add(V(0, 0.14, 0));
        const to = baby.position.clone().add(V(-0.02, -0.095, 0.16)); const tp = from.clone().lerp(to, give); tp.y += Math.sin(Math.PI * give) * 0.1;
        tissue.visible = true; tissue.position.copy(tp); tissue.scale.setScalar(1 + (t > 35.6 && t < 36.1 ? 0.25 * Math.abs(Math.sin((t - 35.6) * 19)) : 0));
        const pick = E(t, 34.6, 34.95); const hh = H.reach(hero, 'right', V(-0.28, 0.82, 0.5).lerp(V(-0.5, 0.98, 0.7), pick).lerp(V(to.x - 0.2, to.y - 0.02, to.z - 0.04), give)); if (t < 34.95) { tissue.position.copy(tissues.position).add(V(0, 0.14, 0)).lerp(front(hh, 0.03, 0.02, 0.09), pick); } else if (give < 1) tissue.position.lerpVectors(front(hh, 0.03, 0.02, 0.09), to, give); }
      if (calm > 0) { st = calm; stP = baby.position.clone().add(V(0, 0.05, 0.1)); }
      const ALL = [[0.0, 1.75, 6.0], [0.0, 1.2, 0.2]], ON = [[0.21, 1.6, 2.3], [0.2, 0.94, 0.74]];
      if (t >= 28.5 && t < 30.5) { pal.root.visible = false; mom.root.visible = false; camTo(t, ON, [[0.21, 1.53, 2.15], [0.2, 0.93, 0.74]], E(t, 28.6, 30.4), [[29.3, 0.02, 0.6]]); }
      else camTo(t, ALL, [[0.0, 1.7, 5.85], [0.0, 1.18, 0.25]], E(t, 34.6, 35.5));
    }
    if (t >= 19.2 && t < 27.5) { stool.visible = false; baby.position.set(0.66, TOP + 0.11, 0.6); } // out of the way of Mom's row of onions
    if (!(t >= 19.2 && t < 27.5)) board.scale.set(1, 1, 1);
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
    fumes.update(t, fuP.x, fuP.y + 0.05, fuP.z - 0.05, fu * 0.75, 0.55, 0.07, 0.14);
    stars.update(t, stP.x, stP.y, stP.z + 0.05, 0.2, st);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.45, 0.95], exposure: 1.02 };
}
