// "In this town, if you say I'm bored, you freeze solid... except me" (13-line rule/except-me format)
// 0 hook (kid at bus stop freezes), 1 sister in the car, 2 sister popsicle, 3 history teacher, 4 day off,
// 5 police chief at night, 6 ice statue directs traffic, 7 except me, 8 I'm bored all day, 9 hired to unfreeze,
// 10 jokes melt them, 11 mayor's grandma, 12 twist: she just hated my jokes
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const D = duration;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);
  const SEG = timings?.segments?.length >= 13 ? timings.segments : Array.from({ length: 13 }, (_, i) => ({ t0: i * 2.5, t1: i * 2.5 + 2.5 }));
  const S = (i) => SEG[i];
  const segAt = (t) => { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; };
  const W = timings?.words || [], WT = timings?.times || [];
  const wordEnd = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][1]; return fb; };
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  let seed = 21; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const mat = (hex, r = 0.8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
  const box = (w, h, d, m, r = 0.06) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };
  const add = (o, x, y, z, parent = scene) => { o.position.set(x, y, z); parent.add(o); return o; };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const studs = (base, hi, rep) => canvasTex(128, 128, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 32 + 16, cy = y * 32 + 16; g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.arc(cx + 1.5, cy + 2, 9, 0, 7); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); } }, rep);
  const sign = (text, w, h, bg, fg, border = '#111827', em = 0.3) => { const tex = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = border; g.lineWidth = 26; g.strokeRect(13, 13, cw - 26, ch - 26); g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + 6, cw - 80); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: em, side: THREE.DoubleSide })); };

  // icy tint: every avatar owns its materials and can lerp to a pale ice blue
  function tintable(root) {
    const list = [];
    root.traverse((o) => { if (!o.isMesh || !o.material) return; if (!(o.material.map && o.material.transparent)) o.material = o.material.clone(); const m = o.material; const c = m.color.clone(); const hsl = {}; c.getHSL(hsl); list.push({ m, c, tgt: new THREE.Color().setHSL(0.54, 0.6, m.map ? 0.85 : Math.min(0.85, 0.55 + hsl.l * 0.35)) }); });
    return { u: -1, set(u) { if (Math.abs(u - this.u) < 1e-3) return; this.u = u; for (const e of list) e.m.color.copy(e.c).lerp(e.tgt, u); } };
  }

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#f4fbff', '#58b368', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e5', 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  scene.background = new THREE.Color('#7ec8ff'); scene.fog = new THREE.Fog('#bfe6ff', 25, 90);
  const RX = -34, CX = -14, PX = 4, QX = 22; // road trip, classroom, police, square
  const ROADZ = 4.6;

  // ---------- world ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 200), new THREE.MeshStandardMaterial({ map: studs('#4caf50', '#5cc062', [220, 147]), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.x = -10; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(300, 3.6), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#3b4252'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbbf24'; for (let x = 20; x < w; x += 128) g.fillRect(x, h / 2 - 6, 64, 12); }, [75, 1]), roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(-10, 0.012, ROADZ); road.receiveShadow = true; scene.add(road);
  // cross street at the police station (intersection)
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 30), new THREE.MeshStandardMaterial({ color: '#3b4252', roughness: 0.9 })); cross.rotation.x = -Math.PI / 2; cross.position.set(PX + 4, 0.011, ROADZ); scene.add(cross);
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (x, z, s = 1) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.4 * s, 10), mat('#8b5a2b')); tr.position.y = 0.7 * s; tr.castShadow = true; g.add(tr); for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 14, 12), leafMats[Math.floor(rnd() * 3)]); p.position.set(cx * s, cy * s, cz * s); p.castShadow = true; g.add(p); } return add(g, x, 0, z); };
  for (let x = -60; x < 40; x += 5.5) { tree(x + rnd() * 2, -8 - rnd() * 2, 1 + rnd() * 0.4); if (x < -22) tree(x + 2.5 + rnd() * 2, 9.5 + rnd() * 2, 1 + rnd() * 0.4); }
  for (const [x, z, r] of [[-50, -50, 18], [-15, -55, 22], [20, -52, 18], [50, -55, 20]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), mat('#3fa34d', 0.95)); h.position.set(x, -r * 0.45, z); h.scale.set(1.6, 0.8, 1); scene.add(h); }
  const clouds = []; const cloudMat = mat('#ffffff', 0.95);
  for (let i = 0; i < 18; i++) { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 0, 0, 1.3], [-1.1, -0.25, 0.2, 0.95], [1.2, -0.2, -0.1, 1.0], [0.4, 0.5, 0, 0.8]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat); s.position.set(x, y, z); g.add(s); } add(g, -60 + i * 7, 12 + (i % 3) * 2.2, -26 - (i % 2) * 8); g.userData.x = g.position.x; clouds.push(g); }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 2400 }, (_, i) => { const k = i % 3; const a = Math.floor(i / 3) * 2.399, e = 0.15 + ((Math.floor(i / 3) * 0.37) % 1.1); return k === 0 ? Math.cos(a) * Math.cos(e) * 160 : k === 1 ? Math.sin(e) * 160 : Math.sin(a) * Math.cos(e) * 160; }), 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 1.1, sizeAttenuation: false, fog: false }));
  scene.add(stars);

  // ice block + puddle per frozen character
  const iceMat = () => new THREE.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.45, roughness: 0.08, metalness: 0.1, emissive: '#8fd8ff', emissiveIntensity: 0.18, depthWrite: false });
  const unitBox = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
  const makeIce = () => { const m = new THREE.Mesh(unitBox, iceMat()); m.renderOrder = 3; m.visible = false; scene.add(m); const p = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.8 })); p.rotation.x = -Math.PI / 2; p.visible = false; scene.add(p); return { m, p }; };
  const _box = new THREE.Box3(), _c = new THREE.Vector3(), _s = new THREE.Vector3();
  function ice(av, ib, amount, melt = 0) { // amount 0..1 freeze, melt 0..1
    av.tint.set(Math.max(0, amount - melt));
    ib.m.visible = amount > 0.01 && melt < 0.98;
    ib.p.visible = melt > 0.02;
    if (!ib.m.visible && !ib.p.visible) return;
    av.root.updateMatrixWorld(true); _box.setFromObject(av.root); _box.getCenter(_c); _box.getSize(_s);
    const k = eob(clamp01(amount)) ; const hgt = (_s.y + 0.18) * (1 - melt);
    ib.m.scale.set((_s.x + 0.22) * k, Math.max(0.01, hgt * k), (_s.z + 0.22) * k);
    ib.m.position.set(_c.x, _box.min.y + hgt * k / 2 - 0.03, _c.z);
    ib.p.position.set(_c.x, _box.min.y + 0.02, _c.z); ib.p.scale.setScalar(0.3 + melt * 0.9);
  }

  // ---------- road trip: convertible ----------
  const car = new THREE.Group(); scene.add(car);
  const body = box(3.4, 0.6, 1.7, mat('#ef4444', 0.45, 0.2), 0.18); body.position.y = 0.55; car.add(body);
  const hood = box(1.0, 0.25, 1.6, mat('#dc2626', 0.45, 0.2), 0.1); hood.position.set(1.3, 0.92, 0); car.add(hood);
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.45), mat('#bfdbfe', 0.1, 0.2, { transparent: true, opacity: 0.5 })); wind.rotation.set(0, Math.PI / 2, 0.35); wind.position.set(0.75, 1.15, 0); car.add(wind);
  for (const sx of [-0.55, 0.45]) { const seat = box(0.5, 0.55, 1.5, mat('#f8fafc', 0.6), 0.1); seat.position.set(sx - 0.25, 1.0, 0); car.add(seat); }
  const wheels = [];
  for (const [wx, wz] of [[-1.1, 0.85], [-1.1, -0.85], [1.1, 0.85], [1.1, -0.85]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 18), mat('#111827', 0.7)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.34, wz); car.add(w); wheels.push(w); }
  // traffic cars (seg 6)
  const tcars = ['#3b82f6', '#facc15'].map((c) => { const g = new THREE.Group(); const b = box(2.4, 0.9, 1.3, mat(c, 0.45, 0.2), 0.18); b.position.y = 0.65; g.add(b); const top = box(1.3, 0.55, 1.2, mat('#e2e8f0', 0.3), 0.12); top.position.set(-0.1, 1.3, 0); g.add(top); for (const [wx, wz] of [[-0.75, 0.62], [-0.75, -0.62], [0.75, 0.62], [0.75, -0.62]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16), mat('#111827')); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.28, wz); g.add(w); } scene.add(g); return g; });

  // ---------- classroom ----------
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 9), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.9, side: THREE.BackSide })); add(room, CX, 2, -1);
  add(box(9.9, 0.05, 8.9, new THREE.MeshStandardMaterial({ map: studs('#b45309', '#c2691b', [7, 6]), roughness: 0.9 }), 0.01), CX, 0.025, -1);
  const board = add(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.8), new THREE.MeshStandardMaterial({ map: canvasTex(840, 360, (g, w, h) => { g.fillStyle = '#14532d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a16207'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.fillStyle = '#f8fafc'; g.font = '700 96px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('HISTORY', w / 2, 140); g.font = '600 72px Fredoka, sans-serif'; g.fillText('1492 . 1776 . 1969', w / 2, 260); }), roughness: 0.9 })), CX, 2.1, -5.45);
  const tdesk = add(box(1.8, 0.9, 0.8, mat('#92400e', 0.7), 0.05), CX + 1.7, 0.45, -3.6);
  const desks = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const d = add(box(1.0, 0.75, 0.6, mat('#d97706', 0.7), 0.04), CX - 1.0 + c * 2.0, 0.38, -1.0 + r * 1.7); desks.push(d); }
  const door = add(box(1.2, 2.3, 0.1, mat('#1d4ed8', 0.6), 0.04), CX + 4.92, 1.15, -0.5); door.rotation.y = Math.PI / 2;

  // ---------- police station (night) + intersection ----------
  const st = new THREE.Group(); add(st, PX, 0, -4.2);
  const sb = box(7, 3.6, 3.6, mat('#e2e8f0', 0.75), 0.15); sb.position.y = 1.8; st.add(sb);
  const ss = sign('POLICE', 2.8, 0.75, '#1e3a8a', '#ffffff', '#ffffff', 0.6); ss.position.set(0, 2.95, 1.83); st.add(ss);
  const sdoor = box(1.3, 2.1, 0.12, mat('#1e3a8a', 0.5), 0.04); sdoor.position.set(0, 1.05, 1.82); st.add(sdoor);
  for (const wx of [-2.4, 2.4]) { const p = box(1.3, 1.0, 0.1, mat('#fde68a', 0.3, 0, { emissive: '#fcd34d', emissiveIntensity: 0.8 }), 0.03); p.position.set(wx, 1.8, 1.83); st.add(p); }
  const beacon = box(0.4, 0.3, 0.4, mat('#3b82f6', 0.3, 0, { emissive: '#3b82f6', emissiveIntensity: 1.5 }), 0.08); beacon.position.set(0, 3.75, 1.2); st.add(beacon);
  const chair = add(box(0.7, 0.5, 0.7, mat('#475569', 0.6), 0.05), PX - 1.8, 0.25, -1.6);
  const porchLight = new THREE.PointLight('#ffe7b0', 0, 10, 1.1); add(porchLight, PX - 1.2, 2.6, -1.0);
  const lamp = new THREE.PointLight('#bfdbfe', 0, 10, 1.1); add(lamp, PX + 4, 3, ROADZ);

  // ---------- square: bus stop, podium, grandma bench ----------
  add(box(14, 0.08, 9, new THREE.MeshStandardMaterial({ map: studs('#cbd5e1', '#dbe3ec', [10, 7]), roughness: 0.9 }), 0.02), QX, 0.04, -1.5);
  const busSign = add(sign('BUS STOP', 1.2, 0.45, '#0ea5e9', '#ffffff', '#ffffff', 0.4), QX - 3.9, 2.3, -1.4);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), mat('#475569')), QX - 3.9, 1.15, -1.45);
  const bench = (x, z) => { const g = new THREE.Group(); const s1 = box(1.6, 0.1, 0.5, mat('#b45309'), 0.03); s1.position.y = 0.45; g.add(s1); const bk = box(1.6, 0.5, 0.08, mat('#b45309'), 0.03); bk.position.set(0, 0.75, -0.22); g.add(bk); for (const sx of [-0.7, 0.7]) { const l = box(0.08, 0.45, 0.45, mat('#334155'), 0.02); l.position.set(sx, 0.22, 0); g.add(l); } return add(g, x, 0.08, z); };
  bench(QX + 3.0, -1.2);
  const hiredSign = sign('OFFICIAL UNFREEZER', 4.0, 0.8, '#7dd3fc', '#0c4a6e', '#0c4a6e', 0.45); hiredSign.visible = false; add(hiredSign, QX, 3.3, -3.2);
  const fountain = add(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.5, 24), mat('#cbd5e1', 0.6)), QX, 0.25, -4.6);
  // joke stars burst (seg 10/11)
  const ha = []; for (let i = 0; i < 3; i++) { const s = sign('HA!', 0.7, 0.35, '#fde047', '#b91c1c', '#111827', 0.5); s.visible = false; scene.add(s); ha.push(s); }

  // ---------- cast ----------
  const A = (spec, name) => { const a = avatarKit.createAvatar({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...spec }, { name }); scene.add(a.root); a.tint = tintable(a.root); a.ice = makeIce(); return a; };
  const me = A({ shirt: '#dc2626', shirtStyle: 'tee', hair: 'spiky', hairColor: '#1f2937', pants: '#1e3a8a', height: 0.94 }, 'me');
  const busKid = A({ shirt: '#a855f7', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#fff', hat: 'beanie', hatColor: '#facc15', height: 0.95 }, 'busKid');
  const dad = A({ shirt: '#2563eb', shirtStyle: 'plaid', longSleeve: true, hair: 'short', hairColor: '#3f2a1d', sunglasses: true, height: 1.02 }, 'dad');
  const sis = A({ shirt: '#f472b6', shirtStyle: 'tee', hair: 'pigtails', hairColor: '#3f2a1d', height: 0.82 }, 'sis');
  const teacher = A({ shirt: '#78350f', shirtStyle: 'sweater', longSleeve: true, hair: 'parted', hairColor: '#6b7280', glasses: '#334155', mustache: '#6b7280', pants: '#44403c', height: 1.02 }, 'teacher');
  const students = [{ shirt: '#22c55e', hair: 'afro', hairColor: '#1c1917', skin: '#8d5534' }, { shirt: '#f59e0b', hair: 'bob', hairColor: '#111827' }, { shirt: '#06b6d4', hat: 'cap', hatColor: '#ef4444' }, { shirt: '#e11d48', hair: 'ponytail', hairColor: '#e9c46a' }].map((s, i) => A({ shirtStyle: 'tee', height: 0.9, ...s }, 'stu' + i));
  const chief = A({ shirt: '#1e3a8a', shirtStyle: 'tee', hat: 'police', hatColor: '#1e3a8a', mustache: '#3f2a1d', pants: '#1e293b', height: 1.05, skin: '#e5b887' }, 'chief');
  chief.rig.scale.x *= 1.15;
  const mayor = A({ shirt: '#111827', shirtStyle: 'tee', hat: 'tophat', hatColor: '#111827', mustache: '#9ca3af', pants: '#111827', height: 1.02 }, 'mayor');
  const granny = A({ shirt: '#a78bfa', shirtStyle: 'sweater', longSleeve: true, hair: 'buns', hairColor: '#e5e7eb', glasses: '#475569', pants: '#6b7280', height: 0.88, skin: '#f2c9a0' }, 'granny');
  const fans = [{ shirt: '#3b82f6', hat: 'cap', hatColor: '#111827' }, { shirt: '#f97316', hair: 'spiky', hairColor: '#111827', skin: '#c68642' }, { shirt: '#14b8a6', hair: 'long', hairColor: '#5b3a29' }].map((s, i) => A({ shirtStyle: 'hoodie', longSleeve: true, height: 0.94, ...s }, 'f' + i));
  const FANPOS = [[-1.3, -0.3], [1.3, -0.3], [-2.2, -1.2]];
  const sit = (a) => { a.joints.hips.position.y = 1.15; a.joints.leftLeg.rotation.x = -1.5; a.joints.rightLeg.rotation.x = -1.5; };

  // ---------- freeze moments ----------
  const T = (i, d = 0) => S(i).t0 + d;
  const tBus = wordEnd(/^bored/i, 0, T(0, 1.7));
  const tSis = wordEnd(/^said/i, 1, T(1, 1.1)) + 0.05;
  const tTea = wordEnd(/^said/i, 3, T(3, 1.2)) + 0.05;
  const tChief = wordEnd(/^said/i, 5, T(5, 1.1)) + 0.05;
  const melts = [T(10, 0.25), T(10, 0.8), T(10, 1.35)];

  // ---------- shots ----------
  const SHOTS = []; const L = (a, b) => (u, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  const shot = (t0, t1, pos, look, fov = 42) => SHOTS.push({ t0, t1, pos, look, fov });
  const carX = (t) => RX + (t - T(1)) * 4.2;
  shot(0, T(1), L([QX - 3.3, 1.5, 3.4], [QX - 3.35, 1.5, 2.9]), [QX - 3.6, 1.25, -0.9], 42);
  shot(T(1), T(3), (u, e, t) => [carX(t) + 3.4, 1.75, ROADZ + 3.6], (t) => [carX(t) - 0.2, 1.05, ROADZ], 44);
  shot(T(3), T(4), L([CX + 2.9, 1.65, 0.4], [CX + 2.7, 1.6, 0.0]), [CX + 0.4, 1.4, -4.3], 44);
  shot(T(4), T(5), L([CX - 0.2, 2.2, 3.4], [CX - 0.2, 2.0, 2.8]), [CX + 0.4, 1.0, -2.0], 48);
  shot(T(5), T(6), L([PX - 0.9, 1.5, 2.9], [PX - 1.0, 1.45, 2.4]), [PX - 1.8, 1.05, -1.4], 44);
  shot(T(6), T(7), L([PX + 4.6, 2.4, ROADZ + 6.8], [PX + 4.3, 2.1, ROADZ + 5.8]), [PX + 4.0, 1.2, ROADZ], 46);
  shot(T(7), T(8), L([QX + 0.2, 1.72, 2.5], [QX + 0.15, 1.7, 2.1]), [QX, 1.55, -0.9], 40);
  shot(T(8), T(9), L([QX + 0.4, 1.9, 5.6], [QX + 0.3, 1.8, 4.9]), [QX, 1.25, -0.3], 46);
  shot(T(9), T(10), L([QX + 0.6, 2.2, 6.4], [QX + 0.5, 2.1, 5.6]), [QX, 1.7, -1.6], 46);
  shot(T(10), T(11), L([QX + 0.3, 1.8, 5.6], [QX + 0.3, 1.7, 4.9]), [QX, 1.1, 0.0], 46);
  shot(T(11), T(12), L([QX + 1.5, 1.4, 3.4], [QX + 1.6, 1.38, 2.9]), [QX + 2.6, 1.0, -1.0], 44);
  shot(T(12), D + 1, L([QX + 3.0, 1.2, 1.9], [QX + 3.0, 1.18, 1.45]), [QX + 3.0, 1.12, -1.15], 40);

  const everyone = [me, busKid, dad, sis, teacher, ...students, chief, mayor, granny, ...fans];
  return {
    scene, camera,
    update(t) {
      const si = segAt(t);
      const night = si === 5;
      const indoor = si === 3 || si === 4;
      scene.background.set(night ? '#16204a' : '#7ec8ff'); scene.fog.color.set(night ? '#1e2a5a' : '#bfe6ff'); scene.fog.near = night ? 14 : 25;
      hemi.color.set(night ? '#8ea2ff' : '#f4fbff'); hemi.intensity = night ? 0.75 : 1.2; sun.intensity = night ? 0.6 : 1.6; sun.color.set(night ? '#b9c6ff' : '#fff6e5');
      stars.visible = night; porchLight.intensity = night ? 10 : 0; lamp.intensity = night ? 6 : 0;
      beacon.material.emissive.set(Math.floor(t * 4) % 2 ? '#3b82f6' : '#ef4444');
      const ax = si === 0 || si >= 7 ? QX : si <= 2 ? carX(t) : indoor ? CX : PX;
      sun.position.set(ax + 8, 16, 10); sun.target.position.set(ax, 0, 0);
      for (let i = 0; i < clouds.length; i++) clouds[i].position.x = clouds[i].userData.x + Math.sin(t * 0.15 + i) * 1.2;

      everyone.forEach((a, i) => { a.resetPose(); a.applyIdleBreathing(t, i * 1.37); a.root.rotation.set(0, 0, 0); a.root.position.set(999, 0, 0); });
      everyone.forEach((a) => { a.tint.set(0); a.ice.m.visible = false; a.ice.p.visible = false; });
      hiredSign.visible = false; ha.forEach((h) => (h.visible = false));

      // 0: bus-stop kid stretches, says it, freezes
      if (si === 0) {
        busKid.root.position.set(QX - 3.6, 0.08, -0.9); busKid.root.rotation.y = 0.25;
        const tt = Math.min(t, tBus);
        busKid.joints.leftArm.rotation.set(-2.9, 0, 0.25); busKid.joints.rightArm.rotation.set(-2.9, 0, -0.25); busKid.joints.torso.rotation.x = -0.12 + Math.sin(tt * 2) * 0.03;
        busKid.setFace(t < tBus ? (speaking(t) ? 'talk' : 'sleep') : 'shock');
        if (t >= tBus) { busKid.applyIdleBreathing(0, 0); ice(busKid, busKid.ice, seg(t, tBus, tBus + 0.25)); }
      }
      // 1-2: road trip, sister freezes in the back seat
      if (si === 1 || si === 2) {
        const cx = carX(t); car.position.set(cx, 0, ROADZ); car.rotation.y = 0; wheels.forEach((w) => (w.rotation.y = -t * 12));
        const seat = (a, ox, oz) => { a.root.position.set(cx + ox, 0.62, ROADZ + oz); a.root.rotation.y = Math.PI / 2; sit(a); };
        seat(dad, 0.35, -0.38); seat(me, 0.35, 0.38); seat(sis, -0.65, 0.2);
        dad.joints.rightArm.rotation.set(-1.3, 0, 0.15); dad.joints.leftArm.rotation.set(-1.3, 0, -0.15); dad.setFace(si === 2 ? 'deadpan' : 'neutral');
        me.setFace(si === 2 ? 'deadpan' : 'neutral'); me.joints.head.rotation.y = si === 2 ? -0.9 : 0;
        if (t < tSis) { sis.setFace(speaking(t) ? 'talk' : 'blank'); sis.joints.head.rotation.z = 0.25; sis.joints.leftArm.rotation.set(-0.4, 0, 0.5); }
        else { sis.joints.head.rotation.z = 0.25; sis.joints.leftArm.rotation.set(-0.4, 0, 0.5); sis.setFace('blank'); sis.applyIdleBreathing(0, 0); ice(sis, sis.ice, seg(t, tSis, tSis + 0.25)); }
      } else car.position.set(999, 0, 0);
      // 3-4: history teacher freezes mid-sentence; class leaves
      if (si === 3 || si === 4) {
        teacher.root.position.set(CX + 0.4, 0.05, -4.3); teacher.root.rotation.y = 0.2;
        const tt = Math.min(t, tTea);
        teacher.joints.rightArm.rotation.set(-1.9, 0.4, -0.3); teacher.joints.leftArm.rotation.set(-0.8, 0, 0.3 + Math.sin(tt * 4) * 0.1);
        teacher.setFace(t < tTea ? (speaking(t) ? 'talk' : 'neutral') : 'blank');
        if (t >= tTea) ice(teacher, teacher.ice, seg(t, tTea, tTea + 0.25));
        students.forEach((s, i) => {
          const r = Math.floor(i / 2), c = i % 2; const sx = CX - 1.0 + c * 2.0, sz = -1.0 + r * 1.7 + 0.55;
          if (si === 3) { s.root.position.set(sx, 0.05, sz); s.root.rotation.y = Math.PI; sit(s); s.root.position.y = 0.22; s.setFace(t > tTea ? 'shock' : 'sleep'); }
          else { const w = s.walkAlongPath(t, T(4, 0.1 + i * 0.12), T(4, 1.6 + i * 0.12), [sx, sz], [CX + 4.2, -0.5 + (i - 1.5) * 0.4], { groundY: 0.05, amplitude: 0.7 }); s.joints.leftArm.rotation.set(-2.8, 0, 0.3); s.joints.rightArm.rotation.set(-2.8, 0, -0.3); s.setFace('joy'); void w; }
        });
      }
      // 5: chief on his chair at night, says it, freezes
      if (si === 5) {
        chief.root.position.set(PX - 1.8, 0.28, -1.4); chief.root.rotation.y = 0.25; sit(chief);
        chief.joints.leftArm.rotation.set(-2.6, 0, 0.3); chief.joints.rightArm.rotation.set(-0.6, 0, -0.4); chief.joints.head.rotation.x = -0.15;
        chief.setFace(t < tChief ? (speaking(t) ? 'talk' : 'sleep') : 'blank');
        if (t >= tChief) ice(chief, chief.ice, seg(t, tChief, tChief + 0.25));
      }
      // 6: ice statue directing traffic in the intersection, cars pass
      if (si === 6) {
        chief.root.position.set(PX + 4, 0.05, ROADZ); chief.root.rotation.y = 0.5;
        chief.joints.rightArm.rotation.set(-1.57, 0, -1.4); chief.joints.leftArm.rotation.set(-2.8, 0, 0.2); chief.setFace('blank');
        ice(chief, chief.ice, 1);
        const u = t - T(6);
        tcars[0].position.set(PX - 8 + u * 7, 0, ROADZ - 0.9); tcars[0].rotation.y = 0;
        tcars[1].position.set(PX + 4 + 0.9, 0, ROADZ - 12 + u * 6); tcars[1].rotation.y = -Math.PI / 2;
      } else tcars.forEach((c) => c.position.set(999, 0, 0));
      // 7-12: the square
      if (si >= 7) {
        me.root.position.set(QX, 0.08, -0.9); me.root.rotation.y = 0;
        if (si === 7) { me.setFace('smug'); me.joints.leftArm.rotation.set(-0.3, 0, 0.45); me.joints.rightArm.rotation.set(-0.3, 0, -0.45); }
        if (si === 8) {
          me.joints.leftArm.rotation.set(-2.9, 0, 0.5); me.joints.rightArm.rotation.set(-2.9, 0, -0.5); me.setFace(speaking(t) ? 'talk' : 'grin'); me.root.rotation.y = Math.sin(t * 3) * 0.3;
          fans.forEach((f, i) => { const [x, z] = FANPOS[i]; f.root.position.set(QX + x * 1.3, 0.08, z + 1.6); f.root.rotation.y = Math.PI + (x > 0 ? 0.4 : x < 0 ? -0.4 : 0); f.joints.leftArm.rotation.set(-2.6, 0, 0.3); f.joints.rightArm.rotation.set(-2.6, 0, -0.3); f.setFace('shock'); ice(f, f.ice, 1); });
        }
        if (si === 9) {
          hiredSign.visible = true; hiredSign.scale.setScalar(Math.max(0.01, eob(seg(t, T(9, 0.2), T(9, 0.6)))));
          mayor.root.position.set(QX + 1.2, 0.08, -0.5); mayor.root.rotation.y = -1.1; mayor.joints.rightArm.rotation.set(-1.5, 0, 0); mayor.setFace('happy');
          me.root.rotation.y = 0.6; me.joints.rightArm.rotation.set(-1.5, 0, 0); me.setFace('grin');
        }
        if (si === 10) {
          hiredSign.visible = true;
          me.root.rotation.y = 0; me.setFace(speaking(t) ? 'talk' : 'grin'); me.joints.rightArm.rotation.set(-1.8 + Math.sin(t * 8) * 0.3, 0, -0.4); me.joints.leftArm.rotation.set(-1.2, 0, 0.5);
          fans.forEach((f, i) => {
            const [x, z] = FANPOS[i]; f.root.position.set(QX + x * 1.3, 0.08, z + 1.6); f.root.rotation.y = Math.PI + (x > 0 ? 0.4 : x < 0 ? -0.4 : 0);
            const mu = seg(t, melts[i], melts[i] + 0.55);
            if (mu < 0.5) { f.joints.leftArm.rotation.set(-2.6, 0, 0.3); f.joints.rightArm.rotation.set(-2.6, 0, -0.3); f.setFace('shock'); }
            else { f.joints.torso.rotation.x = 0.2 + Math.abs(Math.sin(t * 10 + i)) * 0.12; f.joints.leftArm.rotation.set(-0.6, 0, 0.7); f.joints.rightArm.rotation.set(-0.6, 0, -0.7); f.setFace(i % 2 ? 'joy' : 'grin'); }
            ice(f, f.ice, 1, mu);
            if (mu > 0.4 && mu < 1) { ha[i].visible = true; ha[i].position.set(QX + x * 1.3, 2.35 + (mu - 0.4) * 0.8, z + 1.6); ha[i].lookAt(camera.position); ha[i].scale.setScalar(eob(seg(mu, 0.4, 0.6))); }
          });
        }
        if (si >= 11) { // grandma on the bench: looks frozen, isn't
          granny.root.position.set(QX + 3.0, 0.3, -1.25); granny.root.rotation.y = 0; sit(granny);
          granny.joints.leftArm.rotation.set(-0.9, 0, 0.1); granny.joints.rightArm.rotation.set(-0.9, 0, -0.1); granny.setFace('deadpan'); granny.applyIdleBreathing(0, 0);
          me.root.position.set(QX + 1.9, 0.08, -0.2); me.root.rotation.y = 2.3;
          if (si === 11) { me.setFace(speaking(t) ? 'talk' : 'grin'); me.joints.rightArm.rotation.set(-1.9 + Math.sin(t * 8) * 0.3, 0, -0.3); }
          else {
            const mid = T(12, (S(12).t1 - S(12).t0) * 0.45);
            granny.joints.head.rotation.y = t > mid ? -0.6 * seg(t, mid, mid + 0.3) : 0; // slowly side-eyes me
            me.setFace(t > mid ? 'sad' : 'confused'); me.joints.rightArm.rotation.set(-0.3, 0, -0.1);
          }
        }
      }

      // camera
      const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
      const u = seg(t, sh.t0, sh.t1), e = eio(u);
      const pos = sh.pos(u, e, t); const look = typeof sh.look === 'function' ? sh.look(t) : sh.look;
      camera.position.set(pos[0] + Math.sin(t * 1.7) * 0.012, pos[1] + Math.cos(t * 2.1) * 0.009, pos[2]);
      camera.fov = sh.fov; camera.updateProjectionMatrix(); camera.lookAt(look[0], look[1], look[2]);
    },
  };
}
