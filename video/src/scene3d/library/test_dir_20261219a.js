// Hussly demo: "In this town, nobody touches the kid in the black hoodie." Hand-made scene, anime-edit FX kit.
// segs: 0 narr rule (aerial rush -> hero walks, crowd steps back) | 1 guard "Hey, you. Hood off. NOW." | 2 narr "He didn't even look at him."
// 3 captain "Guards! Take him DOWN!" | 4 narr "Then he looked up." | 5 pause = AURA BURST (impact frames, shockwave, guards fly)
// 6 guard on the ground "Okay... keep the hood." | 7 narr "Follow. Tomorrow you find out WHY."
import { HUSSLY_HERO, createHusslyGLB } from '../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush, noise1, makeShockwave, makeDebris, makeCrack, makeAuraFlames } from '../story/fx.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 400);
  const N = 8;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 2.5, t1: i * 2.5 + 2.4 }));
  const S = (i) => SEG[i];
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speakingIn = (t, i) => { for (const [a, b] of WT) if (a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.04) return true; return false; };
  let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const mat = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const box = (w, h, d, m, r = 0.04) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };

  // ---------------- school hallway look ----------------
  scene.background = new THREE.Color('#bcd2e8');
  scene.fog = new THREE.Fog('#c9d8e6', 24, 60);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6a7a98', 1.35));
  const key = new THREE.DirectionalLight('#fff1d6', 1.5); key.position.set(-5, 9, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#8ab4ff', 0.6); rim.position.set(6, 5, -10); scene.add(rim);
  const HW = 5.2, HT = 4.4, Z0 = -34, Z1 = 15;
  const tile = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#d9d3c0' : '#b9b29a'; g.fillRect(i * 64, j * 64, 64, 64); } }, [HW * 2 / 4, (Z1 - Z0) / 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, Z1 - Z0), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = (Z0 + Z1) / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, Z1 - Z0), mat('#e8e6df', 0.9)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, HT, (Z0 + Z1) / 2); scene.add(ceil);
  const wallM = mat('#e9e2c9', 0.9);
  const endWall = box(HW * 2, HT, 0.3, wallM); endWall.position.set(0, HT / 2, Z1 + 0.2); scene.add(endWall);
  const farWall = box(HW * 2, HT, 0.3, mat('#f4f1e6', 0.9)); farWall.position.set(0, HT / 2, Z0); scene.add(farWall);
  for (const sx of [-1, 1]) { const w = box(0.3, HT, Z1 - Z0, wallM); w.position.set(sx * (HW + 0.15), HT / 2, (Z0 + Z1) / 2); scene.add(w); }
  const lockerCols = ['#2f6fb5', '#2f6fb5', '#c8442f', '#2f6fb5', '#e3a72a', '#2f6fb5'];
  const lockTex = (c) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.28)'; for (let y = 22; y < 70; y += 9) g.fillRect(24, y, 80, 4); for (let y = 170; y < 215; y += 9) g.fillRect(24, y, 80, 4); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(w / 2 - 6, 110, 12, 22); g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); });
  const lockMats = lockerCols.map((c) => new THREE.MeshStandardMaterial({ map: lockTex(c), roughness: 0.45, metalness: 0.3 }));
  for (const sx of [-1, 1]) {
    const rowZ = []; for (let z = Z1 - 0.5; z > Z0 + 1; z -= 0.9) rowZ.push(z);
    rowZ.forEach((z, i) => { if (rnd() < 0.08) return; const m = lockMats[Math.floor(rnd() * lockMats.length)]; const L = box(0.5, 2.4, 0.86, m, 0.03); L.position.set(sx * (HW - 0.25), 1.35, z); scene.add(L); });
    const base = box(0.55, 0.15, Z1 - Z0, mat('#2b2f3a', 0.7)); base.position.set(sx * (HW - 0.25), 0.07, (Z0 + Z1) / 2); scene.add(base);
    const top = box(0.6, 0.12, Z1 - Z0, mat('#6b7280', 0.6)); top.position.set(sx * (HW - 0.25), 2.58, (Z0 + Z1) / 2); scene.add(top);
    for (let z = Z1 - 4; z > Z0 + 3; z -= 8) { const pen = box(0.05, 1.0, 0.8, mat(['#ef5d60', '#4cc9a0', '#f2c14e'][Math.abs(Math.round(z)) % 3], 0.8)); pen.position.set(sx * (HW - 0.03), 3.3, z); scene.add(pen); }
  }
  // ceiling lights
  const tubeM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fffbe8', emissiveIntensity: 0.9 });
  for (let z = Z1 - 3; z > Z0 + 2; z -= 5) { const t = box(0.5, 0.08, 2.2, tubeM, 0.02); t.position.set(0, HT - 0.06, z); scene.add(t); }
  for (const z of [10, 3, -4, -12]) { const l = new THREE.PointLight('#fff4dc', 9, 12, 1.6); l.position.set(0, HT - 0.6, z); scene.add(l); }
  // far end: bright exit doors
  const exitGlow = box(2.6, 3.0, 0.1, new THREE.MeshStandardMaterial({ color: '#fff7dd', emissive: '#fff0c0', emissiveIntensity: 1.6 })); exitGlow.position.set(0, 1.5, Z0 + 0.2); scene.add(exitGlow);
  // THE BELL: big brass school bell hanging over the hall
  const brass = new THREE.MeshStandardMaterial({ color: '#d9a21b', roughness: 0.28, metalness: 0.85, emissive: '#5a3a00', emissiveIntensity: 0.4 });
  const bellG = new THREE.Group(); bellG.position.set(0, HT - 0.5, 5.5); scene.add(bellG);
  const bellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.62, 0.8, 24, 1, true), brass); bellBody.material.side = THREE.DoubleSide; bellBody.position.y = -0.55; bellBody.castShadow = true; bellG.add(bellBody);
  const bellTop = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), brass); bellTop.position.y = -0.15; bellG.add(bellTop);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), brass); clapper.position.y = -0.95; bellG.add(clapper);
  const bar = box(0.12, 0.5, 0.12, mat('#222', 0.5)); bar.position.y = 0.2; bellG.add(bar);
  // chalkboard banner on the right wall
  const sign = box(0.08, 0.9, 3.0, new THREE.MeshStandardMaterial({ map: canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#1f3d2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5f5ee'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('WHEN THE BELL RINGS', w / 2, 70); g.fillText('FREEZE', w / 2, 128); }), roughness: 0.8 })); sign.position.set(-HW + 0.04, 3.35, 6); sign.rotation.y = 0; scene.add(sign);

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const H = hero.height || 1.8;
  const guardSpec = { skin: '#e0ac69', shirt: '#e8742a', pants: '#2a2f45', shoe: '#0b0b0f', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#3a2a1a' };
  const guard = avatarKit.createAvatar({ skin: '#e0ac69', shirt: '#1f2a44', pants: '#14161f', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hair: 'short', hairColor: '#9a9a9a', beard: '#9a9a9a' }, { name: 'guard' }); scene.add(guard.root);
  const captain = avatarKit.createAvatar({ skin: '#f1c27d', shirt: '#5b1a1a', pants: '#1c1917', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hair: 'short', hairColor: '#2a1a10', beard: '#3b2a1a' }, { name: 'captain' }); scene.add(captain.root);
  const squad = [0, 1, 2, 3].map((i) => { const a = avatarKit.createAvatar({ ...guardSpec, skin: ['#f1c27d', '#8d5524', '#e0ac69', '#ffdbac'][i] }, { name: 'sq' + i }); scene.add(a.root); return a; });
  const folkSpecs = [
    { skin: '#ffdbac', shirt: '#2f6b3a', pants: '#3b2f22', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#4a2f1a' },
    { skin: '#8d5524', shirt: '#e5e1d6', pants: '#2b2b2b', shirtStyle: 'tee', hat: 'chef', hatColor: '#f8fafc' },
    { skin: '#f1c27d', shirt: '#7c3aed', pants: '#1f2937', shirtStyle: 'hoodie', longSleeve: true, hair: 'ponytail', hairColor: '#111' },
    { skin: '#e0ac69', shirt: '#b45309', pants: '#1f2937', shirtStyle: 'plaid', longSleeve: true, hat: 'cap', hatColor: '#1d4ed8' },
    { skin: '#ffdbac', shirt: '#0f766e', pants: '#334155', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'bob', hairColor: '#b45309' },
    { skin: '#c68642', shirt: '#be123c', pants: '#111827', shirtStyle: 'tee', hair: 'afro', hairColor: '#111' },
  ];
  const folk = folkSpecs.map((s, i) => { const a = avatarKit.createAvatar({ shoe: '#111', ...s }, { name: 'folk' + i }); scene.add(a.root); return { a, x: (i % 2 ? 1 : -1) * (1.8 + (i % 3) * 0.25), z: -9 + i * 1.7 }; });

  // ---------------- FX ----------------
  const wave = makeShockwave(THREE); scene.add(wave);
  const debris = makeDebris(THREE, 46); scene.add(debris);
  const crack = makeCrack(THREE); scene.add(crack);
  const flames = makeAuraFlames(THREE); scene.add(flames);
  const heroLight = new THREE.PointLight('#ff2030', 0, 7, 1.5); scene.add(heroLight);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.6, focus: 6, aperture: 0.0025 };

  // ---------------- timing ----------------
  const tNow = wordT(/NOW/, 1, S(1).t0 + 1.2);
  const tDown = wordT(/DOWN/, 3, S(3).t0 + 1.0);
  const tUp = wordT(/up/i, 4, S(4).t1 - 0.4);
  const TB = S(5).t0 + 0.12; // the burst
  const HERO_STOP = [0, -0.6];
  const shakes = [[tNow, 0.06, 0.4], [tDown, 0.08, 0.5], [TB, 0.5, 1.6], [TB + 0.55, 0.25, 0.8]];
  // slow motion inside the burst: physics time runs at 35% for 0.8 s after the hit
  const warp = (t) => (t < TB + 0.12 ? t : t < TB + 0.92 ? TB + 0.12 + (t - TB - 0.12) * 0.35 : TB + 0.12 + 0.28 + (t - TB - 0.92));

  const cam = (pos, look, fov, t, k = 1) => {
    const s = shake(t, shakes);
    camera.position.set(pos[0] + s.x * k, pos[1] + s.y * k, pos[2]);
    camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(look[0] + s.x * 0.5 * k, look[1] + s.y * 0.5 * k, look[2]);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  };

  function poseHero(t) {
    hero.resetPose();
    const walkEnd = S(1).t0 + 0.3;
    if (t < walkEnd) {
      const u = seg(t, 0, walkEnd), z = lerp(-10, HERO_STOP[1], u);
      hero.root.position.set(0, 0, z); hero.root.rotation.y = 0;
      hero.applyWalkCycle(0, { distanceMeters: z + 10, amplitude: 0.42, lean: 0.08 });
      hero.joints.head.rotation.x = 0.22; // head down, hood shadowing the eyes
    } else if (t < S(7).t0) {
      hero.root.position.set(HERO_STOP[0], 0, HERO_STOP[1]); hero.root.rotation.y = 0;
      hero.applyIdleBreathing(t, 1);
      const up = ease.back(seg(t, tUp - 0.05, tUp + 0.3), 2.2);
      hero.joints.head.rotation.x = lerp(0.3, -0.06, up);
      if (t > TB - 0.25) { // power stance: anticipation crouch, then chest out
        const c = ease.antic(seg(t, TB - 0.25, TB + 0.4), 0.3);
        hero.joints.leftArm.rotation.z = 0.25 + c * 0.35; hero.joints.rightArm.rotation.z = -0.25 - c * 0.35;
        hero.joints.leftArm.rotation.x = -c * 0.2; hero.joints.rightArm.rotation.x = -c * 0.2;
      }
    } else { // walks on toward the camera, everyone makes space
      const d = (t - S(7).t0) * 1.05;
      hero.root.position.set(0, 0, HERO_STOP[1] + d); hero.root.rotation.y = 0;
      hero.applyWalkCycle(0, { distanceMeters: d, amplitude: 0.42, lean: 0.06 });
      hero.joints.head.rotation.x = 0.05;
    }
  }

  // a guard that gets blown back by the burst (ballistic arc + tumble, lands sitting)
  function blown(a, t, from, yaw, power, idx, dirOverride) {
    const dt = warp(t) - warp(TB + 0.08);
    const dir = dirOverride || new THREE.Vector2(from[0] - HERO_STOP[0], from[1] - HERO_STOP[1]).normalize();
    const fly = Math.min(dt, 0.75);
    const dist = power * (fly / 0.75) * (1 - 0.35 * fly / 0.75);
    const y = Math.max(0, 3.2 * fly * power * 0.35 - 4.9 * fly * fly * 0.9);
    a.root.position.set(from[0] + dir.x * dist, y, from[1] + dir.y * dist);
    a.root.rotation.set(0, yaw, 0);
    a.resetPose();
    const tumble = dt < 0.75 ? -Math.sin((dt / 0.75) * Math.PI) * 0.9 : 0;
    a.root.rotation.x = tumble * (idx % 2 ? 1 : -0.6);
    a.joints.leftArm.rotation.x = -2.6; a.joints.rightArm.rotation.x = -2.3; a.joints.leftArm.rotation.z = 0.5; a.joints.rightArm.rotation.z = -0.5;
    if (dt >= 0.75) { // landed: sitting on the stones, leaning back on the hands
      a.root.position.y = -0.62 + Math.abs(spring(dt, 0.75, 3, 7)) * 0.08;
      a.joints.leftLeg.rotation.x = -1.45; a.joints.rightLeg.rotation.x = -1.35;
      a.joints.leftArm.rotation.x = 0.6; a.joints.rightArm.rotation.x = 0.6; a.joints.leftArm.rotation.z = 0.3; a.joints.rightArm.rotation.z = -0.3;
      a.joints.torso && (a.joints.torso.rotation.x = -0.25);
    }
    a.setFace(dt < 0.75 ? 'terror' : 'shock');
  }

  function poseGuard(t) {
    const g = guard;
    const FROM = [2.6, 2.4], AT = [0.15, 1.55];
    if (t < TB + 0.08) {
      g.resetPose();
      if (t < S(1).t0 - 0.2) { g.root.position.set(FROM[0], 0, FROM[1]); g.root.rotation.y = -Math.PI / 2; g.applyIdleBreathing(t, 2); g.setFace('smug'); }
      else {
        g.walkAlongPath(t, S(1).t0 - 0.2, S(1).t0 + 0.6, FROM, AT, { endYaw: Math.PI, amplitude: 0.5 });
        g.setFace(speakingIn(t, 1) ? 'angry' : 'smug');
        if (t > tNow - 0.1) { const u = ease.back(seg(t, tNow - 0.1, tNow + 0.12)); g.joints.rightArm.rotation.x = -1.5 * u; } // finger in his face on NOW
        g.root.position.z += -0.18 * ease.antic(seg(t, tNow - 0.15, tNow + 0.25)) * (t > tNow - 0.15 ? 1 : 0); // lean in
        if (t > S(4).t0) g.setFace(t > tUp ? 'worried' : 'smug');
      }
    } else blown(g, t, AT, Math.PI, 4.2, 0, new THREE.Vector2(0.75, 0.66));
  }

  function poseCaptain(t) {
    const c = captain; const P = [-1.2, 10.5];
    c.resetPose(); c.root.position.set(P[0], 0, P[1]); c.root.rotation.y = Math.PI;
    c.applyIdleBreathing(t, 3);
    const talking = speakingIn(t, 3);
    c.setFace(t > TB ? 'shock' : talking ? 'furious' : 'angry');
    if (t > S(3).t0 && t < TB) { const u = ease.back(seg(t, S(3).t0, S(3).t0 + 0.3)); c.joints.rightArm.rotation.x = -2.2 * u; c.joints.rightArm.rotation.z = -0.2; }
    if (t > TB + 0.2) { // stumbles back from the wind
      const u = ease.out(seg(warp(t), warp(TB + 0.2), warp(TB + 0.2) + 0.6));
      c.root.position.z = P[1] + u * 1.4; c.joints.leftArm.rotation.x = -1.2 * u; c.joints.rightArm.rotation.x = -1.4 * u;
      c.root.rotation.x = -0.15 * Math.sin(u * Math.PI);
    }
  }

  function poseSquad(t) {
    squad.forEach((a, i) => {
      const home = [-1.8 + i * 1.2, 9.6 + (i % 2) * 0.6];
      const runT0 = tDown + 0.05 + i * 0.08, stop = [-1.6 + i * 1.05, 2.9 + (i % 2) * 0.6];
      if (t < TB + 0.08) {
        a.resetPose();
        if (t < runT0) { a.root.position.set(home[0], 0, home[1]); a.root.rotation.y = Math.PI; a.applyIdleBreathing(t, i); a.setFace('angry'); return; }
        // anticipation: lean back, then sprint (cartoon start)
        const w = seg(t, runT0, runT0 + 0.18);
        if (w < 1) { a.root.position.set(home[0], 0, home[1]); a.root.rotation.y = Math.PI; a.root.rotation.x = 0; a.joints.torso && (a.joints.torso.rotation.x = -0.35 * Math.sin(w * Math.PI)); a.setFace('furious'); return; }
        const r = a.walkAlongPath(t, runT0 + 0.18, TB + 0.05, home, stop, { endYaw: Math.PI, amplitude: 0.95 });
        a.joints.torso && (a.joints.torso.rotation.x = 0.25); a.setFace('furious');
      } else blown(a, t, stop, Math.PI, 4 + i * 0.7, i + 1);
    });
  }

  function poseFolk(t) {
    folk.forEach((f, i) => {
      const a = f.a; a.resetPose();
      const hz = hero.root.position.z;
      const near = clamp01(1 - Math.abs(hz - f.z) / 3.2) + (t > TB + 0.1 ? 1 : 0) + (t > S(7).t0 ? 1 : 0);
      const step = t > TB ? ease.out(seg(t, TB, TB + 0.5)) * 1.7 + (t > S(7).t0 ? 0.4 : 0) : 0; // frozen until the burst
      const sx = Math.sign(f.x);
      a.root.position.set(f.x + sx * step, 0, f.z);
      a.root.rotation.y = Math.atan2(hero.root.position.x - a.root.position.x, hz - f.z);
      if (t > TB) a.applyIdleBreathing(t, i); else { a.joints.leftArm.rotation.z = 0.12; a.joints.rightArm.rotation.z = -0.12; } // frozen stiff
      a.setFace(t > TB ? (i % 2 ? 'shock' : 'terror') : i % 2 ? 'worried' : 'terror');
      if (t > TB) { a.joints.leftArm.rotation.x = -1.1; a.joints.rightArm.rotation.x = -1.3; } // arms up to shield
    });
  }

  // ---------------- camera script ----------------
  const hv = new THREE.Vector3();
  function shoot(t) {
    const hp = hero.root.position;
    scene.updateMatrixWorld(true); (hero.glb || hero.joints.head).getWorldPosition(hv);
    const hy = hv.y - 0.1; // eye line of the logo head (holder centre sits mid-hair)
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45]; post.aperture = 0.0;
    if (t < S(1).t0) { // aerial rush down onto the street, then track the walk
      const p = rush(t, 0, 1.3, [0, 3.7, 14], [0.5, 1.5, hp.z + 4.6], 0.06);
      const l = rush(t, 0, 1.3, [0, 1.0, -10], [0, 1.45, hp.z - 1], 0.0);
      if (t > 1.3) { p[2] = hp.z + 4.6; l[2] = hp.z - 1; }
      cam(p, l, 42, t); post.blur = 0.6 * (1 - seg(t, 0, 1.0));
      post.focus = 4.7; post.aperture = t > 1.3 ? 0.0018 : 0;
    } else if (t < S(2).t0) { // over the hero's shoulder at the guard, snap push-in on NOW
      const k = ease.back(seg(t, tNow - 0.06, tNow + 0.22), 1.4);
      const p = [lerp(-0.9, -0.55, k), lerp(1.75, 1.85, k), lerp(hp.z - 1.6, hp.z - 0.9, k)];
      cam(p, [0.2, 1.65, 1.6], lerp(46, 30, k), t);
      post.ca = 0.6 * Math.max(0, 1 - (t - tNow) / 0.25) * (t > tNow ? 1 : 0); post.focus = 2.6; post.aperture = 0.004;
    } else if (t < S(3).t0) { // extreme close-up of the hero, slow push, he doesn't react
      const u = seg(t, S(2).t0, S(2).t1);
      cam([-0.8, hy + 0.05, hp.z + lerp(1.7, 1.45, u)], [0, hy - 0.05, hp.z], 34, t, 0.3);
      post.focus = 1.9; post.aperture = 0.005;
    } else if (t < S(4).t0) { // low wide on the captain, squad sprints past on DOWN
      const u = seg(t, S(3).t0, S(3).t1);
      cam([3.6 - u * 0.8, 0.6, 5.3 - u * 0.4], [0.2, 1.7, 8.2], 44, t);
      post.focus = 3.8; post.aperture = 0.0025;
    } else if (t < TB) { // "Then he looked up." extreme close-up, rushing in as the head rises
      const u = ease.expo(seg(t, tUp - 0.05, tUp + 0.35));
      cam([lerp(0.75, 0.45, u), hy - 0.3, hp.z + lerp(1.9, 1.55, u)], [0, hy - 0.02, hp.z], lerp(38, 32, u), t, 0.4);
      post.focus = lerp(2.0, 1.4, u); post.aperture = 0.006;
    } else if (t < S(6).t0) { // THE BURST: impact frames, flash, shockwave from a wide low angle
      const dt = t - TB;
      { const p = rush(t, TB + 0.1, 0.6, [3.4, 0.9, hp.z + 3.4], [4.1, 1.9, hp.z + 6.2], 0.1); cam(p, [0, 1.3, hp.z], 50, t); }
      post.impact = dt < 0.1 ? 1 : dt > 0.52 && dt < 0.6 ? 1 : 0; // two ink frames (3 + 2 frames at 30 fps)
      post.flash = dt >= 0.1 && dt < 0.22 ? 0.55 * (1 - (dt - 0.1) / 0.12) : 0;
      post.ca = Math.max(0, 1 - dt / 0.9);
      post.blur = Math.max(0, 0.8 - dt * 1.2);
      post.center = [0.5, 0.55];
    } else if (t < S(7).t0) { // the guard on the ground, very low angle, his line
      const gp = guard.root.position, u = seg(t, S(6).t0, S(6).t1);
      cam([gp.x - 0.5 + u * 0.15, 0.85, gp.z - 2.1 + u * 0.35], [gp.x, 0.85, gp.z], 36, t, 0.3);
      post.focus = 2.2; post.aperture = 0.005;
    } else { // hero walks into the lens, aura low
      const u = seg(t, S(7).t0, S(7).t1);
      cam([-0.5, 1.2, hp.z + 3.8 - u * 0.6], [0, 1.5, hp.z], 40, t, 0.2);
      post.focus = 3.4; post.aperture = 0.003;
    }
  }

  function update(t) {
    poseHero(t); poseGuard(t); poseCaptain(t); poseSquad(t); poseFolk(t);
    const hp = hero.root.position;
    bellG.rotation.x = Math.sin(t * 9) * 0.35 * Math.max(0, 1 - t / 1.9) + (t > TB ? Math.sin((t - TB) * 14) * 0.5 * Math.max(0, 1 - (t - TB) / 1.5) : 0); bellG.position.y = HT - 0.5 + (t > TB + 0.1 ? 0.0 : 0);
    // aura: faint always, ramps when he looks up, explodes at the burst, stays strong after
    const power = t < tUp ? 0.15 : t < TB ? lerp(0.15, 0.7, seg(t, tUp, TB)) : t < TB + 1.2 ? 1.1 : 0.5;
    flames.position.set(hp.x, 0, hp.z); flames.userData.update(t, power);
    heroLight.position.set(hp.x, 1.6, hp.z + 0.4); heroLight.position.z = hp.z - 0.8; heroLight.intensity = 1.6 * power + (t > TB && t < TB + 0.4 ? 25 * (1 - (t - TB) / 0.4) : 0);
    wave.position.set(HERO_STOP[0], 0, HERO_STOP[1]); wave.userData.update(warp(t), warp(TB + 0.08), 9, 1.0);
    if (t > TB + 0.55) { /* second smaller ring for the second ink frame */ }
    debris.position.set(HERO_STOP[0], 0, HERO_STOP[1]); debris.userData.update(warp(t), warp(TB + 0.08), 3.5);
    crack.position.set(HERO_STOP[0], 0.026, HERO_STOP[1]); crack.userData.update(t, TB + 0.08, 7.5);
    shoot(t);
  }

  update(0);
  return { scene, camera, update, post, dof: true };
}
