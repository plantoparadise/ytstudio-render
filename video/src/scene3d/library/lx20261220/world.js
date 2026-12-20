// Shared world for "You Wake Up 1 Inch Tall With 24 Hours To Escape".
// Giant-scale house: hero is ~1.8 units, so everyday objects are built G (=14) times bigger than life-size metres.
// makeWorld returns named room groups (all at origin, floor y=0, only ONE should be visible per shot via show()):
//   bedroom, hallway, living (sofa + remote + coffee table + cat spot), village (under-sofa city), kitchen, miaRoom (dollhouse), garden (lawn, hedge, flap, van)
// plus builders: makeRolla(), makeCat(), lights, show(name), spots (named positions per room).
export const PALETTE = {
  wall: '#f0d9b5', wallDark: '#d9b98a', floorWood: '#b9854f', carpet: '#5b7fd1', sofa: '#c0506a', sofaDark: '#8e3550',
  warm: '#ffc873', night: '#0d1233', garden: '#5fae4a', hedge: '#2f7d3a', pink: '#f9a8d4', brass: '#d9a441', cardboard: '#c9a06a',
};
export const G = 14;

export const CAST = {
  pocket: { skin: '#e0ac69', shirt: '#2f855a', pants: '#3b2f22', shoe: '#111', shirtStyle: 'tee', hair: 'short', hairColor: '#7c2d12', hat: 'cap', hatColor: '#dc2626' },
  grandmaThimble: { skin: '#f1c27d', shirt: '#9333ea', pants: '#4b5563', shoe: '#111', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#e5e7eb', hat: 'chef', hatColor: '#d6d3d1' },
  captainCrumb: { skin: '#c68642', shirt: '#7f1d1d', pants: '#1c1917', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hat: 'police', hatColor: '#111827', beard: '#3b2a1a' },
  mia: { skin: '#ffdbac', shirt: '#f9a8d4', pants: '#f472b6', shoe: '#fbcfe8', shirtStyle: 'hoodie', longSleeve: true, hair: 'ponytail', hairColor: '#7c2d12' }, // bunny pyjamas at night
  mrGruff: { skin: '#e0ac69', shirt: '#65a30d', pants: '#1f2937', shoe: '#0b0b0f', shirtStyle: 'zip_hoodie', longSleeve: true, hat: 'cap', hatColor: '#facc15', beard: '#4b5563' },
  villagers: [
    { skin: '#ffdbac', shirt: '#2563eb', pants: '#3b2f22', shoe: '#111', shirtStyle: 'plaid', longSleeve: true, hair: 'short', hairColor: '#4a2f1a' },
    { skin: '#8d5524', shirt: '#e5e1d6', pants: '#2b2b2b', shoe: '#111', shirtStyle: 'tee', hat: 'chef', hatColor: '#f8fafc' },
    { skin: '#f1c27d', shirt: '#7c3aed', pants: '#1f2937', shoe: '#111', shirtStyle: 'hoodie', longSleeve: true, hair: 'ponytail', hairColor: '#111' },
    { skin: '#c68642', shirt: '#0f766e', pants: '#334155', shoe: '#111', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'afro', hairColor: '#111' },
    { skin: '#ffdbac', shirt: '#be123c', pants: '#111827', shoe: '#111', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#b45309' },
  ],
};

export function makeWorld(THREE, RoundedBoxGeometry, opts = {}) {
  let sd = opts.seed || 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const mat = (c, r = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const glowM = (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });
  const box = (w, h, d, m, r = 0.05) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), m); o.castShadow = o.receiveShadow = true; return o; };
  const cyl = (rt, rb, h, m, s = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.castShadow = o.receiveShadow = true; return o; };
  const sph = (r, m, s = 20) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.7)), m); o.castShadow = o.receiveShadow = true; return o; };
  const at = (o, x, y, z, parent) => { o.position.set(x, y, z); if (parent) parent.add(o); return o; };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const root = new THREE.Group();
  const R = {}; for (const k of ['bedroom', 'hallway', 'living', 'village', 'kitchen', 'miaRoom', 'garden', 'lights']) { R[k] = new THREE.Group(); root.add(R[k]); }

  // ---- lights: soft warm room light by default; chapters retint (night: hemi 0.5, dawn: warm rim) ----
  const hemi = new THREE.HemisphereLight('#fff1d6', '#6b5a4a', 1.15); R.lights.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d0', 1.6); sun.position.set(-18, 40, 26); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 140 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  R.lights.add(sun, sun.target);
  const fill = new THREE.PointLight('#ffd9a0', 600, 90, 1.6); fill.position.set(0, 26, 10); R.lights.add(fill);

  const floorPlane = (parent, w, d, m, y = 0) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; parent.add(f); return f; };
  const woodTex = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 8; i++) { const v = 150 + rnd() * 30; g.fillStyle = `rgb(${v},${v * 0.7 | 0},${v * 0.45 | 0})`; g.fillRect(0, i * w / 8, w, w / 8 - 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * w / 8 + w / 8 - 3, w, 3); } }, [3, 3]);
  const woodFloor = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.6 });
  const wallM = mat(PALETTE.wall, 0.9);
  const room = (parent, w, d, h, wm = wallM, fm = woodFloor) => { // floor + back wall + left wall (camera sees from +z)
    floorPlane(parent, w, d, fm); const bw = box(w, h, 0.8, wm, 0.02); bw.position.set(0, h / 2, -d / 2); parent.add(bw);
    const lw = box(0.8, h, d, wm, 0.02); lw.position.set(-w / 2, h / 2, 0); parent.add(lw);
    const rw = box(0.8, h, d, wm, 0.02); rw.position.set(w / 2, h / 2, 0); parent.add(rw);
    const base = box(w, 1.2, 0.5, mat('#fff', 0.7), 0.05); base.position.set(0, 0.6, -d / 2 + 0.6); parent.add(base);
  };

  // ================= BEDROOM (your room, 6 AM sunlight) =================
  { const g = R.bedroom; room(g, 80, 60, 34);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(12, 40), mat('#7dd3fc', 0.95)); rug.rotation.x = -Math.PI / 2; rug.position.set(6, 0.04, 8); rug.receiveShadow = true; g.add(rug);
    // bed: frame, mattress, blanket, pillow (blanket slope for sliding)
    const bed = new THREE.Group(); bed.position.set(-22, 0, -14); g.add(bed);
    at(box(30, 5, 38, mat('#7c4a21', 0.6), 0.4), 0, 2.5, 0, bed); at(box(28, 3, 36, mat('#fafafa', 0.9), 1), 0, 6.5, 0, bed);
    at(box(28.4, 1.6, 26, mat('#3b82f6', 0.85), 0.8), 0, 8.4, 4, bed); at(box(20, 3.2, 9, mat('#ffffff', 0.9), 1.4), 0, 9.2, -14, bed); at(box(30, 12, 1.2, mat('#7c4a21', 0.6), 0.3), 0, 8, -19.5, bed);
    // hoodie bump = your empty spot
    at(box(6, 1, 9, mat('#111', 0.9), 0.5), -5, 9.4, -12, bed);
    // nightstand + alarm clock showing 6:00
    const ns = new THREE.Group(); ns.position.set(-2, 0, -26); g.add(ns); at(box(10, 11, 9, mat('#a16207', 0.7), 0.3), 0, 5.5, 0, ns);
    const face = canvasTex(256, 256, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.fillStyle = '#111'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283 - 1.571; c.fillText(i, w / 2 + Math.cos(a) * 92, w / 2 + Math.sin(a) * 92); } c.lineWidth = 10; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2, w / 2 - 60); c.stroke(); c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2, w / 2 - 95); c.stroke(); });
    const clock = new THREE.Group(); clock.position.set(0, 11 + 3.2, 0.4); ns.add(clock); at(cyl(3.4, 3.4, 2.2, mat('#ef4444', 0.4), 28), 0, 0, 0, clock); clock.children[0].rotation.x = Math.PI / 2;
    const cf = new THREE.Mesh(new THREE.CircleGeometry(2.9, 28), new THREE.MeshStandardMaterial({ map: face })); cf.position.z = 1.15; clock.add(cf);
    R.bedroom.userData.alarm = clock;
    // window with morning light
    const win = new THREE.Group(); win.position.set(20, 20, -29.2); g.add(win); at(box(18, 18, 0.5, mat('#fff', 0.5), 0.1), 0, 0, 0, win);
    at(new THREE.Mesh(new THREE.PlaneGeometry(15.5, 15.5), new THREE.MeshBasicMaterial({ color: '#bfe6ff' })), 0, 0, 0.3, win);
    // dresser (hide under), giant sneaker, giant sock, pencil, toy blocks
    const dr = new THREE.Group(); dr.position.set(28, 0, -10); g.add(dr); at(box(8, 2.4, 22, mat('#a16207', 0.7)), 0, 14, 0, dr); for (const z of [-9, 9]) for (const x of [-3, 3]) at(box(1.4, 12.8, 1.4, mat('#7c4a21', 0.7)), x, 6.4, z, dr);
    const shoe = new THREE.Group(); shoe.position.set(-4, 0, 14); shoe.rotation.y = 0.5; g.add(shoe);
    at(box(15, 4.5, 6, mat('#fafafa', 0.8), 1.4), 0, 2.2, 0, shoe); at(box(8, 7, 6, mat('#ef4444', 0.8), 1.8), -3.5, 5, 0, shoe); at(box(15.4, 1.2, 6.4, mat('#222', 0.9), 0.4), 0, 0.6, 0, shoe);
    const sock = box(10, 2.6, 4, mat('#fde047', 0.95), 1.2); sock.position.set(-14, 1.3, 20); sock.rotation.y = 0.3; g.add(sock);
    const pencil = cyl(0.55, 0.55, 22, mat('#facc15', 0.5), 6); pencil.rotation.z = Math.PI / 2; pencil.position.set(14, 0.6, 22); g.add(pencil);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 6), mat('#111', 0.6)); tip.rotation.z = Math.PI / 2; tip.position.set(25.6, 0.6, 22); g.add(tip);
    ['#ef4444', '#22c55e', '#3b82f6'].forEach((c, i) => at(box(3, 3, 3, mat(c, 0.6), 0.3), 4 + i * 3.6, 1.5, 28 - i, g));
    g.userData.spots = { bed: [-22, 10, -14], underDresser: [28, 0, -2], sneaker: [-4, 0, 14], doorway: [-6, 0, 28], floor: [0, 0, 8] };
  }

  // ================= HALLWAY (long corridor toward the sofa) =================
  { const g = R.hallway; const hw = 30, hl = 120; floorPlane(g, hw, hl, woodFloor).position.z = -hl / 2 + 20;
    for (const sx of [-1, 1]) { const w = box(0.8, 28, hl, wallM, 0.02); w.position.set(sx * hw / 2, 14, -hl / 2 + 20); g.add(w); }
    const ceil = box(hw, 0.8, hl, mat('#fff', 0.9), 0.02); ceil.position.set(0, 28, -hl / 2 + 20); g.add(ceil);
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(14, hl - 10), mat('#c2410c', 0.95)); runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.04, -hl / 2 + 20); runner.receiveShadow = true; g.add(runner);
    // door frame you swing from + family photos + a far glowing gap (under-sofa)
    const df = new THREE.Group(); df.position.set(0, 0, 18); g.add(df); at(box(2, 26, 2, mat('#fff', 0.7)), -9, 13, 0, df); at(box(2, 26, 2, mat('#fff', 0.7)), 9, 13, 0, df); at(box(20, 2, 2, mat('#fff', 0.7)), 0, 26, 0, df);
    for (let i = 0; i < 4; i++) at(box(5, 6, 0.4, mat(['#fb7185', '#38bdf8', '#a3e635', '#fbbf24'][i], 0.6)), -hw / 2 + 1, 14, -4 - i * 22, g).rotation.y = Math.PI / 2;
    const gapGlow = new THREE.PointLight('#ffb76a', 140, 40, 1.6); gapGlow.position.set(0, 3, -92); g.add(gapGlow); g.userData.gapGlow = gapGlow;
    g.userData.spots = { start: [0, 0, 16], end: [0, 0, -84] }; }

  // ================= LIVING ROOM: sofa, remote, coffee table, TV, cat spot =================
  { const g = R.living; room(g, 140, 90, 44, mat('#cdb4f6', 0.9));
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(90, 55), mat('#3f6fb5', 0.95)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.05, 6); rug.receiveShadow = true; g.add(rug);
    const sofa = new THREE.Group(); sofa.position.set(0, 0, -22); g.add(sofa);
    const sm = mat(PALETTE.sofa, 0.95); at(box(56, 11, 22, sm, 2), 0, 8.5, 0, sofa); at(box(56, 18, 5, sm, 2), 0, 18, -8.5, sofa);
    for (const sx of [-1, 1]) at(box(5, 14, 22, mat(PALETTE.sofaDark, 0.95), 2), sx * 30.5, 10, 0, sofa);
    for (let i = 0; i < 3; i++) at(box(17, 5, 18, mat('#d9657e', 0.95), 2), -18 + i * 18, 16.5, 1, sofa); // seat cushions (the middle one is the cat)
    for (const [x, z] of [[-26, 8], [26, 8], [-26, -8], [26, -8]]) at(cyl(1.6, 1.2, 3, mat('#5b3a1a', 0.7), 10), x, 1.5, z, sofa);
    g.userData.sofa = sofa; g.userData.sofaTop = [0, 19, -22]; g.userData.cushion = [0, 19.5, -21];
    // coffee-table-sized remote lying on the cushion
    const rem = new THREE.Group(); rem.position.set(-18, 19.2, -21); rem.rotation.y = 0.5; g.add(rem); at(box(5, 1.6, 15, mat('#1f2937', 0.5), 0.5), 0, 0.8, 0, rem);
    ['#ef4444', '#22c55e', '#facc15', '#3b82f6'].forEach((c, i) => at(cyl(0.5, 0.5, 0.3, mat(c, 0.4), 12), (i % 2 - 0.5) * 2, 1.7, -4 + (i >> 1) * 2.5, rem));
    const cover = box(4.4, 0.4, 5, mat('#111', 0.5), 0.1); cover.position.set(0, 1.7, 5); rem.add(cover); g.userData.remote = rem; g.userData.remoteCover = cover;
    const tv = new THREE.Group(); tv.position.set(0, 0, 40); tv.rotation.y = Math.PI; g.add(tv); at(box(48, 28, 3, mat('#0f172a', 0.4), 0.5), 0, 20, 0, tv); at(new THREE.Mesh(new THREE.PlaneGeometry(44, 24), new THREE.MeshBasicMaterial({ color: '#1e3a5f' })), 0, 20, -1.6, tv).rotation.y = Math.PI; at(box(52, 6, 14, mat('#a16207', 0.7)), 0, 3, 1, tv);
    const pop = box(3.6, 3.2, 3.4, mat('#fef3c7', 0.8), 1.2); pop.position.set(-8, 19.2, -20); g.add(pop); // popcorn kernel (beanbag-sized)
    const lamp = new THREE.Group(); lamp.position.set(-58, 0, -30); g.add(lamp); at(cyl(0.8, 1.6, 26, mat('#44403c', 0.5), 12), 0, 13, 0, lamp); at(cyl(5, 8, 8, glowM('#ffe7a8', 1.4), 20), 0, 28, 0, lamp);
    const pl = new THREE.PointLight('#ffcf8a', 300, 70, 1.6); pl.position.set(-58, 28, -26); g.add(pl);
    g.userData.spots = { sofaFront: [0, 0, -8], underSofaMouth: [0, 0, -14], rug: [0, 0, 14] }; }

  // ================= VILLAGE under the sofa (cosy, bottle-cap lamps, matchbox houses) =================
  { const g = R.village; const w = 70, d = 40, h = 11;
    const dust = canvasTex(256, 256, (c, s) => { c.fillStyle = '#6b5a4a'; c.fillRect(0, 0, s, s); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${200 + rnd() * 40},${190 + rnd() * 30},${170},${0.08 + rnd() * 0.12})`; c.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 3, 2 + rnd() * 3); } }, [5, 3]);
    floorPlane(g, w, d, new THREE.MeshStandardMaterial({ map: dust, roughness: 1 }));
    const ceil = box(w + 4, 2, d, mat('#4a2c35', 1), 0.1); ceil.position.set(0, h + 1, 0); g.add(ceil); // underside of the sofa (fabric + springs)
    for (let i = 0; i < 7; i++) { const sp = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.18, 8, 18), mat('#9ca3af', 0.4, { metalness: 0.8 })); sp.rotation.x = Math.PI / 2; sp.position.set(-27 + i * 9, h - 0.6, -6 + (i % 2) * 8); g.add(sp); }
    const bk = box(w, h, 1, mat('#2d1b22', 1)); bk.position.set(0, h / 2, -d / 2); g.add(bk);
    const houseCols = ['#f87171', '#60a5fa', '#fbbf24', '#34d399', '#c084fc', '#fb923c'];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const hh = new THREE.Group(); hh.position.set(-28 + i * 11 + r * 3, 0, -13 + r * 11); hh.rotation.y = (rnd() - 0.5) * 0.3; g.add(hh);
      at(box(7, 5, 6, mat(houseCols[(i + r * 2) % 6], 0.8), 0.3), 0, 2.5, 0, hh); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3, 4), mat('#7c2d12', 0.8)); roof.rotation.y = Math.PI / 4; roof.position.y = 6.5; roof.castShadow = true; hh.add(roof);
      at(box(1.6, 2.4, 0.2, mat('#3b2416', 0.7)), 0, 1.2, 3.05, hh); at(box(1.6, 1.6, 0.2, glowM('#ffe3a1', 1.2)), 2, 3, 3.05, hh); }
    for (const [x, z] of [[-24, 4], [-8, 6], [10, 6], [26, 4], [0, -4]]) { const l = new THREE.Group(); l.position.set(x, 0, z); g.add(l); at(cyl(0.2, 0.2, 5, mat('#444', 0.5), 8), 0, 2.5, 0, l); at(cyl(1.2, 1.4, 0.6, glowM('#ffd28a', 2), 16), 0, 5.2, 0, l); const pl = new THREE.PointLight('#ffb35a', 26, 22, 1.7); pl.position.set(x, 5, z); g.add(pl); }
    // matchbox "town hall", sock "tent" banner, a bottle-cap trampoline, big cracker-crumb mountain
    const hall = box(10, 7, 8, mat('#fbbf24', 0.7), 0.3); hall.position.set(0, 3.5, -17); g.add(hall); at(box(10, 1, 8.4, mat('#dc2626', 0.7)), 0, 7.4, -17, g);
    g.userData.spots = { gate: [0, 0, 18], square: [0, 0, 4], hall: [0, 0, -12], dialTable: [10, 0, 2] }; }

  // ================= KITCHEN =================
  { const g = R.kitchen; room(g, 120, 90, 46, mat('#fde68a', 0.9), mat('#e5e7eb', 0.55));
    const tiles = canvasTex(512, 512, (c, w) => { c.fillStyle = '#f3f4f6'; c.fillRect(0, 0, w, w); c.strokeStyle = '#9ca3af'; c.lineWidth = 6; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, w); c.stroke(); c.beginPath(); c.moveTo(0, i * w / 8); c.lineTo(w, i * w / 8); c.stroke(); } }, [6, 4]);
    g.children[0].material = new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.5 });
    const cab = box(120, 20, 14, mat('#7dd3fc', 0.7), 0.3); cab.position.set(0, 10, -38); g.add(cab); at(box(122, 2, 16, mat('#e5e7eb', 0.4)), 0, 21, -38, g);
    const knobs = [-30, -10, 10, 30]; knobs.forEach((x) => at(sph(0.7, mat('#d6d3d1', 0.3, { metalness: 0.8 }), 10), x, 14, -30.5, g));
    // junk drawer (open crack) with lens, rubber bands
    const dr = new THREE.Group(); dr.position.set(10, 15.5, -28.5); g.add(dr); at(box(18, 5, 12, mat('#0ea5e9', 0.7), 0.3), 0, 0, -2, dr); at(box(16, 0.6, 10, mat('#374151', 0.9), 0.1), 0, 2.4, -2, dr);
    const lens = new THREE.Mesh(new THREE.TorusGeometry(2, 0.35, 10, 28), mat('#d9a441', 0.3, { metalness: 0.8 })); lens.position.set(0, 4.2, -1); dr.add(lens); const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide })); lensGlass.position.set(0, 4.2, -1); dr.add(lensGlass); g.userData.lens = [lens, lensGlass];
    for (let i = 0; i < 3; i++) { const rb = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.2, 8, 20), mat(['#f97316', '#22c55e', '#ec4899'][i], 0.5)); rb.position.set(-5 + i * 3, 3.2, 1.5 - i); rb.rotation.y = 1.2; dr.add(rb); }
    g.userData.drawer = dr;
    // kitchen table + cereal bowl + chairs (landing zone)
    const tb = new THREE.Group(); tb.position.set(-10, 0, 10); g.add(tb); at(box(54, 2, 30, mat('#b45309', 0.6), 0.4), 0, 23, 0, tb); for (const [x, z] of [[-24, -12], [24, -12], [-24, 12], [24, 12]]) at(box(3, 22, 3, mat('#92400e', 0.7)), x, 11, z, tb);
    const bowl = new THREE.Group(); bowl.position.set(4, 24, 0); tb.add(bowl); const bw = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#fb923c', 0.5, { side: THREE.DoubleSide })); bw.position.y = 6; bw.castShadow = true; bowl.add(bw);
    const milk = new THREE.Mesh(new THREE.CircleGeometry(5.6, 22), mat('#fffbeb', 0.3)); milk.rotation.x = -Math.PI / 2; milk.position.y = 2.6; bowl.add(milk); for (let i = 0; i < 12; i++) at(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.3, 8, 12), mat('#d97706', 0.7)), (rnd() - 0.5) * 8, 2.8, (rnd() - 0.5) * 8, bowl).rotation.x = Math.PI / 2;
    const clk = new THREE.Group(); clk.position.set(-35, 34, -44.4); g.add(clk); at(cyl(5, 5, 1, mat('#fff', 0.5), 28), 0, 0, 0, clk).rotation.x = Math.PI / 2; // wall clock (chapters set hands)
    const mkHand = (len, wd) => { const h = box(wd, len, 0.3, mat('#111', 0.5), 0.05); h.geometry.translate(0, len / 2, 0); h.position.z = 0.9; clk.add(h); return h; };
    g.userData.clockHands = { hour: mkHand(2.6, 0.5), min: mkHand(3.8, 0.35), setTime(h, m) { this.hour.rotation.z = -((h % 12) + m / 60) / 12 * 6.283; this.min.rotation.z = -m / 60 * 6.283; } };
    g.userData.clockHands.setTime(5, 30);
    // back door with cat flap + lock (needs the golden key)
    const bd = new THREE.Group(); bd.position.set(46, 0, -20); bd.rotation.y = -Math.PI / 2; g.add(bd); at(box(24, 40, 1.2, mat('#7c4a21', 0.7), 0.3), 0, 20, 0, bd); at(box(7, 7, 0.4, mat('#111', 0.6), 0.2), 0, 4.5, 0.8, bd);
    const flap = new THREE.Group(); flap.position.set(0, 7.9, 0.95); bd.add(flap); at(box(6, 6, 0.3, mat('#334155', 0.5, { transparent: true, opacity: 0.85 }), 0.1), 0, -3, 0, flap); g.userData.flap = flap;
    const lock = box(3, 3.4, 0.8, mat('#d9a441', 0.3, { metalness: 0.8 }), 0.2); lock.position.set(8, 22, 1); bd.add(lock); g.userData.lock = lock;
    g.userData.spots = { tableTop: [-6, 24, 10], drawer: [10, 0, -26], backDoor: [42, 0, -20] }; }

  // ================= MIA'S ROOM: pink, dollhouse, stuffed bunny, tea set =================
  { const g = R.miaRoom; room(g, 90, 64, 36, mat('#fbcfe8', 0.9), mat('#fde2f0', 0.8));
    const dh = new THREE.Group(); dh.position.set(-14, 0, -12); g.add(dh);
    at(box(30, 2, 18, mat('#a16207', 0.7)), 0, 14, 0, dh); // table
    for (const [x, z] of [[-13, -7], [13, -7], [-13, 7], [13, 7]]) at(box(2, 14, 2, mat('#7c4a21', 0.7)), x, 7, z, dh);
    at(box(22, 12, 12, mat('#f9a8d4', 0.8), 0.4), 0, 21, 0, dh); const dr = new THREE.Mesh(new THREE.ConeGeometry(17, 7, 4), mat('#a855f7', 0.7)); dr.rotation.y = Math.PI / 4; dr.scale.z = 0.7; dr.position.y = 30.5; dr.castShadow = true; dh.add(dr);
    for (let i = 0; i < 3; i++) at(box(4, 5, 0.3, glowM('#ffe3a1', 1.1)), -6 + i * 6, 22, 6.2, dh);
    // tea set on a second table, giant bunny, toy blocks, fairy lights
    const tt = new THREE.Group(); tt.position.set(16, 0, 6); g.add(tt); at(cyl(10, 10, 1.4, mat('#fff', 0.5), 28), 0, 12, 0, tt); at(cyl(1.2, 1.2, 12, mat('#fff', 0.5), 10), 0, 6, 0, tt);
    [-5, 0, 5].forEach((x, i) => at(cyl(2.6, 2, 3, mat(['#fb7185', '#60a5fa', '#a3e635'][i], 0.4), 18), x, 14, (i % 2) * 3, tt));
    const bunny = new THREE.Group(); bunny.position.set(-32, 0, 14); bunny.rotation.y = 0.5; g.add(bunny); at(sph(7, mat('#f5f5f4', 0.95)), 0, 7, 0, bunny); at(sph(5, mat('#f5f5f4', 0.95)), 0, 16, 0, bunny); at(box(2.4, 9, 1.2, mat('#fbcfe8', 0.9), 0.5), -2, 25, 0, bunny); at(box(2.4, 9, 1.2, mat('#fbcfe8', 0.9), 0.5), 2, 25, 0, bunny); for (const x of [-1.8, 1.8]) at(sph(0.7, mat('#111', 0.3), 8), x, 16.8, 4.6, bunny);
    for (let i = 0; i < 12; i++) at(sph(0.6, glowM(['#fde047', '#f472b6', '#60a5fa'][i % 3], 2.4), 8), -40 + i * 7.5, 30 + Math.sin(i) * 1.5, -30.8, g);
    const nl = new THREE.PointLight('#ffb3e0', 160, 70, 1.6); nl.position.set(0, 24, 8); g.add(nl);
    g.userData.dollhouse = dh; g.userData.spots = { table: [-14, 14, -12], teaTable: [16, 12, 6], door: [-10, 0, 30] }; }

  // ================= GARDEN at dawn: lawn, hedge, fence, flap exit, gnome, Gruff's van =================
  { const g = R.garden; const lawn = new THREE.Mesh(new THREE.PlaneGeometry(240, 220), mat(PALETTE.garden, 1)); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; g.add(lawn);
    const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.35, 3.2, 4), mat('#3f9a3a', 0.9), 500); const m4 = new THREE.Matrix4();
    for (let i = 0; i < 500; i++) { m4.compose(new THREE.Vector3((rnd() - 0.5) * 200, 1.4, -60 + rnd() * 120), new THREE.Quaternion(), new THREE.Vector3(1, 0.6 + rnd() * 1.4, 1)); blades.setMatrixAt(i, m4); } g.add(blades);
    const hedge = box(200, 14, 12, mat(PALETTE.hedge, 1), 1.5); hedge.position.set(0, 7, -70); g.add(hedge);
    for (let i = 0; i < 22; i++) at(sph(2 + rnd() * 1.2, mat(['#f472b6', '#fde047', '#fb923c'][i % 3], 0.7), 8), -90 + i * 8.5, 14.5 + rnd() * 2, -64, g);
    const hs = new THREE.Group(); hs.position.set(0, 0, 40); g.add(hs); // house wall with the cat-flap door seen from outside
    at(box(120, 56, 3, mat('#fcd9a0', 0.9), 0.1), 0, 28, 0, hs); at(box(24, 40, 1.4, mat('#7c4a21', 0.7), 0.3), 0, 20, -1.8, hs); at(box(7, 7, 0.5, mat('#334155', 0.6), 0.2), 0, 4.2, -2.6, hs);
    const gnome = new THREE.Group(); gnome.position.set(20, 0, -8); g.add(gnome); at(cyl(3, 3.6, 8, mat('#2563eb', 0.8), 14), 0, 4, 0, gnome); at(sph(2.6, mat('#fde0c0', 0.8), 12), 0, 9.6, 0, gnome); const hat = new THREE.Mesh(new THREE.ConeGeometry(2.8, 6.5, 14), mat('#dc2626', 0.7)); hat.position.y = 14; hat.castShadow = true; gnome.add(hat); at(sph(1.9, mat('#f8fafc', 0.9), 10), 0, 7.6, 2, gnome);
    const van = new THREE.Group(); van.position.set(-60, 0, 80); van.rotation.y = 0.5; g.add(van); at(box(46, 26, 22, mat('#f8fafc', 0.5), 1.2), 0, 15, 0, van); at(box(14, 14, 21, mat('#e2e8f0', 0.5), 1), 28, 9, 0, van); at(box(46.4, 5, 22.4, mat('#65a30d', 0.5), 0.4), 0, 14, 0, van);
    for (const [x, z] of [[-14, 11.5], [14, 11.5], [-14, -11.5], [14, -11.5]]) at(cyl(4, 4, 2.4, mat('#111', 0.8), 18), x, 4, z, van).rotation.x = Math.PI / 2;
    for (const z of [-7, 7]) at(sph(1.6, glowM('#fff6c2', 2.5), 10), 35.5, 7.5, z, van);
    const tank = cyl(5, 5, 14, mat('#9ca3af', 0.4, { metalness: 0.6 }), 18); g.add(tank); tank.position.set(-30, 7, 40); g.userData.tank = tank;
    // fog volume: instanced soft discs the chapter drifts with userData.fog.set(t, front)
    const fogG = new THREE.Group(); g.add(fogG); const puff = new THREE.SphereGeometry(5, 10, 8), pm = new THREE.MeshBasicMaterial({ color: '#f1f5f9', transparent: true, opacity: 0.55, depthWrite: false });
    const puffs = []; for (let i = 0; i < 70; i++) { const p = new THREE.Mesh(puff, pm); p.userData = { x: (rnd() - 0.5) * 120, z: rnd() * 40, s: 0.8 + rnd() * 1.6 }; fogG.add(p); puffs.push(p); }
    g.userData.fog = { group: fogG, set(front, t = 0) { puffs.forEach((p, i) => { const u = p.userData; p.position.set(u.x + Math.sin(t * 0.6 + i) * 1.2, 2 + u.s * 1.5 + Math.sin(t + i) * 0.4, front - u.z); p.scale.setScalar(u.s); }); fogG.visible = front > -100; } }; g.userData.fog.set(-200);
    g.userData.spots = { flapOut: [0, 0, 36], hedge: [0, 0, -60], lawnMid: [0, 0, -10], gnome: [20, 0, -8], vanDoor: [-34, 0, 70] }; }

  // ================= builders =================
  const makeRolla = () => { const r = new THREE.Group(); // robot vacuum: disc, bumper, eye (userData.eye swaps red<->blue), spinning brush, lens-headlight slot
    r.add(cyl(9, 9, 3, mat('#e5e7eb', 0.3, { metalness: 0.2 }), 36)); const rim = new THREE.Mesh(new THREE.TorusGeometry(9, 0.7, 10, 36), mat('#334155', 0.5)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.8; r.add(rim);
    const top = cyl(5, 5.2, 0.5, mat('#1e293b', 0.3), 24); top.position.y = 1.7; r.add(top);
    const eyeM = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.4 }); const eye = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), eyeM); eye.position.set(0, 2.3, 4.6); r.add(eye);
    const brush = new THREE.Group(); brush.position.set(0, -1.3, 8); r.add(brush); for (let i = 0; i < 3; i++) { const b = box(0.4, 0.4, 5, mat('#f59e0b', 0.8), 0.1); b.rotation.y = i * 2.094; brush.add(b); }
    const bus = new THREE.Group(); bus.position.set(0, 1.9, -1); r.add(bus); // villager deck (rail for the "bus")
    r.userData = { eye, eyeMat: eyeM, brush, deck: bus, setMood(m) { const c = m === 'friendly' ? '#38bdf8' : '#ef4444'; eyeM.color.set(c); eyeM.emissive.set(c); }, spin(t) { brush.rotation.y = t * 18; } };
    return r; };
  const makeCat = () => { const c = new THREE.Group(); const fur = mat('#f59e0b', 0.95), light = mat('#fde7c3', 0.95), eyeM = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 0.6 });
    const body = sph(1, fur, 24); body.scale.set(20, 11, 12); body.position.y = 11; c.add(body);
    const head = new THREE.Group(); head.position.set(22, 14, 0); c.add(head); const hs = sph(1, fur, 22); hs.scale.set(9, 8, 9); head.add(hs); const muz = sph(1, light, 14); muz.scale.set(4, 3, 5); muz.position.set(7, -2, 0); head.add(muz);
    const nose = sph(1, mat('#f472b6', 0.5), 8); nose.scale.set(1, 0.8, 1.2); nose.position.set(10.6, -0.4, 0); head.add(nose);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(3.2, 6, 4), fur); e.position.set(0, 8.5, s * 5); e.rotation.x = -s * 0.25; head.add(e);
      const eyeW = sph(1, eyeM, 14); eyeW.scale.set(1.2, 2.2, 1.6); eyeW.position.set(7.6, 1.8, s * 3.6); head.add(eyeW); const pup = sph(1, mat('#111', 0.3), 8); pup.scale.set(0.5, 1.9, 0.6); pup.position.set(8.5, 1.8, s * 3.6); head.add(pup);
      const lid = box(2.4, 3.4, 4.4, fur, 0.4); lid.position.set(7.9, 3.2, s * 3.6); head.add(lid); (c.userData.lids = c.userData.lids || []).push(lid); }
    for (const [x, z] of [[12, 6], [12, -6], [-12, 6], [-12, -6]]) { const l = sph(1, fur, 12); l.scale.set(4.5, 7, 4); l.position.set(x, 3.5, z); c.add(l); }
    const tail = new THREE.Group(); tail.position.set(-19, 11, 0); c.add(tail); for (let i = 0; i < 7; i++) { const s = sph(2.5 - i * 0.12, i % 2 ? light : fur, 10); s.position.set(-i * 3.2, Math.sin(i * 0.5) * 2 + i * 0.4, 0); tail.add(s); }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.9, 8, 22), mat('#dc2626', 0.5)); collar.position.set(16, 12.5, 0); collar.rotation.y = Math.PI / 2; collar.rotation.x = -0.3; c.add(collar);
    const bell = sph(1.2, mat('#d9a441', 0.3, { metalness: 0.8 }), 10); bell.position.set(17.5, 6.6, 0); c.add(bell); const key = new THREE.Group(); key.position.set(17.5, 7.4, 2); c.add(key); const kb = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.25, 8, 14), mat(PALETTE.brass, 0.3, { metalness: 0.8 })); key.add(kb); const ks = cyl(0.2, 0.2, 3, mat(PALETTE.brass, 0.3, { metalness: 0.8 }), 8); ks.position.y = -2.2; key.add(ks);
    c.userData = { head, tail, body, collar, bell, key, lids: c.userData.lids, sleep(u) { c.userData.lids.forEach((l) => { l.scale.y = 0.2 + 0.8 * u; l.position.y = 3.2 - (1 - u) * 1.2; }); } };
    return c; };

  const show = (...names) => { for (const k of ['bedroom', 'hallway', 'living', 'village', 'kitchen', 'miaRoom', 'garden']) R[k].visible = names.includes(k); };
  show('bedroom');
  const tune = { // quick lighting presets chapters can apply
    morning() { hemi.color.set('#fff1d6'); hemi.intensity = 1.15; sun.color.set('#fff0d0'); sun.intensity = 1.6; fill.intensity = 600; },
    night() { hemi.color.set('#7f8fe0'); hemi.intensity = 0.55; sun.color.set('#9fb0ff'); sun.intensity = 0.7; fill.intensity = 380; },
    dawn() { hemi.color.set('#ffd6c4'); hemi.intensity = 0.9; sun.color.set('#ffb48a'); sun.intensity = 1.8; fill.intensity = 200; },
  };
  return { root, ...R, show, tune, hemi, sun, fill, makeRolla, makeCat, G, box, mat, canvasTex };
}
