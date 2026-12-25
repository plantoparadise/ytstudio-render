// "Why I was late": he throws ONE boot at the alarm clock and the whole room conspires to keep him asleep.
// Hussly, waiting outside the window since frame 0, pulls the morning back up: and the alarm rings again.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  scene.background = new THREE.Color('#e9c99a');

  // ---------- room: back wall with a REAL window opening ----------
  const room = group(), light = H.rig(room, { k: 2.2, fill: 0.95, front: 0.9 });
  const wallM = std('#f1d7a8', { roughness: 0.95 }), WZ = -1.3, X0 = 0.04, X1 = 0.98, Y0 = 1.3, Y1 = 2.38;
  for (const [x0, x1, y0, y1] of [[-4, X0, 0, 5.5], [X1, 4, 0, 5.5], [X0, X1, 0, Y0], [X0, X1, Y1, 5.5]]) put(room, new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.08), wallM, (x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.04).castShadow = false;
  const fl = put(room, new THREE.PlaneGeometry(10, 10), H.mats.wood, 0, 0, 1); fl.rotation.x = -Math.PI / 2;
  const white = H.mats.white, CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2, WW = X1 - X0, WH = Y1 - Y0;
  for (const [x, y, w, h] of [[CX, Y1, WW + 0.14, 0.08], [CX, Y0, WW + 0.2, 0.09], [X0, CY, 0.07, WH], [X1, CY, 0.07, WH]]) put(room, box(w, h, 0.14), white, x, y, WZ);
  // wallpaper dots and a picture, so the wall is not one flat colour
  const dot = std('#e3bd84'); for (let j = 0; j < 9; j++) for (let i = -7; i <= 7; i++) { const x = i * 0.34 + (j % 2) * 0.17, y = 0.3 + j * 0.36; if (x > X0 - 0.12 && x < X1 + 0.12 && y > Y0 - 0.12 && y < Y1 + 0.2) continue; put(room, new THREE.CircleGeometry(0.035, 12), dot, x, y, WZ + 0.002).castShadow = false; }
  const rod = put(room, new THREE.CylinderGeometry(0.022, 0.022, 1.3, 10), H.mats.darkWood, CX, Y1 + 0.11, WZ + 0.13); rod.rotation.z = Math.PI / 2;
  const curM = std('#d9573f', { roughness: 0.95 });
  const curtains = [-1, 1].map((s) => { const g = group(room); g.position.set(s < 0 ? X0 - 0.05 : X1 + 0.05, 0, WZ + 0.12); const half = WW / 2 + 0.07; for (let i = 0; i < 7; i++) put(g, new THREE.CylinderGeometry(half / 13, half / 11, WH + 0.16, 12), curM, -s * (i + 0.5) * half / 7, CY + 0.01, (i % 2) * 0.03); g.s = s; return g; });
  const setCurtain = (u) => curtains.forEach((g) => { g.scale.x = lerp(0.3, 1, u); });
  // outside: day and night sky, hills, sun and moon
  const skyM = (top, low, stars) => new THREE.MeshBasicMaterial({ fog: false, transparent: true, map: tex(512, 512, (c, w, h) => { const q = c.createLinearGradient(0, h * 0.2, 0, h * 0.8); q.addColorStop(0, top); q.addColorStop(1, low); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < stars; i++) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc((i * 197.3) % w, (i * 131.7) % (h * 0.7), 1.5 + (i % 3), 0, 7); c.fill(); } }) });
  const day = put(room, new THREE.PlaneGeometry(5, 4), skyM('#4fa8ee', '#d8f2ff', 0), 0.8, 1.9, -3.0), night = put(room, new THREE.PlaneGeometry(5, 4), skyM('#0a1240', '#3a4a9a', 150), 0.8, 1.9, -2.99); day.castShadow = night.castShadow = day.receiveShadow = night.receiveShadow = false;
  const hillM = std('#63a548', { roughness: 1, emissive: '#2c5a20', emissiveIntensity: 0.35 }); for (const [x, y, r] of [[0.1, 0.55, 0.9], [1.4, 0.45, 1.05]]) put(room, new THREE.SphereGeometry(r, 24, 16), hillM, x, y, -2.75);
  const sun = group(); put(sun, new THREE.SphereGeometry(0.14, 24, 18), new THREE.MeshBasicMaterial({ color: '#ffd21c', fog: false })); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = put(sun, box(0.028, 0.09, 0.02, 0.008), new THREE.MeshBasicMaterial({ color: '#ffb000' }), Math.cos(a) * 0.205, Math.sin(a) * 0.205, 0); r.rotation.z = a - Math.PI / 2; }
  const moon = group(); { const s = new THREE.Shape(); s.absarc(0, 0, 0.14, 1.2, -1.2 + 6.283, false); s.absarc(0.085, 0, 0.11, -1.9 + 6.283, 1.9, true); put(moon, new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 24 }), new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false })); }
  const outside = new THREE.PointLight('#fff2dd', 2.2, 3.2, 1.2); outside.position.set(0.3, 2.2, -1.45); scene.add(outside);

  // ---------- bed (foot toward the camera) ----------
  const bedX = -0.22, wood = H.mats.darkWood;
  put(room, box(1.36, 0.3, 1.9, 0.05), wood, bedX, 0.27, -0.3); put(room, box(1.28, 0.2, 1.84, 0.09), white, bedX, 0.5, -0.3);
  put(room, box(1.4, 0.92, 0.1, 0.05), wood, bedX, 0.61, -1.22); for (const s of [-1, 1]) { put(room, new THREE.CylinderGeometry(0.055, 0.055, 1.16, 14), wood, bedX + s * 0.72, 0.58, -1.2); put(room, new THREE.SphereGeometry(0.085, 16, 12), wood, bedX + s * 0.72, 1.2, -1.2); }
  put(room, box(1.4, 0.44, 0.1, 0.04), wood, bedX, 0.36, 0.68);
  const pillow = put(room, box(0.95, 0.5, 0.2, 0.1), std('#ffffff'), bedX, 0.95, -1.08); pillow.rotation.x = -0.15;
  const quilt = tex(256, 256, (c, w) => { const cols = ['#3f8fc4', '#f2b53c', '#62b07a', '#e8745a']; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = cols[(i + j * 3) % 4]; c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = '#fff6e2'; c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeRect(i * 64 + 5, j * 64 + 5, 54, 54); } });
  const quiltM = std('#ffffff', { map: quilt, roughness: 1 });
  put(room, box(1.34, 0.3, 1.14, 0.13), quiltM, bedX, 0.74, 0.04);
  const flap = group(room); flap.position.set(bedX, 0.82, -0.47); put(flap, box(1.16, 0.5, 0.13, 0.06), quiltM, 0, 0.25, 0); put(flap, box(1.18, 0.09, 0.16, 0.04), white, 0, 0.48, 0);
  // nightstands
  const stool = (x, z, top) => { put(room, box(0.46, 0.07, 0.4, 0.025), H.mats.wood, x, top - 0.035, z); put(room, box(0.4, top - 0.1, 0.34, 0.03), H.mats.wood, x, (top - 0.07) / 2, z); put(room, new THREE.SphereGeometry(0.03, 10, 8), std('#e8c26a', { metalness: 0.7, roughness: 0.3 }), x, top - 0.18, z + 0.18); };
  const NT = 0.74; stool(-0.55, 0.62, NT); stool(0.68, -0.25, NT);
  // alarm clock: big, red, two bells
  const clock = group(); clock.position.set(-0.375, NT, 0.64); const cb = group(clock); { const red = std('#e8362c', { roughness: 0.3, metalness: 0.2 }), brass = std('#f0c24a', { metalness: 0.7, roughness: 0.3 });
    put(cb, new THREE.CylinderGeometry(0.16, 0.16, 0.11, 36), red, 0, 0.2, 0).rotation.x = Math.PI / 2;
    const face = tex(256, 256, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#222'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.lineWidth = 8; c.beginPath(); c.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); c.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); c.stroke(); } c.lineWidth = 15; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 - 46, 128 + 40); c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 34); c.stroke(); });
    put(cb, new THREE.CircleGeometry(0.135, 36), std('#ffffff', { map: face, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.04 }), 0, 0.2, 0.057);
    for (const s of [-1, 1]) { const b = put(cb, new THREE.SphereGeometry(0.075, 20, 12, 0, 6.283, 0, 1.6), brass, s * 0.11, 0.35, 0); b.rotation.z = -s * 0.6; put(cb, new THREE.CylinderGeometry(0.018, 0.025, 0.08, 8), brass, s * 0.1, 0.03, 0).rotation.z = s * 0.5; } put(cb, new THREE.SphereGeometry(0.025, 10, 8), brass, 0, 0.4, 0); }
  // lamp
  const lampM = std('#ffe9bd', { emissive: '#ffbf66', emissiveIntensity: 0.6, side: THREE.DoubleSide }), lamp = group(); lamp.position.set(0.68, NT, -0.25);
  put(lamp, new THREE.CylinderGeometry(0.1, 0.12, 0.05, 20), std('#3f7f86'), 0, 0.025, 0); put(lamp, new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), H.mats.steel, 0, 0.2, 0); put(lamp, new THREE.CylinderGeometry(0.13, 0.22, 0.26, 28, 1, true), lampM, 0, 0.46, 0);
  const chain = group(lamp); chain.position.set(-0.13, 0.34, 0.12); put(chain, new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), H.mats.steel, 0, -0.08, 0); put(chain, new THREE.SphereGeometry(0.028, 10, 8), std('#f0c24a', { metalness: 0.7 }), 0, -0.17, 0);
  const lampL = new THREE.PointLight('#ffbf66', 1.2, 3, 1.5); lampL.position.set(0.62, NT + 0.46, -0.05); scene.add(lampL);
  // shelf with a teddy bear
  const SH = V(-0.6, 1.98, -1.14); const shelf = group(room); shelf.position.set(SH.x, SH.y, SH.z); put(shelf, box(0.52, 0.05, 0.26, 0.015), wood, 0, -0.025, 0); for (const s of [-1, 1]) put(shelf, box(0.04, 0.13, 0.18, 0.01), wood, s * 0.19, -0.1, -0.03);
  const teddy = group(); { const fur = std('#b97a42', { roughness: 1 }), muz = std('#ecd0a4', { roughness: 1 }), ink = std('#20140c'); const ball = (r, m, x, y, z, sy = 1) => { const o = put(teddy, new THREE.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.y = sy; return o; };
    ball(0.11, fur, 0, 0.11, 0, 1.1); ball(0.095, fur, 0, 0.29, 0.01); for (const s of [-1, 1]) { ball(0.037, fur, s * 0.07, 0.37, 0); ball(0.047, fur, s * 0.11, 0.15, 0.05); ball(0.052, fur, s * 0.07, 0.03, 0.08); ball(0.014, ink, s * 0.033, 0.31, 0.097); } ball(0.045, muz, 0, 0.265, 0.085, 0.75); ball(0.017, ink, 0, 0.285, 0.128); ball(0.075, muz, 0, 0.11, 0.06, 1.1); put(teddy, box(0.13, 0.035, 0.03, 0.012), std('#d9342c'), 0, 0.205, 0.095); teddy.scale.setScalar(1.05); }
  // the boot
  const boot = group(); { const lm = std('#6b4327', { roughness: 0.7 }), sole = std('#2c1c12'); put(boot, new THREE.CylinderGeometry(0.075, 0.082, 0.2, 20), lm, -0.04, 0.06, 0); put(boot, new THREE.TorusGeometry(0.075, 0.018, 8, 24), std('#8a5a34'), -0.04, 0.16, 0).rotation.x = Math.PI / 2; put(boot, box(0.27, 0.11, 0.16, 0.05), lm, 0.035, -0.06, 0); put(boot, box(0.29, 0.035, 0.175, 0.015), sole, 0.035, -0.125, 0); for (let i = 0; i < 3; i++) put(boot, box(0.012, 0.012, 0.09, 0.004), std('#e8d3a0'), 0.04, 0.02 + i * 0.045, 0).position.x = 0.04 - i * 0.004; boot.scale.setScalar(1.15); }
  // Z letters
  const zT = tex(128, 128, (c) => { c.font = '900 100px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = '#26408a'; c.strokeText('Z', 64, 66); c.fillStyle = '#ffffff'; c.fillText('Z', 64, 66); });
  const zz = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zT, transparent: true, depthWrite: false })); scene.add(s); return s; });
  const stars = H.sparkles(10), dust = H.puffs(10, '#fff4dc'), bang = H.sparkles(7, '#ffffff');

  // ---------- cast ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const face = new THREE.PointLight('#ffe0b8', 0, 7, 1.4); scene.add(face);
  const PX = -0.2, PZ = -0.78;

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.001 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const arc = (a, b, u, h) => a.clone().lerp(b, u).add(V(0, Math.sin(Math.PI * u) * h, 0));
  const MAIN = [[0.0, 1.78, 3.85], [-0.01, 1.3, -0.4]], FACE = [[-0.17, 1.66, 3.0], [-0.2, 1.47, -0.7]];
  const HAND = V(-0.49, 1.32, -0.36), CLK = V(-0.37, NT + 0.45, 0.64), CORD = V(0.08, 1.95, -1.08), PULL = V(0.5, NT + 0.2, -0.1), SHELF = V(-0.4, 2.08, -1.08), FOOT = V(0.02, 0.98, 0.35), REST = V(0.3, 1.02, 0.34);

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.001 });
    const E = (a, b) => ease.inOut(seg(t, a, b));
    // ---- the room's state: curtain, lamp, night, sun and moon
    const closed = E(4.7, 5.5) * (1 - E(16.55, 17.05)); setCurtain(closed);
    const lampOn = t < 7.25 || t > 21.2;
    const nightSky = t > 14.0 ? 1 - E(20.0, 21.0) : 0; night.material.opacity = nightSky; night.visible = nightSky > 0.01;
    const dim = 0.22 * closed + (t > 7.25 ? 0.2 : 0) * (1 - E(20.0, 21.0)) + 0.3 * nightSky;
    const roomU = 1 - Math.min(0.55, dim); light.set(roomU); light.fill.color.set('#ffffff').lerp(new THREE.Color('#8fa4ff'), 1 - roomU); light.key.color.set('#fff1dc').lerp(new THREE.Color('#a8baff'), (1 - roomU) * 1.6 > 1 ? 1 : (1 - roomU) * 1.6);
    lampM.emissiveIntensity = lampOn ? 0.6 : 0.02; lampM.color.set(lampOn ? '#ffe9bd' : '#8d86a0'); lampL.intensity = lampOn ? 0.6 : 0;
    outside.intensity = lerp(2.2, 1.3, nightSky); outside.color.set(nightSky > 0.5 ? '#b8c8ff' : '#fff2dd');

    // ---- the clock: rings, gets knocked on its face, stands up again
    const ring = t < 2.42 || t > 22.95; const down = seg(t, 2.45, 2.85), up = ease.back(seg(t, 22.75, 22.95), 1.6);
    cb.rotation.set((Math.PI / 2 - 0.12) * (down * down) * (1 - up), 0, ring ? Math.sin(t * 75) * 0.09 : 0); cb.position.set(ring ? Math.sin(t * 90) * 0.008 : 0, ring ? Math.abs(Math.sin(t * 60)) * 0.015 : 0, 0);
    bang.update(t * 3, CLK.x, NT + 0.3, 0.74, 0.22, ring ? 1 : 0);
    chain.rotation.z = t > 7.2 && t < 9 ? Math.sin((t - 7.2) * 18) * 0.5 * Math.exp(-(t - 7.2) * 2.5) : 0;
    shelf.rotation.z = t > 9.55 && t < 11 ? Math.sin((t - 9.55) * 22) * 0.13 * Math.exp(-(t - 9.55) * 3) : 0;

    // ---- the farmer in bed
    pal.resetPose(); H.sit(pal, PX, 0.56, PZ, 0, 0.14); const J = pal.joints; pal.applyIdleBreathing(t, 1);
    const sleeping = E(13.9, 14.4) * (1 - E(16.25, 16.4));
    const tuck = ease.back(seg(t, 12.45, 12.9), 1.5) * (1 - E(16.3, 16.55)); flap.scale.y = Math.max(0.02, tuck); flap.visible = tuck > 0.03;
    J.torso.rotation.x = -0.1 - 0.1 * sleeping; J.head.rotation.x = 0.06; J.head.rotation.z = -0.2 * sleeping; J.head.rotation.x += 0.06 * sleeping + Math.sin(t * 3) * 0.02 * sleeping;
    const restL = V(0.14, 0.95, -0.34), restR = V(-0.56, 0.95, -0.34);
    let hr = restR.clone(), hl = restL.clone();
    // throw
    if (t < 2.2) { const back = E(1.6, 1.85) * (1 - seg(t, 1.95, 2.05)), fling = ease.out(seg(t, 1.95, 2.15)); hr = HAND.clone().add(V(-0.1 * back, 0.12 * back, -0.15 * back)).lerp(V(-0.4, 1.12, -0.15), fling); hr.y += Math.sin(t * 9) * 0.012; J.torso.rotation.y = -0.18 * back + 0.14 * fling; }
    else if (t < 3.2) hr = V(-0.4, 1.12, -0.15).lerp(restR, E(2.5, 3.1));
    // teddy falls into his arms
    const hug = E(9.95, 10.25) * (1 - E(16.3, 16.6));
    if (hug > 0) { hr.lerp(V(-0.4, 1.02, -0.27), hug); hl.lerp(V(0.0, 1.02, -0.27), hug); }
    if (t > 17.2 && t < 18.6) { const u = E(17.2, 17.45) * (1 - E(18.3, 18.6)); hr.lerp(V(-0.66, 1.33, -0.45), u); hl.lerp(V(0.26, 1.33, -0.45), u); } // hands by his cheeks
    if (t > 21.35 && t < 22.45) { const u = E(21.35, 21.55) * (1 - E(22.2, 22.45)); hr.lerp(V(-0.72, 1.62 + Math.sin(t * 16) * 0.05, -0.55), u); hl.lerp(V(0.32, 1.62 - Math.sin(t * 16) * 0.05, -0.55), u); }
    if (t > 23.3) { const grab = E(23.3, 23.65), lift = ease.back(seg(t, 23.7, 24.15), 1.2); hr = restR.clone().lerp(V(-0.55, 1.02, -0.25), grab).lerp(HAND, lift); }
    const under = clamp01(tuck); hr.lerp(V(-0.5, 0.86, -0.72), under); hl.lerp(V(0.08, 0.86, -0.72), under); // arms under the blanket
    H.reach(pal, 'right', hr); H.reach(pal, 'left', hl);
    const hand = H.hand(pal, 'right');

    // ---- the boot: one throw, then it visits the whole room
    boot.visible = true; const held = hand.clone().add(V(0.0, 0.07, 0.07)); let bp = held, spin = 0, ry = 0.5;
    if (t >= 2.05 && t < 2.45) { bp = arc(HAND, CLK, seg(t, 2.05, 2.45), 0.25); spin = (t - 2.05) * 14; }
    else if (t >= 2.45 && t < 4.3) { bp = arc(CLK, V(0.2, 2.9, 0.1), seg(t, 2.45, 3.3), 0.15); spin = (t - 2.05) * 9; boot.visible = t < 3.3; }
    else if (t >= 4.3 && t < 4.72) { bp = arc(V(-0.7, 1.55, -0.5), CORD, seg(t, 4.3, 4.72), 0.2); spin = t * 12; }
    else if (t >= 4.72 && t < 6.9) { bp = arc(CORD, V(0.9, 0.3, 0.2), seg(t, 4.72, 5.5), 0.3); spin = t * 10; boot.visible = t < 5.5; }
    else if (t >= 6.9 && t < 7.22) { bp = arc(V(-0.15, 1.65, 0.3), PULL, seg(t, 6.9, 7.22), 0.1); spin = t * 12; }
    else if (t >= 7.22 && t < 9.3) { bp = arc(PULL, V(-0.6, 2.6, -0.3), seg(t, 7.22, 8.2), 0.2); spin = t * 9; boot.visible = t < 8.2; }
    else if (t >= 9.3 && t < 9.57) { bp = arc(V(0.25, 1.7, -0.5), SHELF, seg(t, 9.3, 9.57), 0.15); spin = t * 12; }
    else if (t >= 9.57 && t < 12.0) { bp = arc(SHELF, V(0.9, 1.0, 0.2), seg(t, 9.57, 10.4), 0.45); spin = t * 9; boot.visible = t < 10.4; }
    else if (t >= 12.0 && t < 12.45) { bp = arc(V(0.55, 2.1, 0.2), FOOT, seg(t, 12.0, 12.45), 0.05); spin = t * 11; }
    else if (t >= 12.45 && t < 23.68) { bp = arc(FOOT, REST, seg(t, 12.45, 12.95), 0.25); spin = (1 - seg(t, 12.45, 12.95)) * 5; ry = -0.6; if (t > 21.6) { const u = E(21.6, 22.2); bp = arc(REST, V(-0.55, 1.0, -0.22), u, 0.5); spin = u * 6.283; } }
    else if (t >= 23.68) bp = held;
    boot.position.copy(bp); boot.rotation.set(0, ry, spin);

    // ---- teddy: on the shelf, into his arms, and back again when the day rewinds
    const home = V(SH.x + 0.02, SH.y, SH.z + 0.02), arms = V(PX - 0.0, 0.93, -0.22);
    if (t < 9.6) { teddy.position.copy(home); teddy.rotation.set(0, 0.2, 0); }
    else if (t < 20.2) { const u = seg(t, 9.75, 10.25); teddy.position.copy(arc(home, arms, u * u, 0.12)); teddy.position.z += 0.05 * clamp01(tuck); teddy.rotation.set(0, 0.2 * (1 - u), u * 6.283 + (t < 9.75 ? Math.sin(t * 40) * 0.1 : 0)); if (t > 16.4) { const d = E(16.4, 16.8); teddy.position.lerp(V(0.22, 0.89, 0.15), d); teddy.rotation.z = -1.3 * d; } }
    else { const u = E(20.2, 21.1); teddy.position.copy(arc(V(0.22, 0.89, 0.15), home, u, 0.45)); teddy.rotation.set(0, 0.2, -1.3 * (1 - u) - 6.283 * u); }

    // ---- Hussly: waits outside the window the whole time
    hero.resetPose(); hero.root.visible = true; hero.root.position.set(0.66, 0.34, -1.95); hero.root.rotation.set(0, -0.2, 0); hero.applyIdleBreathing(t, 3); if (hero.contactShadow) hero.contactShadow.visible = false;
    hero.joints.head.rotation.y = -0.2 - 0.12 * E(17.8, 18.2);
    sun.visible = moon.visible = false;
    if (t < 14.0) { sun.visible = true; sun.position.set(0.27, 2.12, -2.2); sun.rotation.z = t * 0.3; }
    else if (t < 19.75) { moon.visible = true; let m = V(0.3, 2.08, -1.72);
      if (t > 18.55) { const g = E(18.55, 19.0), th = E(19.15, 19.5); const h = H.reach(hero, 'right', V(0.3, 2.05, -1.7).lerp(V(1.3, 1.55, -1.7), th)); if (g > 0.98 && th < 0.55) m = h.clone().add(V(0, 0.05, 0.12)); else if (th >= 0.55) m = arc(V(0.62, 1.9, -1.7), V(1.9, 2.7, -2.0), seg(t, 19.34, 19.75), 0.2); }
      moon.position.copy(m); moon.rotation.z = t > 19.34 ? (t - 19.34) * 16 : 0.3; }
    if (t >= 19.6) { const rise = E(20.0, 21.05), dip = E(19.6, 19.95); let s = V(0.3, 0.9, -1.72);
      const target = V(0.45, 1.1, -1.72).lerp(V(0.25, 2.12, -1.72), rise), let1 = E(21.15, 21.5);
      const h = H.reach(hero, 'right', V(0.8, 1.6, -1.7).lerp(target, dip).lerp(V(1.0, 1.3, -1.9), let1));
      if (t >= 19.95) s = t < 21.15 ? h.clone().add(V(0, 0.1, 0.12)) : V(0.25, 2.12, -2.2).lerp(V(0.27, 2.12, -2.2), let1);
      if (t >= 21.15) { s = V(0.26, 2.14, -2.2); } sun.visible = t >= 19.95; sun.position.copy(s); sun.rotation.z = t * 0.6; }

    // ---- faces
    let f;
    if (t < 1.95) f = 'angry'; else if (t < 3.2) f = 'angry'; else if (t < 4.3) f = 'happy'; else if (t < 5.9) f = 'happy'; else if (t < 6.9) f = 'shock'; else if (t < 8.3) f = 'shock'; else if (t < 9.3) f = 'smug'; else if (t < 10.3) f = 'smug'; else if (t < 12.6) f = 'love'; else if (t < 13.9) f = 'joy';
    else if (t < 16.3) f = 'sleep'; else if (t < 17.15) f = 'blank'; else if (t < 18.7) f = 'panic'; else if (t < 20.2) f = 'sus'; else if (t < 21.3) f = 'shock'; else if (t < 22.95) f = 'joy'; else if (t < 23.55) f = 'deadpan'; else f = 'angry';
    mood(t, f);
    if (t > 4.4 && t < 5.9) J.head.rotation.y = 0.45 * E(4.4, 4.7); else if (t > 6.9 && t < 8.3) J.head.rotation.y = 0.45 * E(6.9, 7.2); else if (t > 18.55 && t < 21.3) J.head.rotation.y = 0.4;
    if (t > 22.95 && t < 23.6) J.head.rotation.y = 0.0;
    zz.forEach((z, i) => { const u = ((t - 14.2) * 0.7 + i / 3) % 1; z.visible = t > 14.2 && t < 16.25; z.position.set(-0.02 + u * 0.3 + Math.sin(u * 7) * 0.04, 1.62 + u * 0.55, -0.4); z.scale.setScalar(0.1 + u * 0.16); z.material.opacity = Math.sin(Math.PI * u); });
    stars.update(t, PX, 1.45, -0.3, 0.55, (t > 10.5 && t < 12.0) ? 1 : 0);
    dust.update(t * 2, PX, 0.95, -0.2, t > 12.6 && t < 13.3 ? 1 - seg(t, 12.6, 13.3) : 0, 0.35, 0.5, 0.2);

    // ---- camera
    face.position.set(-0.4, 1.7, 1.1); face.intensity = 1.6 + (1 - roomU) * 2.0;
    const fc = (a, k = 0.07) => cam(t, mix(FACE[0], [FACE[0][0], FACE[0][1], FACE[0][2] - 0.25], seg(t, a, a + 1.4)), FACE[1], 32, k ? [[a, 0.012, 0.25]] : []);
    if (t < 2.15) cam(t, mix(MAIN[0], [-0.03, 1.76, 3.65], E(0, 1.9)), MAIN[1], 36, [[0.02, 0.025, 0.5]]);
    else if (t < 3.3) cam(t, [-0.22, 1.72, 3.5], [-0.3, 1.28, 0.0], 35, [[2.45, 0.06, 0.4]]);
    else if (t < 4.3) fc(3.3);
    else if (t < 5.9) cam(t, mix([0.12, 1.85, 3.6], [0.16, 1.85, 3.3], E(4.3, 5.9)), [0.16, 1.6, -0.9], 35, [[4.72, 0.03, 0.3]]);
    else if (t < 6.9) fc(5.9);
    else if (t < 8.3) cam(t, [0.18, 1.75, 3.6], [0.14, 1.34, -0.5], 35, [[7.22, 0.035, 0.3]]);
    else if (t < 9.3) fc(8.3);
    else if (t < 10.7) cam(t, [-0.12, 1.85, 3.2], [-0.32, 1.55, -0.8], 34, [[9.57, 0.035, 0.3]]);
    else if (t < 12.0) fc(10.7, 0);
    else if (t < 13.6) cam(t, [0.04, 1.8, 3.7], [-0.06, 1.2, -0.3], 35, [[12.45, 0.05, 0.35]]);
    else if (t < 16.25) cam(t, mix([-0.14, 1.7, 3.2], [-0.12, 1.72, 3.5], E(13.6, 16.2)), [-0.17, 1.5, -0.6], 33);
    else if (t < 18.55) cam(t, mix([0.03, 1.8, 4.1], [0.03, 1.8, 3.85], E(16.3, 18.5)), [0.02, 1.4, -0.5], 36);
    else if (t < 21.3) cam(t, mix([0.76, 2.15, 0.85], [0.74, 2.12, 0.6], E(18.55, 21.3)), [0.5, 1.82, -1.75], 37);
    else if (t < 22.3) fc(21.3);
    else if (t < 23.3) cam(t, [-0.1, 1.72, 3.5], [-0.26, 1.28, -0.2], 35, [[22.95, 0.035, 0.6]]);
    else cam(t, mix([-0.03, 1.76, 3.65], MAIN[0], E(24.6, 26.9)), MAIN[1], 36, [[22.95, 0.02, 0.6]]);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.12, 0.4, 0.98], exposure: 0.97 };
}
