// "Why you need glasses": without them the farmer tidies up a hose, a red hat and a kitty. Hussly holds his glasses and says nothing.
// Glasses on: a big friendly snake, a crab on his hat, a skunk. Last: Hussly puts the glasses on the snake. It sees HIM, screams and leaves.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.yard();
  // a few flowers so the lawn is not one flat colour
  for (let i = 0; i < 46; i++) { const x = ((i * 0.618) % 1) * 8 - 4, z = -3.6 + ((i * 0.377) % 1) * 3; put(set.group, new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), std('#3f7d33'), x, 0.08, z); put(set.group, new THREE.SphereGeometry(0.055, 10, 8), std(['#ff5d7a', '#ffd83c', '#ffffff', '#b98cff'][i % 4]), x, 0.18, z); }
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const TOP = 0.5, TZ = 0.86, PZ = 0.22, HX = 0.9; H.table({ x: -0.03, y: TOP, z: TZ, w: 1.45, d: 0.5 });
  const X = [-0.46, 0.0, 0.44];
  const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(p, new THREE.SphereGeometry(r, 24, 18), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const tube = (p, pts, r, m, n = 40) => put(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), n, r, 12), m);
  const ink = std('#141014', { roughness: 0.25 }), eyeW = std('#e9e9e9', { roughness: 0.3 });
  const eye = (p, x, y, z, r) => { const g = group(p); g.position.set(x, y, z); ball(g, r, eyeW, 0, 0, 0); g.pupil = ball(g, r * 0.58, ink, 0, 0, r * 0.62); ball(g, r * 0.16, eyeW, r * 0.2, r * 0.22, r * 1.17); return g; };

  // ---------- glasses ----------
  const lensM = new THREE.MeshStandardMaterial({ color: '#cdeeff', transparent: true, opacity: 0.16, roughness: 0.1 }), frameM = std('#2a2f45', { roughness: 0.3, metalness: 0.3 });
  const glasses = (p) => { const g = group(p); for (const s of [-1, 1]) { put(g, new THREE.TorusGeometry(0.215, 0.036, 12, 36), frameM, s * 0.27, 0, 0); put(g, new THREE.CircleGeometry(0.21, 32), lensM, s * 0.27, 0, 0).castShadow = false; tube(g, [[s * 0.48, 0.02, 0], [s * 0.68, 0.05, -0.05], [s * 0.69, 0.04, -0.6]], 0.028, frameM, 16); } tube(g, [[-0.07, 0.04, 0], [0, 0.09, 0.02], [0.07, 0.04, 0]], 0.028, frameM, 10); return g; };
  const glassW = glasses(scene);

  // ---------- snake (a garden hose to him), in the farmer's torso space ----------
  const skin = tex(256, 128, (g, w, h) => { g.fillStyle = '#4fbf45'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd83c'; for (let i = 0; i < 4; i++) { const x = i * 64 + 32; g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 22, 40); g.lineTo(x, 70); g.lineTo(x - 22, 40); g.fill(); } }); skin.wrapS = THREE.RepeatWrapping; skin.repeat.set(7, 1);
  const hoseM = std('#2f9e4a', { roughness: 0.35 }), snakeM = std('#ffffff', { map: skin, roughness: 0.55 }), brass = std('#e0ad3c', { metalness: 0.7, roughness: 0.3 });
  const PATH = [[-0.62, -1.15, 0.72], [-0.82, -0.3, 0.78], [-0.92, 0.6, 0.72], [-0.9, 1.12, 0.35], [-0.68, 1.16, -0.45], [0, 1.16, -0.7], [0.7, 1.16, -0.45], [0.95, 1.1, 0.4], [1.15, 0.75, 0.85], [1.55, 0.85, 1.0], [1.62, 1.45, 1.0], [1.45, 1.85, 1.0]];
  const EXIT = [[1.9, 2.0, 0.9], [2.7, 1.3, 0.8], [3.4, 0.0, 0.8], [4.4, -1.3, 0.8], [5.8, -2.2, 0.8], [7.6, -2.3, 0.8], [9.6, -2.3, 0.8], [12, -2.3, 0.8]];
  const long = new THREE.CatmullRomCurve3([...PATH, ...EXIT].map((q) => V(...q)), false, 'centripetal'), body = new THREE.CatmullRomCurve3(PATH.map((q) => V(...q)), false, 'centripetal');
  const LL = long.getLength(), BL = body.getLength();
  const snake = group(pal.joints.torso), trunk = put(snake, new THREE.BufferGeometry(), snakeM), tailTip = put(snake, new THREE.SphereGeometry(0.18, 16, 12), snakeM);
  const nozzle = group(snake); { put(nozzle, new THREE.CylinderGeometry(0.21, 0.21, 0.2, 24), brass, 0, 0.05, 0); put(nozzle, new THREE.CylinderGeometry(0.1, 0.17, 0.34, 24), brass, 0, 0.3, 0); put(nozzle, new THREE.TorusGeometry(0.1, 0.03, 8, 24), brass, 0, 0.47, 0).rotation.x = Math.PI / 2; }
  const head = group(snake); ball(head, 0.4, std('#5ccc4c', { roughness: 0.55 }), 0, 0, 0, 1.05, 0.85, 1);
  const eyes = [eye(head, -0.19, 0.27, 0.22, 0.17), eye(head, 0.19, 0.27, 0.22, 0.17)];
  const smile = put(head, new THREE.TorusGeometry(0.2, 0.028, 8, 24, Math.PI), ink, 0, -0.04, 0.385); smile.rotation.z = Math.PI;
  const scream = ball(head, 0.17, std('#8a1f2c'), 0, -0.13, 0.32, 1, 1.2, 0.55);
  const tongue = group(head); tube(tongue, [[0, 0, 0], [0, -0.1, 0.18], [0, -0.22, 0.24]], 0.03, std('#ff4060'), 12); for (const s of [-1, 1]) tube(tongue, [[0, -0.22, 0.24], [s * 0.08, -0.33, 0.27]], 0.022, std('#ff4060'), 6); tongue.position.set(0, -0.14, 0.34);
  const snakeGlass = glasses(head); snakeGlass.position.set(0, 0.27, 0.45); snakeGlass.scale.set(0.72, 0.78, 0.72); snakeGlass.traverse((o) => { if (o.geometry?.type === 'CircleGeometry') o.visible = false; });
  let shape = '';
  function setSnake(hose, run, t) {
    const d = run * (LL - BL), a = d / LL, b = (d + BL) / LL, key = `${hose}|${d.toFixed(4)}`;
    const at = (u) => long.getPointAt(clamp01(lerp(a, b, u)));
    if (key !== shape) { shape = key; const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, p = at(u); if (run > 0) p.y += Math.sin(u * 22 - run * 30) * 0.09 * Math.min(1, run * 6); pts.push(p); } trunk.geometry.dispose(); trunk.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, hose ? 0.15 : 0.2, 14); trunk.material = hose ? hoseM : snakeM; tailTip.material = trunk.material; }
    tailTip.position.copy(at(0)); tailTip.scale.setScalar(hose ? 0.85 : 1.1);
    const end = at(1), dir = end.clone().sub(at(0.96)).normalize();
    nozzle.visible = hose; head.visible = !hose; nozzle.position.copy(end); nozzle.quaternion.setFromUnitVectors(V(0, 1, 0), dir); head.position.copy(end).addScaledVector(V(0, 1, 0), 0.12);
  }

  // ---------- crab (a red hat to him) ----------
  const red = std('#e8402c', { roughness: 0.45 });
  function makeCrab(p) { const g = group(p); ball(g, 0.66, red, 0, 0.3, 0, 1.15, 0.62, 0.9); g.eyes = []; for (const s of [-1, 1]) { put(g, new THREE.CylinderGeometry(0.055, 0.07, 0.42, 10), red, s * 0.22, 0.75, 0.28); g.eyes.push(eye(g, s * 0.22, 1.0, 0.3, 0.15)); for (let i = 0; i < 3; i++) tube(g, [[s * 0.55, 0.3, 0.25 - i * 0.28], [s * 1.0, 0.45, 0.35 - i * 0.34], [s * 1.2, 0.02, 0.4 - i * 0.4]], 0.075, red, 14); }
    g.claws = [-1, 1].map((s) => { const c = group(g); c.position.set(s * 0.62, 0.38, 0.38); tube(c, [[0, 0, 0], [s * 0.4, 0.12, 0.18], [s * 0.55, 0.5, 0.22]], 0.11, red, 14); const top = group(c); top.position.set(s * 0.55, 0.55, 0.22); ball(top, 0.2, red, 0, 0.05, 0, 1, 1.15, 0.7); c.f = [-1, 1].map((q) => { const f = group(top); f.position.set(0, 0.16, 0); put(f, new THREE.ConeGeometry(0.1, 0.42, 10), red, q * 0.07, 0.17, 0); f.q = q; return f; }); return c; });
    const sm = put(g, new THREE.TorusGeometry(0.16, 0.03, 8, 20, Math.PI), ink, 0, 0.36, 0.6); sm.rotation.z = Math.PI; return g; }
  function makeBeanie(p) { const g = group(p); const knit = std('#e8402c', { roughness: 1 }); put(g, new THREE.SphereGeometry(0.82, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), knit, 0, 0.05, 0).scale.y = 0.95; put(g, new THREE.TorusGeometry(0.8, 0.15, 14, 40), std('#c92f22', { roughness: 1 }), 0, 0.1, 0).rotation.x = Math.PI / 2; ball(g, 0.27, std('#ff6a50', { roughness: 1 }), 0, 0.98, 0); return g; }
  const crab = makeCrab(scene), beanie = makeBeanie(scene), tableHat = makeBeanie(scene); tableHat.position.set(X[1], TOP + 0.02, TZ); tableHat.scale.setScalar(0.17);

  // ---------- kitty / skunk ----------
  const fur = std('#1d1c24', { roughness: 0.95 }), snow = std('#ffffff', { roughness: 0.9 }), pink = std('#ff8fa8');
  function makePet(skunk) { const g = group(); ball(g, 0.5, fur, 0, 0, 0, 1.2, 0.85, 0.85); const hd = group(g); hd.position.set(0.48, 0.34, 0.22); ball(hd, 0.36, fur, 0, 0, 0, 1.05, 0.95, 0.95); g.head = hd;
    for (const s of [-1, 1]) { if (skunk) ball(hd, 0.12, fur, s * 0.25, 0.3, 0); else { const e = put(hd, new THREE.ConeGeometry(0.14, 0.32, 4), fur, s * 0.22, 0.38, 0); e.rotation.z = -s * 0.25; put(hd, new THREE.ConeGeometry(0.07, 0.17, 4), pink, s * 0.22, 0.36, 0.07).rotation.z = -s * 0.25; } eye(hd, s * 0.14, 0.05, 0.28, 0.095); if (!skunk) for (const k of [-1, 0, 1]) tube(hd, [[s * 0.1, -0.1, 0.34], [s * 0.5, -0.1 + k * 0.08, 0.34]], 0.008, snow, 4); ball(g, 0.14, skunk ? fur : snow, s * 0.32, -0.38, 0.28, 1, 0.8, 1.2); }
    ball(hd, 0.055, pink, 0, -0.08, skunk ? 0.46 : 0.34); if (skunk) { ball(hd, 0.18, fur, 0, -0.11, 0.26, 0.9, 0.7, 1.2); tube(hd, [[0, 0.02, 0.36], [0, 0.26, 0.29], [0, 0.37, 0.02], [0, 0.26, -0.27]], 0.07, snow, 20); tube(g, [[0.35, 0.36, 0.14], [0, 0.45, 0.06], [-0.4, 0.38, 0.05]], 0.11, snow, 16); }
    const tail = group(g); tail.position.set(-0.5, 0.05, 0); g.tail = tail;
    if (skunk) { const pts = [[0, 0.05, 0, 0.2], [-0.25, 0.25, 0, 0.28], [-0.38, 0.6, 0, 0.36], [-0.36, 1.0, 0, 0.41], [-0.18, 1.35, 0, 0.38], [0.08, 1.5, 0, 0.3]]; for (const [x, y, z, r] of pts) { ball(tail, r, fur, x, y, z); ball(tail, r * 0.62, snow, x + r * 0.1, y + r * 0.05, z + r * 0.62, 0.8, 1.15, 0.8); } }
    else tube(tail, [[0, 0, 0], [-0.35, 0.05, 0.05], [-0.52, 0.45, 0.1], [-0.35, 0.75, 0.1]], 0.085, fur, 24);
    return g; }
  const cat = makePet(false), skunk = makePet(true), tableCat = makePet(false), tableHose = group(scene);
  tableCat.position.set(X[2] - 0.02, TOP + 0.105, TZ); tableCat.scale.setScalar(0.21);
  { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 5.2, r = 0.155 - i * 0.0008; pts.push([Math.cos(a) * r, 0.03 + i * 0.0013, Math.sin(a) * r * 0.8]); } tube(tableHose, pts, 0.026, hoseM, 160); const n = put(tableHose, new THREE.CylinderGeometry(0.018, 0.034, 0.1, 16), brass, pts[60][0] + 0.02, pts[60][1] + 0.03, pts[60][2]); n.rotation.z = -0.9; tableHose.position.set(X[0], TOP, TZ); }

  const cloud = H.puffs(34, '#a6e04a'), stink = H.puffs(10, '#b4d95a'), hearts = [], poofs = H.sparkles(10, '#ffffff'), straws = H.bits(10, '#e8c46a', 0.03);
  const heartT = tex(128, 128, (g) => { g.fillStyle = '#ff3b6b'; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(0, 70, 8, 14, 40, 16); g.bezierCurveTo(56, 17, 64, 32, 64, 40); g.bezierCurveTo(64, 32, 72, 17, 88, 16); g.bezierCurveTo(120, 14, 128, 70, 64, 112); g.fill(); });
  for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartT, transparent: true, depthWrite: false })); scene.add(s); hearts.push(s); }
  const face = new THREE.PointLight('#fff0dc', 1.4, 7, 1.4); scene.add(face);

  // his short sight: a frosted pane right in front of the lens (the renderer blurs everything behind it), and his two hands reaching in
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.8), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0.38, ior: 1.5, thickness: 0, specularIntensity: 0, metalness: 0, transparent: true })); scene.add(frost);
  const sleeve = std('#a3613d', { roughness: 0.95 }), flesh = std('#dba673'), cuff = std('#e8c8a8');
  const hands = [-1, 1].map((q) => { const g = group(); put(g, box(0.085, 0.085, 0.11, 0.025), flesh, 0, 0, 0); put(g, box(0.035, 0.05, 0.06, 0.015), flesh, -q * 0.05, 0, 0.04); put(g, box(0.092, 0.092, 0.05, 0.015), cuff, 0, 0, -0.075); put(g, box(0.098, 0.098, 0.5, 0.02), sleeve, 0, 0, -0.34); g.q = q; return g; });
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0008 };
  const cam = (p, l, fov = 36) => { camera.position.set(...p); camera.up.set(0, 1, 0); camera.lookAt(...l); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const TL = (x, y, z) => { pal.root.updateMatrixWorld(true); return pal.joints.torso.localToWorld(V(x, y, z)); };
  const follow = (o, parent, pos, s = 1) => { parent.updateWorldMatrix(true, false); const k = parent.getWorldScale(V(0, 0, 0)).x; o.position.copy(parent.localToWorld(V(...pos))); parent.getWorldQuaternion(o.quaternion); o.scale.setScalar(k * s); };
  const FACE = [0, 0.6, 0.69];

  function update(t) {
    Object.assign(post, { aperture: 0.0008, flash: 0 }); set.light.set(1); pal.joints.head.visible = true;
    const pov = (t >= 2.5 && t < 4.1) ? 0 : (t >= 7.7 && t < 9.1) ? 1 : (t >= 12.3 && t < 13.7) ? 2 : -1;
    const on = t >= 21.0 && t < 31.0; // farmer wears the glasses
    const real = t >= 21.0;
    stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    stand(hero, HX, PZ - 0.02, -0.28); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = -0.3;
    face.position.set(0.2, 1.6, 2.2);

    const onHose = t >= 4.1, onHat = t >= 9.1, onCat = t >= 13.7;
    tableCat.rotation.y = pov === 2 ? Math.PI - 0.35 : 0; tableHose.visible = !onHose; tableHat.visible = !onHat; tableCat.visible = !onCat;

    // ---- body: hands, head
    let squint = t < 21.0 || t > 31.0;
    if (t < 1.2) { pal.walkAlongPath(t, 0, 1.2, [-0.5, PZ], [0, PZ], { groundY: 0, endYaw: 0, amplitude: 0.5 }); }
    if (pov >= 0) {
      // (his own body is not seen from his eyes)
    } else {
      // holding the kitty / skunk with both arms
      const holding = t >= 13.7 && t < 29.3;
      if (holding) { H.reach(pal, 'left', TL(0.78, -0.24, 1.05)); H.reach(pal, 'right', TL(-0.7, -0.24, 1.05)); }
    }
    if (squint && t > 1.2 && t < 19.6 && pov < 0) { J.torso.rotation.x += 0.05; J.head.rotation.x += 0.05 + (t < 2.5 ? 0.08 * E(t, 1.2, 1.6) : 0); }
    if (t >= 4.1 && t < 4.8) { const u = 1 - E(t, 4.1, 4.8); H.reach(pal, 'left', V(0.42, 1.25 + 0.2 * u, 0.55)); H.reach(pal, 'right', V(-0.42, 1.25 + 0.2 * u, 0.55)); }
    if (t >= 6.0 && t < 7.7) { J.head.rotation.z = -0.14 * E(t, 6.0, 6.3) + Math.sin(t * 18) * 0.025; J.head.rotation.y = 0.12; }
    if (t >= 9.1 && t < 10.3) { const u = E(t, 9.1, 9.9); if (t < 10.1) { H.reach(pal, 'left', V(0.4, lerp(1.3, 1.85, u), 0.4)); H.reach(pal, 'right', V(-0.4, lerp(1.3, 1.85, u), 0.4)); } }
    if (t >= 10.9 && t < 12.3) { H.reach(pal, 'left', V(0.34, 1.82 + Math.abs(Math.sin(t * 10)) * 0.07, 0.42)); J.head.rotation.z = -0.08; }
    if (t >= 15.3 && t < 17.4) { H.reach(pal, 'left', TL(0.55 + Math.sin(t * 6) * 0.3, 0.05, 1.4)); J.head.rotation.z = 0.16; J.head.rotation.x = 0.14; }
    if (t >= 17.4 && t < 19.6) { J.head.rotation.x = -0.08; J.torso.rotation.z = Math.sin((t - 17.4) * 6) * 0.03; }
    // reveal: eyes go to each animal
    if (t >= 22.4 && t < 25.4) { const u = E(t, 22.4, 22.9); J.head.rotation.y = 0.38 * u; J.head.rotation.x = 0.02; if (t > 23.5) J.head.rotation.z = 0.12 * E(t, 23.5, 23.8); }
    if (t >= 25.4 && t < 27.2) { const u = E(t, 25.5, 25.9); J.head.rotation.x = -0.14 * u; J.head.rotation.z = Math.sin((t - 25.4) * 22) * 0.04 * u; }
    if (t >= 27.2 && t < 28.6) { J.head.rotation.y = -0.3 * E(t, 27.2, 27.6); J.head.rotation.x = 0.1; }
    if (t >= 28.6 && t < 30.4) { J.head.rotation.x = -0.12; J.head.rotation.y = Math.sin((t - 28.6) * 15) * 0.22 * (1 - E(t, 29.8, 30.4)); }
    if (t >= 31.0 && t < 33.0) { J.head.rotation.y = 0.3; }
    if (t >= 33.0) { const u = E(t, 33.4, 33.9); J.head.rotation.y = 0.34 * (1 - u); J.head.rotation.x = 0.1 * u; J.torso.rotation.x += 0.07 * u; if (t < 34.0) H.reach(pal, 'left', V(0.66, 0.92 + Math.sin(t * 20) * 0.04, 0.55)); }

    mood(t, t < 1.3 ? 'happy' : t < 2.5 ? 'sus' : t < 4.9 ? 'happy' : t < 6.1 ? 'smug' : t < 7.7 ? 'joy' : t < 10.0 ? 'happy' : t < 12.3 ? 'smug' : t < 14.9 ? 'joy' : t < 17.4 ? 'love' : t < 19.6 ? 'smug' : t < 21.0 ? 'sus' : t < 21.8 ? 'happy' : t < 22.6 ? 'blank' : t < 25.4 ? 'shock' : t < 27.2 ? 'worried' : t < 28.6 ? 'terror' : t < 29.9 ? 'pain' : t < 31.0 ? 'dizzy' : t < 32.3 ? 'deadpan' : t < 33.05 ? 'shock' : t < 34.1 ? 'angry' : 'sus');

    // ---- snake
    const run = Math.pow(seg(t, 32.95, 33.85), 2);
    snake.visible = onHose && run < 0.999 && pov < 0; if (snake.visible) { setSnake(!real, run, t);
      const nuz = E(t, 5.9, 6.3) * (1 - E(t, 7.3, 7.7));
      nozzle.position.x -= nuz * (0.55 + Math.sin(t * 16) * 0.07);
      const look = E(t, 31.55, 31.9), scr = t > 32.15 ? E(t, 32.15, 32.3) : 0;
      head.rotation.set(-0.05 - 0.15 * scr, lerp(lerp(-0.45, -0.75, look), -0.3, scr), lerp(0.1 + Math.sin(t * 3) * 0.08, 0, look));
      if (t > 23.4 && t < 25.4) head.position.x -= 0.12 * E(t, 23.4, 24.2);
      head.scale.setScalar(1 + 0.22 * scr); eyes.forEach((e) => e.scale.setScalar(1 + 0.3 * scr)); eyes.forEach((e) => e.pupil.scale.setScalar(1 - 0.3 * scr));
      smile.visible = scr === 0; scream.visible = scr > 0; scream.scale.set(1.35 * scr, 1.75 * scr, 0.6); tongue.visible = scr > 0 || Math.sin(t * 7) > 0.2; tongue.position.y = scr > 0 ? -0.2 : -0.14;
      if (scr > 0 && run === 0) head.position.x += Math.sin(t * 60) * 0.04;
      snakeGlass.visible = t >= 31.45; snakeGlass.position.set(0, 0.27 + 0.02 * scr, 0.45 + 0.09 * scr); }
    pal.root.updateMatrixWorld(true);
    hearts.forEach((s, i) => { const u = (t * 0.8 + i / 4) % 1; s.visible = (t > 23.3 && t < 25.4) || (t > 29.9 && t < 31.6); if (!s.visible) return; const p = TL(1.6 + Math.sin(i * 2.1) * 0.35, 2.0 + u * 0.9, 1.3); s.position.copy(p); s.scale.setScalar(0.11 * Math.sin(Math.PI * u)); });

    // ---- beanie / crab on the straw hat
    const up = E(t, 9.1, 9.9);
    beanie.visible = onHat && !real; crab.visible = onHat && real && t < 30.5;
    follow(beanie, pal.hat, [0, 0.42, 0], 0.95); if (t < 9.6) { beanie.position.y += 0.05 * (1 - up); }
    if (t > 11.0 && t < 12.3) { beanie.position.x += Math.sin(t * 26) * 0.018; beanie.rotateZ(Math.sin(t * 19) * 0.12); }
    follow(crab, pal.hat, [0, 0.64, 0.1], 0.7); crab.position.x += Math.sin(t * 5) * 0.012;
    const snip = t > 25.6 && t < 27.2; crab.claws.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * (snip ? 0.18 * Math.sin(t * 9 + i * 2) : 0.04 * Math.sin(t * 4)); c.f.forEach((f) => { f.rotation.z = -f.q * (snip ? 0.45 * Math.abs(Math.sin(t * 13 + i)) : 0.12); }); });
    if (t > 29.7) { const u = seg(t, 29.7, 30.5); crab.position.x -= u * 1.4; crab.position.y += Math.sin(u * Math.PI) * 0.35 - u * u * 1.7; }
    straws.burst(t - 26.4, -0.12, 1.9, 0.55, 0.22);

    // ---- kitty / skunk
    cat.visible = onCat && !real && pov < 0; skunk.visible = real && t < 30.4;
    const lift = E(t, 27.3, 28.0);
    for (const p of [cat, skunk]) { follow(p, pal.joints.torso, [0.02, 0.02, 1.12], 0.98); p.head.rotation.set(0, -0.35 + Math.sin(t * 2) * 0.1, Math.sin(t * 2.6) * 0.1); }
    cat.tail.rotation.z = Math.sin(t * 4) * 0.18;
    skunk.tail.scale.setScalar(lerp(0.86, 1.15, lift)); skunk.tail.rotation.z = lerp(0.35, -0.1, lift) + Math.sin(t * 24) * 0.04 * lift * (t < 28.6 ? 1 : 0.2);
    if (t > 29.3) { const u = seg(t, 29.3, 30.3); skunk.position.x -= u * 1.5; skunk.position.y += Math.sin(u * Math.PI) * 0.3 - u * u * 0.75; }
    const toot = seg(t, 28.55, 28.8) * (1 - seg(t, 29.3, 30.0)), tp = TL(-1.1, 0.1, 1.3);
    cloud.update(t * 1.6, tp.x + 0.2, tp.y - 0.15, tp.z + 0.1, toot * 1.6, 0.75, 0.28, 0.34);
    const hw = pal.hat.getWorldPosition(V(0, 0, 0)); stink.update(t, hw.x, hw.y - 0.05, hw.z + 0.1, t > 29.4 && t < 31.5 ? 0.55 : 0, 0.4, 0.22, 0.14);

    // ---- glasses: Hussly holds them, gives them, takes them back, puts them on the snake
    const onFace = V(0, 0, 0), k = pal.joints.head.getWorldScale(V(0, 0, 0)).x; onFace.copy(pal.joints.head.localToWorld(V(...FACE)));
    const HOLD = V(HX - 0.12, 1.03, 0.55);
    const give = E(t, 20.2, 21.0), take = E(t, 30.55, 31.05), put2 = E(t, 31.05, 31.45);
    glassW.visible = t < 31.45; glassW.scale.setScalar(k); glassW.quaternion.identity();
    let gp = HOLD.clone(), gs = k;
    if (t >= 20.2 && t < 30.55) { gp = HOLD.clone().lerp(onFace, give); gp.z += Math.sin(give * Math.PI) * 0.18; }
    else if (t >= 30.55) { const sh = head.getWorldPosition(V(0, 0, 0)).add(V(-0.02, 0.085, 0.16)); gp = onFace.clone().lerp(V(0.34, 1.25, 0.8), take).lerp(sh, put2); gs = lerp(k, k * 0.74, put2); }
    if (on && t < 30.55 && give >= 1) { pal.joints.head.getWorldQuaternion(glassW.quaternion); }
    glassW.position.copy(gp); glassW.scale.setScalar(gs);
    // Hussly's hand follows the glasses, otherwise rests
    if (t < 20.2) H.reach(hero, 'right', V(HOLD.x + 0.17, HOLD.y - 0.02, HOLD.z - 0.04));
    else if (t < 21.35) H.reach(hero, 'right', gp.clone().add(V(0.2, -0.04, -0.03)));
    else if (t >= 30.4 && t < 31.9) H.reach(hero, 'right', gp.clone().add(V(0.18, -0.06, -0.03)));

    // ---- camera
    pal.root.visible = pov < 0; frost.visible = pov >= 0; hands.forEach((h) => { h.visible = pov >= 0; });
    if (pov >= 0) { beanie.visible = crab.visible = false; }
    const WIDE = [[0.33, 1.45, 5.6], [0.33, 1.19, 0.2]], US = [[0.04, 1.42, 4.7], [0.04, 1.3, 0.2]], CL = [[0.04, 1.52, 3.55], [0.04, 1.46, 0.2]];
    const to = (A, B, u) => cam(mix(A[0], B[0], u), mix(A[1], B[1], u));
    if (pov >= 0) { const a = [2.5, 7.7, 12.3][pov], u = seg(t, a, a + 1.5), x = X[pov];
      glassW.visible = false; hero.root.visible = false;
      const grip = E(t, a + 0.3, a + 1.15), w = [0.215, 0.17, 0.17][pov];
      hands.forEach((h) => { const q = h.q; h.position.set(x + q * lerp(0.36, w, grip), lerp(0.75, TOP + [0.07, 0.07, 0.1][pov], grip), lerp(0.62, TZ - 0.02, grip)); h.lookAt(h.position.x - q * 0.12, h.position.y - 0.22, h.position.z + 0.36); });
      cam([x * 0.9, lerp(1.6, 1.42, u), lerp(0.42, 0.5, u)], [x, 0.56, 0.9], 44); post.aperture = 0; camera.updateMatrixWorld(true); frost.position.copy(camera.localToWorld(V(0, 0, -0.2))); frost.quaternion.copy(camera.quaternion); }
    else if (t < 2.5) to([[0.3, 1.5, 6.0], [0.3, 1.19, 0.2]], WIDE, ease.out(seg(t, 0, 2)));
    else if (t < 19.6) { const n = t < 7.7 ? [4.1, 5.6] : t < 12.3 ? [9.1, 10.6] : t < 17.4 ? [13.7, 15.2] : [17.4, 19.6]; to(US, t < 17.4 ? [[0.2, 1.45, 4.75], [0.2, 1.33, 0.2]] : [[0.24, 1.42, 5.2], [0.24, 1.27, 0.2]], E(t, n[0], n[1])); }
    else if (t < 21.0) to(WIDE, [[0.22, 1.5, 4.7], [0.22, 1.36, 0.2]], E(t, 20.0, 21.0));
    else if (t < 22.3) to([[0.04, 1.6, 4.3], [0.04, 1.56, 0.2]], [[0.04, 1.6, 4.15], [0.04, 1.57, 0.2]], seg(t, 21.0, 22.3));
    else if (t < 23.4) to([[0.08, 1.55, 4.75], [0.08, 1.48, 0.2]], [[0.1, 1.55, 4.55], [0.1, 1.5, 0.2]], seg(t, 22.3, 23.4));
    else if (t < 25.4) to([[0.22, 1.62, 4.1], [0.22, 1.62, 0.25]], [[0.24, 1.62, 3.9], [0.24, 1.65, 0.25]], seg(t, 23.4, 25.4));
    else if (t < 27.2) to([[0.0, 1.7, 4.2], [0.0, 1.66, 0.2]], [[0.0, 1.72, 4.05], [0.0, 1.69, 0.2]], seg(t, 25.4, 27.2));
    else if (t < 30.4) to([[-0.06, 1.55, 4.6], [-0.06, 1.5, 0.3]], [[-0.1, 1.55, 4.8], [-0.1, 1.45, 0.3]], E(t, 28.4, 29.0));
    else if (t < 31.5) to([[0.3, 1.48, 5.0], [0.3, 1.33, 0.2]], [[0.34, 1.48, 4.6], [0.34, 1.36, 0.2]], E(t, 30.8, 31.5));
    else if (t < 32.95) to([[0.28, 1.52, 3.25], [0.28, 1.47, 0.35]], [[0.3, 1.52, 2.95], [0.3, 1.49, 0.35]], seg(t, 31.5, 32.95));
    else to([[0.34, 1.48, 4.9], [0.34, 1.35, 0.2]], [[0.3, 1.45, 5.5], [0.3, 1.19, 0.2]], E(t, 33.4, 34.6));
    poofs.update(t, onFace.x, onFace.y, onFace.z + 0.1, 0.34, t > 21.0 && t < 21.7 ? 1 : 0);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.45, 0.95], exposure: 1.02 };
}
