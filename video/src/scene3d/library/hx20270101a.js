// "Big bro: before / now": the champion of the living room drops, spins and noogies little me; now he brings pancakes,
// tucks me in and feeds me. Last: Hussly, beside a ringside bell since frame 0, rings it - the champion is back... and
// Mom (the champion in the photo on the wall since frame 0) flattens him and takes the belt.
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
  for (let i = -9; i <= 9; i++) { const x = i * 0.27, y = 2.72 + 0.004 * i * i; const f = put(room.group, new THREE.ConeGeometry(0.1, 0.19, 3), std(FL[(i + 9) % 6]), x, y - 0.1, -2.2); f.rotation.x = Math.PI; f.scale.z = 0.15; put(room.group, box(0.28, 0.012, 0.012, 0.004), std('#6d452a'), x, y, -2.2).rotation.z = Math.atan(0.008 * i / 0.27); }
  { const s = group(room.group); s.position.set(1.4, 1.5, -2.18); put(s, box(0.9, 0.05, 0.24, 0.015), H.mats.wood, 0, 0, 0); for (let i = 0; i < 6; i++) put(s, box(0.09, 0.3 + (i % 3) * 0.05, 0.18, 0.012), std(FL[i % 6]), -0.36 + i * 0.1, 0.18 + (i % 3) * 0.025, 0); put(s, new THREE.SphereGeometry(0.11, 18, 14), std('#3aa8ff'), 0.32, 0.14, 0); }
  // Mom's old champion photo replaces the room's landscape
  room.group.children.forEach((o) => { if (o.isMesh && Math.abs(o.position.x + 1.0) < 0.01 && Math.abs(o.position.y - 2.05) < 0.01) o.visible = false; });
  H.picture(room.group, -0.62, 1.95, -2.24, (c, w, h) => {
    c.fillStyle = '#3357b8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,230,120,.35)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(128, 100); c.arc(128, 100, 220, i * 0.52, i * 0.52 + 0.22); c.fill(); }
    c.fillStyle = '#c02f2a'; c.fillRect(82, 128, 92, 72); c.fillStyle = '#e8b48a'; c.fillRect(54, 60, 24, 80); c.fillRect(178, 60, 24, 80); c.fillStyle = '#c02f2a'; c.fillRect(54, 118, 32, 30); c.fillRect(170, 118, 32, 30);
    c.fillStyle = '#e8b48a'; c.fillRect(98, 70, 60, 60); c.fillStyle = '#4a2a1a'; c.fillRect(94, 62, 68, 20); c.fillRect(94, 70, 10, 40); c.fillRect(152, 70, 10, 40); c.beginPath(); c.arc(128, 58, 20, 0, 7); c.fill();
    c.fillStyle = '#141414'; c.fillRect(110, 92, 9, 11); c.fillRect(137, 92, 9, 11); c.strokeStyle = '#141414'; c.lineWidth = 5; c.beginPath(); c.arc(128, 106, 15, 0.25, 2.9); c.stroke();
    c.fillStyle = '#17171b'; c.fillRect(40, 34, 176, 22); c.fillStyle = '#ffce2e'; c.beginPath(); c.ellipse(128, 45, 38, 29, 0, 0, 7); c.fill(); c.strokeStyle = '#a8760c'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#e8352c'; c.beginPath(); c.arc(128, 45, 10, 0, 7); c.fill();
  }, 0.78, 0.7);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const loose = pal.makeHat(); scene.add(loose);
  const bro = avatarKit.createAvatar({ skin: '#dba673', shirt: '#6b3fd0', pants: '#26272f', shoe: '#e8e8ee', shirtStyle: 'tee', longSleeve: false, hair: 'messy', hairColor: '#5a3418', height: 1.07 }, { name: 'bro' }); scene.add(bro.root);
  const red = std('#e8262c', { roughness: 0.5 }), gold = std('#e0a41c', { metalness: 0.5, roughness: 0.5, emissive: '#6a4a00', emissiveIntensity: 0.08 }), leather = std('#1b1b20', { roughness: 0.5 });
  const band = group(bro.parts.head); { put(band, box(1.46, 0.2, 1.42, 0.07), red, 0, 0.44, 0); for (const s of [0, 1]) put(band, box(0.16, 0.55, 0.06, 0.02), red, 0.6 + s * 0.17, 0.12 - s * 0.05, -0.74).rotation.z = 0.35 + s * 0.3; }
  const makeBelt = () => { const g = new THREE.Group(); put(g, box(2.1, 0.34, 0.12, 0.05), leather, 0, 0, 0); put(g, new THREE.CylinderGeometry(0.46, 0.46, 0.14, 36), gold, 0, 0, 0.08).rotation.x = Math.PI / 2; put(g, new THREE.TorusGeometry(0.34, 0.04, 8, 32), std('#a8760c', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.16); put(g, new THREE.SphereGeometry(0.15, 16, 12), red, 0, 0, 0.15).scale.z = 0.5; for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20), gold, s * 0.72, 0, 0.08).rotation.x = Math.PI / 2; return g; };
  const waist = makeBelt(); waist.position.set(0, -0.72, 0.52); bro.parts.torso.add(waist);
  const loosebelt = makeBelt(); scene.add(loosebelt); loosebelt.scale.setScalar(0.34);
  const apron = group(bro.parts.torso); { const pink = std('#ff8fbd', { roughness: 0.9 }), wh = std('#ffffff'); put(apron, box(1.4, 1.75, 0.09, 0.04), pink, 0, -0.25, 0.56); for (const s of [-1, 1]) put(apron, box(0.14, 0.75, 0.07, 0.02), wh, s * 0.55, 0.78, 0.55); put(apron, box(2.08, 0.16, 1.08, 0.05), wh, 0, -0.55, 0); const sh = new THREE.Shape(); sh.moveTo(0, -0.3); sh.bezierCurveTo(-0.55, 0.1, -0.25, 0.48, 0, 0.18); sh.bezierCurveTo(0.25, 0.48, 0.55, 0.1, 0, -0.3); put(apron, new THREE.ShapeGeometry(sh), wh, 0, 0, 0.612); }
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#4a2a1a', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#4a2a1a'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- props ----------
  // Hussly's stool and the ringside bell on its red stand
  const HS = V(0.78, 0, -0.5), BL = V(0.46, 0, -0.16);
  const stool = group(); stool.position.copy(HS); put(stool, new THREE.CylinderGeometry(0.22, 0.22, 0.09, 28), std('#3aa8ff'), 0, 0.36, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(stool, new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), H.mats.darkWood, a * 0.13, 0.17, b * 0.13);
  const stand0 = group(); stand0.position.copy(BL); put(stand0, new THREE.CylinderGeometry(0.16, 0.19, 0.05, 28), leather, 0, 0.025, 0); put(stand0, new THREE.CylinderGeometry(0.035, 0.035, 0.6, 12), H.mats.steel, 0, 0.34, 0); put(stand0, box(0.38, 0.06, 0.28, 0.02), red, 0, 0.66, 0);
  const bell = group(stand0); bell.position.set(0, 0.69, 0); put(bell, new THREE.SphereGeometry(0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 0, 0); put(bell, new THREE.TorusGeometry(0.15, 0.018, 8, 36), gold, 0, 0.01, 0).rotation.x = Math.PI / 2; put(bell, new THREE.SphereGeometry(0.035, 14, 10), H.mats.steel, 0, 0.165, 0);
  const hammer = group(); put(hammer, new THREE.CylinderGeometry(0.016, 0.016, 0.26, 10), H.mats.darkWood, 0, 0.13, 0); put(hammer, new THREE.CylinderGeometry(0.045, 0.045, 0.11, 16), H.mats.steel, 0, 0.27, 0).rotation.z = Math.PI / 2;
  const rings = Array.from({ length: 3 }, () => put(scene, new THREE.TorusGeometry(1, 0.035, 6, 36), new THREE.MeshBasicMaterial({ color: '#ffe45c', transparent: true, depthWrite: false })));
  const cake = std('#e8a94e', { roughness: 0.7 }), syrup = std('#8a3f0c', { roughness: 0.15 });
  const plate = group(); { put(plate, new THREE.CylinderGeometry(0.27, 0.2, 0.035, 40), std('#ffffff', { roughness: 0.25 }), 0, 0, 0); put(plate, new THREE.TorusGeometry(0.262, 0.012, 8, 40), std('#3f8fe0'), 0, 0.02, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) { put(plate, new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), cake, Math.sin(i * 2.3) * 0.012, 0.045 + i * 0.052, 0); put(plate, new THREE.TorusGeometry(0.168, 0.022, 8, 32), cake, Math.sin(i * 2.3) * 0.012, 0.045 + i * 0.052, 0).rotation.x = Math.PI / 2; } put(plate, new THREE.CylinderGeometry(0.13, 0.15, 0.02, 32), syrup, 0, 0.29, 0); for (const [a, l] of [[0.6, 0.14], [1.5, 0.22], [2.4, 0.1]]) put(plate, new THREE.CapsuleGeometry(0.022, l, 4, 8), syrup, Math.cos(a) * 0.172, 0.28 - l / 2, Math.sin(a) * 0.172); for (const [x, z, r] of [[0, 0, 0.07], [0.09, 0.05, 0.045]]) { const b = put(plate, new THREE.ConeGeometry(r, r * 1.5, 16), red, x, 0.3 + r * 0.7, z); b.rotation.x = Math.PI; put(plate, new THREE.ConeGeometry(r * 0.75, r * 0.35, 6), std('#4ea63a'), x, 0.3 + r * 1.55, z); } }
  const fork = group(); put(fork, new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), H.mats.steel, 0, -0.17, 0); const bite = put(fork, new THREE.CylinderGeometry(0.06, 0.06, 0.07, 18), cake, 0, 0.01, 0); put(fork, new THREE.SphereGeometry(0.032, 10, 8), syrup, 0, 0.05, 0);
  const blanket = group(); { const qt = tex(256, 192, (c, w, h) => { const col = ['#3aa8ff', '#ffd23c', '#ff77c8', '#7ed957']; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { c.fillStyle = col[(x + y * 3) % 4]; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.setLineDash([9, 7]); c.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54); } }); const m = std('#ffffff', { map: qt, roughness: 1 });
    put(blanket, box(0.86, 0.46, 0.06, 0.028), m, 0, -0.1, 0.25).rotation.x = -0.06; put(blanket, box(0.86, 0.07, 0.42, 0.03), m, 0, 0.14, 0.05); put(blanket, box(0.9, 0.09, 0.14, 0.04), std('#ffffff', { roughness: 1 }), 0, 0.18, -0.16); }
  const feathers = Array.from({ length: 34 }, () => { const f = put(scene, new THREE.SphereGeometry(0.045, 8, 6), std('#ffffff', { roughness: 1 })); f.scale.set(1.4, 0.2, 0.7); return f; });
  const cush = [['#f2b53c', -0.92, 0.12], ['#ff77c8', 0.5, 0.95], ['#7ed957', -0.7, -0.35]].map(([c, x, z]) => { const m = put(scene, box(0.46, 0.16, 0.42, 0.08), std(c, { roughness: 1 }), x, 0.09, z); m.home = V(x, 0.09, z); return m; });
  const hearts = (() => { const ht = tex(128, 128, (c) => { c.fillStyle = '#ff3b6b'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-20, 56, 22, -4, 64, 40); c.bezierCurveTo(106, -4, 148, 56, 64, 112); c.fill(); }); return Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, transparent: true, depthWrite: false })); scene.add(s); return s; }); })();
  const love = (t, t0, p) => hearts.forEach((s, i) => { const u = (t - t0 - i * 0.16) / 1.4; s.visible = u > 0 && u < 1; if (!s.visible) return; s.position.set(p.x + Math.sin(i * 2.4 + u * 3) * 0.24, p.y + u * 0.45, p.z); s.scale.setScalar(0.13 * Math.sin(Math.PI * u) + 0.03); });
  const dust = H.puffs(20, '#f3e6cc'), stars = H.sparkles(10), bang = H.bits(30, '#ffd23c', 0.035);

  // ---------- helpers ----------
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0004 };
  const cam = (t, a, b, u, kicks = []) => { const p = a[0].map((v, i) => lerp(v, b[0][i], u)), l = a[1].map((v, i) => lerp(v, b[1][i], u)); const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const lips = callMouth(timings), C = timings?.calls || [];
  const lineAt = (t) => { let k = -1; C.forEach((c, i) => { if (t >= c[0] - 0.05 && t < c[0] + c[1].length / 30 + 0.05) k = i; }); return k; };
  const MOM = 7;
  const mood = (t, f) => pal.setFace(lineAt(t) === MOM ? f : talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const SM = 0.66;
  const stand = (a, x, z, ry = 0, y = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.order = 'XYZ'; a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(a === pal ? SM : 1); if (a.contactShadow) a.contactShadow.visible = y < 0.01; };
  const K = (a) => a.rig.scale.y * a.root.scale.y;
  const sit = (a, x, y, z, ry = 0) => { a.root.rotation.order = 'XYZ'; a.root.scale.setScalar(a === pal ? SM : 1); H.sit(a, x, y, z, ry); };
  const kneel = (a, x, z, ry = 0) => { stand(a, x, z, ry); a.root.position.y = -1.5 * K(a); for (const l of ['leftLeg', 'rightLeg']) a.joints[l].rotation.x = 1.5; if (a.contactShadow) a.contactShadow.visible = false; };
  const arms = (a, l, r) => { H.reach(a, 'left', l); H.reach(a, 'right', r); };
  const raise = (a, l, r = l) => { a.joints.leftArm.rotation.set(0, 0, l); a.joints.rightArm.rotation.set(0, 0, -r); };
  // lying on his back: c = belly, yaw > 0 turns the head to the camera
  const lie = (a, c, yaw, flat = 1) => { stand(a, 0, 0); a.root.scale.z *= flat; a.root.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI / 2 + yaw, 0, 'YXZ')); a.root.position.copy(c).addScaledVector(V(-Math.cos(yaw), 0, Math.sin(yaw)), -2.7 * K(a)); if (a.contactShadow) a.contactShadow.visible = false; };
  const headPos = (a) => { a.root.updateMatrixWorld(true); return a.parts.head.getWorldPosition(V(0, 0, 0)); };
  const SOFA = 0.57, SZ = -0.92;

  function update(t) {
    [loose, loosebelt, plate, fork, blanket, ...feathers, ...rings, ...hearts].forEach((o) => { o.visible = false; });
    mom.root.visible = false; pal.root.visible = true; pal.hat.visible = true; band.visible = waist.visible = false; apron.visible = false; bite.visible = true;
    cush.forEach((c) => { c.visible = true; c.position.copy(c.home); c.rotation.set(0, c.home.x, 0); });
    let du = 0, dp = V(0, 0.1, 0.4), sp = 0, spP = V(0, 0, 0), bt = -1, bp = V(0, 0, 0);
    const champ = () => { band.visible = waist.visible = true; };
    // Hussly on his stool by the bell, hammer in hand, never reacting
    sit(hero, HS.x, 0.4, HS.z, -0.42); hero.applyIdleBreathing(t, 3);
    const lift = E(t, 14.15, 14.75), strike = ease.in(seg(t, 14.86, 15.0)), back = E(t, 15.25, 15.6);
    const rest = V(HS.x - 0.22, 0.66, HS.z + 0.32), up = V(0.66, 1.12, -0.08), hit = V(0.63, 0.98, -0.12);
    const hh = rest.clone().lerp(up, lift).lerp(hit, strike).lerp(rest, back);
    const h = H.reach(hero, 'right', hh); hammer.visible = true; hammer.position.copy(h);
    hammer.rotation.set(0, 0, lerp(lerp(lerp(0.35, -0.1, lift), 1.15, strike), 0.35, back));
    const ring = seg(t, 15.0, 15.7); if (ring > 0 && ring < 1) rings.forEach((r, i) => { const u = ring * 1.5 - i * 0.2; r.visible = u > 0 && u < 1; r.position.set(BL.x, 0.78, BL.z + 0.18); r.scale.setScalar(0.12 + u * 0.55); r.material.opacity = 1 - u; });
    bell.rotation.z = t >= 15 && t < 16 ? Math.sin((t - 15) * 45) * 0.14 * (16 - t) : 0;

    if (t < 2.4) { // ===== before: the drop
      const land = ease.in(seg(t, 0.15, 0.72)), hitT = 0.72, c = V(-0.12, 0.16, 0.25);
      // on his tummy, head to us: the face stays free while big bro sits on his back
      stand(pal, -0.12, -0.34, 0); pal.root.rotation.x = Math.PI / 2; pal.root.position.y = 0.13; if (pal.contactShadow) pal.contactShadow.visible = false;
      const J = pal.joints, flail = t < hitT ? Math.sin(t * 20) * 0.14 : 0;
      J.head.rotation.x = lerp(-1.75, -1.45, E(t, 1.5, 2.0)); J.head.rotation.z = t > 1.5 ? Math.sin(t * 7) * 0.1 : 0;
      J.leftArm.rotation.set(2.9 + flail, 0, 0.75); J.rightArm.rotation.set(2.9 - flail, 0, -0.75);
      J.leftLeg.rotation.x = -(t > hitT ? Math.max(0, Math.sin((t - hitT) * 11)) * 0.5 : 0.2);
      pal.hat.visible = false; { loose.visible = true; const u = seg(t, hitT, 1.25); loose.scale.setScalar(K(pal) * 0.95); loose.position.set(lerp(-0.82, -0.95, u), 0.05 + Math.sin(Math.PI * u) * 0.4, lerp(0.45, 0.25, u)); loose.rotation.set(u * 6.283, 0, 0.1); }
      champ();
      const bounce = Math.sin(Math.PI * seg(t, 0.72, 1.05)) * 0.16 + Math.max(0, Math.sin((t - 1.25) * 9)) * 0.07 * seg(t, 1.25, 1.35);
      sit(bro, lerp(-0.2, -0.12, land), lerp(0.86, 0.3, land) + bounce, 0.02, 0.9); bro.joints.head.rotation.y = -0.75;
      raise(bro, t < hitT ? 2.75 : 2.6 + Math.sin(t * 12) * 0.25, 0.75); // only the far arm goes up: the near one never covers his grin
      bro.setFace(t < hitT ? 'grin' : 'joy');
      mood(t, t < hitT ? 'scream' : t < 1.55 ? 'pain' : 'dizzy');
      const u = seg(t, hitT, 2.1); if (u > 0) feathers.forEach((f, i) => { f.visible = true; const a = i * 2.4, r = (0.25 + (i % 5) * 0.14) * Math.min(1, u * 2.5); f.position.set(c.x + Math.cos(a) * r * 1.5, Math.max(0.04, 0.3 + Math.sin(Math.PI * Math.min(1, u * 1.2)) * (0.5 + (i % 4) * 0.22) - u * 0.5), c.z + Math.sin(a) * r * 0.7); f.rotation.set(t * 3 + i, i, Math.sin(t * 5 + i)); });
      cush.forEach((q, i) => { const k = Math.sin(Math.PI * seg(t, hitT, 1.35)); q.position.y = q.home.y + k * (0.5 + i * 0.15); q.rotation.z = k * (i - 1); });
      du = t > hitT ? 1 - seg(t, 0.9, 1.6) : 0; dp = V(0.1, 0.08, 0.3);
      cam(t, [[0, 2.3, 5.8], [0, 1.22, 0.35]], [[-0.02, 2.0, 4.8], [-0.05, 0.78, 0.45]], E(t, 0.55, 1.2), [[hitT, 0.1, 0.5]]);
    } else if (t < 4.8) { // ===== now: pancakes
      apron.visible = true;
      sit(pal, -0.43, SOFA, SZ + 0.18, 0.28); pal.root.position.y += Math.abs(Math.sin((t - 2.4) * 9)) * 0.06 * (1 - seg(t, 3.4, 3.8));
      kneel(bro, 0.2, -0.35, -0.55); bro.joints.torso.rotation.x = 0.04; bro.joints.head.rotation.z = -0.12;
      const give = E(t, 2.4, 3.3), pp = V(0.04, 0.9, 0.06).lerp(V(-0.23, 0.74, -0.18), give);
      plate.visible = true; plate.position.copy(pp);
      arms(bro, pp.clone().add(V(0.24, -0.04, -0.05)), pp.clone().add(V(-0.24, -0.04, 0.05)));
      arms(pal, V(-0.15, 0.82, -0.25).lerp(V(-0.1, 0.72, -0.1), give), V(-0.75, 0.82, -0.25).lerp(V(-0.6, 0.72, -0.25), give));
      bro.setFace('happy'); mood(t, t < 3.5 ? 'joy' : 'love'); love(t, 3.5, V(-0.4, 1.55, -0.3));
      cam(t, [[0.05, 1.85, 4.6], [-0.1, 1.08, -0.35]], [[-0.06, 1.75, 4.05], [-0.14, 1.06, -0.4]], E(t, 2.4, 4.8));
    } else if (t < 7.2) { // ===== before: the airplane spin
      champ();
      const u = t - 4.8, yaw = Math.sin(u * 5.2) * 0.85, bx = -0.12 + Math.sin(u * 5.2) * 0.07;
      stand(bro, bx, 0.25, yaw * 0.55); bro.joints.leftLeg.rotation.z = 0.16; bro.joints.rightLeg.rotation.z = -0.16;
      const c = V(bx, 2.22 + Math.sin(u * 10.4) * 0.04, 0.33);
      stand(pal, 0, 0); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, Math.PI / 2))); pal.root.quaternion.copy(q); pal.root.position.copy(c).sub(V(0, 2.7 * K(pal), 0).applyQuaternion(q)); if (pal.contactShadow) pal.contactShadow.visible = false;
      arms(bro, c.clone().add(V(0.34 * Math.cos(yaw), -0.14, -0.34 * Math.sin(yaw))), c.clone().add(V(-0.34 * Math.cos(yaw), -0.14, 0.34 * Math.sin(yaw))));
      const J = pal.joints; J.leftArm.rotation.z = 1.9 + Math.sin(t * 17) * 0.4; J.rightArm.rotation.z = -1.9 + Math.sin(t * 17) * 0.4; J.leftLeg.rotation.x = Math.sin(t * 15) * 0.45; J.rightLeg.rotation.x = -Math.sin(t * 15) * 0.45; J.head.rotation.z = -0.45;
      bro.setFace('joy'); mood(t, t < 6.2 ? 'scream' : 'dizzy');
      cam(t, [[0, 1.9, 6.7], [-0.05, 1.72, 0.25]], [[0.05, 1.85, 6.15], [-0.08, 1.72, 0.25]], E(t, 4.8, 7.2));
    } else if (t < 9.6) { // ===== now: tucked in
      apron.visible = true;
      const u = E(t, 7.2, 8.1);
      sit(pal, -0.4, SOFA, SZ + 0.14, 0.18); pal.joints.head.rotation.z = 0.14 * E(t, 8.2, 8.8);
      blanket.visible = true; blanket.position.set(-0.37, lerp(0.5, 0.73, u), lerp(0.1, -0.48, u));
      raise(pal, 0.15);
      kneel(bro, 0.2, -0.4, -0.6); bro.joints.head.rotation.z = -0.15;
      const tuck = t > 8.3 ? Math.abs(Math.sin((t - 8.3) * 6)) * 0.05 : 0;
      arms(bro, blanket.position.clone().add(V(0.42, -0.14 + tuck, 0.26)), blanket.position.clone().add(V(0.36, 0.2 + tuck, 0.04)));
      bro.setFace('happy'); mood(t, t < 8.2 ? 'happy' : 'sleep'); if (t >= 8.2) pal.setFace(talkFace('love', lips(t)));
      cam(t, [[-0.02, 1.75, 4.5], [-0.14, 1.12, -0.5]], [[-0.1, 1.7, 3.9], [-0.2, 1.1, -0.55]], E(t, 7.2, 9.6));
    } else if (t < 12.0) { // ===== before: the noogie
      champ();
      const rub = Math.sin(t * 30);
      kneel(bro, 0.2, 0.15, -0.3); bro.joints.head.rotation.z = 0.1 + rub * 0.03;
      // his hand stays where the arm reaches; little me stands exactly under it
      const h = H.reach(bro, 'right', V(-0.62 + rub * 0.04, 0.98, 0.62)); bro.joints.leftArm.rotation.set(0, 0, 2.5 + Math.sin(t * 9) * 0.2);
      kneel(pal, h.x + rub * 0.012, h.z - 0.07, 0.25 + rub * 0.05); pal.root.rotation.z = rub * 0.02; pal.hat.visible = false;
      pal.root.position.y = Math.min(pal.root.position.y, h.y - 0.08 - 5.32 * K(pal));
      const J = pal.joints; J.leftArm.rotation.z = 1.2 + Math.sin(t * 13) * 0.4; J.rightArm.rotation.z = -1.5 - Math.sin(t * 13) * 0.5; J.head.rotation.z = rub * 0.04;
      loose.visible = true; loose.scale.setScalar(K(pal) * 0.95); { const u = seg(t, 9.6, 10.15); loose.position.set(lerp(-0.25, -0.7, u), lerp(1.25, 0.05, u) + Math.sin(Math.PI * u) * 0.4, lerp(0.5, 0.75, u)); loose.rotation.set(u * 6.283, 0, 0.12); }
      bro.setFace('grin'); mood(t, t < 11.0 ? 'cry' : 'angry');
      cam(t, [[-0.1, 1.75, 4.9], [-0.15, 1.0, 0.35]], [[-0.15, 1.65, 4.3], [-0.2, 1.02, 0.4]], E(t, 9.6, 12.0));
    } else if (t < 15.0) { // ===== now: he feeds me, then Hussly lifts the hammer
      apron.visible = true;
      sit(pal, -0.28, SOFA, SZ + 0.16, 0.25);
      kneel(bro, 0.38, -0.45, -0.75); bro.joints.head.rotation.z = -0.1;
      const m = H.mouthOf(pal), feed = E(t, 12.85, 13.1) * (1 - E(t, 13.2, 13.4));
      const tip = V(m.x + 0.34, m.y - 0.3, m.z + 0.24).lerp(V(m.x + 0.05, m.y - 0.02, m.z + 0.08), feed);
      // the arm stays low (seen end-on it looked cut off): only the fork rises to the mouth
      const hold = V(m.x + 0.54, m.y - 0.44, m.z + 0.28), hb = H.reach(bro, 'right', hold.lerp(V(m.x + 0.4, m.y - 0.3, m.z + 0.22), feed));
      fork.visible = true; fork.position.copy(tip); fork.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(hb).normalize()); fork.children[0].scale.y = tip.distanceTo(hb) / 0.34; fork.children[0].position.y = -tip.distanceTo(hb) / 2; bite.visible = t < 13.2;
      fork.children[2].visible = t < 13.2;
      plate.visible = true; plate.position.set(-0.68, SOFA + 0.03, SZ + 0.28); bro.joints.leftArm.rotation.z = 0.2;
      bro.setFace('happy'); mood(t, t < 13.2 ? 'happy' : 'love'); love(t, 13.25, V(-0.25, 1.6, -0.35));
      if (t >= 14.1) bro.root.visible = pal.root.visible = plate.visible = fork.visible = false; // close-up on Hussly and the bell
      if (t < 14.1) cam(t, [[-0.08, 1.75, 4.4], [-0.12, 1.12, -0.5]], [[-0.14, 1.7, 3.9], [-0.18, 1.12, -0.55]], E(t, 12.0, 14.1));
      else cam(t, [[0.15, 1.7, 3.7], [0.62, 0.92, -0.28]], [[0.25, 1.6, 3.2], [0.62, 0.93, -0.28]], E(t, 14.1, 15.0));
    } else if (t < 15.5) { // ===== DING
      apron.visible = true; sit(pal, -0.28, SOFA, SZ + 0.16, 0.25); kneel(bro, 0.38, -0.45, -0.75); plate.visible = true; plate.position.set(-0.68, SOFA + 0.03, SZ + 0.28); bro.setFace('happy'); mood(t, 'love'); bro.root.visible = pal.root.visible = plate.visible = false;
      cam(t, [[0.25, 1.6, 3.2], [0.62, 0.93, -0.28]], [[0.28, 1.6, 3.05], [0.62, 0.93, -0.28]], E(t, 15.0, 15.5), [[15.0, 0.06, 0.4]]);
    } else if (t < 17.2) { // ===== the champion wakes up
      champ();
      const rise = E(t, 16.15, 16.55), hop = Math.sin(Math.PI * seg(t, 16.15, 16.55)) * 0.18;
      sit(pal, lerp(-0.28, -0.5, E(t, 15.9, 16.4)), SOFA, SZ + 0.17, 0.3); raise(pal, 0.3 + 0.9 * E(t, 16.2, 16.6)); pal.joints.head.rotation.y = 0.15 * E(t, 16.3, 16.6);
      kneel(bro, lerp(0.38, 0.15, rise), lerp(-0.45, -0.35, rise), lerp(-0.75, -0.2, rise)); bro.root.position.y *= 1 - rise; bro.root.position.y += hop; for (const l of ['leftLeg', 'rightLeg']) bro.joints[l].rotation.x = 1.5 * (1 - rise);
      bro.joints.head.rotation.x = 0.16 * (1 - E(t, 15.85, 16.0)); raise(bro, lerp(0.3, 2.7, rise) + Math.sin(t * 14) * 0.15 * rise);
      bro.setFace(t < 15.85 ? 'blank' : 'evil'); mood(t, t < 15.7 ? 'happy' : t < 16.3 ? 'worried' : 'terror');
      cam(t, [[-0.05, 1.8, 4.5], [-0.14, 1.25, -0.6]], [[-0.05, 1.75, 5.8], [-0.08, 1.48, -0.6]], E(t, 16.05, 16.6));
    } else if (t < 18.0) { // ===== he jumps, Mom flies in
      champ();
      sit(pal, -0.5, SOFA, SZ + 0.18, 0.35); raise(pal, 1.3);
      const j = seg(t, 17.35, 18.0);
      stand(bro, lerp(0.15, -0.14, j), lerp(-0.35, -0.2, j), -0.2, Math.sin(Math.PI * j * 0.62) * 0.75);
      raise(bro, 2.7); bro.root.rotation.z = 0.2 * j; bro.setFace(t < 17.75 ? 'evil' : 'shock');
      const m = ease.in(seg(t, 17.45, 18.0));
      if (t > 17.45) { stand(mom, lerp(1.9, 0.52, m), lerp(0.3, 0.1, m), -0.35, lerp(0.25, 0.45, m) + Math.sin(Math.PI * m) * 0.25); mom.root.rotation.z = 0.42 * Math.min(1, m * 2); mom.joints.rightArm.rotation.z = -1.6; mom.joints.leftArm.rotation.z = 2.4; mom.setFace('angry'); }
      mood(t, t < 17.6 ? 'terror' : 'shock');
      cam(t, [[-0.05, 1.75, 5.8], [-0.08, 1.48, -0.6]], [[0, 1.85, 5.9], [0, 1.4, -0.4]], E(t, 17.2, 17.9));
    } else { // ===== Mom is the champ
      const c = V(0.02, 0.15, 0.45);
      lie(bro, c, 0.5); bro.joints.head.rotation.y = -0.7; raise(bro, 1.5); band.visible = true; bro.setFace(t < 19.4 ? 'dizzy' : 'cry');
      bro.joints.leftLeg.rotation.x = 0.5 * Math.max(0, Math.sin((t - 18) * 10)) * (1 - seg(t, 18.6, 19.4));
      const drop = ease.in(seg(t, 18.0, 18.16)), bounce = Math.sin(Math.PI * seg(t, 18.16, 18.5)) * 0.14;
      sit(mom, lerp(0.32, 0.18, drop), lerp(0.85, 0.28, drop) + bounce, 0.2, -0.2);
      // the belt flies from his waist into her hands, then up over her head
      const fly = seg(t, 18.05, 18.7), lf = E(t, 18.85, 19.3);
      const low = V(0.16, 1.02, 0.66), high = V(0.16, 1.74, 0.42), held = low.clone().lerp(high, lf);
      const bpv = t < 18.7 ? V(0.2, 0.3, 0.75).lerp(low, fly) : held.clone(); if (t < 18.7) bpv.y += Math.sin(Math.PI * fly) * 0.8;
      loosebelt.visible = true; loosebelt.position.copy(bpv); loosebelt.rotation.set(0, 0, t < 18.7 ? fly * 6.283 : Math.sin(t * 7) * 0.05 * lf); loosebelt.scale.setScalar(lerp(0.34, 0.4, lf));
      const g = t < 18.7 ? low : held; arms(mom, g.clone().add(V(0.33, -0.03, -0.06)), g.clone().add(V(-0.33, -0.03, -0.06)));
      mom.setFace(t < 18.35 ? 'angry' : talkFace('smug', lineAt(t) === MOM ? lips(t) : -1));
      sit(pal, -0.55, SOFA, SZ + 0.22, 0.4); if (t > 19.75) { raise(pal, 2.5 + Math.sin(t * 13) * 0.25); pal.root.position.y += Math.abs(Math.sin(t * 9)) * 0.1; } else raise(pal, 0.5);
      mood(t, t < 18.9 ? 'shock' : 'joy');
      du = 1 - seg(t, 18.2, 18.9); dp = V(0.05, 0.08, 0.55); bt = t - 18.0; bp = V(0.15, 0.6, 0.6); sp = t > 19.25 ? 1 : 0; spP = V(0.16, 1.74, 0.58);
      cushFly(t);
      cam(t, [[0, 1.85, 5.9], [0, 1.25, -0.2]], [[0, 2.05, 6.0], [-0.04, 1.1, 0]], E(t, 18.1, 19.2), [[18.0, 0.13, 0.6]]);
    }
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
    dust.update(t * 2.5, dp.x, dp.y, dp.z, du, 0.3, 0.8, 0.28);
    stars.update(t, spP.x, spP.y, spP.z, 0.56, sp * 0.6);
    bang.burst(bt, bp.x, bp.y, bp.z, 0.8);
  }
  function cushFly(t) { cush.forEach((q, i) => { const k = Math.sin(Math.PI * seg(t, 18.0, 18.75)); q.position.y = q.home.y + k * (0.7 + i * 0.2); q.rotation.z = k * (i - 1) * 1.4; }); }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.45, 0.95], exposure: 1.04 };
}
