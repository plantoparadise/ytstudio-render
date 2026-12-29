// "How the printer works": inside the printer a tiny worker in a yellow helmet paints every page by hand.
// One heart -> ten cats -> a giant rainbow -> one hundred dragons. The worker has his OWN tiny printer: inside it, a tiny Hussly.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.02, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.living({ wall: '#8fd0c6', sofaColor: '#e8704f' });
  const TOP = 0.52; H.table({ x: 0, y: TOP, z: 0.7, w: 2.5, d: 0.86 });
  const h01 = (i, n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return v - Math.floor(v); };
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const FONT = 'Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif';

  // ---------- pictures ----------
  const heart = (g, x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); g.fill(); };
  const cat = (g, x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x + q * s * 0.95, y - s * 0.2); g.lineTo(x + q * s * 0.85, y - s * 1.35); g.lineTo(x + q * s * 0.2, y - s * 0.9); g.fill(); } g.fillStyle = '#231a14'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * s * 0.38, y - s * 0.1, s * 0.13, s * 0.19, 0, 0, 7); g.fill(); } g.strokeStyle = '#231a14'; g.lineWidth = s * 0.08; g.lineCap = 'round'; g.beginPath(); g.arc(x - s * 0.15, y + s * 0.3, s * 0.15, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(x + s * 0.15, y + s * 0.3, s * 0.15, 0, Math.PI); g.stroke(); for (const q of [-1, 1]) for (const d of [0.15, 0.4]) { g.beginPath(); g.moveTo(x + q * s * 0.55, y + s * d); g.lineTo(x + q * s * 1.3, y + s * (d - 0.1)); g.stroke(); } };
  const rainbow = (g, w, h, p = 1) => { const C = ['#ef3b36', '#ff8c1a', '#ffd21f', '#3fbf4a', '#2f8fe8', '#8a52d9']; g.lineWidth = w * 0.062; g.lineCap = 'round'; C.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(w / 2, h * 0.82, w * (0.45 - i * 0.058), Math.PI, Math.PI * (1 + clamp01(p * 1.5 - i * 0.1))); g.stroke(); }); };
  const dragon = (g, x, y, s) => { g.fillStyle = '#2faa4a'; g.beginPath(); g.ellipse(x, y + s * 0.35, s * 0.62, s * 0.5, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * 0.25, y - s * 0.4, s * 0.45, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + s * 0.68, y - s * 0.28, s * 0.3, s * 0.22, 0, 0, 7); g.fill(); g.fillStyle = '#e8352c'; g.beginPath(); g.moveTo(x - s * 0.3, y); g.lineTo(x - s * 1.05, y - s * 0.75); g.lineTo(x - s * 0.8, y + s * 0.25); g.fill(); g.fillStyle = '#ffd21f'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - s * 0.22 + i * s * 0.2, y - s * 0.68); g.lineTo(x - s * 0.1 + i * s * 0.2, y - s * 1.08); g.lineTo(x + s * 0.06 + i * s * 0.2, y - s * 0.76); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 0.3, y - s * 0.48, s * 0.14, 0, 7); g.fill(); g.fillStyle = '#151515'; g.beginPath(); g.arc(x + s * 0.34, y - s * 0.47, s * 0.07, 0, 7); g.fill(); g.fillStyle = '#ff8c1a'; g.beginPath(); g.moveTo(x + s * 0.95, y - s * 0.3); g.lineTo(x + s * 1.4, y - s * 0.55); g.lineTo(x + s * 1.22, y - s * 0.25); g.lineTo(x + s * 1.45, y - s * 0.05); g.fill(); };
  const PIC = [
    (g, w, h, p) => { if (p <= 0) return; g.save(); g.beginPath(); g.rect(0, 0, w, h * p); g.clip(); heart(g, w / 2, h / 2, w * 0.3, '#e8262f'); g.restore(); },
    (g, w, h, p) => { const P = [[0.2, 0.18], [0.5, 0.16], [0.8, 0.19], [0.18, 0.43], [0.5, 0.41], [0.82, 0.44], [0.2, 0.67], [0.51, 0.66], [0.8, 0.68], [0.5, 0.88]]; for (let i = 0; i < Math.round(p * 10); i++) cat(g, w * P[i][0], h * P[i][1], w * 0.1, ['#ff9422', '#8d8f9c', '#f2c14e'][i % 3]); },
    (g, w, h, p) => rainbow(g, w, h, p),
    (g, w, h, p) => { if (p > 0) dragon(g, w * 0.46, h * 0.54, w * 0.29 * Math.min(1, p * 1.4)); },
  ];
  const paper = (draw, w = 320, h = 320) => tex(w, h, (g) => { g.fillStyle = '#f1ede2'; g.fillRect(0, 0, w, h); draw(g, w, h); g.strokeStyle = '#c9c4b6'; g.lineWidth = 8; g.strokeRect(2, 2, w - 4, h - 4); });
  const flat = (map) => new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.06, roughness: 0.8, side: THREE.DoubleSide });
  const full = PIC.map((d) => flat(paper((g, w, h) => d(g, w, h, 1))));
  const stages = PIC.map((d) => Array.from({ length: 11 }, (_, k) => flat(paper((g, w, h) => d(g, w, h, k / 10)))));

  // ---------- the printer (open front) ----------
  const W = 1.18, Y0 = TOP + 0.08, Y1 = Y0 + 0.56, LID = Y1 + 0.09, ZB = 0.42, ZF = 1.02;
  const shellM = std('#2f57c8', { roughness: 0.4 }), trim = std('#ffc62e', { roughness: 0.35 }), dk = std('#262a36', { roughness: 0.5 });
  const pr = group();
  put(pr, box(W, 0.08, ZF - ZB, 0.03), shellM, 0, TOP + 0.04, (ZF + ZB) / 2);
  put(pr, box(W, 0.09, ZF - ZB + 0.02, 0.035), shellM, 0, Y1 + 0.045, (ZF + ZB) / 2);
  for (const s of [-1, 1]) { put(pr, box(0.07, 0.6, ZF - ZB, 0.025), shellM, s * (W / 2 - 0.035), Y0 + 0.28, (ZF + ZB) / 2); }
  put(pr, box(W - 0.1, 0.022, 0.03, 0.008), trim, 0, Y1 + 0.02, ZF + 0.012); put(pr, box(W - 0.1, 0.022, 0.03, 0.008), trim, 0, Y0 - 0.025, ZF + 0.002);
  const wallT = tex(256, 128, (g, w, h) => { g.fillStyle = '#ffd990'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcb6b'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, h); });
  put(pr, box(W - 0.1, 0.57, 0.03, 0.01), std('#ffffff', { map: wallT, emissive: '#ffffff', emissiveMap: wallT, emissiveIntensity: 0.04 }), 0, Y0 + 0.28, ZB + 0.015);
  put(pr, box(W - 0.14, 0.012, ZF - ZB - 0.05, 0.004), H.mats.wood, 0, Y0 + 0.006, (ZF + ZB) / 2);
  const gear = (x, y, r, col) => { const g = group(pr); g.position.set(x, y, ZB + 0.045); put(g, new THREE.CylinderGeometry(r, r, 0.022, 24), std(col, { metalness: 0.4, roughness: 0.4 })).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; put(g, box(r * 0.3, r * 0.3, 0.02, 0.003), std(col, { metalness: 0.4 }), Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0).rotation.z = a; } return g; };
  const gears = [gear(-0.14, Y0 + 0.45, 0.065, '#c9d0d8'), gear(-0.015, Y0 + 0.49, 0.04, '#e8b84a')];
  const inLight = new THREE.PointLight('#ffe6b0', 0.55, 1.6, 1.3); inLight.position.set(-0.05, Y1 - 0.08, 0.95); scene.add(inLight);
  // slots, button, lamp
  put(pr, box(0.34, 0.012, 0.06, 0.004), dk, 0.36, LID + 0.002, 0.62); put(pr, box(0.2, 0.012, 0.05, 0.004), dk, -0.36, LID + 0.002, 0.76);
  put(pr, new THREE.CylinderGeometry(0.085, 0.095, 0.03, 32), dk, 0.4, LID + 0.012, 0.82);
  const button = put(pr, new THREE.CylinderGeometry(0.062, 0.062, 0.045, 32), std('#ff2d2d', { emissive: '#c01010', emissiveIntensity: 0.6, roughness: 0.3 }), 0.4, LID + 0.045, 0.82);
  // paint pots
  const PC = ['#e8262f', '#ff9422', '#2f8fe8', '#3fbf4a'];
  PC.forEach((c, i) => { const x = 0.13 + i * 0.105; put(pr, new THREE.CylinderGeometry(0.036, 0.031, 0.065, 18), std('#d9dde6', { metalness: 0.4, roughness: 0.35 }), x, Y0 + 0.042, 0.95); put(pr, new THREE.CylinderGeometry(0.032, 0.032, 0.008, 18), std(c, { roughness: 0.2 }), x, Y0 + 0.077, 0.95); });
  // easel with the page being painted
  const easel = group(pr); easel.position.set(0.26, Y0, 0.72); easel.rotation.y = -0.3;
  for (const s of [-1, 1]) put(easel, box(0.022, 0.46, 0.022, 0.006), H.mats.darkWood, s * 0.13, 0.22, -0.035).rotation.z = s * 0.1;
  put(easel, box(0.34, 0.025, 0.05, 0.008), H.mats.darkWood, 0, 0.09, 0);
  const canvas = put(easel, new THREE.PlaneGeometry(0.34, 0.34), stages[0][0], 0, 0.27, 0.005); canvas.castShadow = false;

  // ---------- order cards on the lid (ready from the first frame) ----------
  const NAMES = ['1', '10', 'BIG', '100'];
  const cards = NAMES.map((n, i) => { const m = flat(tex(256, 320, (g, w, h) => { g.fillStyle = '#f1ede2'; g.fillRect(0, 0, w, h); if (i === 0) heart(g, 128, 112, 76, '#e8262f'); else if (i === 1) cat(g, 128, 128, 68, '#ff9422'); else if (i === 2) rainbow(g, 256, 210); else dragon(g, 116, 134, 76); g.fillStyle = '#23283a'; g.fillRect(0, 222, w, h - 222); g.fillStyle = '#ffffff'; g.font = `900 80px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, 274); })); const o = new THREE.Mesh(box(0.14, 0.175, 0.016, 0.006), [dk, dk, dk, dk, m, dk]); o.castShadow = true; scene.add(o); return o; });
  const rowX = (i) => -0.46 + i * 0.158, rowP = (i) => V(rowX(i), LID + 0.088, 0.95);

  // ---------- the worker's OWN tiny printer (planted) ----------
  const TX = -0.36, TY = Y0 + 0.082, TZ = 0.83;
  put(pr, box(0.3, 0.08, 0.2, 0.012), H.mats.darkWood, TX, Y0 + 0.04, TZ);
  const mini = group(pr); mini.position.set(TX, TY, TZ);
  put(mini, box(0.31, 0.022, 0.19, 0.007), shellM, 0, 0.011, 0); put(mini, box(0.31, 0.03, 0.2, 0.01), shellM, 0, 0.232, 0);
  for (const s of [-1, 1]) put(mini, box(0.022, 0.21, 0.19, 0.007), shellM, s * 0.144, 0.12, 0);
  put(mini, box(0.27, 0.2, 0.012, 0.003), std('#e0a94e', { emissive: '#ffb040', emissiveIntensity: 0.08 }), 0, 0.12, -0.088);
  put(mini, box(0.29, 0.008, 0.01, 0.002), trim, 0, 0.234, 0.104);
  const door = put(mini, box(0.268, 0.198, 0.012, 0.004), std('#aab6cc', { roughness: 0.35 }), 0, 0.12, 0.09);
  for (let i = 0; i < 3; i++) put(door, box(0.2, 0.008, 0.006, 0.002), dk, 0, -0.04 + i * 0.04, 0.008);
  const mbtn = put(mini, new THREE.CylinderGeometry(0.028, 0.028, 0.024, 20), std('#ff2d2d', { emissive: '#c01010', emissiveIntensity: 0.7 }), 0.085, 0.256, 0.07);
  put(mini, box(0.11, 0.004, 0.022, 0.001), dk, -0.04, 0.249, 0);
  const mEasel = put(mini, new THREE.PlaneGeometry(0.085, 0.085), full[3], 0.078, 0.09, -0.02); mEasel.rotation.y = -0.35; mEasel.castShadow = false;
  const tinyLight = new THREE.PointLight('#fff0cc', 0, 0.7, 1.2); tinyLight.position.set(TX - 0.03, TY + 0.18, TZ + 0.14); scene.add(tinyLight);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const worker = avatarKit.createAvatar({ skin: '#c98a5e', shirt: '#ff7a1f', pants: '#3a3d4a', shoe: '#2a1d16', shirtStyle: 'tee', longSleeve: false, hair: 'short', hairColor: '#24140e', height: 1.0 }, { name: 'worker', contactShadow: false }); scene.add(worker.root); worker.root.scale.setScalar(0.25);
  { const hm = std('#ffd21a', { roughness: 0.3, emissive: '#7a5a00', emissiveIntensity: 0.35 }), head = worker.parts.head; const d = put(head, new THREE.SphereGeometry(0.8, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 0.42, 0); d.scale.y = 0.82; put(head, new THREE.CylinderGeometry(0.92, 0.92, 0.09, 36), hm, 0, 0.44, 0.04); put(head, box(0.2, 0.12, 1.4, 0.05), hm, 0, 1.06, 0); }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root); hero.root.scale.setScalar(0.103);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  // paint marks on the worker (never over eyes or mouth)
  const blob = (part, col, x, y, z, r, sy = 0.75) => { const g = group(part); g.position.set(x, y, z); const m = std(col, { roughness: 0.3, emissive: col, emissiveIntensity: 0.25 }); for (const [a, b, k] of [[0, 0, 1], [0.9, 0.3, 0.45], [-0.7, -0.5, 0.5], [0.2, -0.9, 0.35], [-0.6, 0.7, 0.3]]) { const s = put(g, new THREE.SphereGeometry(r * k, 14, 10), m, a * r, b * r * sy, 0); s.scale.set(1.1, sy, 0.14); s.castShadow = false; } return g; };
  const WH = worker.parts.head, WT = worker.parts.torso;
  const mark1 = [blob(WH, '#e8262f', -0.45, -0.25, 0.63, 0.17)];
  const mark2 = [blob(WH, '#ff9422', 0.44, -0.24, 0.63, 0.19), blob(WT, '#8d8f9c', -0.4, 0.1, 0.55, 0.3)];
  const mark3 = [blob(WH, '#2f8fe8', 0, 0.95, 0.66, 0.34), blob(WH, '#e8262f', -0.5, -0.2, 0.63, 0.19), blob(WH, '#3fbf4a', 0.5, -0.3, 0.63, 0.16), blob(WT, '#ffd21f', 0.35, 0.3, 0.55, 0.35), blob(WT, '#8a52d9', -0.4, -0.25, 0.55, 0.3)];
  const drips = [-0.55, 0.05, 0.6].map((x, i) => { const s = put(WH, new THREE.CapsuleGeometry(0.09, 0.22, 6, 10), std('#2f8fe8', { emissive: '#1a5aa0', emissiveIntensity: 0.4 }), x, 0.38, 0.86); s.scale.z = 0.4; return s; });

  // brushes, roller, bucket, cup
  const brush = (col) => { const g = group(); g.h = put(g, new THREE.CylinderGeometry(0.008, 0.008, 1, 10), H.mats.darkWood); g.tip = put(g, new THREE.CapsuleGeometry(0.018, 0.025, 6, 10), std(col, { emissive: col, emissiveIntensity: 0.3 })); g.col = (c) => { g.tip.material.color.set(c); g.tip.material.emissive.set(c); }; return g; };
  const aim = (g, from, to) => { const d = to.clone().sub(from), L = Math.max(0.03, d.length()); g.visible = true; g.position.copy(from); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.h.scale.y = L; g.h.position.y = L / 2; g.tip.position.y = L; };
  const br = brush('#e8262f'), br2 = brush('#2f8fe8'), hbr = brush('#2faa4a');
  const roller = brush('#ff9422'); roller.tip.geometry = new THREE.CylinderGeometry(0.036, 0.036, 0.13, 20); roller.tip.rotation.z = Math.PI / 2;
  const bucket = group(); put(bucket, new THREE.CylinderGeometry(0.075, 0.058, 0.11, 24, 1, true), std('#c9d0d8', { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide })); put(bucket, new THREE.CylinderGeometry(0.07, 0.07, 0.01, 24), std('#2f8fe8', { emissive: '#1a5aa0', emissiveIntensity: 0.4 }), 0, 0.045, 0); put(bucket, new THREE.TorusGeometry(0.075, 0.006, 8, 24), std('#8a909c'), 0, 0.055, 0).rotation.x = Math.PI / 2;
  const pour = H.bits(40, '#2f8fe8', 0.022);
  const cup = group(); put(cup, new THREE.CylinderGeometry(0.035, 0.027, 0.075, 18), std('#ff4f8b', { roughness: 0.3 })); put(cup, new THREE.CylinderGeometry(0.005, 0.005, 0.08, 8), std('#ffffff'), 0.012, 0.055, 0).rotation.z = -0.3;
  const zz = H.sparkles(8), stars = H.sparkles(10);

  // ---------- pages coming out of the top ----------
  const PG = new THREE.PlaneGeometry(0.32, 0.32);
  const out = put(scene, PG, full[0]);
  const cats = Array.from({ length: 14 }, () => put(scene, new THREE.PlaneGeometry(0.2, 0.2), full[1]));
  const big = put(scene, new THREE.PlaneGeometry(1.5, 1.0), flat(paper((g, w, h) => rainbow(g, w, h), 480, 326)));
  const flood = Array.from({ length: 120 }, (_, i) => { const m = put(scene, new THREE.PlaneGeometry(0.2, 0.2), full[3]); m.castShadow = false; return m; });
  const tflood = Array.from({ length: 26 }, () => { const m = put(scene, new THREE.PlaneGeometry(0.075, 0.075), full[3]); m.castShadow = false; return m; });

  const face = new THREE.PointLight('#ffd9b0', 2.0, 5, 1.4); scene.add(face); face.position.set(0.5, 1.75, 1.7);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

  // who is speaking: the worker's lines, all others are the farmer's
  const lips = callMouth(timings), WORKER = [[22.25, 25.4], [29.9, 33]];
  const workerTalks = (t) => WORKER.some(([a, b]) => t >= a && t < b);
  const pMood = (t, f) => pal.setFace(talkFace(f, workerTalks(t) ? -1 : lips(t)));
  const wMood = (t, f) => worker.setFace(talkFace(f, workerTalks(t) ? lips(t) : -1));

  // ---------- timeline ----------
  const S = [0, 6.2, 12.8, 20.4];          // step starts
  const IN = [[1.7, 4.2], [7.9, 10.5], [14.75, 18.1], [22.25, 25.3]]; // inside the printer
  const TINY = [25.3, 27.8], PILE = 27.8, EASY = 30.0;
  const WIDE = [[0, 1.5, 4.55], [0, 1.23, 0.7]], INSIDE = [[0.04, 0.99, 2.95], [0.04, 0.9, 0.78]];
  const WX = -0.03, WZ = 0.82;

  const stand = (x, y, z, ry = 0) => { worker.resetPose(); worker.root.visible = true; worker.root.position.set(x, y, z); worker.root.rotation.set(0, ry, 0); };
  const sh = (side) => worker.joints[side + 'Arm'].getWorldPosition(V(0, 0, 0));

  function workerAct(t) {
    br.visible = br2.visible = roller.visible = false; cup.visible = false; bucket.visible = false; pour.burst(-1, 0, 0, 0);
    [...mark1, ...mark2, ...mark3].forEach((m) => { m.visible = false; }); drips.forEach((d) => { d.visible = false; });
    const step = t < S[1] ? 0 : t < S[2] ? 1 : t < S[3] ? 2 : 3;
    canvas.visible = true; canvas.scale.setScalar(1); canvas.material = stages[step][0]; easel.position.set(0.26, Y0, 0.72); easel.visible = t < EASY;
    stand(WX, Y0 + 0.012, WZ, 0.12); worker.applyIdleBreathing(t, 2); const J = worker.joints;
    const paintPt = (u, v) => easel.localToWorld(V(u * 0.13, 0.27 + v * 0.13, 0.03));
    const paint = (side, b, col, p) => { b.col(col); const s = side === 'left' ? 1 : -1; const h = H.reach(worker, side, sh(side).add(V(s * 0.06 + 0.04, -0.03 + p.y * 0.0, 0.14))); aim(b, h, p); };
    easel.updateMatrixWorld(true);
    if (step === 0) {
      if (t < 1.7) { // the bell: he jumps awake
        const up = Math.abs(Math.sin(clamp01(t / 0.55 + 0.35) * Math.PI)) * (t < 0.36 ? 1 : 0); worker.root.position.y += up * 0.07 + (t > 0.36 && t < 0.8 ? Math.abs(Math.sin((t - 0.36) * 14)) * 0.012 : 0);
        J.leftArm.rotation.z = 2.3 * (1 - E(t, 0.9, 1.3)); J.rightArm.rotation.z = -2.3 * (1 - E(t, 0.9, 1.3)); wMood(t, t < 0.9 ? 'shock' : 'happy');
      } else {
        const p = seg(t, 2.0, 3.35); canvas.material = stages[0][Math.round(p * 10)];
        if (t < 3.45) { const y = 1 - 2 * p; paint('left', br, '#e8262f', paintPt(Math.sin(t * 13) * 0.8 * (t > 2 ? 1 : 0.2), y)); J.head.rotation.y = 0.12; J.head.rotation.z = Math.sin(t * 6) * 0.08; wMood(t, 'happy'); }
        else { const k = spring(t, 3.45, 2.5, 6); J.head.rotation.y = -0.12; J.leftArm.rotation.z = 2.4 * E(t, 3.45, 3.65); worker.root.position.y += Math.max(0, Math.sin((t - 3.45) * 9)) * 0.03 * (1 - seg(t, 3.9, 4.2)); wMood(t, 'joy'); }
      }
      if (t > 2.5) mark1.forEach((m) => { m.visible = true; });
    } else if (step === 1) {
      const a = IN[1][0], p = seg(t, a + 0.15, a + 1.7); canvas.material = stages[1][Math.round(p * 10)];
      if (t < a + 1.75) { const f = 27; paint('left', br, '#ff9422', paintPt(0.35 + Math.sin(t * f) * 0.55, Math.cos(t * 19) * 0.8)); paint('right', br2, '#2f8fe8', paintPt(-0.45 + Math.cos(t * 23) * 0.5, Math.sin(t * f) * 0.8)); worker.root.position.y += Math.abs(Math.sin(t * 17)) * 0.012; J.head.rotation.y = Math.sin(t * 11) * 0.2; wMood(t, 'worried'); }
      else { J.torso.rotation.x = 0.14; J.head.rotation.x = 0.04; const s = Math.sin((t - a) * 11); J.torso.rotation.z = s * 0.03; wMood(t, 'dizzy'); stars.update(t, WX, Y0 + 0.5, WZ + 0.12, 0.09, 0.5); }
      if (t > a + 0.5) mark2.forEach((m) => { m.visible = true; });
    } else if (step === 2) {
      const a = IN[2][0], HIT = a + 1.45, p = seg(t, a + 0.15, a + 1.2) * 0.45 + seg(t, a + 2.7, a + 3.1) * 0.55; canvas.material = stages[2][Math.round(p * 10)]; canvas.scale.setScalar(1.18);
      if (t < a + 1.25) { const x = 0.3 + Math.cos(t * 7) * 0.12; paint('left', roller, ['#ef3b36', '#ffd21f', '#3fbf4a', '#2f8fe8'][Math.floor(t * 4) % 4], paintPt(Math.cos(t * 7) * 0.8, 0.2 + Math.abs(Math.sin(t * 7)) * 0.6)); worker.root.position.y += Math.abs(Math.sin(t * 7)) * 0.02; wMood(t, 'angry'); }
      else if (t < a + 2.55) { paint('left', roller, '#ef3b36', paintPt(-0.7, -0.6)); wMood(t, t < HIT - 0.02 ? 'sus' : t < HIT + 0.45 ? 'shock' : 'deadpan'); if (t < HIT) J.head.rotation.x = -0.2 * E(t, a + 1.25, HIT - 0.05); else J.head.rotation.x = 0.05; }
      else { paint('left', roller, '#8a52d9', paintPt(lerp(-0.8, 0.9, E(t, a + 2.65, a + 3.1)), Math.sin(seg(t, a + 2.65, a + 3.1) * Math.PI) * 0.8)); wMood(t, t < a + 3.05 ? 'angry' : 'deadpan'); }
      // the bucket falls off the shelf onto his helmet
      if (t > HIT - 0.35) { const fall = ease.in(seg(t, HIT - 0.35, HIT)), off = E(t, HIT + 0.5, HIT + 0.85); bucket.visible = off < 1; bucket.position.set(WX - 0.02 - off * 0.2, lerp(Y1 + 0.08, Y0 + 0.5, fall) - off * off * 0.45, WZ + 0.02); bucket.rotation.z = lerp(0.3, Math.PI, fall) + off * 1.5; }
      if (t > HIT) { pour.burst(t - HIT, WX, Y0 + 0.46, WZ + 0.08, 0.14, Y0); mark3.forEach((m) => { m.visible = true; }); drips.forEach((d, i) => { d.visible = true; const u = seg(t, HIT, HIT + 0.8 + i * 0.2); d.scale.y = 0.3 + u * 0.9; d.position.y = 0.42 - u * 0.1; }); }
    } else {
      const a = IN[3][0]; canvas.material = stages[3][0];
      const go = E(t, 23.45, 23.95), x = lerp(WX, -0.11, go); worker.root.position.x = x; worker.root.position.z = lerp(WZ, 0.9, go);
      if (t < 23.45) { J.head.rotation.x = 0.05; J.head.rotation.z = 0.06 * E(t, a, a + 0.3); wMood(t, t < a + 0.35 ? 'blank' : 'deadpan'); }
      else { worker.root.rotation.y = lerp(0.12, -0.55, go); worker.root.position.y += Math.abs(Math.sin(t * 16)) * 0.012 * (t < 23.95 ? 1 : 0); J.leftLeg.rotation.x = t < 23.95 ? Math.sin(t * 16) * 0.5 : 0; J.rightLeg.rotation.x = -J.leftLeg.rotation.x;
        const press = E(t, 24.0, 24.3) * (1 - E(t, 24.9, 25.2)); if (press > 0) { const rest = sh('right').add(V(-0.03, -0.17, 0.02)), b = mbtn.getWorldPosition(V(0, 0, 0)).add(V(0.02, 0.035, 0)); H.reach(worker, 'right', rest.lerp(b, press)); }
        wMood(t, t < 24.0 ? 'sus' : 'smug'); }
      if (t >= EASY) { // relaxing with a drink
        worker.root.position.set(0.02, Y0 + 0.012, 0.9); worker.root.rotation.y = 0.05; J.leftLeg.rotation.x = 0; J.rightLeg.rotation.x = 0; J.torso.rotation.z = -0.07; J.head.rotation.z = -0.14 + Math.sin(t * 2.5) * 0.03;
        const sip = E(t, 31.4, 31.7) * (1 - E(t, 32.1, 32.4)); const mo = H.mouthOf(worker); const h = H.reach(worker, 'left', sh('left').add(V(0.07, -0.08, 0.13)).lerp(V(mo.x + 0.07, mo.y - 0.04, mo.z + 0.06), sip)); cup.visible = true; cup.position.set(h.x, h.y + 0.02, h.z + 0.04);
        canvas.visible = false; wMood(t, 'smug'); }
    }
  }

  // ten cats: the pages fly out, then flutter down and stay on the lid
  function catPose(m, i, t) {
    const t0 = IN[1][1] + i * 0.07, u = seg(t, t0, t0 + 0.75), f = E(t, t0 + 0.75, t0 + 1.8), side = i % 2 ? 1 : -1;
    let tx = side * (0.35 + h01(i, 1) * 0.3), ty = LID + 0.1 + h01(i, 2) * 0.1; const tz = 0.6 + h01(i, 4) * 0.35;
    if (i < 2) { tx = side * 0.5; ty = 1.68; }
    m.visible = u > 0;
    m.position.set(lerp(0.36, tx, u), lerp(LID, ty, u) + Math.sin(u * Math.PI) * (0.55 + h01(i, 3) * 0.45), lerp(0.62, tz, u));
    m.position.x = lerp(m.position.x, Math.max(-0.52, Math.min(0.52, tx)), f) + Math.sin(t * 6 + i) * 0.03 * Math.sin(f * Math.PI);
    m.position.y = lerp(m.position.y, LID + 0.035 + h01(i, 7) * 0.04, f); m.position.z = lerp(m.position.z, 0.55 + h01(i, 4) * 0.22, f);
    m.rotation.set(-1.25 * f, (h01(i, 5) - 0.5) * 0.6, side * u * (0.2 + h01(i, 6)) + Math.sin(u * 9) * 0.1);
  }

  function farmerAct(t) {
    const step = t < S[1] ? 0 : t < S[2] ? 1 : t < S[3] ? 2 : 3, s = t - S[step];
    pal.resetPose(); pal.root.visible = true; pal.root.position.set(0, 0.2, 0.08); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    cards.forEach((c, i) => { c.visible = i >= step; c.position.copy(rowP(i)); c.rotation.set(-0.08, 0, 0); c.scale.setScalar(1); });
    const restR = V(-0.4, LID + 0.05, 0.6), restL = V(0.4, LID + 0.09, 0.66), up = V(-0.48, 1.62, 0.62), slot = V(-0.36, LID + 0.1, 0.78);
    // every step starts with the hands where the last one ended
    const END = [null, [restR, V(0.46, 1.52, 0.6)], [V(-0.45, 1.62, 0.4), V(0.45, 1.62, 0.4)], [V(-0.57, 1.7, 0.35), V(0.57, 1.7, 0.35)]][step], settle = E(s, 0, 0.35);
    const fromR = END ? END[0].clone().lerp(restR, settle) : restR.clone(), fromL = END ? END[1].clone().lerp(restL, settle) : restL.clone();
    let R = fromR.clone(), L = fromL.clone(), press = 0;
    // order: take the card, show it and say it, drop it in, hit the button
    const c = cards[step], DROP = [1.35, 1.45, 1.75, 1.6][step];
    const grab = step === 0 ? 1 : E(s, 0, 0.25), lift = step === 0 ? 1 : ease.back(seg(s, 0.25, 0.55), 1.1), go = E(s, DROP - 0.3, DROP), drop = ease.in(seg(s, DROP, DROP + 0.2)), back = E(s, DROP + 0.1, DROP + 0.45);
    if (s < DROP + 0.45) {
      const pick = rowP(step).add(V(-0.03, 0, -0.04));
      R = fromR.clone().lerp(pick, grab).lerp(up, lift).lerp(slot.clone().add(V(0.02, 0.1, -0.05)), go).lerp(restR, back);
    }
    const hr = H.reach(pal, 'right', R);
    if (s < DROP + 0.22) {
      const held = hr.clone().add(V(0, 0.07, 0.09));
      if (step > 0) held.copy(rowP(step).lerp(held, lift));
      if (s > DROP - 0.3) { held.lerp(slot, go); held.y += Math.sin(go * Math.PI) * 0.12; }
      held.y -= drop * 0.24; c.position.copy(held); c.rotation.set(0, lerp(0, 0.12, lift), 0.06 * lift * (1 - go)); c.scale.setScalar(lerp(1, 1.3, lift * (1 - go))); if (drop > 0) c.scale.y *= 1 - drop;
    } else c.visible = false;
    // the button: frame 0 he is already hammering it
    if (step === 0 && t < 1.35) { const k = E(t, 1.15, 1.35); press = Math.abs(Math.sin(t * 11)) * (1 - k); L = V(0.4, LID + 0.1 + (1 - Math.abs(Math.sin(Math.min(t, 1.15) * 11))) * 0.09, 0.8).lerp(restL, k); }
    else if (s > DROP + 0.1 && s < DROP + 0.65) { const w = E(s, DROP + 0.1, DROP + 0.3) * (1 - E(s, DROP + 0.4, DROP + 0.65)); press = w; L = restL.clone().lerp(V(0.4, LID + 0.1, 0.8), w); L.y += Math.sin(w * Math.PI) * 0.1; }
    button.position.y = LID + 0.045 - press * 0.018;
    J.head.rotation.y = -0.12 * lift * (1 - go); J.head.rotation.z = 0.05 * lift * (1 - go);
    if (step === 1 && s < 0.35) { J.head.rotation.y = 0.14 * (1 - settle); J.head.rotation.z = -0.1 * (1 - settle); }
    // the finished page
    out.visible = false; big.visible = false; cats.forEach((m) => { m.visible = false; }); out.rotation.set(0, 0, 0);
    if (step === 1 && s < 0.5) { const u = seg(s, 0, 0.5), h = H.reach(pal, 'left', END[1]); out.visible = true; out.material = full[0]; out.scale.setScalar(1.15); out.position.copy(h.add(V(0.03 + u * 1.2, 0.15 + Math.sin(u * Math.PI) * 0.25 - u * 0.1, 0.06))); out.rotation.z = -u * 2.5; }
    if (step === 2 && s < 0.5) { const u = seg(s, 0, 0.5); cats.forEach((m, i) => { catPose(m, i, t); const side = i % 2 ? 1 : -1; m.position.x += side * u * u * 1.4; m.position.y += Math.sin(u * Math.PI) * 0.3 + u * 0.15; m.rotation.z += side * u * 3; }); }
    if (step === 3 && s < 0.45) { const u = ease.in(seg(s, 0, 0.45)); big.visible = true; big.position.set(0, lerp(LID + 0.94, LID - 0.4, u), -0.22); big.scale.set(1, 1 - u * 0.9, 1); }
    const AFTER = [IN[0][1], IN[1][1], IN[2][1]][step];
    if (step === 0 && t >= AFTER) {
      const rise = ease.back(seg(t, AFTER + 0.05, AFTER + 0.45), 1.2), take = E(t, AFTER + 0.55, AFTER + 0.95), from = V(0.36, lerp(LID - 0.17, LID + 0.2, rise), 0.62);
      if (take > 0) L = V(0.42, LID + 0.1, 0.62).lerp(V(0.46, 1.52, 0.6), take); out.visible = true; out.material = full[0];
      const hl = H.reach(pal, 'left', L); out.position.copy(from.lerp(hl.clone().add(V(0.03, 0.15, 0.06)), take)); out.scale.setScalar(lerp(1, 1.15, take)); if (rise < 1) out.scale.y *= clamp01(rise + 0.05);
      J.head.rotation.z = -0.1 * take; J.head.rotation.y = 0.14 * take;
    } else H.reach(pal, 'left', L);
    if (step === 1 && t >= AFTER) {
      cats.forEach((m, i) => catPose(m, i, t));
      const joy = E(t, AFTER + 0.4, AFTER + 0.8); if (joy > 0) { H.reach(pal, 'left', restL.clone().lerp(V(0.45, 1.62, 0.4), joy)); H.reach(pal, 'right', restR.clone().lerp(V(-0.45, 1.62, 0.4), joy)); J.head.rotation.z = Math.sin((t - AFTER) * 7) * 0.08 * joy; }
    }
    if (step === 2 && t >= AFTER) {
      const rise = ease.back(seg(t, AFTER + 0.05, AFTER + 0.65), 1.1); big.visible = true; big.position.set(0, lerp(LID - 0.4, LID + 0.94, rise), -0.22); big.scale.set(1, clamp01(rise + 0.02), 1);
      J.head.rotation.x = -0.14 * E(t, AFTER + 0.3, AFTER + 0.7) * (1 - E(t, AFTER + 1.5, AFTER + 1.8)); const w = E(t, AFTER + 0.35, AFTER + 0.6); H.reach(pal, 'left', restL.clone().lerp(V(0.57, 1.7, 0.35), w)); H.reach(pal, 'right', restR.clone().lerp(V(-0.57, 1.7, 0.35), w));
    }
    if (t >= PILE) { const w = E(t, PILE + 0.5, PILE + 0.9), k = Math.sin(t * 19) * 0.07; H.reach(pal, 'left', restL.clone().lerp(V(0.56, 1.7 + k, 0.35), w)); H.reach(pal, 'right', restR.clone().lerp(V(-0.56, 1.7 - k, 0.35), w)); J.head.rotation.y = Math.sin(t * 13) * 0.16 * w; }
    const face_ = step === 0 ? (t < AFTER ? 'grin' : t < AFTER + 0.55 ? 'shock' : 'love') : step === 1 ? (t < AFTER ? (s < 1.3 ? 'happy' : 'smug') : t < AFTER + 0.5 ? 'shock' : 'joy') : step === 2 ? (t < AFTER ? 'smug' : t < AFTER + 0.3 ? 'blank' : 'shock') : t < PILE ? (s < 1.0 ? 'smug' : 'evil') : t < PILE + 0.4 ? 'shock' : 'panic';
    pMood(t, face_);
  }

  function tinyAct(t) {
    const open = E(t, 25.35, 25.85); door.scale.y = Math.max(0.04, 1 - open); door.position.y = 0.12 + open * 0.1; mbtn.position.y = 0.256 - (t > 24.25 && t < 24.6 ? 0.01 : 0);
    hero.root.visible = t > 25.3; mEasel.visible = t > 25.3; tinyLight.intensity = 0.05 * open; hbr.visible = false;
    tflood.forEach((m, i) => { m.visible = false; const t0 = 27.05 + i * 0.03; if (t < t0 || t > t0 + 0.9) return; const d = t - t0; m.visible = true; m.position.set(TX - 0.04 + (h01(i, 1) - 0.5) * 0.7 * d, TY + 0.25 + (0.7 + h01(i, 2) * 0.6) * d - 0.9 * d * d, TZ + 0.02 + h01(i, 3) * 0.2 * d); m.rotation.set(d * (h01(i, 4) - 0.5) * 6, d * 3, d * (h01(i, 5) - 0.5) * 9); });
    mini.scale.setScalar(1 + (t > 26.75 && t < 27.6 ? Math.abs(Math.sin((t - 26.75) * 24)) * 0.04 : 0));
    if (!hero.root.visible) return;
    hero.resetPose(); hero.root.position.set(TX - 0.04, TY + 0.022 + 0.0, TZ + 0.01); hero.root.rotation.set(0, 0.05, 0); hero.applyIdleBreathing(t, 3);
    hero.root.updateMatrixWorld(true); const J = hero.joints;
    // calm: paints, looks at us, one little flick
    J.head.rotation.y = 0.45 * (1 - E(t, 26.0, 26.3)) + 0.45 * E(t, 27.0, 27.3);
    const flick = E(t, 26.75, 26.9), paintP = mEasel.getWorldPosition(V(0, 0, 0)).add(V(-0.012 + Math.sin(t * 5) * 0.006, Math.cos(t * 4) * 0.012, 0.012));
    const home = V(TX + 0.01, TY + 0.09, TZ + 0.075), hand = H.reach(hero, 'left', home.clone().add(V(0.005, flick * 0.05, 0))); aim(hbr, hand, paintP.lerp(V(TX + 0.04, TY + 0.19, TZ + 0.06), flick)); hbr.scale.set(0.45, 1, 0.45); hbr.tip.scale.setScalar(1);
  }

  function floodAct(t) {
    flood.forEach((m, i) => {
      const t0 = PILE - 0.05 + i * 0.005; m.visible = t > t0; if (!m.visible) return;
      const u = seg(t, t0, t0 + 0.55), k = i % 5, side = i % 2 ? 1 : -1; let x, y, z;
      if (i < 56) { x = (h01(i, 1) - 0.5) * 1.3; y = LID + 0.02 + h01(i, 2) * 0.08 * (i / 56); z = 0.45 + h01(i, 3) * 0.56; }
      else { x = side * (0.5 + h01(i, 1) * 0.55); y = TOP + 0.03 + h01(i, 2) * 0.75 * ((i - 56) / 64); z = 0.35 + h01(i, 3) * 0.75; if (Math.abs(x) < 0.66) x = side * 0.66; }
      m.position.set(lerp(0.36, x, u), lerp(LID, y, u) + Math.sin(u * Math.PI) * (0.3 + h01(i, 4) * 0.5), lerp(0.62, z, u));
      const lay = i < 56 ? -1.15 + h01(i, 5) * 0.8 : (h01(i, 5) - 0.5) * 0.8;
      m.rotation.set(lerp(u * 7, lay, u), (h01(i, 6) - 0.5) * 0.7, (h01(i, 7) - 0.5) * 2.2);
      if (k === 0 && u < 1) m.rotation.x = u * 9;
    });
  }

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0009 });
    set.light.set(0.68); zz.update(t, 0, 0, 0, 0, 0); stars.update(t, 0, 0, 0, 0, 0);
    gears.forEach((g, i) => { const busy = IN.some(([a, b]) => t > a && t < b); g.rotation.z = (i ? -1.6 : 1) * t * (busy ? 4 : 0.8); });
    farmerAct(t); workerAct(t); tinyAct(t); floodAct(t);
    const inside = IN.findIndex(([a, b]) => t >= a && t < b), tiny = t >= TINY[0] && t < TINY[1], easy = t >= EASY;
    const close = inside >= 0 || tiny || easy;
    if (tiny) { worker.root.visible = false; br.visible = br2.visible = roller.visible = false; }
    if (close) { pal.root.visible = false; out.visible = big.visible = false; cats.forEach((m) => { m.visible = false; }); cards.forEach((c) => { c.visible = false; }); flood.forEach((m) => { m.visible = false; }); }
    face.intensity = close ? 0.1 : 0.8; inLight.intensity = close ? 0.15 : 0.25;
    // the order card drops into his room, lands in front of the pots and stays until the next order
    const n = t < S[1] ? 0 : t < S[2] ? 1 : t < S[3] ? 2 : 3;
    if (t >= IN[n][0] && (n < 3 || t < TINY[0])) { const d = t - IN[n][0], c = cards[n];
      const u = ease.in(seg(d, 0, 0.3)), v = n === 3 ? E(d, 0.45, 0.8) : 0, floor = Y0 + 0.082; c.visible = true; c.scale.setScalar(0.8);
      c.position.set(n === 3 ? lerp(WX, 0.09, v) : 0.09, lerp(Y1 + 0.02, n === 3 ? Y0 + 0.52 : floor, u), n === 3 ? lerp(0.9, 1.01, v) : lerp(0.9, 1.01, u));
      if (v > 0) c.position.y = lerp(Y0 + 0.52, floor, v) + Math.sin(v * Math.PI) * 0.07;
      c.rotation.set(-0.12 * v, -0.2 * v, d * 4 * (1 - u) * (d < 0.3 ? 1 : 0) + Math.sin(v * Math.PI) * 0.8);
    }

    if (tiny) { const u = E(t, 25.3, 26.0); cam(t, mix([TX + 0.1, TY + 0.17, TZ + 1.25], [TX - 0.005, TY + 0.14, TZ + 0.9], u), [TX - 0.005, TY + 0.12, TZ], 34, [[26.9, 0.006, 0.6]]); }
    else if (easy) cam(t, mix([0.01, 0.96, 2.5], [0.01, 0.94, 2.35], E(t, EASY, 32.6)), [0.0, 0.86, 0.85], 36);
    else if (inside >= 0) {
      const a = IN[inside][0]; let p = INSIDE[0], l = INSIDE[1];
      if (inside === 0) { const u = E(t, 3.45, 3.75); p = mix(p, [0.09, 0.96, 2.65], u); l = mix(l, [0.09, 0.9, 0.78], u); }
      if (inside === 1) { const u = E(t, a + 1.75, a + 2.0); p = mix(p, [0.09, 0.93, 2.55], u); l = mix(l, [0.09, 0.86, 0.8], u); }
      if (inside === 2) { const u = E(t, a + 1.75, a + 2.0) * (1 - E(t, a + 2.55, a + 2.75)); p = mix(p, [0.09, 0.94, 2.55], u); l = mix(l, [0.09, 0.87, 0.8], u); }
      if (inside === 3) { const u = 1 - E(t, 23.45, 23.9); p = mix(p, [-0.01, 0.93, 2.25], u); l = mix(l, [-0.0, 0.86, 0.8], u); const v = E(t, 23.5, 24.1); p = mix(p, [-0.17, 1.24, 2.62], v); l = mix(l, [-0.17, 0.88, 0.8], v); }
      cam(t, p, l, 36, inside === 2 ? [[a + 1.45, 0.02, 0.5]] : []);
    } else { const b = t >= IN[2][1] ? 1 - E(t, S[3], S[3] + 0.5) : 0; cam(t, mix(mix([0, 1.5, 4.4], WIDE[0], ease.out(seg(t, 0, 1.5))), [0, 1.62, 5.6], b), mix(WIDE[1], [0, 1.56, 0.7], b), 36, [[PILE, 0.05, 1.2], [IN[2][1] + 0.1, 0.03, 0.6]]); }
    if (t < 1.15) zz.update(t * 3, 0.4, LID + 0.09, 0.84, 0.16, 1);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.1, 0.35, 0.98], exposure: 0.98 };
}
