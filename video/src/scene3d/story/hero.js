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
export function softBody(a, THREE, o = {}) {
  const hoodie = o.hoodie || '#1b1b21', pants = o.pants || '#101013', shoe = o.shoe || '#f4f4f5', skin = o.skin || HUSSLY_HERO.skin, accent = o.accent || '#e11d2a';
  const cloth = (c, r = 0.92) => new THREE.MeshStandardMaterial({ color: c, roughness: r, bumpMap: knitTex(THREE), bumpScale: 0.6 });
  const put = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o2 = new THREE.Mesh(geo, m); o2.position.set(x, y, z); o2.scale.set(sx, sy, sz); o2.castShadow = o2.receiveShadow = true; parent.add(o2); return o2; };
  // hide the box body (keep the head, hand mounts and joints)
  const keep = new Set(); a.joints.head.traverse((x) => keep.add(x)); Object.values(a.hands).forEach((h) => h.traverse((x) => keep.add(x)));
  const hideIn = (root) => root.traverse((x) => { if (x.isMesh && !keep.has(x)) { x.material = x.material.clone(); x.material.visible = false; x.castShadow = false; } });
  hideIn(a.parts.torso);
  for (const k of ['leftLeg', 'rightLeg']) hideIn(a.joints[k]);
  const T = a.joints.torso;
  // hoodie body: lathe profile, oval section, soft shoulders, ribbed hem
  const prof = [[0, -0.34], [0.88, -0.36], [0.95, -0.28], [0.93, -0.16], [0.9, -0.06], [0.86, 0.4], [0.85, 0.75], [0.9, 1.25], [0.96, 1.6], [0.92, 1.86], [0.72, 2.0], [0.42, 2.08], [0, 2.1]].map(([r, y]) => new THREE.Vector2(r, y));
  const hm = cloth(hoodie);
  put(T, new THREE.LatheGeometry(prof, 40), hm, 0, 0, 0, 1.0, 1, 0.74);
  put(T, new THREE.TorusGeometry(0.9, 0.09, 10, 40), cloth('#0c0c0f'), 0, -0.26, 0, 1, 1, 0.76).rotation.x = Math.PI / 2; // hem rib
  const red = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5, emissive: accent, emissiveIntensity: 0.25 });
  put(T, new THREE.TorusGeometry(0.905, 0.022, 6, 48), red, 0, -0.15, 0, 1, 1, 0.76).rotation.x = Math.PI / 2; // red piping
  // kangaroo pocket
  const pk = put(T, new THREE.CapsuleGeometry(0.28, 0.9, 6, 16), cloth('#18181d'), 0, 0.3, 0.62, 1, 1, 0.22); pk.rotation.z = Math.PI / 2;
  // collar (the hood bunched behind the neck) + strings
  put(T, new THREE.TorusGeometry(0.5, 0.17, 10, 28), hm, 0, 2.02, -0.04, 1, 1, 0.9).rotation.x = Math.PI / 2;
  const str = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.6 });
  for (const sx of [-1, 1]) {
    const s1 = put(T, new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6), str, sx * 0.2, 1.66, 0.72); s1.rotation.z = sx * 0.06;
    put(T, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8), new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5 }), sx * 0.22, 1.28, 0.73); // red aglets
  }
  // sleeves + mitten hands on the arm joints (the joint itself is the shoulder pivot)
  for (const [k, sx] of [['leftArm', 1], ['rightArm', -1]]) {
    const j = a.joints[k];
    hideIn(j);
    const sl = put(j, new THREE.CapsuleGeometry(0.31, 1.3, 8, 20), hm, sx * 0.3, -0.45, 0, 1, 1, 0.95); sl.rotation.z = sx * 0.1;
    put(j, new THREE.SphereGeometry(0.36, 20, 14), hm, sx * 0.16, 0.2, 0, 1.2, 0.8, 0.95); // shoulder blends into the body
    put(j, new THREE.CylinderGeometry(0.3, 0.28, 0.2, 18), cloth('#0c0c0f'), sx * 0.39, -1.3, 0); // cuff
    put(j, new THREE.TorusGeometry(0.3, 0.02, 6, 24), red, sx * 0.385, -1.19, 0).rotation.x = Math.PI / 2;
    const hand = put(j, new THREE.SphereGeometry(0.34, 20, 16), new THREE.MeshStandardMaterial({ color: skin, roughness: 0.6 }), sx * 0.41, -1.56, 0.05, 0.9, 1.08, 0.85);
    put(hand, new THREE.SphereGeometry(0.13, 12, 10), hand.material, sx * -0.3, 0.12, 0.12); // thumb
  }
  // pants + sneakers on the leg joints
  for (const [k, sx] of [['leftLeg', 1], ['rightLeg', -1]]) {
    const j = a.joints[k];
    put(j, new THREE.CapsuleGeometry(0.45, 1.05, 8, 18), cloth(pants, 0.85), sx * 0.02, -0.82, 0, 1, 1, 0.95);
    put(j, new THREE.CylinderGeometry(0.47, 0.5, 0.3, 18), cloth(pants, 0.85), sx * 0.02, -1.42, 0); // hem
    const sm = new THREE.MeshStandardMaterial({ color: shoe, roughness: 0.55 });
    put(j, new THREE.SphereGeometry(0.5, 24, 16), sm, sx * 0.02, -1.74, 0.2, 1.0, 0.5, 1.45); // chunky toe box
    put(j, new THREE.CylinderGeometry(0.52, 0.55, 0.14, 24), new THREE.MeshStandardMaterial({ color: '#d4d4d8', roughness: 0.7 }), sx * 0.02, -1.93, 0.18, 1, 1, 1.5); // sole
    put(j, new THREE.TorusGeometry(0.3, 0.05, 6, 18), new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.6 }), sx * 0.02, -1.6, 0.42, 1, 0.6, 1).rotation.x = -0.9; // laces hint
  }
  return a;
}

// ---- Exact logo hero: 3D model generated from the logo (public/models/hussly.glb, TRELLIS image-to-3D).
// The model is the head + hair + mask + hood; it replaces the kit head and rides the head joint, the body stays the black hoodie rig.
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { staticFile } from 'remotion';
let glbPromise = null;
export const HUSSLY_GLB = { scale: 2.5, y: 0.32, z: 0.05, ry: 0, label: [0, -0.17, 1.13] }; // fit inside the head joint (head is 1.36 units wide)
export async function createHusslyGLB(avatarKit, THREE, opts = {}) {
  const a = avatarKit.createAvatar({ ...HUSSLY_HERO, mask: undefined }, { name: opts.name || 'hussly' });
  try {
    glbPromise = glbPromise || new GLTFLoader().loadAsync(staticFile('models/hussly.glb'));
    const gltf = await glbPromise;
    const model = gltf.scene.clone(true);
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; const m = o.material; if (m) { m.metalness = 0; m.roughness = 0.75; m.color = new THREE.Color(2.2, 2.2, 2.2); m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.6; m.needsUpdate = true; } } });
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
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.33), new THREE.MeshStandardMaterial({ map: tx, transparent: true, emissive: '#ff2030', emissiveMap: tx, emissiveIntensity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    lab.position.set(c.label[0], (head ? head.position.y : 0.62) + c.label[1], c.label[2]); lab.rotation.x = -0.05; a.joints.head.add(lab);
    const glow = new THREE.PointLight('#ff2030', 4.5, 4, 1.4); glow.position.set(0, 0.9, -1.2); a.joints.head.add(glow);
    a.setFace = (nm) => { a.currentFace = nm; }; // face is baked into the model (logo eyes)
    a.glb = holder;
    if (opts.soft !== false) softBody(a, THREE);
    return a;
  } catch (e) {
    console.error('hussly.glb failed, using built hero', e);
    return createHussly(avatarKit, THREE, opts);
  }
}
