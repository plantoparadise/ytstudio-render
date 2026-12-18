// "In this town, if you complain, you turn blue... except me" (13-line rule/except-me format)
// 0 hook (stranger turns blue), 1 mom complains, 2 mom blue, 3 coach complains, 4 coach+team blue,
// 5 mayor complains (rain), 6 whole town blue, 7 except me, 8 complain all day, 9 official complainer,
// 10 every morning, 11 friend hands mirror, 12 twist: I'm colorblind, blue since four
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const D = duration;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);
  const SEG = timings?.segments?.length >= 13 ? timings.segments : Array.from({ length: 13 }, (_, i) => ({ t0: i * 2.5, t1: i * 2.5 + 2.5 }));
  const S = (i) => SEG[i];
  const segAt = (t) => { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; };
  const WT = timings?.times || [];
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const mat = (hex, r = 0.8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
  const box = (w, h, d, m, r = 0.06) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };
  const add = (o, x, y, z, parent = scene) => { o.position.set(x, y, z); parent.add(o); return o; };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const studs = (base, hi, rep) => canvasTex(128, 128, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 32 + 16, cy = y * 32 + 16; g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.arc(cx + 1.5, cy + 2, 9, 0, 7); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); } }, rep);
  const sign = (text, w, h, bg, fg, border = '#111827', em = 0.3) => { const tex = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = border; g.lineWidth = 26; g.strokeRect(13, 13, cw - 26, ch - 26); g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + 6, cw - 80); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: em, side: THREE.DoubleSide })); };

  // ---------- blue tint system: own every material, lerp to a blue of the same lightness ----------
  const BLUE_H = 0.6;
  function tintable(root) {
    const list = [];
    root.traverse((o) => {
      if (!o.isMesh || !o.material || o.userData.noTint) return;
      if (!(o.material.map && o.material.transparent)) o.material = o.material.clone(); // face material is per-avatar already
      const m = o.material; const c = m.color.clone(); const hsl = {}; c.getHSL(hsl);
      const tgt = new THREE.Color().setHSL(BLUE_H, m.map ? 0.55 : 0.72, m.map ? 0.78 : Math.min(0.72, Math.max(0.32, hsl.l)));
      list.push({ m, c, tgt });
    });
    return { list, u: -1, set(u) { if (Math.abs(u - this.u) < 1e-3) return; this.u = u; for (const e of this.list) e.m.color.copy(e.c).lerp(e.tgt, u); } };
  }

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#f4fbff', '#58b368', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e5', 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  scene.background = new THREE.Color('#7ec8ff'); scene.fog = new THREE.Fog('#bfe6ff', 25, 90);
  const KX = -32, FX = -14, HX = 3, QX = 20; // kitchen, field, town hall, square
  const areaX = [QX, KX, KX, FX, FX, HX, HX, QX, QX, QX, QX, QX, QX];

  // ---------- world ----------
  const town = new THREE.Group(); scene.add(town); // everything that turns blue in line 6
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.MeshStandardMaterial({ map: studs('#4caf50', '#5cc062', [190, 147]), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.x = -5; town.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 3.4), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#3b4252'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbbf24'; for (let x = 20; x < w; x += 128) g.fillRect(x, h / 2 - 6, 64, 12); }, [65, 1]), roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(-5, 0.012, 4.6); town.add(road);
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (x, z, s = 1) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.4 * s, 10), mat('#8b5a2b')); tr.position.y = 0.7 * s; tr.castShadow = true; g.add(tr); for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 14, 12), leafMats[Math.floor(rnd() * 3)]); p.position.set(cx * s, cy * s, cz * s); p.castShadow = true; g.add(p); } return add(g, x, 0, z, town); };
  for (const [x, z, s] of [[-6, -7, 1.2], [8.5, -7, 1.3], [-21, -8, 1.3], [12, -9, 1.2], [27, -7, 1.3], [14, -4, 1.0], [-3, -10, 1.4], [30, -2, 1.1]]) tree(x, z, s);
  const house = (x, z, w, h, d, wall, roof) => { const g = new THREE.Group(); const b = box(w, h, d, mat(wall, 0.82), 0.15); b.position.y = h / 2; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), mat(roof)); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); r.position.y = h * 1.27; r.castShadow = true; g.add(r); for (const wx of [-w * 0.28, w * 0.28]) { const p = box(0.8, 0.8, 0.1, mat('#bae6fd', 0.3, 0, { emissive: '#7dd3fc', emissiveIntensity: 0.2 }), 0.03); p.position.set(wx, h * 0.55, d / 2 + 0.03); g.add(p); } return add(g, x, 0, z, town); };
  for (const [x, z, c, r] of [[-5, -6, '#fde68a', '#b45309'], [10, -6, '#bbf7d0', '#15803d'], [14.5, -6.5, '#fecaca', '#991b1b'], [25.5, -6.5, '#c7d2fe', '#3730a3']]) house(x, z, 4, 3.2, 3.5, c, r);
  // town hall
  const hall = new THREE.Group(); add(hall, HX, 0, -4.6, town);
  const hb = box(7, 4.6, 3.6, mat('#f1f5f9', 0.75), 0.12); hb.position.y = 2.3; hall.add(hb);
  for (let i = -3; i <= 3; i += 2) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.8, 14), mat('#ffffff', 0.6)); c.position.set(i * 0.9, 1.9, 2.05); c.castShadow = true; hall.add(c); }
  const pedi = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.3, 4), mat('#cbd5e1')); pedi.rotation.y = Math.PI / 4; pedi.scale.set(1, 1, 0.35); pedi.position.set(0, 5.2, 1.4); hall.add(pedi);
  const steps = box(6, 0.3, 1.2, mat('#e2e8f0'), 0.04); steps.position.set(0, 0.15, 2.6); hall.add(steps);
  const hs = sign('TOWN HALL', 3.0, 0.62, '#1e3a8a', '#facc15', '#facc15', 0.4); hs.position.set(0, 4.15, 1.83); hall.add(hs);
  // kitchen (interior)
  const kitchen = new THREE.Group(); add(kitchen, KX, 0, -1.5, town);
  const room = new THREE.Mesh(new THREE.BoxGeometry(9, 4, 9), new THREE.MeshStandardMaterial({ color: '#fde2c4', roughness: 0.9, side: THREE.BackSide })); room.position.y = 2; kitchen.add(room);
  const kfl = box(8.9, 0.05, 8.9, new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w) => { g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, w); g.fillStyle = '#94a3b8'; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }, [9, 9]), roughness: 0.6 }), 0.01); kfl.position.y = 0.025; kitchen.add(kfl);
  const counter = box(4, 0.95, 0.8, mat('#e2e8f0', 0.5), 0.04); counter.position.set(0, 0.48, -2.3); kitchen.add(counter);
  const sink = box(1.0, 0.12, 0.6, mat('#94a3b8', 0.3, 0.6), 0.03); sink.position.set(0, 0.96, -2.25); kitchen.add(sink);
  const fridge = box(1.0, 2.1, 0.8, mat('#ffffff', 0.4), 0.08); fridge.position.set(2.6, 1.05, -2.3); kitchen.add(fridge);
  const cab = box(4, 0.8, 0.5, mat('#f59e0b', 0.7), 0.04); cab.position.set(0, 2.5, -2.5); kitchen.add(cab);
  for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), mat(i % 3 ? '#ffffff' : '#fde68a', 0.4)); p.position.set(-0.75 + (i % 2) * 0.12, 1.0 + i * 0.05, -2.2 + (i % 3) * 0.04); p.rotation.z = (rnd() - 0.5) * 0.3; kitchen.add(p); }
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), mat('#ffffff', 0.4)); p.position.set(0.8, 1.0 + i * 0.05, -2.2); kitchen.add(p); }
  // soccer field
  const field = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ map: canvasTex(256, 320, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3aa84a' : '#45b955'; g.fillRect(0, (i * h) / 8, w, h / 8); } g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.stroke(); }), roughness: 0.9 }));
  field.rotation.x = -Math.PI / 2; field.position.set(FX, 0.015, -1.5); town.add(field);
  const goal = new THREE.Group(); const gm = mat('#ffffff', 0.5);
  for (const sx of [-1.4, 1.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), gm); p.position.set(sx, 0.8, 0); goal.add(p); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.9, 8), gm); bar.rotation.z = Math.PI / 2; bar.position.y = 1.6; goal.add(bar);
  const net = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 0.8), new THREE.MeshStandardMaterial({ color: '#ffffff', wireframe: true })); net.position.set(0, 0.8, -0.4); net.userData.noTint = true; goal.add(net);
  add(goal, FX, 0, -6.5, town);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), mat('#ffffff', 0.5, 0, { flatShading: true })); add(ball, FX + 1.2, 0.13, 0.5, town);
  // square: fountain, podium, banner
  const fount = new THREE.Group(); add(fount, QX + 2.8, 0, -3.2, town);
  const fb = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.5, 24), mat('#cbd5e1', 0.6)); fb.position.y = 0.25; fount.add(fb);
  const fw = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.05, 24), mat('#38bdf8', 0.2, 0, { emissive: '#0ea5e9', emissiveIntensity: 0.3 })); fw.position.y = 0.48; fount.add(fw);
  const fc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 12), mat('#e2e8f0', 0.6)); fc.position.y = 1.0; fount.add(fc);
  const podium = box(1.6, 0.5, 1.2, mat('#7c2d12', 0.6), 0.06); add(podium, QX, 0.25, -1.2, town);
  const banner = sign('OFFICIAL COMPLAINER', 4.2, 0.8, '#facc15', '#b91c1c', '#111827', 0.45); banner.visible = false; add(banner, QX, 3.4, -2.4, scene);
  for (const sx of [-2.1, 2.1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8), mat('#475569')); p.visible = false; banner.userData[sx] = p; add(p, QX + sx, 1.9, -2.45, scene); }
  const townTint = tintable(town);
  // rain
  const rainGeo = new THREE.BufferGeometry(); const rp = [];
  for (let i = 0; i < 900; i++) { const x = HX - 7 + rnd() * 14, y = rnd() * 8, z = -3 + rnd() * 9; rp.push(x, y, z, x - 0.03, y - 0.4, z); }
  rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.6 });
  const rain = new THREE.LineSegments(rainGeo, rainMat); scene.add(rain);
  // props
  const megaphone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 16, 1, true), mat('#f8fafc', 0.5, 0, { side: THREE.DoubleSide })); megaphone.rotation.x = Math.PI / 2;
  const megaMount = new THREE.Group(); megaMount.add(megaphone); megaphone.position.set(0, -0.6, 0.6);
  const mirror = new THREE.Group();
  const mframe = box(1.2, 1.6, 0.14, mat('#facc15', 0.3, 0.6), 0.1); mirror.add(mframe);
  const mglass = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.35), mat('#dbeafe', 0.05, 0.9)); mglass.position.z = 0.08; mirror.add(mglass);
  const mhandle = box(0.25, 1.0, 0.12, mat('#facc15', 0.3, 0.6), 0.05); mhandle.position.y = -1.2; mirror.add(mhandle);
  const sash = box(0.1, 2.4, 1.08, mat('#facc15', 0.4, 0.3), 0.03); sash.rotation.x = 0.55; sash.visible = false;

  // ---------- cast ----------
  const A = (spec, name) => { const a = avatarKit.createAvatar({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...spec }, { name }); scene.add(a.root); a.tint = tintable(a.root); return a; };
  // the narrator: red tee... and secretly blue skin from frame one
  const me = A({ skin: '#8fb3ea', shirt: '#dc2626', shirtStyle: 'tee', hair: 'spiky', hairColor: '#1f2937', pants: '#1e3a8a', height: 0.94 }, 'me');
  me.tint = { set() {} };
  me.hands.right.add(megaMount); me.torso = me.parts.torso; me.parts.torso.add(sash);
  me.hands.left.add(mirror); mirror.scale.setScalar(1.25); mirror.position.set(0, -0.6, 0.9); mirror.rotation.x = -Math.PI / 2;
  const stranger = A({ shirt: '#f59e0b', shirtStyle: 'stripes', accent: '#ffffff', hat: 'cap', hatColor: '#16a34a', hair: 'short', hairColor: '#3f2a1d', pants: '#1e293b' }, 'stranger');
  const cone = new THREE.Group(); const cc = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 12), mat('#d4a056')); cc.rotation.x = Math.PI; cone.add(cc); const sc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), mat('#f9a8d4', 0.6)); sc.position.y = 0.6; cone.add(sc); cone.scale.setScalar(0.34); scene.add(cone); const coneTint = tintable(cone);
  const mom = A({ shirt: '#ec4899', shirtStyle: 'sweater', longSleeve: true, hair: 'ponytail', hairColor: '#7c2d12', pants: '#475569', height: 0.98 }, 'mom');
  const coach = A({ shirt: '#16a34a', shirtStyle: 'zip_hoodie', longSleeve: true, drawstrings: '#fff', hat: 'cap', hatColor: '#111827', pants: '#111827', height: 1.04, skin: '#c68642' }, 'coach');
  coach.rig.scale.x *= 1.15;
  const ref = A({ shirt: '#f8fafc', shirtStyle: 'stripes', accent: '#111827', hair: 'short', hairColor: '#111827', pants: '#111827' }, 'ref');
  const team = [0, 1, 2, 3].map((i) => A({ shirt: '#f97316', shirtStyle: 'tee', shorts: true, pants: '#111827', hair: ['spiky', 'afro', 'bob', 'short'][i], hairColor: ['#3f2a1d', '#1c1917', '#e9c46a', '#111827'][i], skin: ['#f6d2aa', '#8d5534', '#f8d9b8', '#c68642'][i], height: 0.92 }, 'tm' + i));
  const mayor = A({ shirt: '#1f2937', shirtStyle: 'tee', accent: '#facc15', hat: 'tophat', hatColor: '#111827', pants: '#111827', mustache: '#9ca3af', height: 1.02, skin: '#f2c9a0' }, 'mayor');
  const friend = A({ shirt: '#22c55e', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#fff', hair: 'messy', hairColor: '#7c2d12', height: 0.93 }, 'friend');
  const crowdSpecs = [{ shirt: '#3b82f6', shirtStyle: 'hoodie', longSleeve: true, hat: 'beanie', hatColor: '#ef4444' }, { shirt: '#a855f7', shirtStyle: 'tee', hair: 'pigtails', hairColor: '#111827' }, { shirt: '#14b8a6', shirtStyle: 'plaid', longSleeve: true, hair: 'afro', hairColor: '#1c1917', skin: '#8d5534' }, { shirt: '#f43f5e', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#e9c46a' }, { shirt: '#64748b', shirtStyle: 'tee', hair: 'spiky', hairColor: '#111827', skin: '#c68642' }, { shirt: '#eab308', shirtStyle: 'stripes', accent: '#111827', hair: 'long', hairColor: '#5b3a29' }];
  const crowd = crowdSpecs.map((s, i) => A({ ...s, height: 0.92 + (i % 3) * 0.04 }, 'cr' + i));
  const CROWD = [[-2.0, 1.4], [-0.8, 2.0], [0.6, 2.1], [1.9, 1.5], [-1.4, 2.9], [1.3, 3.0]];

  // ---------- timeline of who is blue ----------
  const T = (i, d = 0) => S(i).t0 + d;
  const ramp = (t, t0, len = 0.35) => seg(t, t0, t0 + len);
  const tStr = T(0, 1.9), tMom = T(2, 0.15), tCoach = T(4, 0.1), tMayor = T(6, 0.05), tTown = T(6, 0.35);

  // ---------- shots ----------
  const SHOTS = []; const L = (a, b) => (u, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  const shot = (t0, t1, pos, look, fov = 42) => SHOTS.push({ t0, t1, pos, look, fov });
  shot(0, T(1), L([QX - 2.3, 1.6, 4.4], [QX - 2.3, 1.55, 3.6]), [QX - 2.6, 1.3, 0.6], 42);
  shot(T(1), T(2), L([KX + 1.6, 1.7, 2.2], [KX + 1.3, 1.65, 1.6]), [KX, 1.3, -3.4], 44);
  shot(T(2), T(3), L([KX + 0.35, 1.65, 1.6], [KX + 0.3, 1.62, 1.2]), [KX, 1.5, -3.2], 40);
  shot(T(3), T(4), L([FX + 2.8, 1.6, 3.6], [FX + 2.4, 1.55, 3.0]), [FX + 0.5, 1.3, -0.6], 44);
  shot(T(4), T(5), L([FX + 0.6, 2.2, 6.8], [FX + 0.5, 2.0, 6.0]), [FX + 0.2, 1.0, -0.8], 46);
  shot(T(5), T(6), L([HX + 0.6, 1.25, 1.0], [HX + 0.5, 1.3, 0.6]), [HX, 1.75, -2.0], 46);
  shot(T(6), T(7), L([HX + 1.5, 5.2, 11.5], [HX + 1.2, 4.0, 10.2]), [HX, 2.0, -3.0], 50);
  shot(T(7), T(8), L([QX + 0.25, 1.75, 2.3], [QX + 0.2, 1.72, 1.9]), [QX, 1.6, -0.9], 40);
  shot(T(8), T(9), L([QX + 1.6, 1.4, 4.6], [QX + 1.3, 1.45, 4.0]), [QX, 1.5, -0.9], 46);
  shot(T(9), T(10), L([QX + 0.2, 2.4, 7.2], [QX + 0.2, 2.2, 6.4]), [QX, 2.0, -1.2], 46);
  shot(T(10), T(11), L([QX - 0.9, 0.9, 3.0], [QX - 0.8, 0.95, 2.6]), [QX, 1.9, -0.9], 48);
  shot(T(11), T(12), L([QX + 1.9, 1.6, 3.0], [QX + 1.6, 1.6, 2.6]), [QX + 0.4, 1.5, -0.6], 42);
  shot(T(12), D + 1, L([QX + 0.05, 1.68, 2.0], [QX + 0.05, 1.66, 1.45]), [QX, 1.6, -0.55], 40);

  const everyone = [me, stranger, mom, coach, ref, mayor, friend, ...team, ...crowd];
  return {
    scene, camera,
    update(t) {
      const si = segAt(t);
      const ax = areaX[si];
      const rainy = si === 5 || si === 6;
      scene.background.set(rainy ? '#7b8ba3' : si === 1 || si === 2 ? '#fde2c4' : si === 10 ? '#ffc79a' : '#7ec8ff');
      scene.fog.color.set(rainy ? '#9aa8bd' : '#bfe6ff'); scene.fog.near = rainy ? 12 : 25;
      hemi.intensity = rainy ? 0.85 : 1.2; sun.intensity = rainy ? 0.6 : 1.6;
      sun.position.set(ax + 8, 16, 10); sun.target.position.set(ax, 0, -1);
      rain.visible = rainy; if (rainy) rain.position.y = -((t * 10) % 4);
      const townBlue = ramp(t, tTown, 0.8);
      townTint.set(si >= 6 ? townBlue : 0);
      rainMat.color.set(townBlue > 0.5 ? '#3b82f6' : '#cbd5e1');
      banner.visible = si >= 9; banner.scale.setScalar(si === 9 ? Math.max(0.01, eob(seg(t, T(9, 0.3), T(9, 0.7)))) : 1);

      everyone.forEach((a, i) => { a.resetPose(); a.applyIdleBreathing(t, i * 1.37); a.root.rotation.set(0, 0, 0); a.root.position.set(999, 0, 0); });
      megaMount.visible = false; mirror.visible = false; sash.visible = false;
      // blue amounts
      stranger.tint.set(ramp(t, tStr)); coneTint.set(ramp(t, tStr));
      mom.tint.set(ramp(t, tMom)); coach.tint.set(ramp(t, tCoach));
      team.forEach((m, i) => m.tint.set(ramp(t, tCoach + 0.45 + i * 0.22)));
      ref.tint.set(0); mayor.tint.set(ramp(t, tMayor)); friend.tint.set(si >= 6 ? 1 : 0);
      crowd.forEach((c) => c.tint.set(si >= 6 ? 1 : 0));

      // 0: stranger drops his ice cream and complains -> blue
      if (si === 0) {
        stranger.root.position.set(QX - 2.6, 0, 0.6); stranger.root.rotation.y = 0.2;
        const drop = T(0, 1.0);
        const hp = (() => { stranger.root.updateMatrixWorld(true); return stranger.hands.right.getWorldPosition(new THREE.Vector3()); })();
        if (t < drop) { stranger.joints.rightArm.rotation.set(-1.1, 0, -0.1); stranger.root.updateMatrixWorld(true); const p = stranger.hands.right.getWorldPosition(new THREE.Vector3()); cone.position.set(p.x, p.y + 0.15, p.z + 0.05); cone.rotation.set(0, 0, 0); stranger.setFace('happy'); }
        else { const u = seg(t, drop, drop + 0.4); cone.position.set(hp.x + u * 0.1, lerp(hp.y, 0.12, u * u), hp.z + 0.25); cone.rotation.z = u * 2.2; stranger.joints.head.rotation.x = 0.35; stranger.joints.leftArm.rotation.set(-1.6, 0, 0.6); stranger.joints.rightArm.rotation.set(-1.6, 0, -0.6); stranger.setFace(t > tStr ? 'shock' : 'angry'); }
      } else cone.position.set(999, 0, 0);
      // 1-2: mom at the sink
      if (si === 1 || si === 2) {
        mom.root.position.set(KX + 0.1, 0.05, -2.95 + 0.85); mom.root.rotation.y = si === 1 ? 0.5 : 0.15;
        if (si === 1) { mom.joints.rightArm.rotation.set(-1.2, 0, -0.2 + Math.sin(t * 9) * 0.25); mom.joints.leftArm.rotation.set(-0.3, 0, 0.6); mom.setFace(speaking(t) ? 'angry' : 'furious'); }
        else { mom.joints.leftArm.rotation.set(-1.4, 0, 0.5); mom.joints.rightArm.rotation.set(-1.4, 0, -0.5); mom.setFace(t > tMom + 0.3 ? 'shock' : 'angry'); }
      }
      // 3-4: coach yells at the ref, team behind
      if (si === 3 || si === 4) {
        coach.root.position.set(FX + 0.9, 0, 0.1); coach.root.rotation.y = -1.25;
        ref.root.position.set(FX - 0.3, 0, -0.2); ref.root.rotation.y = 1.3;
        coach.joints.rightArm.rotation.set(-1.6, 0, -0.1); coach.joints.torso.rotation.x = 0.15 + Math.abs(Math.sin(t * 9)) * 0.08;
        coach.setFace(si === 3 ? (speaking(t) ? 'furious' : 'angry') : 'shock');
        ref.setFace(si === 3 ? 'deadpan' : 'smug'); ref.joints.leftArm.rotation.set(-0.4, 0, 0.3);
        team.forEach((m, i) => { m.root.position.set(FX - 1.2 + i * 0.85, 0, -2.0 - (i % 2) * 0.5); m.root.rotation.y = 0.15; m.setFace(si === 4 && t > tCoach + 0.45 + i * 0.22 ? 'shock' : 'neutral'); if (si === 4) { m.joints.leftArm.rotation.set(-2.5, 0, -0.4); m.joints.rightArm.rotation.set(-2.5, 0, 0.4); } });
      }
      // 5-6: mayor on the steps shakes his fist at the rain
      if (si === 5 || si === 6) {
        mayor.root.position.set(HX, 0.3, -1.85); mayor.root.rotation.y = 0;
        mayor.joints.rightArm.rotation.set(-2.7, 0, -0.2 + Math.sin(t * 10) * 0.18); mayor.joints.head.rotation.x = -0.35;
        mayor.setFace(si === 5 ? 'furious' : 'shock');
        if (si === 6) crowd.forEach((c, i) => { c.root.position.set(HX - 3 + i * 1.2, 0, 1.0 + (i % 2) * 1.2); c.root.rotation.y = -0.2 + (i % 3) * 0.2; c.setFace(i % 2 ? 'shock' : 'sad'); c.joints.leftArm.rotation.set(-1.2, 0, 0.3); });
      }
      // 7-12: the square
      if (si >= 7) {
        me.root.position.set(QX, 0.5, -0.9); me.root.rotation.y = 0;
        crowd.forEach((c, i) => { const [x, z] = CROWD[i]; c.root.position.set(QX + x, 0, z); c.root.rotation.y = Math.atan2(-x, -0.9 - z); c.setFace(si === 8 ? 'shock' : si >= 9 && si <= 10 ? 'happy' : 'neutral'); if (si === 9 || si === 10) { const b = Math.sin(t * 9 + i); c.joints.leftArm.rotation.set(-1.4 + b * 0.25, 0, -0.5); c.joints.rightArm.rotation.set(-1.4 - b * 0.25, 0, 0.5); } });
        if (si === 7) { me.setFace('smug'); me.joints.leftArm.rotation.set(-0.3, 0, 0.5); me.joints.rightArm.rotation.set(-0.3, 0, -0.5); }
        if (si === 8) { me.setFace(speaking(t) ? 'angry' : 'furious'); me.joints.rightArm.rotation.set(-2.2 + Math.sin(t * 9) * 0.4, 0, -0.3); me.joints.leftArm.rotation.set(-1.2 - Math.sin(t * 9) * 0.3, 0, 0.4); }
        if (si === 9) { // the (blue) mayor gives me the sash
          mayor.root.position.set(QX + 1.3, 0, -0.4); mayor.root.rotation.y = -1.1; mayor.joints.rightArm.rotation.set(-1.5, 0, 0); mayor.setFace('happy');
          sash.visible = t > T(9, 0.6); me.setFace('grin'); me.joints.leftArm.rotation.set(-2.8, 0, 0.3);
        }
        if (si >= 10) sash.visible = true;
        if (si === 10) { megaMount.visible = true; me.joints.rightArm.rotation.set(-1.5, 0, -0.05); me.setFace(speaking(t) ? 'furious' : 'angry'); me.joints.torso.rotation.x = -0.05 + Math.abs(Math.sin(t * 8)) * 0.06; }
        if (si === 11) {
          const w = friend.walkAlongPath(t, T(11), T(11, 1.1), [QX + 3, 1.5], [QX + 0.85, -0.35], { groundY: 0, endYaw: -1.2, amplitude: 0.45 });
          friend.joints.rightArm.rotation.set(-1.4, 0, 0); friend.setFace('worried');
          mirror.visible = t > T(11, 1.1); if (mirror.visible) { me.joints.leftArm.rotation.set(-1.45, 0.3, 0.25); me.setFace('confused'); } else me.setFace('neutral');
          void w;
        }
        if (si === 12) {
          mirror.visible = true; me.joints.leftArm.rotation.set(-1.45, 0.3, 0.25);
          friend.root.position.set(QX + 0.85, 0, -0.35); friend.root.rotation.y = -1.2; friend.setFace('deadpan');
          const mid = T(12, (S(12).t1 - S(12).t0) * 0.42);
          me.setFace(t < mid ? 'shock' : 'deadpan'); if (t >= mid) { me.joints.leftArm.rotation.set(-0.4, 0, 0.3); mirror.visible = false; }
        }
      }

      // camera
      const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
      const u = seg(t, sh.t0, sh.t1), e = eio(u);
      const pos = sh.pos(u, e);
      camera.position.set(pos[0] + Math.sin(t * 1.7) * 0.012, pos[1] + Math.cos(t * 2.1) * 0.009, pos[2]);
      camera.fov = sh.fov; camera.updateProjectionMatrix(); camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);
    },
  };
}
