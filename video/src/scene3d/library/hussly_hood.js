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

  // ---------------- night look ----------------
  scene.background = new THREE.Color('#0a1030');
  scene.fog = new THREE.Fog('#121a44', 22, 80);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vD; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); } void main(){ float y = clamp(vD.y,0.,1.); vec3 c = mix(vec3(0.10,0.15,0.40), vec3(0.015,0.025,0.10), smoothstep(0.,0.6,y)); float s = step(0.9975, h(floor(vD*420.))) * smoothstep(0.08,0.3,y); c += s*0.9; gl_FragColor = vec4(c,1.); }' }));
  scene.add(sky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshBasicMaterial({ color: '#e8eeff', fog: false })); moon.position.set(-40, 70, -200); moon.lookAt(0, 0, 0); scene.add(moon);
  scene.add(new THREE.HemisphereLight('#7f8fe0', '#1b1430', 1.0));
  const moonL = new THREE.DirectionalLight('#a9b8ff', 1.25); moonL.position.set(-12, 22, -8); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048);
  Object.assign(moonL.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); moonL.shadow.bias = -0.0004; moonL.shadow.normalBias = 0.03; scene.add(moonL, moonL.target);
  const rim = new THREE.DirectionalLight('#ff8a5c', 0.5); rim.position.set(8, 6, 12); scene.add(rim);

  // ---------------- cobblestone street ----------------
  const cobble = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#17141d'; g.fillRect(0, 0, w, w);
    const rows = 11, rh = w / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rnd() * 60;
      while (x < w) {
        const sw = 70 + rnd() * 60, y = r * rh;
        const v = 62 + rnd() * 34, tint = rnd() * 10;
        const gr = g.createLinearGradient(x, y, x + sw, y + rh);
        gr.addColorStop(0, `rgb(${v + 14 + tint},${v + 10},${v + 22 + tint})`); gr.addColorStop(1, `rgb(${v - 18},${v - 20},${v - 8})`);
        g.fillStyle = gr; g.beginPath();
        const p = 5, rr = 14;
        g.roundRect ? g.roundRect(x + p, y + p, sw - p * 2, rh - p * 2, rr) : g.rect(x + p, y + p, sw - p * 2, rh - p * 2);
        g.fill(); x += sw;
      }
    }
  }, [14, 30]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(28, 60), new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.62, metalness: 0.05 }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -8; ground.receiveShadow = true; scene.add(ground);
  const curbM = mat('#2b2735', 0.8);
  for (const sx of [-1, 1]) { const c = box(0.4, 0.18, 60, curbM, 0.04); c.position.set(sx * 4.6, 0.09, -8); scene.add(c); const walk = box(2.2, 0.16, 60, mat('#3a3545', 0.85), 0.02); walk.position.set(sx * 5.9, 0.08, -8); scene.add(walk); }

  // ---------------- houses: blue brick, warm windows, steep roofs ----------------
  const brick = (base) => canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#151827'; g.fillRect(0, 0, w, w);
    const bh = 26, bw = 64;
    for (let y = 0; y < w; y += bh) for (let x = ((y / bh) % 2) * -bw / 2; x < w; x += bw) {
      const k = rnd() * 0.25 + 0.85; g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }, [2, 2]);
  const brickMats = [[52, 66, 120], [70, 58, 96], [44, 58, 98]].map((b) => new THREE.MeshStandardMaterial({ map: brick(b), roughness: 0.9 }));
  const winTex = canvasTex(128, 192, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, h * 0.7); gr.addColorStop(0, '#ffe3a1'); gr.addColorStop(1, '#ff9a2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#2b1a10'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h / 2 - 5, w, 10); g.lineWidth = 16; g.strokeStyle = '#2b1a10'; g.strokeRect(0, 0, w, h); });
  const winM = new THREE.MeshStandardMaterial({ map: winTex, emissive: '#ffffff', emissiveMap: winTex, emissiveIntensity: 1.25, roughness: 0.4 });
  const darkWinM = mat('#1a2040', 0.3, { metalness: 0.3 });
  const roofM = mat('#231c2a', 0.8), trimM = mat('#d9d2c4', 0.7);
  const house = (x, z, w, h, side) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(g);
    const body = box(w, h, 4, brickMats[Math.floor(rnd() * 3)], 0.05); body.position.y = h / 2; g.add(body);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2.2 + rnd(), 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75); roof.position.y = h + 1.1; roof.castShadow = true; g.add(roof);
    const ch = box(0.5, 1.4, 0.5, brickMats[0]); ch.position.set(w * 0.25, h + 1.2, -0.5); g.add(ch);
    for (let fl = 0; fl < Math.floor(h / 2.2); fl++) for (let i = 0; i < Math.max(1, Math.floor(w / 1.8)); i++) {
      const lit = rnd() > 0.3;
      const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), lit ? winM : darkWinM); wn.position.set(-w / 2 + 0.9 + i * ((w - 1.8) / Math.max(1, Math.floor(w / 1.8) - 1 || 1)), 1.5 + fl * 2.2, 2.01); g.add(wn);
      const sill = box(0.9, 0.08, 0.15, trimM, 0.02); sill.position.set(wn.position.x, wn.position.y - 0.56, 2.05); g.add(sill);
    }
    const door = box(1.0, 1.9, 0.1, mat('#3b2416', 0.7), 0.03); door.position.set(0, 0.95, 2.02); g.add(door);
  };
  for (const side of [-1, 1]) { let z = 12; while (z > -40) { const w = 4 + rnd() * 2.5; house(side * 9.2, z - w / 2, w, 4.5 + rnd() * 3.5, side); z -= w + 0.15; } }
  // street lamps
  const lampM = mat('#1b1b22', 0.5, { metalness: 0.6 });
  const glowM = new THREE.MeshStandardMaterial({ color: '#ffd28a', emissive: '#ffb347', emissiveIntensity: 2.2 });
  for (const [x, z] of [[-4.2, 4], [4.2, -3], [-4.2, -12], [4.2, -21], [-4.2, -30]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 8), lampM); p.position.set(x, 1.8, z); p.castShadow = true; scene.add(p);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), glowM); head.position.set(x, 3.7, z); scene.add(head);
    const l = new THREE.PointLight('#ffae5a', 18, 11, 1.7); l.position.set(x, 3.5, z); scene.add(l);
  }

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const H = hero.height || 1.8;
  const guardSpec = { skin: '#e0ac69', shirt: '#26314f', pants: '#14161f', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hat: 'police', hatColor: '#1e2a4a' };
  const guard = avatarKit.createAvatar({ ...guardSpec, skin: '#c68642' }, { name: 'guard' }); scene.add(guard.root);
  const captain = avatarKit.createAvatar({ skin: '#f1c27d', shirt: '#5b1a1a', pants: '#1c1917', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hat: 'police', hatColor: '#111827', beard: '#3b2a1a' }, { name: 'captain' }); scene.add(captain.root);
  const squad = [0, 1, 2, 3].map((i) => { const a = avatarKit.createAvatar({ ...guardSpec, skin: ['#f1c27d', '#8d5524', '#e0ac69', '#ffdbac'][i] }, { name: 'sq' + i }); scene.add(a.root); return a; });
  const folkSpecs = [
    { skin: '#ffdbac', shirt: '#2f6b3a', pants: '#3b2f22', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#4a2f1a' },
    { skin: '#8d5524', shirt: '#e5e1d6', pants: '#2b2b2b', shirtStyle: 'tee', hat: 'chef', hatColor: '#f8fafc' },
    { skin: '#f1c27d', shirt: '#7c3aed', pants: '#1f2937', shirtStyle: 'hoodie', longSleeve: true, hair: 'ponytail', hairColor: '#111' },
    { skin: '#e0ac69', shirt: '#b45309', pants: '#1f2937', shirtStyle: 'plaid', longSleeve: true, hat: 'cap', hatColor: '#1d4ed8' },
    { skin: '#ffdbac', shirt: '#0f766e', pants: '#334155', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'bob', hairColor: '#b45309' },
    { skin: '#c68642', shirt: '#be123c', pants: '#111827', shirtStyle: 'tee', hair: 'afro', hairColor: '#111' },
  ];
  const folk = folkSpecs.map((s, i) => { const a = avatarKit.createAvatar({ shoe: '#111', ...s }, { name: 'folk' + i }); scene.add(a.root); return { a, x: (i % 2 ? 1 : -1) * (2.6 + (i % 3) * 0.3), z: -8 + i * 2.2 }; });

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
      const step = ease.back(clamp01(near), 1.4) * (t > TB ? 1.6 : 0.9); // everybody makes room
      const sx = Math.sign(f.x);
      a.root.position.set(f.x + sx * step, 0, f.z);
      a.root.rotation.y = Math.atan2(hero.root.position.x - a.root.position.x, hz - f.z);
      a.applyIdleBreathing(t, i);
      a.setFace(t > TB ? (i % 2 ? 'shock' : 'terror') : near > 0.3 ? 'worried' : 'sus');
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
      const p = rush(t, 0, 1.3, [0, 24, 22], [1.4, 1.5, hp.z + 4.6], 0.06);
      const l = rush(t, 0, 1.3, [0, 0, -10], [0, 1.45, hp.z - 1], 0.0);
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
      { const p = rush(t, TB + 0.1, 0.6, [2.6, 2.0, hp.z + 4.2], [5.2, 4.6, hp.z + 11.5], 0.1); cam(p, [0, 1.1, hp.z + 0.6], 50, t); }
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
