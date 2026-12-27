// "When I faint: Mom vs Dad": the farmer plays dead. Mom panics and saves him (scream, water, carries him), Dad sits on him
// (newspaper, popcorn, one big drop = flat as a pancake). Last: Hussly, pumping balloons since frame 0, pumps HIM up.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const room = H.living({ wall: '#bfe3e0', sofaColor: '#f08a4b' });
  const FL = ['#ff3b52', '#ffd23c', '#3aa8ff', '#7ed957', '#ff77c8', '#a66bff'];
  // bunting, a toy shelf: a rich room
  for (let i = -9; i <= 9; i++) { const x = i * 0.27, y = 2.72 + 0.004 * i * i; const f = put(room.group, new THREE.ConeGeometry(0.1, 0.19, 3), std(FL[(i + 9) % 6]), x, y - 0.1, -2.2); f.rotation.x = Math.PI; f.scale.z = 0.15; put(room.group, box(0.28, 0.012, 0.012, 0.004), std('#6d452a'), x, y, -2.2).rotation.z = Math.atan(0.008 * i / 0.27); }
  { const s = group(room.group); s.position.set(1.55, 1.55, -2.18); put(s, box(1.0, 0.05, 0.24, 0.015), H.mats.wood, 0, 0, 0); for (let i = 0; i < 7; i++) put(s, box(0.09, 0.3 + (i % 3) * 0.05, 0.18, 0.012), std(FL[i % 6]), -0.4 + i * 0.1, 0.18 + (i % 3) * 0.025, 0); put(s, new THREE.SphereGeometry(0.11, 18, 14), std('#3aa8ff'), 0.36, 0.14, 0); }

  // ---------- balloons ----------
  const balloon = (col, r = 0.2) => { const g = group(); const m = std(col, { roughness: 0.22, metalness: 0.05 }); put(g, new THREE.SphereGeometry(r, 28, 20), m).scale.y = 1.18; put(g, new THREE.ConeGeometry(r * 0.18, r * 0.24, 10), m, 0, -r * 1.24, 0); const s = put(g, new THREE.CylinderGeometry(0.004, 0.004, 1, 5), std('#ffffff'), 0, -r * 1.3 - 0.5, 0); g.str = s; return g; };
  const tie = (b, x, y, z, ax, ay, az) => { b.position.set(x, y, z); const top = V(x, y - 0.26, z), an = V(ax, ay, az), d = top.clone().sub(an), L = d.length(); b.str.position.set((an.x - x) / 2, (an.y - y - 0.26) / 2, (an.z - z) / 2); b.str.scale.y = L; b.str.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const bunch = [['#ff3b52', -1.05, 1.85], ['#ffd23c', -0.72, 2.12], ['#3aa8ff', -1.3, 2.3], ['#7ed957', 1.08, 1.95], ['#ff77c8', 0.8, 2.22]].map(([c, x, y]) => ({ b: balloon(c, 0.21), x, y }));
  const work = balloon('#a66bff', 0.2); work.str.visible = false;

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const loose = pal.makeHat(); scene.add(loose); loose.scale.setScalar(pal.rig.scale.y * 0.92);
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#4a2a1a', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#4a2a1a'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const dad = avatarKit.createAvatar({ skin: '#d99e6c', shirt: '#2f7d46', pants: '#4a3b30', shoe: '#2a1c14', shirtStyle: 'tee', longSleeve: false, hair: 'short', hairColor: '#2c1a12', height: 1.04 }, { name: 'dad' }); scene.add(dad.root);
  { const check = tex(256, 256, (g, w) => { g.fillStyle = '#35905a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(10,50,20,.5)'; g.fillRect(i * 64, 0, 26, w); g.fillRect(0, i * 64, w, 26); g.fillStyle = 'rgba(230,255,200,.45)'; g.fillRect(i * 64 + 40, 0, 5, w); g.fillRect(0, i * 64 + 40, w, 5); } });
    const m = std('#ffffff', { map: check, roughness: 0.95 }); dad.parts.torso.material = m; dad.parts.torso.children.forEach((c) => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; });
    for (const k of ['leftArm', 'rightArm']) put(dad.parts[k], box(1.04, 0.85, 1.04, 0.07), m, 0, 0.55, 0);
    const h = dad.parts.head, hm = std('#2c1a12'); for (const s of [-1, 1]) { const q = put(h, new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), hm, s * 0.17, -0.19, 0.67); q.rotation.z = Math.PI / 2 - s * 0.28; } }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const stool = group(); put(stool, new THREE.CylinderGeometry(0.24, 0.24, 0.09, 28), std('#3aa8ff'), 0, 0.36, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(stool, new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), H.mats.darkWood, a * 0.13, 0.17, b * 0.13);

  // the belly that makes him a balloon
  const belly = group(pal.parts.torso); {
    put(belly, new THREE.SphereGeometry(1.5, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), pal.parts.torso.material);
    put(belly, new THREE.SphereGeometry(1.5, 40, 16, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44), std('#5b6986', { roughness: 0.95 }));
    const brass = std('#e0b04a', { metalness: 0.7, roughness: 0.35 }); for (const s of [-1, 1]) put(belly, new THREE.SphereGeometry(0.13, 14, 10), brass, s * 0.5, 0.1, 1.41);
    put(belly, new THREE.TorusGeometry(1.475, 0.07, 8, 48), std('#c9a46a'), 0, -0.29, 0).rotation.x = Math.PI / 2; }

  // ---------- props ----------
  const paper = group(); { const t = tex(256, 180, (g, w, h) => { g.fillStyle = '#efece2'; g.fillRect(0, 0, w, h); g.fillStyle = '#555'; for (const x of [14, 142]) { g.fillRect(x, 14, 100, 20); g.fillStyle = '#8ab8e0'; g.fillRect(x, 44, 100, 46); g.fillStyle = '#777'; for (let y = 100; y < 170; y += 12) g.fillRect(x, y, 100, 5); g.fillStyle = '#555'; } g.fillStyle = '#c9c4b6'; g.fillRect(127, 0, 3, h); }); put(paper, box(0.56, 0.36, 0.015, 0.005), std('#ffffff', { map: t })); paper.userData.k = 1.3; }
  const bowl = group(); put(bowl, new THREE.CylinderGeometry(0.2, 0.13, 0.17, 28), std('#e8352c', { roughness: 0.3 })); const corn = std('#fff0bd', { roughness: 0.9 }); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.028 * Math.sqrt(i); put(bowl, new THREE.DodecahedronGeometry(0.045), corn, Math.cos(a) * r, 0.1 + 0.05 * (1 - r / 0.17) + (i % 3) * 0.012, Math.sin(a) * r); }
  const flying = Array.from({ length: 14 }, () => put(scene, new THREE.DodecahedronGeometry(0.04), corn));
  const bucket = group(); { const m = std('#2f9fe8', { roughness: 0.3, side: THREE.DoubleSide }); put(bucket, new THREE.CylinderGeometry(0.2, 0.15, 0.3, 28, 1, true), m); put(bucket, new THREE.CircleGeometry(0.15, 28), m, 0, -0.15, 0).rotation.x = -Math.PI / 2; put(bucket, new THREE.TorusGeometry(0.2, 0.018, 8, 28), std('#ffffff'), 0, 0.15, 0).rotation.x = Math.PI / 2; }
  const waterM = std('#6fd0ff', { roughness: 0.08, transparent: true, opacity: 0.8, emissive: '#1a7fc8', emissiveIntensity: 0.35 });
  const stream = Array.from({ length: 22 }, () => put(scene, new THREE.SphereGeometry(0.055, 12, 8), waterM));
  const puddle = put(scene, new THREE.CylinderGeometry(0.42, 0.42, 0.008, 36), waterM, 0, 0.03, 0);
  const splash = H.bits(34, '#8fdcff', 0.028);
  const socks = Array.from({ length: 7 }, (_, i) => { const g = group(); const m = std(FL[i % 6]); put(g, box(0.1, 0.2, 0.06, 0.025), m); put(g, box(0.15, 0.08, 0.06, 0.025), m, 0.04, -0.11, 0); return g; });
  const basket = group(); { const m = std('#d9a35f', { side: THREE.DoubleSide }); put(basket, new THREE.CylinderGeometry(0.22, 0.17, 0.24, 20, 1, true), m); for (const y of [-0.11, 0, 0.12]) put(basket, new THREE.TorusGeometry(0.175 + (y + 0.12) * 0.2, 0.016, 8, 28), std('#a9713c'), 0, y, 0).rotation.x = Math.PI / 2; }
  // foot pump with a hose
  const pump = group(); { put(pump, box(0.3, 0.05, 0.2, 0.015), std('#24252b'), 0, 0.025, 0); put(pump, new THREE.CylinderGeometry(0.075, 0.075, 0.36, 20), std('#e8352c', { roughness: 0.3, metalness: 0.3 }), 0, 0.23, 0); }
  const rod = group(pump); put(rod, new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), std('#c9d0d8', { metalness: 0.8, roughness: 0.3 }), 0, -0.28, 0); put(rod, box(0.36, 0.06, 0.07, 0.025), std('#ffd23c'), 0, 0.02, 0);
  const hoseM = std('#22242c', { roughness: 0.5 }); let hose = null;
  const setHose = (a, b) => { if (hose) { hose.geometry.dispose(); scene.remove(hose); } const mid = a.clone().lerp(b, 0.5); mid.y = 0.04; hose = put(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, V(a.x - 0.1, 0.05, a.z + 0.12), mid, b]), 40, 0.022, 8), hoseM); };
  const rope = put(scene, new THREE.CylinderGeometry(0.008, 0.008, 1, 6), std('#ffffff'));

  // ---------- face marks ----------
  const spot = (x, y, r, m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, 0.645); o.scale.set(1, 1.3, 0.14); pal.parts.head.add(o); return o; };
  const wet = [[-0.48, -0.1, 0.09], [0.46, 0.2, 0.085], [0.42, -0.34, 0.075], [-0.3, 0.42, 0.075], [0.08, 0.44, 0.06]].map(([x, y, r]) => spot(x, y, r, waterM));
  const crumbs = [[-0.45, -0.2], [0.47, -0.05], [0.3, 0.4], [-0.4, 0.3], [0.34, -0.36]].map(([x, y]) => { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11), corn); o.position.set(x, y, 0.7); o.scale.z = 0.6; pal.parts.head.add(o); return o; });
  // the pump handle sits exactly in his two hands
  const gripPump = (h) => { const a = H.hand(h, 'left').add(H.hand(h, 'right')).multiplyScalar(0.5); pump.position.set(a.x, 0, a.z); rod.position.y = a.y - 0.02; };
  const stars = H.sparkles(10), dust = H.puffs(18, '#f3e6cc');

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0005 };
  const cam = (t, a, b, u, kicks = []) => { const p = a[0].map((v, i) => lerp(v, b[0][i], u)), l = a[1].map((v, i) => lerp(v, b[1][i], u)); const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const lips = callMouth(timings), C = timings?.calls || [];
  const MOMS = [1, 5];
  const lineAt = (t) => { let k = -1; C.forEach((c, i) => { if (t >= c[0] - 0.05 && t < c[0] + c[1].length / 30 + 0.05) k = i; }); return k; };
  const mood = (t, f) => pal.setFace(MOMS.includes(lineAt(t)) ? f : talkFace(f, lips(t)));
  const mmood = (t, f) => mom.setFace(MOMS.includes(lineAt(t)) ? talkFace(f, lips(t)) : f);
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0, y = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.order = 'XYZ'; a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); if (a.contactShadow) a.contactShadow.visible = y < 0.01; };
  const walk = (a, t) => { const s = Math.sin(t * 13); a.joints.leftLeg.rotation.x = s * 0.55; a.joints.rightLeg.rotation.x = -s * 0.55; };
  const K = (a) => a.rig.scale.y; // world units per body unit
  // lying on his back: c = world point of the belly, yaw > 0 brings the head towards the camera; flat = thickness
  const lieQ = (yaw) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI / 2 + yaw, 0, 'YXZ'));
  const headDir = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));
  const lie = (c, yaw, flat = 1, wide = 1) => { stand(pal, 0, 0); pal.root.scale.set(wide, 1, flat); pal.root.quaternion.copy(lieQ(yaw)); pal.root.position.copy(c).addScaledVector(headDir(yaw), -2.7 * K(pal)); if (pal.contactShadow) pal.contactShadow.visible = false; };
  const kneel = (a, x, z, ry = 0) => { stand(a, x, z, ry, -1.5 * K(a)); for (const l of ['leftLeg', 'rightLeg']) a.joints[l].rotation.x = 1.5; if (a.contactShadow) a.contactShadow.visible = false; };
  const arms = (a, l, r) => { H.reach(a, 'left', l); H.reach(a, 'right', r); };

  const YAW = 0.5, BEL = V(0.12, 0.2, 0.55);
  const LOW = [[0.02, 2.75, 5.15], [-0.06, 0.54, 0.35]];
  const near = (u, dx = 0) => [[LOW[0][0] + dx, LOW[0][1] - 0.15 * u, LOW[0][2] - 0.35 * u], [LOW[1][0] + dx, LOW[1][1], LOW[1][2]]];
  const floorHat = () => { loose.visible = true; loose.position.set(-0.66, 0.04, -0.2); loose.rotation.set(0, 0, 0.12); };
  const HS = V(0.68, 0, -0.62); // Hussly's stool

  function update(t) {
    [paper, bowl, bucket, basket, pump, belly, puddle, rope, work, ...socks, ...stream, ...flying, ...wet, ...crumbs].forEach((o) => { o.visible = false; });
    if (hose) hose.visible = false;
    mom.root.visible = dad.root.visible = false; pal.hat.visible = false; loose.visible = false; stool.visible = true; stool.position.copy(HS);
    let sp = 0, spP = V(0, 0, 0), du = 0;
    bunch.forEach((q, i) => { const s = q.x < 0 ? -1 : 1; tie(q.b, q.x + Math.sin(t * 1.3 + i) * 0.03, q.y - 0.35 + Math.sin(t * 1.7 + i * 2) * 0.03, -1.05 - (i % 2) * 0.12, s * 1.1, 0.55, -0.9); q.b.visible = true; });

    // Hussly: on his stool, pumping up a balloon, never reacting
    const press = (x) => 0.5 - 0.5 * Math.cos(x * 6.283);
    if (t < 17.4) {
      H.sit(hero, HS.x, 0.4, HS.z, -0.2); hero.applyIdleBreathing(t, 3);
      const k = press(t * 0.9); pump.visible = true; pump.position.set(HS.x - 0.36, 0, HS.z + 0.34); rod.position.y = 0.72 - 0.14 * k;
      arms(hero, V(pump.position.x + 0.12, rod.position.y + 0.04, pump.position.z), V(pump.position.x - 0.12, rod.position.y + 0.04, pump.position.z)); gripPump(hero);
      work.visible = true; work.str.visible = false; const g = 0.55 + 0.55 * ((t / 6) % 1); work.scale.setScalar(g); work.position.set(HS.x - 0.66, 0.18 + 0.23 * g, HS.z + 0.34);
      setHose(V(pump.position.x, 0.1, pump.position.z), V(work.position.x, work.position.y - 0.28 * g, work.position.z));
    }

    if (t < 2.6) { // ===== Mom 1: he faints
      const fu = seg(t, 0.0, 0.55), f = fu * (0.6 + 0.4 * fu);
      lie(BEL, YAW); const q1 = pal.root.quaternion.clone(), p1 = pal.root.position.clone();
      const feet = V(p1.x, 0, p1.z);
      const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0.55));
      pal.root.quaternion.copy(q0).slerp(q1, f); pal.root.position.copy(feet).lerp(p1, f); pal.root.position.y += Math.sin(Math.PI * seg(t, 0.55, 0.85)) * 0.07;
      const J = pal.joints; J.head.rotation.y = -0.75 * f; J.leftArm.rotation.z = lerp(1.9, 0.35, f); J.rightArm.rotation.z = lerp(-2.3, -0.35, f);
      // hat flies off, the laundry flies up
      const hu = seg(t, 0.0, 0.8); floorHat(); if (hu < 1) { loose.position.set(lerp(-0.95, -0.66, hu), lerp(1.3, 0.04, hu) + Math.sin(Math.PI * hu) * 0.25, lerp(0.1, -0.2, hu)); loose.rotation.set(hu * 6.283, 0, 0.12); }
      const kn = E(t, 0.6, 1.05);
      stand(mom, 0.36, -0.08, -0.15, -1.5 * K(mom) * kn); for (const l of ['leftLeg', 'rightLeg']) mom.joints[l].rotation.x = 1.5 * kn;
      const up = 1 - E(t, 0.7, 1.05), wave = Math.sin(t * 18) * 0.07;
      const hy = mom.root.position.y;
      arms(mom, V(0.96, hy + 2.0, 0.2).lerp(V(0.66 + wave, 0.62, 0.4), 1 - up), V(-0.22, hy + 2.0, 0.2).lerp(V(0.02 - wave, 0.62, 0.4), 1 - up));
      mom.joints.head.rotation.z = Math.sin(t * 14) * 0.08 * E(t, 1.0, 1.2);
      socks.forEach((s, i) => { s.visible = true; const u = Math.min(1, t / (0.9 + i * 0.07)), a = i * 0.9; s.position.set(0.25 + Math.cos(a) * (0.2 + 0.7 * u), 1.15 * (1 - u) + 0.05 + Math.sin(Math.PI * u) * (0.35 + (i % 3) * 0.2), -0.25 + Math.sin(a) * 0.35 * u); s.rotation.set(u < 1 ? t * 8 + i : -Math.PI / 2, 0, u < 1 ? t * 5 : i); });
      basket.visible = true; { const u = Math.min(1, t / 0.9); basket.position.set(lerp(0.6, 1.02, u), lerp(1.3, 0.14, u) + Math.sin(Math.PI * u) * 0.3, -0.05); basket.rotation.z = -u * 1.9; }
      mmood(t, t < 1.0 ? 'scream' : 'cry');
      mood(t, t < 0.55 ? 'dizzy' : t < 1.75 ? 'sleep' : 'smug');
      if (t < 1.75) pal.setFace(t < 0.55 ? talkFace('dizzy', lips(t)) : 'sleep');
      cam(t, [[0.2, 2.34, 4.95], [0.12, 1.04, 0.45]], near(0.4), E(t, 0.3, 1.1), [[0.55, 0.06, 0.4]]);
    } else if (t < 5.0) { // ===== Dad 1: sits on him, reads
      lie(BEL, YAW); pal.joints.head.rotation.y = -0.75; floorHat();
      const come = E(t, 2.55, 3.2), down = ease.in(seg(t, 3.3, 3.55));
      const seat = 0.4, sx = BEL.x + 0.14, sz = BEL.z - 0.14;
      if (down <= 0) { stand(dad, lerp(0.85, sx, come), sz - 0.1, lerp(-0.9, 0, come), Math.sin(Math.PI * come) * 0.32); if (come < 1) walk(dad, t); }
      else { H.sit(dad, sx, lerp(0.75, seat, down) + Math.sin(Math.PI * seg(t, 3.55, 3.9)) * 0.08, sz, 0.05); }
      const open = E(t, 3.75, 4.1);
      paper.visible = true; const px = dad.root.position.x, py = down > 0 ? 0 : dad.root.position.y; const pc = V(px + 0.18, lerp(0.85, 1.02, open) + py, sz + 0.42); paper.position.copy(pc); paper.rotation.set(-0.15, -0.15, 0); paper.scale.set((0.45 + 0.55 * open) * 1.3, 1.3, 1);
      arms(dad, pc.clone().add(V(0.3 * paper.scale.x, -0.06, -0.07)), pc.clone().add(V(-0.3 * paper.scale.x, -0.06, -0.07)));
      dad.setFace(t < 3.55 ? 'happy' : 'smug'); dad.joints.head.rotation.z = 0.06 * Math.sin((t - 3.5) * 4) * E(t, 3.9, 4.2);
      const sq = E(t, 3.5, 3.6); pal.root.scale.z = 1 - 0.2 * sq;
      mood(t, t < 3.3 ? 'sleep' : t < 3.55 ? 'sus' : 'shock');
      cam(t, [[0.06, 2.75, 5.85], [-0.02, 0.92, 0.35]], near(0.4, 0.04), E(t, 3.2, 3.9), [[3.55, 0.07, 0.4]]);
    } else if (t < 8.2) { // ===== Mom 2: a bucket of water
      lie(BEL, YAW); pal.joints.head.rotation.y = -0.75; floorHat();
      const face = V(0, 0, 0); pal.root.updateMatrixWorld(true); pal.parts.head.getWorldPosition(face);
      kneel(mom, face.x + 0.52, face.z - 0.52, -0.35);
      const lift = E(t, 5.15, 5.55), tip = E(t, 5.65, 5.95), away = E(t, 6.5, 7.0);
      const bp = V(face.x + 0.5, 0.75, face.z - 0.15).lerp(V(face.x + 0.28, face.y + 0.72, face.z - 0.04), lift).lerp(V(face.x + 0.5, 0.75, face.z - 0.2), away);
      bucket.visible = true; bucket.position.copy(bp); bucket.rotation.z = 2.0 * tip * (1 - away);
      arms(mom, bp.clone().add(V(0.2, -0.02, -0.06)), bp.clone().add(V(-0.04, -0.08, -0.18)));
      if (t > 5.8 && t < 6.45) stream.forEach((s, i) => { const u = (i / stream.length + t * 2.6) % 1; s.visible = true; s.position.set(bp.x - 0.18, bp.y - 0.02, bp.z).lerp(V(face.x + 0.02, face.y + 0.12, face.z + 0.02), u); s.position.y += u * (1 - u) * 0.3; s.position.x += Math.sin(i * 7.3) * 0.04; s.scale.set(1, 1.5, 1).multiplyScalar(0.8 + (i % 3) * 0.2); });
      splash.burst(t - 6.0, face.x, face.y + 0.15, face.z, 0.55);
      if (t > 6.0) { wet.forEach((w) => { w.visible = true; }); puddle.visible = true; puddle.position.set(face.x, 0.032, face.z); puddle.scale.setScalar(0.3 + 0.7 * E(t, 6.0, 6.8)); }
      if (t > 6.3) { pal.joints.head.rotation.z = Math.sin(t * 34) * 0.12 * (1 - seg(t, 6.9, 7.3)); }
      mmood(t, t < 6.4 ? 'worried' : t < 7.0 ? 'shock' : 'cry');
      mood(t, t < 5.95 ? 'sleep' : t < 7.3 ? 'scream' : 'blank');
      cam(t, near(0.2, -0.06), near(0.7, -0.06), E(t, 5.0, 8.2), [[6.0, 0.05, 0.3]]);
    } else if (t < 11.2) { // ===== Dad 2: popcorn
      lie(BEL, YAW); pal.joints.head.rotation.y = -0.75; floorHat(); pal.root.scale.z = 0.8;
      const sx = BEL.x + 0.14, sz = BEL.z - 0.14; H.sit(dad, sx, 0.4, sz, -0.1);
      const bp = V(sx + 0.14, 0.82, sz + 0.34); bowl.visible = true; bowl.position.copy(bp);
      const eat = (a, b) => E(t, a, a + 0.25) * (1 - E(t, b, b + 0.25));
      const m = H.mouthOf(dad), k = Math.max(eat(8.4, 8.8), eat(9.9, 10.3), eat(10.6, 10.9));
      H.reach(dad, 'left', bp.clone().add(V(0.22, -0.04, -0.06)));
      const hr = H.reach(dad, 'right', bp.clone().add(V(-0.1, 0.16, 0)).lerp(V(m.x - 0.12, m.y - 0.12, m.z + 0.05), k));
      if (k > 0.05) { const c = flying[13]; c.visible = true; c.position.set(hr.x + 0.03, hr.y + 0.06, hr.z + 0.12); }
      // he laughs at the TV and popcorn rains on the face
      const toss = seg(t, 9.0, 9.55);
      pal.root.updateMatrixWorld(true); const face = pal.parts.head.getWorldPosition(V(0, 0, 0));
      if (toss > 0 && toss < 1) flying.forEach((c, i) => { const u = Math.min(1, toss * (1 + (i % 4) * 0.08)); c.visible = true; c.position.copy(bp).lerp(V(face.x + Math.sin(i * 5.1) * 0.24, face.y + 0.14, face.z + Math.cos(i * 3.7) * 0.16), u); c.position.y += Math.sin(Math.PI * u) * (0.45 + (i % 3) * 0.1); });
      if (t >= 9.5) { crumbs.forEach((c) => { c.visible = true; }); flying.slice(0, 9).forEach((c, i) => { c.visible = true; c.position.set(face.x + Math.sin(i * 5.1) * 0.34, 0.045, face.z + 0.1 + Math.cos(i * 3.7) * 0.22); }); }
      dad.setFace(t > 8.9 && t < 9.9 ? 'joy' : 'smug'); if (t > 8.9 && t < 9.9) { dad.joints.head.rotation.x = -0.18 * Math.abs(Math.sin(t * 14)); }
      mood(t, t < 9.4 ? 'sus' : t < 10.3 ? 'angry' : 'deadpan');
      cam(t, near(0.1, -0.02), near(0.6, -0.02), E(t, 8.2, 11.2));
    } else if (t < 14.4) { // ===== Mom 3: she carries him and runs for help
      const run = Math.sin(t * 7), mx = 0.07 + run * 0.12, bob = Math.abs(Math.cos(t * 13)) * 0.04;
      floorHat();
      lie(V(mx + 0.02, 1.0 + bob, 0.55), 0.12); const J = pal.joints; J.head.rotation.y = -1.2; J.leftArm.rotation.z = 0.5; J.rightArm.rotation.z = -0.15; J.leftLeg.rotation.x = 0.25 + Math.sin(t * 13) * 0.12; J.rightLeg.rotation.x = 0.1 - Math.sin(t * 13) * 0.12;
      stand(mom, mx + 0.04, 0.05, Math.cos(t * 7) * 0.2, bob); walk(mom, t);
      arms(mom, V(mx + 0.38, 0.86 + bob, 0.62), V(mx - 0.3, 0.86 + bob, 0.62));
      mom.joints.head.rotation.y = Math.sin(t * 9) * 0.35; mom.joints.head.rotation.x = -0.1;
      mmood(t, t < 12.6 ? 'scream' : 'cry');
      mood(t, t < 11.9 ? 'sleep' : t < 12.7 ? 'happy' : 'love');
      sp = t > 12.8 ? 1 : 0; spP = V(mx - 0.55, 1.35, 0.7);
      cam(t, [[0, 2.2, 5.8], [-0.03, 1.02, 0.3]], [[0, 2.15, 5.45], [-0.05, 1.02, 0.3]], E(t, 11.2, 14.4));
    } else if (t < 17.4) { // ===== Dad 3: one big drop, flat as a pancake
      const hit = seg(t, 15.1, 15.2), flat = lerp(1, 0.1, hit), wide = lerp(1, 1.3, hit);
      lie(BEL, YAW, flat, wide); pal.root.position.y = lerp(BEL.y, 0.08, hit); pal.joints.head.rotation.y = -0.75 * (1 - hit);
      floorHat();
      const sx = BEL.x + 0.16, sz = BEL.z - 0.16;
      if (t < 15.6) { const u = ease.in(seg(t, 14.55, 15.2)); H.sit(dad, sx, lerp(2.4, 0.1, u), sz, 0); arms(dad, V(sx + 0.75, dad.root.position.y + 2.3 * K(dad) * 1.6, sz), V(sx - 0.75, dad.root.position.y + 2.3 * K(dad) * 1.6, sz)); dad.setFace(t < 15.2 ? 'joy' : 'grin'); }
      else { const u = E(t, 15.6, 16.15); stand(dad, lerp(sx, 2.1, u), sz - 0.2 * u, lerp(0, 1.4, u), Math.sin(Math.PI * seg(t, 15.6, 15.9)) * 0.15); walk(dad, t); dad.setFace('happy'); }
      du = t >= 15.2 ? 1 - seg(t, 15.3, 16.1) : 0;
      mood(t, t < 14.8 ? 'sleep' : t < 15.2 ? 'terror' : 'dizzy');
      cam(t, near(0, 0.02), [[-0.08, 3.0, 4.5], [-0.12, 0.48, 0.4]], E(t, 15.7, 16.4), [[15.2, 0.12, 0.6]]);
    } else { // ===== Hussly pumps him up
      floorHat(); stool.position.set(HS.x + 0.22, 0, HS.z - 0.34);
      work.visible = true; work.str.visible = true; work.scale.setScalar(1); tie(work, 1.3 + Math.sin(t * 1.3) * 0.03, 1.55 + Math.sin(t * 1.7) * 0.03, -1.1, 1.1, 0.55, -0.9);
      const come = E(t, 17.4, 18.1);
      const p1 = E(t, 18.5, 18.8), p2 = E(t, 19.2, 19.5), p3 = E(t, 19.9, 20.2), air = (p1 + p2 + p3) / 3;
      const rise = E(t, 20.35, 21.05);
      lie(BEL, YAW, lerp(0.1, 1, p1), lerp(1.3, 1, p1)); if (p1 < 1) pal.root.position.y = lerp(0.08, BEL.y, p1);
      const ql = pal.root.quaternion.clone(), pl = pal.root.position.clone();
      const bob = Math.sin((t - 21.4) * 3) * 0.04 * rise;
      const fx = -0.24, fy = 0.46 + 0.1 * E(t, 21.4, 23.6), fz = 0.45;
      if (rise > 0) { pal.root.quaternion.copy(ql).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.08, Math.sin(t * 2.2) * 0.09)), rise); pal.root.position.copy(pl).lerp(V(fx + Math.sin((t - 21.4) * 2.1) * 0.07 * rise, fy + bob, fz), rise); }
      if (air > 0.02) { belly.visible = true; belly.position.y = -0.3 * air; belly.scale.set(1, 0.95, 0.95).multiplyScalar(0.3 + 0.75 * air + Math.sin(Math.PI * Math.max(seg(t, 18.5, 18.9) % 1, 0)) * 0.05); }
      const J = pal.joints; J.head.rotation.y = -0.6 * p1 * (1 - rise);
      J.leftArm.rotation.z = lerp(0.3, 1.75, air) + Math.sin(t * 15) * 0.18 * rise; J.rightArm.rotation.z = -lerp(0.3, 1.75, air) + Math.sin(t * 15) * 0.18 * rise;
      J.leftLeg.rotation.z = 0.28 * air; J.rightLeg.rotation.z = -0.28 * air; J.leftLeg.rotation.x = Math.sin(t * 9) * 0.3 * rise; J.rightLeg.rotation.x = -Math.sin(t * 9) * 0.3 * rise;
      if (rise > 0.6) { pal.hat.visible = false; }
      // Hussly: stands up, carries the pump to the front, pumps three times, holds the string
      const hx = lerp(HS.x, 0.72, come), hz = lerp(HS.z, 0.6, come);
      stand(hero, hx, hz, lerp(-0.2, -0.45, come)); if (come < 1) walk(hero, t * 0.8); hero.applyIdleBreathing(t, 3);
      const k = Math.max(Math.sin(Math.PI * seg(t, 18.4, 18.85)), Math.sin(Math.PI * seg(t, 19.1, 19.55)), Math.sin(Math.PI * seg(t, 19.8, 20.25)));
      pump.visible = true; pump.position.set(lerp(HS.x - 0.36, 0.5, come), 0, lerp(HS.z + 0.34, 0.9, come)); rod.position.y = 0.7 - 0.22 * k;
      pal.root.updateMatrixWorld(true);
      const waist = pal.parts.torso.getWorldPosition(V(0, 0, 0));
      const grip = (dx) => V(pump.position.x + dx, rod.position.y + 0.04, pump.position.z);
      arms(hero, grip(0.12), grip(-0.12)); gripPump(hero);
      const off = E(t, 20.6, 20.95), hoseEnd = V(waist.x + 0.1, Math.max(0.05, waist.y - 0.1), waist.z + 0.1);
      setHose(V(pump.position.x, 0.1, pump.position.z), hoseEnd.lerp(V(0.05, 0.03, 0.95), E(t, 20.45, 20.9)));
      if (off > 0) {
        const hh = H.reach(hero, 'left', H.hand(hero, 'left').lerp(V(0.45, 0.98, 0.75), off));
        const an = V(hh.x, hh.y + 0.02, hh.z + 0.1), to = waist.clone().add(V(0.12, -0.3, 0.12)), d = to.clone().sub(an); rope.visible = true; rope.position.copy(an).addScaledVector(d, 0.5); rope.scale.y = d.length(); rope.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
      }
      mood(t, t < 18.5 ? 'dizzy' : t < 19.2 ? 'blank' : t < 19.9 ? 'worried' : t < 20.6 ? 'shock' : t < 21.9 ? 'scream' : 'panic');
      hero.joints.head.rotation.y = t > 21.6 ? 0.2 * E(t, 21.6, 22.0) : 0;
      sp = t > 21.0 && t < 22.0 ? 1 : 0; spP = V(fx - 0.1, 1.5, 0.7);
      const u = E(t, 20.25, 21.0);
      cam(t, near(0.3, -0.03), [[0.08, 2.15, 6.1], [0.08, 1.38, 0.3]], u, [[20.55, 0.05, 0.35]]);
    }
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
    stars.update(t, spP.x, spP.y, spP.z, 0.3, sp);
    dust.update(t * 2.5, BEL.x, 0.1, BEL.z + 0.1, du, 0.3, 0.75, 0.28);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.45, 0.95], exposure: 1.04 };
}
