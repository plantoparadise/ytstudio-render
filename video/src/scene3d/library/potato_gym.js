// "In this town, if you skip the gym, you turn into a potato... except me" (13-line rule format + huss)
// segs: 0 rule (guy skips gym -> potato), 1 dad skipped leg day, 2 dad potato w/ mustache, 3 coach skipped for TV,
// 4 coach = sack, team carries it, 5 mayor skipped a year, 6 town hall -> fry stand, 7 except me, 8 never skip,
// 9 HUSS2 push-ups, 10 official trainer, 11 whole town trains, 12 HUSS1 jumping jacks, 13 stayed in bed, 14 twist: I'm a potato
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const D = duration;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 240);
  const N = 15;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 2.4, t1: i * 2.4 + 2.4, hits: [[i * 2.4 + 0.1, 0], [i * 2.4 + 0.4, 0], [i * 2.4 + 0.7, 0], [i * 2.4 + 1.1, 0], [i * 2.4 + 1.4, 0], [i * 2.4 + 1.7, 0]] }));
  const S = (i) => SEG[i];
  const T = (i, d = 0) => S(i).t0 + d;
  const segAt = (t) => { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; };
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb, end = false) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][end ? 1 : 0]; return fb; };
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };
  const hits = (i) => S(i).hits || [];
  const pulse = (t, list, len = 0.26) => { for (const [a] of list) if (t >= a && t < a + len) return Math.sin(((t - a) / len) * Math.PI); return 0; };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  let seed = 33; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const mat = (hex, r = 0.8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
  const box = (w, h, d, m, r = 0.06) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };
  const add = (o, x, y, z, parent = scene) => { o.position.set(x, y, z); parent.add(o); return o; };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const studs = (base, hi, rep) => canvasTex(128, 128, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 32 + 16, cy = y * 32 + 16; g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.arc(cx + 1.5, cy + 2, 9, 0, 7); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); } }, rep);
  const sign = (text, w, h, bg, fg, border = '#111827', em = 0.3) => { const tex = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = border; g.lineWidth = 26; g.strokeRect(13, 13, cw - 26, ch - 26); g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + 6, cw - 80); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: em, side: THREE.DoubleSide })); };

  // ---------- potato maker ----------
  const potFace = {};
  const potFaceTex = (kind) => potFace[kind] || (potFace[kind] = canvasTex(256, 256, (g, w) => {
    g.clearRect(0, 0, w, w); g.fillStyle = '#1f1308';
    const eye = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.3, 0, 7); g.fill(); g.fillStyle = '#1f1308'; };
    if (kind === 'sleep') { g.lineWidth = 10; g.strokeStyle = '#1f1308'; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 110, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } }
    else { eye(88, 108, kind === 'shock' ? 24 : 18); eye(168, 108, kind === 'shock' ? 24 : 18); }
    g.lineWidth = 10; g.strokeStyle = '#1f1308'; g.beginPath();
    if (kind === 'shock') { g.ellipse(128, 178, 22, 28, 0, 0, 7); g.fill(); }
    else if (kind === 'sad') { g.arc(128, 196, 34, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else if (kind === 'sleep') { g.arc(128, 166, 18, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
    else { g.moveTo(98, 176); g.lineTo(158, 176); g.stroke(); }
  }));
  const potMat = mat('#c08a4c', 0.95);
  function potato(size = 1, extra = {}) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), potMat); b.scale.set(1, 0.78, 0.82); b.position.y = 0.33; b.castShadow = true; g.add(b);
    for (let i = 0; i < 9; i++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), mat('#8a5a2b')); const a = rnd() * Math.PI * 2, e = (rnd() - 0.5) * 1.6; sp.position.set(Math.cos(a) * Math.cos(e) * 0.41, 0.33 + Math.sin(e) * 0.32, Math.sin(a) * Math.cos(e) * 0.34); if (sp.position.z > 0.12 && Math.abs(sp.position.x) < 0.25) continue; g.add(sp); }
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: potFaceTex('neutral'), transparent: true, depthWrite: false })); face.position.set(0, 0.36, 0.345); g.add(face);
    g.userData.face = face; g.userData.setFace = (k) => { face.material.map = potFaceTex(k); face.material.needsUpdate = true; };
    if (extra.mustache) { const m = box(0.26, 0.06, 0.06, mat('#2b1a10'), 0.02); m.position.set(0, 0.29, 0.36); g.add(m); }
    if (extra.headband) { const hb = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 8, 24), mat(extra.headband)); hb.rotation.x = Math.PI / 2; hb.position.y = 0.52; hb.scale.set(1.05, 0.9, 1); g.add(hb); }
    if (extra.tophat) { const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 16), mat('#111827')); hat.position.y = 0.75; g.add(hat); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 18), mat('#111827')); brim.position.y = 0.6; g.add(brim); }
    if (extra.shirt) { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.4, 0.22, 20, 1, true), mat(extra.shirt, 0.8, 0, { side: THREE.DoubleSide })); sh.position.y = 0.16; g.add(sh); }
    g.scale.setScalar(size); g.visible = false; scene.add(g); return g;
  }
  // poof cloud
  const poofs = [];
  const makePoof = () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat('#f8fafc', 0.95)); g.add(s); } g.visible = false; scene.add(g); poofs.push(g); return g; };
  const poofAt = (p, x, y, z, t0, t, size = 1) => { const u = seg(t, t0 - 0.05, t0 + 0.5); p.visible = u > 0 && u < 1; if (!p.visible) return; p.position.set(x, y, z); p.children.forEach((s, i) => { const a = (i / 9) * Math.PI * 2; const r = (0.25 + u * 0.7) * size; s.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.25 * size + u * 0.2, Math.sin(a) * r * 0.6); s.scale.setScalar(Math.max(0.05, (1 - u) * 1.4 * size)); }); };
  // avatar -> potato swap
  function become(av, pot, tp, t, at, yaw = 0, size = 1, pf) {
    const u = seg(t, tp - 0.08, tp + 0.08);
    av.root.scale.setScalar(Math.max(0.001, 1 - u)); if (u >= 1) av.root.position.set(999, 0, 0);
    pot.visible = t >= tp; if (pot.visible) { pot.position.set(at[0], at[1], at[2]); pot.rotation.y = yaw; pot.scale.setScalar(size * Math.max(0.01, eob(seg(t, tp, tp + 0.35)))); }
    if (pf) poofAt(pf, at[0], at[1] + 0.5 * size, at[2], tp, t, size);
  }

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#f4fbff', '#58b368', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e5', 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  scene.background = new THREE.Color('#7ec8ff'); scene.fog = new THREE.Fog('#bfe6ff', 25, 95);
  const LX = -40, FX = -22, HX = -4, GX = 14, QX = 32, BX = 52; // living room, field, town hall, gym, park, bedroom

  // ---------- world (trees only far behind the action, never at z > -7) ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 200), new THREE.MeshStandardMaterial({ map: studs('#4caf50', '#5cc062', [235, 147]), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.x = 5; scene.add(ground);
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (x, z, s = 1) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.4 * s, 10), mat('#8b5a2b')); tr.position.y = 0.7 * s; tr.castShadow = true; g.add(tr); for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 14, 12), leafMats[Math.floor(rnd() * 3)]); p.position.set(cx * s, cy * s, cz * s); p.castShadow = true; g.add(p); } return add(g, x, 0, z); };
  for (let x = -30; x < 45; x += 6) tree(x + rnd() * 2, -9 - rnd() * 3, 1.1 + rnd() * 0.4);
  for (const [x, z, r] of [[-40, -55, 18], [0, -60, 22], [40, -55, 18], [70, -58, 20]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), mat('#3fa34d', 0.95)); h.position.set(x, -r * 0.45, z); h.scale.set(1.6, 0.8, 1); scene.add(h); }
  const clouds = []; const cloudMat = mat('#ffffff', 0.95);
  for (let i = 0; i < 18; i++) { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 0, 0, 1.3], [-1.1, -0.25, 0.2, 0.95], [1.2, -0.2, -0.1, 1.0], [0.4, 0.5, 0, 0.8]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat); s.position.set(x, y, z); g.add(s); } add(g, -30 + i * 6, 12 + (i % 3) * 2.2, -26 - (i % 2) * 8); g.userData.x = g.position.x; clouds.push(g); }
  const room = (x, wall, floorA, floorB) => { add(new THREE.Mesh(new THREE.BoxGeometry(9, 4, 9), new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9, side: THREE.BackSide })), x, 2, -1); add(box(8.9, 0.05, 8.9, new THREE.MeshStandardMaterial({ map: studs(floorA, floorB, [7, 7]), roughness: 0.9 }), 0.01), x, 0.025, -1); };

  // living room: couch + TV
  room(LX, '#e0e7ff', '#a16207', '#b7791f');
  const couch = new THREE.Group(); const cm = mat('#7c3aed', 0.85);
  const cs = box(2.4, 0.45, 0.9, cm, 0.12); cs.position.y = 0.35; couch.add(cs); const cb = box(2.4, 0.8, 0.3, cm, 0.12); cb.position.set(0, 0.75, -0.35); couch.add(cb);
  for (const sx of [-1.2, 1.2]) { const arm = box(0.25, 0.65, 0.9, cm, 0.1); arm.position.set(sx, 0.45, 0); couch.add(arm); }
  add(couch, LX, 0, -2.9);
  const tv = new THREE.Group(); const tvb = box(1.4, 0.85, 0.1, mat('#111827', 0.4), 0.04); tvb.position.y = 1.15; tv.add(tvb); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.72), mat('#60a5fa', 0.4, 0, { emissive: '#60a5fa', emissiveIntensity: 0.9 })); scr.position.set(0, 1.15, 0.06); tv.add(scr); const stand = box(1.0, 0.7, 0.45, mat('#78350f'), 0.04); stand.position.y = 0.35; tv.add(stand);
  add(tv, LX + 2.6, 0, -0.4); tv.rotation.y = -2.2;
  const legSign = add(sign('LEG DAY', 1.4, 0.45, '#ef4444', '#ffffff', '#ffffff', 0.4), LX - 2.4, 2.3, -5.4);
  const dumb = add(box(0.6, 0.15, 0.15, mat('#374151', 0.4, 0.6), 0.05), LX - 1.6, 0.1, -1.0);

  // field: bench + TV cart + team
  const field = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshStandardMaterial({ map: canvasTex(256, 220, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3aa84a' : '#45b955'; g.fillRect((i * w) / 8, 0, w / 8, h); } g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }), roughness: 0.9 }));
  field.rotation.x = -Math.PI / 2; field.position.set(FX, 0.015, -1.5); scene.add(field);
  const bench = new THREE.Group(); const bs = box(2.0, 0.1, 0.5, mat('#b45309'), 0.03); bs.position.y = 0.45; bench.add(bs); for (const sx of [-0.85, 0.85]) { const l = box(0.08, 0.45, 0.45, mat('#334155'), 0.02); l.position.set(sx, 0.22, 0); bench.add(l); } add(bench, FX - 0.6, 0, -1.6);
  const cart = new THREE.Group(); const ctv = box(0.9, 0.6, 0.12, mat('#111827', 0.4), 0.04); ctv.position.y = 1.05; cart.add(ctv); const cscr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), mat('#86efac', 0.4, 0, { emissive: '#86efac', emissiveIntensity: 0.8 })); cscr.position.set(0, 1.05, -0.07); cscr.rotation.y = Math.PI; cart.add(cscr); const cst = box(0.7, 0.7, 0.5, mat('#64748b'), 0.04); cst.position.y = 0.35; cart.add(cst);
  add(cart, FX - 0.6, 0, -0.1);
  const goal = new THREE.Group(); for (const sx of [-1.4, 1.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), mat('#fff')); p.position.set(sx, 0.8, 0); goal.add(p); } const gbar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.9, 8), mat('#fff')); gbar.rotation.z = Math.PI / 2; gbar.position.y = 1.6; goal.add(gbar); add(goal, FX + 2.5, 0, -6.0);
  const sack = new THREE.Group(); const sk = box(1.1, 0.75, 0.7, mat('#a47c4a', 0.95), 0.25); sk.position.y = 0.38; sack.add(sk); const tie = box(0.3, 0.14, 0.3, mat('#7c5a30'), 0.05); tie.position.y = 0.82; sack.add(tie);
  const sackLabel = sign('COACH', 0.7, 0.28, '#a47c4a', '#3f2a1d', '#3f2a1d', 0.1); sackLabel.position.set(0, 0.42, 0.36); sack.add(sackLabel);
  for (let i = 0; i < 3; i++) { const pp = potato(0.42); pp.visible = true; scene.remove(pp); pp.position.set(-0.25 + i * 0.25, 0.75, 0); sack.add(pp); }
  sack.visible = false; scene.add(sack);

  // town hall -> giant fry stand
  const hall = new THREE.Group(); add(hall, HX, 0, -4.6);
  const hb = box(7, 4.4, 3.6, mat('#f1f5f9', 0.75), 0.12); hb.position.y = 2.2; hall.add(hb);
  for (let i = -3; i <= 3; i += 2) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.6, 14), mat('#ffffff', 0.6)); c.position.set(i * 0.9, 1.8, 2.05); c.castShadow = true; hall.add(c); }
  const hs = sign('TOWN HALL', 3.0, 0.62, '#1e3a8a', '#facc15', '#facc15', 0.4); hs.position.set(0, 3.95, 1.83); hall.add(hs);
  const fries = new THREE.Group(); add(fries, HX, 0, -4.6);
  const fbox = box(6.4, 4.2, 3.4, mat('#dc2626', 0.6), 0.3); fbox.position.y = 2.1; fries.add(fbox);
  for (let i = 0; i < 16; i++) { const f = box(0.45, 2.6 + rnd() * 1.4, 0.45, mat('#facc15', 0.6), 0.08); f.position.set(-2.6 + (i % 8) * 0.75, 4.6 + rnd() * 0.5, -0.6 + Math.floor(i / 8) * 0.9); f.rotation.z = (rnd() - 0.5) * 0.3; fries.add(f); }
  const fs = sign('FRIES', 3.2, 1.0, '#facc15', '#dc2626', '#ffffff', 0.45); fs.position.set(0, 2.2, 1.72); fries.add(fs);
  fries.visible = false;
  const lounger = box(0.8, 0.35, 1.8, mat('#22d3ee', 0.6), 0.08); add(lounger, HX + 1.8, 0.18, -1.4); lounger.rotation.y = 0.3;
  const donuts = add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.06, 10, 18), mat('#f472b6', 0.5)), HX + 1.2, 0.45, -1.0); donuts.rotation.x = Math.PI / 2;

  // gym + park
  add(box(10, 0.1, 8, new THREE.MeshStandardMaterial({ map: studs('#374151', '#4b5563', [8, 6]), roughness: 0.9 }), 0.03), GX, 0.05, -1.5);
  const gymB = new THREE.Group(); add(gymB, GX, 0, -6.4); const gwall = box(9, 3.6, 0.6, mat('#475569', 0.8), 0.1); gwall.position.y = 1.8; gymB.add(gwall);
  const gsign = sign('IRON GYM', 3.2, 0.85, '#111827', '#facc15', '#facc15', 0.5); gsign.position.set(0, 2.7, 0.32); gymB.add(gsign);
  const gdoor = box(1.4, 2.2, 0.1, mat('#1d4ed8'), 0.04); gdoor.position.set(-2.4, 1.1, 0.33); gymB.add(gdoor);
  const mat2 = box(2.2, 0.05, 1.0, mat('#ef4444', 0.8), 0.02); add(mat2, GX - 1.0, 0.12, -0.6);
  add(box(16, 0.08, 9, new THREE.MeshStandardMaterial({ map: studs('#cbd5e1', '#dbe3ec', [11, 7]), roughness: 0.9 }), 0.02), QX, 0.04, -1.5);
  const podium = box(1.6, 0.45, 1.2, mat('#1d4ed8', 0.6), 0.06); add(podium, QX, 0.22, -3.0);
  const trainer = sign('OFFICIAL TRAINER', 4.0, 0.8, '#facc15', '#b91c1c', '#111827', 0.45); trainer.visible = false; add(trainer, QX, 3.9, -4.0);
  // bedroom
  room(BX, '#fde68a', '#94a3b8', '#a3b1c6');
  const bed = new THREE.Group(); const bf = box(1.3, 0.45, 2.4, mat('#78350f'), 0.06); bf.position.y = 0.22; bed.add(bf); const mattress = box(1.2, 0.2, 2.3, mat('#f8fafc'), 0.06); mattress.position.y = 0.52; bed.add(mattress); const pil = box(0.8, 0.16, 0.4, mat('#ffffff'), 0.08); pil.position.set(0, 0.7, -0.9); bed.add(pil); const head = box(1.3, 1.0, 0.12, mat('#78350f'), 0.04); head.position.set(0, 0.6, -1.2); bed.add(head);
  add(bed, BX, 0, -2.2);
  const blanket = box(1.25, 0.12, 1.5, mat('#dc2626', 0.9), 0.05); add(blanket, BX, 0.95, -1.45);
  const clock = new THREE.Group(); const ck = box(0.34, 0.28, 0.16, mat('#ef4444', 0.5), 0.06); clock.add(ck); const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(128, 80, (g, w, h) => { g.fillStyle = '#111827'; g.fillRect(0, 0, w, h); g.fillStyle = '#22c55e'; g.font = '700 50px monospace'; g.textAlign = 'center'; g.fillText('5:00', w / 2, 58); }) })); cf.position.z = 0.085; clock.add(cf);
  const nst = box(0.5, 0.55, 0.45, mat('#a16207'), 0.04); add(nst, BX + 1.05, 0.28, -2.9); add(clock, BX + 1.05, 0.7, -2.85);
  const zzz = sign('Z z z', 0.8, 0.35, '#ffffff', '#1e3a8a', '#ffffff', 0.4); zzz.visible = false; scene.add(zzz);

  // ---------- cast ----------
  const A = (spec, name) => { const a = avatarKit.createAvatar({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...spec }, { name }); scene.add(a.root); return a; };
  const me = A({ shirt: '#dc2626', shirtStyle: 'tee', hair: 'spiky', hairColor: '#1f2937', pants: '#1e3a8a', hat: 'headband', hatColor: '#facc15', height: 0.94 }, 'me');
  const guy = A({ shirt: '#f59e0b', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#fff', hat: 'cap', hatColor: '#2563eb', height: 1.0, skin: '#e5b887' }, 'guy');
  const dad = A({ shirt: '#64748b', shirtStyle: 'tee', hair: 'short', hairColor: '#2b1a10', mustache: '#2b1a10', pants: '#1e3a8a', height: 1.04 }, 'dad');
  const coach = A({ shirt: '#16a34a', shirtStyle: 'zip_hoodie', longSleeve: true, drawstrings: '#fff', hat: 'cap', hatColor: '#111827', pants: '#111827', height: 1.04, skin: '#c68642' }, 'coach');
  const team = [0, 1, 2].map((i) => A({ shirt: '#f97316', shirtStyle: 'tee', shorts: true, pants: '#111827', hair: ['spiky', 'afro', 'bob'][i], hairColor: ['#3f2a1d', '#1c1917', '#e9c46a'][i], skin: ['#f6d2aa', '#8d5534', '#f8d9b8'][i], height: 0.93 }, 'tm' + i));
  const mayor = A({ shirt: '#1f2937', shirtStyle: 'tee', hat: 'tophat', hatColor: '#111827', mustache: '#9ca3af', pants: '#111827', height: 1.02 }, 'mayor');
  mayor.rig.scale.x *= 1.25;
  const towns = [{ shirt: '#3b82f6', shirtStyle: 'hoodie', longSleeve: true, hat: 'beanie', hatColor: '#ef4444' }, { shirt: '#a855f7', shirtStyle: 'tee', hair: 'pigtails', hairColor: '#111827' }, { shirt: '#14b8a6', shirtStyle: 'plaid', longSleeve: true, hair: 'afro', hairColor: '#1c1917', skin: '#8d5534' }, { shirt: '#f43f5e', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#e9c46a' }, { shirt: '#64748b', shirtStyle: 'tee', hair: 'spiky', hairColor: '#111827', skin: '#c68642' }, { shirt: '#eab308', shirtStyle: 'stripes', accent: '#111827', hair: 'long', hairColor: '#5b3a29' }].map((s, i) => A({ ...s, height: 0.92 + (i % 3) * 0.04 }, 'tw' + i));
  const potGuy = potato(1.0), potDad = potato(1.0, { mustache: true }), potMayor = potato(1.5, { tophat: true }), potMe = potato(0.95, { headband: '#facc15', shirt: '#dc2626' });
  const pf = [makePoof(), makePoof(), makePoof(), makePoof()];
  const sit = (a) => { a.joints.hips.position.y = 1.15; a.joints.leftLeg.rotation.x = -1.5; a.joints.rightLeg.rotation.x = -1.5; };
  const all = [me, guy, dad, coach, mayor, ...team, ...towns];

  // ---------- key times ----------
  const tGuy = wordT(/^potato/i, 0, T(0, 2.6));
  const tDad = T(2, 0.1), tCoach = T(4, 0.1), tMayor = T(5, 1.6), tHall = T(6, 0.2), tMe = T(14, 0.15);
  const IR = (S(14).t1 - S(14).t0);

  // ---------- shots (distances from QA lessons: CU 3.2 m fov 40, full body 4.5 m fov 44) ----------
  const SHOTS = []; const L = (a, b) => (u, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  const shot = (t0, t1, pos, look, fov = 44) => SHOTS.push({ t0, t1, pos, look, fov });
  shot(0, T(1), L([GX - 0.6, 1.5, 4.4], [GX - 0.7, 1.45, 3.8]), [GX - 1.4, 1.0, -0.6], 46);
  shot(T(1), T(2), L([LX + 0.9, 1.6, 2.6], [LX + 0.7, 1.55, 2.1]), [LX, 1.0, -2.7], 44);
  shot(T(2), T(3), L([LX + 0.3, 1.0, -0.2], [LX + 0.25, 0.98, -0.55]), [LX, 0.85, -2.7], 42);
  shot(T(3), T(4), L([FX + 1.8, 1.5, 3.2], [FX + 1.5, 1.45, 2.7]), [FX - 0.6, 0.9, -1.6], 44);
  shot(T(4), T(5), L([FX + 0.6, 1.7, 5.6], [FX + 0.5, 1.6, 4.9]), [FX + 0.6, 0.9, -1.0], 46);
  shot(T(5), T(6), L([HX + 4.4, 1.8, 3.6], [HX + 4.1, 1.75, 3.1]), [HX + 1.8, 1.1, -1.4], 44);
  shot(T(6), T(7), L([HX + 0.8, 4.0, 11.5], [HX + 0.6, 3.2, 10.0]), [HX, 2.4, -3.6], 50);
  shot(T(7), T(8), L([GX + 0.2, 1.72, 3.6], [GX + 0.15, 1.7, 3.1]), [GX, 1.55, -0.2], 40);
  shot(T(8), T(9), L([GX + 1.6, 1.4, 4.4], [GX + 1.4, 1.4, 3.9]), [GX, 1.2, -0.2], 44);
  shot(T(9), T(10), [GX - 0.8, 1.1, 3.0], [GX - 1.0, 0.4, -0.6], 44); // HUSS push-ups (steady)
  shot(T(10), T(11), L([QX + 0.4, 3.3, 6.2], [QX + 0.3, 3.1, 5.5]), [QX, 1.9, -3.0], 44);
  shot(T(11), T(12), L([QX + 0.6, 3.0, 9.0], [QX + 0.4, 2.6, 8.0]), [QX, 1.3, -1.6], 48);
  shot(T(12), T(13), [QX + 0.3, 2.4, 8.2], [QX, 1.3, -1.6], 48); // HUSS jumping jacks (steady)
  shot(T(13), T(14), L([BX + 1.6, 2.4, 1.6], [BX + 1.3, 2.2, 1.1]), [BX, 0.7, -2.2], 44);
  shot(T(14), D + 1, L([BX + 0.2, 1.75, 0.6], [BX + 0.15, 1.6, 0.0]), [BX, 0.85, -2.2], 42);

  return {
    scene, camera,
    update(t) {
      const si = segAt(t);
      const areaX = [GX, LX, LX, FX, FX, HX, HX, GX, GX, GX, QX, QX, QX, BX, BX][si];
      sun.position.set(areaX + 8, 16, 10); sun.target.position.set(areaX, 0, -1);
      const indoor = si === 1 || si === 2 || si >= 13;
      scene.background.set(indoor ? '#fde68a' : si >= 11 && si <= 12 ? '#ffd2a8' : '#7ec8ff');
      for (let i = 0; i < clouds.length; i++) clouds[i].position.x = clouds[i].userData.x + Math.sin(t * 0.15 + i) * 1.2;
      all.forEach((a, i) => { a.resetPose(); a.applyIdleBreathing(t, i * 1.37); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); a.root.position.set(999, 0, 0); });
      [potGuy, potDad, potMayor, potMe].forEach((p) => (p.visible = false)); poofs.forEach((p) => (p.visible = false));
      sack.visible = false; fries.visible = false; hall.visible = true; trainer.visible = false; zzz.visible = false;

      // 0: guy walks past the gym door instead of going in -> potato
      if (si === 0) {
        guy.walkAlongPath(t, 0, tGuy - 0.1, [GX - 3.6, 0.2], [GX - 1.4, -0.4], { groundY: 0.1, endYaw: 0.4, amplitude: 0.5 });
        guy.setFace('smug'); guy.joints.head.rotation.y = -0.5;
        become(guy, potGuy, tGuy, t, [GX - 1.4, 0.1, -0.4], 0.4, 1, pf[0]); if (t > tGuy) potGuy.userData.setFace('shock');
      }
      // 1-2: dad on the couch, skipping leg day -> potato with mustache
      if (si === 1 || si === 2) {
        dad.root.position.set(LX, 0.25, -2.85); sit(dad); dad.joints.rightArm.rotation.set(-0.5, 0, -0.5); dad.joints.leftArm.rotation.set(-0.3, 0, 0.6); dad.joints.head.rotation.y = 0.5;
        dad.setFace(speaking(t) && si === 1 ? 'smug' : 'happy');
        become(dad, potDad, tDad, t, [LX, 0.55, -2.75], 0.2, 1.1, pf[1]); if (si === 2) potDad.userData.setFace(t > tDad + 0.6 ? 'sad' : 'shock');
      }
      // 3-4: coach on the bench watching TV; then a sack the team carries
      if (si === 3) {
        coach.root.position.set(FX - 0.6, 0.15, -1.6); sit(coach); coach.joints.rightArm.rotation.set(-0.9, 0, -0.4); coach.setFace('happy'); coach.joints.torso.rotation.x = -0.1;
        team.forEach((m, i) => { m.root.position.set(FX + 1.6 + i * 0.9, 0, -2.6 + (i % 2) * 0.5); m.root.rotation.y = -0.6; m.joints.leftArm.rotation.set(-1.2, 0, -0.6); m.joints.rightArm.rotation.set(-1.2, 0, 0.6); m.setFace('deadpan'); });
      }
      if (si === 4) {
        const tp = T(4, 0.1); const u = seg(t, T(4, 0.9), S(4).t1);
        if (t < tp + 0.9) { sack.visible = t >= tp; sack.position.set(FX - 0.6, 0.12, -1.6); sack.scale.setScalar(eob(seg(t, tp, tp + 0.35))); poofAt(pf[2], FX - 0.6, 0.6, -1.6, tp, t);
          team.forEach((m, i) => { m.root.position.set(FX + 1.6 + i * 0.9, 0, -2.6 + (i % 2) * 0.5); m.root.rotation.y = -0.6; m.setFace('shock'); }); }
        else { // two players carry it off, third follows
          const x0 = FX - 1.6 + u * 4.2;
          team[0].root.position.set(x0 - 0.55, 0, -1.2); team[1].root.position.set(x0 + 0.55, 0, -1.2); team[2].root.position.set(x0 - 1.6, 0, -0.6);
          team.forEach((m, i) => { m.root.rotation.y = Math.PI / 2; m.applyWalkCycle(t * 9 + i, 0.4); m.setFace('deadpan'); if (i < 2) { m.joints.leftArm.rotation.set(-0.9, 0, 0); m.joints.rightArm.rotation.set(-0.9, 0, 0); } });
          sack.visible = true; sack.scale.setScalar(1); sack.position.set(x0, 0.55, -1.2); sack.rotation.y = 0;
        }
      }
      // 5-6: mayor on a lounger -> giant potato; town hall becomes a fry stand
      if (si === 5 || si === 6) {
        if (t < tMayor) { mayor.root.position.set(HX + 1.8, 0.35, -1.5); mayor.root.rotation.y = 0.3; sit(mayor); mayor.joints.hips.position.y = 1.0; mayor.joints.rightArm.rotation.set(-1.4, 0, -0.2); mayor.setFace(speaking(t) ? 'smug' : 'happy'); }
        become(mayor, potMayor, tMayor, t, [HX + 1.8, 0.2, -1.4], 0.3, 1.5, pf[3]); if (t > tMayor) potMayor.userData.setFace(si === 6 ? 'shock' : 'neutral');
        if (si === 6) {
          const u = seg(t, tHall, tHall + 0.4);
          hall.visible = u < 0.5; hall.scale.set(1, Math.max(0.01, 1 - u * 2), 1);
          fries.visible = u >= 0.5; fries.scale.setScalar(Math.max(0.01, eob(seg(t, tHall + 0.2, tHall + 0.6))));
          poofAt(pf[0], HX, 2.2, -2.8, tHall, t, 4);
          towns.slice(0, 4).forEach((c, i) => { c.root.position.set(HX - 2.6 + i * 1.6, 0, 2.6 + (i % 2) * 0.6); c.root.rotation.y = Math.PI + (i - 1.5) * 0.15; c.joints.leftArm.rotation.set(-2.6, 0, -0.4); c.joints.rightArm.rotation.set(-2.6, 0, 0.4); c.setFace(i % 2 ? 'shock' : 'panic'); });
        }
      }
      // 7-9: gym. except me / never skip / HUSS push-ups
      if (si >= 7 && si <= 9) {
        me.root.position.set(GX, 0.1, -0.2);
        if (si === 7) { me.setFace('smug'); me.joints.leftArm.rotation.set(-0.2, 0, 1.4); me.joints.rightArm.rotation.set(-0.2, 0, -1.4); }
        if (si === 8) { me.root.rotation.y = 0.35; me.setFace(speaking(t) ? 'talk' : 'smug'); me.joints.rightArm.rotation.set(-2.6, 0, -0.2); }
        if (si === 9) { // push-ups: body horizontal, chest dips on every huss hit
          const p = pulse(t, hits(9), 0.3);
          me.root.position.set(GX - 0.15, 0.34 - p * 0.18, -0.6); me.root.rotation.set(Math.PI / 2 - 0.12 + p * 0.06, -Math.PI / 2, 0, 'YXZ');
          me.joints.leftArm.rotation.set(-1.45 + p * 0.25, 0, 0.12); me.joints.rightArm.rotation.set(-1.45 + p * 0.25, 0, -0.12);
          me.joints.head.rotation.x = -0.9; me.setFace('angry');
        }
      }
      // 10-12: park. official trainer, the whole town trains with me, HUSS jumping jacks
      if (si >= 10 && si <= 12) {
        trainer.visible = true; trainer.scale.setScalar(si === 10 ? Math.max(0.01, eob(seg(t, T(10, 0.2), T(10, 0.6)))) : 1);
        me.root.position.set(QX, 0.45, -3.0);
        const crowdPos = [[-2.2, -0.6], [-0.75, -0.2], [0.75, -0.2], [2.2, -0.6], [-1.5, 1.1], [1.5, 1.1]];
        const jack = si === 12 ? pulse(t, hits(12), 0.22) : si === 11 ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
        if (si === 10) { me.setFace('grin'); me.joints.rightArm.rotation.set(-2.8, 0, -0.2); }
        else { me.setFace(si === 12 ? 'angry' : 'happy'); me.joints.leftArm.rotation.set(-0.2, 0, 0.2 + jack * 2.6); me.joints.rightArm.rotation.set(-0.2, 0, -0.2 - jack * 2.6); me.joints.leftLeg.rotation.z = -jack * 0.3; me.joints.rightLeg.rotation.z = jack * 0.3; }
        towns.forEach((c, i) => { const [x, z] = crowdPos[i]; c.root.position.set(QX + x, 0.08, z); c.root.rotation.y = Math.PI; if (si >= 11) { c.joints.leftArm.rotation.set(-0.2, 0, 0.2 + jack * 2.6); c.joints.rightArm.rotation.set(-0.2, 0, -0.2 - jack * 2.6); c.joints.leftLeg.rotation.z = -jack * 0.3; c.joints.rightLeg.rotation.z = jack * 0.3; c.setFace(i % 2 ? 'grin' : 'happy'); } else c.setFace('happy'); });
      }
      // 13-14: one day in bed -> I'm a potato too
      if (si >= 13) {
        clock.visible = true;
        if (t < tMe) {
          me.root.position.set(BX, 0.74, -1.25); me.root.rotation.set(-Math.PI / 2, 0, 0); me.setFace('sleep');
          zzz.visible = true; zzz.position.set(BX + 0.5, 1.6 + ((t * 0.5) % 0.4), -2.6); zzz.lookAt(camera.position);
        }
        become(me, potMe, tMe, t, [BX, 0.62, -2.6], 0, 1.0, pf[1]);
        if (t >= tMe) { potMe.userData.setFace(t < tMe + IR * 0.5 ? 'shock' : 'sad'); }
      }

      // camera
      const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
      const u = seg(t, sh.t0, sh.t1), e = eio(u);
      const pos = typeof sh.pos === 'function' ? sh.pos(u, e) : sh.pos;
      camera.position.set(pos[0] + Math.sin(t * 1.7) * 0.012, pos[1] + Math.cos(t * 2.1) * 0.009, pos[2]);
      camera.fov = sh.fov; camera.updateProjectionMatrix(); camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);
    },
  };
}
