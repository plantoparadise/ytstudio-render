// "With Mom vs With Dad": swing and bath, hard cuts. Then "Dad's turn": the boy pushes with ONE finger (Mom's move) and
// big brave Dad screams. Hussly, who held the duck swim ring since frame 0, calmly gives it to Dad.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.yard();
  let sd = 4242; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

  // ---------- garden details ----------
  { const g = set.group;
    const petal = ['#ff5d73', '#ffd23f', '#ffffff', '#b56cff', '#ff8c42'];
    for (let i = 0; i < 170; i++) { const x = -6 + rnd() * 12, z = i < 120 ? -3.85 + rnd() * 1.4 : -2.4 + rnd() * 4.5; if (i >= 120 && Math.abs(x) < 1.7) continue; put(g, new THREE.CylinderGeometry(0.008, 0.008, 0.16, 5), std('#3f8f36'), x, 0.08, z); put(g, new THREE.SphereGeometry(0.055, 10, 8), std(petal[i % 5]), x, 0.18, z).scale.y = 0.6; put(g, new THREE.SphereGeometry(0.022, 8, 6), std('#ffb000'), x, 0.215, z); }
    for (const [x, z, k] of [[-2.9, -3.3, 1], [-1.9, -3.5, 0.7], [2.4, -3.4, 0.9], [3.3, -3.1, 1.1]]) for (const [a, b, r] of [[0, 0.3, 0.42], [-0.3, 0.22, 0.3], [0.32, 0.22, 0.32]]) put(g, new THREE.SphereGeometry(r * k, 18, 12), std('#3c8c3e'), x + a * k, b * k, z);
    // a house with a red roof and a big leafy apple tree behind the fence
    const ho = group(g); ho.position.set(2.7, 0, -6.2); put(ho, box(2.6, 2.2, 1.6, 0.05), std('#ffe0ad'), 0, 1.1, 0); const roof = put(ho, new THREE.ConeGeometry(2.1, 1.3, 4), std('#d9503c'), 0, 2.85, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.72; for (const x of [-0.6, 0.6]) { put(ho, box(0.66, 0.66, 0.08), std('#ffffff'), x, 1.35, 0.81); put(ho, box(0.54, 0.54, 0.08), std('#6ec3ff', { emissive: '#3a86c8', emissiveIntensity: 0.3 }), x, 1.35, 0.83); put(ho, box(0.04, 0.54, 0.05), std('#ffffff'), x, 1.35, 0.87); }
    const tr = group(g); tr.position.set(-2.9, 0, -5.2); put(tr, new THREE.CylinderGeometry(0.18, 0.26, 1.7, 10), std('#7a5230'), 0, 0.85, 0); for (const [x, y, z, r] of [[0, 2.4, 0, 1], [-0.7, 2.0, 0.2, 0.65], [0.75, 2.1, 0.1, 0.7], [0.1, 3.1, -0.1, 0.65]]) put(tr, new THREE.SphereGeometry(r, 20, 14), std('#4f9e40'), x, y, z); for (let i = 0; i < 16; i++) put(tr, new THREE.SphereGeometry(0.09, 10, 8), std('#e83a30'), Math.cos(i * 2.4) * (0.4 + (i % 5) * 0.2), 1.8 + (i % 7) * 0.22, 0.92 - (i % 3) * 0.1);
    for (let i = 0; i < 30; i++) { const x = -4.2 + i * 0.29, y = 1.55 - Math.sin((i % 10) / 10 * Math.PI) * 0.16; const f = put(g, new THREE.ConeGeometry(0.09, 0.2, 3), std(petal[(i * 3) % 5]), x, y, -3.92); f.rotation.x = Math.PI; f.scale.z = 0.25; }
  }
  const butter = Array.from({ length: 4 }, (_, i) => { const g = group(); const m = std(['#ffd23f', '#ff6fb0', '#5cc8ff', '#ff8c42'][i], { side: THREE.DoubleSide }); g.w = [-1, 1].map((s) => { const p = group(g); put(p, new THREE.CircleGeometry(0.045, 12), m, s * 0.04, 0, 0); return p; }); return g; });

  // ---------- cast ----------
  const kid = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(kid.root); kid.fork.visible = false; const KS = 0.72;
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#b83a32', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2c1a12', height: 1.02 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#2c1a12'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12;
    const T = mom.parts.torso; put(T, box(0.42, 1.5, 0.06), std('#fff1dc'), 0, 0.2, 0.52); for (let i = 0; i < 4; i++) put(T, new THREE.SphereGeometry(0.07, 10, 8), std('#ffd23f'), 0.3, 0.6 - i * 0.4, 0.55); }
  const dad = avatarKit.createAvatar({ skin: '#dfa070', shirt: '#3e8a4a', pants: '#44506a', shoe: '#33241a', shirtStyle: 'tee', longSleeve: true, hair: 'short', hairColor: '#3a2314', height: 1.1 }, { name: 'dad' }); scene.add(dad.root);
  { const check = std('#ffffff', { map: tex(256, 256, (g, w) => { g.fillStyle = '#3f9150'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(10,50,25,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 28, w); g.fillRect(0, i * 64, w, 28); } g.fillStyle = 'rgba(230,250,200,.45)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 44, 0, 5, w); g.fillRect(0, i * 64 + 44, w, 5); } }) });
    const T = dad.parts.torso; T.material = check; T.children.forEach((c) => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; }); for (const k of ['leftArm', 'rightArm']) dad.parts[k].children.forEach((c) => { if (c.isMesh) c.material = check; });
    const h = dad.parts.head, m = std('#3a2314'); for (const s of [-1, 1]) { const q = put(h, new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), m, s * 0.17, -0.14, 0.68); q.rotation.z = Math.PI / 2 - s * 0.28; } put(T, box(0.3, 0.22, 0.06), std('#fff1dc'), 0, 0.95, 0.51); }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- kid safety gear (only "With Mom") ----------
  const red = std('#ee2f2a', { roughness: 0.3 }), wht = std('#ffffff', { roughness: 0.5 });
  const makeHelmet = () => { const g = new THREE.Group(); const d = put(g, new THREE.SphereGeometry(0.98, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), red, 0, 0.36, -0.02); d.scale.set(1, 0.95, 0.96); put(g, new THREE.TorusGeometry(0.97, 0.085, 10, 48), wht, 0, 0.37, -0.02).rotation.x = Math.PI / 2; const st = put(g, new THREE.TorusGeometry(0.95, 0.09, 8, 30, Math.PI), wht, 0, 0.37, -0.02); st.rotation.y = Math.PI / 2; st.scale.y = 0.96; for (const s of [-1, 1]) put(g, box(0.09, 0.95, 0.12), std('#222228'), s * 0.74, -0.08, 0.24).rotation.z = s * 0.16; return g; };
  const helmet = makeHelmet(); kid.parts.head.add(helmet);
  const pillow = group(kid.parts.torso); { const pm = std('#f6f8ff', { roughness: 1 }); put(pillow, box(1.75, 1.25, 0.6, 0.3), pm, 0, -0.05, 0.82); put(pillow, box(1.75, 1.25, 0.5, 0.25), pm, 0, -0.05, -0.8); for (const y of [0.28, -0.42]) put(pillow, box(2.2, 0.14, 0.06), std('#2f7fe0'), 0, y, 1.15); }
  const pads = ['leftLeg', 'rightLeg'].map((k) => put(kid.parts[k], box(1.2, 0.5, 1.2, 0.2), std('#2f7fe0'), 0, -0.05, 0.02));

  // ---------- the yellow duck swim ring ----------
  const duckRing = () => { const g = new THREE.Group(), y = std('#ffd21f', { roughness: 0.3 }); put(g, new THREE.TorusGeometry(1, 0.34, 18, 44), y).rotation.x = Math.PI / 2; const nk = put(g, new THREE.CapsuleGeometry(0.2, 0.35, 6, 14), y, 0, 0.35, 1.08); nk.rotation.x = 0.2; put(g, new THREE.SphereGeometry(0.38, 22, 16), y, 0, 0.82, 1.18); put(g, new THREE.ConeGeometry(0.17, 0.42, 14), std('#ff8a1f'), 0, 0.76, 1.6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(0.085, 10, 8), std('#111114', { roughness: 0.2 }), s * 0.2, 0.95, 1.48); put(g, new THREE.SphereGeometry(0.028, 8, 6), wht, s * 0.18, 0.99, 1.55); } scene.add(g); return g; };
  const ring = duckRing();

  // ---------- swings ----------
  const PY = 2.75, L = 2.1, YAW = 1.05;
  const swing = (x, z, ry, half, col) => { const g = group(); g.position.set(x, 0, z); g.rotation.y = ry; const wm = std(col, { roughness: 0.45 });
    const bar = put(g, new THREE.CylinderGeometry(0.06, 0.06, half * 2 + 0.2, 14), wm, 0, PY, 0); bar.rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) for (const f of [-1, 1]) { const a = V(s * half, PY, 0), b = V(s * (half + 0.08), 0, f * 0.75), d = a.clone().sub(b), o = put(g, new THREE.CylinderGeometry(0.055, 0.065, d.length(), 12), wm); o.position.copy(b).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
    const pivot = group(g); pivot.position.y = PY; const ropes = [-1, 1].map(() => put(pivot, new THREE.CylinderGeometry(0.02, 0.02, L, 8), std('#e9dcc0'), 0, -L / 2, 0));
    const rider = group(pivot); rider.position.y = -L; const seat = put(rider, box(1, 0.08, 0.34, 0.03), std('#2f7fe0', { roughness: 0.4 }), 0, -0.04, 0);
    g.set = (theta, w) => { pivot.rotation.x = -theta; ropes.forEach((r, i) => { r.position.x = (i ? 1 : -1) * w; }); seat.scale.x = w * 2 + 0.12; }; g.rider = rider; g.set(0, 0.45); return g; };
  const sw = swing(0, 0, YAW, 3.1, '#ff6b35'), sw2 = swing(0.72, -2.05, 0.2, 0.62, '#23b5a9');
  const sitOn = (a, s) => { a.resetPose(); a.root.visible = true; const k = a.rig.scale.y * a.root.scale.y; s.rider.add(a.root); a.root.position.set(0, -1.5 * k + 0.02, 0); a.root.rotation.set(0, 0, 0); if (a.contactShadow) a.contactShadow.visible = false; a.joints.leftLeg.rotation.set(-1.3, 0.12, 0); a.joints.rightLeg.rotation.set(-1.3, -0.12, 0); scene.updateMatrixWorld(true); };
  const holdRopes = (a, s, w, y = 0.4) => { H.reach(a, 'left', s.rider.localToWorld(V(w, y, 0))); H.reach(a, 'right', s.rider.localToWorld(V(-w, y, 0))); };
  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); scene.add(a.root); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); if (a.contactShadow) a.contactShadow.visible = y > -0.01 && y < 0.01; };

  // a single pointing finger, always touching what it pushes
  const finger = (skin) => { const g = group(); put(g, new THREE.CapsuleGeometry(0.036, 0.19, 6, 12), std(skin), 0, 0, 0); return g; };
  const momF = finger('#e8b48a'), kidF = finger('#dba673');
  function poke(a, side, target, f, back = 0) { // moves the standing body so the fingertip is exactly on the target
    let h = H.reach(a, side, target); let d = target.clone().sub(h); d.y = 0; const n = d.clone().normalize(); d.addScaledVector(n, -0.13);
    a.root.position.add(d); h = H.reach(a, side, target); const dir = target.clone().sub(h).normalize(); f.visible = false; /* plain block hands: no fingers */ f.position.copy(h).addScaledVector(dir, 0.11); f.quaternion.setFromUnitVectors(V(0, 1, 0), dir); }

  // ---------- bath ----------
  const tub = group(); tub.position.set(0, 0, 0.3);
  { const R = 0.58, prof = [[0.001, 0.02], [R * 0.82, 0.02], [R, 0.56], [R + 0.05, 0.58], [R + 0.03, 0.61], [R - 0.04, 0.57], [R * 0.78, 0.08], [0.001, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));
    put(tub, new THREE.LatheGeometry(prof, 48), std('#38b6d8', { roughness: 0.3, side: THREE.DoubleSide }));
    for (const y of [0.14, 0.45]) put(tub, new THREE.TorusGeometry(lerp(R * 0.84, R, (y - 0.02) / 0.54) + 0.008, 0.02, 8, 48), std('#ffffff'), 0, y, 0).rotation.x = Math.PI / 2;
    put(tub, new THREE.CircleGeometry(R - 0.07, 40), std('#8fe0f4', { transparent: true, opacity: 0.85, roughness: 0.15 }), 0, 0.5, 0).rotation.x = -Math.PI / 2;
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 0.28 + (i % 7) * 0.034; put(tub, new THREE.SphereGeometry(0.035 + rnd() * 0.04, 12, 8), std('#ffffff', { roughness: 0.4, emissive: '#99bbcc', emissiveIntensity: 0.2 }), Math.cos(a) * r, 0.52 + rnd() * 0.04, Math.sin(a) * r); }
    for (const [x, z] of [[-0.85, 0.35], [0.82, 0.5]]) { const b = group(tub); b.position.set(x, 0, z); put(b, new THREE.CylinderGeometry(0.07, 0.08, 0.26, 16), std(x < 0 ? '#ff7fb5' : '#8be06a', { roughness: 0.3 }), 0, 0.13, 0); put(b, new THREE.CylinderGeometry(0.03, 0.035, 0.06, 12), wht, 0, 0.29, 0); } }
  const cup = group(); put(cup, new THREE.CylinderGeometry(0.05, 0.035, 0.08, 20), std('#ffd23f', { roughness: 0.3 })); put(cup, new THREE.TorusGeometry(0.03, 0.008, 8, 16), std('#ffd23f'), -0.055, 0, 0);
  const wm = std('#7fd8ff', { roughness: 0.1, emissive: '#2a7fb0', emissiveIntensity: 0.45 });
  const drop = group(); put(drop, new THREE.SphereGeometry(0.032, 16, 12), wm); put(drop, new THREE.ConeGeometry(0.029, 0.06, 14), wm, 0, 0.044, 0);
  const water = Array.from({ length: 150 }, (_, i) => { const o = put(scene, new THREE.SphereGeometry(0.018 + rnd() * 0.045, 10, 8), wm); o.k = [rnd() * 6.283, rnd(), rnd()]; return o; });
  const splash = (d) => water.forEach((o, i) => { o.visible = d >= 0; if (!o.visible) return; const dd = d - (i % 5) * 0.03, r = 0.45 + dd * (0.3 + o.k[1] * 1.3), y = 0.55 + dd * (1.6 + o.k[2] * 2.6) - 4.9 * dd * dd; o.visible = dd > 0 && y > 0.02; o.position.set(Math.cos(o.k[0]) * r, y, 0.3 + Math.sin(o.k[0]) * r * 0.7); o.scale.set(1, 1.5, 1); });

  // ---------- sky and space ----------
  const space = group(); space.position.set(0, 40, 0);
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, color: '#58aef0' }); put(space, new THREE.SphereGeometry(60, 24, 16), skyM).castShadow = false;
  const clouds = Array.from({ length: 14 }, (_, i) => { const g = group(space); for (let k = 0; k < 4; k++) put(g, new THREE.SphereGeometry(0.42 - Math.abs(k - 1.5) * 0.1, 16, 12), std('#ffffff', { emissive: '#cfe0ff', emissiveIntensity: 0.45 }), (k - 1.5) * 0.38, 0, 0).castShadow = false; g.k = [(i % 2 ? 1 : -1) * (0.8 + rnd() * 2.2), i / 14, -2.5 - rnd() * 4]; return g; });
  const stars = Array.from({ length: 130 }, () => put(space, new THREE.SphereGeometry(0.02 + rnd() * 0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -6 + rnd() * 12, -7 + rnd() * 14, -9 - rnd() * 3));
  const earth = put(space, new THREE.SphereGeometry(6, 48, 32), std('#ffffff', { map: tex(1024, 512, (g, w, h) => { g.fillStyle = '#2f8fe8'; g.fillRect(0, 0, w, h); g.fillStyle = '#62bb4a'; for (let i = 0; i < 80; i++) { g.beginPath(); g.ellipse((i * 137) % w, (i * 89) % h, 20 + (i * 13) % 50, 12 + (i * 7) % 30, i, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse((i * 211) % w, (i * 53) % h, 18 + (i % 6) * 6, 6, 0, 0, 7); g.fill(); } }), emissive: '#14406a', emissiveIntensity: 0.5 }), 0, -8, -3);
  const sat = group(space); { put(sat, box(0.34, 0.34, 0.34, 0.05), std('#e8c26a', { metalness: 0.7, roughness: 0.3 })); for (const s of [-1, 1]) { put(sat, box(0.55, 0.28, 0.03), std('#2747b8', { emissive: '#1a2f88', emissiveIntensity: 0.6 }), s * 0.5, 0, 0); for (let i = 0; i < 3; i++) put(sat, box(0.015, 0.28, 0.04), wht, s * (0.34 + i * 0.16), 0, 0); } put(sat, new THREE.SphereGeometry(0.12, 16, 10, 0, 7, 0, 1.2), wht, 0, 0.25, 0).rotation.x = Math.PI; }
  const spaceHat = kid.makeHat(); spaceHat.scale.setScalar(0.175); space.add(spaceHat);

  const fill = new THREE.PointLight('#ffe6c4', 2, 9, 1.4); scene.add(fill);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), say = (a, t, f, on = true) => a.setFace(on ? talkFace(f, lips(t)) : f);
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const ringOnTorso = (a, y, k, ry = 1.45) => { a.root.updateMatrixWorld(true); const T = a.parts.torso; T.getWorldQuaternion(ring.quaternion); ring.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry)); ring.position.copy(T.localToWorld(V(0, y, 0))); ring.scale.setScalar(a.rig.scale.y * k); ring.visible = true; };
  // Hussly: calm on the second swing, the duck ring in his lap
  const heroSwing = (t, withRing) => { sitOn(hero, sw2); sw2.set(Math.sin(t * 1.7) * 0.05, 0.56); hero.applyIdleBreathing(t, 3); scene.updateMatrixWorld(true); if (withRing) { const c = sw2.rider.localToWorld(V(0, 0.33, 0.42)); ring.visible = true; ring.position.copy(c); ring.rotation.set(0.95, 0.15, 0, 'YXZ'); ring.scale.setScalar(0.27); H.reach(hero, 'left', c.clone().add(V(0.3, 0, 0))); H.reach(hero, 'right', c.clone().add(V(-0.3, 0, 0))); } else holdRopes(hero, sw2, 0.56); };

  function update(t) {
    Object.assign(post, { flash: 0, aperture: 0.0009 });
    const momGear = t < 3.2 || (t >= 6.2 && t < 8.7);
    helmet.visible = momGear; pillow.visible = t < 3.2; pads.forEach((p) => { p.visible = t < 3.2; }); kid.hat.visible = !momGear; kid.root.scale.setScalar(KS);
    sw.position.set(0.26, 0, 0); sw.rotation.y = YAW; sw2.position.x = 0.72; momF.visible = kidF.visible = false; ring.visible = false; cup.visible = drop.visible = false; splash(-1); space.visible = false; set.group.visible = true;
    sw.visible = sw2.visible = true; sw.children[1].visible = sw.children[2].visible = !(t >= 3.2 && t < 4.5); tub.visible = false; dad.root.visible = mom.root.visible = hero.root.visible = false; spaceHat.visible = false;
    butter.forEach((b, i) => { b.visible = t < 4.5; b.position.set(Math.sin(t * 0.7 + i * 2) * 1.2 + (i - 1.5) * 0.4, 1.0 + i * 0.28 + Math.sin(t * 2.3 + i) * 0.15, -1.6 - (i % 2)); b.w.forEach((w, k) => { w.rotation.y = (k ? 1 : -1) * Math.abs(Math.sin(t * 14 + i)) * 1.1; }); });
    fill.position.set(0.6, 1.7, 2.6); fill.intensity = 2.2;

    if (t < 3.2) { // ================= With Mom: swing
      sw.position.x = 0.14;
      sw.set(t < 1.15 ? 0.022 * Math.sin(clamp01(t / 1.1) * Math.PI) : 0.04 * Math.sin(clamp01((t - 1.15) / 1.0) * Math.PI) * (1 - E(t, 2.1, 2.4)), 0.45);
      sitOn(kid, sw); holdRopes(kid, sw, 0.45, 0.34);
      const look = E(t, 1.95, 2.3); kid.joints.head.rotation.y = lerp(-0.95, -0.5, E(t, 1.2, 1.45)) - 0.45 * look; kid.joints.head.rotation.z = -0.06 * look;
      say(kid, t, t < 1.2 ? 'blank' : t < 1.95 ? 'sus' : 'deadpan', t < 1.3);
      // Mom: one finger on his back, then scared by 3 centimetres
      stand(mom, sw.position.x - 0.71, 0, -0.1, YAW); mom.applyIdleBreathing(t, 5); const M = mom.joints; M.torso.rotation.x = 0.1;
      scene.updateMatrixWorld(true); const tg = kid.parts.torso.localToWorld(V(-0.75, 0.55, -1.1));
      const scared = t > 1.5;
      poke(mom, 'right', tg, momF, 0.2); if (scared) { momF.visible = false; const w = E(t, 2.25, 2.55); H.reach(mom, 'right', tg.clone().add(V(0.02, -0.06 - 0.08 * w, 0.12))); H.reach(mom, 'left', tg.clone().add(V(-0.05, -0.04 - 0.08 * w, -0.2))); }
      M.head.rotation.z = scared ? -0.1 : 0.08; M.head.rotation.y = -0.75;
      say(mom, t, t < 1.5 ? 'worried' : t < 2.55 ? 'panic' : 'worried', t > 1.5);
      sw2.position.x = 0.7; heroSwing(t, true);
      cam(t, mix([-0.18, 1.5, 4.95], [-0.2, 1.52, 5.3], ease.out(seg(t, 0, 3.2))), mix([-0.18, 1.16, 0], [-0.2, 1.15, 0], ease.out(seg(t, 0, 3.2))), 36, [[0.02, 0.012, 0.25]]);
    } else if (t < 4.5) { // ============== With Dad: pull back, let go
      const back = E(t, 3.2, 3.65), go = Math.pow(seg(t, 3.85, 4.2), 2), theta = -0.72 * back + 1.97 * go; sw.set(theta, 0.45);
      const flying = t > 4.1;
      sitOn(kid, sw); holdRopes(kid, sw, 0.45, 0.34);
      if (flying) { const u = seg(t, 4.1, 4.5); scene.updateMatrixWorld(true); const p = kid.root.getWorldPosition(V(0, 0, 0)); scene.add(kid.root); kid.root.position.set(p.x - u * 0.35, p.y + u * u * 0.8 + u * 0.5, p.z + u * 0.9); kid.root.rotation.set(0, YAW * (1 - u), 0); H.reach(kid, 'left', p.clone().add(V(0.8, 3, 0))); H.reach(kid, 'right', p.clone().add(V(-0.4, 3, 0))); kid.joints.leftArm.rotation.set(0, 0, 2.5); kid.joints.rightArm.rotation.set(0, 0, -2.5); }
      say(kid, t, t < 3.55 ? 'joy' : t < 3.9 ? 'shock' : 'joy'); kid.joints.head.rotation.y = -0.75 * (1 - go);
      // Dad behind, holding the seat
      scene.updateMatrixWorld(true); const s0 = sw.rider.localToWorld(V(0, 0.05, -0.14));
      const grip = sw.rider.localToWorld(V(0, 0.05, -0.14)); if (t >= 3.9) { sw.set(-0.72, 0.45); scene.updateMatrixWorld(true); grip.copy(sw.rider.localToWorld(V(0, 0.05, -0.14))); sw.set(theta, 0.45); scene.updateMatrixWorld(true); } stand(dad, grip.x - 0.58, 0, grip.z - 0.34, 1.05); const D = dad.joints; if (t < 3.9) { D.torso.rotation.x = 0.1 * back; H.reach(dad, 'left', s0.clone().add(V(0.12, 0, -0.12))); H.reach(dad, 'right', s0.clone().add(V(-0.12, 0, 0.12))); } else { const u = E(t, 3.9, 4.15); D.leftArm.rotation.set(-1.6 - 0.9 * u, 0, 0.2); D.rightArm.rotation.set(-1.6 - 0.9 * u, 0, -0.2); D.head.rotation.x = -0.3 * u; }
      dad.setFace(t < 3.9 ? 'evil' : 'joy'); D.head.rotation.y = -0.45;
      heroSwing(t, true);
      const fol = E(t, 3.8, 4.15), kp = kid.root.getWorldPosition(V(0, 0, 0)), lk = mix([-0.55 - 0.3 * back, 1.28, 0], [kp.x, kp.y + 0.5, kp.z], fol);
      cam(t, mix([-0.55 + 0.15 * back, 1.5, 4.9 + 0.6 * back], [kp.x * 0.5, 1.5, 5.6], fol), lk, 36, [[3.9, 0.04, 0.4]]);
    } else if (t < 6.2) { // ============== into orbit
      const s = t - 4.5, dark = E(t, 5.05, 5.45); space.visible = true; set.group.visible = false; sw.visible = sw2.visible = false; butter.forEach((b) => { b.visible = false; });
      set.group.visible = true; // light rig stays; the sky sphere hides the garden
      skyM.color.set('#58aef0').lerp(new THREE.Color('#0b1248'), dark);
      clouds.forEach((g) => { const y = (((g.k[1] * 10 - s * 7) % 10) + 10) % 10 - 5; g.position.set(g.k[0], y, g.k[2]); g.visible = dark < 0.5; });
      stars.forEach((o) => { o.visible = dark > 0.5; }); earth.visible = dark > 0.3; earth.position.y = lerp(-10.5, -7.7, E(t, 5.1, 5.7)); earth.rotation.y = s * 0.12;
      const enter = ease.out(seg(s, 0, 0.28)), y = 40 + lerp(-1.1, -0.55, enter) + Math.sin(s * 3) * 0.06;
      stand(kid, -0.05, y, 0, Math.sin(s * 2.4) * 0.25); kid.root.rotation.z = Math.sin(s * 2.8) * 0.2; const J = kid.joints;
      J.leftArm.rotation.set(0, 0, 2.2 + Math.sin(t * 11) * 0.25); J.rightArm.rotation.set(0, 0, -2.2 + Math.sin(t * 11 + 2) * 0.25); J.leftLeg.rotation.x = Math.sin(t * 9) * 0.5; J.rightLeg.rotation.x = -Math.sin(t * 9) * 0.5;
      kid.hat.visible = false; spaceHat.visible = true; spaceHat.position.set(0.52 + s * 0.08, 0.62 + s * 0.1, 0.1); spaceHat.rotation.set(0.3, s * 3, -0.4 + Math.sin(s * 3) * 0.3);
      say(kid, t, 'joy');
      sat.visible = dark > 0.5; sat.position.set(lerp(0.95, 0.55, seg(t, 5.15, 6.25)), -0.25, -1.7); sat.scale.setScalar(0.7); sat.rotation.set(0.3, s * 1.4, 0.2);
      fill.position.set(0.8, 41, 2.5); fill.intensity = 2.5;
      cam(t, [0, 40.05, mixZ(s)], [0, 40.05, 0], 36, [[4.5, 0.05, 0.5]]);
    } else if (t < 8.7) { // ============== With Mom: one drop
      const s = t - 6.2; sw.visible = false; tub.visible = true;
      stand(kid, 0, 0.07, 0.3); kid.joints.leftLeg.rotation.x = kid.joints.rightLeg.rotation.x = -1.4; kid.applyIdleBreathing(t, 1); ringOnTorso(kid, -0.62, 1.22); pillow.visible = false;
      H.reach(kid, 'left', V(0.42, 0.66, 0.58)); H.reach(kid, 'right', V(-0.42, 0.66, 0.58));
      const fall = seg(t, 7.85, 8.05), hit = t > 8.05;
      kid.joints.head.rotation.y = lerp(-0.45, 0.05, E(t, 6.75, 7.0)); kid.joints.head.rotation.z = hit ? Math.sin((t - 8.05) * 30) * 0.03 * (1 - seg(t, 8.05, 8.35)) : 0;
      say(kid, t, t < 6.85 ? 'sus' : t < 8.05 ? 'blank' : 'deadpan', t < 8.05);
      stand(mom, -0.68, -0.04, 0.16, 0.95); const M = mom.joints; M.torso.rotation.x = 0.2; mom.applyIdleBreathing(t, 5);
      scene.updateMatrixWorld(true); const mo = H.mouthOf(kid), nose = mo.clone().add(V(0, 0.06, 0.035));
      const come = E(t, 6.4, 7.4), tip = V(-0.34, 1.02, 0.72).lerp(V(nose.x - 0.07, nose.y + 0.3, nose.z + 0.05), come); tip.x += Math.sin(t * 27) * 0.006;
      const h = H.reach(mom, 'right', tip); cup.visible = true; cup.position.copy(h).add(V(0.07, 0.03, 0.08)); cup.scale.setScalar(1.7); cup.rotation.z = -1.1 * E(t, 7.4, 7.8);
      if (t > 7.5) { drop.visible = true; drop.position.set(lerp(cup.position.x + 0.04, nose.x, E(t, 7.5, 7.85)), lerp(cup.position.y - 0.04, nose.y, fall * fall), lerp(cup.position.z, nose.z, E(t, 7.5, 7.85))); drop.scale.setScalar(hit ? 1.1 : 1.7 * E(t, 7.5, 7.75)); }
      H.reach(mom, 'left', V(-0.5, 0.7, 0.0));
      mom.setFace(t < 7.5 ? 'worried' : t < 8.1 ? 'shock' : 'happy'); M.head.rotation.y = -0.2;
      heroSwing(t, false);
      cam(t, mix([-0.1, 1.65, 4.5], [-0.1, 1.55, 3.95], E(t, 6.2, 8.5)), [-0.1, 1.02, 0.2]);
    } else if (t < 11.2) { // ============== With Dad: cannonball
      sw.visible = false; tub.visible = true; const up = E(t, 8.75, 9.3), fall = seg(t, 9.4, 9.75), wet = t > 9.75;
      stand(dad, -0.7, 0, -0.25, 0.45); const D = dad.joints; dad.applyIdleBreathing(t, 2);
      let ky = lerp(0.6, 0.82, up), kx = lerp(-0.22, -0.02, up), kz = lerp(0.1, 0.3, up);
      if (t >= 9.4) { ky = lerp(0.82, -0.12, fall * fall) + Math.sin(fall * Math.PI) * 0.22; kx = lerp(-0.02, 0.06, fall); kz = 0.3; }
      if (wet) ky = 0.07 + Math.sin((t - 9.75) * 9) * 0.07 * (1 - seg(t, 9.75, 10.8)) + (t > 10.1 ? Math.abs(Math.sin((t - 10.1) * 7)) * 0.05 : 0);
      stand(kid, kx, ky, kz, 0); const J = kid.joints; J.leftLeg.rotation.x = J.rightLeg.rotation.x = wet ? -1.4 : t < 9.4 ? Math.sin(t * 16) * 0.4 : -1.5;
      if (t < 9.4) { J.leftArm.rotation.set(0, 0, 2.85); J.rightArm.rotation.set(0, 0, -2.85); scene.updateMatrixWorld(true); H.reach(dad, 'left', V(kx + 0.17, ky + 0.55, kz - 0.06)); H.reach(dad, 'right', V(kx - 0.17, ky + 0.55, kz - 0.06)); }
      else { const w = Math.sin(t * 13) * 0.2; if (t > 9.85) { J.leftArm.rotation.set(0, 0, 2.3 + w); J.rightArm.rotation.set(0, 0, -2.3 + w); } else { J.leftArm.rotation.set(-1.5, 0, 0.4); J.rightArm.rotation.set(-1.5, 0, -0.4); } D.leftArm.rotation.set(0, 0, 2.4 + (t > 10 ? w : 0)); D.rightArm.rotation.set(0, 0, -2.4 + (t > 10 ? w : 0)); }
      say(kid, t, t < 9.3 ? 'joy' : t < 9.75 ? 'scream' : 'joy'); dad.setFace('joy'); D.head.rotation.y = -0.25; D.head.rotation.z = wet ? Math.sin(t * 8) * 0.1 : 0;
      stand(mom, 0.84, 0, -0.55, -0.55); mom.setFace(t < 9.4 ? 'worried' : t < 9.8 ? 'terror' : 'shock'); mom.joints.torso.rotation.x = wet ? -0.15 : 0; mom.joints.leftArm.rotation.set(-1.0, 0, 0.9); mom.joints.rightArm.rotation.set(-1.0, 0, -0.9);
      heroSwing(t, true); hero.joints.head.rotation.y = 0;
      splash(t - 9.73); post.flash = wet ? 0.18 * (1 - seg(t, 9.75, 9.95)) : 0;
      cam(t, mix([-0.05, 1.6, 5.55], [-0.08, 1.55, 4.95], E(t, 9.9, 11.1)), [-0.08, 1.12, 0], 36, [[9.75, 0.08, 0.5]]);
    } else { // ============== Dad's turn
      const tap = 12.2, help = E(t, 13.25, 13.95), on = E(t, 13.85, 14.15), calm = t > 14.15;
      const th = t > tap ? 0.035 * Math.sin((t - tap) * 4.5) * (1 - E(t, 13.6, 14.2)) : 0; sw.set(th, 0.66);
      sw.position.set(0.22, 0, -0.1); sw.rotation.y = 0.4; sitOn(dad, sw); const D = dad.joints; holdRopes(dad, sw, 0.66, 0.5);
      const shiver = t < 14.15 ? Math.sin(t * (t > tap ? 38 : 24)) * (t > tap ? 0.045 : 0.018) : 0;
      D.head.rotation.z = shiver; D.head.rotation.y = -0.38 + (t > tap && t < 13.3 ? 0.15 : 0); D.torso.rotation.x = (t > tap && !calm ? -0.12 : 0.04); const kick = 0.22 * Math.sin((t - 14.45) * 7) * E(t, 14.45, 14.8); D.leftLeg.rotation.x += shiver * 3 + kick; D.rightLeg.rotation.x -= shiver * 3 + kick; D.head.rotation.z += 0.09 * Math.sin((t - 14.45) * 3.5) * E(t, 14.45, 14.8);
      say(dad, t, t < tap ? 'worried' : t < 14.0 ? 'terror' : t < 14.45 ? 'teary' : 'joy', t > tap && t < 14.2);
      if (!dad.helm) { dad.helm = makeHelmet(); dad.helm.position.set(0, 0.2, 0); dad.helm.scale.setScalar(0.86); dad.parts.head.add(dad.helm); }
      // the boy: ONE finger, exactly like Mom
      stand(kid, -0.62, 0, 0.3, 1.45); kid.applyIdleBreathing(t, 1); const J = kid.joints; kid.hat.visible = true;
      scene.updateMatrixWorld(true); dad.root.updateMatrixWorld(true); const tg = dad.parts.rightLeg.localToWorld(V(-0.52, -0.25, 0.3));
      const ready = E(t, 11.5, 12.15); if (t < tap) { const h = H.reach(kid, 'right', tg.clone().add(V(-0.25 * (1 - ready), 0.22 * (1 - ready), 0.15))); kidF.visible = false; kidF.position.copy(h).add(V(0.06, 0.04, 0)); kidF.rotation.set(0, 0, ready < 0.5 ? 0 : -1.4); } else if (t < 12.9) poke(kid, 'right', tg, kidF);
      J.head.rotation.y = t < 14.3 ? -0.8 : lerp(-0.8, -1.55, E(t, 14.3, 14.6)); if (t > 14.3) J.head.rotation.z = 0.08;
      say(kid, t, t < tap ? 'smug' : t < 12.9 ? 'happy' : t < 14.3 ? 'blank' : 'deadpan', t > 14.3);
      // Mom, far behind, has seen this before
      stand(mom, -0.82, 0, -1.9, 0.3); mom.setFace('deadpan'); H.reach(mom, 'left', V(-0.55, 1.15, -1.55)); cup.visible = true; cup.scale.setScalar(1); cup.rotation.set(0, 0, 0); cup.position.copy(H.hand(mom, 'left')).add(V(0, 0.05, 0.06));
      // Hussly calmly brings the duck ring
      if (t < 13.25) heroSwing(t, true);
      else { const walk = seg(t, 13.25, 13.9); stand(hero, lerp(1.3, 1.05, ease.out(walk)), 0, lerp(-1.3, 0.05, ease.out(walk)), -0.5); const w = Math.sin((t - 13.25) * 13) * 0.45 * (1 - walk); hero.joints.leftLeg.rotation.x = w; hero.joints.rightLeg.rotation.x = -w; hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = -0.25 * walk;
        ringOnTorso(dad, -0.1, 1.32, 0.4); if (on < 1) { const from = V(lerp(1.3, 1.05, ease.out(walk)) - 0.2, 1.1, lerp(-1.3, 0.05, ease.out(walk)) + 0.3), to = ring.position.clone(), q = ring.quaternion.clone(); const lift = V(to.x, 2.2, to.z); const p = help < 1 ? from.clone().lerp(lift, help) : lift.clone().lerp(to, on); ring.position.copy(p); ring.quaternion.slerpQuaternions(new THREE.Quaternion(), q, on); ring.scale.setScalar(lerp(0.27, dad.rig.scale.y * 1.32, help)); H.reach(hero, 'left', p.clone().add(V(0.3, 0, 0.15))); H.reach(hero, 'right', p.clone().add(V(-0.1, 0, 0.4))); }
        else H.reach(hero, 'right', ring.position.clone().add(V(0.4, 0, 0.1))); }
      fill.position.set(-0.2, 1.8, 2.6); fill.intensity = 2.4;
      cam(t, mix(mix([0, 1.52, 5.6], [0, 1.5, 5.25], E(t, 12.3, 12.6)), mix([0.12, 1.55, 6.0], [0.12, 1.52, 5.6], E(t, 14.3, 17.4)), E(t, 13.1, 13.7)), mix([0, 1.18, 0], [0.12, 1.19, 0], E(t, 13.1, 13.7)), 36, [[tap, 0.012, 0.3], [12.4, 0.035, 0.7], [14.1, 0.03, 0.3]]);
    }
    if (t < 11.2 && dad.helm) dad.helm.visible = false; else if (dad.helm) dad.helm.visible = true;
  }
  function mixZ(s) { return lerp(3.7, 3.25, ease.inOut(clamp01(s / 1.7))); }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.5, 0.92], exposure: 1.06 };
}
