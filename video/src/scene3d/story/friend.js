// THE friend: Hussly's best friend in every video. A poor farmer: frayed straw hat, faded checked shirt, patched overalls,
// rope belt, rolled trousers, worn boots, pitchfork on his back. Humble and calm, secretly as strong as Hussly. Never change his look.
//   const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry);   same API as avatarKit.createAvatar
//   pal.hat (group on his head: pal.hat.visible), pal.makeHat() (a loose copy to hang / throw), pal.fork (pitchfork on his back)
// Voice: "who": "farmer" (tools/gemini_voice.py).
export const FARMER = { skin: '#dba673', shirt: '#9c5a38', pants: '#56617a', shoe: '#4a3122', shirtStyle: 'tee', longSleeve: false, hair: 'short', hairColor: '#7a4a24', height: 0.97 };

export function createFarmer(avatarKit, THREE, RoundedBoxGeometry, { name = 'farmer' } = {}) {
  let sd = 77; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const a = avatarKit.createAvatar(FARMER, { name });
  const tex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const weave = tex(128, 128, (g, w) => { g.fillStyle = '#555'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = ((x + y) / 8) % 2 ? '#ddd' : '#999'; g.fillRect(x + 1, y + 1, 6, 6); } }, false); weave.repeat.set(3, 3);
  const cloth = (map, color = '#ffffff') => new THREE.MeshStandardMaterial({ map, color, roughness: 0.95, bumpMap: weave, bumpScale: 1.6 });
  const check = tex(256, 256, (g, w) => { g.fillStyle = '#a3613d'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(70,30,20,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 26, w); g.fillRect(0, i * 64, w, 26); } g.fillStyle = 'rgba(240,210,160,.35)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 42, 0, 5, w); g.fillRect(0, i * 64 + 42, w, 5); } });
  const denim = tex(256, 256, (g, w) => { g.fillStyle = '#5b6986'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(200,215,240,.13)' : 'rgba(20,25,50,.16)'; g.fillRect(rnd() * w, rnd() * w, 2 + rnd() * 3, 8 + rnd() * 20); } for (let i = 0; i < 6; i++) { const x = rnd() * w, y = rnd() * w, q = g.createRadialGradient(x, y, 0, x, y, 40); q.addColorStop(0, 'rgba(120,85,50,.4)'); q.addColorStop(1, 'rgba(120,85,50,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); } });
  const shirtM = cloth(check), denimM = cloth(denim), boot = new THREE.MeshStandardMaterial({ color: '#4d3323', roughness: 0.8, bumpMap: weave, bumpScale: 0.8 }), wood = new THREE.MeshStandardMaterial({ color: '#8a6238', roughness: 0.85 }), iron = new THREE.MeshStandardMaterial({ color: '#6c6f7a', roughness: 0.45, metalness: 0.7 });
  const put = (p, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);
  const P = a.parts, T = P.torso; T.material = shirtM; T.children.forEach((c) => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; });
  // overalls: trouser top, bib, straps, brass buttons
  put(T, box(2.07, 0.62, 1.09, 0.1), denimM, 0, -0.72, 0); put(T, box(1.22, 0.95, 0.1), denimM, 0, 0.0, 0.52); put(T, box(0.62, 0.36, 0.06), denimM, 0, 0.08, 0.58);
  const brass = new THREE.MeshStandardMaterial({ color: '#c79a45', metalness: 0.8, roughness: 0.35 });
  for (const s of [-1, 1]) { put(T, box(0.22, 0.66, 0.08, 0.03), denimM, s * 0.5, 0.68, 0.52).rotation.z = s * -0.06; put(T, box(0.22, 0.08, 1.1, 0.03), denimM, s * 0.52, 1.0, 0); put(T, box(0.22, 1.5, 0.08, 0.03), denimM, s * 0.36, 0.3, -0.52).rotation.z = s * 0.22; put(T, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), brass, s * 0.5, 0.4, 0.58).rotation.x = Math.PI / 2; }
  // sewn patches (a poor man's clothes: every hole repaired with another colour)
  const patch = (p, w, h, col, x, y, z, rz, ry = 0) => { const t = tex(96, 96, (g, n) => { g.fillStyle = col; g.fillRect(0, 0, n, n); g.strokeStyle = '#eadfc2'; g.lineWidth = 5; g.setLineDash([11, 8]); g.strokeRect(7, 7, n - 14, n - 14); }); const o = put(p, box(w, h, 0.045, 0.02), cloth(t), x, y, z); o.rotation.set(0, ry, rz); };
  patch(T, 0.42, 0.4, '#8a4a3c', -0.66, -0.55, 0.55, 0.12); patch(T, 0.36, 0.34, '#6f7d4c', 0.76, 0.3, 0.51, -0.18);
  // rope belt with a knot
  const ropeT = tex(64, 32, (g, w, h) => { g.fillStyle = '#b8975c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6f5530'; g.lineWidth = 5; for (let x = -32; x < w; x += 16) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 22, 0); g.stroke(); } }); ropeT.repeat.set(6, 1);
  const rope = new THREE.MeshStandardMaterial({ map: ropeT, roughness: 0.95 }); put(T, box(2.14, 0.13, 1.17, 0.06), rope, 0, -0.42, 0); put(T, new THREE.SphereGeometry(0.12, 12, 10), rope, 0.28, -0.42, 0.6); for (const s of [-1, 1]) put(T, new THREE.CylinderGeometry(0.045, 0.03, 0.46, 8), rope, 0.28 + s * 0.07, -0.68, 0.61).rotation.z = s * 0.2;
  // short checked sleeves rolled above the elbow, bare forearms
  for (const k of ['leftArm', 'rightArm']) { P[k].children.forEach((c) => { if (c.isMesh) c.material = shirtM; }); put(P[k], box(1.07, 0.16, 1.07, 0.06), cloth(check, '#e8c8a8'), 0, 0.26, 0); }
  for (const [k, s] of [['leftLeg', 1], ['rightLeg', -1]]) { const L = P[k]; L.material = denimM; L.children.forEach((c) => { if (c.isMesh) c.material = boot; }); put(L, box(1.08, 0.24, 1.08, 0.07), cloth(denim, '#c9d3e6'), 0, -0.48, 0); put(L, box(1.03, 0.42, 1.05, 0.1), boot, 0, -0.74, 0.02); patch(L, 0.42, 0.4, s > 0 ? '#a07a3c' : '#75506a', s * 0.06, 0.05 + s * 0.12, 0.51, s * 0.12); }
  // straw hat: woven, wavy brim, broken straws sticking out
  const strawC = tex(512, 256, (g, w, h) => { g.fillStyle = '#c79f52'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = ['rgba(245,215,140,.55)', 'rgba(110,75,25,.4)', 'rgba(170,125,55,.5)'][i % 3]; g.lineWidth = 1.5; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 12, y + 8 + rnd() * 18); g.stroke(); } g.fillStyle = 'rgba(80,50,15,.35)'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 3); });
  const strawM = new THREE.MeshStandardMaterial({ map: strawC, bumpMap: strawC, bumpScale: 3, roughness: 0.95, side: THREE.DoubleSide }), band = cloth(tex(8, 8, (g) => { g.fillStyle = '#7a3328'; g.fillRect(0, 0, 8, 8); }));
  const hatG = new THREE.LatheGeometry([[1.5, -0.1], [1.42, -0.02], [1.1, 0.0], [0.86, 0.04], [0.8, 0.12], [0.76, 0.5], [0.62, 0.7], [0.3, 0.78], [0.001, 0.79]].map(([x, y]) => new THREE.Vector2(x, y)), 56), hp = hatG.attributes.position;
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i), r = Math.hypot(x, z), an = Math.atan2(z, x), k = Math.max(0, (r - 0.85) / 0.65); hp.setY(i, hp.getY(i) + k * (0.1 * Math.sin(an * 3 + 0.6) - 0.1 * Math.abs(Math.cos(an)) + 0.04 * Math.sin(an * 7))); const j = 1 + k * 0.05 * Math.sin(an * 11); hp.setX(i, x * j); hp.setZ(i, z * j); }
  hatG.computeVertexNormals();
  a.makeHat = () => { const h = new THREE.Group(); put(h, hatG, strawM, 0, 0, 0); const b = put(h, new THREE.CylinderGeometry(0.8, 0.83, 0.17, 40, 1, true), band, 0, 0.17, 0); b.material.side = THREE.DoubleSide; for (let i = 0; i < 26; i++) { const an = (i / 26) * 6.283 + Math.sin(i * 5) * 0.1, r = 1.43 + 0.05 * Math.sin(i * 3), s = put(h, new THREE.CylinderGeometry(0.012, 0.012, 0.2 + 0.12 * Math.abs(Math.sin(i * 7)), 4), strawM, Math.cos(an) * r, -0.05 - 0.1 * Math.abs(Math.cos(an)) + 0.1 * Math.sin(an * 3 + 0.6), Math.sin(an) * r); s.rotation.set(Math.sin(an) * 1.4, 0, -Math.cos(an) * 1.4); } return h; };
  a.hat = a.makeHat(); a.hat.position.set(0, 0.5, -0.04); a.hat.rotation.set(-0.12, 0.3, 0.05); P.head.add(a.hat);
  // pitchfork on his back
  const f = new THREE.Group(); put(f, new THREE.CylinderGeometry(0.055, 0.065, 3.3, 10), wood, 0, 0, 0); put(f, box(0.72, 0.08, 0.08, 0.03), iron, 0, 1.68, 0); for (const x of [-0.32, 0, 0.32]) put(f, new THREE.ConeGeometry(0.045, 0.75, 8), iron, x, 2.05, 0); f.position.set(0, 0.35, -0.72); f.rotation.z = -0.62; T.add(f); a.fork = f;
  a.setFace('deadpan');
  return a;
}
