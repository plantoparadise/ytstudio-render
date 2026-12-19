// Hussly: "In this town, stepping on the Champion's carpet means a duel." Golden-hour arena, a 4x giant Champion, a gladiator army,
// and a janitor with a mop who is secretly the strongest. Hand-made scene, anime-edit FX kit.
// segs: 0 narr rule (aerial, hero walks onto carpet, tag slams) | 1 janitor "Bro... that's the carpet" | 2 king flex: POWER (grows, meter, army pops in)
// 3 hero "Nice rug." | 4 janitor "mopped the floor with his cape" | 5 hero "And?" | 6 king "GLADIATORS! Crush them BOTH!" | 7 janitor "The floor's WET."
// 8 pause = WATER SLASH wipes the army | 9 king "My entire army?!" | 10 hero "That's it?" | 11 narr Part 2 + Champion's STOMP
import { createHusslyGLB } from '../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush, noise1, makeShockwave, makeDebris, makeCrack, makeAuraFlames } from '../story/fx.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 400);
  const N = 12;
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
  scene.background = new THREE.Color('#f0a070');
  scene.fog = new THREE.Fog('#e8a676', 30, 110);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vD; void main(){ float y = clamp(vD.y,0.,1.); vec3 c = mix(vec3(1.0,0.72,0.42), vec3(0.36,0.30,0.62), smoothstep(0.0,0.55,y)); c = mix(c, vec3(0.16,0.14,0.40), smoothstep(0.5,1.0,y)); gl_FragColor = vec4(c,1.); }' }));
  scene.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshBasicMaterial({ color: '#fff0c0', fog: false })); sun.position.set(-60, 40, 190); sun.lookAt(0, 0, 0); scene.add(sun);
  scene.add(new THREE.HemisphereLight('#ffd9b0', '#6a4a52', 1.25));
  const key = new THREE.DirectionalLight('#ffd09a', 2.3); key.position.set(-14, 16, 14); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#9fb4ff', 0.6); fill.position.set(10, 8, -14); scene.add(fill);

  // ---------------- arena: sand floor, stepped stands, crowd, gate, banners ----------------
  const sand = canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#d9b06f'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) { const v = 150 + rnd() * 70; g.fillStyle = `rgba(${v},${v - 40},${v - 90},${0.25 + rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * w, 1 + rnd() * 3, 1 + rnd() * 2); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(150,100,50,0.18)'; g.lineWidth = 2; g.beginPath(); const y = rnd() * w; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 12, w * 0.6, y - 12, w, y + 4); g.stroke(); }
  }, [8, 8]);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(17.2, 64), new THREE.MeshStandardMaterial({ map: sand, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 4; floor.receiveShadow = true; scene.add(floor);
  const stoneTex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#b9a58a'; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) for (let x = ((y / 32) % 2) * -32; x < w; x += 64) { const k = 0.85 + rnd() * 0.25; g.fillStyle = `rgb(${190 * k | 0},${165 * k | 0},${135 * k | 0})`; g.fillRect(x + 2, y + 2, 60, 28); }
  }, [24, 2]);
  const prof = [[17.2, 0], [17.2, 3], [18.2, 3], [18.2, 4.2], [19.6, 4.2], [19.6, 5.4], [21, 5.4], [21, 6.6], [22.4, 6.6], [22.4, 7.8], [24, 7.8], [24, 0]].map(([r, y]) => new THREE.Vector2(r, y));
  const stands = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9, side: THREE.DoubleSide }));
  stands.position.z = 4; stands.receiveShadow = true; scene.add(stands);
  // crowd (instanced, bobbing)
  const fans = []; const tierR = [17.7, 18.9, 20.3, 21.7, 23.1], tierY = [3, 4.2, 5.4, 6.6, 7.8];
  tierR.forEach((r, k) => { const n = Math.floor(2 * Math.PI * r / 0.75); for (let i = 0; i < n; i++) if (rnd() > 0.22) fans.push({ a: (i / n) * Math.PI * 2 + rnd() * 0.05, r: r + (rnd() - 0.5) * 0.3, y: tierY[k], ph: rnd() * 6.28, sp: 4 + rnd() * 4, h: 0.85 + rnd() * 0.25 }); });
  const fanBody = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.62, 0.3), new THREE.MeshStandardMaterial({ roughness: 0.9 }), fans.length);
  const fanHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.9 }), fans.length);
  const shirtCols = ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#e9c46a', '#a06cd5', '#f1faee', '#ff7aa2'], skins = ['#f1c27d', '#8d5524', '#e0ac69', '#ffdbac', '#c68642'];
  fans.forEach((f, i) => { fanBody.setColorAt(i, new THREE.Color(shirtCols[i % shirtCols.length])); fanHead.setColorAt(i, new THREE.Color(skins[(i * 7) % skins.length])); });
  scene.add(fanBody, fanHead);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
  let cheer = 0.3;
  const updateFans = (t) => {
    fans.forEach((f, i) => {
      const hop = Math.abs(Math.sin(t * f.sp + f.ph)) * (0.06 + cheer * 0.22);
      const x = Math.sin(f.a) * f.r, z = 4 + Math.cos(f.a) * f.r;
      _e.set(0, f.a + Math.PI, 0); _q.setFromEuler(_e);
      _p.set(x, f.y + 0.31 * f.h + hop, z); _s.set(1, f.h, 1); _m.compose(_p, _q, _s); fanBody.setMatrixAt(i, _m);
      _p.set(x, f.y + 0.78 * f.h + hop, z); _s.set(1, 1, 1); _m.compose(_p, _q, _s); fanHead.setMatrixAt(i, _m);
    });
    fanBody.instanceMatrix.needsUpdate = true; fanHead.instanceMatrix.needsUpdate = true;
  };
  // dark gate + pillars behind the Champion
  const gateM = mat('#2a1c1a', 0.9);
  const gate = box(7, 5, 1, gateM, 0.1); gate.position.set(0, 2.5, 20); scene.add(gate);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 1, 24, 1, false, -Math.PI / 2, Math.PI), gateM); arch.rotation.x = Math.PI / 2; arch.position.set(0, 5, 20); scene.add(arch);
  const goldM = mat('#e8b923', 0.3, { metalness: 0.7, emissive: '#5a3a00', emissiveIntensity: 0.4 });
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 7, 14), mat('#d8c3a0', 0.7)); p.position.set(sx * 5, 3.5, 17.6); p.castShadow = true; scene.add(p); const cap = box(1.9, 0.5, 1.9, goldM, 0.06); cap.position.set(sx * 5, 7.1, 17.6); scene.add(cap); }
  // banners on the wall
  const bannerTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#b3202a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0c030'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 40, w, 8); g.beginPath(); g.arc(w / 2, h * 0.42, 34, 0, 7); g.fill(); g.fillStyle = '#b3202a'; g.beginPath(); g.arc(w / 2, h * 0.42, 22, 0, 7); g.fill(); g.fillStyle = '#f0c030'; g.fillRect(w / 2 - 6, h * 0.3, 12, 40); });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26; if (Math.abs(Math.sin(a)) < 0.25 && Math.cos(a) > 0) continue; const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.8), new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.8, side: THREE.DoubleSide })); b.position.set(Math.sin(a) * 17.1, 1.55, 4 + Math.cos(a) * 17.1); b.rotation.y = a + Math.PI; scene.add(b); }
  // red carpet
  const carpetTex = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#c1121f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0c030'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h); g.fillStyle = '#9d0c18'; g.fillRect(14, 0, 6, h); g.fillRect(w - 20, 0, 6, h); for (let y = 20; y < h; y += 64) { g.fillStyle = '#e0a82e'; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 14, y + 14); g.lineTo(w / 2, y + 28); g.lineTo(w / 2 - 14, y + 14); g.fill(); } });
  carpetTex.repeat.set(1, 3);
  const CARPET = { z0: -2.2, z1: 17 };
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.4, CARPET.z1 - CARPET.z0), new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.9 }));
  carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.02, (CARPET.z0 + CARPET.z1) / 2); carpet.receiveShadow = true; scene.add(carpet);
  // props: mop bucket, wet floor sign
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 14), mat('#2a6fdb', 0.5)); bucket.position.set(2.0, 0.2, -0.5); bucket.castShadow = true; scene.add(bucket);
  const sign = new THREE.Group(); for (const s of [-1, 1]) { const p = box(0.5, 0.8, 0.04, mat('#ffd400', 0.5)); p.position.set(0, 0.4, s * 0.17); p.rotation.x = s * -0.22; sign.add(p); const dot = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), mat('#222', 0.6)); dot.position.set(0, 0.5, s * 0.2 + s * 0.02); dot.rotation.y = s > 0 ? 0 : Math.PI; sign.add(dot); }
  sign.position.set(-3.2, 0, 2.6); sign.rotation.y = 0.4; scene.add(sign);

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingSphere(); if (!isFinite(o.geometry.boundingSphere.radius)) o.visible = false; } }); // NaN-vertex eye spheres poison the bloom pass
  const A = (spec, name, extra = {}) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name, ...extra }); scene.add(a.root); return a; };
  const champ = A({ skin: '#c68642', shirt: '#7a0f1a', accent: '#f0c030', pants: '#2b1d14', shoe: '#3a2a1a', shirtStyle: 'tee', hair: 'short', hairColor: '#1a1210', }, 'champ');
  champ.root.scale.setScalar(3.2);
  const janitor = A({ skin: '#e0ac69', shirt: '#2f6db5', pants: '#44506a', shirtStyle: 'zip_hoodie', longSleeve: true, hat: 'cap', hatColor: '#d9d9d9', hair: 'short', hairColor: '#3a2a1a' }, 'janitor');
  const glads = Array.from({ length: 10 }, (_, i) => A({ skin: ['#f1c27d', '#8d5524', '#e0ac69', '#ffdbac', '#c68642'][i % 5], shirt: i % 2 ? '#8a5a2b' : '#a8442a', pants: '#4a3320', shoe: '#2b1c10', shirtStyle: 'tee', hat: 'police', hatColor: '#c9a227' }, 'gl' + i));
  // props in hands (hand mounts live in stud units: scale back by the rig scale)
  const holdFix = (a) => 1 / a.rig.scale.x;
  const mop = new THREE.Group();
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), mat('#a0713a', 0.6)); mop.add(st); st.castShadow = true;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.26, 12), mat('#f1f1ec', 0.95)); head.position.y = -0.9; head.castShadow = true; mop.add(head);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), mat('#2a6fdb', 0.5)); band.position.y = -0.74; mop.add(band); }
  mop.scale.setScalar(holdFix(janitor)); janitor.hands.right.add(mop);
  const shieldGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), shieldM = mat('#d4a22a', 0.3, { metalness: 0.6 }), bladeM = mat('#d8dde6', 0.25, { metalness: 0.8 });
  glads.forEach((g) => {
    const sh = new THREE.Mesh(shieldGeo, shieldM); sh.rotation.z = Math.PI / 2; sh.position.set(0.05, -0.1, 0.2); const sg = new THREE.Group(); sg.add(sh); sg.scale.setScalar(holdFix(g)); g.hands.left.add(sg);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.03), bladeM); bl.position.y = -0.4; const bg = new THREE.Group(); bg.add(bl); bg.scale.setScalar(holdFix(g)); g.hands.right.add(bg);
  });
  const folk = []; // none: arena is empty except the fans

  // labels (canvas sprites)
  const makeLabel = (w, h, scale) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false })); sp.scale.set(scale, scale * h / w, 1); sp.renderOrder = 20; sp.visible = false; scene.add(sp);
    sp.userData.draw = (text, col, glow, font = 'bold 84px Impact, Arial Black, sans-serif') => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = glow; g.shadowBlur = 28; g.fillStyle = col; g.fillText(text, w / 2, h / 2); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(text, w / 2, h / 2); tex.needsUpdate = true; }; return sp; };
  const tagHero = makeLabel(640, 150, 2.9); tagHero.userData.draw('[ CHALLENGER ]', '#ffcc22', '#ff7a00');
  const tagJan = makeLabel(480, 150, 2.0);
  const meter = makeLabel(768, 190, 4.6);

  // ---------------- FX ----------------
  const wave = makeShockwave(THREE, '#79d9ff'); scene.add(wave);
  const debris = makeDebris(THREE, 52, ['#d9b06f', '#b98f50', '#e8c98a']); scene.add(debris);
  const crack = makeCrack(THREE, '#7fe3ff'); scene.add(crack);
  const stompCrack = makeCrack(THREE, '#ffb020'); scene.add(stompCrack);
  const stompWave = makeShockwave(THREE, '#ffb020'); scene.add(stompWave);
  const stompDebris = makeDebris(THREE, 40, ['#d9b06f', '#8a6a3a', '#b98f50']); scene.add(stompDebris);
  const flames = makeAuraFlames(THREE, '#ff2030'); scene.add(flames);
  const champAura = makeAuraFlames(THREE, '#ffb020', 34); scene.add(champAura);
  const heroLight = new THREE.PointLight('#ff2030', 0, 7, 1.5); scene.add(heroLight);
  // water slash: a flat crescent racing forward
  const slashMat = new THREE.MeshBasicMaterial({ color: '#d8f6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0 });
  const slash = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 48, 1, 0.35, Math.PI - 0.7), slashMat); slash.visible = false; scene.add(slash);
  const slash2 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48, 1, 0.5, Math.PI - 1.0), new THREE.MeshBasicMaterial({ color: '#4fb8ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0 })); slash2.visible = false; scene.add(slash2);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.6, focus: 6, aperture: 0.0025 };

  // ---------------- timing ----------------
  const HERO = { x: 0, z: -0.6 }, JAN = { x: 1.15, z: 0.1 }, CH = { x: 0, z: 12.5 };
  const walkEnd = S(1).t0 + 0.3;
  const tTag = walkEnd * 0.86; // hero crosses the carpet edge
  const tPow = wordT(/power/i, 2, S(2).t0 + 2.0);
  const tBoth = wordT(/both/i, 6, S(6).t0 + 1.8);
  const tWet = wordT(/wet/i, 7, S(7).t0 + 1.5);
  const TB = S(8).t0 + 0.12;
  const tStomp = S(11).t0 + 1.5;
  const shakes = [[tTag, 0.12, 0.5], [tPow, 0.2, 0.7], [tBoth, 0.1, 0.5], [TB, 0.5, 1.6], [TB + 0.55, 0.25, 0.8], [S(9).t0 + 0.25, 0.1, 0.5], [tStomp, 0.8, 1.2]];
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
    if (t < walkEnd) {
      const u = seg(t, 0, walkEnd), z = lerp(-9, HERO.z, u);
      hero.root.position.set(0, 0, z); hero.root.rotation.y = 0;
      hero.applyWalkCycle(0, { distanceMeters: z + 9, amplitude: 0.42, lean: 0.08 });
      hero.joints.head.rotation.x = 0.05;
    } else {
      hero.root.position.set(HERO.x, 0, HERO.z); hero.root.rotation.y = 0;
      hero.applyIdleBreathing(t, 1);
      hero.joints.head.rotation.x = 0.04 + 0.03 * Math.sin(t * 13) * (t > S(3).t0 ? 1 : 0); // chewing
      if (t > TB - 0.1) hero.joints.head.rotation.x = -0.05;
    }
  }

  function poseJanitor(t) {
    const a = janitor; a.resetPose();
    a.root.position.set(JAN.x, 0, JAN.z);
    // yaw: faces forward, turns to the hero while chatting, back to the front for the fight
    const toHero = ease.out(seg(t, S(4).t0 - 0.2, S(4).t0 + 0.3)) * (1 - ease.out(seg(t, S(6).t0 + 0.3, S(6).t0 + 0.8)));
    a.root.rotation.y = lerp(0.15, -1.1, toHero);
    a.applyIdleBreathing(t, 5);
    const talk = (i) => speakingIn(t, i);
    a.setFace(t > TB + 0.1 ? 'smug' : talk(7) ? 'angry' : talk(1) || talk(4) ? 'worried' : 'sus');
    if (t < S(1).t0) { a.root.position.set(JAN.x, 0, JAN.z); a.setFace('sus'); }
    if (t > S(1).t0 && t < S(4).t0) a.root.rotation.y = lerp(0.15, -0.35, ease.out(seg(t, S(1).t0, S(1).t0 + 0.4)));
    // mop: held loosely at his side, then wind-up on WET, then the sweep at the burst
    const J = a.joints;
    const idleSway = Math.sin(t * 1.5) * 0.03;
    J.rightArm.rotation.x = -0.15 + idleSway; J.rightArm.rotation.z = -0.1;
    if (t > tWet - 0.5 && t < TB + 0.9) {
      const w = ease.antic(seg(t, tWet - 0.5, TB + 0.1), 0.35); // wind-up back, then slash through
      const swing = t < TB - 0.25 ? ease.out(seg(t, tWet - 0.5, TB - 0.25)) * 0.9 : lerp(0.9, -1.9, ease.back(seg(t, TB - 0.25, TB + 0.12), 1.2));
      J.rightArm.rotation.x = swing; J.rightArm.rotation.z = -0.2;
      if (t > TB + 0.12) J.rightArm.rotation.x = lerp(-1.9, -1.55, seg(t, TB + 0.12, TB + 0.9));
      J.torso && (J.torso.rotation.y = t < TB - 0.25 ? 0.5 * seg(t, tWet - 0.5, TB - 0.25) : lerp(0.5, -0.5, ease.out(seg(t, TB - 0.25, TB + 0.15))));
    } else if (t >= TB + 0.9) { J.rightArm.rotation.x = -0.6; }
    if (t > TB + 0.1) { a.root.position.y = 0; }
  }

  function poseChamp(t) {
    const c = champ; c.resetPose();
    const grow = t < tPow ? 0 : ease.back(seg(t, tPow, tPow + 0.5), 2.2);
    const base = lerp(3.2, 4.6, grow);
    const J = c.joints;
    let z = CH.z; let face = 'smug';
    const talking = (i) => speakingIn(t, i);
    c.root.rotation.y = Math.PI; c.applyIdleBreathing(t, 3);
    if (t < S(2).t0) { J.rightArm.rotation.x = -1.5; face = 'smug'; } // pointing at the trespasser
    else if (t < S(3).t0) { // flex: arms out wide on POWER
      const u = ease.back(seg(t, tPow - 0.15, tPow + 0.35), 1.8);
      J.leftArm.rotation.z = 0.2 + u * 1.2; J.rightArm.rotation.z = -0.2 - u * 1.2; J.leftArm.rotation.x = -0.2 - u * 0.4; J.rightArm.rotation.x = -0.2 - u * 0.4;
      face = talking(2) ? 'furious' : 'angry';
    } else if (t < S(6).t0) { J.leftArm.rotation.x = -0.9; J.rightArm.rotation.x = -0.9; J.leftArm.rotation.z = 0.5; J.rightArm.rotation.z = -0.5; face = 'smug'; } // arms crossed-ish
    else if (t < TB) { // GLADIATORS: fist forward on BOTH
      const u = ease.back(seg(t, tBoth - 0.25, tBoth + 0.1), 2);
      J.rightArm.rotation.x = -2.0 * u; J.leftArm.rotation.x = -0.4; face = 'furious';
    } else {
      const k = ease.out(seg(warp(t), warp(TB + 0.2), warp(TB + 0.2) + 0.7));
      z = CH.z + k * 1.0; // staggers back from the wind
      c.root.rotation.x = -0.1 * Math.sin(k * Math.PI);
      face = t < S(10).t0 || t > S(9).t1 ? (t > S(11).t0 + 0.4 ? 'furious' : 'shock') : 'shock';
      J.leftArm.rotation.x = -1.2 * k; J.rightArm.rotation.x = -1.3 * k; J.leftArm.rotation.z = 0.4; J.rightArm.rotation.z = -0.4;
      if (t > S(11).t0) { // powers up, steps forward and STOMPS
        z = CH.z + 1.0;
        const u = seg(t, S(11).t0 + 0.3, tStomp), uu = ease.antic(u, 0.1);
        const lift = Math.sin(clamp01(u) * Math.PI * 0.5) * (t < tStomp ? 1 : 0);
        J.rightLeg.rotation.x = t < tStomp ? -1.0 * lift : 0;
        c.root.position.y = t < tStomp ? 0.5 * lift : 0;
        z -= (t < tStomp ? lift * 0.5 : 0) + 1.4 * seg(t, tStomp - 0.05, tStomp + 0.15) * (t >= tStomp ? 1 : 0);
        c.root.rotation.x = 0.15 * lift; J.leftArm.rotation.x = -0.3; J.rightArm.rotation.x = -0.3; J.leftArm.rotation.z = 0.9; J.rightArm.rotation.z = -0.9;
        face = 'furious';
      }
    }
    c.setFace(face);
    c.root.scale.setScalar(base);
    c.root.position.x = CH.x; c.root.position.z = z; if (!(t > S(11).t0 && t < tStomp)) c.root.position.y = t > tStomp ? 0 : 0;
  }

  const gHome = (i) => [-4 + (i % 5) * 2, 6.5 + Math.floor(i / 5) * 1.6];
  const gStop = (i) => [-3.6 + (i % 5) * 1.8 + (Math.floor(i / 5) ? 0.9 : 0), 3.0 + Math.floor(i / 5) * 1.3];

  // a body blown back by the water slash (ballistic arc + tumble, lands sitting)
  function blown(a, t, from, yaw, power, idx, dir) {
    const dt = warp(t) - warp(TB + 0.08);
    const fly = Math.min(dt, 0.75);
    const dist = power * (fly / 0.75) * (1 - 0.35 * fly / 0.75);
    const y = Math.max(0, 3.2 * fly * power * 0.35 - 4.9 * fly * fly * 0.9);
    a.root.position.set(from[0] + dir.x * dist, y, from[1] + dir.y * dist);
    a.root.rotation.set(0, yaw, 0);
    a.resetPose();
    a.root.rotation.x = (dt < 0.75 ? -Math.sin((dt / 0.75) * Math.PI) * 0.9 : 0) * (idx % 2 ? 1 : -0.6);
    a.joints.leftArm.rotation.x = -2.6; a.joints.rightArm.rotation.x = -2.3; a.joints.leftArm.rotation.z = 0.5; a.joints.rightArm.rotation.z = -0.5;
    if (dt >= 0.75) {
      a.root.position.y = -0.62 + Math.abs(spring(dt, 0.75, 3, 7)) * 0.08;
      a.joints.leftLeg.rotation.x = -1.45; a.joints.rightLeg.rotation.x = -1.35;
      a.joints.leftArm.rotation.x = 0.6; a.joints.rightArm.rotation.x = 0.6; a.joints.leftArm.rotation.z = 0.3; a.joints.rightArm.rotation.z = -0.3;
      a.joints.torso && (a.joints.torso.rotation.x = -0.25);
    }
    a.setFace(dt < 0.75 ? 'terror' : 'shock');
  }

  function poseGlads(t) {
    glads.forEach((a, i) => {
      const home = gHome(i), stop = gStop(i);
      const pop = t < tPow + 0.05 + (i % 5) * 0.05 ? 0 : ease.back(seg(t, tPow + 0.05 + (i % 5) * 0.05 + Math.floor(i / 5) * 0.08, tPow + 0.5 + (i % 5) * 0.05 + Math.floor(i / 5) * 0.08), 2.0);
      a.root.visible = pop > 0.01;
      if (t < TB + 0.08) {
        a.resetPose(); a.root.scale.setScalar(Math.max(0.01, pop));
        const runT0 = tBoth + 0.05 + (i % 5) * 0.06;
        if (t < runT0) { a.root.position.set(home[0], 0, home[1]); a.root.rotation.y = Math.PI; a.applyIdleBreathing(t, i); a.setFace('angry'); a.joints.rightArm.rotation.x = -0.4; return; }
        const w = seg(t, runT0, runT0 + 0.16);
        if (w < 1) { a.root.position.set(home[0], 0, home[1]); a.root.rotation.y = Math.PI; a.joints.torso && (a.joints.torso.rotation.x = -0.35 * Math.sin(w * Math.PI)); a.setFace('furious'); return; }
        a.walkAlongPath(t, runT0 + 0.16, TB - 0.05, home, stop, { endYaw: Math.PI, amplitude: 0.95 });
        a.joints.torso && (a.joints.torso.rotation.x = 0.25); a.setFace('furious');
        a.joints.rightArm.rotation.x = -2.0;
      } else {
        a.root.scale.setScalar(1);
        const dir = new THREE.Vector2((stop[0] - JAN.x) * 0.35, 1).normalize();
        blown(a, t, stop, Math.PI, 5 + (i % 5) * 0.6 + Math.floor(i / 5) * 0.6, i + 1, dir);
      }
    });
  }

  const hv = new THREE.Vector3(), jv = new THREE.Vector3();
  function shoot(t) {
    scene.updateMatrixWorld(true); (hero.glb || hero.joints.head).getWorldPosition(hv);
    const hy = hv.y - 0.1;
    janitor.joints.head.getWorldPosition(jv); const jy = jv.y;
    const hp = hero.root.position;
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45]; post.aperture = 0.0;
    const cp = champ.root.position, chY = 1.7 * champ.root.scale.x;
    if (t < 1.8) { // aerial rush over the stands onto the giant pointing at the tiny walker
      const p = rush(t, 0, 1.6, [-3, 20, -15], [4.5, 7.5, 3], 0.05), l = rush(t, 0, 1.6, [0, 0, 9], [0, 4.5, 12], 0);
      cam(p, l, 46, t); post.blur = 0.5 * (1 - seg(t, 0, 1.0)); post.focus = 12; post.aperture = 0.0006;
    } else if (t < tTag - 0.15) { // low side track of the walk, carpet underfoot
      const u = seg(t, 1.8, tTag);
      cam([3.9, 1.2, hp.z + 1.7 - u * 0.3], [0, 1.0, hp.z + 0.1], 42, t, 0.4); post.focus = 4.2; post.aperture = 0.002;
    } else if (t < S(1).t0) { // slam: low crash-zoom on the feet + the tag, impact frames
      const dt = t - tTag, k = ease.expo(seg(t, tTag - 0.15, tTag + 0.3));
      cam([lerp(-1.8, -0.9, k), lerp(1.2, 0.75, k), hp.z + lerp(4.2, 3.0, k)], [0, lerp(1.0, 0.45, k), hp.z], lerp(46, 40, k), t, 0.5);
      post.impact = dt >= 0 && dt < 0.1 ? 1 : dt > 0.16 && dt < 0.23 ? 1 : 0; post.flash = dt > 0.1 && dt < 0.16 ? 0.4 : 0; post.ca = Math.max(0, 0.9 - dt * 2); post.focus = 2.4; post.aperture = 0.004;
    } else if (t < S(2).t0) { // janitor close-up: "Bro..." push-in
      const u = seg(t, S(1).t0, S(1).t1);
      cam([0.2 + u * 0.1, jy - 0.1, JAN.z + lerp(3.6, 2.9, u)], [JAN.x, jy - 0.35, JAN.z], 36, t, 0.3); post.focus = 2.0; post.aperture = 0.005;
    } else if (t < S(3).t0) {
      if (t < tPow - 0.2) { // low angle up at the Champion: booming
        const u = seg(t, S(2).t0, tPow);
        cam([-2.7, 0.5, -3.0 + u * 0.8], [0, 3.4, 12.2], lerp(52, 48, u), t, 0.5); post.focus = 8; post.aperture = 0.0015;
      } else if (t < tPow + 0.7) { // crash zoom on POWER: impact frames, flash, he grows, army pops
        const dt = t - tPow, k = ease.expo(seg(t, tPow - 0.2, tPow + 0.35));
        cam([lerp(-2.7, -2.0, k), lerp(0.6, 1.6, k), lerp(-2.4, 3.0, k)], [0, lerp(3.4, 6.4, k), 12.4], lerp(48, 60, k), t, 0.6);
        post.impact = dt >= 0 && dt < 0.1 ? 1 : 0; post.flash = dt >= 0.1 && dt < 0.2 ? 0.5 * (1 - (dt - 0.1) / 0.1) : 0; post.ca = Math.max(0, 1 - dt * 1.6); post.blur = Math.max(0, 0.7 - dt * 1.5); post.focus = 8;
      } else { // pull back wide behind the hero: army vs two guys
        const u = seg(t, tPow + 0.7, S(2).t1);
        cam([-1.4 + u * 0.5, 1.5, -4.4 + u * 0.8], [0.3, 2.8, 9.0], 54, t, 0.4); post.focus = 9; post.aperture = 0.001;
      }
    } else if (t < S(4).t0) { // hero deadpan front close-up
      const u = seg(t, S(3).t0, S(3).t1);
      cam([-0.9, hy - 0.05, hp.z + lerp(3.3, 2.8, u)], [0, hy - 0.3, hp.z], 34, t, 0.3); post.focus = 2.0; post.aperture = 0.005;
    } else if (t < S(5).t0) { // janitor chatting, shot from the front-side, hero in soft focus
      const u = seg(t, S(4).t0, S(4).t1);
      cam([-1.0 - u * 0.2, jy - 0.05, JAN.z + 2.3 + u * 0.1], [JAN.x - 0.2, jy - 0.3, JAN.z], 34, t, 0.3); post.focus = 2.4; post.aperture = 0.004;
    } else if (t < S(6).t0) { // "And?" extreme close-up on hero, crash in
      const k = ease.expo(seg(t, S(5).t0, S(5).t0 + 0.4));
      cam([-0.6, hy - 0.05, hp.z + lerp(3.0, 2.2, k)], [0, hy - 0.2, hp.z], lerp(34, 28, k), t, 0.2); post.focus = 1.3; post.aperture = 0.006;
    } else if (t < S(7).t0) {
      if (t < tBoth - 0.1) { // Champion bellows: low, fist coming
        const u = seg(t, S(6).t0, tBoth);
        cam([-2.4 + u * 0.6, 0.6, -2.0], [0, 4.0, 12.4], 50, t, 0.5); post.focus = 8; post.aperture = 0.0015;
      } else { // army charges at the lens
        const u = seg(t, tBoth, S(6).t1);
        cam([-3.2, 0.6, -1.4 + u * 0.4], [0, 1.1, 5.0], 52, t, 0.7); post.ca = Math.max(0, 0.5 - (t - tBoth) * 1.2); post.focus = 5.5; post.aperture = 0.003;
      }
    } else if (t < S(8).t0) { // janitor, dead serious: slow push to the eyes, mop rises
      const u = seg(t, S(7).t0, S(7).t1);
      cam([0.5 + u * 0.15, jy + 0.0, JAN.z + lerp(3.4, 2.5, ease.inOut(u))], [JAN.x, jy + 0.08, JAN.z], lerp(36, 30, u), t, 0.25); post.focus = lerp(2.0, 1.2, u); post.aperture = 0.006;
    } else if (t < S(9).t0) { // THE SLASH: ink frames, flash, rush back low-wide
      const dt = t - TB;
      const p = rush(t, TB + 0.1, 0.6, [-3.0, 1.3, -2.6], [-5.8, 3.6, -7.5], 0.1); cam(p, [0.8, 1.4, 5.0], 52, t);
      post.impact = dt < 0.1 ? 1 : dt > 0.52 && dt < 0.6 ? 1 : 0;
      post.flash = dt >= 0.1 && dt < 0.22 ? 0.55 * (1 - (dt - 0.1) / 0.12) : 0; post.ca = Math.max(0, 1 - dt / 0.9); post.blur = Math.max(0, 0.8 - dt * 1.2); post.center = [0.5, 0.55];
    } else if (t < S(10).t0) { // Champion's face drops: low, big
      const u = seg(t, S(9).t0, S(9).t1);
      cam([3.0 - u * 0.8, 1.0, 2.0 + u * 0.8], [cp.x, chY * 0.7, cp.z], lerp(48, 42, u), t, 0.4); post.focus = 7; post.aperture = 0.002;
    } else if (t < S(11).t0) { // hero, unimpressed
      const u = seg(t, S(10).t0, S(10).t1);
      cam([0.8, hy - 0.05, hp.z + lerp(3.0, 2.5, u)], [0, hy - 0.3, hp.z], 32, t, 0.25); post.focus = 1.8; post.aperture = 0.005;
    } else { // wide low on the Champion powering up; the boot comes down
      const dt = t - tStomp, u = seg(t, S(11).t0, tStomp);
      if (t < tStomp - 0.3) { cam([2.6 - u * 0.5, 0.8, 2.0], [0, 2.4 + u * 1.6, 13.2], lerp(54, 48, u), t, 0.6); post.focus = 8; post.aperture = 0.0015; }
      else {
        const k = ease.expo(seg(t, tStomp - 0.3, tStomp + 0.1));
        cam([lerp(2.6, 8.5, k), lerp(0.9, 1.3, k), lerp(2.0, 9.2, k)], [0, lerp(4, 1.8, k), lerp(13.2, 12.0, k)], lerp(48, 54, k), t, 0.8);
        post.impact = dt >= 0 && dt < 0.1 ? 1 : dt > 0.18 && dt < 0.25 ? 1 : 0; post.flash = dt > 0.1 && dt < 0.18 ? 0.4 : 0; post.ca = Math.max(0, 1 - dt * 1.5); post.focus = 4;
      }
    }
  }

  const label = (sp, x, y, z) => sp.position.set(x, y, z);
  function update(t) {
    poseHero(t); poseJanitor(t); poseChamp(t); poseGlads(t);
    cheer = t < tTag ? 0.2 : t < tPow ? 0.5 : t < TB ? 0.8 : t < S(9).t0 ? 1.0 : 0.15;
    updateFans(t);
    const hp = hero.root.position;
    // aura: faint always, rises at the end
    const power = t < TB ? 0.12 : t < S(10).t0 ? 0.35 : 0.7;
    flames.position.set(hp.x, 0, hp.z); flames.userData.update(t, power);
    heroLight.position.set(hp.x, 1.6, hp.z - 0.8); heroLight.intensity = 1.2 * power;
    const cs = champ.root.scale.x;
    champAura.rotation.y = Math.PI; champAura.position.set(CH.x, 0, champ.root.position.z); champAura.scale.setScalar(cs * 0.6); champAura.userData.update(t, t < tPow - 0.2 ? 0 : t < TB ? 1.0 : 0.3 + 0.7 * seg(t, S(11).t0, tStomp));
    // tags
    if (t >= tTag) { tagHero.visible = true; const k = ease.back(seg(t, tTag, tTag + 0.25), 2.5); tagHero.scale.set(2.1 * k, 2.1 * 150 / 640 * k, 1); label(tagHero, hp.x, 0.3, hp.z + 0.55); } else tagHero.visible = false;
    if (t >= S(4).t0 && t < S(6).t0 + 0.2) { tagJan.userData.last !== 'a' && (tagJan.userData.draw('LV 1', '#ffffff', '#4fb8ff'), tagJan.userData.last = 'a'); tagJan.visible = true; tagJan.scale.set(1.5, 1.5 * 150 / 480, 1); label(tagJan, JAN.x + 0.1, 0.3, JAN.z + 0.7); }
    else if (t >= TB + 0.4) { tagJan.userData.last !== 'b' && (tagJan.userData.draw('LV 9999', '#ffe066', '#ff7a00'), tagJan.userData.last = 'b'); tagJan.visible = t < S(10).t1; const k = ease.back(seg(t, TB + 0.4, TB + 0.7), 2.4); tagJan.scale.set(1.8 * k, 1.8 * 150 / 480 * k, 1); label(tagJan, JAN.x + 0.1, 0.3, JAN.z + 0.7); }
    else tagJan.visible = false;
    // power meter over the Champion
    if (t >= tPow - 0.05 && t < S(4).t0) {
      const v = Math.floor(99999 * ease.expo(seg(t, tPow - 0.05, tPow + 0.9)));
      const str = 'POWER ' + v.toLocaleString('en-US'); if (meter.userData.last !== str) { meter.userData.draw(str, '#ff3b3b', '#ff0000', 'bold 96px Impact, Arial Black, sans-serif'); meter.userData.last = str; }
      meter.visible = true; const k = ease.back(seg(t, tPow - 0.05, tPow + 0.3), 2.0); meter.scale.set(4.6 * k, 4.6 * 190 / 768 * k, 1); label(meter, 0, 1.9 * champ.root.scale.x + 1.3, champ.root.position.z - 1.2);
    } else meter.visible = false;
    // water slash + FX at the janitor
    const jw = warp(t), s0 = warp(TB + 0.08);
    const su = clamp01((jw - s0) / 0.9);
    slash.visible = slash2.visible = jw >= s0 && su < 1;
    if (slash.visible) {
      const e = ease.expo(su), z = JAN.z + 0.8 + e * 13;
      for (const [m, k] of [[slash, 1], [slash2, 0.9]]) { m.position.set(JAN.x - 0.3, 0.9 * k, z); m.scale.set(1 + e * 11 * k, 1.2 + e * 1.2, 1); m.material.opacity = (1 - su) * 0.95; }
    }
    wave.position.set(JAN.x, 0, JAN.z); wave.userData.update(jw, s0, 6.5, 0.8);
    debris.position.set(JAN.x, 0, JAN.z); debris.userData.update(jw, s0, 3.5);
    crack.position.set(JAN.x, 0.026, JAN.z); crack.userData.update(t, TB + 0.08, 7.5);
    // the stomp
    stompWave.position.set(CH.x, 0, champ.root.position.z - 0.4); stompWave.userData.update(t, tStomp, 9, 0.9);
    stompDebris.position.set(CH.x, 0, champ.root.position.z - 0.4); stompDebris.userData.update(t, tStomp, 2.4);
    stompCrack.position.set(CH.x, 0.03, champ.root.position.z - 0.4); stompCrack.userData.update(t, tStomp, 11);
    shoot(t); 

  }

  update(0);
  return { scene, camera, update, post, dof: true };
}
