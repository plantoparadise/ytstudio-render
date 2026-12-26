// "Mom is home in 10 minutes": panic cleaning, everything into one wardrobe, Hussly shuts it with one hand.
// Last: Mom is about to open it when GRANDMA announces herself: now Mom panics, and the wardrobe buries her. "Nine minutes, Mom."
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;

  // ---------- room ----------
  const room = H.shell('#ffdf9e', std('#ffffff', { map: tex(512, 512, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c8935a' : '#bd874f'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 197) % w, i * 64, 3, 64); } }, [4, 5]), roughness: 0.55 }), { win: [-2.2, 1.75] });
  H.rig(room);
  const rug = put(room, new THREE.CylinderGeometry(1.7, 1.7, 0.02, 48), std('#2f9a9a', { roughness: 1 }), 0, 0.01, 0); rug.scale.z = 0.7;
  H.plant(room, -1.7, -1.6, 1.1);
  // Grandma's picture: planted from the first frame, the same face comes back on Mom's phone
  const grandma = (g, x, y, r) => { const c = (col, px, py, pr) => { g.fillStyle = col; g.beginPath(); g.arc(x + px * r, y + py * r, pr * r, 0, 7); g.fill(); };
    c('#8e5ac8', 0, 1.55, 1.05); c('#e8e8ee', 0, -0.92, 0.45); c('#e8e8ee', 0, -0.05, 1.06); c('#f1c39a', 0, 0.12, 0.88);
    g.strokeStyle = '#2b2b33'; g.lineWidth = r * 0.09; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.36, y + r * 0.02, r * 0.27, 0, 7); g.stroke(); c('#2b2b33', s * 0.36, 0.02, 0.09); c('rgba(235,110,110,.55)', s * 0.55, 0.38, 0.14); }
    g.beginPath(); g.moveTo(x - r * 0.09, y); g.lineTo(x + r * 0.09, y); g.stroke(); g.beginPath(); g.arc(x, y + r * 0.36, r * 0.32, 0.25, Math.PI - 0.25); g.stroke(); };
  H.picture(room, -0.6, 1.98, -2.27, (g, w, h) => { g.fillStyle = '#9fd6ff'; g.fillRect(0, 0, w, h); grandma(g, w / 2, 90, 62); }, 0.56, 0.5);

  // ---------- wardrobe ----------
  const WX = 0.55, WF = -0.95, wm = std('#c4472f', { roughness: 0.5 }), wd = std('#8d2f20', { roughness: 0.6 }), brass = std('#ffd25a', { metalness: 0.7, roughness: 0.3 });
  const ward = group(); ward.position.set(WX, 0, WF);
  put(ward, box(1.12, 2.0, 0.05), std('#3a1c16'), 0, 1.06, -0.58); for (const s of [-1, 1]) put(ward, box(0.07, 2.0, 0.6), wm, s * 0.56, 1.06, -0.3);
  put(ward, box(1.24, 0.13, 0.68, 0.05), wd, 0, 2.1, -0.29); put(ward, box(1.22, 0.14, 0.66, 0.04), wd, 0, 0.08, -0.3);
  const doors = [-1, 1].map((s) => { const hinge = group(ward); hinge.position.set(s * 0.56, 1.08, 0.02); put(hinge, box(0.55, 1.9, 0.05, 0.015), wm, -s * 0.28, 0, 0); put(hinge, box(0.4, 0.78, 0.02), wd, -s * 0.28, 0.44, 0.03); put(hinge, box(0.4, 0.78, 0.02), wd, -s * 0.28, -0.46, 0.03); put(hinge, new THREE.SphereGeometry(0.04, 14, 10), brass, -s * 0.48, 0, 0.065); return { hinge, s }; });
  const setDoors = (u) => doors.forEach((d) => { d.hinge.rotation.y = d.s * u * 1.95; }); // 0 shut, 1 wide open (swings toward us)

  // ---------- things ----------
  const COL = ['#ff4a3c', '#2fa8ff', '#ffd23c', '#4cc46a', '#ff7ad0', '#9a6ad0', '#ffffff'];
  const sock = (col, p) => { const g = group(p); const m = std(col, { roughness: 1 }), w = std('#ffffff', { roughness: 1 }); put(g, new THREE.CapsuleGeometry(0.055, 0.15, 6, 12), m, 0, 0.04, 0); const f = put(g, new THREE.CapsuleGeometry(0.056, 0.09, 6, 12), m, 0.06, -0.085, 0); f.rotation.z = Math.PI / 2; put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.035, 16), w, 0, 0.14, 0); put(g, new THREE.CylinderGeometry(0.0575, 0.0575, 0.022, 16), w, 0, 0.07, 0); return g; };
  const duck = (p) => { const g = group(p), y = std('#ffd21f', { roughness: 0.3 }), o = std('#ff8a1f'); put(g, new THREE.SphereGeometry(0.12, 20, 14), y).scale.set(1.15, 0.85, 1); put(g, new THREE.SphereGeometry(0.08, 18, 12), y, 0.04, 0.13, 0.02); const b = put(g, new THREE.SphereGeometry(0.04, 12, 8), o, 0.07, 0.115, 0.095); b.scale.set(1.2, 0.5, 1.2); for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.013, 8, 6), std('#111111'), 0.04 + s * 0.035, 0.155, 0.09); return g; };
  const ball = (col, r, p) => { const g = group(p); put(g, new THREE.SphereGeometry(r, 24, 16), std(col, { roughness: 0.35 })); put(g, new THREE.TorusGeometry(r * 0.99, r * 0.09, 8, 32), std('#ffffff')).rotation.x = 1.2; return g; };
  const block = (col, p) => { const g = group(p); put(g, box(0.14, 0.14, 0.14, 0.02), std(col, { roughness: 0.4 })); put(g, box(0.07, 0.07, 0.01, 0.004), std('#ffffff'), 0, 0, 0.072); return g; };
  const cloth = (col, p) => { const g = group(p), m = std(col, { roughness: 1 }); put(g, box(0.34, 0.09, 0.24, 0.045), m); put(g, box(0.16, 0.08, 0.14, 0.04), m, 0.14, 0.03, 0.06).rotation.y = 0.8; return g; };
  const pbox = (p) => { const g = group(p), card = std('#d9a86a', { roughness: 0.9 }); put(g, box(0.36, 0.07, 0.34, 0.012), card); put(g, new THREE.CylinderGeometry(0.1, 0.1, 0.006, 28), std('#d9372c'), 0, 0.039, 0); return g; };
  const make = (i, p) => [() => sock(COL[i % 6], p), () => cloth(COL[(i + 2) % 7], p), () => block(COL[i % 5], p), () => ball(COL[(i + 1) % 5], 0.085, p), () => pbox(p), () => cloth(COL[(i + 4) % 7], p), () => duck(p)][i % 7]();
  // the three heaps on the low table (ready in frame 0)
  const TOP = 0.5, TZ = 0.95; H.table({ x: 0, y: TOP, z: TZ, w: 1.55, d: 0.5 });
  const sockHeap = group(); [[-0.55, 0.57, 0, 1.4, 0], [-0.4, 0.57, 0.05, -1.3, 1], [-0.48, 0.65, -0.02, 1.7, 3], [-0.33, 0.56, -0.08, 1.2, 4], [-0.5, 0.57, 0.13, -1.6, 2]].forEach(([x, y, z, r, c]) => { const s = sock(COL[c], sockHeap); s.position.set(x, y, TZ + z); s.rotation.set(0.1, 0.3, r); });
  const pizzaHeap = group(); [0, 1, 2].forEach((i) => { const b = pbox(pizzaHeap); b.position.set(0.0, TOP + 0.04 + i * 0.075, TZ); b.rotation.y = (i - 1) * 0.25; });
  const toyHeap = group(); { const a = block('#2fa8ff', toyHeap); a.position.set(0.34, 0.57, TZ + 0.02); const b = block('#4cc46a', toyHeap); b.position.set(0.5, 0.57, TZ + 0.1); b.rotation.y = 0.5; const c = ball('#ff4a3c', 0.11, toyHeap); c.position.set(0.62, 0.61, TZ - 0.06); const d = duck(toyHeap); d.position.set(0.43, 0.74, TZ); }
  // clutter all over the floor: flies into the wardrobe, and out again at the end
  const clutter = Array.from({ length: 46 }, (_, i) => { const o = make(i, scene); const a = i * 2.39996, r = 0.5 + (i % 9) * 0.14; let x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r * 0.75 - 0.1; if (x > -0.05 && z < -0.75) x -= 1.15; if (z > 0.7) z -= 0.75; o.floor = V(x, 0.08 + (i % 3) * 0.035, z); o.turn = a; o.tilt = o.children.length && i % 7 === 0 ? 1.5 : 0; return o; });
  const INSIDE = V(WX, 1.0, WF - 0.28);
  const lie = (o) => { o.visible = true; o.position.copy(o.floor); o.rotation.set(o.tilt, o.turn, 0); o.scale.setScalar(1); };
  const fly = (o, a, b, u, h = 0.6, spin = 7) => { o.visible = u >= 0 && u < 1; if (!o.visible) return; o.position.lerpVectors(a, b, u); o.position.y += Math.sin(Math.PI * u) * h; o.rotation.set(u * spin, u * spin * 0.7, u * 3); };

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#2c1a12', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#2c1a12'); put(h, new THREE.SphereGeometry(0.4, 18, 14), m, 0, 0.9, -0.25); put(h, new THREE.TorusGeometry(0.28, 0.06, 8, 20), std('#ffd23f'), 0, 0.72, -0.22).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const noRed = () => hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  // Hussly's stool and chips
  const stool = group(); put(stool, new THREE.CylinderGeometry(0.26, 0.26, 0.09, 28), std('#2f6fd0'), 0, 0.45, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(stool, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), H.mats.darkWood, a * 0.15, 0.21, b * 0.15);
  const chips = H.food('chips'); chips.scale.setScalar(0.75);

  // ---------- phones ----------
  const FONT = 'Fredoka, Baloo, "Arial Rounded MT Bold", Arial, sans-serif';
  const screen = (who, time) => tex(256, 440, (g) => { g.fillStyle = who === 'mom' ? '#ffd9d4' : '#e6d6ff'; g.fillRect(0, 0, 256, 440);
    if (who === 'mom') { const c = (col, x, y, r) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; c('#c02f2a', 128, 262, 96); c('#2c1a12', 128, 40, 34); c('#2c1a12', 128, 128, 82); c('#e8b48a', 128, 142, 68); for (const s of [-1, 1]) c('#1a120e', 128 + s * 25, 132, 9); g.strokeStyle = '#1a120e'; g.lineWidth = 8; g.beginPath(); g.arc(128, 160, 24, 0.3, Math.PI - 0.3); g.stroke(); }
    else grandma(g, 128, 125, 74);
    g.fillStyle = '#20222e'; g.fillRect(0, 292, 256, 148); g.fillStyle = '#ff4a38'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 88px ${FONT}`; g.fillText(time, 128, 370); });
  const phone = (k) => { const o = group(); put(o, box(0.22, 0.37, 0.04, 0.035), std('#23252e', { roughness: 0.3 })); const s = put(o, new THREE.PlaneGeometry(0.19, 0.33), new THREE.MeshBasicMaterial({ toneMapped: false, color: '#dddddd' }), 0, 0, 0.0212); s.castShadow = false; o.scale.setScalar(k); o.show = (t) => { s.material.map = t; }; return o; };
  const sMom = screen('mom', '10:00'), sGran = screen('gran', '10:00'), sNine = screen('gran', '09:00');
  const myPhone = phone(1.45), momPhone = phone(1.45); myPhone.show(sMom); momPhone.show(sGran);

  // ---------- props of the steps ----------
  const heldSock = sock('#f4f1ea', scene); heldSock.scale.setScalar(1.35); const hatSock = sock('#ff4a3c', scene);
  const heldBox = group(); const lidH = group(heldBox); { const card = std('#d9a86a', { roughness: 0.9 }); put(heldBox, box(0.36, 0.06, 0.3, 0.012), card); put(heldBox, box(0.3, 0.012, 0.24), std('#f6dfae'), 0, 0.032, 0); lidH.position.set(0, 0.035, -0.15); put(lidH, box(0.36, 0.025, 0.3, 0.01), card, 0, 0.01, 0.15); put(lidH, new THREE.CylinderGeometry(0.09, 0.09, 0.006, 28), std('#d9372c'), 0, 0.027, 0.15); }
  const slice = H.food('pizza'); const heldDuck = duck(scene); heldDuck.scale.setScalar(1.2); const bonk = ball('#2fa8ff', 0.13, scene);
  const armful = group(); [cloth('#ff7ad0', armful), block('#ffd23c', armful), ball('#4cc46a', 0.09, armful), sock('#2fa8ff', armful)].forEach((o, i) => o.position.set([-0.06, 0.1, -0.12, 0.08][i], [0, 0.09, 0.13, 0.2][i], 0.01 * i));
  const sauce = [[0.42, -0.2, 0.15], [0.56, -0.3, 0.09], [0.3, -0.42, 0.075]].map(([x, y, r]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), std('#d52a1a', { roughness: 0.3 })); o.position.set(x, y, 0.635); o.scale.set(1.25, 0.8, 0.12); o.rotation.z = x * 3; pal.parts.head.add(o); return o; });
  const lump = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), std('#ff3a2a', { roughness: 0.4, emissive: '#801008', emissiveIntensity: 0.4 })); lump.position.set(0, -0.02, 0.66); lump.scale.z = 0.7; pal.parts.head.add(lump);
  const momSock = sock('#2fa8ff', scene);
  const stink = H.puffs(14, '#7ee04a'), dust = H.puffs(22, '#fff2d8'), shine = H.sparkles(12), stars = H.sparkles(7);
  const sweat = Array.from({ length: 4 }, () => put(scene, new THREE.SphereGeometry(0.026, 10, 8), std('#8fdcff', { roughness: 0.1, emissive: '#2a9fe0', emissiveIntensity: 0.6 })));
  const drops = (t, p) => sweat.forEach((d, i) => { d.visible = true; const u = (t * 1.6 + i / 4) % 1, s = i % 2 ? 1 : -1; d.position.set(p.x + s * (0.26 + u * 0.12), p.y + 0.12 + u * 0.14 - u * u * 0.36, p.z + 0.25); d.scale.set(1 - u * 0.5, 1.5 - u * 0.6, 1); });

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0007 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), C = timings?.calls || [];
  const lineAt = (t) => { let k = -1; C.forEach((c, i) => { if (t >= c[0] - 0.05 && t < c[0] + c[1].length / 30 + 0.05) k = i; }); return k; };
  const MOM_LINES = [9, 11, 12];
  const mood = (t, f) => pal.setFace(MOM_LINES.includes(lineAt(t)) ? f : talkFace(f, lips(t)));
  const momMood = (t, f) => mom.setFace(MOM_LINES.includes(lineAt(t)) ? talkFace(f, lips(t)) : f);
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); if (a.contactShadow) a.contactShadow.visible = true; };
  const headPos = (a) => { a.root.updateMatrixWorld(true); return a.parts.head.getWorldPosition(V(0, 0, 0)); };
  const front = (h, dy = 0.05, dz = 0.12) => h.clone().add(V(0, dy, dz));
  const run = (a, t, k = 1) => { const s = Math.sin(t * 19); a.joints.leftLeg.rotation.x = s * 0.8 * k; a.joints.rightLeg.rotation.x = -s * 0.8 * k; a.root.position.y = Math.abs(Math.cos(t * 19)) * 0.05 * k; };
  const hang = (a) => { H.reach(a, 'left', V(a.root.position.x + 0.42, 0.62, a.root.position.z + 0.08)); H.reach(a, 'right', V(a.root.position.x - 0.42, 0.62, a.root.position.z + 0.08)); };

  // same framing for every step
  const SAY = [[0, 1.52, 4.3], [0, 1.27, 0.3]], CU = [[-0.02, 1.48, 3.7], [-0.02, 1.33, 0.3]], THROW = [[0.12, 1.65, 4.9], [0.12, 1.15, -0.2]], WIDE = [[0, 1.75, 5.3], [0, 1.1, -0.3]];
  const camTo = (t, a, b, u, k) => cam(t, mix(a[0], b[0], u), mix(a[1], b[1], u), k);
  const PX = -0.1, PZ = 0.38, CUT = [[0.11, 1.48, 3.75], [0.11, 1.33, 0.3]];

  function update(t) {
    Object.assign(post, { flash: 0 });
    [mom, pal].forEach((a) => { a.root.visible = false; });
    [myPhone, momPhone, heldSock, hatSock, heldBox, slice, heldDuck, bonk, armful, momSock].forEach((o) => { o.visible = false; });
    sauce.forEach((s) => { s.visible = false; }); lump.visible = false; sweat.forEach((d) => { d.visible = false; });
    pal.hat.rotation.z = 0.05; setDoors(1);
    sockHeap.visible = t < 5.75; pizzaHeap.visible = t < 12.3; toyHeap.visible = t < 16.3;
    let sk = 0, skP = V(0, 0, 0), du = 0, duP = V(0, 0, 0), sh = 0, shP = V(0, 1.2, 0), st = 0, stP = V(0, 0, 0);
    // Hussly: calm on his stool, eating chips
    const HX = -0.66, HZ = -0.72; stool.position.set(HX, 0, HZ); stool.visible = true; chips.visible = true;
    const sitHero = () => { H.sit(hero, HX, 0.5, HZ, 0.25); hero.applyIdleBreathing(t, 3); const h = H.reach(hero, 'left', V(HX + 0.3, 0.86, HZ + 0.45)); chips.position.copy(front(h, 0.06, 0.1)); const bite = Math.pow(Math.max(0, Math.sin(t * 2.3)), 4); H.reach(hero, 'right', V(HX - 0.34, 0.7, HZ + 0.35).lerp(V(HX + 0.02, 1.2, HZ + 0.4), bite)); hero.joints.head.rotation.y = 0.12; };
    sitHero();
    // clutter on the floor until the big sweep
    clutter.forEach((o, i) => { if (t < 20.9) lie(o); else o.visible = false; });

    if (t < 2.6) { // ================= ten minutes?!
      stand(pal, 0.04, 0.42, 0); const J = pal.joints;
      J.head.rotation.y = t > 1.35 ? Math.sin((t - 1.35) * 7) * 0.55 * (1 - E(t, 2.35, 2.6)) : 0;
      pal.root.position.y = Math.abs(Math.sin(t * 11)) * 0.025;
      const h = H.reach(pal, 'right', V(-0.32, 1.06 + Math.sin(t * 25) * 0.015, 0.82)); myPhone.visible = true; myPhone.position.copy(front(h, 0.16, 0.14)); myPhone.rotation.set(0, 0.14, 0.07 + Math.sin(t * 28) * 0.045);
      H.reach(pal, 'left', V(0.56, 1.05 + Math.sin(t * 17) * 0.08, 0.6));
      mood(t, t < 1.35 ? 'terror' : 'panic'); drops(t, headPos(pal));
      camTo(t, [[-0.03, 1.55, 4.15], [-0.03, 1.27, 0.3]], [[0, 1.66, 4.7], [0, 1.15, 0]], E(t, 1.3, 2.5), [[0.02, 0.03, 0.5]]);
    } else if (t < 8.0) { // ================= socks
      stand(pal, PX, PZ, 0); const J = pal.joints;
      const grab = E(t, 2.6, 2.85), lift = ease.back(seg(t, 2.85, 3.2), 1.2), sniff = E(t, 3.9, 4.3) * (1 - E(t, 4.6, 4.9)), wind = E(t, 5.25, 5.6), rel = E(t, 5.65, 5.8);
      const hp = V(-0.45, 0.66, 0.75).lerp(V(-0.47, 0.62, 0.85), grab).lerp(V(-0.43, 1.12, 0.75), lift).lerp(V(-0.3, 1.04, 0.82), sniff).lerp(V(-0.72, 1.45, 0.45), wind).lerp(V(0.0, 1.55, 0.5), rel).lerp(V(-0.48, 0.66, 0.62), E(t, 5.95, 6.3));
      const h = H.reach(pal, 'right', hp); H.reach(pal, 'left', V(0.34, 0.66, 0.6));
      if (t < 5.75) { heldSock.visible = t > 2.72; heldSock.position.copy(front(h, 0.02, 0.17)); heldSock.rotation.set(0, 0, Math.sin(t * 6) * 0.15); }
      else { fly(heldSock, V(0, 1.65, 0.6), INSIDE, seg(t, 5.75, 6.25), 0.5); [0, 1, 2, 3, 4, 5].forEach((i) => { const s = clutter[[0, 7, 14, 21, 28, 35][i]]; const u = seg(t, 5.8 + i * 0.1, 6.35 + i * 0.1); if (u > 0) fly(s, s.floor, INSIDE, u, 0.9); }); }
      if (t >= 3.7 && t < 4.45) { sk = 1 - seg(t, 4.25, 4.45); skP = heldSock.position.clone().add(V(0, 0.08, 0.05)); }
      // one sock comes back and lands on his hat
      if (t > 6.05) { const u = seg(t, 6.05, 6.55); hatSock.visible = true; const land = pal.hat.localToWorld(V(0.8, 0.12, 0.95)); pal.root.updateMatrixWorld(true); hatSock.position.lerpVectors(INSIDE, land, u); hatSock.position.y += Math.sin(Math.PI * u) * 0.35; hatSock.rotation.set(0, 0, u < 1 ? u * 9 : 1.9); hatSock.scale.setScalar(1.3); }
      J.head.rotation.y = -0.2 * sniff + (t > 5.75 && t < 6.45 ? 0.45 : 0);
      J.head.rotation.x = 0.12 * sniff;
      if (t > 4.5 && t < 5.25) { J.head.rotation.z = Math.sin(t * 22) * 0.09; J.head.rotation.y = 0.3; }
      mood(t, t < 3.9 ? 'joy' : t < 4.45 ? 'sus' : t < 5.3 ? 'pain' : t < 6.55 ? 'smug' : 'deadpan');
      if (t < 3.85) camTo(t, [[0, 1.66, 4.7], [0, 1.15, 0]], SAY, E(t, 2.6, 3.0));
      else if (t < 5.35) camTo(t, SAY, CU, E(t, 3.85, 4.2));
      else if (t < 6.5) camTo(t, CU, THROW, E(t, 5.35, 5.7));
      else camTo(t, THROW, CU, E(t, 6.6, 7.0));
    } else if (t < 14.0) { // ================= old pizza
      stand(pal, PX, PZ, 0); const J = pal.joints;
      const lift = ease.back(seg(t, 8.0, 8.45), 1.2), open = E(t, 9.0, 9.35), out = E(t, 9.55, 9.9), bite = E(t, 9.95, 10.2) * (1 - E(t, 10.35, 10.65)), wind = E(t, 11.9, 12.2), rel = E(t, 12.22, 12.35);
      const hl = H.reach(pal, 'left', V(0.2, 0.7, 0.8).lerp(V(0.33, 0.98, 0.75), lift).lerp(V(0.68, 1.35, 0.4), wind).lerp(V(0.1, 1.45, 0.6), rel).lerp(V(0.48, 0.66, 0.62), E(t, 12.5, 12.85)));
      if (t < 12.3) { heldBox.visible = true; heldBox.position.copy(front(hl, 0.06, 0.17)); heldBox.rotation.set(0.45 * lift, -0.15, 0); lidH.rotation.x = -1.75 * open; }
      else { lidH.rotation.x = 0; fly(heldBox, V(0.1, 1.51, 0.77), INSIDE, seg(t, 12.3, 12.85), 0.5, 2); [1, 8, 15, 22, 29, 36, 43].forEach((c, i) => { const s = clutter[c], u = seg(t, 12.4 + i * 0.09, 12.95 + i * 0.09); if (u > 0) fly(s, s.floor, INSIDE, u, 0.9); }); }
      const mo = H.mouthOf(pal);
      const hr = H.reach(pal, 'right', V(-0.38, 0.66, 0.6).lerp(V(-0.33, 1.08, 0.8), out).lerp(V(-0.44, 0.66, 0.62), E(t, 10.65, 11.0)).lerp(V(-0.22, mo.y - 0.04, 0.82), bite));
      if (t > 9.45 && t < 10.35) { slice.visible = true; slice.position.copy(front(hr, 0.1, 0.15)).lerp(V(mo.x - 0.05, mo.y - 0.04, mo.z + 0.1), bite); const pull = seg(t, 9.45, 9.75); if (pull < 1) { slice.position.lerpVectors(heldBox.position.clone().add(V(0, 0.08, 0)), slice.position.clone(), pull); slice.position.y += Math.sin(Math.PI * pull) * 0.25; } slice.rotation.set(0, 0, -0.5 * bite); slice.scale.setScalar(1.05); }
      if (t >= 10.2) sauce.forEach((s) => { s.visible = true; });
      if (t > 9.3 && t < 9.95) { sk = 0.8; skP = heldBox.position.clone().add(V(0, 0.08, 0)); }
      if (t > 10.3 && t < 11.9) { J.head.rotation.x = Math.sin((t - 10.3) * 18) * 0.05 * (1 - E(t, 10.7, 10.8)); J.head.rotation.z = Math.sin((t - 10.7) * 6) * 0.1 * E(t, 10.75, 10.9) * (1 - E(t, 11.7, 11.9)); }
      mood(t, t < 9.05 ? 'happy' : t < 9.6 ? 'worried' : t < 9.95 ? 'blank' : t < 10.7 ? 'joy' : t < 11.9 ? 'love' : 'smug');
      if (t < 9.0) camTo(t, CU, SAY, E(t, 8.0, 8.3));
      else if (t < 11.9) camTo(t, SAY, CU, E(t, 9.0, 9.4));
      else camTo(t, CU, THROW, E(t, 11.9, 12.25));
    } else if (t < 20.0) { // ================= toys
      stand(pal, PX, PZ, 0); const J = pal.joints;
      const lift = ease.back(seg(t, 14.0, 14.45), 1.2), squeeze = E(t, 15.35, 15.55) * (1 - E(t, 15.7, 15.9)), wind = E(t, 15.95, 16.2), rel = E(t, 16.22, 16.35);
      const hl = H.reach(pal, 'left', V(0.42, 0.75, 0.85).lerp(V(0.31, 0.98, 0.78), lift).lerp(V(0.7, 1.45, 0.45), wind).lerp(V(0.15, 1.5, 0.6), rel).lerp(V(0.46, 0.66, 0.6), E(t, 16.45, 16.8)));
      H.reach(pal, 'right', V(-0.38, 0.66, 0.6));
      if (t < 16.3) { heldDuck.visible = true; heldDuck.position.copy(front(hl, 0.08, 0.17)); heldDuck.rotation.set(0, -0.6, 0); heldDuck.scale.set(1.2 + squeeze * 0.3, 1.2 - squeeze * 0.5, 1.2); }
      else { fly(heldDuck, V(0.15, 1.58, 0.77), INSIDE, seg(t, 16.3, 16.8), 0.5); [2, 9, 16, 23, 30, 37, 44, 3, 10].forEach((c, i) => { const s = clutter[c], u = seg(t, 16.35 + i * 0.07, 16.9 + i * 0.07); if (u > 0) fly(s, s.floor, INSIDE, u, 0.9); }); }
      // the ball bounces back out of the wardrobe and bonks him on the nose
      const nose = H.mouthOf(pal).add(V(0, 0.09, 0.14));
      if (t > 17.25 && t < 17.75) { bonk.visible = true; const u = seg(t, 17.25, 17.75); bonk.position.lerpVectors(INSIDE, nose, u); bonk.position.y += Math.sin(Math.PI * u) * 0.5; bonk.rotation.set(u * 8, u * 5, 0); }
      else if (t >= 17.75 && t < 18.3) { bonk.visible = true; const u = seg(t, 17.75, 18.3); bonk.position.copy(nose).add(V(-u * 1.3, Math.sin(Math.PI * u * 0.8) * 0.3 - u * u * 0.7, u * 0.4)); }
      if (t >= 17.75) { lump.visible = true; lump.scale.setScalar(ease.back(seg(t, 17.75, 18.05)) || 0.01); const k = Math.exp(-(t - 17.75) * 3); J.head.rotation.x = -0.25 * k; J.head.rotation.z = Math.sin(t * 20) * 0.12 * k; st = t > 18.1 ? 1 : 0; stP = headPos(pal).add(V(0, -0.06, 0.5)); }
      if (t > 16.4 && t < 17.3) J.head.rotation.y = 0.45 * E(t, 16.4, 16.6) * (1 - E(t, 17.0, 17.3));
      mood(t, t < 15.3 ? 'happy' : t < 15.95 ? 'grin' : t < 17.75 ? 'smug' : t < 18.9 ? 'pain' : 'dizzy');
      if (t < 15.0) camTo(t, THROW, SAY, E(t, 14.0, 14.3));
      else if (t < 15.95) camTo(t, SAY, CUT, E(t, 15.0, 15.35));
      else if (t < 17.9) camTo(t, CUT, THROW, E(t, 15.95, 16.3));
      else camTo(t, THROW, CU, E(t, 17.9, 18.3), [[17.75, 0.06, 0.4]]);
    } else if (t < 26.0) { // ================= everything!
      const spin = E(t, 20.9, 21.2) * (1 - E(t, 22.35, 22.6)), lean = E(t, 22.4, 22.75);
      const aside = E(t, 24.0, 24.5), x = lerp(lerp(PX + Math.sin((t - 20.9) * 9) * 0.3 * spin, 0.55, lean), 0.97, aside), z = lerp(lerp(PZ, -0.62, lean), -0.3, aside);
      if (t >= 20.9 && t < 21.35) { stand(pal, PX, PZ, 0); const from = front(H.reach(pal, 'left', V(0.3, 1.0, 0.75)), 0.08, 0.14); armful.scale.setScalar(1); fly(armful, from, INSIDE, seg(t, 20.9, 21.35), 0.5, 5); }
      stand(pal, x, z, t > 20.9 && t < 22.6 ? Math.PI * 6 * E(t, 20.9, 22.55) : 0);
      const J = pal.joints;
      if (t < 20.9) { const up = ease.back(seg(t, 20.0, 20.4), 1.2); const hl = H.reach(pal, 'left', V(0.38, 0.66, 0.55).lerp(V(0.3, 1.0, 0.75), up)), hr = H.reach(pal, 'right', V(-0.38, 0.66, 0.6).lerp(V(-0.55, 1.0, 0.7), up)); armful.visible = t > 20.15; armful.position.copy(front(hl, 0.08, 0.14)); armful.scale.setScalar(E(t, 20.15, 20.35) || 0.01); }
      else if (spin > 0.5) { run(pal, t); J.leftArm.rotation.z = 1.7; J.rightArm.rotation.z = -1.7; du = 1; duP = V(x, 0.1, z); }
      else { // back against the bulging doors
        run(pal, t, 0.6 * lean * (1 - E(t, 24.9, 25.1)));
        const down = E(t, 24.0, 24.45); H.reach(pal, 'left', V(x + 0.62, 1.15, z - 0.2).lerp(V(x + 0.42, 0.62, z + 0.08), down)); H.reach(pal, 'right', V(x - 0.62, 1.15, z - 0.2).lerp(V(x - 0.42, 0.62, z + 0.08), down));
      }
      clutter.forEach((o, i) => { if (t < 20.9) return; if ([0, 7, 14, 21, 28, 35, 1, 8, 15, 22, 29, 36, 43, 2, 9, 16, 23, 30, 37, 44, 3, 10].includes(i)) return; const u = seg(t, 20.95 + (i % 11) * 0.11, 21.75 + (i % 11) * 0.11); if (u <= 0) return lie(o); o.visible = u < 1; const a = o.turn + u * 7, p = o.floor.clone().lerp(INSIDE, u * u); p.x += Math.cos(a) * 0.7 * Math.sin(Math.PI * u); p.z += Math.sin(a) * 0.35 * Math.sin(Math.PI * u); p.y += Math.sin(Math.PI * u) * (0.5 + (i % 5) * 0.2); o.position.copy(p); o.rotation.set(u * 9, a, u * 5); });
      // doors: will not close -> Hussly puts one hand on them
      const push = E(t, 24.55, 24.95);
      const bulge = t < 22.4 ? 1 : lerp(lerp(1, 0.34 + Math.abs(Math.sin(t * 8)) * 0.1, E(t, 22.4, 22.75)), 0, push); setDoors(bulge);
      if (t > 22.7 && t < 24.95) { pal.root.position.z += bulge * 0.3 * (1 - aside); }
      // Hussly stands up, walks over and puts one hand on the door
      const go = E(t, 23.6, 24.4);
      if (t > 23.35 && t <= 23.6) { const m = E(t, 23.35, 23.6), a = H.hand(hero, 'left'); const hr = H.reach(hero, 'right', V(HX - 0.34, 0.7, HZ + 0.35).lerp(V(HX + 0.05, 0.86, HZ + 0.5), m)); chips.position.copy(front(a, 0.06, 0.1)).lerp(front(hr, 0.08, 0.1), m); }
      if (t > 23.6) { const sitY = hero.root.position.y, up = E(t, 23.6, 23.95); stand(hero, lerp(HX, -0.2, go), lerp(HZ, -0.4, go), lerp(0.25, 0.7, go)); if (go < 1 && up >= 1) run(hero, t * 0.5, 0.6); if (up < 1) { hero.root.position.y = sitY * (1 - up); for (const [l, k] of [['leftLeg', 1], ['rightLeg', -1]]) hero.joints[l].rotation.set(-1.32 * (1 - up), k * 0.12 * (1 - up), 0); } hero.applyIdleBreathing(t, 3); const th = bulge * 1.95, edge = V(WX - 0.56 + 0.27 * Math.cos(th), 1.34, WF + 0.12 + 0.27 * Math.sin(th)); H.reach(hero, 'left', V(HX + 0.3, 0.9, HZ + 0.4).lerp(edge, E(t, 24.15, 24.55))); const hr = H.reach(hero, 'right', V(HX + 0.05, 0.86, HZ + 0.5).lerp(V(hero.root.position.x - 0.22, 0.88, hero.root.position.z + 0.45), E(t, 23.6, 24.0))); chips.position.copy(front(hr, 0.08, 0.1)); hero.joints.head.rotation.y = -0.25; }
      if (t >= 24.95) { du = Math.max(0, 1 - (t - 24.95) * 1.5); duP = V(WX, 0.1, -0.7); }
      mood(t, t < 20.9 ? 'grin' : t < 22.6 ? 'angry' : t < 24.6 ? 'panic' : t < 24.95 ? 'shock' : t < 25.4 ? 'blank' : 'happy');
      if (t > 22.6 && t < 24.9) drops(t, headPos(pal));
      if (t < 20.9) camTo(t, CU, SAY, E(t, 20.0, 20.3));
      else if (t < 23.6) camTo(t, SAY, WIDE, E(t, 20.9, 21.2), [[22.55, 0.04, 0.5]]);
      else camTo(t, WIDE, [[0.17, 1.65, 5.15], [0.17, 1.18, -0.5]], E(t, 23.6, 24.4), [[24.95, 0.07, 0.4]]);
    } else if (t < 31.3) { // ================= perfect. Mom.
      setDoors(0);
      chips.visible = false; stool.visible = false; hero.root.visible = false;
      const walk = E(t, 26.3, 27.4), toW = E(t, 28.55, 29.3), mx = lerp(lerp(1.8, 0.62, walk), 0.92, toW), mz = lerp(0.1, -0.45, toW);
      stand(pal, -0.38, 0.18, 0); const J = pal.joints; hang(pal);
      J.head.rotation.y = 0.35 * E(t, 27.0, 27.4);
      if (t < 27.0) J.head.rotation.z = Math.sin(t * 5) * 0.07;
      stand(mom, mx, mz, t < 27.4 ? lerp(-1.0, -0.15, E(t, 27.0, 27.4)) : lerp(-0.15, -1.35, toW));
      if (walk < 1 || (toW > 0 && toW < 1)) { run(mom, t * 0.55, 0.55); }
      if (toW <= 0) hang(mom);
      if (t > 27.4 && t < 28.55) { const k = E(t, 27.4, 27.65) * (1 - E(t, 28.3, 28.55)); H.reach(mom, 'right', V(mx - 0.42, 0.62, mz + 0.08).lerp(V(mx - 0.5, 1.2, mz + 0.35), k)); H.reach(mom, 'left', V(mx + 0.42, 0.62, mz + 0.08).lerp(V(mx + 0.55, 1.2, mz + 0.35), k)); mom.joints.head.rotation.y = Math.sin((t - 27.4) * 5) * 0.3; }
      if (toW > 0) { const rest = H.hand(mom, 'left'); H.reach(mom, 'left', rest.lerp(V(0.42, 1.25, -0.6), E(t, 29.0, 29.6))); }
      momMood(t, t < 27.3 ? 'blank' : t < 28.55 ? 'joy' : 'happy');
      mood(t, t < 29.1 ? 'grin' : t < 29.8 ? 'shock' : 'terror');
      if (t > 29.5) { drops(t, headPos(pal)); J.head.rotation.z = Math.sin(t * 40) * 0.025; }
      if (t < 29.6) { sh = 1; shP = V(0.0, 1.3, -0.4); }
      if (t < 28.55) camTo(t, [[0.14, 1.72, 5.6], [0.14, 1.15, -0.2]], [[0.12, 1.65, 5.2], [0.12, 1.2, -0.2]], E(t, 26, 28.5));
      else camTo(t, [[0.12, 1.65, 5.2], [0.12, 1.2, -0.2]], [[0.14, 1.6, 5.4], [0.14, 1.2, -0.2]], E(t, 28.6, 30.6));
    } else if (t < 33.45) { // ================= Grandma?!
      setDoors(0);
      stand(mom, 0.0, 0.1, 0); const J = mom.joints; const up = ease.back(seg(t, 31.35, 31.8), 1.3);
      const h = H.reach(mom, 'right', V(-0.3, 0.7, 0.35).lerp(V(-0.4, 1.12, 0.55), up)); momPhone.visible = true; momPhone.position.copy(front(h, 0.16, 0.14)); momPhone.rotation.set(0, 0.14, 0.06);
      H.reach(mom, 'left', V(0.42, 0.66, 0.2).lerp(V(0.55, 1.15, 0.4), E(t, 32.4, 32.6)));
      J.head.rotation.y = -0.25 * E(t, 31.6, 31.9) * (1 - E(t, 32.3, 32.45));
      if (t > 32.4) { J.head.rotation.z = Math.sin(t * 30) * 0.04; mom.root.position.y = Math.abs(Math.sin(t * 14)) * 0.025; drops(t, headPos(mom)); }
      momMood(t, t < 31.9 ? 'happy' : t < 32.35 ? 'shock' : 'terror');
      chips.visible = false; stool.visible = false; hero.root.visible = false;
      camTo(t, [[-0.03, 1.55, 3.9], [-0.03, 1.28, 0]], [[-0.05, 1.53, 3.55], [-0.05, 1.3, 0]], E(t, 31.3, 33.3), [[32.45, 0.05, 0.5]]);
    } else { // ================= now she does it
      const open = E(t, 34.85, 35.05), av = seg(t, 35.05, 36.0);
      setDoors(open);
      // Mom runs with her own armful and yanks the wardrobe open
      const r1 = seg(t, 33.45, 34.15), r2 = E(t, 34.2, 34.8);
      const mx = t < 34.2 ? lerp(-0.2, -0.42, ease.inOut(r1)) : lerp(-0.42, 0.55, r2), mz = t < 34.2 ? 0.1 : lerp(0.1, -0.35, r2);
      stand(mom, mx, mz, t < 34.2 ? -0.9 * E(t, 33.45, 33.65) : t < 34.45 ? lerp(-0.9, 1.0, E(t, 34.2, 34.4)) : lerp(1.0, 0.0, E(t, 34.6, 34.85)));
      if (t < 34.8) run(mom, t, 1);
      const hr = H.reach(mom, 'right', V(mx - 0.4, 0.95, mz + 0.4).lerp(V(0.35, 1.15, -0.75), E(t, 34.65, 34.85)).lerp(V(0.05, 1.2, 0.05), av));
      H.reach(mom, 'left', V(mx + 0.4, 0.95, mz + 0.4).lerp(V(1.0, 1.25, 0.0), av));
      if (t < 35.1) { armful.visible = true; armful.scale.setScalar(1); armful.position.copy(front(H.hand(mom, 'left'), 0.08, 0.14)); armful.position.lerp(V(mx + 0.4, 1.0, mz + 0.5), E(t, 34.65, 34.85)); }
      // the avalanche: everything comes out and buries her to the chest
      clutter.forEach((o, i) => { const a = i * 2.39996, k = i / 46, r = 0.14 + 0.5 * Math.sqrt(1 - k) * (0.7 + (i % 3) * 0.15); const end = V(0.55 + Math.cos(a) * r, 0.07 + k * 1.02, -0.35 + Math.sin(a) * r * 0.62); if (end.y > 0.6 && end.z > -0.2) end.z = -0.2; const u = seg(t, 34.98 + (i % 13) * 0.035, 35.5 + (i % 13) * 0.05 + k * 0.2); if (u <= 0) { o.visible = false; return; } o.visible = true; o.position.lerpVectors(INSIDE, end, u); o.position.y += Math.sin(Math.PI * u) * 0.55; o.rotation.set(u * 6 + o.tilt, a * u + o.turn, u < 1 ? u * 4 : 0); o.scale.setScalar(1.3); });
      if (t > 35.05 && t < 36.4) { du = 1 - seg(t, 35.6, 36.4); duP = V(0.55, 0.1, 0); }
      const down = seg(t, 35.1, 35.5); mom.root.position.y -= 0.22 * down; mom.joints.head.rotation.z = Math.sin((t - 35.2) * 16) * 0.18 * Math.exp(-Math.max(0, t - 35.2) * 2.5) * down;
      if (t > 36.0) { mom.joints.head.rotation.y = -0.3 * E(t, 36.0, 36.3); momSock.visible = true; momSock.position.copy(mom.parts.head.localToWorld(V(0.35, 0.8, 0.55))); momSock.rotation.set(0.2, 0, 1.8); momSock.scale.setScalar(1.3); }
      momMood(t, t < 34.9 ? 'panic' : t < 35.9 ? 'scream' : t < 37.4 ? 'teary' : 'blank');
      // the farmer: watches, then, very smug, shows her the time
      const come = E(t, 36.65, 37.4), px = lerp(-1.6, -0.27, come);
      if (t > 36.65) { stand(pal, px, 0.55, lerp(0.8, 0.12, E(t, 37.3, 37.55))); if (come < 1) run(pal, t, 0.7); const h = H.reach(pal, 'right', V(px - 0.38, 0.62, 0.62).lerp(V(px - 0.24, 0.98, 1.0), E(t, 37.15, 37.55))); H.reach(pal, 'left', V(px + 0.4, 0.66, 0.62)); { myPhone.visible = true; myPhone.show(sNine); myPhone.position.copy(front(h, 0.14, 0.13)); myPhone.rotation.set(0, 0.14, 0.05); } pal.joints.head.rotation.z = -0.08 * E(t, 37.5, 37.8); pal.joints.head.rotation.y = lerp(0.3, -0.05, E(t, 38.9, 39.2)); mood(t, 'smug'); }
      hero.root.visible = false; chips.visible = false; stool.visible = false;
      const side = lerp(0.05, 0.34, E(t, 34.25, 34.75));
      if (t < 36.7) camTo(t, [[side, 1.7, 4.9], [side, 1.1, -0.2]], [[0.4, 1.55, 4.1], [0.4, 1.05, -0.3]], E(t, 35.6, 36.3), [[35.05, 0.09, 0.8]]);
      else camTo(t, [[0.4, 1.55, 4.1], [0.4, 1.05, -0.3]], [[-0.02, 1.58, 4.95], [-0.02, 1.14, 0.1]], E(t, 36.7, 37.5));
    }
    if (t < 8.0) myPhone.show(sMom);
    noRed();
    stink.update(t, skP.x, skP.y, skP.z, sk, 0.45, 0.07, 0.16); dust.update(t * 2.2, duP.x, duP.y, duP.z, du, 0.55, 0.55, 0.34); shine.update(t, shP.x, shP.y, shP.z, 0.8, sh); stars.update(t, stP.x, stP.y, stP.z, 0.34, st);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.45, 0.95], exposure: 1.04 };
}
