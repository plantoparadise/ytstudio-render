// "Phone at 10%": the panicker runs with a cable (frame 0), Dad keeps watching, Mom saves power in the dark,
// Hussly is on 1%, does not care, and charges from the panicking farmer: now the farmer is on 1%.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.living({ wall: '#ffe2ae', sofaColor: '#2f9a9a' }), light = set.light;
  const lampGlow = []; set.group.traverse((o) => { if (o.isMesh && o.material?.emissiveIntensity === 0.7) lampGlow.push(o.material); });

  // ---------- room details ----------
  { const g = set.group, BC = ['#ff4a3c', '#ffd23c', '#2fa8ff', '#4cc46a', '#ff7ad0'].map((c) => std(c, { side: THREE.DoubleSide }));
    const tri = new THREE.Shape(); tri.moveTo(-0.09, 0); tri.lineTo(0.09, 0); tri.lineTo(0, -0.2); tri.closePath(); const tg = new THREE.ShapeGeometry(tri);
    for (let i = 0; i < 19; i++) { const x = -2.4 + i * 0.26, y = 2.85 - Math.sin((i / 18) * Math.PI) * 0.18; put(g, tg, BC[i % 5], x, y, -2.24); put(g, box(0.27, 0.012, 0.012, 0.004), std('#7a5a3a'), x, y + 0.005, -2.24); }
    // shelf with books
    put(g, box(1.0, 0.05, 0.22), H.mats.darkWood, -1.15, 1.45, -2.18);
    for (let i = 0; i < 9; i++) put(g, box(0.07, 0.24 + (i % 3) * 0.04, 0.16), std(['#e0533c', '#f2b53c', '#3c8ed0', '#57a86a', '#9a6ad0'][i % 5]), -1.55 + i * 0.085, 1.6 + (i % 3) * 0.02, -2.18);
    // wall socket
    put(g, box(0.2, 0.2, 0.03), H.mats.white, 0.55, 0.45, -2.27); for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.018, 8, 6), H.mats.black, 0.55 + s * 0.035, 0.45, -2.25);
  }
  // blind that shuts the window when the saver saves
  const blind = put(scene, box(1.56, 1.36, 0.04), std('#27315a'), 1.5, 1.9, -2.19);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#b83a32', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2c1a12', height: 0.98 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#2c1a12'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const dad = avatarKit.createAvatar({ skin: '#dfa070', shirt: '#3e8a4a', pants: '#44506a', shoe: '#33241a', shirtStyle: 'tee', longSleeve: true, hair: 'short', hairColor: '#3a2314', height: 1.04 }, { name: 'dad' }); scene.add(dad.root);
  { const check = std('#ffffff', { map: tex(256, 256, (g, w) => { g.fillStyle = '#3f9150'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(10,50,25,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 28, w); g.fillRect(0, i * 64, w, 28); } g.fillStyle = 'rgba(230,250,200,.45)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 44, 0, 5, w); g.fillRect(0, i * 64 + 44, w, 5); } }) });
    const T = dad.parts.torso; T.material = check; T.children.forEach((c) => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; }); for (const k of ['leftArm', 'rightArm']) dad.parts[k].children.forEach((c) => { if (c.isMesh) c.material = check; });
    const h = dad.parts.head, m = std('#3a2314'); for (const s of [-1, 1]) { const q = put(h, new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), m, s * 0.17, -0.14, 0.68); q.rotation.z = Math.PI / 2 - s * 0.28; } }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- phones, battery bubbles, cable ----------
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const FONT = 'Fredoka, Baloo, "Arial Rounded MT Bold", Arial, sans-serif';
  const battery = (g, x, y, w, h, pct) => { const col = pct > 40 ? '#3ee06a' : '#ff3428'; g.lineWidth = w * 0.07; g.strokeStyle = '#ffffff'; rr(g, x, y, w, h, h * 0.2); g.stroke(); g.fillStyle = '#ffffff'; rr(g, x + w + w * 0.03, y + h * 0.3, w * 0.09, h * 0.4, 4); g.fill(); g.fillStyle = col; const m = w * 0.09; rr(g, x + m, y + m, Math.max(w * 0.1, (w - 2 * m) * pct / 100), h - 2 * m, h * 0.1); g.fill(); };
  const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { g: c.getContext('2d'), t, key: null }; };
  function phone(k = 1) { const o = group(); put(o, box(0.22, 0.37, 0.04, 0.035), std('#23252e', { roughness: 0.3 }));
    const c = canvasTex(256, 440); const s = put(o, new THREE.PlaneGeometry(0.19, 0.33), new THREE.MeshBasicMaterial({ map: c.t, toneMapped: false }), 0, 0, 0.0212); s.castShadow = false; o.scale.setScalar(k);
    o.show = (pct, mode = 'batt', f = 0) => { const key = mode + pct + ':' + f; if (c.key === key) return; c.key = key; const g = c.g;
      if (mode === 'video') { g.fillStyle = '#6cc8ff'; g.fillRect(0, 0, 256, 440); g.fillStyle = '#57b85a'; g.fillRect(0, 300, 256, 140); const bob = [0, -18, 0, 14][f % 4]; g.fillStyle = '#ffd21f'; g.beginPath(); g.ellipse(120, 270 + bob, 85, 65, 0, 0, 7); g.fill(); g.beginPath(); g.arc(160, 180 + bob, 52, 0, 7); g.fill(); g.fillStyle = '#ff8a1f'; g.beginPath(); g.ellipse(214, 196 + bob, 32, 16, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(172, 164 + bob, 10, 0, 7); g.fill(); g.fillStyle = '#ff3428'; g.fillRect(20, 405, 60 + f * 12, 10); }
      else { g.fillStyle = '#10121a'; g.fillRect(0, 0, 256, 440); battery(g, 40, 90, 160, 90, pct); g.fillStyle = pct > 40 ? '#3ee06a' : '#ff4438'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${pct >= 100 ? 92 : 112}px ${FONT}`; g.fillText(pct + '%', 128, 290); }
      c.t.needsUpdate = true; };
    o.show(10); return o; }
  function bubble(k = 1) { const c = canvasTex(384, 176); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: c.t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.renderOrder = 20; scene.add(s);
    s.put = (pct, p, sc = 1) => { s.visible = true; s.position.copy(p); s.scale.set(0.5 * k * sc, 0.229 * k * sc, 1); if (c.key === pct) return; c.key = pct; const g = c.g; g.clearRect(0, 0, 384, 176); g.fillStyle = '#171a26'; rr(g, 6, 6, 372, 164, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = pct > 40 ? '#3ee06a' : '#ff3428'; g.stroke(); battery(g, 34, 52, 118, 72, pct); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${pct >= 100 ? 70 : 82}px ${FONT}`; g.fillText(pct + '%', 270, 94); c.t.needsUpdate = true; };
    return s; }
  const myPhone = phone(1.25), dadPhone = phone(1.2), momPhone = phone(0.85), heroPhone = phone(1.1);
  const bPal = bubble(1), bDad = bubble(1), bMom = bubble(1), bHero = bubble(1);
  const cableM = std('#ffcc1f', { roughness: 0.35, emissive: '#7a5200', emissiveIntensity: 0.35 });
  const cable = put(scene, new THREE.BufferGeometry(), cableM); cable.frustumCulled = false;
  const wire = (pts) => { cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 60, 0.017, 8); cable.visible = true; };
  const mkPlug = () => { const g = group(); put(g, box(0.11, 0.13, 0.08, 0.025), std('#ffffff', { roughness: 0.3 })); for (const s of [-1, 1]) put(g, box(0.018, 0.07, 0.018, 0.005), H.mats.steel, s * 0.026, 0.095, 0); put(g, new THREE.CylinderGeometry(0.028, 0.02, 0.06, 10), cableM, 0, -0.09, 0); return g; };
  const plug = mkPlug();
  const cup = group(); { put(cup, new THREE.CylinderGeometry(0.075, 0.058, 0.17, 24), std('#ff5d8f', { roughness: 0.3 })); put(cup, new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8), std('#ffffff'), 0.02, 0.13, 0).rotation.z = -0.2; }
  const blanket = group(); { const m = std('#7a5fd0', { roughness: 1 }); put(blanket, box(0.92, 0.2, 0.55, 0.1), m, 0, 0, 0); put(blanket, box(0.92, 0.42, 0.1, 0.05), m, 0, -0.24, 0.27); for (let i = -1; i <= 1; i++) put(blanket, box(0.05, 0.43, 0.105, 0.02), std('#ffd23f'), i * 0.28, -0.24, 0.272); }
  const glow = new THREE.PointLight('#9fd0ff', 0, 3, 1.5); scene.add(glow);
  const zap = H.sparkles(14, '#fff36a'), stars = H.sparkles(8), sweat = Array.from({ length: 4 }, () => put(scene, new THREE.SphereGeometry(0.026, 10, 8), std('#8fdcff', { roughness: 0.1, emissive: '#2a9fe0', emissiveIntensity: 0.6 })));

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = true; };
  const headPos = (a) => { a.root.updateMatrixWorld(true); return a.parts.head.getWorldPosition(V(0, 0, 0)); };
  const front = (h, dy = 0.05, dz = 0.11) => h.clone().add(V(0, dy, dz)); // a held thing sits on the front of the block hand
  const run = (a, t, k = 1) => { const s = Math.sin(t * 17); a.joints.leftLeg.rotation.x = s * 0.8 * k; a.joints.rightLeg.rotation.x = -s * 0.8 * k; a.root.position.y = Math.abs(Math.cos(t * 17)) * 0.05 * k; };
  const drops = (t, p, on) => sweat.forEach((d, i) => { d.visible = on; const u = (t * 1.6 + i / 4) % 1, s = i % 2 ? 1 : -1; d.position.set(p.x + s * (0.24 + u * 0.12), p.y + 0.12 + u * 0.14 - u * u * 0.36, p.z + 0.25); d.scale.set(1 - u * 0.5, 1.5 - u * 0.6, 1); });

  // the farmer dashing behind the sofa with his cable
  let bumped = false;
  function dash(t, t0, dur, dir, z = -1.9) {
    const u = seg(t, t0, t0 + dur); if (t < t0 || u >= 1) return;
    stand(pal, lerp(-1.5, 1.5, dir > 0 ? u : 1 - u), z, dir * 0.55); run(pal, t); pal.contactShadow.visible = false;
    H.reach(pal, 'left', V(pal.root.position.x + 0.5, 1.6 + Math.sin(t * 19) * 0.15, z + 0.3)); const h = H.reach(pal, 'right', V(pal.root.position.x - 0.45, 1.55 - Math.sin(t * 19) * 0.15, z + 0.35));
    plug.visible = true; plug.position.copy(front(h)); plug.rotation.set(0, 0, Math.sin(t * 15) * 0.4);
    wire([plug.position.clone().add(V(0, -0.11, 0)), V(h.x - dir * 0.3, 1.05, z + 0.2), V(h.x - dir * 0.8, 1.35, z), V(h.x - dir * 1.5, 0.9, z), V(h.x - dir * 2.3, 1.1, z)]);
    mood(t, 'terror');
  }

  // in the dark he runs in and walks straight into the lamp side of the room: a bump
  function bump(t) {
    const t0 = 7.95, hit = 8.5; if (t < t0) return; const u = ease.out(seg(t, t0, hit)), c = t - hit;
    stand(pal, lerp(1.6, 0.46, u), -1.75, c < 0 ? -0.55 : -0.2); pal.contactShadow.visible = false; if (c < 0) run(pal, t);
    const k = c < 0 ? 0 : Math.exp(-c * 3.5); pal.root.position.y += 0.07 * Math.abs(Math.sin(c * 14)) * k; pal.joints.head.rotation.z = Math.sin(c * 24) * 0.22 * k; pal.joints.head.rotation.x = -0.18 * k;
    const h = H.reach(pal, 'right', V(pal.root.position.x - 0.45, c < 0 ? 1.5 : 1.3, -1.4)); H.reach(pal, 'left', V(pal.root.position.x + 0.4, c < 0 ? 1.6 : 1.0, -1.45));
    plug.visible = true; plug.position.copy(front(h)); plug.rotation.set(0, 0, Math.sin(t * 15) * 0.4 * (c < 0 ? 1 : k));
    wire([plug.position.clone().add(V(0, -0.11, 0)), V(h.x + 0.3, 0.95, -1.55), V(h.x + 0.8, 0.8, -1.8), V(2.2, 0.9, -1.9)]);
    mood(t, c < 0 ? 'terror' : 'pain');
    if (c >= 0) { const hw = headPos(pal); stars.update(t * 2, hw.x, hw.y + 0.46, hw.z + 0.3, 0.24, 1); bumped = true; }
  }

  const A = 3.8, B = 6.4, C = 9.2;
  function update(t) {
    Object.assign(post, { flash: 0, aperture: 0.0006 });
    light.set(1); lampGlow.forEach((m) => { m.emissiveIntensity = 0.7; }); blind.visible = false; glow.intensity = 0;
    [mom, dad, hero, pal].forEach((a) => { a.root.visible = false; });
    [myPhone, dadPhone, momPhone, heroPhone, plug, cup, blanket, cable, bPal, bDad, bMom, bHero].forEach((o) => { o.visible = false; });
    pal.hat.rotation.z = 0.05; drops(t, V(0, 0, 0), false); bumped = false; let zp = 0, zpP = V(0, 0, 0), st = 0, stP = V(0, 0, 0);

    if (t < A) { // ================= the panicker
      // the others already sit behind him
      H.sit(dad, -0.66, 0.56, -1.05, 0.12); dad.setFace('grin'); dadPhone.visible = true; { const h = H.reach(dad, 'left', V(-0.5, 0.95, -0.55)); dadPhone.position.copy(front(h)); dadPhone.show(10, 'video', Math.floor(t * 5) % 4); }
      H.sit(hero, 0.62, 0.56, -1.05, -0.12); hero.applyIdleBreathing(t, 3); heroPhone.visible = true; { const h = H.reach(hero, 'left', V(0.72, 1.0, -0.55)); heroPhone.position.copy(front(h)); heroPhone.show(1); }
      bDad.put(10, headPos(dad).add(V(0.02, 0.42, 0)), 0.8); bHero.put(1, headPos(hero).add(V(-0.02, 0.44, 0)), 0.8);
      const go = E(t, 3.2, 3.82), x = lerp(0, 1.55, go), grab = E(t, 1.65, 2.0);
      stand(pal, x, 0.35, 0.9 * E(t, 3.0, 3.25)); const J = pal.joints;
      const hop = Math.abs(Math.sin(t * 11)) * (1 - E(t, 1.6, 2.0));
      pal.root.position.y = hop * 0.045; J.head.rotation.z = Math.sin(t * 11) * 0.07 * (1 - E(t, 1.6, 2.0));
      if (t > 3.0) run(pal, t);
      J.head.rotation.y = t > 2.0 && t < 3.0 ? Math.sin((t - 2) * 9) * 0.4 : 0;
      const hr = H.reach(pal, 'right', V(x - 0.36 + 0.3 * E(t, 3.0, 3.25), 1.08 + Math.sin(t * 22) * 0.018 + pal.root.position.y, 0.8));
      myPhone.visible = true; myPhone.position.copy(front(hr, 0.11, 0.12)); myPhone.rotation.set(0, 0.12, 0.08 + Math.sin(t * 26) * 0.05); myPhone.show(10, 'batt');
      const hl = H.reach(pal, 'left', V(x + 0.36, 0.85, 0.65).lerp(V(x + 0.42, 1.14 + Math.sin(t * 19) * 0.04, 0.75), grab));
      { plug.visible = true; plug.position.copy(front(hl, 0.04, 0.1)); plug.rotation.set(0, 0, -0.25 + Math.sin(t * 14) * 0.3 * grab);
        const p = plug.position; wire([p.clone().add(V(0, -0.11, 0)), V(p.x + 0.12, p.y - 0.45, p.z + 0.05), V(x + 0.1 - go * 0.6, 0.2, 0.75), V(x - 0.5 - go * 0.7, 0.04, 0.6), V(-1.6, 0.03, 0.3)]); }
      mood(t, t < 1.75 ? 'panic' : t < 2.15 ? 'worried' : 'terror');
      drops(t, headPos(pal), true);
      const u = E(t, 0, 1.5), w = E(t, 1.6, 2.1);
      cam(t, mix(mix([0, 1.5, 4.3], [0, 1.48, 4.05], u), [0.05, 1.48, 4.35], w), mix(mix([0, 1.29, 0.3], [0, 1.29, 0.3], u), [0.05, 1.2, 0.2], w), 36, [[0.02, 0.025, 0.5]]);
    } else if (t < B) { // ================= the chill one
      const s = t - A;
      H.sit(dad, 0, 0.56, -0.95, 0); const lg = seg(s, 1.85, 2.0) * (1 - seg(s, 2.45, 2.6)); dad.joints.torso.rotation.x = -0.08 - 0.05 * lg + Math.sin(t * 30) * 0.015 * lg; dad.joints.head.rotation.z = 0.08 + Math.sin(t * 2) * 0.02; dad.joints.head.rotation.x = -0.02 * lg;
      dad.setFace(s < 1.85 ? 'grin' : 'joy');
      const h = H.reach(dad, 'right', V(-0.22, 0.93, -0.38)); H.reach(dad, 'left', V(0.42, 0.62, -0.5));
      dadPhone.visible = true; dadPhone.position.copy(front(h, 0.08, 0.1)); dadPhone.rotation.set(0, 0.18, 0.06); dadPhone.show(10, 'video', Math.floor(t * 5) % 4);
      const hp = headPos(dad); bDad.put(10, hp.clone().add(V(0.02, 0.45, 0.1)), 0.95);
      dash(t, A + 1.15, 1.35, 1);
      cam(t, [0, hp.y + 0.28, hp.z + lerp(3.35, 3.1, E(s, 0, 2.6))], [0, hp.y + 0.05, hp.z], 36);
    } else if (t < C) { // ================= the saver
      const s = t - B, off = seg(s, 0.75, 0.82), off2 = seg(s, 1.15, 1.22);
      light.set(lerp(lerp(1, 0.45, off), 0.13, off2)); lampGlow.forEach((m) => { m.emissiveIntensity = 0.7 * (1 - off); }); { const k = seg(s, 1.0, 1.25); blind.visible = k > 0; blind.scale.y = Math.max(0.01, k); blind.position.y = 2.58 - 0.68 * k; }
      H.sit(mom, -0.13, 0.56, -0.95, 0); mom.joints.head.rotation.x = 0.04;
      const reachU = E(s, 0.2, 0.65) * (1 - E(s, 1.35, 1.8));
      const h = H.reach(mom, 'right', V(-0.36, 0.92, -0.38)); H.reach(mom, 'left', V(0.2, 0.66, -0.45).lerp(V(0.72, 1.3, -0.8), reachU));
      momPhone.visible = true; momPhone.position.copy(front(h, 0.07, 0.12).add(V(0.07, 0, 0))); momPhone.rotation.set(0, 0.15, 0.05); momPhone.show(10);
      blanket.visible = true; blanket.position.set(-0.13, 0.7, -0.56);
      const hp = headPos(mom); bMom.put(10, hp.clone().add(V(0.02, 0.47, 0.1)), 0.95);
      glow.position.set(-0.08, hp.y - 0.15, hp.z + 0.65); glow.intensity = 1.5 * off2;
      mom.setFace(s < 0.75 ? 'worried' : s < 1.85 ? 'smug' : s < 2.45 ? 'shock' : 'deadpan');
      if (s > 1.75) { mom.joints.head.rotation.y = 0.22 * E(s, 1.75, 1.95) * (1 - E(s, 2.35, 2.55)); bump(t); }
      cam(t, [0, hp.y + 0.28, hp.z + lerp(3.35, 3.1, E(s, 0, 2.8))], [0, hp.y + 0.05, hp.z], 36, [[B + 2.1, 0.05, 0.4]]);
    } else { // ================= Hussly, 1%
      const s = t - C;
      H.sit(hero, 0.4, 0.56, -0.86 + 0.22 * E(t, 10.7, 11.15) * (1 - E(t, 12.0, 12.45)), -0.1); hero.applyIdleBreathing(t, 3);
      const take = E(t, 10.75, 11.15), stick = E(t, 11.25, 11.6), back = E(t, 11.75, 12.15), charge = seg(t, 11.7, 12.85);
      const pct = t < 11.7 ? 1 : Math.min(100, Math.round(1 + 99 * charge));
      const hl = H.reach(hero, 'left', V(0.61, 1.0, -0.4));
      heroPhone.visible = true; heroPhone.position.copy(front(hl, 0.07, 0.11)); heroPhone.rotation.set(0, -0.2, -0.06); heroPhone.show(pct);
      // farmer runs in
      const inn = E(t, 9.95, 10.45), px = lerp(-1.6, -0.52, inn), sag = E(t, 12.9, 13.35);
      let held = null, chest = null, grip = null;
      { // from the cut on: he waits out of frame, so the cable is already there and never pops in
        stand(pal, px, -0.4, lerp(0.7, 0.12, E(t, 10.3, 10.6))); const J = pal.joints;
        if (inn < 1) run(pal, t);
        else if (t < 11.55) pal.root.position.y = Math.abs(Math.sin(t * 12)) * 0.02;
        const buzz = seg(t, 11.65, 11.75) * (1 - seg(t, 12.75, 12.9));
        if (buzz > 0) { pal.root.position.x += Math.sin(t * 95) * 0.022 * buzz; J.head.rotation.z = Math.sin(t * 70) * 0.09 * buzz; pal.hat.rotation.z = 0.05 + Math.sin(t * 80) * 0.14 * buzz; }
        J.torso.rotation.x = 0.1 * sag; if (sag > 0) { J.head.rotation.z = -0.03 * sag + Math.sin(t * 3) * 0.02; J.head.rotation.x = 0.06 * sag; pal.root.scale.y = 1; }
        pal.root.updateMatrixWorld(true); chest = pal.parts.torso.localToWorld(V(0.5, 0.1, 0.72));
        const offer = V(px + 0.36, 1.05, -0.05);
        grip = H.reach(pal, 'left', offer); // where his hand really is when Hussly takes the plug over
        if (t < 11.25) { held = H.reach(pal, 'left', offer); H.reach(pal, 'right', V(px - 0.55, 1.2 + Math.sin(t * 16) * 0.12, -0.1)); }
        else { const up = E(t, 11.65, 11.85) * (1 - E(t, 12.75, 13.3)), k = E(t, 11.25, 11.6); H.reach(pal, 'left', offer.clone().lerp(V(px + 0.43, 0.48, -0.4), k)); H.reach(pal, 'right', V(px - 0.55, 1.2 + Math.sin(t * 16) * 0.12, -0.1).lerp(V(px - 0.43, 0.48, -0.4), k).lerp(V(px - 0.7, 1.3, -0.15), up)); }
        mood(t, t < 11.3 ? 'terror' : t < 11.65 ? 'sus' : t < 12.85 ? 'shock' : t < 13.2 ? 'dizzy' : 'sleep');
        if (t < 11.3) drops(t, headPos(pal), true);
      }
      // Hussly's free hand takes the plug from the farmer's hand and sticks it on his chest
      const rest = V(0.02, 0.8, -0.45);
      let hand = rest.clone();
      if (grip) hand = rest.clone().lerp(front(grip, 0.04, 0.1), take); // the same path as the plug, no snap
      if (chest) hand.lerp(chest, stick).lerp(rest, back);
      const hr = H.reach(hero, 'right', hand);
      if (chest) {
        plug.visible = true; const atHand = front(H.hand(pal, 'left'), 0.04, 0.1);
        const pos = t < 11.25 ? atHand : front(grip, 0.04, 0.1).lerp(chest, stick);
        plug.position.copy(pos); plug.rotation.set(-Math.PI / 2 * stick, 0, lerp(-0.25, 0, stick));
        const a = plug.position.clone().add(V(0, -0.1 * (1 - stick), 0.05 * stick)), b = heroPhone.position.clone().add(V(0, -0.21, 0));
        wire([a, a.clone().lerp(b, 0.3).add(V(0, -0.26, 0.12)), a.clone().lerp(b, 0.72).add(V(0, -0.3, 0.14)), b]);
      }
      if (t > 11.62 && t < 12.9) { zp = 1; zpP = chest.clone().add(V(0, 0.05, 0.1)); post.flash = 0.16 * (1 - seg(t, 11.62, 11.9)); }
      if (t >= 12.85 && t < 14.0) { st = 1; stP = heroPhone.position.clone().add(V(0, 0.05, 0.12)); }
      hero.joints.head.rotation.y = lerp(0, -0.45, E(t, 10.55, 10.9)) * (1 - E(t, 12.0, 12.4)) + 0.18 * E(t, 14.3, 14.7);
      hero.joints.head.rotation.x = 0.1 * E(t, 14.3, 14.7);
      bHero.put(pct, headPos(hero).add(V(0.04, 0.45, 0.1)), 0.9 + 0.25 * seg(t, 12.85, 13.0) * (1 - seg(t, 13.1, 13.4)) + (pct === 1 ? Math.max(0, Math.sin(t * 9)) * 0.08 : 0));
      if (t > 13.0) { const k = ease.back(seg(t, 13.0, 13.3)); bPal.put(1, headPos(pal).add(V(0.0, 0.44, 0.15)), Math.max(0.01, k) * (1.05 + Math.max(0, Math.sin(t * 9)) * 0.07)); }
      const n = E(t, 9.95, 10.5), z = E(t, 12.95, 13.4);
      cam(t, mix(mix([0.3, 1.55, 3.0], [-0.07, 1.6, 4.2], n), [-0.04, 1.6, 4.5], z), mix(mix([0.3, 1.42, -0.8], [-0.07, 1.34, -0.55], n), [-0.04, 1.35, -0.55], z), 36, [[11.62, 0.045, 0.9]]);
    }
    zap.update(t * 3, zpP.x, zpP.y, zpP.z, 0.34, zp);
    if (!bumped) stars.update(t, stP.x, stP.y, stP.z, 0.24, st);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.45, 0.95], exposure: 1.0 };
}
