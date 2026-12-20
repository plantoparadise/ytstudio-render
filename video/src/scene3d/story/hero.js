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
  const hoodie = o.hoodie || '#1b1b21', pants = o.pants || '#121216', shoe = o.shoe || '#f4f4f5', skin = o.skin || HUSSLY_HERO.skin, accent = o.accent || '#e11d2a';
  const cloth = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r, bumpMap: knitTex(THREE), bumpScale: 0.5 });
  const put = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o2 = new THREE.Mesh(geo, m); o2.position.set(x, y, z); o2.scale.set(sx, sy, sz); o2.castShadow = o2.receiveShadow = true; parent.add(o2); return o2; };
  const keep = new Set(); a.joints.head.traverse((x) => keep.add(x)); Object.values(a.hands).forEach((h) => h.traverse((x) => keep.add(x)));
  const hideIn = (root) => root.traverse((x) => { if (x.isMesh && !keep.has(x)) { x.material = x.material.clone(); x.material.visible = false; x.castShadow = false; } });
  hideIn(a.parts.torso);
  for (const k of ['leftLeg', 'rightLeg']) hideIn(a.joints[k]);
  const T = a.joints.torso;
  const sm0 = () => new THREE.MeshStandardMaterial({ color: shoe, roughness: 0.5 });
  const hm = cloth(hoodie), dark = cloth('#111115'), red = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5, emissive: accent, emissiveIntensity: 0.25 });

  // ---- hoodie body: lathe, then sculpted: sloped shoulders, flatter front/back, slight chest, loose hem
  const prof = [[0, -0.36], [0.9, -0.38], [0.97, -0.3], [0.95, -0.16], [0.9, -0.04], [0.86, 0.35], [0.86, 0.8], [0.92, 1.25], [0.97, 1.58], [0.95, 1.8], [0.8, 1.96], [0.5, 2.06], [0, 2.1]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(prof, 48);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    z *= 0.7;                                                   // oval section
    if (y > 1.45) y -= Math.pow(Math.abs(x) / 0.95, 2) * (y - 1.45) * 0.55; // shoulder slope
    if (z > 0) z *= 1 - 0.12 * Math.max(0, 1 - Math.abs(y - 1.2)); // flatter chest plane
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  put(T, g, hm, 0, 0, 0);
  put(T, new THREE.TorusGeometry(0.92, 0.08, 10, 48), dark, 0, -0.3, 0, 1, 1, 0.72).rotation.x = Math.PI / 2; // hem rib
  put(T, new THREE.TorusGeometry(0.925, 0.02, 6, 48), red, 0, -0.2, 0, 1, 1, 0.72).rotation.x = Math.PI / 2;  // red piping
  // kangaroo pocket: trapezoid with rounded corners, sits on the belly
  const sh = new THREE.Shape(); const w1 = 0.62, w2 = 0.44, h = 0.5, rr = 0.08;
  sh.moveTo(-w1 + rr, 0); sh.lineTo(w1 - rr, 0); sh.quadraticCurveTo(w1, 0, w1 - 0.02, rr); sh.lineTo(w2, h - rr); sh.quadraticCurveTo(w2 - 0.02, h, w2 - rr, h);
  sh.lineTo(-w2 + rr, h); sh.quadraticCurveTo(-w2 + 0.02, h, -w2, h - rr); sh.lineTo(-w1 + 0.02, rr); sh.quadraticCurveTo(-w1, 0, -w1 + rr, 0);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 6 });
  const pocket = put(T, pg, cloth('#17171c'), 0, 0.0, 0.6); pocket.rotation.x = -0.08;
  // neckband + strings (the hood itself is part of the logo head)
  put(T, new THREE.TorusGeometry(0.42, 0.09, 10, 28), dark, 0, 2.0, 0.02, 1, 1, 0.85).rotation.x = Math.PI / 2;
  const str = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.6 });
  for (const sx of [-1, 1]) {
    put(T, new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), str, sx * 0.17, 1.66, 0.62).rotation.z = sx * 0.05;
    put(T, new THREE.CylinderGeometry(0.045, 0.045, 0.1, 8), red, sx * 0.185, 1.32, 0.63);
  }

  // ---- sleeves: tapered lathe tube from inside the shoulder to a ribbed cuff, with a soft elbow fold
  const sp = [[0, 0.32], [0.33, 0.3], [0.37, 0.1], [0.35, -0.35], [0.33, -0.62], [0.34, -0.7], [0.31, -0.78], [0.29, -1.12], [0, -1.16]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  // points must run bottom -> top: the other way the faces point inward and you see through the sleeve into the cuff
  const slg = new THREE.LatheGeometry(sp, 28);
  const handM = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55 });
  for (const [k, sx] of [['leftArm', 1], ['rightArm', -1]]) {
    const j = a.joints[k];
    hideIn(j);
    const sl = put(j, slg, hm, sx * 0.1, -0.08, 0, 1, 1, 0.95); sl.rotation.z = sx * 0.12;
    put(j, new THREE.SphereGeometry(0.42, 22, 16), hm, sx * -0.05, 0.12, 0, 1.15, 0.85, 0.9); // shoulder cap melts into the body
    put(j, new THREE.CylinderGeometry(0.29, 0.27, 0.17, 20), dark, sx * 0.24, -1.22, 0); // cuff
    put(j, new THREE.TorusGeometry(0.3, 0.02, 8, 32), red, sx * 0.235, -1.14, 0).rotation.x = Math.PI / 2;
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
