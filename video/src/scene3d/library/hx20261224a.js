// "Nobody overtakes the King": the giant king minces down the street, the farmer must pee. Hussly moves the toilet instead.
// Twist: the king's slow royal walk was because HE had to go, since Tuesday. Button: a giant hand asks for paper.
// 0 rule | 1 pee | 2 sneak, foot, spears | 3 king | 4 hold it | 5 don't move | 6 toilet flies, king charges | 7 Tuesday | 8 you go first | 9 squeeze, bliss, paper
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const N = 10, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 })), S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const mouth = makeMouth(timings), K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  // golden afternoon instead of the kit's night
  const L = K.night({ top: '#3d6fd0', low: '#ffd59a', fog: '#e6bd97', near: 34, far: 120 });
  scene.environmentIntensity = 0.5;
  scene.children.forEach((o) => { if (o.isHemisphereLight) { o.color.set('#d6e4ff'); o.groundColor.set('#9a7350'); o.intensity = 1.15; } });
  L.key.color.set('#ffe9c4'); L.rim.color.set('#ffc070'); L.fill.intensity = 0.55;
  const floor = K.floor({ w: 30, z0: -34, z1: 34, color: '#dcc3a0' });
  K.street({ z0: -34, z1: 34, x: 13 }); K.castle(-38);

  const std = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const put = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 2, r);

  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.92); pal.fork.visible = false;

  // the king: a titan with a red cape and ermine collar
  const G = K.titan({ scale: 0.75 }), J = G.j;
  { const red = std('#c01f33', 0.75, { side: THREE.DoubleSide, emissive: '#3a0008' });
    put(J.spine, new THREE.CylinderGeometry(1.7, 3.0, 6.6, 30, 1, true, Math.PI * 0.62, Math.PI * 0.76), red, 0, 0.1, -0.1);
    const fur = std('#d9d2c2', 1); const col = put(J.spine, new THREE.TorusGeometry(1.25, 0.27, 12, 40), fur, 0, 3.05, 0); col.rotation.x = Math.PI / 2; col.scale.set(1.25, 0.85, 1);
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; put(J.spine, new THREE.SphereGeometry(0.08, 8, 6), std('#17121c'), Math.sin(a) * 1.55, 3.08, Math.cos(a) * 1.03 + 0.24); } }

  // soldiers and townsfolk
  const steel = std('#aab3c2', 0.35, { metalness: 0.7 }), wood = std('#8a5a30'), gold = std('#e8b23a', 0.35, { metalness: 0.7 });
  const soldiers = Array.from({ length: 8 }, (_, i) => {
    const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: '#b3202c', pants: '#2b2b3a', shoe: '#20150e', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2b1a10' }, { name: 'sol' + i })); scene.add(a.root);
    const hm = new THREE.Group(); a.parts.head.add(hm); put(hm, new THREE.SphereGeometry(0.82, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), steel, 0, 0.42, 0); put(hm, new THREE.TorusGeometry(0.82, 0.07, 8, 32), gold, 0, 0.43, 0).rotation.x = Math.PI / 2; put(hm, new THREE.ConeGeometry(0.2, 0.8, 10), std('#e02a3a'), 0, 1.55, 0);
    const sp = new THREE.Group(); put(sp, new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), wood); put(sp, new THREE.ConeGeometry(0.14, 0.5, 8), steel, 0, 1.5, 0); scene.add(sp); a.spear = sp; return a;
  });
  const cloth = ['#2f8f8a', '#e0a030', '#3f7fd0', '#3da564', '#8a58c8', '#e8dcc0'];
  const folk = Array.from({ length: 10 }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][(i + 1) % 4], shirt: cloth[i % 6], pants: ['#33405e', '#4a3a2a', '#2c3b52'][i % 3], shoe: '#3a2618', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); return a; });

  // THE royal toilet: a house-size wooden outhouse with a gold moon on the door and a paper roll on a peg
  const plank = (base) => K.tex(256, 256, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(40,15,0,.55)'; g.fillRect(x, 0, 3, w); g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(x + 4, 0, 5, w); for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(60,25,5,.22)'; g.fillRect(x + 8 + ((k * 7) % 18), (x * 3 + k * 59) % w, 3, 26); } } });
  const wallM = std('#ffffff', 0.9, { map: plank('#b9783f') }), doorM = std('#ffffff', 0.85, { map: plank('#1f8f86') }), roofM = std('#8e2f3a', 0.7), dark = std('#1a0f0a', 1);
  const O = new THREE.Group(); scene.add(O); const OB = new THREE.Group(); O.add(OB);
  put(OB, rbox(5.4, 6.6, 0.3), wallM, 0, 3.3, -2.05);
  for (const s of [-1, 1]) { put(OB, rbox(0.3, 6.6, 4.4), wallM, s * 2.55, 3.3, 0); put(OB, rbox(0.82, 6.6, 0.35), wallM, s * 2.3, 3.3, 2.05); }
  put(OB, rbox(3.9, 0.75, 0.35), wallM, 0, 6.22, 2.05); put(OB, rbox(5.8, 0.4, 4.8), dark, 0, 0.15, 0);
  put(OB, new THREE.PlaneGeometry(4.8, 6.2), dark, 0, 3.3, -1.88);
  for (const s of [-1, 1]) put(OB, rbox(0.22, 6.2, 0.2), gold, s * 1.95, 3.1, 2.25); put(OB, rbox(4.1, 0.22, 0.2), gold, 0, 5.93, 2.25);
  const door = new THREE.Group(); door.position.set(-1.84, 0, 2.2); OB.add(door);
  put(door, rbox(3.68, 5.5, 0.22), doorM, 1.84, 3.05, 0);
  { const m = new THREE.Shape(); m.absarc(0, 0, 0.72, 0.6, Math.PI * 2 - 0.6, false); m.quadraticCurveTo(-0.25, 0, Math.cos(0.6) * 0.72, Math.sin(0.6) * 0.72); put(door, new THREE.ExtrudeGeometry(m, { depth: 0.1, bevelEnabled: false }), K.glow('#ffd34a', 1.15), 1.84, 4.35, 0.1); }
  put(door, new THREE.SphereGeometry(0.17, 14, 10), gold, 3.25, 2.7, 0.2);
  const roof = new THREE.Group(); O.add(roof); { const c = put(roof, new THREE.ConeGeometry(4.3, 2.3, 4), roofM, 0, 1.15, 0); c.rotation.y = Math.PI / 4; c.scale.z = 0.85; put(roof, rbox(6.2, 0.3, 5.3), gold, 0, 0, 0); put(roof, new THREE.SphereGeometry(0.38, 16, 12), gold, 0, 2.45, 0); }
  put(OB, new THREE.CylinderGeometry(0.09, 0.09, 0.55, 10), gold, 2.3, 3.0, 2.45).rotation.x = Math.PI / 2;
  const makeRoll = () => { const r = new THREE.Group(), white = std('#d9d5cc', 0.95, { emissive: '#0c0b0a' }); put(r, new THREE.CylinderGeometry(0.55, 0.55, 0.72, 30), white); for (const s of [-1, 1]) { put(r, new THREE.CircleGeometry(0.21, 20), std('#8a6238'), 0, s * 0.363, 0).rotation.x = -s * Math.PI / 2; put(r, new THREE.TorusGeometry(0.38, 0.012, 6, 30), std('#d8d2c6'), 0, s * 0.362, 0).rotation.x = Math.PI / 2; } put(r, rbox(0.06, 0.62, 0.5, 0.02), white, 0.56, -0.28, 0.2); return r; };
  const roll = makeRoll(); scene.add(roll);

  // the giant hand that asks for paper
  const hand = new THREE.Group(); scene.add(hand); { const sk = G.root.getObjectByProperty('isMesh', true).material; const fm = K.TM.skin || sk;
    put(hand, new THREE.CylinderGeometry(0.36, 0.45, 3.2, 20), fm, 0, 0, -1.9).rotation.x = Math.PI / 2; put(hand, new THREE.TorusGeometry(0.4, 0.07, 8, 28), gold, 0, 0, -0.55); put(hand, rbox(1.0, 0.36, 0.8, 0.16), fm, 0, 0, 0); }
  const fingers = [-0.36, -0.12, 0.12, 0.36].map((x) => { const f = new THREE.Group(); f.position.set(x, 0, 0.35); hand.add(f); put(f, rbox(0.21, 0.24, 0.72, 0.1), K.TM.skin, 0, 0, 0.3); return f; });
  { const th = put(hand, rbox(0.25, 0.26, 0.62, 0.11), K.TM.skin, -0.6, -0.05, 0.2); th.rotation.y = -0.6; }

  // sweat drops, dust, bliss sparkles
  const dropM = new THREE.MeshStandardMaterial({ color: '#8fd8ff', emissive: '#3aa0e0', emissiveIntensity: 0.6, roughness: 0.15 });
  const drops = () => Array.from({ length: 6 }, () => { const g = new THREE.Group(); put(g, new THREE.SphereGeometry(1, 12, 10), dropM); put(g, new THREE.ConeGeometry(0.86, 1.8, 12), dropM, 0, 1.25, 0); g.traverse((o) => { o.castShadow = false; }); scene.add(g); return g; });
  const palDrops = drops(), kingDrops = drops();
  const sweat = (list, c, rad, size, t) => list.forEach((d, i) => { const s = i % 2 ? 1 : -1, u = (t * 1.5 + i * 0.29) % 1; d.visible = true; d.position.set(c.x + s * (rad + u * rad * 0.35), c.y + rad * 0.5 - u * u * rad * 1.3 + (i % 3) * rad * 0.22, c.z + 0.2); d.rotation.z = s * (0.5 + u); d.scale.setScalar(size * Math.sin(Math.PI * Math.min(0.92, u + 0.08))); });
  const soft = K.tex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.6, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const dusts = Array.from({ length: 4 }, () => Array.from({ length: 18 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#d8b58c', transparent: true, depthWrite: false })); scene.add(s); return s; }));
  let dn = 0;
  const puff = (t, t0, x, z, R, big) => { const u = (t - t0) / 1.1; if (u < 0 || u >= 1 || dn >= dusts.length) return; dusts[dn++].forEach((s, i) => { const a = (i / 18) * 6.283, r = R * (0.35 + ease.out(u) * 0.9) * (0.8 + 0.3 * Math.sin(i * 7)); s.visible = true; s.position.set(x + Math.cos(a) * r, 0.2 + u * big * (0.6 + 0.5 * Math.sin(i * 3) ** 2), z + Math.sin(a) * r * 0.7); s.scale.setScalar(big * (0.5 + u)); s.material.opacity = 0.8 * (1 - u); }); };
  const sparks = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#ffe27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return s; });

  const rocks = K.rocks(90), trails = K.trails(14, '#ff6a5a'), crack = K.groundBolt('#ff5a4a', 4, 9), crack2 = K.groundBolt('#ffe0a0', 7, 11);
  const face = new THREE.PointLight('#fff0dc', 0, 14, 1.2), ember = new THREE.PointLight('#ff3a2a', 0, 18, 1.2), gl = new THREE.PointLight('#fff2e0', 0, 22, 1.1); scene.add(face, ember, gl);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.2, focus: 6, aperture: 0.001, desat: 0, capY: 0.79 };

  const t1 = S(1).t0, tPee = wordT(/PEE/, 1, t1 + 2.2), t2 = S(2).t0, tStomp = t2 + 2.35, tSpear = t2 + 2.95, t3 = S(3).t0, t4 = S(4).t0, t5 = S(5).t0, t6 = S(6).t0, tRip = t6 + 1.4, tLand = t6 + 4.4, tTurn = t6 + 5.5, tRun = t6 + 6.4, tShove = t6 + 7.7, t7 = S(7).t0, t8 = S(8).t0, t9 = S(9).t0, tShut = t9 + 1.55, tPop = t9 + 2.1, tDoor = t9 + 5.2, tGrab = t9 + 7.3;
  const steps = [0.45, 1.55, 2.65, 3.75];
  const kicks = [[steps[0], 0.16, 0.5], [steps[1], 0.1, 0.4], [steps[2], 0.1, 0.4], [steps[3], 0.1, 0.4], [tStomp, 0.35, 0.8], [tSpear, 0.08, 0.3], [tRip, 0.3, 1.2], [tLand, 0.6, 1.2], [tRun + 0.35, 0.22, 0.4], [tRun + 0.8, 0.22, 0.4], [tShove, 0.3, 0.6], [tShut, 0.4, 0.9], [tPop, 0.2, 0.5]];
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, Math.max(0.2, p[1] + s.y * k), p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), E = (t, a, b) => ease.inOut(seg(t, a, b));
  const still = (a, x, z, t, ry = 0, y = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); a.applyIdleBreathing(t, x * 7); if (a.contactShadow) a.contactShadow.visible = y < 0.05; };
  const hop = (t, t0, h, d) => { const u = (t - t0) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
  // the potty dance: knees together, bouncing, hands pressed in front
  const squirm = (a, t, k = 1) => { const b = Math.abs(Math.sin(t * 9)), w = Math.sin(t * 9); a.joints.leftLeg.rotation.z = (-0.25 - 0.06 * w) * k; a.joints.rightLeg.rotation.z = (0.25 - 0.06 * w) * k; a.joints.leftLeg.rotation.x = 0.18 * w * k; a.joints.rightLeg.rotation.x = -0.18 * w * k; a.root.position.y += b * 0.1 * k; a.joints.torso.rotation.x = 0.2 * k; a.joints.torso.rotation.z = 0.08 * w * k; a.joints.leftArm.rotation.set(-0.55 * k, 0, -0.5 * k); a.joints.rightArm.rotation.set(-0.55 * k, 0, 0.5 * k); };
  const flail = (a, t) => { a.joints.leftArm.rotation.set(-2.7 + Math.sin(t * 26) * 0.3, 0, 0.5); a.joints.rightArm.rotation.set(-2.7 - Math.sin(t * 26) * 0.3, 0, -0.5); a.joints.leftLeg.rotation.x = Math.sin(t * 22) * 0.4; a.joints.rightLeg.rotation.x = -Math.sin(t * 22) * 0.4; };

  // king: knees knocked together, tiny mincing steps
  function mince(x, z, ry, t, k = 1, rate = 1) {
    G.root.visible = true; G.root.scale.setScalar(0.75); G.root.position.set(x, 0, z); G.root.rotation.set(0, ry, 0); G.stand(t);
    const ph = ((t - steps[0]) / 1.1) * Math.PI * rate, s = Math.sin(ph);
    J.lLeg.rotation.set(-0.12 - Math.max(0, s) * 0.28, 0, -0.16 * k); J.rLeg.rotation.set(-0.12 - Math.max(0, -s) * 0.28, 0, 0.16 * k);
    J.lKnee.rotation.set(0.22 + Math.max(0, s) * 0.45, 0, 0.21 * k); J.rKnee.rotation.set(0.22 + Math.max(0, -s) * 0.45, 0, -0.21 * k);
    J.hips.position.y = 4.62 + Math.abs(Math.cos(ph)) * 0.08; J.hips.rotation.z = s * 0.045; J.spine.rotation.z = -s * 0.04; J.spine.rotation.x = 0.07;
    J.lArm.rotation.set(-0.3, 0, 0.3); J.rArm.rotation.set(-0.3, 0, -0.3); J.lFore.rotation.x = J.rFore.rotation.x = -0.7;
  }
  const kingHead = () => { G.root.updateMatrixWorld(true); return J.head.localToWorld(V(0, 0.65, 0.2)); };
  const troops = (t, fn) => {
    soldiers.forEach((a, i) => { const s = i % 2 ? 1 : -1, r = i >> 1, x = s > 0 ? 1.2 + r * 1.35 : -0.4 - r * 1.45 - (r > 1 ? 1.2 : 0), z = -11 - (r % 2) * 1.1; still(a, x, z, t, 0); a.setFace('deadpan'); a.spear.visible = true; a.spear.position.set(x + 0.85, 1.6, z + 0.3); a.spear.rotation.set(0, 0, 0); const w = Math.sin(t * 5 + i); a.joints.leftLeg.rotation.x = w * 0.22; a.joints.rightLeg.rotation.x = -w * 0.22; a.joints.rightArm.rotation.set(-0.7, 0, -0.25); if (fn) fn(a, i, s, x, z); });
    folk.forEach((f, i) => { const s = i % 2 ? 1 : -1, r = i >> 1, x = s * (5.4 + (r % 3) * 1.1), z = -3.5 - r * 2.0; still(f, x, z, t, -s * 0.5); f.setFace(i % 3 ? 'worried' : 'deadpan'); f.joints.head.rotation.y = Math.sin(t * 1.3 + i) * 0.15; });
  };

  // outhouse placement
  const HOME = [0, 0, 24], DEST = [-3.0, 0, -6.0];
  function outhouse(t) {
    O.visible = true; let p = HOME, ry = Math.PI, tilt = 0, y = 0, lift = 0;
    if (t >= tRip && t < tLand) {
      const u = seg(t, tRip, tLand), rise = ease.out(clamp01(u / 0.35)), trav = ease.inOut(clamp01((u - 0.2) / 0.8)), drop = Math.pow(clamp01((u - 0.72) / 0.28), 2);
      p = [lerp(HOME[0], DEST[0], trav), 0, lerp(HOME[2], DEST[2], trav)]; y = rise * 8.5 + trav * 4 * (1 - trav) * 2.5 - drop * 8.5; ry = lerp(Math.PI, Math.PI * 2, trav); tilt = Math.sin(u * 11) * 0.09 * (1 - drop); lift = 1;
    } else if (t >= tLand) { p = DEST; ry = 0; y = hop(t, tLand, 0.6, 0.35); }
    O.position.set(p[0], Math.max(0, y), p[2]); O.rotation.set(0, ry, tilt);
    const sq = t > tLand ? spring(t, tLand, 3.5, 6) * 0.08 : 0; OB.scale.set(1 + sq, 1 - sq, 1 + sq); roof.position.set(0, 6.7 - sq * 6 + hop(t, tLand + 0.04, 1.2, 0.45), 0); roof.rotation.set(0, 0, 0); door.rotation.y = 0;
    return lift;
  }
  const onPeg = () => { O.updateMatrixWorld(true); roll.position.copy(OB.localToWorld(V(2.3, 3.0, 2.75))); roll.rotation.set(Math.PI / 2, 0, 0); };
  const rollDown = (t) => { const u = seg(t, tLand + 0.05, tLand + 0.95), a = V(DEST[0] + 2.3, 3.0, DEST[2] + 2.75), b = V(-1.55, 0.37, -1.7); roll.position.lerpVectors(a, b, u); roll.position.y = u < 0.6 ? lerp(3.0, 0.37, Math.pow(u / 0.6, 2)) : 0.37 + Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.6; roll.rotation.set(u * 8, 0, u < 1 ? u * 3 : 0); if (u >= 1) roll.rotation.set(0, 0.5, 0); };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0006, capY: 0.79 });
    L.key.intensity = 2.3; L.rim.intensity = 2.2; face.intensity = ember.intensity = gl.intensity = 0;
    [G.root, hero.root, pal.root, hand].forEach((o) => { o.visible = false; });
    soldiers.forEach((a) => { a.root.visible = false; a.spear.visible = false; }); folk.forEach((f) => { f.root.visible = false; });
    [...palDrops, ...kingDrops].forEach((d) => { d.visible = false; }); dusts.forEach((d) => d.forEach((s) => { s.visible = false; })); sparks.forEach((s) => { s.visible = false; }); dn = 0;
    G.j.crown.visible = true; pal.hat.position.y = 0.5; hero.joints.head.rotation.set(0, 0, 0); roll.visible = true; roll.scale.setScalar(1);
    let power = 0, liftP = 0, hx = -3.3, hz = -4.8;
    const lifted = outhouse(t);
    if (t < tLand) onPeg(); else rollDown(t);

    if (t < t2) { // ---- 0 the royal walk / 1 the farmer
      const z = lerp(-5.2, -4.2, seg(t, 0, t2)); mince(1.15, z, -0.12, t); G.face('closed', -1, -1);
      troops(t); still(hero, -2.85, -4.7, t, 0.25);
      still(pal, -1.7, -3.7, t, 0.1); squirm(pal, t, 1); pal.setFace(t < t1 ? 'worried' : 'pain');
      steps.forEach((s, i) => puff(t, s, i % 2 ? 0.6 : 1.7, z + 0.6, 0.9, 0.7));
      if (t < t1) { const u = seg(t, 0, t1); cam(t, mix([-0.5, 1.3, 10.6], [-0.35, 1.6, 8.8], ease.out(u)), [-0.1, 4.0, -4.5], 50); face.position.set(-1.5, 3.2, 2); face.intensity = 9; gl.position.set(3, 9, 3); gl.intensity = 22; post.capY = 0.865; }
      else if (t < tPee - 0.15) { const u = seg(t, t1, tPee); cam(t, mix([-1.8, 2.25, 3.6], [-2.0, 2.15, 2.8], ease.out(u)), [-2.3, 1.15, -4.1], 37); face.position.set(-1.0, 2.4, -0.8); face.intensity = 7; sweat(palDrops, V(-1.85, 1.75, -3.6), 0.42, 0.058, t); G.root.visible = false; post.aperture = 0.0022; }
      else { const u = seg(t, tPee - 0.15, t2); G.root.visible = false; cam(t, mix([0.3, 2.4, 5.0], [0.15, 2.7, 7.0], ease.out(u)), [0, 4.1, 24], 46); gl.position.set(-3, 8, 16); gl.intensity = 30; roll.scale.setScalar(1.1); [...soldiers, ...folk].forEach((a) => { a.root.visible = false; if (a.spear) a.spear.visible = false; }); hero.root.visible = pal.root.visible = false; }
    } else if (t < t3) { // ---- 2 he tries to sneak past
      const d = t - t2, z = -4.4; mince(1.15, z, -0.12, Math.min(t, tStomp - 0.6)); G.face(t > tStomp ? 'angry' : 'closed', -1, t > tStomp ? t : -1);
      const up = E(t, tStomp - 0.65, tStomp - 0.15), dnk = Math.pow(seg(t, tStomp - 0.15, tStomp), 2);
      if (t > tStomp - 0.65) { J.rLeg.rotation.set(lerp(-0.12, -0.55, up) + 0.3 * dnk, 0, lerp(0.16, -1.05, up) + 0.5 * dnk); J.rKnee.rotation.set(lerp(0.22, 0.7, up) - 0.55 * dnk, 0, 0); J.spine.rotation.z = 0.16 * up * (1 - dnk * 0.5); }
      troops(t, (a, i, s) => { if (i > 1) return; const k = E(t, tStomp + 0.1, tSpear - 0.08), x = i === 0 ? -3.5 : 0.1; still(a, lerp(i === 0 ? -5 : 1.8, x, k), -1.9, t, i === 0 ? 0.35 : -0.35, Math.abs(Math.sin(t * 16)) * 0.1 * (1 - seg(t, tSpear - 0.2, tSpear))); a.setFace(t > tSpear ? 'angry' : 'deadpan'); const c = Math.pow(seg(t, tSpear - 0.2, tSpear), 2), sg = i === 0 ? -1 : 1; a.joints.rightArm.rotation.set(-1.4, 0, -0.3); a.joints.leftArm.rotation.set(-1.4, 0, 0.3); a.spear.position.set(lerp(a.root.position.x + 0.7, -1.7, c), lerp(1.6, 0.62, c), -1.5); a.spear.rotation.set(0, 0, sg * 1.2 * c); a.spear.visible = k > 0.02; });
      still(hero, -3.6, -5.2, t, 0.3); hero.joints.head.rotation.y = 0.25;
      const walk = seg(t, t2 + 0.2, tStomp - 0.15), back = E(t, tStomp, tStomp + 0.35); still(pal, lerp(-2.0, -1.55, walk), lerp(-5.0, -2.9, walk) - back * 0.6, t, 0.12);
      if (t < tStomp) { const w = Math.sin(t * 9); pal.joints.leftLeg.rotation.x = w * 0.6; pal.joints.rightLeg.rotation.x = -w * 0.6; pal.root.position.y = Math.abs(w) * 0.12; pal.joints.torso.rotation.x = 0.28; pal.joints.leftArm.rotation.set(-1.3 + w * 0.2, 0, -0.45); pal.joints.rightArm.rotation.set(-1.3 - w * 0.2, 0, 0.45); pal.joints.head.rotation.y = 0.45; pal.setFace('worried'); }
      else { pal.root.position.y = hop(t, tStomp, 0.55, 0.45); if (t < tStomp + 0.5) flail(pal, t); else squirm(pal, t, 0.7); pal.setFace(d < 3.3 ? 'scream' : 'panic'); }
      puff(t, tStomp, -1.0, -3.0, 1.0, 0.6);
      cam(t, mix([-2.7, 2.6, 8.8], [-2.0, 2.3, 7.6], ease.inOut(seg(t, t2, t3))), [-0.6, 2.6, -3.4], 48); face.position.set(-1.8, 3, 1.5); face.intensity = 9; gl.position.set(3, 9, 3); gl.intensity = 22;
    } else if (t < t4) { // ---- 3 "NOBODY walks ahead of ME."
      mince(1.15, -4.4, -0.12, 3.2); const m = mouth(t, 3); G.face('angry', m, t); J.head.rotation.x = -0.06 - Math.max(0, m) * 0.07; J.head.rotation.z = Math.sin(t * 5) * 0.04; J.rArm.rotation.set(-2.2, 0, -0.55); J.rFore.rotation.x = -1.2;
      troops(t); const h = kingHead(), u = seg(t, t3, t4); sweat(kingDrops, h, 0.8, 0.09, t);
      cam(t, [h.x - 0.5, h.y - 1.0, h.z + lerp(8.2, 6.8, ease.out(u))], [h.x, h.y - 0.25, h.z], 40, 0.4); gl.position.set(h.x + 2, h.y, h.z + 4); gl.intensity = 16; post.capY = 0.82;
    } else if (t < t5) { // ---- 4 "It's okay... I can HOLD it."
      const u = seg(t, t4, t5); mince(1.15, -4.4, -0.12, t); G.face('closed', -1, -1); troops(t);
      still(hero, -3.0, -4.7, t, 0.35); hero.joints.head.rotation.y = 0.35;
      still(pal, -1.8, -3.9, t, -0.1); squirm(pal, t, 0.85); const m = mouth(t, 4); pal.setFace(talkFace(t < wordT(/HOLD/, 4, t4 + 1.6) ? 'worried' : 'pain', m)); pal.joints.head.rotation.set(0.06 + Math.max(0, m) * 0.06, -0.15, Math.sin(t * 4) * 0.06);
      sweat(palDrops, V(-1.8, 1.75, -3.6), 0.42, 0.058, t);
      cam(t, mix([-1.9, 2.2, 2.6], [-2.1, 2.1, 1.8], ease.out(u)), [-2.35, 1.15, -4.2], 37); face.position.set(-1.6, 2.6, -0.8); face.intensity = 7; post.aperture = 0.0022; post.capY = 0.81;
    } else if (t < t6) { // ---- 5 "Then don't MOVE."
      const u = seg(t, t5, t6); mince(1.15, -4.4, -0.12, t); G.face('closed', -1, -1); troops(t);
      still(hero, -3.0, -4.7, t, 0.15); const m = Math.max(0, mouth(t, 5)); hero.joints.head.rotation.set(m * 0.05, lerp(0.5, 0, E(t, t5, t5 + 0.5)), 0);
      still(pal, -1.6, -4.2, t, -0.3); squirm(pal, t, 0.6); pal.setFace('worried'); hx = -3.0; hz = -4.7; power = 0.25 + 0.3 * u;
      cam(t, mix([-2.8, 1.5, -0.2], [-2.95, 1.45, -1.3], ease.inOut(u)), [-3.0, 1.38, -4.7], 34); face.position.set(-2.4, 2.4, -2.2); face.intensity = 7; ember.position.set(-4, 2, -5.6); ember.intensity = 14; post.aperture = 0.003; post.capY = 0.81;
    } else if (t < tRip) { // ---- 6a Hussly raises one hand
      const d = t - t6, k = ease.back(clamp01(d / 0.6), 1.3); mince(1.15, -4.4, -0.12, t); G.face('closed', -1, -1); troops(t);
      still(hero, -3.0, -4.7, t, 0.1); hero.joints.rightArm.rotation.set(-2.75 * k, 0, 0.1 * k); hero.joints.head.rotation.x = -0.12 * k;
      still(pal, -1.3, -4.6, t, -0.5); squirm(pal, t, 0.5); pal.setFace('shock'); hx = -3.0; hz = -4.7; power = k; liftP = k * 0.8;
      cam(t, mix([-2.5, 0.75, -0.6], [-2.7, 0.6, 0.1], ease.out(seg(t, t6, tRip))), [-3.0, 2.0, -4.7], 44); face.position.set(-2.0, 2.2, -2.2); face.intensity = 8; ember.position.set(-3, 0.6, -3.6); ember.intensity = 30 * k; post.ca = Math.max(0, 0.9 - d * 2); post.flash = Math.max(0, 0.45 - d * 3); post.impact = d > 0.12 && d < 0.21 ? 1 : 0;
    } else if (t < tRip + 1.75) { // ---- 6b at the end of the street, the royal toilet rips out of the ground
      const d = t - tRip; onPeg(); cam(t, mix([0.4, 1.3, 4.0], [0.2, 0.9, 2.0], ease.inOut(d / 1.75)), [0, Math.max(3.6, O.position.y + 2.6), O.position.z], 56);
      puff(t, tRip, 0, 23, 3.6, 3.0); gl.position.set(-3, 8, 16); gl.intensity = 26; ember.position.set(0, 1, 19); ember.intensity = 24; post.ca = Math.max(0, 0.7 - d * 1.5);
    } else if (t < tTurn) { // ---- 6c it flies over the king and lands behind him
      const zz = lerp(-4.2, -0.6, seg(t, tRip + 1.75, tLand)); mince(2.4, zz, -0.12, t); const seen = t > tRip + 1.6; G.face(seen ? 'shock' : 'closed', -1, seen ? t : -1); J.head.rotation.x = seen && t < tLand ? -0.16 : 0;
      troops(t, (a, i) => { if (t < tLand) { a.joints.head.rotation.x = -0.4; a.setFace('shock'); } else { a.root.position.y = hop(t, tLand + 0.03 * i, 0.8, 0.55); if (a.root.position.y > 0) flail(a, t + i); a.spear.position.y += a.root.position.y; a.setFace('shock'); } });
      still(hero, -5.3, -1.4, t, 0.7); hero.joints.rightArm.rotation.set(lerp(-2.75, -0.7, E(t, tLand - 0.6, tLand)), 0, 0.1); hx = -5.3; hz = -1.4; power = 1 - seg(t, tLand, tTurn) * 0.7;
      const k = E(t, tRip + 1.75, tRip + 2.5); still(pal, lerp(-0.6, 0.7, k), lerp(-3.8, -0.4, k), t, 0.15); const y = hop(t, tLand, 0.7, 0.5); pal.root.position.y = y; if (t < tLand) { pal.joints.head.rotation.x = -0.4; pal.setFace('shock'); } else if (y > 0) { flail(pal, t); pal.setFace('shock'); } else { pal.joints.leftArm.rotation.set(-2.8, 0, 0.35); pal.joints.rightArm.rotation.set(-2.8, 0, -0.35); pal.root.position.y = Math.abs(Math.sin(t * 9)) * 0.14; pal.setFace('joy'); pal.root.rotation.y = -0.2; }
      puff(t, tLand, DEST[0], DEST[2] + 1.0, 4.0, 2.2);
      cam(t, mix([-0.5, 1.8, 18.0], [-0.6, 2.0, 16.5], seg(t, tRip + 1.75, tTurn)), [-0.4, lerp(7.6, 4.0, E(t, tLand - 0.8, tLand)), -4], 52); gl.position.set(9, 8, 6); gl.intensity = 30; face.position.set(-1, 3.5, 3); face.intensity = 10; ember.position.set(O.position.x, O.position.y + 2, O.position.z + 4); ember.intensity = lifted ? 45 : 10;
      const q = t - tLand; post.impact = q >= 0 && q < 0.09 ? 1 : 0; if (q >= 0) { post.flash = Math.max(0, 0.45 - q * 3); post.ca = Math.max(0, 1 - q * 1.6); post.blur = Math.max(0, 0.6 - q * 2.5); }
    } else if (t < tRun) { // ---- 6d "...is that the toilet?"
      const d = t - tTurn, k = ease.back(clamp01(d / 0.4), 1.4); mince(2.4, -0.6, lerp(-0.12, -0.6, k), 3.2); G.face('shock', -1, t); J.head.rotation.y = -0.45 * k; J.spine.rotation.x = 0.1;
      const h = kingHead(); sweat(kingDrops, h, 0.85, 0.1, t); cam(t, [h.x - 2.0, h.y - 0.6, h.z + lerp(7.0, 4.8, ease.out(d / 0.9))], [h.x, h.y - 0.1, h.z], 38, 0.4); gl.position.set(h.x - 1, h.y + 0.5, h.z + 4); gl.intensity = 16; post.ca = Math.max(0, 0.7 - d * 2);
    } else if (t < t7) { // ---- 6e the royal stampede
      const u = E(t, tRun, tShove + 0.25), x = lerp(2.4, -3.0, u), z = lerp(-0.6, -2.4, u), turned = E(t, tShove, tShove + 0.5); mince(x, z, lerp(-1.2, 0, turned), t, 1, 3.4 * (1 - turned) + 0.6); G.root.position.y = Math.abs(Math.sin((t - tRun) * 7)) * 0.5 * (1 - turned); G.face('shock', t < tShove ? 0.8 : -1, t);
      if (t < tShove + 0.2) { J.lArm.rotation.set(0.55 + Math.sin(t * 13) * 0.3, 0, 0.35); J.rArm.rotation.set(-0.9 - Math.sin(t * 13) * 0.35, 0, -0.45); J.lFore.rotation.x = -0.35; J.spine.rotation.x = 0.28; } else { J.lArm.rotation.set(0, 0, 1.45); J.rArm.rotation.set(0, 0, -1.45); J.lFore.rotation.x = J.rFore.rotation.x = -0.2; }
      troops(t, (a, i, s) => { a.root.position.y = hop(t, tRun + 0.35 + 0.02 * i, 0.5, 0.45) + hop(t, tRun + 0.8 + 0.02 * i, 0.5, 0.45); flail(a, t + i); a.setFace('scream'); a.spear.position.y += a.root.position.y; });
      still(hero, -5.3, -1.2, t, 0.8); hero.joints.head.rotation.y = 0.2; hx = -5.3; hz = -1.2; power = 0.2;
      const hit = E(t, tShove - 0.15, tShove + 0.35); still(pal, lerp(-1.9, 0.9, hit), lerp(-1.6, 0.4, hit), t, lerp(0.7, -0.4, hit), hop(t, tShove - 0.15, 1.6, 0.65));
      if (t < tShove - 0.15) { squirm(pal, t, 0.5); pal.setFace('joy'); } else if (t < tShove + 0.5) { flail(pal, t); pal.setFace('scream'); pal.root.rotation.z = Math.sin(seg(t, tShove - 0.15, tShove + 0.5) * Math.PI * 2) * 0.3; } else { squirm(pal, t, 1); pal.setFace('pain'); }
      puff(t, tRun + 0.35, x + 1, z, 1.6, 1.3); puff(t, tRun + 0.8, x + 0.7, z, 1.6, 1.3); puff(t, tShove, x, z + 0.5, 2.0, 1.4);
      cam(t, mix([0.3, 1.3, 15.5], [-1.0, 1.6, 14.0], seg(t, tRun, t7)), [-1.2, 3.8, -3.5], 50); gl.position.set(0, 9, 5); gl.intensity = 30; face.position.set(0, 3, 4); face.intensity = 10;
    } else if (t < t8) { // ---- 7 "I've been holding it since TUESDAY!"
      mince(-3.0, -2.4, 0, t, 1.25, 4); const m = mouth(t, 7); G.face('shock', m, t); J.lArm.rotation.set(-2.3, 0, -0.45); J.rArm.rotation.set(-2.3, 0, 0.45); J.lFore.rotation.x = J.rFore.rotation.x = -1.9; J.head.rotation.x = -0.08 - Math.max(0, m) * 0.08; J.head.rotation.z = Math.sin(t * 11) * 0.07; G.root.position.y = Math.abs(Math.sin(t * 10)) * 0.12;
      const h = kingHead(), u = seg(t, t7, t8), tu = wordT(/TUESDAY/, 7, t7 + 1.1), c = E(t, tu - 0.05, tu + 0.2); sweat(kingDrops, h, 0.9, 0.11, t);
      // streaming tears
      palDrops.forEach((d, i) => { const s = i % 2 ? 1 : -1, v = (t * 2.2 + i * 0.17) % 1; d.visible = true; d.position.set(h.x + s * (0.28 + v * 0.35), h.y - 0.05 - v * 0.8, h.z + 0.5); d.rotation.z = 0; d.scale.setScalar(0.09); });
      cam(t, [h.x + 0.3, h.y - 1.0, h.z + lerp(lerp(7.6, 7.0, u), 5.4, c)], [h.x, h.y - 0.25, h.z], 40, 0.4); gl.position.set(h.x + 2.2, h.y, h.z + 4.5); gl.intensity = 16; post.capY = 0.83; post.ca = c * Math.max(0, 0.8 - (t - tu) * 2);
    } else if (t < t9) { // ---- 8 "Oh! Then YOU go first."
      const u = seg(t, t8, t9); mince(-3.0, -2.6, 0, t, 1.25, 3); G.face('shock', -1, t); J.lArm.rotation.set(-0.4, 0, -0.35); J.rArm.rotation.set(-0.4, 0, 0.35); J.head.rotation.x = 0.2;
      still(pal, 0.35, -0.4, t, -0.15); squirm(pal, t, 0.45); const you = wordT(/YOU/, 8, t8 + 1.1), k = E(t, you - 0.2, you + 0.15), m = mouth(t, 8); pal.joints.rightArm.rotation.set(-1.3 * k - 0.4 * (1 - k), 0, -0.9 * k + 0.5 * (1 - k)); pal.setFace(talkFace(t < you ? 'shock' : 'happy', m)); pal.joints.head.rotation.set(-0.05 + Math.max(0, m) * 0.06, -0.2 * k, 0.07);
      still(hero, 1.35, -1.3, t, -0.35); hero.joints.head.rotation.y = -0.25; hx = 1.35; hz = -1.3;
      cam(t, mix([0.6, 1.7, 5.2], [0.55, 1.65, 4.5], ease.out(u)), [0.55, 1.4, -0.6], 40); face.position.set(1.0, 2.4, 2.4); face.intensity = 7; post.aperture = 0.0025; post.capY = 0.81;
    } else if (t < tPop - 0.1) { // ---- 9a he squeezes in
      const d = t - t9, go = E(t, t9 + 0.55, tShut - 0.08); const x = -3.0, z = lerp(-2.6, -6.4, go);
      mince(x, z, 0, t, 1, 3); G.face(d < 0.6 ? 'shock' : 'closed', d < 0.4 ? 0.9 : -1, -1); J.spine.rotation.x = 0.45 * E(t, t9 + 0.5, t9 + 0.9); J.head.rotation.x = 0.2; G.root.scale.set(0.75 * (1 - 0.14 * go), 0.75, 0.75);
      door.rotation.y = -1.85 * (E(t, t9 + 0.1, t9 + 0.45) - Math.pow(seg(t, tShut - 0.15, tShut), 2)); if (t >= tShut) { G.root.visible = false; door.rotation.y = 0; const w = spring(t, tShut, 6, 6) * 0.07; OB.scale.set(1 + w, 1 - w * 0.6, 1 + w); }
      still(pal, 0.3, -0.6, t, -0.8); squirm(pal, t, 0.9); pal.setFace('worried'); still(hero, 1.7, -1.3, t, -0.8); hero.joints.head.rotation.y = -0.2; hx = 1.7; hz = -1.3; troops(t);
      puff(t, tShut, DEST[0], DEST[2] + 2.8, 2.8, 1.4);
      cam(t, mix([-1.2, 2.4, 13.5], [-1.5, 2.6, 12.4], ease.inOut(seg(t, t9, tPop))), [-1.9, 3.5, -4.5], 46); gl.position.set(0, 9, 4); gl.intensity = 28; face.position.set(0.5, 3, 2.5); face.intensity = 8;
    } else if (t < tDoor) { // ---- 9b bliss: the roof sits on his head
      const d = Math.max(0, t - tPop), fly = hop(t, tPop, 2.6, 0.75); mince(-3.0, -6.0, 0, 3.2, 0, 1); G.root.position.y = lerp(-0.7, 0.55, ease.back(clamp01((t - tPop + 0.1) / 0.45), 1.6)); G.root.scale.setScalar(0.75); G.face('closed', -1, -1); J.head.rotation.x = -0.14 - 0.03 * Math.sin(t * 3); J.head.rotation.z = Math.sin(t * 2.2) * 0.1; J.crown.visible = false; J.lArm.rotation.set(0, 0, 0.1); J.rArm.rotation.set(0, 0, -0.1);
      const h = kingHead(), k = E(t, tPop, tPop + 0.5); roof.position.set(h.x - DEST[0], lerp(6.7, h.y + 0.95, k) + fly, h.z - DEST[2] - 0.2); roof.scale.setScalar(lerp(1, 0.55, k)); roof.rotation.z = 0.16 * k + Math.sin(t * 2.2) * 0.05;
      sparks.forEach((s, i) => { const u = (t * 0.45 + i * 0.137) % 1, a = i * 2.4; s.visible = d > 0.6; s.position.set(h.x + Math.cos(a) * (1.1 + u * 1.6), h.y - 1.0 + u * 3.2 + (i % 4) * 0.2, h.z + 0.8 + Math.sin(a) * 0.5); s.scale.setScalar(0.34 * Math.sin(Math.PI * u)); });
      still(pal, 0.1, -1.4, t, -0.5); squirm(pal, t, 1);
      cam(t, mix([-2.0, 4.6, 8.6], [-2.6, 5.6, 5.8], ease.inOut(seg(t, tPop, tDoor))), [-3.0, 7.6, -6], 42, 0.5); gl.position.set(-1, 10, 0); gl.intensity = 34; post.flash = Math.max(0, 0.35 - d * 2);
    } else { // ---- 9c "...paper?"
      const d = t - tDoor, x = -3.0; roof.position.set(0, 7.9, 0); roof.scale.setScalar(0.9); roof.rotation.z = 0.12;
      door.rotation.y = -1.75 * ease.back(clamp01(d / 0.45), 1.2);
      const out = ease.back(clamp01((d - 0.25) / 0.55), 1.3), got = t > tGrab, pull = E(t, tGrab + 0.25, tGrab + 0.85);
      hand.visible = d > 0.25; hand.position.set(lerp(x + 0.2, -1.45, out) - pull * 1.0, 2.5 + (got ? 0 : Math.sin(t * 13) * 0.06 * out), lerp(-6.0, -2.55, out) - pull * 1.9); hand.rotation.set(0, 0.75, got ? 0 : Math.sin(t * 9) * 0.12);
      fingers.forEach((f, i) => { f.rotation.x = got ? 0.9 : -0.15 + Math.max(0, Math.sin(t * 12 - i * 0.7)) * 0.55; });
      const pick = E(t, t9 + 6.0, t9 + 6.45), lift = E(t, t9 + 6.45, tGrab - 0.05); still(pal, -0.05, -1.55, t, -0.45); squirm(pal, t, got ? 1 : 0.6);
      pal.joints.torso.rotation.x = 0.2 + 0.6 * pick * (1 - lift); if (t > t9 + 6.0) { const a = lerp(-0.9, -1.75, lift); pal.joints.leftArm.rotation.set(a, 0, -0.25); pal.joints.rightArm.rotation.set(a, 0, lerp(0.25, -0.75, lift)); }
      if (got && t > tGrab + 0.3) { pal.joints.leftArm.rotation.set(-0.55, 0, -0.5); pal.joints.rightArm.rotation.set(-0.55, 0, 0.5); }
      pal.setFace(t < t9 + 6.0 ? (d < 0.9 ? 'shock' : 'pain') : got && t > tGrab + 0.3 ? 'pain' : 'worried');
      // the roll: from the ground into his hands, then into the king's
      const held = V(lerp(-0.7, -0.95, lift), lerp(lerp(0.75, 1.0, pick), 2.3, lift), -1.55); if (t > t9 + 6.0) { roll.position.lerpVectors(V(-1.55, 0.37, -1.7), held, pick); if (pick >= 1) roll.position.copy(held); roll.rotation.set(0, 0.5, 0); }
      if (got) { const g = V(hand.position.x + 0.45, hand.position.y + 0.1, hand.position.z + 0.45); roll.position.lerpVectors(held, g, E(t, tGrab, tGrab + 0.12)); roll.scale.setScalar(1 - 0.0 * pull); }
      sweat(palDrops, V(pal.root.position.x, 1.75, pal.root.position.z + 0.3), 0.42, 0.058, t);
      cam(t, mix([0.4, 2.0, 6.8], [0.1, 2.0, 5.9], ease.inOut(seg(t, tDoor, S(9).t1 + 0.5))), [-0.95, 1.9, -2.3], 39); gl.position.set(1, 6, 2); gl.intensity = 10; face.position.set(0.8, 2.6, 1.5); face.intensity = 4.5;
    }
    if (t < tPop - 0.1 || t >= tDoor) { if (t < tDoor) roof.scale.setScalar(1); }
    floor.lift(t, hx, hz, liftP, 1.4); rocks.update(t, hx, hz, power > 0.5 ? power : 0, camera.position); trails.update(t, hx, hz, power > 0.5 ? power * 0.6 : 0, post.focus + 0.7);
    crack.update(t, t6 + 0.12, -3.0, -4.7, 1.6); if (t > tStomp - 0.1 && t < tStomp + 1.2) crack.update(t, tStomp, -1.2, -3.1, 1.1); crack2.update(t, tLand, DEST[0], DEST[2] + 2, 1.5);
    L.key.position.set(7, 16, 12); L.key.target.position.set(-1, 2, -3); L.rim.position.set(-8, 10, -14); L.rim.target.position.set(0, 3, -3);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.4, 1.0], exposure: 1.08 };
}
