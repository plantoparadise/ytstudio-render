// "In this town, your power level floats over your head." Level-1 Hussly vs the 99,999 giant King in Ranking Square.
// segs: 0 narr | 1 narr | 2 janitor "your number is ONE" | 3 king "MY square" | 4 hero "Is one good?" | 5 king "Behold... KNEEL" (army rises)
// 6 janitor | 7 hero "And?" | 8 janitor "HIGH" | 9 king "Guards! BOTH!" | 10 pause = BURST | 11 hero "That's it?" | 12 king "MYSELF" | 13 narr (stomp)
import { createHusslyGLB } from '../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush, noise1, makeShockwave, makeDebris, makeCrack, makeAuraFlames } from '../story/fx.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 400);
  const N = 14;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 2.5, t1: i * 2.5 + 2.4 }));
  const S = (i) => SEG[i];
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speakingIn = (t, i) => { for (const [a, b] of WT) if (a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.04) return true; return false; };
  let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const mat = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const box = (w, h, d, m, r = 0.04) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };

  // ---------------- golden-hour look ----------------
  scene.background = new THREE.Color('#ff9a6a');
  scene.fog = new THREE.Fog('#f2a27c', 30, 95);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vD; void main(){ float y = clamp(vD.y,0.,1.); vec3 c = mix(vec3(1.0,0.62,0.40), vec3(0.30,0.22,0.55), smoothstep(0.0,0.55,y)); c = mix(c, vec3(1.0,0.85,0.55), smoothstep(0.25,0.0,y)*0.6); gl_FragColor = vec4(c,1.); }' }));
  scene.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(11, 40), new THREE.MeshBasicMaterial({ color: '#fff0c8', fog: false })); sun.position.set(40, 38, -200); sun.lookAt(0, 0, 0); scene.add(sun);
  scene.add(new THREE.HemisphereLight('#ffd9c0', '#5a4a7a', 1.15));
  const sunL = new THREE.DirectionalLight('#ffc98a', 2.0); sunL.position.set(10, 14, 10); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
  Object.assign(sunL.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.03; scene.add(sunL, sunL.target);
  const rim = new THREE.DirectionalLight('#8aa0ff', 0.6); rim.position.set(-8, 6, -10); scene.add(rim);

  // ---------------- ranking square ----------------
  const flag = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#b9a58a'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) { const v = 150 + rnd() * 40; g.fillStyle = `rgb(${v + 22},${v + 6},${v - 18})`; g.fillRect(i * 73 + 3, j * 73 + 3, 67, 67); }
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, w / 2, 400, 0, 7); g.stroke(); g.lineWidth = 8; g.beginPath(); g.arc(w / 2, w / 2, 300, 0, 7); g.stroke();
  }, [3, 3]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 70), new THREE.MeshStandardMaterial({ map: flag, roughness: 0.8 }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -14; ground.receiveShadow = true; scene.add(ground);
  // buildings ringing the square
  const wallMs = ['#c9785a', '#d7a45e', '#9d6b9a', '#7d8fb8'].map((c) => mat(c, 0.9));
  const roofMs = ['#5b2a3a', '#3b3358', '#7a3b2a'].map((c) => mat(c, 0.8));
  const winM = new THREE.MeshStandardMaterial({ color: '#ffe3a1', emissive: '#ffcf7a', emissiveIntensity: 0.9 });
  const building = (x, z, w, h, d, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const b = box(w, h, d, wallMs[Math.floor(rnd() * 4)], 0.06); b.position.y = h / 2; g.add(b);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.72, 2.4, 4, 1), roofMs[Math.floor(rnd() * 3)]); r.rotation.y = Math.PI / 4; r.position.y = h + 1.2; r.castShadow = true; g.add(r);
    for (let fl = 0; fl < Math.floor(h / 2.4); fl++) for (let i = 0; i < Math.max(1, Math.floor(w / 1.8)); i++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), winM); wn.position.set(-w / 2 + 0.9 + i * 1.8, 1.8 + fl * 2.4, d / 2 + 0.02); g.add(wn); }
  };
  for (const side of [-1, 1]) for (let k = 0; k < 6; k++) building(side * (11 + rnd() * 1.5), 6 - k * 6.2, 5 + rnd() * 2, 6 + rnd() * 5, 5, side > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (let k = 0; k < 4; k++) building(-12 + k * 8 + rnd() * 2, -34 - rnd() * 3, 6 + rnd() * 2, 8 + rnd() * 6, 5, 0);
  // the Level Meter tower (hero's old crime scene): tall glass column with a gauge
  const tower = new THREE.Group(); tower.position.set(-7.5, 0, -9); scene.add(tower);
  const tb = box(1.8, 1.0, 1.8, mat('#4a3a5a', 0.5), 0.1); tb.position.y = 0.5; tower.add(tb);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 6.5, 16), new THREE.MeshStandardMaterial({ color: '#9fe8ff', emissive: '#37b6ff', emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.4 })); col.position.y = 4.2; col.castShadow = true; tower.add(col);
  const gaugeTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#0b1230'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('METER', w / 2, 78); g.strokeStyle = '#37b6ff'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); });
  const gauge = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: gaugeTex })); gauge.position.set(0, 8.2, 0.9); tower.add(gauge);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), mat('#ffd23f', 0.3, { metalness: 0.6 })); cap.position.y = 7.9; tower.add(cap); gauge.position.y = 9.3;
  // banners
  for (const [x, z, c] of [[-5, -1, '#c0392b'], [5, -1, '#c0392b'], [-5, -15, '#7d3cff'], [5, -15, '#7d3cff']]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5, 8), mat('#3b2a1a')); pole.position.set(x, 2.5, z); pole.castShadow = true; scene.add(pole);
    const fl = box(1.1, 2.4, 0.06, mat(c, 0.7), 0.02); fl.position.set(x, 3.6, z + 0.1); scene.add(fl);
  }

  // ---------------- tags (power levels) ----------------
  const makeTag = (text, color = '#ffffff', w = 1.5) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
    sp.renderOrder = 10; sp.scale.set(w, w * 0.375, 1); sp.userData = { cv, tex, w, text: '', color: '' };
    sp.userData.set = (txt, col) => {
      if (sp.userData.text === txt && sp.userData.color === col) return; sp.userData.text = txt; sp.userData.color = col;
      const g = cv.getContext('2d'); g.clearRect(0, 0, 512, 192);
      g.fillStyle = 'rgba(8,10,28,0.82)'; g.strokeStyle = col; g.lineWidth = 12;
      g.beginPath(); g.roundRect ? g.roundRect(10, 10, 492, 172, 40) : g.rect(10, 10, 492, 172); g.fill(); g.stroke();
      g.fillStyle = col; g.font = 'bold 104px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 24; g.fillText(txt, 256, 104);
      tex.needsUpdate = true;
    };
    sp.userData.set(text, color); scene.add(sp); return sp;
  };

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const heroTag = makeTag('LV 1', '#ffffff', 0.75);
  const jan = avatarKit.createAvatar({ skin: '#c68642', shirt: '#5f7a8a', pants: '#3a4a58', shoe: '#222', shirtStyle: 'tee', hat: 'cap', hatColor: '#8a6a3a', beard: '#8a8a8a' }, { name: 'jan' }); scene.add(jan.root);
  const janTag = makeTag('LV 0', '#9aa4b2', 0.6);
  const broom = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), mat('#7a5230')); const br = box(0.45, 0.3, 0.12, mat('#d9b25a')); br.position.y = -1.0; broom.add(hd, br); broom.position.set(0.3, 0.1, 0.1); }
  broom.rotation.z = 0.1; jan.root.add(broom);
  const king = avatarKit.createAvatar({ skin: '#e0ac69', shirt: '#6a1b9a', pants: '#2a1740', shoe: '#111', shirtStyle: 'suit', longSleeve: true, hair: 'short', hairColor: '#e8e8e8', beard: '#e8e8e8' }, { name: 'king' }); scene.add(king.root);
  const crown = new THREE.Group(); { const gm = mat('#ffcc2e', 0.25, { metalness: 0.8, emissive: '#6a4a00', emissiveIntensity: 0.4 }); const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.3, 10), gm); crown.add(ring); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 5), gm); const a = i / 6 * 6.283; s.position.set(Math.cos(a) * 0.62, 0.3, Math.sin(a) * 0.62); crown.add(s); } crown.position.set(0, 0.85, 0); king.joints.head.add(crown); }
  const kingTag = makeTag('LV 99,999', '#ffcc2e', 1.5);
  const KS = 4.4; king.root.scale.setScalar(KS);
  const guardSkins = ['#f1c27d', '#8d5524', '#e0ac69', '#ffdbac'];
  const army = Array.from({ length: 12 }, (_, i) => { const a = avatarKit.createAvatar({ skin: guardSkins[i % 4], shirt: '#8a1f2b', pants: '#1c1917', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hat: 'police', hatColor: '#c2a040' }, { name: 'g' + i }); scene.add(a.root); const tag = makeTag('LV 500', '#ff6a5c', 0.7); return { a, tag, row: Math.floor(i / 4), col: i % 4 }; });
  const folkSpecs = [
    { skin: '#ffdbac', shirt: '#2f6b3a', pants: '#3b2f22', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#4a2f1a' },
    { skin: '#8d5524', shirt: '#e5e1d6', pants: '#2b2b2b', shirtStyle: 'tee', hat: 'chef', hatColor: '#f8fafc' },
    { skin: '#f1c27d', shirt: '#7c3aed', pants: '#1f2937', shirtStyle: 'hoodie', longSleeve: true, hair: 'ponytail', hairColor: '#111' },
    { skin: '#e0ac69', shirt: '#b45309', pants: '#1f2937', shirtStyle: 'plaid', longSleeve: true, hat: 'cap', hatColor: '#1d4ed8' },
    { skin: '#ffdbac', shirt: '#0f766e', pants: '#334155', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'bob', hairColor: '#b45309' },
    { skin: '#c68642', shirt: '#be123c', pants: '#111827', shirtStyle: 'tee', hair: 'afro', hairColor: '#111' },
  ];
  const FP = [[-3.6, 3.4], [3.8, 2.6], [-4.4, -0.8], [4.6, -1.2], [-3.0, 6.4], [3.4, 6.8]];
  const LVS = ['LV 12', 'LV 7', 'LV 31', 'LV 3', 'LV 44', 'LV 9'];
  const folk = folkSpecs.map((s, i) => { const a = avatarKit.createAvatar({ shoe: '#111', ...s }, { name: 'folk' + i }); scene.add(a.root); return { a, p: FP[i], tag: makeTag(LVS[i], '#cfd8ff', 0.55) }; });

  // ---------------- FX ----------------
  const wave = makeShockwave(THREE); scene.add(wave);
  const debris = makeDebris(THREE, 46); scene.add(debris);
  const crack = makeCrack(THREE); scene.add(crack);
  const flames = makeAuraFlames(THREE); scene.add(flames);
  const heroLight = new THREE.PointLight('#ff2030', 0, 7, 1.5); scene.add(heroLight);
  const stompCrack = makeCrack(THREE, '#ffcc2e'); scene.add(stompCrack);
  const stompWave = makeShockwave(THREE, '#ffcc2e'); scene.add(stompWave);
  const stompDebris = makeDebris(THREE, 40); scene.add(stompDebris);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.6, focus: 6, aperture: 0.0025 };

  // ---------------- timing ----------------
  const HX = 0.5, HZ = 0;
  const tOne = wordT(/one/i, 2, S(2).t0 + 1.0);
  const tMy = wordT(/my/i, 3, S(3).t0 + 1.0) + 0.2;
  const tKneel = wordT(/kneel/i, 5, S(5).t1 - 0.5);
  const tBehold = wordT(/behold/i, 5, S(5).t0);
  const tBoth = wordT(/both/i, 9, S(9).t1 - 0.4);
  const tMyself = wordT(/myself/i, 12, S(12).t1 - 0.5);
  const TB = S(10).t0 + 0.12;
  const TS = S(13).t0 + 0.95; // the stomp
  const KING_Z = -12.5;
  const shakes = [[tOne, 0.06, 0.4], [tMy, 0.1, 0.5], [tKneel, 0.14, 0.7], [tBoth, 0.08, 0.5], [TB, 0.5, 1.6], [TB + 0.55, 0.25, 0.8], [tMyself, 0.12, 0.5], [TS, 0.7, 1.4]];
  const warp = (t) => (t < TB + 0.12 ? t : t < TB + 0.92 ? TB + 0.12 + (t - TB - 0.12) * 0.35 : TB + 0.12 + 0.28 + (t - TB - 0.92));

  const cam = (pos, look, fov, t, k = 1) => {
    const s = shake(t, shakes);
    camera.position.set(pos[0] + s.x * k, pos[1] + s.y * k, pos[2]);
    camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(look[0] + s.x * 0.5 * k, look[1] + s.y * 0.5 * k, look[2]);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  };

  // ---------------- poses ----------------
  const kneel = (a, u, tag) => { // bow / kneel on the stones
    a.root.position.y = -0.62 * u; a.joints.leftLeg.rotation.x = -1.45 * u; a.joints.rightLeg.rotation.x = -1.35 * u;
    a.joints.torso && (a.joints.torso.rotation.x = 0.55 * u); a.joints.head.rotation.x = 0.35 * u;
  };
  const walkIn0 = S(2).t0 - 0.05;
  const HERO_Z0 = HZ + 1.25 * walkIn0;
  function poseHero(t) {
    hero.resetPose();
    if (t < walkIn0) {
      const z = lerp(HERO_Z0, HZ, seg(t, 0, walkIn0));
      hero.root.position.set(HX, 0, z); hero.root.rotation.y = Math.PI;
      hero.applyWalkCycle(0, { distanceMeters: HERO_Z0 - z, amplitude: 0.42, lean: 0.08 });
      hero.joints.head.rotation.x = 0.1;
    } else {
      hero.root.position.set(HX, 0, HZ); hero.root.rotation.y = Math.PI;
      hero.applyIdleBreathing(t, 1);
      hero.joints.head.rotation.x = 0.08 + (t > TB - 0.3 ? -0.14 * ease.back(seg(t, TB - 0.3, TB - 0.05)) : 0);
      if (t > TB - 0.25) { const c = ease.antic(seg(t, TB - 0.25, TB + 0.4), 0.3); hero.joints.leftArm.rotation.z = 0.25 + c * 0.35; hero.joints.rightArm.rotation.z = -0.25 - c * 0.35; }
    }
  }
  function poseJan(t) {
    const a = jan; a.resetPose();
    a.root.position.set(HX - 1.15, 0, HZ + 0.3); a.root.rotation.y = 2.85;
    a.applyIdleBreathing(t, 4);
    const rise = ease.back(seg(t, S(6).t0 - 0.05, S(6).t0 + 0.4), 1.2);
    const k = t < walkIn0 ? 1 : 1 - rise;
    kneel(a, k * 0.4);
    if (t >= S(6).t0) a.root.rotation.y = lerp(2.85, 2.6, seg(t, S(6).t0, S(6).t1));
    a.setFace(t > TB ? 'joy' : t > S(6).t0 ? (speakingIn(t, 6) || speakingIn(t, 8) ? 'smug' : 'sus') : (speakingIn(t, 2) ? 'worried' : 'worried'));
    if (t > TB + 0.1) a.joints.rightArm.rotation.x = -0.4;
  }
  function poseKing(t) {
    const a = king; a.resetPose();
    let z = KING_Z, k = KS;
    const grow = spring(t, tBehold + 0.2, 3, 4);
    k = KS * (1 + 0.12 * ease.back(seg(t, tBehold + 0.1, tBehold + 0.6), 2) + 0.03 * grow);
    if (t > TS - 0.5) { const u = ease.expo(seg(t, TS - 0.2, TS + 0.1)); z = lerp(KING_Z, -7.8, u); }
    a.root.position.set(0, 0, z); a.root.rotation.y = 0; a.root.scale.setScalar(k);
    a.applyIdleBreathing(t, 5);
    const sp = (i) => speakingIn(t, i);
    a.setFace(t > TB ? (t > S(12).t0 ? (sp(12) ? 'furious' : 'angry') : 'shock') : sp(3) || sp(5) || sp(9) ? 'angry' : 'smug');
    if (t > S(12).t0 + 0.6 && t < TS - 0.4) a.setFace('furious');
    if (sp(5) && t > tBehold) { const u = ease.back(seg(t, tBehold, tBehold + 0.35)); a.joints.rightArm.rotation.x = -2.5 * u; a.joints.leftArm.rotation.x = -2.5 * u; a.joints.rightArm.rotation.z = -0.5 * u; a.joints.leftArm.rotation.z = 0.5 * u; }
    if (t > S(9).t0 && t < TB) { const u = ease.back(seg(t, S(9).t0, S(9).t0 + 0.3)); a.joints.rightArm.rotation.x = -2.0 * u; }
    if (t > TB + 0.2 && t < TS - 0.5) { const u = ease.back(seg(t, TB + 0.15, TB + 0.5), 1.5); a.joints.leftArm.rotation.x = -1.3 * u; a.joints.rightArm.rotation.x = -1.3 * u; a.root.rotation.x = -0.1 * u; }
    if (t > TS - 0.5) { const u = seg(t, TS - 0.5, TS - 0.1); a.joints.rightLeg.rotation.x = -1.3 * Math.sin(u * Math.PI) * (t < TS ? 1 : 0); a.joints.rightArm.rotation.x = -1.8 * u; a.joints.leftArm.rotation.x = -1.8 * u; }
  }

  function blown(a, t, from, yaw, power, idx, dir) {
    const dt = warp(t) - warp(TB + 0.08);
    const fly = Math.min(dt, 0.75);
    const dist = power * (fly / 0.75) * (1 - 0.35 * fly / 0.75);
    const y = Math.max(0, 3.2 * fly * power * 0.35 - 4.9 * fly * fly * 0.9);
    a.root.position.set(from[0] + dir.x * dist, y, from[1] + dir.y * dist);
    a.root.rotation.set(0, yaw, 0);
    a.resetPose();
    const tumble = dt < 0.75 ? Math.sin((dt / 0.75) * Math.PI) * 0.9 : 0;
    a.root.rotation.x = tumble * (idx % 2 ? 1 : -0.6);
    a.joints.leftArm.rotation.x = -2.6; a.joints.rightArm.rotation.x = -2.3; a.joints.leftArm.rotation.z = 0.5; a.joints.rightArm.rotation.z = -0.5;
    if (dt >= 0.75) {
      a.root.position.y = -0.62 + Math.abs(spring(dt, 0.75, 3, 7)) * 0.08;
      a.joints.leftLeg.rotation.x = -1.45; a.joints.rightLeg.rotation.x = -1.35;
      a.joints.leftArm.rotation.x = 0.6; a.joints.rightArm.rotation.x = 0.6; a.joints.leftArm.rotation.z = 0.3; a.joints.rightArm.rotation.z = -0.3;
      a.joints.torso && (a.joints.torso.rotation.x = -0.25);
    }
    a.setFace(dt < 0.75 ? 'terror' : 'shock');
  }
  const homeOf = (g) => [(g.col - 1.5) * 1.7 + (g.row % 2) * 0.4, -3.6 - g.row * 1.5];
  const stopOf = (g) => [(g.col - 1.5) * 0.75 + 0.3, -1.5 - g.row * 0.6];
  function poseArmy(t) {
    army.forEach((g, i) => {
      const a = g.a, home = homeOf(g), stop = stopOf(g);
      const up = ease.back(seg(t, S(5).t0 + 0.55 + i * 0.07, S(5).t0 + 0.95 + i * 0.07), 1.6);
      a.resetPose();
      if (t < TB + 0.08) {
        a.root.visible = up > 0.02;
        const run0 = tBoth - 0.1 + i * 0.03;
        if (t < run0) { a.root.position.set(home[0], -2 * (1 - up), home[1]); a.root.rotation.y = 0; a.root.scale.setScalar(1); a.applyIdleBreathing(t, i); a.setFace(t > S(9).t0 ? 'furious' : 'angry'); }
        else { a.root.rotation.y = 0; a.walkAlongPath(t, run0, TB + 0.05, home, stop, { endYaw: 0, amplitude: 0.95 }); a.joints.torso && (a.joints.torso.rotation.x = 0.25); a.setFace('furious'); }
      } else { a.root.visible = true; blown(a, t, stop, 0, 4 + (i % 4) * 0.8, i, new THREE.Vector2((g.col - 1.5) * 0.9 + (i % 2 ? 0.2 : -0.2), -0.9).normalize()); }
    });
  }
  function poseFolk(t) {
    folk.forEach((f, i) => {
      const a = f.a; a.resetPose();
      a.root.position.set(f.p[0], 0, f.p[1]);
      a.root.rotation.y = Math.atan2(HX - f.p[0], HZ - f.p[1]) + (i % 2 ? 0.3 : -0.3);
      a.applyIdleBreathing(t, i);
      const bow = t > TB + 0.1 ? 0 : 1;
      kneel(a, bow);
      a.setFace(t > TB ? 'shock' : 'worried');
      if (t > TB) { a.joints.leftArm.rotation.x = -1.1; a.joints.rightArm.rotation.x = -1.3; }
    });
  }

  // tags follow bodies
  const up = (obj, tag, y, sc = 1) => { tag.position.set(obj.position.x, obj.position.y + y, obj.position.z); };
  function poseTags(t) {
    const hp = hero.root.position;
    // hero tag slams in on ONE, glitches on the burst
    const tin = ease.back(seg(t, tOne - 0.02, tOne + 0.2), 2.5);
    const burst = t > TB + 0.05;
    heroTag.visible = tin > 0.01; const hs = tin * (burst ? 1.35 : 1) * (1 + 0.15 * spring(t, TB + 0.3, 3, 4));
    heroTag.scale.set(heroTag.userData.w * hs, heroTag.userData.w * 0.375 * hs, 1);
    heroTag.userData.set(t < TB + 0.1 ? 'LV 1' : t < TB + 0.45 ? (Math.floor(t * 30) % 2 ? 'LV ??' : 'LV !!') : 'LV ∞', t < TB + 0.1 ? '#ffffff' : '#ff3046');
    up(hero.root, heroTag, 2.45 + (burst ? 0.4 : 0));
    janTag.visible = t > S(1).t0 + 0.3; janTag.position.set(jan.root.position.x, jan.root.position.y + 2.3, jan.root.position.z); janTag.userData.set('LV 0', '#9aa4b2');
    folk.forEach((f) => { f.tag.visible = t > 0.1 && t < TB + 0.05; up(f.a.root, f.tag, 1.75 - 0.62); });
    army.forEach((g, i) => { g.tag.visible = g.a.root.visible && t < TB + 0.2; up(g.a.root, g.tag, 2.4); g.tag.userData.set(t < TB ? 'LV 500' : Math.floor(t * 30 + i) % 2 ? 'ERR' : 'LV 0', t < TB ? '#ff6a5c' : '#ffffff'); });
    const ks = king.root.scale.x;
    const kScale = 1 + 0.2 * spring(t, tKneel, 4, 5) + (t > tBehold ? 0.1 : 0);
    kingTag.scale.set(kingTag.userData.w * kScale * 2.2, kingTag.userData.w * 0.375 * kScale * 2.2, 1);
    kingTag.position.set(king.root.position.x, 2.35 * ks + 0.4, king.root.position.z + 0.5);
    kingTag.userData.set(t < S(11).t0 ? 'LV 99,999' : (Math.floor(t * 12) % 3 ? 'LV ?????' : 'LV 99,999'), t < S(11).t0 ? '#ffcc2e' : '#ff3046');
    kingTag.visible = true;
  }

  // ---------------- camera script ----------------
  const hv = new THREE.Vector3();
  function shoot(t) {
    scene.updateMatrixWorld(true); (hero.glb || hero.joints.head).getWorldPosition(hv);
    const hy = hv.y - 0.1, hp = hero.root.position, hz = hp.z;
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45]; post.aperture = 0.0;
    if (t < S(1).t0) { // aerial rush down
      const p = rush(t, 0, 1.4, [0, 30, 20], [2.4, 5.0, 11.5], 0.05), l = rush(t, 0, 1.4, [0, 0, -12], [0, 2.5, -3], 0);
      cam(p, l, 44, t); post.blur = 0.6 * (1 - seg(t, 0, 1.0)); post.focus = 12; post.aperture = 0.0012;
    } else if (t < S(2).t0) { // track the hero walking toward the camera
      cam([-2.0 + 0.4 * seg(t, S(1).t0, S(1).t1), 1.3, hz - 4.6], [HX, 1.5, hz], 38, t, 0.3); post.focus = 3.3; post.aperture = 0.003;
    } else if (t < S(3).t0) { // janitor whispers, tag slams on ONE
      const k = ease.back(seg(t, tOne - 0.06, tOne + 0.22), 1.4);
      cam([lerp(0.0, 0.1, k), lerp(1.3, 1.4, k), lerp(-5.2, -4.4, k)], [lerp(-0.1, -0.1, k), 1.55, 0.3], lerp(50, 44, k), t, 0.5);
      post.impact = t >= tOne - 0.02 && t < tOne + 0.1 ? 1 : 0; post.ca = 0.6 * Math.max(0, 1 - (t - tOne) / 0.25) * (t > tOne ? 1 : 0); post.focus = 3.4; post.aperture = 0.004;
    } else if (t < S(4).t0) { // low angle up at the giant king
      const u = seg(t, S(3).t0, S(3).t1);
      cam([2.2 - u * 0.6, 0.9, KING_Z + 10.5 - u * 1.2], [0, 5.6 + u * 0.4, KING_Z], 52, t);
      post.focus = 8; post.aperture = 0.0008; post.ca = 0.35 * Math.max(0, 1 - (t - tMy) / 0.3) * (t > tMy ? 1 : 0);
    } else if (t < S(5).t0) { // hero close-up, chewing
      const u = seg(t, S(4).t0, S(4).t1);
      cam([-0.9, hy, hz - 2.8 + u * 0.3], [HX, hy + 0.05, hz], 34, t, 0.3); post.focus = 1.8; post.aperture = 0.005;
    } else if (t < S(6).t0) { // behind the hero: king + army rising
      const u = seg(t, S(5).t0, S(5).t1), k = ease.back(seg(t, tKneel - 0.1, tKneel + 0.3), 1.3);
      cam([lerp(2.4, 1.6, u), lerp(1.0, 1.4, u), lerp(3.8, 2.8, u + k * 0.2)], [0, lerp(4.0, 5.0, u), KING_Z + 3], lerp(56, 50, k), t);
      post.focus = 6; post.aperture = 0.001; post.ca = 0.5 * Math.max(0, 1 - (t - tKneel) / 0.4) * (t > tKneel ? 1 : 0);
    } else if (t < S(7).t0) { // janitor side close-up
      const u = seg(t, S(6).t0, S(6).t1), jp = jan.root.position;
      cam([jp.x - 1.3 + u * 0.2, 1.5, jp.z - 2.7], [jp.x + 0.2, 1.65, jp.z + 0.1], 34, t, 0.3); post.focus = 1.8; post.aperture = 0.005;
    } else if (t < S(8).t0) { // hero deadpan extreme close-up
      const u = seg(t, S(7).t0, S(7).t1);
      cam([0.9 - u * 0.2, hy - 0.1, hz - 2.0 + u * 0.1], [HX - 0.1, hy, hz], 30, t, 0.2); post.focus = 1.4; post.aperture = 0.006;
    } else if (t < S(9).t0) { // over hero's shoulder at the janitor
      const u = seg(t, S(8).t0, S(8).t1), jp = jan.root.position;
      cam([HX + 1.0, 1.7, hz + 1.5], [jp.x, 1.6, jp.z - 0.1 - u * 0.1], 40 - u * 4, t, 0.3); post.focus = 2.0; post.aperture = 0.004;
    } else if (t < S(10).t0) { // low wide on the army charging, king looming
      const u = seg(t, S(9).t0, S(9).t1);
      cam([-3.5 + u * 0.6, 0.55, 1.6], [0.3, 3.4, -6], 50, t);
      post.focus = 6; post.aperture = 0.0015; post.ca = 0.4 * Math.max(0, 1 - (t - tBoth) / 0.3) * (t > tBoth ? 1 : 0);
    } else if (t < S(11).t0) { // THE BURST
      const dt = t - TB;
      { const p = rush(t, TB + 0.1, 0.6, [1.4, 1.3, -8.2], [-1.6, 3.0, -10.6], 0.1); cam(p, [0.4, 1.4, -0.5], 48, t); }
      post.impact = dt < 0.1 ? 1 : dt > 0.52 && dt < 0.6 ? 1 : 0;
      post.flash = dt >= 0.1 && dt < 0.22 ? 0.55 * (1 - (dt - 0.1) / 0.12) : 0;
      post.ca = Math.max(0, 1 - dt / 0.9); post.blur = Math.max(0, 0.8 - dt * 1.2); post.center = [0.5, 0.55];
    } else if (t < S(12).t0) { // hero "That's it?" low, tag above
      const u = seg(t, S(11).t0, S(11).t1);
      cam([-0.7 + u * 0.2, hy - 0.45, hz - 2.2], [HX, hy + 0.35, hz], 40, t, 0.4); post.focus = 2.3; post.aperture = 0.004;
    } else if (t < S(13).t0) { // king shocked, then raging
      const u = seg(t, S(12).t0, S(12).t1), ky = 6.8 * KS / 4.4;
      cam([0.8 - u * 0.4, 2.0, KING_Z + 10.5 - u * 1.2], [0, ky - 1.2, KING_Z], lerp(46, 40, u), t, 0.4); post.focus = 6.4; post.aperture = 0.002;
      post.ca = 0.5 * Math.max(0, 1 - (t - tMyself) / 0.3) * (t > tMyself ? 1 : 0);
    } else { // the step: low wide, hero small in the foreground, king boot crashes
      const u = seg(t, S(13).t0, S(13).t1), dt = t - TS;
      cam([10.5 - u * 0.8, 5.2, -1.0 + u * 0.3], [0.0, 3.8, -6.8], 58 - u * 4, t);
      post.focus = 8; post.aperture = 0.0012;
      post.impact = dt >= 0 && dt < 0.07 ? 1 : 0; post.flash = dt >= 0.07 && dt < 0.17 ? 0.4 * (1 - (dt - 0.07) / 0.1) : 0; post.ca = Math.max(0, 1 - Math.max(0, dt) / 0.6) * (dt >= 0 ? 1 : 0);
    }
  }

  function update(t) {
    poseHero(t); poseJan(t); poseKing(t); poseArmy(t); poseFolk(t); poseTags(t);
    const hp = hero.root.position;
    const power = t < TB - 0.6 ? 0.15 : t < TB ? lerp(0.15, 0.7, seg(t, TB - 0.6, TB)) : t < TB + 1.2 ? 1.1 : 0.55;
    flames.position.set(hp.x, 0, hp.z); flames.rotation.y = Math.PI; flames.userData.update(t, power);
    heroLight.position.set(hp.x, 1.6, hp.z - 0.8); heroLight.intensity = 1.6 * power + (t > TB && t < TB + 0.4 ? 25 * (1 - (t - TB) / 0.4) : 0);
    wave.position.set(HX, 0, HZ); wave.userData.update(warp(t), warp(TB + 0.08), 9, 1.0);
    debris.position.set(HX, 0, HZ); debris.userData.update(warp(t), warp(TB + 0.08), 3.5);
    crack.position.set(HX, 0.026, HZ); crack.userData.update(t, TB + 0.08, 7.5);
    stompWave.position.set(0, 0, -7.8); stompWave.userData.update(t, TS, 8, 1.0);
    stompDebris.position.set(0, 0, -7.8); stompDebris.userData.update(t, TS, 3.2);
    stompCrack.position.set(0, 0.026, -7.8); stompCrack.userData.update(t, TS, 6);
    // meter gauge dims/flickers after the burst
    gauge.visible = t < TB + 0.1 || Math.floor(t * 10) % 2 === 0;
    shoot(t);
  }

  update(0);
  return { scene, camera, update, post, dof: true };
}
