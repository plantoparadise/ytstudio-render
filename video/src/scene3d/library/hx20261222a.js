// "In this town, a billionaire owns the sun." The farmer only wants to dry his sock. Bright noon plaza, gold accent.
// 0 rule (sun on a golden rope, he yanks it off) | 1 sock on the pitchfork | 2 Hussly pulls the sun DOWN | 3 "wear it wet" | 4 "dry your sock"
// 5 the sun goes into his vault, night and frost | 6 "double price" | 7 "still sunny" | 8 the sock lights the town, the rich man holds up his own
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, makeShockwave } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, width / height, 0.05, 600);
  const N = 9, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 }));
  const S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const mouth = makeMouth(timings);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  let sd = 313; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- sky + light (day 1 -> night 0) ----------
  const L = K.night({ top: '#123c63', low: '#9fdcff', fog: '#bfe4f5', near: 30, far: 120 });
  const hemis = []; scene.traverse((o) => { if (o.material === L.sky) o.visible = false; if (o.isHemisphereLight) hemis.push(o); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { day: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform float day; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float y = clamp(vD.y,0.,1.); vec3 c = mix(vec3(.66,.86,.96), vec3(.06,.33,.72), smoothstep(0.02,.6,y)); vec2 q = vec2(vD.x*3.2+vD.z*1.3, y*11.); float cl = n(q)*.6+n(q*2.7)*.4; c = mix(c, vec3(.98), smoothstep(.58,.84,cl)*(1.-smoothstep(.25,.75,y))*.8);
        vec3 nt = mix(vec3(.05,.08,.22), vec3(.005,.008,.04), smoothstep(0.,.5,y)); float st = step(.9965, h(floor(vD.xy*240.)+floor(vD.z*240.)*7.)) * smoothstep(.06,.25,y); nt += st*.8; gl_FragColor = vec4(mix(nt, c, day),1.); }` }));
  scene.add(sky);

  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const mesh = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 2, r);
  const gold = std('#ffc540', { metalness: 0.8, roughness: 0.3, emissive: '#6a3a00', emissiveIntensity: 0.4 });

  // ---------- plaza ----------
  const paveT = K.tex(512, 512, (g, w) => { g.fillStyle = '#b89a74'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { g.fillStyle = `hsl(${30 + rnd() * 8},38%,${62 + rnd() * 12}%)`; g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 60, 9); g.fill(); } for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(90,60,30,.16)'; g.fillRect(rnd() * w, rnd() * w, 2, 2); } }, [28, 28]);
  const ground = mesh(new THREE.PlaneGeometry(200, 200), std('#ffffff', { map: paveT, bumpMap: paveT, bumpScale: 2 })); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  const winM = std('#2d5f86', { roughness: 0.3, emissive: '#000000' });
  const house = (x, z, ry, w, h, wall, roof) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); mesh(box(w, h, 2.6, 0.12), std(wall), 0, h / 2, 0, g); mesh(box(w + 0.35, 0.32, 2.9, 0.1), std(roof), 0, h + 0.14, 0, g);
    for (let fy = 1.5; fy < h - 0.6; fy += 1.5) for (const dx of [-w / 4, w / 4]) { mesh(box(0.62, 0.8, 0.1, 0.05), winM, dx, fy, 1.31, g); mesh(box(0.78, 0.1, 0.2, 0.03), std(roof), dx, fy - 0.46, 1.34, g); } };
  const walls = ['#f6efe2', '#f2c9a4', '#cfe5e2', '#f5dd9b'], roofs = ['#c4553a', '#2f7f8f', '#c4553a', '#7a5aa0'];
  for (let i = -5; i <= 5; i++) house(i * 4.3 + (rnd() - 0.5), -15 - rnd() * 1.5, 0, 3.7, 3.4 + rnd() * 2, walls[(i + 8) % 4], roofs[(i + 9) % 4]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) house(s * 9.5, -9 + i * 4.6, -s * Math.PI / 2, 4.2, 3.2 + rnd() * 1.6, walls[(i + (s > 0 ? 1 : 2)) % 4], roofs[(i + 1) % 4]);
  // bunting strung between roofs, so the sky is never empty
  for (let i = 0; i < 34; i++) { const u = i / 33, x = -9 + u * 18, y = 6.3 - Math.sin(u * Math.PI) * 1.1; const f = mesh(new THREE.ConeGeometry(0.16, 0.36, 3), std(['#e2483d', '#ffd23a', '#2f9fb0', '#ffffff'][i % 4]), x, y, -12.5); f.rotation.x = Math.PI; }
  // striped market stalls at the sides
  for (const [x, z, c] of [[-5.6, -6, '#e2483d'], [6.4, -4.5, '#2f9fb0']]) { for (const dx of [-0.9, 0.9]) mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), std('#8a6238'), x + dx, 1.15, z); for (let i = 0; i < 6; i++) mesh(box(0.36, 0.1, 1.5, 0.03), std(i % 2 ? '#ffffff' : c), x - 0.9 + i * 0.36, 2.35, z).rotation.x = 0.25; mesh(box(1.9, 0.7, 0.8), std('#a8774a'), x, 0.35, z); for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(0.14, 10, 8), std(['#ff8a2a', '#c8d94a', '#d94a3a'][i % 3]), x - 0.7 + (i % 5) * 0.35, 0.82 + (i > 4 ? 0.2 : 0), z); }

  // ---------- the billionaire's vault ----------
  const VX = 0.6, VZ = -8.2;
  const vault = new THREE.Group(); vault.position.set(VX, 0, VZ); scene.add(vault);
  const brassM = std('#a87f30', { metalness: 0.45, roughness: 0.55 });
  const steel = std('#8d97ab', { metalness: 0.65, roughness: 0.4 }), inside = std('#3a2a12', { roughness: 0.6 });
  mesh(box(4.0, 4.0, 0.25), inside, 0, 2.05, -1.35, vault);
  for (const s of [-1, 1]) mesh(box(0.45, 4.1, 2.9, 0.1), steel, s * 1.85, 2.05, 0, vault);
  mesh(box(4.15, 0.5, 2.9, 0.12), steel, 0, 4.2, 0, vault); mesh(box(4.15, 0.45, 2.9, 0.12), steel, 0, 0.22, 0, vault);
  for (const x of [-1.85, 1.85]) for (const y of [0.3, 1.5, 2.8, 4.15]) mesh(new THREE.SphereGeometry(0.11, 10, 8), brassM, x, y, 1.47, vault);
  const door = new THREE.Group(); door.position.set(-1.62, 2.2, 1.55); vault.add(door);
  { mesh(box(3.3, 3.55, 0.3, 0.12), steel, 1.65, 0, 0, door); mesh(new THREE.TorusGeometry(1.25, 0.09, 10, 48), brassM, 1.65, 0, 0.17, door); mesh(new THREE.TorusGeometry(0.55, 0.08, 10, 32), brassM, 1.65, 0, 0.34, door); for (let i = 0; i < 4; i++) mesh(box(1.5, 0.09, 0.09, 0.03), brassM, 1.65, 0, 0.3, door).rotation.z = i * Math.PI / 4; }
  const leak = new THREE.PointLight('#ffb030', 0, 8, 1.2); leak.position.set(VX, 2.2, VZ + 2.4); scene.add(leak);

  // ---------- the sun on its golden rope ----------
  const glowT = K.tex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,246,200,1)'); q.addColorStop(0.3, 'rgba(255,200,70,.55)'); q.addColorStop(1, 'rgba(255,150,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const sprite = (s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); o.scale.setScalar(s); scene.add(o); return o; };
  const sunG = new THREE.Group(); scene.add(sunG);
  const sunM = new THREE.MeshBasicMaterial({ color: '#ffd030', fog: false });
  mesh(new THREE.SphereGeometry(1, 40, 28), sunM, 0, 0, 0, sunG).castShadow = false;
  const rays = new THREE.Group(); sunG.add(rays);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = new THREE.Mesh(new THREE.ConeGeometry(0.16, i % 2 ? 0.5 : 0.8, 8), sunM); const d = 1.2 + (i % 2 ? 0.25 : 0.4); r.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); r.rotation.z = a - Math.PI / 2; rays.add(r); }
  const collar = mesh(new THREE.TorusGeometry(1.01, 0.07, 10, 48), gold, 0, 0, 0, sunG); collar.rotation.x = Math.PI / 2; collar.position.y = -0.45; collar.scale.setScalar(0.9);
  const sunHalo = sprite(6), sunL = new THREE.PointLight('#ffc040', 0, 18, 1.1); scene.add(sunL);
  const ropeM = std('#ffcf50', { metalness: 0.6, roughness: 0.4, emissive: '#7a5000' });
  const rope = mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), ropeM); rope.frustumCulled = false;
  const setRope = (a, b, sag = 0.3) => { const m = a.clone().lerp(b, 0.5); m.y -= sag; rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 30, 0.035, 8, false); };
  // crank post the rope is tied to
  const winch = new THREE.Group(); winch.position.set(2.75, 0, -1.9); scene.add(winch);
  const wheel = new THREE.Group(); wheel.position.set(0, 1.25, 0.2); winch.add(wheel);
  { mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.3, 14), gold, 0, 0.65, 0, winch); mesh(box(0.8, 0.14, 0.6), gold, 0, 0.07, 0, winch); mesh(new THREE.TorusGeometry(0.34, 0.05, 10, 28), gold, 0, 0, 0, wheel); for (let i = 0; i < 4; i++) mesh(box(0.66, 0.05, 0.05, 0.02), gold, 0, 0, 0, wheel).rotation.z = i * Math.PI / 4; mesh(new THREE.SphereGeometry(0.09, 10, 8), std('#e0203c'), 0.34, 0, 0.06, wheel); }

  // ---------- cast ----------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { const m = o.material; if (o.isMesh && m?.color && !m.map && m.color.getHSL({}).l > 0.75) { o.material = m.clone(); o.material.color.set('#8f94a6'); } });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9);
  pal.fork.visible = false; // his pitchfork is the washing pole today
  const king = K.fabric(avatarKit.createAvatar({ skin: '#e8ac7c', shirt: '#f4f1ea', pants: '#e9e4da', shoe: '#e2ac35', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#f0d67a', height: 1.04 }, { name: 'king' })); scene.add(king.root);
  { const T = king.parts.torso, fur = std('#c46be0', { roughness: 1 }); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; mesh(new THREE.IcosahedronGeometry(0.23 + 0.06 * rnd(), 1), fur, Math.cos(a) * 1.02, 0.86 + rnd() * 0.12 - (Math.sin(a) > 0.6 ? 0.12 : 0), Math.sin(a) * 0.62, T); }
    for (let i = 0; i < 22; i++) for (const s of [-1, 1]) if (i < 11) mesh(new THREE.IcosahedronGeometry(0.19, 1), fur, s * (0.62 + rnd() * 0.08), 0.62 - i * 0.16, 0.54, T);
    const chain = mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 32), gold, 0, 0.34, 0.6, T); chain.scale.y = 1.15; mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 24), gold, 0, -0.16, 0.62, T).rotation.x = Math.PI / 2;
    const H = king.parts.head, dark = std('#111018', { metalness: 0.6, roughness: 0.15 }); for (const s of [-1, 1]) mesh(box(0.46, 0.24, 0.1, 0.08), dark, s * 0.29, 0.5, 0.68, H); mesh(box(0.22, 0.06, 0.06, 0.02), gold, 0, 0.53, 0.7, H); }
  const spots = [[-3.2, -2.4], [-4.0, -0.6], [-2.6, -4.4], [3.9, -3.6], [4.3, -1.0], [-4.9, -3.6]];
  const folk = spots.map(([x, z], i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: ['#d9534a', '#2f8f7b', '#e59a2a', '#6a4fa0', '#3b6fc0', '#c95c8a'][i], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: i % 2 === 1, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); return { a, x, z }; });
  // a sunbather on her towel: the first one who loses her sun
  const towel = mesh(box(1.0, 0.06, 1.9, 0.02), std('#e2483d'), -1.7, 0.04, -1.7);
  for (let i = 0; i < 3; i++) mesh(box(1.01, 0.065, 0.18, 0.02), std('#ffffff'), 0, 0, -0.6 + i * 0.6, towel);

  // ---------- socks ----------
  function makeSock(a, b) {
    const t = K.tex(64, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(0, i * 16, w, 16); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: '#ffb020', emissiveMap: t, emissiveIntensity: 0 });
    const g = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.17, 0.155, 0.5, 20), m, 0, -0.25, 0, g);
    mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), m, 0, -0.01, 0, g).rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.165, 18, 14), m, 0, -0.52, 0, g);
    const f = mesh(new THREE.CylinderGeometry(0.13, 0.155, 0.36, 18), m, 0.17, -0.58, 0, g); f.rotation.z = 1.25;
    mesh(new THREE.SphereGeometry(0.135, 18, 14), m, 0.34, -0.635, 0, g);
    scene.add(g); g.m = m; return g;
  }
  const sock = makeSock('#e2332f', '#fff3df'), mini = makeSock('#ffc93a', '#b98512'); mini.scale.setScalar(0.62);
  const sockHalo = sprite(3), sockL = new THREE.PointLight('#ffc050', 0, 16, 1.1); scene.add(sockL);
  const pole = new THREE.Group(); scene.add(pole);
  { const wood = std('#8a6238'), iron = std('#6c6f7a', { metalness: 0.7, roughness: 0.4 }); mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.85, 10), wood, 0, 0.92, 0, pole); mesh(box(0.62, 0.07, 0.07, 0.02), iron, 0, 1.86, 0, pole); for (const x of [-0.28, 0, 0.28]) mesh(new THREE.ConeGeometry(0.04, 0.34, 8), iron, x, 2.05, 0, pole); }
  const PX = -1.1, PZ = 0.55;

  // ---------- particles ----------
  const drops = Array.from({ length: 10 }, () => mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: '#8fd8ff' })));
  const snow = Array.from({ length: 260 }, () => { const m = mesh(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshBasicMaterial({ color: '#cfe6ff' })); m.k = [rnd(), rnd(), rnd()]; m.castShadow = false; return m; });
  const coin = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 28), std('#ffd23a', { metalness: 0.5, roughness: 0.25, emissive: '#c88a00', emissiveIntensity: 0.8 }));
  mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 28), std('#fff0a0', { emissive: '#ffd860' }), 0, 0.03, 0, coin).rotation.x = Math.PI / 2;
  const sparks = Array.from({ length: 80 }, () => { const m = mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: '#ffe07a' })); m.k = [rnd(), rnd(), rnd()]; m.castShadow = false; return m; });
  const trails = K.trails(12, '#ffd060'), rocks = K.rocks(50), crack = K.groundBolt('#ffd060', 5, 9);
  const wave = makeShockwave(THREE, '#ffcf5a'); scene.add(wave);
  const face = new THREE.PointLight('#fff0dd', 0, 8, 1.3), hl = new THREE.PointLight('#ff5040', 0, 8, 1.4); scene.add(face, hl);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.2, focus: 6, aperture: 0.0005, desat: 0, capY: 0.79 };

  const t2 = S(2).t0, tHit = t2 + 2.4, t5 = S(5).t0, tSlam = t5 + 3.3, t8 = S(8).t0, tBlaze = t8 + 1.2;
  const tYank = wordT(/billionaire/i, 0, S(0).t0 + 1.4) + 0.2, tSun = wordT(/SUNNY/i, 7, S(7).t1 - 0.6);
  const kicks = [[tYank, 0.07, 0.35], [tHit, 0.35, 1.0], [tSlam, 0.3, 0.8], [tBlaze, 0.2, 0.9]];
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const still = (a, x, y, z, t, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); a.applyIdleBreathing(t, x * 7); };
  const light = (x, y, z, i = 6) => { face.position.set(x, y, z); face.intensity = i; };
  const handPos = (a, k) => { a.root.updateMatrixWorld(true); return a.hands[k].getWorldPosition(V(0, 0, 0)); };
  const day = (d) => { sky.material.uniforms.day.value = d; L.key.color.set('#8fa6ff').lerp(new THREE.Color('#fff0d0'), d); L.key.intensity = lerp(0.55, 2.1, d); L.rim.color.set('#6f7cff').lerp(new THREE.Color('#ffd9a0'), d); L.rim.intensity = lerp(1.6, 1.3, d); L.fill.intensity = lerp(0.05, 0.5, d); hemis.forEach((h) => { h.color.set('#5a6ad0').lerp(new THREE.Color('#e8f4ff'), d); h.groundColor.set('#141030').lerp(new THREE.Color('#a8825a'), d); h.intensity = lerp(0.45, 0.85, d); }); scene.fog.color.set('#0a0f2c').lerp(new THREE.Color('#bfe4f5'), d); scene.environmentIntensity = lerp(0.2, 0.6, d); ground.material.color.set('#8fa0d0').lerp(new THREE.Color('#ffffff'), d); winM.emissive.set('#000000'); };
  const sun = (p, r, k = 1) => { sunG.visible = k > 0.01; sunG.position.copy(p); sunG.scale.setScalar(r); sunHalo.visible = sunG.visible; sunHalo.position.copy(p).z -= r * 0.6; sunHalo.scale.setScalar(r * 5 * k); sunHalo.material.opacity = 0.75 * k; };
  const HIGH = V(0.3, 6.0, -4.5), LOW = V(0.9, 4.15, -3.2);
  const tie = V(2.75, 1.25, -1.65);
  const under = (p, r) => V(p.x, p.y - r * 0.95, p.z);
  const hang = (t, x, z, y = 1.82) => { sock.visible = true; sock.position.set(x, y, z + 0.1); sock.rotation.set(0, -0.25, Math.sin(t * 2.6) * 0.08); sock.scale.setScalar(1.1); };
  const holdSock = (t) => { pal.joints.leftArm.rotation.set(-1.45, 0, -0.1); pal.joints.rightArm.rotation.set(-1.45, 0, 0.1); const a = handPos(pal, 'left'), b = handPos(pal, 'right'); const m = a.lerp(b, 0.5); sock.visible = true; sock.position.set(m.x - 0.04, m.y + 0.06, m.z + 0.16); sock.rotation.set(0, pal.root.rotation.y - 0.25, Math.sin(t * 3) * 0.04); sock.scale.setScalar(0.7); };
  const sockGlow = (k, halo = 3) => { sock.m.emissiveIntensity = 0.42 * k; sockHalo.visible = k > 0.02; sockHalo.position.copy(sock.position); sockHalo.position.y -= 0.35; sockHalo.position.z -= 0.25; sockHalo.scale.setScalar(halo * (0.4 + 0.6 * k)); sockHalo.material.opacity = 0.6 * Math.min(1, k); sockL.position.set(sock.position.x + 0.2, sock.position.y - 0.2, sock.position.z + 1.6); };
  const frost = (t, k) => snow.forEach((m, i) => { m.visible = i < 260 * k; const [a, b, c] = m.k; m.position.set(-7 + a * 14 + Math.sin(t + b * 9) * 0.3, (((b * 7 - t * (0.5 + c * 0.6)) % 7) + 7) % 7, -8 + c * 12); if (m.position.distanceTo(camera.position) < 2.2) m.visible = false; });
  const shiver = (a, t, i) => { a.joints.leftArm.rotation.set(-1.0, 0, 0.55); a.joints.rightArm.rotation.set(-1.0, 0, -0.55); a.root.position.x += Math.sin(t * 34 + i * 2) * 0.018; a.joints.head.rotation.x = 0.15; };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0004, capY: 0.79 });
    face.intensity = 0; hl.intensity = 0; hl.color.set('#ff5040'); sockL.intensity = 0; sunL.intensity = 0; leak.intensity = 0;
    for (const o of [sock, mini, coin, sockHalo, ...drops, ...snow, ...sparks]) o.visible = false;
    rope.visible = winch.visible = pole.visible = true; towel.visible = false; door.rotation.y = -2.0;
    day(1); sock.m.emissiveIntensity = 0; wheel.rotation.z = 0;
    let rocksP = 0, trailP = 0, hx = 0.2, hz = 0.6;
    still(hero, 0.25, 0, 0.7, t, -0.1); still(pal, -2.0, 0, 0.25, t, 0.35); pal.setFace('worried');
    still(king, 1.95, 0, -1.3, t, -0.3); king.setFace('smug');
    folk.forEach((f, i) => { still(f.a, f.x, 0, f.z, t, f.x > 0 ? -0.6 : 0.6); f.a.setFace('worried'); });
    pole.position.set(PX, 0, PZ);

    if (t < S(1).t0) { // ---- 0: the rule. the sun is on a leash
      hero.root.visible = pal.root.visible = pole.visible = false; towel.visible = true;
      const off = clamp01((t - tYank) / 0.12), on = clamp01((t - (S(1).t0 - 0.55)) / 0.15), k = 1 - off + on * off;
      day(k); const pull = ease.back(clamp01((t - tYank + 0.1) / 0.25)) * (1 - on);
      const p = V(0.4, 4.9, -3.6); p.x += Math.sin(t * 1.7) * 0.15; p.y += Math.sin(t * 2.3) * 0.12 - pull * 0.7; sun(p, 1.15, lerp(0.12, 1, k)); sunM.color.set('#8a4a10').lerp(new THREE.Color('#ffd030'), k);
      still(king, 0.85, 0, -1.3, t, -0.1); king.setFace(t > tYank ? 'happy' : 'smug');
      const wind = 1 - clamp01((t - tYank + 0.35) / 0.3); king.joints.rightArm.rotation.set(lerp(-1.0, -2.55, Math.max(wind, t > tYank ? 0 : 0)) + (t > tYank ? 1.55 * (1 - on) * 0 : 0), 0, -0.2); if (t > tYank) king.joints.rightArm.rotation.x = -0.9;
      setRope(under(p, 1.15), handPos(king, 'right'), 0.05);
      winch.visible = false;
      const g = folk[0].a; still(g, -1.7, -0.55, -1.7, t, 0.25); g.joints.leftLeg.rotation.x = g.joints.rightLeg.rotation.x = -1.5; g.joints.torso.rotation.x = k > 0.5 ? -0.3 : 0.05; g.setFace(k > 0.5 ? 'happy' : 'shock'); if (k < 0.5) { g.joints.leftArm.rotation.set(-1.0, 0, 0.55); g.joints.rightArm.rotation.set(-1.0, 0, -0.55); }
      folk[1].a.root.position.set(-3.2, 0, -3.2); folk[3].a.root.position.set(2.9, 0, -3.6); if (k < 0.5) { frost(t, 0.35); shiver(folk[1].a, t, 1); shiver(folk[3].a, t, 3); light(-0.5, 2.6, 2.5, 7); }
      const u = ease.out(seg(t, 0, S(1).t0)); cam(t, mix([-0.2, 1.2, 7.4], [0.15, 1.35, 6.0], u), [0.0, 2.85, -2.0], 56);
      post.ca = t > tYank ? Math.max(0, 0.8 - (t - tYank) * 3) : 0; sunL.position.copy(p).z += 2; sunL.intensity = 8 * k;
    } else if (t < t2) { // ---- 1: the sock
      const u = seg(t, S(1).t0, t2), tS = wordT(/SOCK/i, 1, S(1).t0 + 1.6) - 0.3, g = ease.back(clamp01((t - tS) / 0.45));
      sun(HIGH, 1.15); sunM.color.set('#ffd030'); setRope(under(HIGH, 1.15), tie, 0.4);
      still(pal, -1.9, 0, 0.55, t, 0.55); pal.setFace(g > 0.5 ? 'happy' : 'neutral');
      hero.root.visible = false; king.root.visible = false;
      hang(t, PX, PZ); pal.joints.rightArm.rotation.set(lerp(-1.1, -2.0, g) , 0, 0.25); pal.joints.head.rotation.set(-0.12, 0.15, 0);
      drops.forEach((m, i) => { m.visible = true; const v = (t * (1.2 + (i % 4) * 0.17) + i * 0.618) % 1; m.visible = i < 6; m.position.set(PX - 0.05 + ((i * 0.377) % 1) * 0.45, Math.max(0.04, sock.position.y - 0.82 - v * v * 1.1), PZ + 0.1); });
      cam(t, mix([-1.1, 1.55, 5.9], [-1.25, 1.45, 4.9], ease.inOut(u)), [-1.45, 1.35, 0.45], 40); light(-0.6, 2.2, 3, 3); post.aperture = 0.0015;
    } else if (t < S(3).t0) { // ---- 2: he reaches for the sun. Hussly takes the rope
      const d = t - t2; hang(t, PX, PZ); sunM.color.set('#ffd030');
      still(pal, -1.95, 0, 0.3, t, 0.5); pal.setFace('terror'); pal.joints.leftArm.rotation.set(-2.2, 0, 0.2); pal.joints.rightArm.rotation.set(-2.2, 0, -0.2);
      if (d < 1.2) { // the billionaire is offended
        hero.root.visible = false; const u = seg(d, 0, 1.2); sun(HIGH, 1.15); setRope(under(HIGH, 1.15), tie, 0.3);
        still(king, 2.0, 0, -1.3, t, -0.25); king.setFace('angry'); king.joints.leftArm.rotation.set(-1.55, 0, -0.35); king.joints.rightArm.rotation.set(-0.7, 0, -0.3); wheel.rotation.z = -d * 5;
        cam(t, mix([1.0, 1.7, 3.6], [1.2, 1.75, 2.7], ease.out(u)), [2.0, 1.65, -1.3], 42); light(1.0, 2.6, 1.0, 5);
      } else if (t < tHit) { // Hussly walks in
        king.root.visible = false; const u = seg(t, t2 + 1.2, tHit), z = lerp(0.0, 0.9, u); sun(HIGH, 1.15); setRope(under(HIGH, 1.15), tie, 0.3);
        still(hero, 0.25, 0, z, t, 0); hero.applyWalkCycle(0, { amplitude: 0.4, distanceMeters: d * 0.6, lean: 0.02 }); hx = 0.25; hz = z; rocksP = u; trailP = u;
        cam(t, mix([0.35, 0.55, z + 3.6], [0.3, 0.8, z + 2.9], ease.inOut(u)), [0.25, 1.5, z], 46); light(1.0, 2.0, z + 1.8, 5); hl.position.set(-0.9, 2.2, z - 1); hl.intensity = 10;
      } else { // he pulls: the sun comes down
        const q = t - tHit, fall = ease.out(clamp01(q / 0.38)); const p = HIGH.clone().lerp(LOW, fall); p.y += Math.sin(Math.min(q, 1.2) * 14) * Math.exp(-q * 4) * 0.45; sun(p, 1.15, 1.15);
        still(hero, 0.3, 0, 0.6, t, 0.05); hero.joints.rightArm.rotation.set(lerp(-3.0, -2.45, ease.back(clamp01(q / 0.25))), 0, -0.3);
        setRope(under(p, 1.15), handPos(hero, 'right'), 0.0);
        still(king, 1.75, 0, -1.3, t, -0.35); king.setFace('shock'); king.joints.leftArm.rotation.x = -2.7; king.joints.rightArm.rotation.x = -2.7; king.joints.torso.rotation.x = -0.25 * fall;
        still(pal, -1.45, 0, 0.1, t, 0.45); pal.setFace('shock');
        folk.forEach((f) => { f.a.setFace('shock'); f.a.joints.torso.rotation.x = -0.15; });
        if (q < 1.15) { cam(t, mix([0.1, 1.0, 6.4], [0.0, 1.1, 7.0], ease.out(q / 1.15)), [0.1, 2.25, -0.8], 55); light(0.4, 2.0, 3, 7); } else { const v = seg(q, 1.15, 2.2); cam(t, mix([-0.7, 0.8, 4.4], [-0.35, 0.95, 3.8], ease.out(v)), [0.15, 2.0, 0.2], 54); light(-0.3, 1.9, 2.6, 4); } sunL.position.copy(p).z += 1.8; sunL.intensity = 7;
        post.impact = q < 0.06 ? 1 : 0; post.flash = Math.max(0, 0.3 - q * 2); post.ca = Math.max(0, 1 - q * 1.5); post.blur = Math.max(0, 0.6 - q * 2);
        hx = 0.3; hz = 0.6; rocksP = 1; trailP = Math.max(0.25, 1 - q * 0.5);
      }
    } else if (t < S(4).t0) { // ---- 3: "I can wear it wet"
      const u = seg(t, S(3).t0, S(4).t0); king.root.visible = false; pole.visible = false; winch.visible = false;
      const p = V(1.6, 3.2, -4.2); sun(p, 1.15); sunM.color.set('#ffd030');
      still(hero, 0.3, 0, 0.35, t, 0.0); hero.joints.head.rotation.y = -0.45; still(pal, -0.55, 0, 0.8, t, 0.2 + Math.sin(t * 36) * 0.012); pal.setFace(talkFace('worried', mouth(t, 3))); pal.joints.head.rotation.set(0.06 + Math.max(0, mouth(t, 3)) * 0.05, 0.1, 0.08); holdSock(t);
      hero.joints.rightArm.rotation.set(-0.5, 0, -0.4); setRope(under(p, 1.15), handPos(hero, 'right'), 0.0);
      cam(t, mix([-0.9, 1.6, 5.0], [-0.45, 1.45, 3.7], ease.inOut(u)), [-0.2, 1.35, 0.6], 40); light(-1.4, 2.2, 3, 3.5); post.aperture = 0.0018;
    } else if (t < t5) { // ---- 4: "Dry your sock."
      const u = seg(t, S(4).t0, t5); king.root.visible = false; pole.visible = false; winch.visible = false;
      const p = V(1.4, 3.4, -4.0); sun(p, 1.15);
      still(hero, 0.3, 0, 0.8, t, -0.2); hero.joints.head.rotation.x = 0.03 + Math.max(0, mouth(t, 4)) * 0.09; hero.joints.leftArm.rotation.set(-2.5, 0, 0.55); setRope(under(p, 1.15), handPos(hero, 'left'), 0.0);
      still(pal, -0.6, 0, 0.15, t, 0.4); pal.setFace(u > 0.6 ? 'happy' : 'worried'); holdSock(t);
      cam(t, mix([0.3, 1.55, 4.7], [0.2, 1.55, 4.1], ease.out(u)), [-0.1, 1.45, 0.6], 39); light(1.3, 2.1, 2.6, 4); hl.position.set(-0.6, 2.4, -0.3); hl.intensity = 8; post.aperture = 0.0016;
    } else if (t < S(6).t0) { // ---- 5: he locks the sun in his vault
      const d = t - t5; hang(t, PX, PZ);
      const go = ease.inOut(clamp01((d - 1.3) / 1.6)), shut = ease.inOut(clamp01((d - 2.85) / 0.45)), cold = clamp01((d - 3.15) / 0.35);
      const mouthV = V(VX, 2.25, VZ + 0.2), p = LOW.clone().lerp(mouthV, go); p.y += Math.sin(go * Math.PI) * 0.8;
      sun(p, lerp(1.15, 1.05, go), 1 - cold); door.rotation.y = lerp(-2.0, 0, shut); day(1 - cold);
      if (cold >= 1) { sunG.visible = sunHalo.visible = false; leak.intensity = 0.6; }
      wheel.rotation.z = -Math.min(Math.max(0, d - 0.3), 2.6) * 6;
      rope.visible = d < 2.9; setRope(under(p, 1.0), tie, 0.1 + go * 0.2);
      still(king, 2.0, 0, -1.3, t, -0.3); still(hero, 0.25, 0, 0.7, t, -0.35); still(pal, -1.95, 0, 0.3, t, 0.5);
      if (d < 1.3) { king.setFace('angry'); king.joints.leftArm.rotation.set(-1.55 + Math.sin(d * 12) * 0.35, 0, -0.35); king.joints.rightArm.rotation.set(-0.8 - Math.sin(d * 12) * 0.35, 0, -0.35); cam(t, mix([0.7, 0.9, 2.6], [0.9, 1.0, 2.1], d / 1.3), [2.2, 1.65, -1.4], 46); light(1.0, 2.4, 0.8, 5); }
      else if (d < 4.1) { king.setFace('smug'); king.joints.leftArm.rotation.set(-1.55, 0, -0.35); pal.setFace(cold > 0.5 ? 'sad' : 'shock'); still(hero, 0.0, 0, 0.6, t, 2.75); still(pal, -1.55, 0, 0.3, t, 2.6); pal.setFace('shock'); king.root.position.set(3.0, 0, -2.4); tie.set(2.75, 1.25, -1.65);
        hero.root.visible = false; pal.root.visible = false; pole.visible = false; sock.visible = false;
        folk.forEach((f) => (f.a.root.visible = f.x < -3.5 || f.x > 4));
        cam(t, mix([-0.3, 2.1, 4.2], [0.2, 2.0, 3.2], seg(d, 1.3, 4.1)), [0.8, 2.45, -7], 50); post.flash = 0; if (d > 3.3) { const q = d - 3.3; post.impact = q < 0.07 ? 1 : 0; post.ca = Math.max(0, 0.9 - q * 1.8); } }
      else if (d < 5.3) { const u = seg(d, 4.1, 5.3); king.root.visible = false; winch.visible = false; still(pal, -0.55, 0, 0.6, t, 0.2); pal.setFace('sad'); pal.root.position.x += Math.sin(t * 34) * 0.018; pole.visible = false; holdSock(t);
        folk[0].a.root.position.set(-1.7, 0, -1.0); folk[1].a.root.position.set(1.15, 0, -1.3); folk[2].a.root.position.set(-0.3, 0, -2.0); [0, 1, 2].forEach((i) => shiver(folk[i].a, t, i));
        still(hero, 0.45, 0, 0.3, t, -0.25);
        cam(t, mix([-0.7, 1.7, 4.9], [-0.4, 1.6, 4.3], u), [-0.15, 1.25, 0], 46); light(-0.8, 2.6, 3, 4.5); frost(t, 1); }
      else { const u = seg(d, 5.3, 6.6); hero.root.visible = pal.root.visible = false; pole.visible = false; sock.visible = false; winch.visible = false; folk.forEach((f) => (f.a.root.visible = false));
        door.rotation.y = 0; still(king, VX, 0, -5.6, t, 0); king.setFace('happy'); king.joints.leftArm.rotation.set(0, 0, 1.3); king.joints.rightArm.rotation.set(0, 0, -1.3);
        cam(t, mix([4.2, 3.4, 0.6], [3.3, 2.9, -0.4], ease.out(u)), [VX, 1.8, -6.4], 48); light(VX - 0.9, 2.6, -3.8, 8); hl.position.set(VX + 1.4, 2.0, -5.8); hl.color.set('#c060ff'); hl.intensity = 10; frost(t, 0.7); }
    } else if (t < S(7).t0) { // ---- 6: "double price"
      const u = seg(t, S(6).t0, S(7).t0), m = mouth(t, 6); day(0); sunG.visible = sunHalo.visible = false; rope.visible = false; winch.visible = false; hero.root.visible = pal.root.visible = false; pole.visible = false; door.rotation.y = 0; leak.intensity = 0.6; folk.forEach((f) => (f.a.root.visible = false));
      still(king, VX, 0, -5.6, t, -0.08); king.setFace(talkFace('smug', m)); king.joints.head.rotation.set(-0.08 + Math.max(0, m) * 0.07, Math.sin(t * 1.8) * 0.08, 0.06); const two = t > wordT(/double/i, 6, S(6).t0 + 1.5) ? 1 : 0; king.joints.rightArm.rotation.set(-2.3 * two - 0.3, 0, -0.55); king.joints.leftArm.rotation.set(0, 0, 0.6);
      const tm = wordT(/Tomorrow/i, 6, S(6).t0 + 2);
      if (t < tm) cam(t, mix([VX - 0.5, 1.2, -1.9], [VX - 0.35, 1.3, -2.4], seg(t, S(6).t0, tm)), [VX, 1.5, -5.6], 42); else cam(t, mix([VX + 1.3, 1.7, -3.0], [VX + 1.0, 1.7, -3.3], seg(t, tm, S(7).t0)), [VX, 1.52, -5.6], 36); light(VX - 1.0, 2.5, -4.0, 6.5); hl.position.set(VX + 1.2, 2.4, -6.2); hl.color.set('#c060ff'); hl.intensity = 6; frost(t, 0.6);
    } else if (t < t8) { // ---- 7: "my sock is still sunny"
      const u = seg(t, S(7).t0, t8), m = mouth(t, 7), g = clamp01((t - S(7).t0 - 0.2) / Math.max(0.5, tSun - S(7).t0)); day(0); sunG.visible = sunHalo.visible = false; rope.visible = false; winch.visible = false; pole.visible = false; king.root.visible = false;
      still(pal, -0.72, 0, 0.8, t, 0.2); pal.setFace(talkFace(t > tSun ? 'shock' : 'worried', m)); pal.joints.head.rotation.set(0.14 + Math.max(0, m) * 0.04, -0.1, 0.06); holdSock(t); sockGlow(0.12 + 0.5 * g, 1.7); sockL.intensity = 2 + 3 * g;
      still(hero, 0.1, 0, 0.55, t, -0.3); hero.joints.head.rotation.set(0.15, -0.4, 0); folk.forEach((f) => (f.a.root.visible = false));
      cam(t, mix([-0.75, 1.6, 4.2], [-0.65, 1.5, 3.7], ease.out(u)), [-0.45, 1.32, 0.75], 43); light(-1.4, 2.2, 2.8, 2.5); hl.color.set('#fff0dd'); hl.position.set(0.7, 2.1, 2.0); hl.intensity = 5; frost(t, 0.5); post.aperture = 0.002;
    } else { // ---- 8: the sock is the only sun left
      const d = t - t8, q = t - tBlaze; day(0); sunG.visible = sunHalo.visible = false; rope.visible = false; winch.visible = false; door.rotation.y = 0; leak.intensity = 0.3;
      const blaze = q < 0 ? 0.6 + 0.3 * clamp01(d) : 1.05 + 0.6 * Math.exp(-q * 3) + Math.sin(t * 5) * 0.06;
      const gather = () => { const ring = [[-2.45, -0.2, 0.9], [-1.95, -1.15, 0.45], [1.0, -0.9, -0.65], [1.55, 0.1, -1.0], [-0.9, -1.6, 0.1], [0.15, -1.7, -0.2]]; folk.forEach((f, i) => { const [x, z, ry] = ring[i]; still(f.a, x, 0, z, t, ry); f.a.setFace('happy'); f.a.joints.leftArm.rotation.set(-1.35 - Math.sin(t * 3 + i) * 0.12, 0, 0.1); f.a.joints.rightArm.rotation.set(-1.35 + Math.sin(t * 3 + i) * 0.12, 0, -0.1); }); };
      if (d < 2.4) { // he lifts it: the town lights up
        const lift = ease.back(clamp01((q + 0.25) / 0.4)); pole.visible = false; king.root.visible = false;
        still(pal, -0.45, 0, 0.6, t, 0.1); pal.setFace(q < 0 ? 'shock' : 'happy'); pal.joints.rightArm.rotation.set(lerp(-1.4, -2.9, lift), 0, -0.25); pal.joints.leftArm.rotation.set(lerp(-1.4, -0.3, lift), 0, 0.2);
        const h = handPos(pal, 'right'); sock.visible = true; sock.position.set(h.x - 0.05, h.y + 0.55 * lift + 0.15, h.z + 0.15); sock.rotation.set(0, -0.2, Math.sin(t * 4) * 0.06); sock.scale.setScalar(0.95);
        sockGlow(Math.min(blaze, 1.15), q < 0 ? 2 : 3.2); sockL.intensity = q < 0 ? 4 : 8;
        still(hero, 0.35, 0, 0.3, t, -0.35); hero.joints.head.rotation.set(-0.2, -0.3, 0);
        if (q >= 0) gather(); else folk.forEach((f) => (f.a.root.visible = false));
        cam(t, mix([-0.55, 1.1, 5.4], [-0.45, 1.3, 7.0], ease.out(seg(t, tBlaze - 0.1, t8 + 2.4))), [-0.4, 2.0, 0.3], 52); light(-0.5, 1.8, 3.2, q < 0 ? 2 : 4); frost(t, q < 0 ? 0.4 : Math.max(0, 0.4 - q));
        if (q >= 0) { day(clamp01(0.12 * Math.exp(-q * 2))); post.impact = q < 0.06 ? 1 : 0; post.flash = Math.max(0, 0.25 - q * 1.5); post.ca = Math.max(0, 0.9 - q * 1.6); post.blur = Math.max(0, 0.4 - q * 2);
          sparks.forEach((m) => { const [a, b, c] = m.k, v = ease.out(clamp01(q / 1.4)); m.visible = q < 1.5; const an = a * 6.283; m.position.set(sock.position.x + Math.cos(an) * v * (1 + b * 3), sock.position.y - 0.4 + Math.sin(an) * v * (1 + c * 3), sock.position.z + (c - 0.5) * v); }); }
      } else if (d < 4.7) { // the town around one sock; he is left out in the cold
        const u = seg(d, 2.4, 4.7); gather(); folk.forEach((f) => (f.a.root.position.x -= 0.75)); hang(t, -1.2, -0.1); pole.position.set(-1.2, 0, -0.2); sockGlow(Math.min(blaze, 0.9), 2.4); sockL.intensity = 9;
        still(pal, -1.85, 0, 0.45, t, 0.55); pal.setFace('happy'); pal.joints.leftArm.rotation.x = -1.2; pal.joints.rightArm.rotation.x = -1.2;
        still(hero, -0.3, 0, 0.4, t, -0.55); hero.joints.rightArm.rotation.x = -1.2; hero.joints.leftArm.rotation.x = -1.2;
        still(king, 0.4, 0, 2.6, t, -0.15); king.setFace('sad'); shiver(king, t, 2);
        cam(t, mix([-0.3, 2.9, 7.8], [0.1, 2.7, 8.4], ease.inOut(u)), [-0.45, 1.1, 0], 45); light(-1.0, 3, 3, 3); hl.position.set(0.0, 2.3, 4.6); hl.color.set('#a8ccff'); hl.intensity = 9; frost(t, 0.45); post.focus = 7;
      } else if (d < 6.4) { // close on the rich man: alone, frozen, offering a coin
        const u = seg(d, 4.7, 6.4); hero.root.visible = pal.root.visible = false; pole.visible = false; folk.forEach((f) => (f.a.root.visible = false));
        still(king, 2.5, 0, -2.8, t, 0.45); king.setFace('sad'); shiver(king, t, 2); king.joints.head.rotation.set(0.08, -0.45, 0.08); king.joints.rightArm.rotation.set(-1.15, 0, -0.25);
        const h = handPos(king, 'right'); coin.visible = true; coin.position.set(h.x, h.y + 0.14, h.z + 0.1); coin.scale.setScalar(0.75); coin.rotation.set(Math.PI / 2, 0, Math.sin(t * 20) * 0.15);
        cam(t, mix([2.3, 1.8, 2.0], [2.4, 1.75, 1.3], ease.out(u)), [2.35, 1.45, -2.8], 40); light(1.6, 2.4, -0.9, 4.5); hl.position.set(3.8, 2.6, -3.2); hl.color.set('#5a80ff'); hl.intensity = 10; frost(t, 1); post.aperture = 0.0015;
      } else { // button: he brings his own gold sock and holds it up to hers to charge
        const e = d - 6.4, come = ease.back(clamp01(e / 0.7)); hang(t, -0.45, -0.1); pole.position.set(-0.45, 0, -0.2); sockGlow(blaze, 2.6); sockL.intensity = 6; gather(); folk.forEach((f, i) => (f.a.root.visible = i === 1 || i === 4 || i === 5));
        still(pal, -1.12, 0, 0.3, t, 0.6); pal.setFace(e > 1.2 ? 'happy' : 'shock'); pal.joints.head.rotation.y = 0.15;
        still(hero, -0.9, 0, -0.75, t, 0.5); hero.root.visible = false;
        still(king, lerp(2.3, 0.6, come), Math.abs(Math.sin(e * 9)) * 0.18 * (1 - clamp01(e / 0.8)), 0.15, t, -0.45); king.setFace(e > 1.4 ? 'happy' : 'worried'); king.joints.rightArm.rotation.set(-1.9, 0, 0.3); king.joints.head.rotation.set(-0.1, -0.1, Math.sin(t * 3) * 0.06);
        const h = handPos(king, 'right'); mini.visible = e > 0.55; mini.position.set(h.x - 0.05, h.y + 0.42, h.z + 0.15); mini.rotation.set(0, Math.PI + 0.3, Math.sin(t * 5) * 0.12); mini.m.emissiveIntensity = 0.12 + 0.5 * clamp01((e - 1.5) / 0.8);
        cam(t, mix([-0.2, 1.6, 5.6], [-0.25, 1.6, 5.1], seg(e, 0, 2.4)), [-0.25, 1.45, 0.2], 46); light(0.6, 2.2, 3.2, 1.8);
      }
    }
    rays.rotation.z = t * 0.5;
    wave.userData.update(t, t >= tBlaze - 0.01 ? tBlaze : tHit, 7, 0.4); wave.position.set(t >= tBlaze - 0.01 ? -0.3 : 0.3, 0, t >= tBlaze - 0.01 ? 0.4 : 0.4);
    crack.update(t, 1e9, 0, 0, 1);
    rocks.update(t, hx, hz, rocksP * 0.7, camera.position); trails.update(t, hx, hz, trailP, post.focus + 0.6);
    L.key.position.set(7, 14, 12); L.key.target.position.set(0, 1, -1); L.rim.position.set(-7, 8, -12); L.rim.target.position.set(0, 2, 0);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.3, 0.45, 1.05], exposure: 1.0 };
}
