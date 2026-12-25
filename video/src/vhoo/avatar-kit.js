/**
 * Vhoo Stylized R6 Character Modeling & Grounded Rig Reference Kit (Pure Three.js · Standard Y-up).
 *
 * IMPORTANT — STYLE & RIG REFERENCE ONLY (NOT FIXED CHARACTER TEMPLATES):
 *   Use this kit as a parametric R6 builder & modeling-style reference so every story has an
 *   ORIGINAL, story-matched cast! Pass custom spec objects (`skin`, `shirt`, `accent`, `pants`,
 *   `shirtStyle`, `hair`, `hat`, `glasses`, `height`, custom `shirtTexture`, etc.) and attach
 *   bespoke Three.js accessories to `avatar.parts.head`, `avatar.parts.torso`, or `avatar.hands`.
 *   Avoid reusing unmodified stock presets across different videos.
 *
 * Coordinate system: Standard Three.js right-handed Y-up (+Y up, +Z front face, feet on y = 0).
 * Scale: 1 world unit ≈ 1 meter (default standing height ≈ 1.80m so camera(0, 1.4, 3.8) frames naturally).
 *
 * Recommended custom usage inside scene.js:
 *   const hero = avatarKit.createAvatar({
 *     skin: '#f6d2aa', shirt: '#0d9488', accent: '#f8fafc', pants: '#334155', shoe: '#f8fafc',
 *     shirtStyle: 'stripes', longSleeve: true, hair: 'messy', hairColor: '#3b2f2f', height: 0.96,
 *   }, { name: 'max' });
 *   hero.parts.torso.add(myBackpackMesh);             // attach custom 3D accessories
 *   hero.hands.right.add(myPropMesh);                 // attach held item
 *   hero.walkAlongPath(t, 0, 2.5, [-1, 0], [0, 0.4], { groundY: 0.08, endYaw: 0.35 });
 *   hero.setFace('shock');
 *   scene.add(hero.root);
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  FACE_EXPRESSIONS,
  makeBadgeTexture,
  makeFaceTexture,
  makeShirtFrontTexture,
} from './face-textures.js';

export { FACE_EXPRESSIONS, makeBadgeTexture, makeFaceTexture, makeShirtFrontTexture };

/** Convert internal R6 stud units (~5.26 studs tall) into clean meters (~1.80m tall). */
export const STUD_TO_METER = 0.34;

// Shared rounded-toy geometries in native Three.js Y-up (+Y up, +Z front)
const GEO = {
  torso: new RoundedBoxGeometry(2.0, 2.0, 1.0, 3, 0.14),
  limb: new RoundedBoxGeometry(0.98, 2.0, 0.98, 3, 0.14),
  sleeveShort: new RoundedBoxGeometry(1.09, 0.82, 1.09, 3, 0.13),
  sleeveLong: new RoundedBoxGeometry(1.07, 1.46, 1.07, 3, 0.13),
  shoeSole: new RoundedBoxGeometry(1.03, 0.24, 1.06, 2, 0.08),
  shoeMid: new RoundedBoxGeometry(1.02, 0.16, 1.04, 2, 0.06),
  head: new RoundedBoxGeometry(1.36, 1.28, 1.24, 4, 0.3),
  neck: new THREE.CylinderGeometry(0.38, 0.42, 0.25, 12),
  cord: new RoundedBoxGeometry(0.085, 0.56, 0.085, 2, 0.04),
  cordTip: new THREE.SphereGeometry(0.06, 8, 6),
  facePlane: new THREE.PlaneGeometry(1.08, 1.03),
  shirtPlaneF: new THREE.PlaneGeometry(1.78, 1.78),
  shirtPlaneB: (() => {
    const g = new THREE.PlaneGeometry(1.78, 1.78);
    g.rotateY(Math.PI);
    return g;
  })(),
};

const matPool = new Map();
export function toyMat(hex, rough = 0.76, metal = 0.0) {
  const k = `${hex}|${rough}|${metal}`;
  if (!matPool.has(k)) {
    matPool.set(
      k,
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        roughness: rough,
        metalness: metal,
      })
    );
  }
  return matPool.get(k);
}

/**
 * Optional starting color/role palettes kept for quick prototyping & backward compatibility.
 * Prefer passing a custom character spec object to createAvatar({ ... }) for original casts!
 */
export const DEFAULT_AVATAR_SPEC = {
  skin: '#f6d2aa',
  shirt: '#3b82f6',
  pants: '#334155',
  shoe: '#f8fafc',
  shirtStyle: 'tee',
  longSleeve: false,
};

export const AVATAR_PRESETS = {
  huss_blue: {
    skin: '#f6d2aa', shirt: '#4f7ef8', pants: '#334155', shoe: '#cbd5e1',
    shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#facc15',
    hat: 'beanie', hatColor: '#4f7ef8',
  },
  huss_red: {
    skin: '#f6d2aa', shirt: '#e44236', pants: '#1f2937', shoe: '#f8fafc',
    shirtStyle: 'tee', longSleeve: false,
    hair: 'spiky', hairColor: '#6b4226',
    hat: 'headband', hatColor: '#e44236',
  },
  kai: {
    skin: '#8d5534', shirt: '#eab308', pants: '#334155', shoe: '#f8fafc',
    shirtStyle: 'zip_hoodie', longSleeve: true, drawstrings: '#ffffff',
    hair: 'spiky', hairColor: '#1f2937',
  },
  red: {
    skin: '#f6d2aa', shirt: '#e04238', pants: '#2d3f59', shoe: '#f8fafc',
    shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#ffffff',
    hat: 'beanie', hatColor: '#ef4444', badge: 'L', badgeColor: '#ffffff',
  },
  zoe: {
    skin: '#f8d9b8', shirt: '#f472b6', pants: '#c4b5fd', shoe: '#f8fafc', shorts: true,
    shirtStyle: 'sweater', longSleeve: true,
    hair: 'pigtails', hairColor: '#f9a8d4', glasses: '#64748b',
  },
  mia: {
    skin: '#e5b887', shirt: '#facc15', accent: '#f97316', pants: '#60a5fa', shoe: '#f8fafc', shorts: true,
    shirtStyle: 'stripes', longSleeve: false,
    hair: 'bob', hairColor: '#1f2937',
  },
  jax: {
    skin: '#f7d5b0', shirt: '#3b82f6', pants: '#1e293b', shoe: '#f8fafc',
    shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#e2e8f0',
    hair: 'spiky', hairColor: '#f3d18c',
  },
  nora: {
    skin: '#f6d2aa', shirt: '#a855f7', pants: '#3b4f6b', shoe: '#f8fafc',
    shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#ffffff',
    hair: 'long', hairColor: '#5b3a29',
  },
  theo: {
    skin: '#7c4d30', shirt: '#22c55e', pants: '#3b5170', shoe: '#f8fafc',
    shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#ffffff',
    hair: 'bob', hairColor: '#1e1b18',
  },
  ben: {
    skin: '#f5cfa0', shirt: '#fb923c', pants: '#94a3b8', shoe: '#f8fafc', shorts: true,
    shirtStyle: 'tee', longSleeve: false,
    hair: 'bob', hairColor: '#7a5230',
  },
  lily: {
    skin: '#fce0c4', shirt: '#7dd3fc', pants: '#f8fafc', shoe: '#f9a8d4', shorts: true,
    shirtStyle: 'sweater', longSleeve: true,
    hair: 'long', hairColor: '#fde68a',
  },
  remy: {
    skin: '#e8bc90', shirt: '#ea580c', pants: '#3f4650', shoe: '#f8fafc',
    shirtStyle: 'tee', longSleeve: false, logo: 'GO', logoColor: '#fef08a',
    hair: 'messy', hairColor: '#1f2937',
  },
  tess: {
    skin: '#f8dbc0', shirt: '#3f4f3c', accent: '#1f2937', pants: '#1f2937', shoe: '#f8fafc', shorts: true,
    shirtStyle: 'stripes', longSleeve: true,
    hair: 'bob', hairColor: '#991b1b',
  },
  skye: {
    skin: '#f2c89b', shirt: '#f4a28c', pants: '#f8fafc', shoe: '#334155', shorts: true,
    shirtStyle: 'tee', longSleeve: false,
    hair: 'ponytail', hairColor: '#e9c46a', sunglasses: true,
  },
  rosa: {
    skin: '#e5b887', shirt: '#e2e8f0', pants: '#1f2937', shoe: '#f8fafc',
    shirtStyle: 'sweater', longSleeve: true,
    hair: 'ponytail', hairColor: '#1f2937',
  },
  milo: {
    skin: '#7c4d30', shirt: '#8b5cf6', pants: '#9ca3af', shoe: '#f8fafc', shorts: true,
    shirtStyle: 'tee', longSleeve: false,
    hair: 'afro', hairColor: '#1c1917',
  },
  ivy: {
    skin: '#f8d9b8', shirt: '#115e59', pants: '#334155', shoe: '#f8fafc',
    shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#99f6e4',
    hat: 'cat_ears', hatColor: '#1f2937',
  },
  dex: {
    skin: '#f6d2aa', shirt: '#b91c1c', accent: '#111827', pants: '#1f2937', shoe: '#f8fafc',
    shirtStyle: 'plaid', longSleeve: true,
    hair: 'long', hairColor: '#38bdf8',
  },
  grandma: {
    skin: '#f6d6b8', shirt: '#f1f5f9', pants: '#7e6087', shoe: '#475569',
    shirtStyle: 'floral', longSleeve: true, height: 1.02,
    hair: 'buns', hairColor: '#cbd5e1', glasses: '#475569',
  },
  mayor: {
    skin: '#f7d5b0', shirt: '#6d28d9', pants: '#4c1d95', shoe: '#111827',
    shirtStyle: 'vest', longSleeve: true, height: 1.08,
    hat: 'tophat', hatColor: '#111827', hatBand: '#38bdf8',
  },
  mom: {
    skin: '#f6d2aa', shirt: '#2a9d8f', pants: '#334155', shoe: '#f8fafc',
    shirtStyle: 'sweater', longSleeve: true, height: 1.06,
    hair: 'bob', hairColor: '#5c4033',
  },
  dad: {
    skin: '#f4cca0', shirt: '#cbd5e1', pants: '#3f4650', shoe: '#1f2937',
    shirtStyle: 'sweater', longSleeve: true, height: 1.1,
    hair: 'parted', hairColor: '#9c6644',
  },
  dad_rain: {
    skin: '#f4cca0', shirt: '#facc15', pants: '#1e293b', shoe: '#111827',
    shirtStyle: 'zip_hoodie', longSleeve: true, height: 1.1,
    hat: 'rainhat', hatColor: '#facc15',
  },
  teacher: {
    skin: '#f4cca0', shirt: '#f8fafc', accent: '#1f2937', pants: '#334155', shoe: '#111827',
    shirtStyle: 'shirt_tie', longSleeve: true, height: 1.08,
    hair: 'spiky', hairColor: '#9ca3af',
  },
  principal: {
    skin: '#6f4329', shirt: '#1f2937', accent: '#e2e8f0', pants: '#111827', shoe: '#0f172a',
    shirtStyle: 'suit', longSleeve: true, height: 1.12,
    hair: 'short', hairColor: '#1c1917', mustache: '#cbd5e1',
  },
  lunchlady: {
    skin: '#f6d2aa', shirt: '#f8fafc', pants: '#4b5563', shoe: '#1f2937',
    shirtStyle: 'chef', longSleeve: true, height: 1.06,
    hat: 'chef', hatColor: '#ffffff',
  },
  doctor: {
    skin: '#d9a777', shirt: '#f1f5f9', pants: '#334155', shoe: '#f8fafc',
    shirtStyle: 'doctor', longSleeve: true, height: 1.08, cuffColor: '#38bdf8',
    hair: 'messy', hairColor: '#1f2937',
  },
  doctor_suit: {
    skin: '#f8fafc', shirt: '#f8fafc', pants: '#f1f5f9', shoe: '#334155',
    shirtStyle: 'space', longSleeve: true, height: 1.1, cuffColor: '#2563eb',
    hat: 'helmet', hatColor: '#f8fafc',
  },
  fogg: {
    skin: '#f6d2aa', shirt: '#93c5fd', pants: '#3b5275', shoe: '#1f2937',
    shirtStyle: 'mail', longSleeve: false, height: 1.06,
    mustache: '#5c4033',
  },
  gary: {
    skin: '#f2c9a0', shirt: '#a98467', accent: '#6c584c', pants: '#5c4033', shoe: '#2b211a',
    shirtStyle: 'sweater', longSleeve: true, height: 1.08,
    hair: 'long', hairColor: '#6c584c', beard: '#cbd5e1',
  },
  pizza_guy: {
    skin: '#e0ac7c', shirt: '#ef4444', pants: '#1f2937', shoe: '#f8fafc',
    shirtStyle: 'tee', longSleeve: false, height: 1.08, logo: 'PIZZA', logoColor: '#fef08a',
    hat: 'cap', hatColor: '#ef4444', beard: '#27272a',
  },
  santa: {
    skin: '#f8d4b4', shirt: '#dc2626', pants: '#b91c1c', shoe: '#111827',
    shirtStyle: 'santa', longSleeve: true, height: 1.14, cuffColor: '#ffffff',
    hat: 'santa', hatColor: '#dc2626', beard: '#ffffff',
  },
  mrsclaus: {
    skin: '#f8d4b4', shirt: '#dc2626', pants: '#dc2626', shoe: '#111827',
    shirtStyle: 'santa', longSleeve: false, height: 1.06,
    hair: 'afro', hairColor: '#f8fafc',
  },
  pip: {
    skin: '#f6d2aa', shirt: '#16a34a', pants: '#dc2626', shoe: '#14532d',
    shirtStyle: 'elf', longSleeve: true, height: 0.92,
    hat: 'elf', hatColor: '#16a34a',
  },
  holly: {
    skin: '#f6d2aa', shirt: '#16a34a', pants: '#14532d', shoe: '#7f1d1d', shorts: true,
    shirtStyle: 'elf', longSleeve: true, height: 0.92,
    hair: 'pigtails', hairColor: '#991b1b', hat: 'elf', hatColor: '#16a34a',
  },
};

const FULL_COVER_HATS = new Set([
  'beanie',
  'cap',
  'tophat',
  'chef',
  'rainhat',
  'helmet',
  'santa',
  'elf',
  'police',
]);

let _contactShadowTex = null;
let _contactShadowGeo = null;

function getContactShadowTexture() {
  if (_contactShadowTex) return _contactShadowTex;
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0.0, 'rgba(15, 23, 42, 0.40)');
  g.addColorStop(0.48, 'rgba(15, 23, 42, 0.22)');
  g.addColorStop(0.78, 'rgba(15, 23, 42, 0.06)');
  g.addColorStop(1.0, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _contactShadowTex = tex;
  return tex;
}

/** Soft oval ground contact shadow lying flat on the XZ ground plane (Y-up). */
export function buildContactShadowMesh() {
  if (!_contactShadowGeo) {
    _contactShadowGeo = new THREE.PlaneGeometry(2.55, 1.75);
    _contactShadowGeo.rotateX(-Math.PI / 2);
  }
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const mesh = new THREE.Mesh(_contactShadowGeo, mat);
  mesh.position.y = 0.02;
  mesh.renderOrder = 2;
  return mesh;
}

function addHair(crownGroup, sideGroup, style, colorHex) {
  const m = toyMat(colorHex || '#3b2f2f', 0.72);
  // In Y-up (+Z front): bx(widthX, heightY, depthZ, x, y, z, rx, ry, rz, radius, parent)
  const bx = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.1, parent = crownGroup) => {
    const mesh = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)),
      m
    );
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  if (style === 'spiky' || style === 'messy') {
    bx(1.42, 0.42, 1.32, 0, 0.52, -0.02, 0, 0, 0, 0.16);
    bx(1.42, 0.9, 0.34, 0, 0.1, -0.54, 0, 0, 0, 0.1);
    bx(0.24, 0.62, 0.76, -0.64, 0.25, -0.22, 0, 0, 0, 0.08);
    bx(0.24, 0.62, 0.76, 0.64, 0.25, -0.22, 0, 0, 0, 0.08);
    const tufts =
      style === 'spiky'
        ? [
            [-0.34, 0.78, 0.08, 0.1, -0.2, 0.38],
            [0.0, 0.86, 0.12, 0.15, -0.15, 0.28],
            [0.36, 0.82, 0.06, 0.08, -0.22, 0.52],
            [0.52, 0.7, -0.08, -0.05, -0.2, 0.65],
          ]
        : [
            [-0.4, 0.76, 0.2, 0.25, 0.1, -0.3],
            [-0.05, 0.82, 0.24, 0.3, 0, 0.1],
            [0.35, 0.78, 0.18, 0.22, -0.1, 0.35],
          ];
    for (const [x, y, z, rx, ry, rz] of tufts) {
      bx(0.42, 0.44, 0.52, x, y, z, rx, ry, rz, 0.12);
    }
  } else if (style === 'short' || style === 'parted') {
    bx(1.4, 0.38, 1.3, 0, 0.54, -0.02, 0, 0, 0, 0.16);
    bx(1.4, 0.82, 0.32, 0, 0.14, -0.54, 0, 0, 0, 0.1);
    if (style === 'parted') {
      bx(0.68, 0.26, 0.36, -0.32, 0.54, 0.48, 0.18, 0, 0.18, 0.09);
      bx(0.56, 0.24, 0.32, 0.34, 0.52, 0.46, 0.18, 0, -0.18, 0.09);
    }
  } else if (style === 'bob' || style === 'long') {
    const len = style === 'long' ? 1.85 : 1.15;
    bx(1.46, 0.42, 1.34, 0, 0.54, -0.02, 0, 0, 0, 0.16);
    bx(1.46, len, 0.38, 0, 0.5 - len / 2, -0.56, 0, 0, 0, 0.12);
    bx(0.28, len * 0.86, 0.9, -0.66, 0.48 - (len * 0.86) / 2, -0.15, 0, 0, 0, 0.1);
    bx(0.28, len * 0.86, 0.9, 0.66, 0.48 - (len * 0.86) / 2, -0.15, 0, 0, 0, 0.1);
    bx(1.16, 0.28, 0.24, 0, 0.48, 0.54, 0.1, 0, 0, 0.08);
  } else if (style === 'pigtails') {
    bx(1.44, 0.42, 1.32, 0, 0.52, -0.02, 0, 0, 0, 0.16);
    bx(1.36, 1.0, 0.34, 0, 0.1, -0.54, 0, 0, 0, 0.1);
    bx(1.12, 0.3, 0.22, 0, 0.48, 0.56, 0.08, 0, 0, 0.08);
    for (const sx of [-1, 1]) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), m);
      bun.position.set(sx * 0.72, 0.62, -0.05);
      bun.castShadow = true;
      sideGroup.add(bun);
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.055, 8, 16),
        toyMat('#1f2937', 0.6)
      );
      tie.position.set(sx * 0.64, 0.56, -0.05);
      tie.rotation.y = Math.PI / 2;
      tie.rotation.x = sx * 0.35;
      sideGroup.add(tie);
      bx(0.26, 1.05, 0.34, sx * 0.78, -0.04, 0.06, 0, 0, -sx * 0.12, 0.1, sideGroup);
    }
  } else if (style === 'buns') {
    bx(1.42, 0.42, 1.3, 0, 0.52, -0.02, 0, 0, 0, 0.16);
    bx(1.36, 0.9, 0.32, 0, 0.12, -0.54, 0, 0, 0, 0.1);
    bx(0.56, 0.26, 0.22, -0.3, 0.46, 0.54, 0.1, 0, 0.22, 0.08);
    bx(0.56, 0.26, 0.22, 0.3, 0.46, 0.54, 0.1, 0, -0.22, 0.08);
    for (const sx of [-1, 1]) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), m);
      bun.position.set(sx * 0.76, 0.58, -0.1);
      bun.castShadow = true;
      sideGroup.add(bun);
    }
  } else if (style === 'ponytail') {
    bx(1.42, 0.4, 1.3, 0, 0.52, -0.02, 0, 0, 0, 0.16);
    bx(1.36, 0.86, 0.32, 0, 0.12, -0.54, 0, 0, 0, 0.1);
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.46, 1.25, 0.46, 3, 0.2), m);
    tail.position.set(0, 0.05, -0.82);
    tail.rotation.x = 0.25;
    tail.castShadow = true;
    sideGroup.add(tail);
  } else if (style === 'afro') {
    const main = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), m);
    main.position.set(0, 0.62, -0.1);
    main.scale.set(1.12, 0.85, 0.96);
    main.castShadow = true;
    crownGroup.add(main);
    for (const [x, y, z, r] of [
      [-0.65, 0.55, -0.05, 0.45],
      [0.65, 0.55, -0.05, 0.45],
      [0, 0.98, 0.15, 0.48],
      [-0.42, 0.78, -0.35, 0.42],
      [0.42, 0.78, -0.35, 0.42],
    ]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m);
      p.position.set(x, y, z);
      p.castShadow = true;
      crownGroup.add(p);
    }
  }
}

function addHeadgear(head, spec, aniso) {
  const hat = spec.hat;
  const col = spec.hatColor || '#4f7ef8';
  const m = toyMat(col, 0.78);

  const hatRoot = new THREE.Group();
  head.add(hatRoot);

  if (hat === 'beanie') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      m
    );
    dome.scale.set(1.0, 0.9, 0.86);
    dome.position.set(0, 0.5, -0.01);
    dome.castShadow = true;
    hatRoot.add(dome);
    const cuff = new THREE.Mesh(
      new RoundedBoxGeometry(1.56, 0.42, 1.44, 4, 0.18),
      toyMat(col, 0.82)
    );
    cuff.position.set(0, 0.44, 0.0);
    cuff.castShadow = true;
    hatRoot.add(cuff);
    if (spec.badge) {
      const bp = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.32),
        new THREE.MeshBasicMaterial({
          map: makeBadgeTexture(spec.badge, col, spec.badgeColor || '#facc15', aniso),
          transparent: true,
        })
      );
      bp.position.set(0, 0.44, 0.73);
      hatRoot.add(bp);
    }
  } else if (hat === 'headband') {
    const band = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.28, 1.36, 3, 0.1), m);
    band.position.set(0, 0.41, 0.0);
    band.castShadow = true;
    hatRoot.add(band);
    if (spec.badge) {
      const bp = new THREE.Mesh(
        new THREE.PlaneGeometry(0.3, 0.24),
        new THREE.MeshBasicMaterial({
          map: makeBadgeTexture(spec.badge, col, spec.badgeColor || '#ffffff', aniso),
          transparent: true,
        })
      );
      bp.position.set(0, 0.41, 0.69);
      hatRoot.add(bp);
    }
  } else if (hat === 'cap') {
    const band = new THREE.Mesh(new RoundedBoxGeometry(1.46, 0.2, 1.36, 3, 0.09), m);
    band.position.set(0, 0.46, -0.01);
    band.castShadow = true;
    hatRoot.add(band);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      m
    );
    dome.scale.set(1.0, 0.92, 0.8);
    dome.position.set(0, 0.46, -0.02);
    dome.castShadow = true;
    hatRoot.add(dome);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.11, 0.75, 2, 0.05), m);
    brim.position.set(0, 0.5, 0.6);
    brim.rotation.x = 0.14;
    brim.castShadow = true;
    hatRoot.add(brim);
  } else if (hat === 'tophat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.12, 24), m);
    brim.position.y = 0.62;
    brim.castShadow = true;
    hatRoot.add(brim);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.71, 0.7, 0.22, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.hatBand || '#38bdf8') })
    );
    band.position.y = 0.78;
    hatRoot.add(band);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.67, 1.15, 24), m);
    crown.position.y = 1.24;
    crown.castShadow = true;
    hatRoot.add(crown);
  } else if (hat === 'chef') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.66, 0.45, 20), m);
    band.position.y = 0.725;
    band.castShadow = true;
    hatRoot.add(band);
    for (const [x, y, z, r] of [
      [0, 1.12, 0, 0.55],
      [0.42, 1.05, 0, 0.38],
      [-0.42, 1.05, 0, 0.38],
      [0, 1.04, 0.35, 0.36],
      [0, 1.04, -0.35, 0.36],
    ]) {
      const pf = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m);
      pf.position.set(x, y, z);
      pf.castShadow = true;
      hatRoot.add(pf);
    }
  } else if (hat === 'rainhat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.18, 0.22, 22), m);
    brim.position.y = 0.56;
    brim.castShadow = true;
    hatRoot.add(brim);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      m
    );
    dome.position.y = 0.54;
    dome.castShadow = true;
    hatRoot.add(dome);
  } else if (hat === 'helmet') {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.96, 20, 16), toyMat('#f8fafc', 0.25));
    sh.castShadow = true;
    hatRoot.add(sh);
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 18, 12, -Math.PI * 0.4, Math.PI * 0.8, Math.PI * 0.22, Math.PI * 0.52),
      toyMat('#111827', 0.08, 0.6)
    );
    visor.position.z = 0.22;
    hatRoot.add(visor);
  } else if (hat === 'santa' || hat === 'elf') {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.16, 10, 20),
      toyMat(hat === 'santa' ? '#ffffff' : '#facc15', 0.85)
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.55;
    hatRoot.add(rim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.35, 16), m);
    cone.rotation.x = -0.28;
    cone.position.set(0, 1.24, -0.18);
    cone.castShadow = true;
    hatRoot.add(cone);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), toyMat('#ffffff', 0.9));
    pom.position.set(0, 1.84, -0.38);
    hatRoot.add(pom);
  } else if (hat === 'cat_ears') {
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.52, 4), m);
      ear.rotation.y = Math.PI / 4;
      ear.position.set(sx * 0.45, 0.78, 0.05);
      ear.castShadow = true;
      hatRoot.add(ear);
    }
  } else if (hat === 'police') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.34, 20), m);
    band.position.y = 0.56;
    band.castShadow = true;
    hatRoot.add(band);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.76, 0.32, 20), m);
    top.position.y = 0.84;
    top.castShadow = true;
    hatRoot.add(top);
    const visor = new THREE.Mesh(
      new RoundedBoxGeometry(1.18, 0.1, 0.62, 2, 0.04),
      toyMat('#111827', 0.25)
    );
    visor.position.set(0, 0.48, 0.58);
    visor.rotation.x = 0.18;
    hatRoot.add(visor);
    const badge = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      toyMat('#facc15', 0.25, 0.6)
    );
    badge.position.set(0, 0.66, 0.76);
    badge.scale.set(1.1, 1.1, 0.4);
    hatRoot.add(badge);
  } else if (hat === 'crown') {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.7, 0.36, 18),
      toyMat(col || '#facc15', 0.25, 0.65)
    );
    base.position.y = 0.64;
    base.castShadow = true;
    hatRoot.add(base);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.42, 4),
        toyMat(col || '#facc15', 0.25, 0.65)
      );
      tip.position.set(Math.cos(a) * 0.58, 0.98, Math.sin(a) * 0.58);
      hatRoot.add(tip);
    }
  }

  head.userData.hatGroup = hatRoot.children.length > 0 ? hatRoot : null;
  head.userData.fullCoverHat = hatRoot.children.length > 0 && FULL_COVER_HATS.has(hat);

  if (spec.glasses) {
    const gm = toyMat(spec.glasses, 0.35, 0.4);
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.032, 8, 18), gm);
      ring.position.set(sx * 0.24, 0.06, 0.64);
      head.add(ring);
    }
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.04), gm);
    br.position.set(0, 0.06, 0.64);
    head.add(br);
  }
  if (spec.sunglasses) {
    const sm = toyMat('#111827', 0.15, 0.3);
    for (const sx of [-1, 1]) {
      const lens = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.26, 0.08, 2, 0.06), sm);
      lens.position.set(sx * 0.25, 0.45, 0.62);
      head.add(lens);
    }
  }
  if (spec.mustache) {
    const mm = toyMat(spec.mustache, 0.85);
    const st = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.14, 0.14, 2, 0.06), mm);
    st.position.set(0, -0.14, 0.62);
    head.add(st);
  }
  if (spec.mask) { // face mask over nose+mouth (Hussly mascot): wraps the lower head, brand text on the front
    const mk = typeof spec.mask === 'object' ? spec.mask : { color: '#0b0b0d', text: 'HUSSLY', textColor: '#e11d2a' };
    const mm = toyMat(mk.color || '#0b0b0d', 0.75);
    const band = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.68, 1.3, 3, 0.26), mm);
    band.position.set(0, -0.33, 0);
    band.castShadow = true;
    head.add(band);
    if (mk.text) {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
      const g = cv.getContext('2d');
      g.clearRect(0, 0, 512, 192);
      g.font = 'italic 900 112px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.save(); g.translate(256, 100); g.rotate(-0.06);
      g.fillStyle = mk.textColor || '#e11d2a'; g.fillText(String(mk.text).toUpperCase(), 0, 0);
      // brushed / scratched look like the logo
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 26; i++) { g.fillRect(-240 + ((i * 97) % 480), -60 + ((i * 53) % 120), 18 + (i % 5) * 6, 3); }
      g.restore();
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.375), new THREE.MeshStandardMaterial({ map: tex, transparent: true, emissive: '#ff2a2a', emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -3 }));
      lab.position.set(0, -0.35, 0.655);
      head.add(lab);
    }
  }
  if (spec.beard) {
    const bm = toyMat(spec.beard, 0.88);
    const bd = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.74, 0.38, 3, 0.16), bm);
    bd.position.set(0, -0.45, 0.48);
    bd.castShadow = true;
    head.add(bd);
  }
}

/**
 * Create a stylized matte-toy R6 character in standard Three.js Y-up coordinates (+Z front, feet at y = 0).
 * Prefer passing a custom spec object `{ skin, shirt, accent, pants, shoe, shirtStyle, hair, hat, ... }`
 * so every story features original characters instead of cloned presets.
 *
 * @param {object | string} [specOrPreset] Custom character spec object (recommended) or optional starting preset name
 * @param {{ name?: string, overrides?: object, unitScale?: number, contactShadow?: boolean, maxAniso?: number }} [options]
 */
export function createAvatar(specOrPreset = DEFAULT_AVATAR_SPEC, options = {}) {
  const baseSpec =
    typeof specOrPreset === 'string'
      ? AVATAR_PRESETS[specOrPreset] || DEFAULT_AVATAR_SPEC
      : specOrPreset && typeof specOrPreset === 'object'
        ? { ...DEFAULT_AVATAR_SPEC, ...specOrPreset }
        : DEFAULT_AVATAR_SPEC;

  const spec =
    options && typeof options.overrides === 'object'
      ? { ...baseSpec, ...options.overrides }
      : baseSpec;

  const instanceName =
    options.name || (typeof specOrPreset === 'string' ? specOrPreset : 'avatar');
  const maxAniso = options.maxAniso ?? 16;
  const unitScale = options.unitScale ?? STUD_TO_METER;
  const hScale = spec.height || 1.0;

  const skin = spec.skin || '#f6d2aa';
  const shirt = spec.shirt || '#4f7ef8';
  const pants = spec.pants || '#334155';
  const shoe = spec.shoe || '#f8fafc';

  // Root stays at scale (1,1,1) so scene code can position/scale/rotate naturally in meters
  const root = new THREE.Group();
  root.name = `${instanceName}_root`;

  const rig = new THREE.Group();
  rig.scale.setScalar(unitScale * hScale);
  root.add(rig);

  // Ground contact shadow stays anchored at feet y = 0
  let contactShadow = null;
  if (options.contactShadow !== false) {
    contactShadow = buildContactShadowMesh();
    rig.add(contactShadow);
  }

  // Hips carry bounce / crouch / torso+legs together (never splits the waist!)
  const hips = new THREE.Group();
  hips.position.set(0, 2.0, 0);
  rig.add(hips);

  // Torso pivots at waist (y = 0 in hips space -> center at y = +1.0)
  const torsoJoint = new THREE.Group();
  hips.add(torsoJoint);

  const torsoMesh = new THREE.Mesh(GEO.torso, toyMat(shirt, 0.78));
  torsoMesh.position.set(0, 1.0, 0);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoJoint.add(torsoMesh);

  const shirtTex = spec.shirtTexture || makeShirtFrontTexture(spec, maxAniso);
  const frontDecal = new THREE.Mesh(
    GEO.shirtPlaneF,
    new THREE.MeshStandardMaterial({
      map: shirtTex,
      roughness: 0.78,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  frontDecal.position.set(0, 0, 0.512);
  frontDecal.receiveShadow = true;
  torsoMesh.add(frontDecal);

  if (['stripes', 'floral', 'santa', 'elf'].includes(spec.shirtStyle)) {
    const backDecal = new THREE.Mesh(
      GEO.shirtPlaneB,
      new THREE.MeshStandardMaterial({
        map: shirtTex,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    backDecal.position.set(0, 0, -0.505);
    torsoMesh.add(backDecal);
  }

  if (spec.drawstrings) {
    const cm = toyMat(spec.drawstrings, 0.55);
    for (const sx of [-1, 1]) {
      const cord = new THREE.Mesh(GEO.cord, cm);
      cord.position.set(sx * 0.24, 0.58, 0.54);
      cord.castShadow = true;
      torsoMesh.add(cord);
      const tip = new THREE.Mesh(GEO.cordTip, cm);
      tip.position.set(sx * 0.24, 0.28, 0.54);
      torsoMesh.add(tip);
    }
    const hood = new THREE.Mesh(
      new RoundedBoxGeometry(1.38, 0.36, 0.52, 3, 0.14),
      toyMat(shirt, 0.8)
    );
    hood.position.set(0, 1.02, -0.34);
    hood.castShadow = true;
    torsoMesh.add(hood);
  }

  const neck = new THREE.Mesh(GEO.neck, toyMat(skin, 0.72));
  neck.position.set(0, 1.02, 0);
  torsoMesh.add(neck);

  // Head pivot sits right at top of torso (y = +1.0 relative to torso center)
  const headJoint = new THREE.Group();
  headJoint.position.set(0, 1.0, 0);
  torsoMesh.add(headJoint);

  const headMesh = new THREE.Mesh(GEO.head, toyMat(skin, 0.72));
  headMesh.position.set(0, 0.62, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headJoint.add(headMesh);

  const faceTex = makeFaceTexture(skin, 'neutral', maxAniso);
  const headMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    transparent: true,
    depthWrite: false,
    roughness: 0.68,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const facePlane = new THREE.Mesh(GEO.facePlane, headMat);
  facePlane.position.set(0, 0.0, 0.632);
  headMesh.add(facePlane);

  const hairCrownGroup = new THREE.Group();
  const hairSideGroup = new THREE.Group();
  headMesh.add(hairCrownGroup);
  headMesh.add(hairSideGroup);
  if (spec.hair) addHair(hairCrownGroup, hairSideGroup, spec.hair, spec.hairColor);
  addHeadgear(headMesh, spec, maxAniso);
  if (headMesh.userData.fullCoverHat) {
    hairCrownGroup.visible = false;
  }

  // Arms: facing +Z, character's left arm is +X, character's right arm is -X
  const torsoHome = torsoJoint.position.clone();
  const joints = {
    hips,
    torso: torsoJoint,
    head: headJoint,
  };
  const parts = {
    torso: torsoMesh,
    head: headMesh,
  };
  const hands = {};

  for (const [key, sx] of [
    ['leftArm', 1],
    ['rightArm', -1],
  ]) {
    const j = new THREE.Group();
    j.position.set(sx * 1.0, 0.5, 0);
    j.rotation.order = 'YXZ';
    torsoMesh.add(j);

    const baseArm = new THREE.Mesh(GEO.limb, toyMat(skin, 0.72));
    baseArm.position.set(sx * 0.5, -0.5, 0);
    baseArm.castShadow = true;
    baseArm.receiveShadow = true;
    j.add(baseArm);

    const isLong = spec.longSleeve !== false;
    const sl = new THREE.Mesh(
      isLong ? GEO.sleeveLong : GEO.sleeveShort,
      toyMat(shirt, 0.78)
    );
    sl.position.set(0, isLong ? 0.28 : 0.6, 0);
    sl.castShadow = true;
    sl.receiveShadow = true;
    baseArm.add(sl);

    if (spec.cuffColor) {
      const cuff = new THREE.Mesh(
        new RoundedBoxGeometry(1.04, 0.22, 1.04, 2, 0.06),
        toyMat(spec.cuffColor, 0.75)
      );
      cuff.position.set(0, isLong ? -0.44 : 0.2, 0);
      baseArm.add(cuff);
    }

    const handMount = new THREE.Group();
    handMount.position.set(0, -1.0, 0.15);
    baseArm.add(handMount);

    joints[key] = j;
    parts[key] = baseArm;
    hands[key === 'leftArm' ? 'left' : 'right'] = handMount;
  }

  // Legs: mounted under hips at y = 0 (feet touch y = -2.0 -> world y = 0)
  for (const [key, sx] of [
    ['leftLeg', 1],
    ['rightLeg', -1],
  ]) {
    const j = new THREE.Group();
    j.position.set(sx * 0.5, 0, 0);
    hips.add(j);

    const legColor = spec.shorts ? skin : pants;
    const legMesh = new THREE.Mesh(GEO.limb, toyMat(legColor, 0.78));
    legMesh.position.set(0, -1.0, 0);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    j.add(legMesh);

    if (spec.shorts) {
      const sh = new THREE.Mesh(
        new RoundedBoxGeometry(1.06, 0.96, 1.06, 3, 0.12),
        toyMat(pants, 0.78)
      );
      sh.position.set(0, 0.53, 0);
      sh.castShadow = true;
      legMesh.add(sh);
    }

    const sole = new THREE.Mesh(GEO.shoeSole, toyMat(shoe, 0.65));
    sole.position.set(0, -0.89, 0.02);
    sole.castShadow = true;
    sole.receiveShadow = true;
    legMesh.add(sole);

    if (!spec.shorts) {
      const mid = new THREE.Mesh(GEO.shoeMid, toyMat(pants, 0.72));
      mid.position.set(0, -0.74, 0.015);
      legMesh.add(mid);
    }

    joints[key] = j;
    parts[key] = legMesh;
  }

  const heightMeters = Number((5.28 * unitScale * hScale).toFixed(3));

  return {
    name: instanceName,
    preset: typeof specOrPreset === 'string' ? specOrPreset : 'custom',
    height: heightMeters,
    root,
    rig,
    joints,
    parts,
    hands,
    contactShadow,
    skinHex: skin,
    currentFace: 'neutral',
    setFace(faceName) {
      const fn = faceName || 'neutral';
      if (fn === this.currentFace) return;
      this.currentFace = fn;
      headMat.map = makeFaceTexture(this.skinHex, fn, maxAniso);
      headMat.needsUpdate = true;
    },
    /** Reset all joints back to grounded neutral standing pose (soles strictly at y = 0). */
    resetPose() {
      hips.position.set(0, 2.0, 0);
      hips.rotation.set(0, 0, 0);
      torsoJoint.position.copy(torsoHome); // or a small bounce adds up every frame and the body leaves the legs
      torsoJoint.rotation.set(0, 0, 0);
      torsoJoint.scale.set(1, 1, 1);
      headJoint.rotation.set(0, 0, 0);
      joints.leftArm.rotation.set(0, 0, 0);
      joints.rightArm.rotation.set(0, 0, 0);
      joints.leftLeg.rotation.set(0, 0, 0);
      joints.rightLeg.rotation.set(0, 0, 0);
    },
    /**
     * Subtle grounded idle breathing (NEVER lifts feet off y = 0!).
     * Call right after resetPose() for standing/listening characters.
     */
    applyIdleBreathing(t, seed = 0) {
      const b = Math.sin(t * 2.4 + seed);
      // Keep hips strictly anchored at y = 2.0 so soles stay glued to ground!
      torsoJoint.scale.y = 1.0 + b * 0.012;
      torsoJoint.rotation.x += b * 0.016;
      joints.leftArm.rotation.z += 0.055 + b * 0.02;
      joints.rightArm.rotation.z -= 0.055 + b * 0.02;
      headJoint.rotation.y += Math.sin(t * 0.9 + seed * 1.7) * 0.04;
    },
    /**
     * Grounded, foot-planted walk/run cycle with exact rigid-body hip height compensation.
     * Soles stay anchored on y = 0 (zero floating!) with natural pelvis/torso counter-twist.
     *
     * @param {number} phaseOrDist Phase in radians (or pass `{ distanceMeters }` as 2nd arg)
     * @param {number | { amplitude?: number, blend?: number, lean?: number, distanceMeters?: number }} [ampOrOpts=0.52]
     */
    applyWalkCycle(phaseOrDist, ampOrOpts = 0.52) {
      const opts =
        ampOrOpts && typeof ampOrOpts === 'object'
          ? ampOrOpts
          : { amplitude: Number(ampOrOpts) || 0.52 };
      const amplitude = Math.max(0.1, Math.min(1.05, opts.amplitude ?? 0.52));
      const blend = Math.max(0, Math.min(1, opts.blend ?? 1.0));
      const legLenMeters = 2.0 * unitScale * hScale;

      let phase = Number(phaseOrDist) || 0;
      if (typeof opts.distanceMeters === 'number') {
        // Exact zero-slip stride geometry: half-cycle (PI rad) advances 2 * L * sin(amplitude)
        const halfStrideMeters = Math.max(0.15, 2 * legLenMeters * Math.sin(amplitude));
        phase = (opts.distanceMeters / halfStrideMeters) * Math.PI;
      }

      const effAmp = amplitude * blend;
      const s = Math.sin(phase);
      const legAngle = s * effAmp;
      const absAngle = Math.abs(legAngle);

      joints.leftLeg.rotation.x = legAngle;
      joints.rightLeg.rotation.x = -legAngle;

      // Natural opposing arm swing with slight outward shoulder clearance
      joints.leftArm.rotation.x = -legAngle * 0.78;
      joints.rightArm.rotation.x = legAngle * 0.78;
      joints.leftArm.rotation.z = 0.07 * blend;
      joints.rightArm.rotation.z = -0.07 * blend;

      // Exact rigid-body ground-contact compensation:
      // At passing pose (absAngle=0) hips=2.00 (natural peak, soles on y=0).
      // At stride contact (absAngle>0) hips lowers smoothly so front/back shoes kiss y=0 (never float!).
      const groundedHipsY =
        2.0 * Math.cos(absAngle) + 0.44 * Math.sin(absAngle);
      hips.position.y = Math.min(2.0, groundedHipsY);

      // Pelvis yaw + counter-rotating torso + slight forward lean sell real weight
      hips.rotation.y = -s * 0.085 * blend;
      torsoJoint.rotation.y = s * 0.075 * blend;
      torsoJoint.rotation.z = s * 0.03 * blend;
      torsoJoint.rotation.x = (opts.lean ?? 0.06) * blend;
    },
    /**
     * Complete zero-slip grounded walk from `fromXZ = [x0, z0]` to `toXZ = [x1, z1]`
     * over `[t0, t1]`. Automatically faces the travel direction (never crab-slides!),
     * matches leg stride to real meters traveled, keeps soles planted on `groundY`,
     * and smoothly turns to `endYaw` on arrival.
     */
    walkAlongPath(
      t,
      t0,
      t1,
      fromXZ,
      toXZ,
      {
        groundY = 0,
        endYaw = null,
        turnDuration = 0.35,
        amplitude = 0.5,
      } = {}
    ) {
      const span = Math.max(0.05, t1 - t0);
      const rawU = Math.max(0, Math.min(1, (t - t0) / span));
      // Smooth acceleration & deceleration envelope (zero abrupt foot snaps)
      const easeU = rawU * rawU * (3 - 2 * rawU);
      const dx = toXZ[0] - fromXZ[0];
      const dz = toXZ[1] - fromXZ[1];
      const totalDist = Math.hypot(dx, dz);

      const x = fromXZ[0] + dx * easeU;
      const z = fromXZ[1] + dz * easeU;
      root.position.set(x, groundY, z);

      const walkYaw = totalDist > 1e-4 ? Math.atan2(dx, dz) : (endYaw ?? root.rotation.y);
      const targetEndYaw = endYaw ?? walkYaw;

      const shortestAngleDiff = (a, b) => {
        let d = (b - a) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        return d;
      };

      if (t <= t0 || totalDist < 1e-4) {
        root.rotation.y = walkYaw;
        return { moving: false, progress: 0 };
      }

      if (t < t1) {
        // Velocity-proportional blend ramps smoothly 0 -> 1 -> 0 at start and stop
        const speedBlend = Math.min(1, Math.sin(rawU * Math.PI) * 2.2);
        const traveled = totalDist * easeU;
        this.applyWalkCycle(0, {
          distanceMeters: traveled,
          amplitude,
          blend: speedBlend,
        });

        // Begin turning smoothly toward endYaw only in the final 18% of arrival
        const turnU = Math.max(0, Math.min(1, (rawU - 0.82) / 0.18));
        const turnEase = turnU * turnU * (3 - 2 * turnU);
        root.rotation.y = walkYaw + shortestAngleDiff(walkYaw, targetEndYaw) * turnEase;
        return { moving: true, progress: rawU };
      }

      // Arrived: face targetEndYaw with feet solidly planted on groundY
      root.rotation.y = targetEndYaw;
      return { moving: false, progress: 1 };
    },
  };
}
