// "You need level 100 to pass the gate": the aura meter reads the farmer as 2, Hussly as 1... then 99, 999, 9999, BOOM. Teal night, market gate.
// 0 rule | 1 seeds | 2 farmer steps on plate (2) | 3 gatekeeper | 4 farmer | 5 "check me" | 6 meter 1 -> rockets -> breaks (drop +3.0), galaxy, walk
// 7 gatekeeper face | 8 "polite" | 9 the meter now reads HIM (3), gate slams on him, farmer hands him seeds (4)
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500);
  const N = 10, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 }));
  const S = (i) => SEG[i];
  const mouth = makeMouth(timings);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  const L = K.night({ top: '#021412', low: '#0c5e58', fog: '#072a26' }), floor = K.floor({ w: 24, z0: -30, z1: 22, color: '#86a3a0' }); K.street({ z0: -30, z1: 22, x: 11 });
  const mk = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const stone = new THREE.MeshStandardMaterial({ color: '#4b5560', roughness: 0.85, metalness: 0.1 }), goldM = new THREE.MeshStandardMaterial({ color: '#c8963a', metalness: 0.85, roughness: 0.3, emissive: '#4a2a00', emissiveIntensity: 0.5 }), iron = new THREE.MeshStandardMaterial({ color: '#2a2e36', metalness: 0.8, roughness: 0.4 });

  // ---------- text screens ----------
  const display = (w, h, head) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, fog: false })); let last = '';
    m.set = (txt, col = '#7ffcf0', bg = '#06201f') => { const key = txt + col + bg; if (key === last) return; last = key; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = col; g.globalAlpha = 0.5; g.lineWidth = 6; g.strokeRect(8, 8, c.width - 16, c.height - 16); g.globalAlpha = 1; g.fillStyle = col; g.textAlign = 'center';
      let top = 0; if (head) { g.font = 'bold 40px Arial Black, Arial'; g.globalAlpha = 0.75; g.fillText(head, c.width / 2, 58); g.globalAlpha = 1; top = 34; }
      let fs = txt.length > 5 ? 128 : txt.length > 3 ? 168 : 210; g.font = `900 ${fs}px Impact, Arial Black, Arial`; while (g.measureText(txt).width > c.width - 70 && fs > 30) { fs -= 6; g.font = `900 ${fs}px Impact, Arial Black, Arial`; } g.textBaseline = 'middle'; g.fillText(txt, c.width / 2, c.height / 2 + top / 2 + 4); tx.needsUpdate = true; };
    return m;
  };
  // gate: two pillars, lintel with the sign, walls out to the houses, portcullis that retracts upward
  const GZ = -8, gate = new THREE.Group(); scene.add(gate);
  for (const s of [-1, 1]) { mk(new RoundedBoxGeometry(1.5, 8.4, 1.8, 2, 0.1), stone, s * 3.75, 4.2, GZ, gate); mk(new RoundedBoxGeometry(6.4, 6.2, 1.5, 2, 0.1), stone, s * 7.7, 3.1, GZ, gate); for (let i = 0; i < 4; i++) mk(new THREE.BoxGeometry(1.2, 0.7, 1.5), stone, s * (5.3 + i * 1.6), 6.55, GZ, gate); mk(new THREE.SphereGeometry(0.35, 12, 10), goldM, s * 3.75, 8.8, GZ, gate); }
  mk(new RoundedBoxGeometry(9.2, 1.8, 1.9, 2, 0.1), stone, 0, 7.5, GZ, gate); mk(new THREE.BoxGeometry(9.4, 0.18, 2.0), goldM, 0, 8.45, GZ, gate); mk(new THREE.BoxGeometry(9.4, 0.18, 2.0), goldM, 0, 6.6, GZ, gate);
  const sign = display(5.2, 1.3, ''); sign.position.set(0, 7.5, GZ + 0.96); sign.set('LEVEL 100', '#ffcf6a', '#2a1704'); gate.add(sign);
  const port = new THREE.Group(); port.position.set(0, 6.6, GZ); gate.add(port);
  for (let i = -5; i <= 5; i++) mk(new THREE.CylinderGeometry(0.09, 0.09, 6.6, 8), iron, i * 0.54, -3.3, 0, port);
  for (const y of [-1.3, -3.2, -5.2]) mk(new THREE.BoxGeometry(6.0, 0.16, 0.2), iron, 0, y, 0.1, port);
  // meter: a plate on the floor and a screen on a stand
  const PX = -1.6, PZ = 0.8, plate = new THREE.Group(); plate.position.set(PX, 0.03, PZ); scene.add(plate);
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#5ffff0').multiplyScalar(1.4), fog: false });
  mk(new THREE.CylinderGeometry(1.3, 1.4, 0.08, 40), new THREE.MeshStandardMaterial({ color: '#17302f', metalness: 0.7, roughness: 0.4 }), 0, 0, 0, plate); const ring = mk(new THREE.TorusGeometry(1.15, 0.045, 8, 48), ringM, 0, 0.06, 0, plate); ring.rotation.x = Math.PI / 2; ring.castShadow = false;
  const meter = new THREE.Group(); meter.position.set(PX, 0, PZ - 1.7); scene.add(meter);
  for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 8), iron, s * 1.4, 1.5, 0, meter);
  mk(new RoundedBoxGeometry(3.1, 1.6, 0.22, 2, 0.08), goldM, 0, 3.5, 0, meter);
  const scr = display(2.8, 1.35, 'AURA LEVEL'); scr.position.set(0, 3.5, 0.125); meter.add(scr);
  const shards = Array.from({ length: 34 }, (_, i) => { const o = mk(new THREE.BoxGeometry(0.34 + (i % 4) * 0.08, 0.2 + (i % 3) * 0.07, 0.04), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 3 ? '#8ffff4' : '#ffd36a').multiplyScalar(1.5), fog: false }), 0, 0, 0); o.castShadow = false; o.visible = false; o.v = [Math.sin(i * 2.4) * 4.2, 1.5 + (i % 5) * 1.3, 2 + Math.abs(Math.cos(i * 1.7)) * 4.5]; o.r = [Math.sin(i * 3.1) * 9, Math.cos(i * 1.3) * 9]; return o; });
  const scr2 = display(1.5, 0.9, 'LEVEL'); scr2.visible = false; scene.add(scr2);
  // market behind the gate: stalls and lanterns
  { const cols = ['#b5412e', '#2d7f9a', '#c9a02e', '#7a3f9a', '#3a8f4a']; for (let i = 0; i < 5; i++) { if (i === 2) continue; const x = -8 + i * 4, z = -13 - (i % 2) * 3; mk(new THREE.BoxGeometry(2.6, 1.0, 1.2), new THREE.MeshStandardMaterial({ color: '#5a3b22', roughness: 0.9 }), x, 0.5, z); const aw = mk(new THREE.BoxGeometry(3.0, 0.1, 1.9), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.8, side: THREE.DoubleSide }), x, 2.8, z + 0.25); aw.rotation.x = 0.28; for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 6), new THREE.MeshStandardMaterial({ color: '#3a2a1c' }), x + s * 1.4, 1.4, z + 0.8); mk(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb04a').multiplyScalar(1.8), fog: false }), x, 2.35, z + 0.5).castShadow = false; for (let k = 0; k < 4; k++) mk(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: ['#c0392b', '#e1a33a', '#6fae3c'][k % 3] }), x - 0.9 + k * 0.6, 1.15, z); }
    for (let i = 0; i < 12; i++) { const x = -9 + i * 1.65, y = 5.2 - Math.sin(Math.PI * (i / 11)) * 0.9; mk(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? '#ff9a3a' : '#ffd36a').multiplyScalar(2), fog: false }), x, y, -10.5 - (i % 3) * 0.2).castShadow = false; } }
  const mkt = new THREE.PointLight('#ffb35a', 20, 18, 1.4); mkt.position.set(0, 3.2, -11); scene.add(mkt);

  // ---------- cast ----------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9);
  const packet = new THREE.Group(); mk(new THREE.BoxGeometry(0.55, 0.75, 0.1), new THREE.MeshStandardMaterial({ color: '#e8dcb8', roughness: 0.8 }), 0, 0, 0, packet); mk(new THREE.BoxGeometry(0.4, 0.3, 0.12), new THREE.MeshStandardMaterial({ color: '#3f9a4a' }), 0, 0.08, 0, packet); packet.scale.setScalar(2.2); scene.add(packet);
  const cloth = ['#7d2233', '#2f5b8f', '#2d6b46', '#8a5a22', '#5c3b86', '#b9b2a4'];
  const folk = Array.from({ length: 10 }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i % 6], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); const s = i % 2 ? 1 : -1; return { a, s, x: s * (3.6 + ((i * 37) % 5) * 0.55), z: 5 - Math.floor(i / 2) * 1.9 }; });
  // the gatekeeper: a big armoured guard (avatar, scaled up)
  const gk = K.fabric(avatarKit.createAvatar({ skin: '#a8703c', shirt: '#2c2a44', pants: '#1c1a2a', shoe: '#14121c', shirtStyle: 'tee', longSleeve: true, hair: 'short', hairColor: '#111' }, { name: 'gatekeeper' })); gk.root.scale.setScalar(2.8); scene.add(gk.root);
  { const P = gk.parts, plateM = new THREE.MeshStandardMaterial({ color: '#2d3140', metalness: 0.85, roughness: 0.3 });
    mk(new RoundedBoxGeometry(2.3, 1.7, 1.3, 3, 0.2), plateM, 0, 0.15, 0, P.torso); mk(new THREE.BoxGeometry(2.35, 0.14, 1.35), goldM, 0, -0.62, 0, P.torso); mk(new THREE.BoxGeometry(0.5, 1.3, 0.1), goldM, 0, 0.2, 0.68, P.torso);
    for (const k of ['leftArm', 'rightArm']) mk(new THREE.SphereGeometry(0.72, 16, 12), plateM, 0, 0.55, 0, P[k]).scale.set(1, 0.7, 1);
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.78, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), plateM); hm.position.set(0, 0.16, 0); hm.castShadow = true; P.head.add(hm); mk(new THREE.TorusGeometry(0.78, 0.07, 8, 28), goldM, 0, 0.16, 0, P.head).rotation.x = Math.PI / 2; mk(new THREE.BoxGeometry(0.14, 0.4, 1.0), goldM, 0, 0.95, 0, P.head);
    const cape = mk(new THREE.BoxGeometry(2.2, 3.2, 0.08), new THREE.MeshStandardMaterial({ color: '#6a1f2e', roughness: 0.8 }), 0, -1.2, -0.7, P.torso); cape.rotation.x = 0.1;
    const staff = new THREE.Group(); mk(new THREE.CylinderGeometry(0.1, 0.1, 7.5, 8), new THREE.MeshStandardMaterial({ color: '#3a2a1c' }), 0, 0, 0, staff); mk(new THREE.OctahedronGeometry(0.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcf6a').multiplyScalar(2) }), 0, 3.9, 0, staff); staff.position.set(2.1, 3.7, 0.6); gk.root.add(staff); }
  gk.root.scale.setScalar(2.8);

  const rocks = K.rocks(170), trails = K.trails(18, '#c4fff4'), motes = K.motes(280, '#bfffe8'), gal = K.galaxy({ pos: [0, 24, -34], r: 15 }), crack = K.groundBolt('#8ffff0', 6, 10);
  const sky = K.bolts([[[-24, 15, -34], [24, 19, -36], 0.09], [[-20, 27, -36], [-2, 14, -34]], [[20, 28, -36], [4, 13, -34]]], '#c8fff4');
  const hl = new THREE.PointLight('#cfffee', 0, 10, 1.5), face = new THREE.PointLight('#fff0e0', 0, 7, 1.4), ember = new THREE.PointLight('#ff7a2a', 0, 16, 1.3), gkL = new THREE.PointLight('#ffd9b0', 0, 12, 1.3); scene.add(hl, face, ember, gkL);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.4, focus: 6, aperture: 0.001, desat: 0, capY: 0.79 };

  // ---------- timeline ----------
  const t0s = (i) => S(i).t0, tFarm = t0s(2) + 1.5, tStep = t0s(2) + 2.4, t6 = t0s(6), tPlate = t6 + 0.3, tRamp = t6 + 2.0, tDrop = t6 + 3.0, tGal = t6 + 5.0, tUp = t6 + 5.8, tWalk = t6 + 7.2, tEnd = t0s(9), tSlam = tEnd + 4.2, tPass = tEnd + 5.4;
  const kicks = [[tFarm, 0.06, 0.4], [tStep, 0.2, 0.8], [tPlate, 0.1, 0.5], [tRamp, 0.08, 1.0], [tDrop, 0.5, 1.6], [tUp, 0.12, 1.6], [tSlam, 0.45, 1.1]];
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const easeIn = (u) => u * u * u;
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const walk = (a, x, z, t, sp = 1.3, ry = Math.PI, sc = 1) => { a.resetPose(); a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.applyWalkCycle(0, { amplitude: 0.4, distanceMeters: t * sp / sc, lean: 0.02 }); };
  const still = (a, x, z, t, ry = 0) => { a.resetPose(); a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.applyIdleBreathing(t, x * 7); };
  const shy = (t, i, ex = 'worried') => { const J = pal.joints; J.head.rotation.set(0.1, Math.sin(t * 2.6) * 0.16, 0.08); J.torso.rotation.x = 0.06; J.leftArm.rotation.set(-0.5 + Math.sin(t * 8) * 0.04, 0, -0.3); J.rightArm.rotation.set(-0.5 - Math.sin(t * 8) * 0.04, 0, 0.3); pal.setFace(talkFace(ex, mouth(t, i))); };
  const talkHead = (a, t, i) => { const m = mouth(t, i); a.joints.head.rotation.x = Math.max(0, m) * 0.05; a.joints.head.rotation.y = Math.sin(t * 1.7) * 0.05; };
  const fmt = (v) => (v >= 1000 ? Math.floor(v).toString().replace(/\B(?=(\d{3})+$)/g, ',') : String(Math.floor(v)));
  const GKH = 4.9; // face height of the gatekeeper

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0008, capY: 0.79 });
    L.sky.uniforms.dark.value = 0; L.key.intensity = 1.7; L.rim.intensity = 2.6; hl.intensity = 0; face.intensity = 0; ember.intensity = 0; gkL.intensity = 0; packet.visible = false; scr2.visible = false;
    pal.hat.visible = true; pal.setFace('worried'); gk.setFace('angry');
    let hx = 0, hz = PZ, power = 0, galU = 0, boltU = 0, liftP = 0, crowd = 1, up = 0, hover = 0, fear = 0;
    const dd = t - t6;
    // ---- meter reading
    let txt = '--', col = '#7ffcf0', bg = '#06201f';
    if (t >= tFarm && t < t0s(5) + 0.9) { txt = '2'; col = '#ffb04a'; bg = '#2a1704'; } else if (t >= tPlate && t < tRamp) { txt = '1'; col = '#ff8a7a'; bg = '#2a0e0a'; } else if (t >= tRamp && t < tDrop) { const u = clamp01((t - tRamp) / (tDrop - tRamp)); txt = fmt(Math.pow(10, 0.02 + 4.6 * Math.pow(u, 1.6))); col = u > 0.7 ? '#ffffff' : '#9ffff6'; bg = u > 0.7 ? '#401818' : '#06201f'; }
    scr.set(txt, col, bg); meter.visible = t < tDrop; plate.visible = true; ring.material.color.set(t >= tRamp ? '#ffd36a' : '#5ffff0').multiplyScalar(1.4);
    // gate
    const gup = t < tUp ? 0 : t < tSlam - 0.25 ? ease.inOut(clamp01((t - tUp) / 1.8)) : 1 - easeIn(clamp01((t - tSlam + 0.25) / 0.25)); port.scale.y = 1 - 0.96 * gup;
    // shards of the meter
    shards.forEach((o, i) => { const e = t - tDrop; o.visible = e > 0 && e < 3.2; if (!o.visible) return; o.position.set(o.v[0] * e * 0.7, 3.5 + o.v[1] * e - 4.2 * e * e + 0.4, -0.9 + o.v[2] * e); o.rotation.set(o.r[0] * e, o.r[1] * e, 0); o.scale.setScalar(Math.max(0.01, 1 - e / 3.2)); });
    const gkTo = (x, z, ry, tt) => { gk.root.position.set(x, 0, z); gk.root.rotation.y = ry; };

    const GX = 1.4, GZ0 = -4.6, GZ1 = -3.5; // gatekeeper home / after his step
    if (t < t0s(1)) { // ---- 0: the rule. giant guard in front of the gate
      const u = seg(t, 0, t0s(1)); still(pal, -0.1, 3.4, t, 0.1); shy(t, 9); still(hero, -1.3, 3.4, t, -0.1); still(gk, GX, GZ0, t, 0); gk.joints.head.rotation.x = 0.2; gk.setFace('angry');
      cam(t, mix([0.6, 0.55, 11.5], [0.3, 0.9, 9.2], ease.out(u)), mix([0.3, 3.9, -3], [0.2, 3.3, -2], u), 56); face.position.set(0, 2.5, 7); face.intensity = 8; gkL.position.set(GX, 6, -1); gkL.intensity = 14; ember.position.set(0, 3, -5); ember.intensity = 14; hx = 0.3; hz = 3.4;
    } else if (t < t0s(2)) { // ---- 1: seeds
      const u = seg(t, t0s(1), t0s(2)); still(pal, -0.1, 3.4, t, 0.15); shy(t, 9); still(hero, -1.3, 3.4, t, -0.1); talkHead(hero, t, 1); still(gk, GX, GZ0, t, 0); gk.joints.head.rotation.x = 0.2;
      cam(t, mix([0.3, 1.3, 10.4], [0.6, 1.4, 8.6], ease.inOut(u)), [-0.7, 1.4, 3.4], 36); hx = 0.3; hz = 3.4; face.position.set(0.5, 2.4, 7); face.intensity = 9;
    } else if (t < t0s(3)) { // ---- 2: silence. the farmer steps on the plate, the meter says 2, the guard steps closer
      const d = t - t0s(2), w = clamp01(d / 1.5), e = ease.inOut(w), px = lerp(-0.1, PX, e), pz = lerp(3.4, PZ, e), hxx = lerp(-1.3, PX + 1.6, e), hzz = lerp(3.4, PZ + 0.6, e);
      if (d < 1.5) { walk(pal, px, pz, t, 1.6); walk(hero, hxx, hzz, t + 0.4, 1.6); } else { still(pal, PX, PZ, t, lerp(Math.PI, 0, ease.inOut(clamp01((d - 1.5) / 0.4)))); still(hero, PX + 1.6, PZ + 0.6, t, -0.15); shy(t, 9); }
      const g = clamp01((d - 1.9) / 0.9), gz = lerp(GZ0, GZ1, ease.inOut(g)); if (d < 2.0 || g >= 1) still(gk, GX, gz, t, 0); else walk(gk, GX, gz, t, 1.0, 0, 2.8); gk.joints.head.rotation.x = 0.3; gk.root.position.set(GX, 0, gz); gk.root.rotation.y = 0;
      if (d < 1.5) cam(t, mix([-6.5, 1.1, 4.6], [-5.0, 1.2, 2.2], w), [px + 0.4, 1.2, pz - 0.2], 44); else { const v = seg(t, tFarm, t0s(3)); cam(t, mix([PX - 0.6, 1.5, PZ + 4.8], [PX - 0.2, 1.9, PZ + 3.6], v), [PX + 0.6, 2.5, PZ - 2.5], 48); }
      face.position.set(PX, 2.5, PZ + 3); face.intensity = 7; hx = PX; hz = PZ; ember.position.set(1, 3, -4); ember.intensity = 12; gkL.position.set(GX, 6, -1); gkL.intensity = 14;
    } else if (t < t0s(4)) { // ---- 3: "Level TWO? Go home, farmer."
      const u = seg(t, t0s(3), t0s(4)); still(gk, GX, GZ1, t, 0); gk.joints.torso.rotation.x = 0.12; gk.joints.head.rotation.set(0.3 + Math.max(0, mouth(t, 3)) * 0.06, Math.sin(t * 1.7) * 0.05, 0); gk.setFace(talkFace('angry', mouth(t, 3)));
      still(pal, PX, PZ, t, 0); shy(t, 9); still(hero, PX + 1.6, PZ + 0.6, t, -0.15);
      cam(t, mix([GX + 1.0, 3.2, 2.8], [GX + 0.4, 3.9, 1.8], u), [GX, GKH + 0.2, GZ1], 42); gkL.position.set(GX + 1, 7, 0.5); gkL.intensity = 16; ember.position.set(-2, 3, -4); ember.intensity = 10; L.key.intensity = 1.0; hx = GX; hz = GZ1;
    } else if (t < t0s(5)) { // ---- 4: farmer talks on the plate, the 2 above him
      const u = seg(t, t0s(4), t0s(5)); still(pal, PX, PZ, t, 0.05); shy(t, 4); still(hero, PX + 1.6, PZ + 0.6, t, -0.15); still(gk, GX, GZ1, t, 0); gk.joints.head.rotation.x = 0.3; gk.joints.torso.rotation.x = 0.1;
      cam(t, mix([PX - 0.5, 1.5, PZ + 5.0], [PX - 0.2, 1.7, PZ + 4.0], u), [PX, 2.0, PZ], 42); face.position.set(PX + 0.8, 2.4, PZ + 3.5); face.intensity = 9; hx = PX; hz = PZ; post.aperture = 0.003; post.capY = 0.82;
    } else if (t < t6) { // ---- 5: "Check me instead."
      const u = seg(t, t0s(5), t6), w = ease.inOut(clamp01(u * 2.2)), HX = PX + 1.6, HZ = PZ + 0.6; still(pal, lerp(PX, PX - 1.0, w), lerp(PZ, PZ + 1.4, w), t, 0.15); shy(t, 9); still(hero, HX, HZ, t, -0.15); talkHead(hero, t, 5); hero.joints.head.rotation.y -= 0.18;
      still(gk, GX, GZ1, t, 0); gk.joints.head.rotation.x = 0.3; gk.setFace('angry');
      cam(t, mix([HX + 1.8, 1.4, HZ + 4.0], [HX + 1.3, 1.5, HZ + 3.2], u), [HX - 0.1, 1.6, HZ], 38); face.position.set(HX + 1.8, 2.4, HZ + 3.2); face.intensity = 9; hx = HX; hz = HZ;
    } else if (t < tDrop) { // ---- 6a/6b: hero steps on the plate. the meter says 1... then rockets
      const w = clamp01(dd / 0.5), e = ease.inOut(w); if (dd < 0.5) walk(hero, lerp(PX + 1.6, PX, e), lerp(PZ + 0.6, PZ, e), t, 1.2, -Math.PI / 2 * 0.9); else still(hero, PX, PZ, t, 0);
      still(pal, PX - 1.0, PZ + 1.4, t, 0.15); pal.joints.leftArm.rotation.set(-1.6, 0, -0.2); pal.joints.rightArm.rotation.set(-1.6, 0, 0.2); pal.joints.head.rotation.set(0.1, Math.sin(t * 2.6) * 0.1, 0); pal.setFace('terror');
      const lau = clamp01((dd - 0.5) / 1.3), laugh = Math.sin(t * 17) * 0.5 + 0.5; still(gk, GX, GZ1, t, 0); gk.joints.torso.rotation.x = -0.12 * lau - (t > tRamp ? 0.2 : 0); gk.joints.head.rotation.x = 0.3 - 0.5 * lau * (1 + laugh * 0.5); gk.setFace(talkFace('angry', dd > 0.5 && dd < 2 ? 0.2 + laugh * 0.7 : -1));
      const ru = clamp01((t - tRamp) / (tDrop - tRamp)); power = easeIn(ru) * 0.9; liftP = power; hx = PX; hz = PZ;
      if (dd < 1.2) cam(t, mix([PX + 0.5, 1.3, PZ + 4.6], [PX + 0.2, 1.4, PZ + 3.9], dd / 1.2), [PX, 1.6, PZ], 40);
      else if (t < tRamp) { const v = seg(t, t6 + 1.2, tRamp); cam(t, mix([PX + 0.5, 2.6, PZ + 5.2], [PX + 0.2, 3.0, PZ + 4.4], v), [PX, 3.3, PZ - 1.7], 42); }
      else { const v = (t - tRamp) / (tDrop - tRamp); cam(t, mix([PX + 0.1, 3.2, PZ + 4.2], [PX, 3.4, PZ + 1.8], easeIn(v)), [PX, 3.5, PZ - 1.7], lerp(40, 30, v), 1.0 + v * 2); post.blur = v * 0.3; post.ca = v * 0.5; }
      face.position.set(PX + 0.5, 2.4, PZ + 3.6); face.intensity = 8; if (t >= tRamp) { ember.position.set(PX, 1.5, PZ + 1.5); ember.intensity = 25 * ru; }
      post.capY = 0.82;
    } else if (t < tGal) { // ---- 6c: BOOM. hero hovers, guard blasted back, shards, stones lift
      const d = t - tDrop, k = ease.expo(clamp01(d / 0.5)); hover = ease.out(clamp01(d / 1.2)) * 0.5; power = 1; liftP = 1;
      still(hero, PX, PZ, t, 0); still(pal, PX - 1.0, PZ + 1.4, t, 0.15); pal.joints.leftArm.rotation.set(-2.9, 0, -0.2); pal.joints.rightArm.rotation.set(-2.9, 0, 0.2); pal.setFace('shock');
      still(gk, GX, lerp(GZ1, -5.9, k), t, 0); gk.joints.torso.rotation.x = -0.6 * k; gk.joints.leftArm.rotation.set(-2.5 * k, 0, -0.5); gk.joints.rightArm.rotation.set(-2.5 * k, 0, 0.5); gk.joints.head.rotation.x = -0.4 * k; gk.setFace('shock'); gk.root.position.y = 0.5 * Math.sin(Math.PI * clamp01(d / 0.9));
      post.flash = Math.max(0, 0.45 - d * 4); post.ca = Math.max(0, 1 - d * 1.6); post.blur = Math.max(0, 0.8 - d * 2.5); post.impact = d < 0.09 ? 1 : 0; ember.position.set(PX, 1.5, PZ + 1.5); ember.intensity = 40 * Math.max(0, 1 - d * 0.8);
      if (d < 0.8) cam(t, mix([PX + 0.3, 1.2, PZ + 4.6], [PX + 0.6, 1.0, PZ + 7.2], ease.out(d / 0.8)), [PX + 0.3, 2.4, PZ - 1.6], 52); else cam(t, mix([PX + 0.6, 1.0, PZ + 7.2], [PX + 1.8, 2.4, PZ + 11.5], ease.out((d - 0.8) / 1.2)), [0, 2.6, -1.5], 56);
      hx = PX; hz = PZ; face.position.set(PX + 1.2, 2.2, PZ + 3); face.intensity = 7; L.key.intensity = 1.2;
    } else if (t < tWalk) { // ---- 6d: the sky opens over the market
      const v = t - tGal; galU = clamp01(v / 0.9); boltU = v < 1 ? 1 : 0.55 + 0.45 * Math.sin(t * 9); L.sky.uniforms.dark.value = 0.8; post.desat = 0.5; power = 0.85; liftP = 0.8; hover = 0.5; crowd = 0.5;
      still(hero, PX, PZ, t, 0); hero.joints.head.rotation.x = -0.25; still(pal, PX - 1.0, PZ + 1.4, t, 0.15); pal.joints.leftArm.rotation.set(-2.9, 0, -0.2); pal.joints.rightArm.rotation.set(-2.9, 0, 0.2); pal.setFace('shock');
      still(gk, 1.2, -5.9, t, 0); gk.joints.torso.rotation.x = -0.4; gk.setFace('shock'); gk.joints.leftArm.rotation.set(-1.0, 0, -0.5); gk.joints.rightArm.rotation.set(-1.0, 0, 0.5);
      cam(t, [lerp(PX + 0.8, PX - 0.3, v / 2.2), 0.55, lerp(PZ + 5.6, PZ + 6.6, v / 2.2)], [PX + 0.8, lerp(8.0, 15.0, ease.out(v / 2.2)), -8], 66); hl.position.set(0, 5, -3); hl.intensity = 14 * galU; hx = PX; hz = PZ; post.flash = Math.max(0, 0.22 - v * 2);
    } else if (t < t0s(7)) { // ---- 6e: they walk to the gate, which rises
      const v = t - tWalk, z = PZ - v * 0.95 + (t < tWalk + 0.3 ? 0 : 0); hover = 0.5 * (1 - ease.out(clamp01(v / 0.6))); power = 0.7; liftP = 0.5; hz = z;
      const sx = ease.inOut(clamp01(v / 1.6)); walk(pal, lerp(PX - 0.6, -0.8, sx), z + 0.2, t, 1.1); walk(hero, lerp(PX + 0.4, 0.8, sx), z, t + 0.5, 1.1); hero.root.position.y = hover;
      still(gk, 2.6, -5.8, t, -0.3); gk.joints.torso.rotation.set(0.1, 0, 0.15); gk.joints.leftArm.rotation.set(-0.5, 0, -0.5); gk.joints.rightArm.rotation.set(-0.5, 0, 0.5); gk.setFace('worried'); gkTo(2.6, -5.8, -0.3);
      const u = ease.inOut(v / 3.0); cam(t, mix([-1.0, 0.8, z + 8.4], [0.1, 1.2, z + 6.6], u), mix([0.5, 2.8, z - 4], [0.3, 2.4, z - 2], u), 56); hl.position.set(0.5, 3, z - 2); hl.intensity = 5; ember.position.set(0, 3, -5); ember.intensity = 16; L.sky.uniforms.dark.value = 0.5 * (1 - u); galU = 1 - u * 0.5; boltU = 0.4; hx = 0; crowd = 0.7;
    } else if (t < t0s(8)) { // ---- 7: "The meter must be BROKEN."
      const u = seg(t, t0s(7), t0s(8)); const sh = mouth(t, 7); still(gk, 2.4, -5.8, t, 0); gk.joints.torso.rotation.x = 0.05; gk.joints.head.rotation.set(0.15 + Math.max(0, sh) * 0.05, Math.sin(t * 2) * 0.08, Math.sin(t * 23) * 0.02); gk.setFace(talkFace('shock', sh)); gkTo(2.4, -5.8, 0);
      still(hero, 0.6, -3.0, t, Math.PI); still(pal, -0.9, -3.0, t, Math.PI);
      cam(t, mix([0.9, 3.8, 0.4], [1.1, 4.0, -0.4], u), [2.4, GKH, -5.8], 38, 0.6); gkL.position.set(3.4, 6.5, 0.5); gkL.intensity = 8; ember.position.set(-1, 3, -4); ember.intensity = 14; L.key.intensity = 1.0; post.capY = 0.83; hx = 2.4; hz = -5.8; crowd = 0;
    } else if (t < tEnd) { // ---- 8: "He was just being polite."
      const u = seg(t, t0s(8), tEnd); still(pal, -0.4, -2.2, t, 0.1); pal.joints.head.set?.call; shy(t, 8, 'happy'); pal.joints.leftArm.rotation.set(-0.3, 0, -0.1); still(hero, 1.0, -2.4, t, -0.2); still(gk, 2.8, -5.8, t, 0); gk.joints.torso.rotation.x = 0.1; gk.setFace('worried'); gkTo(2.8, -5.8, 0.15);
      up = 1; cam(t, mix([0.7, 1.3, 2.9], [0.3, 1.35, 2.1], u), [-0.2, 1.3, -2.2], 38); hx = 0; hz = -2.4; face.position.set(0.5, 2.3, 0.8); face.intensity = 9; post.aperture = 0.003; post.capY = 0.82; crowd = 0.6;
    } else { // ---- 9: the meter now reads HIM. the gate shuts on him. the farmer hands him seeds
      const d = t - tEnd, wz = lerp(-3.2, -9.6, ease.inOut(clamp01(d / 4.0)));
      const g = clamp01((d - 1.8) / 2.2), gz = lerp(-5.8, -7.0, ease.inOut(g)), gx = lerp(2.8, 1.0, ease.inOut(g));
      if (d < 4.2) { walk(pal, -0.8, wz, t, 1.0); walk(hero, 0.8, wz + 0.2, t + 0.5, 1.0); } else { const f = ease.inOut(clamp01((d - 4.2) / 0.9)); still(pal, lerp(-0.8, 1.0, f), lerp(-9.6, -8.7, f), t, lerp(Math.PI, 0, ease.inOut(clamp01((d - 4.2) / 0.5)))); still(hero, -0.9, -9.5, t, 0.2); }
      if (d >= 4.2) { shy(t, 9, d > 5.4 ? 'happy' : 'worried'); const rz = clamp01((d - 4.9) / 0.5) * (1 - clamp01((d - 6.8) / 0.5)); pal.joints.rightArm.rotation.set(-1.45 * rz - 0.5 * (1 - rz), 0, 0.3 * (1 - rz)); }
      if (d < 1.8) { still(gk, 2.8, -5.8, t, 0); gk.joints.head.rotation.x = 0.2; } else if (d < 4.2) { walk(gk, gx, gz, t, 1.2, Math.PI, 2.8); } else still(gk, gx, gz, t, Math.PI);
      gk.root.position.set(d < 1.8 ? 2.8 : gx, 0, d < 1.8 ? -5.8 : gz); gk.root.rotation.y = d < 1.8 ? 0 : Math.PI;
      if (d >= 4.2) { gk.joints.head.rotation.x = 0.35; gk.joints.leftArm.rotation.set(-0.9, 0, 0); gk.joints.rightArm.rotation.set(-1.5 * clamp01((d - 5.0) / 0.4), 0, 0.2); }
      gk.setFace(d < 0.7 ? 'shock' : d < 5.4 ? 'worried' : 'happy');
      up = 1; hz = wz; hx = 0; crowd = 0.6;
      const hxz = [gk.root.position.x, 7.3 + Math.sin(t * 2.4) * 0.08, gk.root.position.z]; const lvl = d >= tPass - tEnd + 0.5 ? '4' : '3'; scr2.visible = d >= 0.5; const pu = ease.back(clamp01((d - 0.5) / 0.35)); scr2.position.set(hxz[0], hxz[1], hxz[2] + 0.3); scr2.scale.setScalar(Math.max(0.01, pu) * 2.0); scr2.rotation.y = d < 1.8 ? 0 : Math.PI; scr2.set(lvl, lvl === '4' ? '#9dff9a' : '#ff8a7a', lvl === '4' ? '#082a0c' : '#2a0e0a');
      if (d >= 5.0) { const k = clamp01((d - 5.0) / 0.9); packet.visible = true; packet.position.set(lerp(1.0, gk.root.position.x + 0.5, k), lerp(1.15, 3.0, k * k), lerp(-8.45, gk.root.position.z + 0.2, k)); if (d > 6.1) packet.position.set(gk.root.position.x + 0.5, 3.0 + Math.sin(t * 3) * 0.05, gk.root.position.z + 0.2); }
      if (d < 1.8) { cam(t, mix([-0.2, 2.6, 3.6], [0.6, 3.2, 2.8], d / 1.8), [2.4, GKH + 0.3, -5.8], 50, 0.6); post.capY = 0.83; }
      else if (d < 4.2) { cam(t, mix([-2.2, 0.8, -19.0], [-1.4, 1.2, -17.0], (d - 1.8) / 2.4), [0.9, 3.4, -6.5], 56); }
      else if (d < 6.2) { cam(t, mix([0.0, 2.7, -11.4], [0.5, 2.9, -10.6], seg(d, 4.2, 6.2)), [1.1, 4.2, -7.0], 46); }
      else { cam(t, mix([-1.8, 1.6, -14.4], [-1.6, 2.2, -17.0], seg(d, 6.2, 8.6)), [0.8, 3.4, -7.6], 54); }
      face.position.set(-1, 3.0, -11); face.intensity = d > 1.8 ? 5 : 0; gkL.position.set(gk.root.position.x, 5.5, gk.root.position.z + 3); gkL.intensity = d < 1.8 ? 30 : 0; ember.position.set(0, 3, -11); ember.intensity = 8; hz = -4;
    }
    port.position.y = 6.6; hero.root.position.y += hover;
    hero.root.visible = pal.root.visible = gk.root.visible = true;
    gkL.visible = true;
    if (hl.intensity === 0) { hl.position.set(hx - 1.4, 2.6, hz - 1.6); hl.intensity = 7 * power; }
    if (face.intensity === 0 && t < tEnd) { face.position.set(hx + 1.1, 2.1, hz + 2.2); face.intensity = 5; }
    floor.lift(t, PX, PZ, liftP, 1.6); rocks.update(t, PX, PZ, crowd ? power : 0, camera.position); trails.update(t, PX, PZ, crowd ? power : 0, post.focus + 0.7); motes.update(t, PX, PZ, Math.max(0.3, power));
    crack.update(t, tDrop, PX, PZ, 1.5); gal.update(t, galU); sky.update(t, boltU);
    folk.forEach((f, i) => { const a = f.a; a.root.visible = crowd > 0 && (crowd >= 1 || i % 2 === 0) && f.z < (t < t0s(7) ? 9 : 99); if (!a.root.visible) return; a.resetPose(); a.root.position.set(f.x, 0, f.z - (t >= tEnd ? 0 : 0)); a.root.rotation.y = -f.s * 1.2; a.applyIdleBreathing(t, i); if (t > tDrop && t < tWalk + 3) { a.joints.leftArm.rotation.x = -2.6; a.joints.rightArm.rotation.x = -2.6; a.setFace('terror'); } else a.setFace('worried'); });
    L.key.position.set(hx + 7, 15, hz + 12); L.key.target.position.set(hx, 1, hz - 2); L.rim.position.set(hx - 6, 9, hz - 14); L.rim.target.position.set(hx, 1, hz);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.42, 0.5, 1.0], exposure: 1.12 };
}
