// Shared world for "You Wake Up In A Town Where Everyone Is Frozen" (a snow globe on a giant kid's shelf).
// makeWorld returns named groups: town (street, houses, bakery, lamps, snow), tower (clock tower with open face + key),
// glass (dome), bedroom (giant shelf + room, hidden by default), lights. Chapters add/hide groups as needed.
export const PALETTE = {
  sky: '#1c2552', snow: '#f4f8ff', brick: [[190, 96, 84], [96, 130, 190], [214, 170, 90]], roof: '#3c2f4a',
  warm: '#ffc873', brass: '#d9a441', cobble: '#6a6578', wood: '#8a5a34',
};

export const CAST = {
  pip: { skin: '#ffdbac', shirt: '#f59e0b', pants: '#1d4ed8', shoe: '#111', shirtStyle: 'tee', hair: 'short', hairColor: '#7c2d12' },
  nanaDot: { skin: '#e0ac69', shirt: '#f9a8d4', pants: '#6b7280', shoe: '#111', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#e5e7eb', hat: 'chef', hatColor: '#ffffff' },
  mayorBrisk: { skin: '#f1c27d', shirt: '#7f1d1d', pants: '#1c1917', shoe: '#0b0b0f', shirtStyle: 'suit', longSleeve: true, hat: 'police', hatColor: '#111827', beard: '#3b2a1a' },
  townsfolk: [
    { skin: '#8d5524', shirt: '#2f6b3a', pants: '#3b2f22', shoe: '#111', shirtStyle: 'plaid', longSleeve: true, hat: 'cap', hatColor: '#1d4ed8' },
    { skin: '#ffdbac', shirt: '#7c3aed', pants: '#1f2937', shoe: '#111', shirtStyle: 'hoodie', longSleeve: true, hair: 'ponytail', hairColor: '#111' },
    { skin: '#c68642', shirt: '#0f766e', pants: '#334155', shoe: '#111', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'afro', hairColor: '#111' },
  ],
};

export function makeWorld(THREE, RoundedBoxGeometry, opts = {}) {
  let sd = opts.seed || 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const mat = (c, r = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const box = (w, h, d, m, r = 0.04) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

  const root = new THREE.Group();
  const town = new THREE.Group(), tower = new THREE.Group(), glass = new THREE.Group(), bedroom = new THREE.Group(), lights = new THREE.Group();
  root.add(town, tower, glass, bedroom, lights);

  // ---- lighting: cosy dusk inside the globe ----
  const hemi = new THREE.HemisphereLight('#aab8ff', '#4a3a5a', 1.1); lights.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d0', 1.5); sun.position.set(-10, 20, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  lights.add(sun, sun.target);

  // ---- ground: snowy cobble street ----
  const cobble = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#2b2838'; g.fillRect(0, 0, w, w);
    const rows = 11, rh = w / rows;
    for (let r = 0; r < rows; r++) { let x = -rnd() * 60; while (x < w) { const sw = 70 + rnd() * 60, y = r * rh, v = 100 + rnd() * 40;
      g.fillStyle = `rgb(${v},${v - 6},${v + 14})`; g.beginPath(); g.roundRect ? g.roundRect(x + 5, y + 5, sw - 10, rh - 10, 14) : g.rect(x + 5, y + 5, sw - 10, rh - 10); g.fill(); x += sw; } }
  }, [8, 20]);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(9, 46), new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.7 }));
  street.rotation.x = -Math.PI / 2; street.position.z = -8; street.receiveShadow = true; town.add(street);
  const snowGround = new THREE.Mesh(new THREE.CircleGeometry(30, 48), mat(PALETTE.snow, 0.95)); snowGround.rotation.x = -Math.PI / 2; snowGround.position.y = -0.02; snowGround.receiveShadow = true; town.add(snowGround);
  for (const sx of [-1, 1]) { const walk = box(2.4, 0.14, 46, mat('#e7edf9', 0.9), 0.04); walk.position.set(sx * 5.7, 0.07, -8); town.add(walk); }

  // ---- houses with snowy roofs ----
  const brickMats = PALETTE.brick.map((b) => new THREE.MeshStandardMaterial({ color: `rgb(${b[0]},${b[1]},${b[2]})`, roughness: 0.9 }));
  const winM = new THREE.MeshStandardMaterial({ color: '#ffe3a1', emissive: '#ffb347', emissiveIntensity: 1.2, roughness: 0.4 });
  const snowM = mat(PALETTE.snow, 0.95), roofM = mat(PALETTE.roof, 0.8);
  const house = (x, z, w, h, side) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; town.add(g);
    const body = box(w, h, 4, brickMats[Math.floor(rnd() * 3)], 0.05); body.position.y = h / 2; g.add(body);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2.0 + rnd(), 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75); roof.position.y = h + 1.0; roof.castShadow = true; g.add(roof);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.55, 1.2, 4, 1), snowM); cap.rotation.y = Math.PI / 4; cap.scale.set(1, 1, 0.75); cap.position.y = h + 1.45; g.add(cap);
    for (let fl = 0; fl < Math.max(1, Math.floor(h / 2.4)); fl++) for (let i = 0; i < Math.max(1, Math.floor(w / 1.9)); i++) {
      const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.95), winM); wn.position.set(-w / 2 + 1 + i * 1.8, 1.8 + fl * 2.3, 2.02); g.add(wn);
    }
    const door = box(1.0, 1.9, 0.1, mat('#5a3a22', 0.7), 0.03); door.position.set(0, 0.95, 2.02); g.add(door);
    return g;
  };
  const houses = [];
  for (const side of [-1, 1]) { let z = 10; while (z > -30) { const w = 4 + rnd() * 2, h = 4 + rnd() * 3; if (!(side < 0 && z < -9 && z > -14)) houses.push(house(side * 8.4, z - w / 2, w, h, side)); z -= w + 0.2; } }

  // ---- bakery (left side, near z=-4): striped awning + sign + counter ----
  const bakery = new THREE.Group(); bakery.position.set(-5.2, 0, -4); town.add(bakery);
  const bb = box(5, 3.4, 4, mat('#f6d6a6', 0.8)); bb.position.set(-2.4, 1.7, 0); bakery.add(bb);
  const awn = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ef4444'; g.fillRect(i * w / 8, 0, w / 8, h); } });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 1.4), new THREE.MeshStandardMaterial({ map: awn, roughness: 0.8 })); awning.position.set(0.1, 2.5, 0.6); awning.rotation.z = 0.0; awning.rotation.y = Math.PI / 2; awning.position.set(0.2, 2.5, 0); bakery.add(awning);
  const sign = box(0.15, 0.6, 2.2, mat('#7c4a21'), 0.03); sign.position.set(0.3, 3.0, 0); bakery.add(sign);
  bakery.userData.counter = [-1.2, 0.5, 0];

  // ---- street lamps ----
  const lampM = mat('#1b1b22', 0.5, { metalness: 0.6 }), glowM = new THREE.MeshStandardMaterial({ color: '#ffd28a', emissive: '#ffb347', emissiveIntensity: 2.2 });
  for (const [x, z] of [[-3.6, 3], [3.6, -2], [-3.6, -10], [3.6, -16], [-3.6, -22]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), lampM); p.position.set(x, 1.7, z); p.castShadow = true; town.add(p);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), glowM); hd.position.set(x, 3.5, z); town.add(hd);
    const l = new THREE.PointLight('#ffae5a', 14, 9, 1.7); l.position.set(x, 3.3, z); lights.add(l);
  }

  // ---- clock tower at the end of the street ----
  tower.position.set(0, 0, -26);
  const tb = box(5, 14, 5, mat('#a89cc4', 0.85), 0.06); tb.position.y = 7; tower.add(tb);
  const trim = box(5.6, 0.5, 5.6, mat('#e6dff2', 0.7), 0.05); trim.position.y = 14.2; tower.add(trim);
  const troof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.2, 4.5, 4, 1), roofM); troof.rotation.y = Math.PI / 4; troof.position.y = 16.7; troof.castShadow = true; tower.add(troof);
  const troofSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.6, 2.2, 4, 1), snowM); troofSnow.rotation.y = Math.PI / 4; troofSnow.position.y = 18.0; tower.add(troofSnow);
  const faceTex = canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff7e0'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#3a2a1a'; g.font = 'bold 48px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), w / 2 + Math.cos(a) * 190, w / 2 + Math.sin(a) * 190); } });
  const clockFace = new THREE.Group(); clockFace.position.set(0, 10.5, 2.55); tower.add(clockFace);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.5 })); clockFace.add(disc);
  const hourH = box(0.12, 0.9, 0.06, mat('#2a1a10'), 0.02), minH = box(0.09, 1.35, 0.06, mat('#2a1a10'), 0.02);
  hourH.geometry.translate(0, 0.45, 0); minH.geometry.translate(0, 0.675, 0); hourH.position.z = minH.position.z = 0.06; clockFace.add(hourH, minH);
  // 3:07 frozen: hour hand a little past 3, minute at 7 minutes
  hourH.rotation.z = -(3 + 7 / 60) / 12 * Math.PI * 2; minH.rotation.z = -(7 / 60) * Math.PI * 2;
  const keyG = new THREE.Group(); keyG.position.set(2.6, 12.4, 0); tower.add(keyG);
  const brassM = mat(PALETTE.brass, 0.3, { metalness: 0.8 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 12), brassM); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.5; keyG.add(shaft);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 10, 24), brassM); bow.rotation.y = Math.PI / 2; bow.position.x = 1.25; keyG.add(bow);
  tower.userData = { hourHand: hourH, minuteHand: minH, key: keyG, clockFace, ledge: [0, 9.2, 2.9], top: [0, 12, 0] };

  // ---- glass dome (transparent, use for the reveal) ----
  const dome = new THREE.Mesh(new THREE.SphereGeometry(34, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.14, roughness: 0.05, side: THREE.BackSide, depthWrite: false }));
  glass.add(dome); glass.visible = false;
  // ---- snow flakes (one Points cloud; chapters may animate via userData.flakes) ----
  const N = 700, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - 0.5) * 40; pos[i * 3 + 1] = rnd() * 22; pos[i * 3 + 2] = -8 + (rnd() - 0.5) * 50; }
  const flakeG = new THREE.BufferGeometry(); flakeG.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(flakeG, new THREE.PointsMaterial({ color: '#ffffff', size: 0.12, transparent: true, opacity: 0.9, depthWrite: false })); town.add(flakes);
  town.userData.flakes = { points: flakes, basePos: pos.slice(), fall(t, speed = 0.6) { const a = flakeG.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 1] = ((pos[i * 3 + 1] - t * speed * (0.6 + (i % 7) / 10)) % 22 + 22) % 22; a[i * 3] = pos[i * 3] + Math.sin(t * 0.7 + i) * 0.15; } flakeG.attributes.position.needsUpdate = true; } };

  // ---- giant's bedroom shelf (chapter 6): shelf plank, wall, bed shape, window; hidden by default ----
  const shelf = box(14, 0.5, 4, mat(PALETTE.wood, 0.75), 0.05); shelf.position.set(0, -0.25, 0); bedroom.add(shelf);
  const wall = box(40, 20, 0.5, mat('#7fb5e8', 0.9), 0.02); wall.position.set(0, 9, -3); bedroom.add(wall);
  const bed = box(14, 2.5, 8, mat('#e85d75', 0.8), 0.3); bed.position.set(0, -10, 12); bedroom.add(bed);
  const win = box(7, 7, 0.3, mat('#14183a', 0.4, { emissive: '#223' }), 0.05); win.position.set(14, 10, -2.7); bedroom.add(win);
  const toyCols = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7', '#14b8a6'];
  for (let i = 0; i < 9; i++) { const t = box(0.9, 1.3 + rnd() * 0.6, 0.8, mat(toyCols[i % 6], 0.6), 0.1); t.position.set(-6 + i * 1.6, 0.65, -1.2 + (i % 2) * 0.5); bedroom.add(t); }
  bedroom.userData = { globePos: [0, 0, 0] }; bedroom.visible = false; bedroom.position.set(0, 0, 0);

  return { root, town, tower, glass, bedroom, lights, bakery, houses, sun, hemi, spots: { bakery: [-5, 0, -4], tower: [0, 0, -26], bedroomHero: [-2, 0.5, 6], street: [0, 0, 0] } };
}
