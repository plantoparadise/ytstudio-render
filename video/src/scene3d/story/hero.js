// THE Hussly main character, built to match the channel logo. Every video's hero is made with:
//   const hero = createHussly(avatarKit, THREE);   // same API as avatarKit.createAvatar (joints, hands, setFace...)
// Look: black hoodie with the HOOD UP, big shaggy black hair with bangs over the forehead, black face mask
// with red HUSSLY, plain black Roblox eyes with a determined slant, a faint red rim glow. Never change his look.
// Acting = eyes (setFace) + body. setFace names: neutral talk smug angry deadpan happy joy grin shock panic terror
// scared worried sad confused sleep.

export const HUSSLY_HERO = {
  skin: '#f0c9a0', shirt: '#0c0c0f', shirtStyle: 'hoodie', longSleeve: true, accent: '#e11d2a',
  hair: undefined, pants: '#101013', shoe: '#e5e7eb', height: 0.94,
  mask: { color: '#0b0b0d', text: 'HUSSLY', textColor: '#e11d2a' },
};

const faceCache = new Map();
function huslyFace(THREE, skin, name) {
  const key = name;
  if (faceCache.has(key)) return faceCache.get(key);
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'); g.scale(2, 2);
  const ink = '#111114', L = 74, R = 182, Y = 112;
  const oval = (x, y, rw, rh) => { g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); g.fill(); };
  const shine = (x, y, r) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  // skin-colored lid that cuts the top of an eye (slant = determined / sad)
  const lid = (x, inner, outer, side) => { g.fillStyle = skin; g.beginPath(); g.moveTo(x - 30 * side, Y - 40); g.lineTo(x - 22 * side, Y + outer); g.lineTo(x + 22 * side, Y + inner); g.lineTo(x + 30 * side, Y - 40); g.closePath(); g.fill(); };
  const brow = (x0, y0, x1, y1, w = 7) => { g.strokeStyle = ink; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const n = String(name || 'neutral').toLowerCase();
  if (['happy', 'joy', 'grin', 'love'].includes(n)) {
    g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'round';
    for (const x of [L, R]) { g.beginPath(); g.arc(x, Y + 8, 17, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  } else if (['shock', 'panic', 'terror', 'scared', 'scream'].includes(n)) {
    oval(L, Y, 19, 27); oval(R, Y, 19, 27); shine(L - 5, Y - 9, 5); shine(R - 5, Y - 9, 5);
    if (n !== 'shock') { brow(L - 18, Y - 30, L + 14, Y - 38); brow(R + 18, Y - 30, R - 14, Y - 38); }
  } else if (['worried', 'sad', 'teary', 'cry'].includes(n)) {
    oval(L, Y + 2, 12, 18); oval(R, Y + 2, 12, 18); shine(L - 4, Y - 6, 3.5); shine(R - 4, Y - 6, 3.5);
    lid(L, -14, -2, -1); lid(R, -14, -2, 1); // outer corners drop
  } else if (n === 'sleep') {
    brow(L - 16, Y + 4, L + 16, Y + 4, 6); brow(R - 16, Y + 4, R + 16, Y + 4, 6);
  } else if (n === 'confused' || n === 'sus') {
    oval(L, Y, 12, 18); shine(L - 4, Y - 7, 3.5);
    oval(R, Y + 3, 12, 11); brow(R - 18, Y - 22, R + 16, Y - 30);
  } else { // neutral / talk / smug / angry / deadpan: the logo look (black ovals, lids slanted down toward the nose)
    const hard = n === 'angry' ? 8 : 0;
    oval(L, Y + 2, 19, 25); oval(R, Y + 2, 19, 25);
    lid(L, -6 + hard, -16, 1); lid(R, -6 + hard, -16, -1);
    // heavy brows slanting down to the nose (the logo's look); angrier = lower and steeper
    brow(L - 20, Y - 24 + hard * 0.5, L + 17, Y - 13 + hard, 9); brow(R + 20, Y - 24 + hard * 0.5, R - 17, Y - 13 + hard, 9);
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  faceCache.set(key, tex); return tex;
}

export function createHussly(avatarKit, THREE, opts = {}) {
  const a = avatarKit.createAvatar(HUSSLY_HERO, { name: opts.name || 'hussly' });
  // find the head mesh + face plane the kit built
  let head = null;
  a.joints.head.traverse((o) => { if (!head && o.isMesh && o.geometry?.parameters?.width === 1.36) head = o; });
  if (!head) return a;
  const face = head.children.find((o) => o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.geometry.parameters.width > 1);
  const black = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.8 });
  const hairM = new THREE.MeshStandardMaterial({ color: '#111116', roughness: 0.85, metalness: 0.0, flatShading: true });
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; head.add(o); return o; };
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---- hood: sits BEHIND the hair (back of head, sides, around the neck), wide open at the front
  const black2 = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.85, side: THREE.DoubleSide });
  const open = 2.5;
  const hood = add(new THREE.SphereGeometry(0.96, 28, 18, Math.PI / 2 + open / 2, Math.PI * 2 - open, 0.25, Math.PI * 0.8), black2, 0, -0.12, -0.2);
  hood.scale.set(1.1, 1.0, 1.0);
  for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 6), new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.6 }), sx * 0.28, -0.95, 0.62); // drawstrings
  // ---- hair: big shaggy mass ON TOP spilling over the hood, bangs down to the eyes
  const spike = (r, h) => new THREE.ConeGeometry(r, h, 5);
  add(new THREE.SphereGeometry(0.72, 14, 10), hairM, 0, 0.5, -0.08).scale.set(1.15, 0.72, 1.05);
  for (let i = 0; i < 90; i++) {
    const th = rnd() * Math.PI * 2, ph = 0.2 + rnd() * 1.25;
    const dir = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * 1.15, Math.cos(ph) * 0.9, Math.sin(ph) * Math.sin(th) * 0.95);
    if (dir.z > 0.45 && dir.y < 0.5) continue; // keep the face clear (bangs handle the front)
    const len = 0.42 + rnd() * 0.4;
    const o = add(spike(0.1 + rnd() * 0.07, len), hairM, dir.x * 0.72, 0.46 + dir.y * 0.42, dir.z * 0.7 - 0.05);
    const d = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.6, 0.15, (rnd() - 0.5) * 0.5)).normalize();
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  }
  for (let i = 0; i < 14; i++) { // bangs: dense, jagged, tips just above the eyes
    const x = -0.66 + i * 0.1 + (rnd() - 0.5) * 0.04, len = 0.3 + rnd() * 0.14 - Math.abs(x) * 0.08;
    const bn = add(spike(0.075 + rnd() * 0.04, len), hairM, x, 0.42 - len * 0.38, 0.62 + rnd() * 0.05);
    bn.rotation.set(Math.PI - 0.18, 0, x * 0.5 + (rnd() - 0.5) * 0.35);
  }
  // ---- faint red rim glow from behind (the logo's red light)
  const glow = new THREE.PointLight('#ff2030', 4.5, 4, 1.4); glow.position.set(0, 0.3, -1.2); head.add(glow);
  const ac = document.createElement('canvas'); ac.width = ac.height = 128; const ag = ac.getContext('2d');
  const gr = ag.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,40,50,0.9)'); gr.addColorStop(0.45, 'rgba(220,20,40,0.35)'); gr.addColorStop(1, 'rgba(120,0,10,0)');
  ag.fillStyle = gr; ag.fillRect(0, 0, 128, 128);
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(ac), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
  aura.scale.set(3.4, 3.8, 1); aura.position.set(0, -0.2, -1.0); aura.renderOrder = -1; head.add(aura); // red aura behind him (logo)

  // ---- logo eyes on the face plane
  if (face) {
    const skin = HUSSLY_HERO.skin; let cur = null;
    a.setFace = (nm) => { if (nm === cur) return; cur = nm; face.material.map = huslyFace(THREE, skin, nm); face.material.needsUpdate = true; a.currentFace = nm; };
    a.setFace('neutral');
  }
  return a;
}


// ---- Soft cartoon body (not Roblox boxes): rounded hoodie with pocket, cuffs and strings, soft sleeves,
// mitten hands, rounded pants, chunky sneakers. Rides the same rig joints, so every pose/walk still works.
let _knit = null;
function knitTex(THREE) {
  if (_knit) return _knit;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) { const v = 118 + ((x * 7 + y * 13) % 23); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 2); }
  _knit = new THREE.CanvasTexture(c); _knit.wrapS = _knit.wrapT = THREE.RepeatWrapping; _knit.repeat.set(3, 3);
  return _knit;
}
// parametric cloth surface: f(u, v) -> [x, y, z], u around, v along
function loft(THREE, nu, nv, f, closed = true) {
  const P = [], UV = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...f(i / nu, j / nv)); UV.push((i / nu) * 4, (j / nv) * 1.5); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  if (closed) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3().fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } // no seam
  return g;
}
// ONE outfit in one cloth: fitted mask over mouth and neck, tucked into the hoodie; the hood lies folded on his back and crosses in a V on the chest.
function collarAndHood(a, THREE, put, hm, red, topY, label) {
  const T = a.joints.torso, gs = (x, w) => Math.exp(-(x * x) / (w * w)), mixv = (A, v) => { let i = 0; while (i < A.length - 2 && v > A[i + 1][0]) i++; const q = Math.max(0, Math.min(1, (v - A[i][0]) / (A[i + 1][0] - A[i][0]))), k = q * q * (3 - 2 * q); return A[i].map((x, n) => x + (A[i + 1][n] - x) * k); };
  const sm = (a0, b0, x) => { const q = Math.max(0, Math.min(1, (x - a0) / (b0 - a0))); return q * q * (3 - 2 * q); };
  // fitted mask: over the nose bridge, down the cheeks, under the chin, gathered around the neck, then inside the hoodie. It sits on the head, so it turns with him.
  //          v     rx    rz    cz
  const M = [[0, 0.50, 0.46, 0.0], [0.34, 0.49, 0.46, 0.0], [0.50, 0.53, 0.55, 0.03], [0.64, 0.615, 0.665, 0.05], [0.84, 0.672, 0.70, 0.05], [1.0, 0.675, 0.70, 0.05]];
  const top = topY - a.joints.torso.worldToLocal(a.joints.head.getWorldPosition(new THREE.Vector3())).y, mh = 0.98;
  const mask = (th, v, off = 0) => {
    const c = Math.cos(th), s = Math.sin(th), w = Math.min(1, v), [, rx, rz, cz] = mixv(M, w), f = Math.max(0, c), A = Math.abs(Math.atan2(s, c));
    const nose = 0.085 * gs(A, 0.26) * gs(w - 0.90, 0.13), chin = 0.035 * gs(A, 0.38) * gs(w - 0.63, 0.07), mouth = -0.018 * gs(A, 0.45) * gs(w - 0.755, 0.05);
    const pull = 0.007 * sm(0.45, 0.9, A) * sm(2.4, 1.7, A) * Math.sin(w * 34 - A * 7) * sm(0.5, 0.62, w) * sm(1.0, 0.9, w); // cloth pulled from the nose to the ears
    const neck = 0.02 * sm(0.58, 0.48, w) * Math.sin(w * 62 + 1.1 * Math.sin(th * 2 + 0.6)); // gathers on the neck
    const q = 1 + nose + chin + mouth + pull + neck + off - (v > 1 ? (v - 1) * 0.9 : 0);
    const edge = 0.04 * gs(A, 0.17) + 0.13 * sm(0.62, 1.35, A); // top line: up on the nose, low under the eyes, up to the ears
    return [s * rx * q, top - mh * (1 - w) + edge * sm(0.6, 1, w) - (v > 1 ? (v - 1) * 0.7 : 0), cz + c * rz * q];
  };
  put(a.joints.head, loft(THREE, 144, 96, (u, v) => mask(u * Math.PI * 2, v * 1.08)), hm, 0, 0, 0);
  const hemLine = Array.from({ length: 72 }, (_, i) => new THREE.Vector3(...mask((i / 72) * Math.PI * 2, 0.955, 0.001))); // sewn hem, same black
  put(a.joints.head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hemLine, true), 160, 0.007, 6, true), hm, 0, 0, 0);
  // the hood: one roll of cloth, thick and pointed on the back, coming over the shoulders and crossing in a V on the chest
  const SP = Math.PI + 0.07, hood = (u, v) => {
    const ph = (u * 2 - 1) * SP, P = Math.abs(ph), e = Math.pow(0.5 + 0.5 * Math.cos(Math.min(P, Math.PI)), 0.8), fr = sm(0.9, 3.0, P), end = 1 - 0.5 * sm(SP - 0.06, SP, P);
    const size = (0.215 + 0.205 * e) * end, an = v * Math.PI * 2, back = gs(ph, 0.75), c = Math.cos(an), s = Math.sin(an), V = Math.max(0, 1 - Math.abs(Math.PI - P) / 1.5);
    const crease = 1 - 0.3 * gs(Math.atan2(Math.sin(an - 1.75), Math.cos(an - 1.75)), 0.4) * e, wr = 1, d = 0.74 + 0.14 * e + size * (0.8 - 0.22 * fr) * c * crease * wr;
    const y = 2.0 - 0.035 * P + 0.19 * fr - 0.25 * Math.pow(V, 1.5) + size * 1.02 * s * crease * wr - (0.16 * back + 0.34 * gs(ph, 0.36)) * Math.max(0, -s) * (0.6 + 0.4 * c) - 0.05 * e * gs(Math.atan2(Math.sin(an - 0.75), Math.cos(an - 0.75)), 0.22);
    return [-Math.sin(ph) * d * (1.04 - 0.1 * fr), y, 0.02 - Math.cos(ph) * d * (0.84 - 0.02 * fr) + (ph > 0 ? 0.012 * sm(2.6, 3.0, P) : 0)];
  };
  put(T, loft(THREE, 160, 48, hood, false), hm, 0, 0, 0);
  const seam = Array.from({ length: 16 }, (_, i) => { const p = hood(0.5, 0.2 - i * 0.026); return new THREE.Vector3(p[0], p[1], p[2] - 0.004); }); // sewn middle seam
  put(T, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam), 40, 0.013, 6), hm, 0, 0, 0);
  // brand printed on the mask, following its curve
  const half = 0.56, lab = put(a.joints.head, loft(THREE, 48, 24, (u, v) => mask((u * 2 - 1) * half, 0.655 + v * 0.235, 0.010), false), label, 0, 0, 0); lab.castShadow = false;
  const q = lab.geometry.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) / 4, q.getY(i) / 1.5);
  // drawstrings out of two eyelets on the hood's edge
  const cord = new THREE.MeshStandardMaterial({ color: '#a9adba', roughness: 0.8 });
  for (const sx of [-1, 1]) {
    const E = hood(0.5 - sx * (Math.PI - 0.40) / SP / 2, 0.955), z1 = 0.80, x = E[0];
    const eye = put(T, new THREE.TorusGeometry(0.034, 0.012, 8, 18), red, E[0], E[1], E[2] + 0.006); eye.rotation.set(0.25, sx * 0.35, 0);
    const pts = [[x, E[1], E[2] - 0.01], [x, E[1] - 0.05, E[2] + 0.03], [x * 0.98, E[1] - 0.2, Math.max(z1, E[2] - 0.01)], [x * 0.96, 1.36, z1 - 0.01], [x * 0.97, 1.14, z1 - 0.025]].map((p) => new THREE.Vector3(...p));
    put(T, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.021, 8), cord, 0, 0, 0); put(T, new THREE.CylinderGeometry(0.029, 0.029, 0.09, 10), red, pts[4].x, pts[4].y - 0.03, pts[4].z);
  }
}
export function softBody(a, THREE, o = {}) {
  const hoodie = o.hoodie || '#141419', pants = o.pants || '#121216', shoe = o.shoe || '#f4f4f5', skin = o.skin || HUSSLY_HERO.skin, accent = o.accent || '#e11d2a';
  const cloth = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r, bumpMap: knitTex(THREE), bumpScale: 0.5 });
  const put = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o2 = new THREE.Mesh(geo, m); o2.position.set(x, y, z); o2.scale.set(sx, sy, sz); o2.castShadow = o2.receiveShadow = true; parent.add(o2); return o2; };
  const keep = new Set(); a.joints.head.traverse((x) => keep.add(x)); Object.values(a.hands).forEach((h) => h.traverse((x) => keep.add(x)));
  const hideIn = (root) => root.traverse((x) => { if (x.isMesh && !keep.has(x)) { x.material = x.material.clone(); x.material.visible = false; x.castShadow = false; } });
  hideIn(a.parts.torso);
  for (const k of ['leftLeg', 'rightLeg']) hideIn(a.joints[k]);
  const T = a.joints.torso;
  const sm0 = () => new THREE.MeshStandardMaterial({ color: shoe, roughness: 0.5 });
  const hm = o.topY ? new THREE.MeshPhysicalMaterial({ color: o.hoodie || '#0f0f14', roughness: 0.72, bumpMap: knitTex(THREE), bumpScale: 0.25, sheen: 1, sheenRoughness: 0.42, sheenColor: new THREE.Color('#2b2e42') }) : cloth(hoodie), dark = o.topY ? hm : cloth('#111115'), red = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5, emissive: accent, emissiveIntensity: 0.25 });

  // ---- hoodie body: lathe, then sculpted: sloped shoulders, flatter front/back, slight chest, loose hem
  const prof = [[0, -0.36], [0.9, -0.38], [0.97, -0.3], [0.95, -0.16], [0.9, -0.04], [0.86, 0.35], [0.86, 0.8], [0.92, 1.25], [0.97, 1.58], [0.95, 1.8], [0.8, 1.96], [0.5, 2.06], [0, 2.1]].map(([r, y]) => new THREE.Vector2(r, y));
  // puffy version: smooth spline profile, full chest, cloth falling over the hem
  const smooth = (pts, n) => new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(n).map((q) => (q.x = Math.max(0, q.x), q));
  const puff = o.topY && smooth([[0, -0.36], [0.5, -0.37], [0.86, -0.35], [0.93, -0.22], [1.0, -0.06], [1.01, 0.14], [0.97, 0.45], [0.95, 0.8], [0.97, 1.15], [0.99, 1.45], [0.95, 1.72], [0.8, 1.94], [0.48, 2.07], [0, 2.1]], 72);
  const g = new THREE.LatheGeometry(puff || prof, puff ? 72 : 48, puff ? Math.PI : 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    z *= puff ? 0.74 + 0.05 * Math.exp(-Math.pow((y - 1.15) / 0.5, 2)) : 0.7;                                                   // oval section
    if (y > 1.45) y -= Math.pow(Math.abs(x) / 0.95, 2) * (y - 1.45) * 0.55; // shoulder slope
    if (z > 0 && !puff) z *= 1 - 0.12 * Math.max(0, 1 - Math.abs(y - 1.2)); // flatter chest plane
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  put(T, g, hm, 0, 0, 0);
  put(T, new THREE.TorusGeometry(0.92, 0.08, 10, 48), dark, 0, -0.3, 0, 1, 0.755, 1).rotation.x = Math.PI / 2; // hem rib
  put(T, new THREE.TorusGeometry(0.925, 0.02, 6, 48), red, 0, o.topY ? -0.2 : -0.16, 0, 1.03, o.topY ? 0.775 : 0.745, 1).rotation.x = Math.PI / 2;  // red piping
  // kangaroo pocket: trapezoid with rounded corners, sits on the belly
  const sh = new THREE.Shape(); const w1 = 0.62, w2 = 0.44, h = 0.5, rr = 0.08;
  sh.moveTo(-w1 + rr, 0); sh.lineTo(w1 - rr, 0); sh.quadraticCurveTo(w1, 0, w1 - 0.02, rr); sh.lineTo(w2, h - rr); sh.quadraticCurveTo(w2 - 0.02, h, w2 - rr, h);
  sh.lineTo(-w2 + rr, h); sh.quadraticCurveTo(-w2 + 0.02, h, -w2, h - rr); sh.lineTo(-w1 + 0.02, rr); sh.quadraticCurveTo(-w1, 0, -w1 + rr, 0);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: o.topY ? 0.07 : 0.03, bevelSize: o.topY ? 0.06 : 0.03, bevelSegments: o.topY ? 10 : 3, curveSegments: 6 });
  const pocket = put(T, pg, hm, 0, puff ? 0.1 : 0.0, puff ? 0.70 : 0.6); pocket.rotation.x = -0.08;
  // neckband + strings (the hood itself is part of the logo head)
  if (o.topY) collarAndHood(a, THREE, put, hm, red, o.topY, o.label);
  else put(T, new THREE.TorusGeometry(0.42, 0.09, 10, 28), dark, 0, 2.0, 0.02, 1, 1, 0.85).rotation.x = Math.PI / 2;
  const str = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.6 });
  if (!o.topY) for (const sx of [-1, 1]) {
    put(T, new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), str, sx * 0.17, 1.66, 0.62).rotation.z = sx * 0.05;
    put(T, new THREE.CylinderGeometry(0.045, 0.045, 0.1, 8), red, sx * 0.185, 1.32, 0.63);
  }

  // ---- sleeves: tapered lathe tube from inside the shoulder to a ribbed cuff, with a soft elbow fold
  const sp = [[0, 0.32], [0.33, 0.3], [0.37, 0.1], [0.35, -0.35], [0.33, -0.62], [0.34, -0.7], [0.31, -0.78], [0.29, -1.12], [0, -1.16]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  // points must run bottom -> top: the other way the faces point inward and you see through the sleeve into the cuff
  const slg = puff ? new THREE.LatheGeometry(smooth([[0, 0.47], [0.2, 0.44], [0.36, 0.31], [0.425, 0.08], [0.42, -0.22], [0.385, -0.5], [0.375, -0.74], [0.385, -0.92], [0.35, -1.05], [0.27, -1.12], [0, -1.14]].reverse(), 60), 40) : new THREE.LatheGeometry(sp, 28);
  const handM = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55 });
  for (const [k, sx] of [['leftArm', 1], ['rightArm', -1]]) {
    const j = a.joints[k];
    hideIn(j);
    const sl = put(j, slg, hm, sx * 0.1, -0.08, 0, 1, 1, 0.95); sl.rotation.z = sx * 0.12;
    if (puff) put(j, new THREE.SphereGeometry(0.43, 36, 24), hm, sx * -0.16, 0.06, 0, 1.25, 0.96, 0.96).rotation.z = sx * -0.35; // shoulder melts into the body
    else put(j, new THREE.SphereGeometry(0.42, 22, 16), hm, sx * -0.05, 0.12, 0, 1.15, 0.85, 0.9); // shoulder cap melts into the body
    put(j, new THREE.CylinderGeometry(0.29, 0.27, 0.17, 20), dark, sx * 0.24, -1.22, 0); // cuff
    put(j, new THREE.TorusGeometry(puff ? 0.325 : 0.3, 0.02, 8, 40), red, sx * (puff ? 0.225 : 0.235), puff ? -1.165 : -1.14, 0).rotation.x = Math.PI / 2;
    // cartoon "C" hand: puffy palm, fat fused fingers curling into a C toward the leg, thumb closing the C
    const hand = new THREE.Group(); hand.position.set(sx * 0.24, -1.5, 0.02); hand.scale.setScalar(1.6); j.add(hand);
    put(hand, new THREE.SphereGeometry(0.21, 24, 18), handM, 0, -0.02, 0, 0.7, 1.0, 1.15);             // palm
    for (let f = 0; f < 4; f++) {
      const z = 0.12 - f * 0.08, len = [0.11, 0.13, 0.125, 0.1][f];
      const fg = new THREE.Group(); fg.position.set(sx * 0.02, -0.15, z); fg.rotation.z = -sx * 0.45; fg.rotation.x = (f - 1.5) * -0.05; hand.add(fg);
      put(fg, new THREE.CapsuleGeometry(0.07, len, 8, 16), handM, 0, -len / 2, 0, 0.92, 1, 1);
      const tip = new THREE.Group(); tip.position.set(0, -len, 0); tip.rotation.z = -sx * 0.95; fg.add(tip);   // curl round into the C
      put(tip, new THREE.SphereGeometry(0.072, 14, 10), handM, 0, 0, 0, 0.92, 1, 1);                  // fused joint, no gap
      put(tip, new THREE.CapsuleGeometry(0.066, len * 0.7, 8, 14), handM, 0, -len * 0.35, 0, 0.92, 1, 1);
    }
    const thg = new THREE.Group(); thg.position.set(sx * -0.02, -0.06, 0.17); thg.rotation.set(0.35, 0, -sx * 0.55); hand.add(thg);
    put(thg, new THREE.CapsuleGeometry(0.075, 0.14, 8, 16), handM, 0, -0.1, 0);
  }

  // ---- pants (slightly baggy, bunching over the shoes) + chunky sneakers
  const lp = [[0, 0.1], [0.4, 0.08], [0.39, -0.6], [0.37, -1.2], [0.4, -1.4], [0.41, -1.55], [0, -1.57]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  const lg = new THREE.LatheGeometry(lp, 24);
  for (const [k, sx] of [['leftLeg', 1], ['rightLeg', -1]]) {
    const j = a.joints[k];
    put(j, lg, cloth(pants, 0.85), sx * 0.02, 0, 0, 1, 1, 0.95);
    // sneaker (low-profile, Nike-like): foot-shaped sole, smooth sculpted upper, curved red swoosh, laces, dark collar
    const shoeG = new THREE.Group(); shoeG.position.set(sx * 0.02, -2.0, 0.08); shoeG.scale.set(1.18, 1.1, 1.12); j.add(shoeG);
    const outline = [[0, -0.44], [0.18, -0.41], [0.25, -0.3], [0.26, -0.05], [0.3, 0.2], [0.31, 0.38], [0.25, 0.56], [0.12, 0.65], [0, 0.67]];
    const fp = new THREE.Shape(); fp.moveTo(0, -0.44);
    for (const [x, z] of outline.slice(1)) fp.lineTo(x, z);
    for (const [x, z] of outline.slice(0, -1).reverse()) fp.lineTo(-x, z);
    const soleGeo = new THREE.ExtrudeGeometry(fp, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 4, curveSegments: 12 });
    soleGeo.rotateX(Math.PI / 2); soleGeo.translate(0, 0.135, 0);
    put(shoeG, soleGeo, new THREE.MeshStandardMaterial({ color: '#f1f1f3', roughness: 0.6 }), 0, 0, 0);
    const outsole = new THREE.ExtrudeGeometry(fp, { depth: 0.02, bevelEnabled: false }); outsole.rotateX(Math.PI / 2); outsole.translate(0, 0.02, 0);
    put(shoeG, outsole, new THREE.MeshStandardMaterial({ color: '#d4d4d8', roughness: 0.9 }), 0, 0, 0, 1.03, 1, 1.02); // light grey outsole
    // upper: a sphere sculpted into a shoe (flat bottom, high heel collar, low rounded toe, wider forefoot)
    const ug = new THREE.SphereGeometry(1, 40, 24); const up = ug.attributes.position;
    for (let i = 0; i < up.count; i++) {
      const x = up.getX(i), y = up.getY(i), z = up.getZ(i);
      const zz = z * 0.53 + 0.1;                                   // -0.43 .. 0.63 along the foot
      const u = Math.max(0, (zz + 0.43) / 1.06); /* never below 0: pow() gave NaN at the heel = black frames with bloom */                               // 0 heel .. 1 toe
      const half = 0.26 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.15));  // chunky, wide all the way
      const h = 0.4 - 0.1 * Math.pow(u, 1.4);                      // puffy: stays tall to a round toe
      up.setXYZ(i, x * half, 0.15 + Math.max(y, -0.05) * h, zz);
    }
    ug.computeVertexNormals();
    put(shoeG, ug, sm0(), 0, 0, 0);
        for (let l = 0; l < 4; l++) { const z = -0.02 + l * 0.1, yy = 0.15 + (0.4 - 0.1 * Math.pow((z + 0.43) / 1.06, 1.4)) * Math.sqrt(Math.max(0, 1 - ((z - 0.1) / 0.53) ** 2)) + 0.005; put(shoeG, new THREE.CapsuleGeometry(0.014, 0.17, 4, 6), new THREE.MeshStandardMaterial({ color: '#e4e4e7' }), 0, yy, z).rotation.z = Math.PI / 2; } // laces
  }
  return a;
}

// ---- Exact logo hero: 3D model generated from the logo (public/models/hussly.glb, TRELLIS image-to-3D).
// The model is the head + hair + mask + hood; it replaces the kit head and rides the head joint, the body stays the black hoodie rig.
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { staticFile } from 'remotion';
// repaint the face strip (hair sits in front, z > 0.28): clean skin, then two mirrored eyes
const EYE_GLSL = `
varying vec3 vObj;
vec3 hEyes(vec3 c) {
  if (vObj.y < -0.117 || (vObj.y < -0.05 && vObj.z < 0.17 && length(vObj.xz) > 0.322) || (vObj.y < -0.08 && length(vObj.xz) > 0.3)) discard; // the model's own lumpy cowl: replaced by the one-piece hoodie
  if (vObj.z < 0.2 || vObj.z > 0.276) return c;
  vec2 p = vec2(vObj.x - 0.007, vObj.y + 0.06);
  float k = smoothstep(0.125, 0.105, abs(p.x)) * smoothstep(-0.05, -0.04, p.y) * smoothstep(0.055, 0.045, p.y);
  if (k <= 0.) return c;
  vec2 q = p * 10.; float a = q.x * q.x, b = q.y;
  vec3 skin = vec3(0.1901, 0.0756, 0.0199) + b * vec3(-0.3424, -0.1677, -0.0460) + b * b * vec3(-0.0096, 0.0414, 0.0155) + a * (vec3(-0.1442, -0.0604, -0.0159) + b * vec3(0.0808, 0.0759, 0.0248) + b * b * vec3(0.0101, -0.0196, -0.0127));
  c = mix(c, clamp(skin, 0., 1.), k);
  vec2 e = vec2(abs(p.x) - 0.047, p.y + 0.006);
  float r = length(e / vec2(0.0145, 0.028)) - 1., w = max(fwidth(r), 0.02), lid = e.y - 0.0155 - e.x * 0.35; // slanted lids = calm, determined
  float eye = smoothstep(w, -w, r) * smoothstep(0.0012, -0.0012, lid);
  return mix(c, vec3(0.0015, 0.0015, 0.003), eye);
}`;
const eyeFix = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + EYE_GLSL)
    .replace('#include <map_fragment>', 'diffuseColor.rgb *= hEyes(texture2D(map, vMapUv).rgb);')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= hEyes(texture2D(emissiveMap, vEmissiveMapUv).rgb);');
};
let glbPromise = null;
export const HUSSLY_GLB = { scale: 2.5, y: 0.32, z: 0.05, ry: 0, label: [0, -0.17, 1.13] }; // fit inside the head joint (head is 1.36 units wide)
export async function createHusslyGLB(avatarKit, THREE, opts = {}) {
  const a = avatarKit.createAvatar({ ...HUSSLY_HERO, mask: undefined }, { name: opts.name || 'hussly' });
  try {
    glbPromise = glbPromise || new GLTFLoader().loadAsync(staticFile('models/hussly.glb'));
    const gltf = await glbPromise;
    const model = gltf.scene.clone(true);
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; const m = o.material; if (m) { m.metalness = 0; m.roughness = 0.75; m.color = new THREE.Color(2.2, 2.2, 2.2); m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.6; m.onBeforeCompile = eyeFix; m.needsUpdate = true; } } });
    let head = null;
    a.joints.head.traverse((o) => { if (!head && o.isMesh && o.geometry?.parameters?.width === 1.36) head = o; });
    if (head) { head.visible = false; head.children.forEach((c) => (c.visible = false)); }
    const holder = new THREE.Group();
    const c = HUSSLY_GLB; holder.scale.setScalar(c.scale); holder.position.set(0, (head ? head.position.y : 0.62) + c.y, c.z); holder.rotation.y = c.ry;
    holder.add(model); a.joints.head.add(holder);
    // red HUSSLY on the mask (lost in the 3D conversion), brushed like the logo
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const g = cv.getContext('2d');
    g.font = 'italic 900 118px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.translate(256, 84); g.rotate(-0.05); g.fillStyle = '#e8192c'; g.fillText('HUSSLY', 0, 0);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 30; i++) g.fillRect(-240 + ((i * 97) % 480), -55 + ((i * 53) % 110), 16 + (i % 5) * 7, 3);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.MeshStandardMaterial({ map: tx, transparent: true, emissive: '#ff2030', emissiveMap: tx, emissiveIntensity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    // black mask behind the collar, so nothing shows when he looks up
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.645, 36, 18, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: '#101014', roughness: 0.9 })); inner.position.set(0, holder.position.y - 0.114 * c.scale, c.z); a.joints.head.add(inner);
    a.root.updateMatrixWorld(true); const top = a.joints.torso.worldToLocal(a.joints.head.localToWorld(new THREE.Vector3(0, holder.position.y - 0.109 * c.scale, 0))).y;
    const glow = new THREE.PointLight('#ff2030', 4.5, 4, 1.4); glow.position.set(0, 0.9, -1.2); a.joints.head.add(glow);
    a.setFace = (nm) => { a.currentFace = nm; }; // face is baked into the model (logo eyes)
    a.glb = holder;
    if (opts.soft !== false) softBody(a, THREE, { topY: top, label });
    return a;
  } catch (e) {
    console.error('hussly.glb failed, using built hero', e);
    return createHussly(avatarKit, THREE, opts);
  }
}
