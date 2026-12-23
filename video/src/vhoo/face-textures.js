/**
 * Procedural Stylized R6 Character Face, Clothing & Badge CanvasTexture Library.
 * 100% pure Three.js Canvas2D — zero external images, zero Roblox decals.
 *
 * Exports:
 *   - FACE_EXPRESSIONS: readonly list of all 24 supported expression names
 *   - makeFaceTexture(skinHex, faceName, aniso)
 *   - makeShirtFrontTexture(spec, aniso)
 *   - makeBadgeTexture(letter, bgHex, fgHex, aniso)
 */
import * as THREE from 'three';

const cache = new Map();

function cached(key, fn) {
  if (cache.has(key)) return cache.get(key);
  const v = fn();
  cache.set(key, v);
  return v;
}

function finalize(cv, { repeat = false, aniso = 16, srgb = true, flipY = true } = {}) {
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.flipY = flipY;
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

function makeRng(seed) {
  let s = (Math.abs(seed | 0) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shiftHex(hex, amt) {
  const c = new THREE.Color(hex);
  const rgb = { r: 0, g: 0, b: 0 };
  c.getRGB(rgb, THREE.SRGBColorSpace);
  const ch = (v) => Math.round(Math.max(0, Math.min(1, v + amt)) * 255);
  return `rgb(${ch(rgb.r)},${ch(rgb.g)},${ch(rgb.b)})`;
}

export const FACE_EXPRESSIONS = [
  'neutral',
  'happy',
  'joy',
  'grin',
  'smug',
  'love',
  'blushing',
  'talk',
  'blank',
  'sus',
  'worried',
  'sad',
  'teary',
  'cry',
  'sob',
  'shock',
  'panic',
  'terror',
  'scream',
  'angry',
  'furious',
  'evil',
  'pain',
  'dizzy',
  'sleep',
  'deadpan',
  'confused',
];

export function makeFaceTexture(skinHex = '#f6d2aa', faceName = 'neutral', aniso = 16) {
  const fn = (faceName || 'neutral').toLowerCase();
  const [expr, level] = fn.split('@'); // 'worried@3' = worried eyes + talking mouth, level 0..5
  return cached(`face|${skinHex}|${fn}`, () => {
    const S = 256;
    const cv = document.createElement('canvas');
    cv.width = S * 2; // drawn at 2x for sharp close-ups
    cv.height = S * 2;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, S * 2, S * 2);
    ctx.scale(2, 2);
    // bigger, more expressive features (closer to the cartoon-Roblox reference look)
    ctx.translate(128, 120); ctx.scale(1.3, 1.3); ctx.translate(-128, -120);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const ink = '#1c1f24';
    const lx = 90;
    const rx = 166;
    const ey = 112;

    const ovalEye = (x, y, rw = 11, rh = 17, shine = true) => {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
      if (shine) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(
          x - rw * 0.28,
          y - rh * 0.34,
          Math.max(2.6, rw * 0.3),
          Math.max(3.2, rh * 0.25),
          -0.25,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    };

    const bigWhiteEye = (x, y, r = 21, pr = 7.5, ox = 0, oy = 0) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(x + ox, y + oy, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(
        x + ox - pr * 0.32,
        y + oy - pr * 0.32,
        Math.max(2, pr * 0.32),
        0,
        Math.PI * 2
      );
      ctx.fill();
    };

    const blush = (alpha = 0.45) => {
      ctx.fillStyle = `rgba(248, 113, 133, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(lx - 24, ey + 34, 18, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(rx + 24, ey + 34, 18, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const smile = (y = 148, w = 34, depth = 22, lw = 9) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(128 - w, y);
      ctx.quadraticCurveTo(128, y + depth * 1.8, 128 + w, y);
      ctx.stroke();
    };

    const frown = (y = 172, w = 28, h = 16, lw = 8.5) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(128 - w, y);
      ctx.quadraticCurveTo(128, y - h * 1.7, 128 + w, y);
      ctx.stroke();
    };

    const brow = (x0, y0, x1, y1, lw = 9) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };

    const tears = (heavy = false) => {
      ctx.fillStyle = '#60a5fa';
      if (heavy) {
        ctx.beginPath();
        ctx.roundRect(lx - 13, ey + 14, 24, 72, 10);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(rx - 11, ey + 14, 24, 72, 10);
        ctx.fill();
        ctx.fillStyle = '#bfdbfe';
        ctx.fillRect(lx - 6, ey + 22, 6, 54);
        ctx.fillRect(rx - 4, ey + 22, 6, 54);
      } else {
        for (const x of [lx - 12, rx + 12]) {
          ctx.beginPath();
          ctx.moveTo(x, ey + 18);
          ctx.quadraticCurveTo(x + 12, ey + 38, x, ey + 44);
          ctx.quadraticCurveTo(x - 12, ey + 38, x, ey + 18);
          ctx.fill();
        }
      }
    };

    switch (expr) {
      case 'happy':
        ovalEye(lx, ey, 11.5, 18);
        ovalEye(rx, ey, 11.5, 18);
        blush(0.28);
        smile(146, 38, 26, 9);
        break;
      case 'joy':
        ctx.strokeStyle = ink;
        ctx.lineWidth = 10;
        for (const x of [lx, rx]) {
          ctx.beginPath();
          ctx.arc(x, ey + 6, 17, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        }
        blush(0.4);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.moveTo(86, 146);
        ctx.lineTo(170, 146);
        ctx.quadraticCurveTo(166, 198, 128, 198);
        ctx.quadraticCurveTo(90, 198, 86, 146);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(128, 185, 22, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(96, 148, 64, 11);
        break;
      case 'grin':
        ovalEye(lx, ey, 12, 18);
        ovalEye(rx, ey, 12, 18);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(84, 148);
        ctx.lineTo(172, 148);
        ctx.quadraticCurveTo(166, 192, 128, 192);
        ctx.quadraticCurveTo(90, 192, 84, 148);
        ctx.fill();
        ctx.stroke();
        break;
      case 'smug':
        ovalEye(lx, ey + 2, 11, 13);
        ovalEye(rx, ey + 2, 11, 13);
        ctx.fillStyle = skinHex;
        ctx.fillRect(lx - 16, ey - 16, 32, 12);
        ctx.fillRect(rx - 16, ey - 16, 32, 12);
        brow(lx - 18, ey - 10, lx + 16, ey - 6, 7.5);
        brow(rx - 16, ey - 16, rx + 18, ey - 22, 7.5);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(96, 160);
        ctx.quadraticCurveTo(142, 174, 166, 144);
        ctx.stroke();
        break;
      case 'love':
        for (const x of [lx, rx]) {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.moveTo(x, ey + 20);
          ctx.bezierCurveTo(x - 28, ey + 2, x - 26, ey - 24, x, ey - 8);
          ctx.bezierCurveTo(x + 26, ey - 24, x + 28, ey + 2, x, ey + 20);
          ctx.fill();
        }
        blush(0.5);
        smile(150, 34, 24, 9);
        break;
      case 'blushing':
        ovalEye(lx, ey, 11, 17);
        ovalEye(rx, ey, 11, 17);
        blush(0.62);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(106, 162);
        ctx.quadraticCurveTo(118, 152, 128, 162);
        ctx.quadraticCurveTo(138, 172, 150, 162);
        ctx.stroke();
        break;
      case 'talk':
        ovalEye(lx, ey, 11, 17);
        ovalEye(rx, ey, 11, 17);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(128, 164, 22, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(128, 173, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'blank':
        ovalEye(lx, ey, 9, 12, false);
        ovalEye(rx, ey, 9, 12, false);
        brow(104, 164, 152, 164, 8);
        break;
      case 'sus':
        ovalEye(lx, ey + 3, 12, 11);
        ovalEye(rx, ey + 3, 12, 11);
        brow(lx - 18, ey - 10, lx + 16, ey - 10, 8);
        brow(rx - 16, ey - 18, rx + 18, ey - 22, 8);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(100, 164);
        ctx.lineTo(156, 158);
        ctx.stroke();
        break;
      case 'worried':
        bigWhiteEye(lx, ey, 17, 7, 0, 2);
        bigWhiteEye(rx, ey, 17, 7, 0, 2);
        brow(lx - 20, ey - 22, lx + 14, ey - 32, 7.5);
        brow(rx - 14, ey - 32, rx + 20, ey - 22, 7.5);
        frown(174, 24, 12, 8);
        break;
      case 'sad':
        ovalEye(lx, ey + 4, 10.5, 16);
        ovalEye(rx, ey + 4, 10.5, 16);
        brow(lx - 18, ey - 18, lx + 14, ey - 28, 7.5);
        brow(rx - 14, ey - 28, rx + 18, ey - 18, 7.5);
        frown(174, 28, 16, 8.5);
        break;
      case 'teary':
        bigWhiteEye(lx, ey, 19, 9, 0, 2);
        bigWhiteEye(rx, ey, 19, 9, 0, 2);
        tears(false);
        brow(lx - 18, ey - 24, lx + 14, ey - 34, 7.5);
        brow(rx - 14, ey - 34, rx + 18, ey - 24, 7.5);
        frown(176, 26, 14, 8);
        break;
      case 'cry':
      case 'sob':
        tears(true);
        if (fn === 'sob') {
          ctx.strokeStyle = ink;
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(lx - 16, ey - 8);
          ctx.lineTo(lx + 10, ey + 2);
          ctx.lineTo(lx - 16, ey + 12);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(rx + 16, ey - 8);
          ctx.lineTo(rx - 10, ey + 2);
          ctx.lineTo(rx + 16, ey + 12);
          ctx.stroke();
        } else {
          bigWhiteEye(lx, ey, 19, 8.5);
          bigWhiteEye(rx, ey, 19, 8.5);
        }
        brow(lx - 20, ey - 24, lx + 14, ey - 34, 8);
        brow(rx - 14, ey - 34, rx + 20, ey - 24, 8);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(128, 174, 26, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(128, 184, 14, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'shock':
        bigWhiteEye(lx, ey, 22, 6.5);
        bigWhiteEye(rx, ey, 22, 6.5);
        brow(lx - 18, ey - 36, lx + 14, ey - 42, 7.5);
        brow(rx - 14, ey - 42, rx + 18, ey - 36, 7.5);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(128, 172, 16, 21, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'panic':
      case 'terror':
        bigWhiteEye(lx, ey, 24, 4.5);
        bigWhiteEye(rx, ey, 24, 4.5);
        brow(lx - 20, ey - 30, lx + 14, ey - 42, 7.5);
        brow(rx - 14, ey - 42, rx + 20, ey - 30, 7.5);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.roundRect(104, 156, 48, 30, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(110, 160, 36, 7);
        ctx.fillRect(110, 176, 36, 6);
        break;
      case 'scream':
        bigWhiteEye(lx, ey - 2, 24, 5.0);
        bigWhiteEye(rx, ey - 2, 24, 5.0);
        brow(lx - 20, ey - 36, lx + 12, ey - 46, 8);
        brow(rx - 12, ey - 46, rx + 20, ey - 36, 8);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(128, 176, 30, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(128, 194, 18, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(108, 148, 40, 10);
        break;
      case 'angry':
      case 'furious':
        bigWhiteEye(lx, ey + 4, 18, 7.5);
        bigWhiteEye(rx, ey + 4, 18, 7.5);
        brow(lx - 22, ey - 24, lx + 18, ey - 8, 11);
        brow(rx + 22, ey - 24, rx - 18, ey - 8, 11);
        if (fn === 'furious') {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = ink;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.roundRect(92, 156, 72, 30, 10);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(94, 171);
          ctx.lineTo(162, 171);
          ctx.stroke();
        } else {
          frown(174, 30, 16, 9);
        }
        break;
      case 'evil':
        ovalEye(lx, ey + 4, 11, 14);
        ovalEye(rx, ey + 4, 11, 14);
        brow(lx - 22, ey - 22, lx + 18, ey - 6, 10);
        brow(rx + 22, ey - 22, rx - 18, ey - 6, 10);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(84, 150);
        ctx.quadraticCurveTo(128, 166, 172, 146);
        ctx.quadraticCurveTo(162, 194, 128, 194);
        ctx.quadraticCurveTo(92, 194, 84, 150);
        ctx.fill();
        ctx.stroke();
        break;
      case 'pain':
        ctx.strokeStyle = ink;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(lx - 16, ey - 10);
        ctx.lineTo(lx + 12, ey + 2);
        ctx.lineTo(lx - 16, ey + 14);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rx + 16, ey - 10);
        ctx.lineTo(rx - 12, ey + 2);
        ctx.lineTo(rx + 16, ey + 14);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(96, 158, 64, 24, 10);
        ctx.fill();
        ctx.stroke();
        break;
      case 'dizzy':
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        for (const x of [lx, rx]) {
          ctx.beginPath();
          ctx.moveTo(x - 14, ey - 14);
          ctx.lineTo(x + 14, ey + 14);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + 14, ey - 14);
          ctx.lineTo(x - 14, ey + 14);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(96, 168);
        ctx.quadraticCurveTo(112, 154, 128, 168);
        ctx.quadraticCurveTo(144, 182, 160, 168);
        ctx.stroke();
        break;
      case 'sleep':
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        for (const x of [lx, rx]) {
          ctx.beginPath();
          ctx.arc(x, ey - 2, 16, Math.PI * 0.12, Math.PI * 0.88);
          ctx.stroke();
        }
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(128, 164, 10, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'deadpan':
        ovalEye(lx, ey + 2, 11, 13);
        ovalEye(rx, ey + 2, 11, 13);
        brow(lx - 18, ey - 18, lx + 16, ey - 18, 8);
        brow(rx - 16, ey - 18, rx + 18, ey - 18, 8);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(100, 166);
        ctx.lineTo(156, 166);
        ctx.stroke();
        break;
      case 'confused':
        ovalEye(lx, ey, 11, 16);
        ovalEye(rx, ey + 3, 10, 12);
        brow(lx - 18, ey - 32, lx + 14, ey - 26, 7.5);
        brow(rx - 14, ey - 16, rx + 18, ey - 20, 7.5);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(100, 168);
        ctx.quadraticCurveTo(118, 158, 132, 168);
        ctx.quadraticCurveTo(144, 176, 156, 164);
        ctx.stroke();
        break;
      default:
        ovalEye(lx, ey, 11, 17);
        ovalEye(rx, ey, 11, 17);
        smile(150, 32, 20, 9);
        break;
    }

    if (level !== undefined) { // talking: same eyes and brows, only the mouth area is redrawn
      const o = Math.min(5, Number(level) || 0) / 5, up = ['happy', 'joy', 'grin', 'love', 'blushing', 'smug', 'neutral'].includes(expr) ? 1 : ['deadpan', 'blank', 'sus', 'confused', 'sleep', 'shock'].includes(expr) ? 0 : -1; // smile / plain oval / sad or scared arch
      ctx.clearRect(78, 139, 100, 70);
      const w = 25 - 5 * o, y = 163 - up * 3, h = 3 + 27 * o; // corners stay, the jaw drops
      ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = 7;
      ctx.beginPath();
      if (up > 0) {
        ctx.moveTo(128 - w, y - 4); ctx.quadraticCurveTo(128, y + 6, 128 + w, y - 4);
        ctx.quadraticCurveTo(128 + w * 0.8, y + h, 128, y + h); ctx.quadraticCurveTo(128 - w * 0.8, y + h, 128 - w, y - 4);
      } else if (up === 0) {
        if (o > 0) ctx.ellipse(128, y + h / 2, w * 0.8, h / 2, 0, 0, Math.PI * 2); else { ctx.moveTo(128 - w, y); ctx.lineTo(128 + w, y); }
      } else { // corners hang, the middle goes up
        const c = y + 4 + h * 0.8;
        ctx.moveTo(128 - w, c); ctx.bezierCurveTo(128 - w * 0.8, y - 8 - h * 0.1, 128 + w * 0.8, y - 8 - h * 0.1, 128 + w, c);
        ctx.quadraticCurveTo(128, c - 9 + 4 * o, 128 - w, c);
      }
      ctx.closePath(); if (o > 0) ctx.fill(); ctx.stroke();
      if (o > 0.5) { ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.ellipse(128, y + h * (up < 0 ? 0.74 : 0.8), w * (up < 0 ? 0.4 : 0.5), h * (up < 0 ? 0.14 : 0.2), 0, 0, Math.PI * 2); ctx.fill(); }
    }
    return finalize(cv, { repeat: false, aniso });
  });
}

export function makeShirtFrontTexture(spec, aniso = 16) {
  const key = `shirtF|${JSON.stringify(spec)}`;
  return cached(key, () => {
    const S = 512;
    const cv = document.createElement('canvas');
    cv.width = S;
    cv.height = S;
    const ctx = cv.getContext('2d');
    const base = spec.shirt || '#4f7ef8';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, S, S);

    const grad = ctx.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0, 'rgba(255,255,255,0.08)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.09)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);

    const style = spec.shirtStyle || 'tee';
    if (style === 'stripes') {
      ctx.fillStyle = spec.accent || '#f59e0b';
      for (let y = 32; y < S; y += 64) ctx.fillRect(0, y, S, 26);
    } else if (style === 'plaid') {
      ctx.fillStyle = spec.accent || '#1f2937';
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < S; i += 84) {
        ctx.fillRect(i, 0, 28, S);
        ctx.fillRect(0, i, S, 28);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(S * 0.34, 0, S * 0.32, S);
    } else if (style === 'floral') {
      const rng = makeRng(99);
      for (let i = 0; i < 34; i++) {
        const fx = rng() * S;
        const fy = rng() * S;
        ctx.fillStyle = rng() < 0.5 ? '#3b82f6' : '#6366f1';
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fx, fy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(S * 0.48, 0, S * 0.04, S);
    } else if (style === 'suit' || style === 'vest') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(S * 0.36, 0);
      ctx.lineTo(S * 0.64, 0);
      ctx.lineTo(S * 0.5, S * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = spec.accent || '#111827';
      ctx.beginPath();
      ctx.moveTo(S * 0.47, 12);
      ctx.lineTo(S * 0.53, 12);
      ctx.lineTo(S * 0.545, S * 0.46);
      ctx.lineTo(S * 0.5, S * 0.56);
      ctx.lineTo(S * 0.455, S * 0.46);
      ctx.closePath();
      ctx.fill();
      if (style === 'vest') {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, 0, S * 0.36, S);
        ctx.fillRect(S * 0.64, 0, S * 0.36, S);
        ctx.fillRect(S * 0.34, S * 0.42, S * 0.32, S * 0.58);
      }
      ctx.fillStyle = '#374151';
      for (const by of [S * 0.62, S * 0.78]) {
        ctx.beginPath();
        ctx.arc(S * 0.5, by, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'shirt_tie') {
      ctx.fillStyle = spec.accent || '#1f2937';
      ctx.beginPath();
      ctx.moveTo(S * 0.46, 0);
      ctx.lineTo(S * 0.54, 0);
      ctx.lineTo(S * 0.56, S * 0.68);
      ctx.lineTo(S * 0.5, S * 0.8);
      ctx.lineTo(S * 0.44, S * 0.68);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'chef') {
      ctx.fillStyle = '#1f2937';
      for (const by of [140, 230, 320, 410]) {
        ctx.beginPath();
        ctx.arc(S * 0.37, by, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(S * 0.63, by, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(S * 0.5, 40);
      ctx.lineTo(S * 0.5, S);
      ctx.stroke();
    } else if (style === 'doctor') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(S * 0.33, 0, S * 0.34, S);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(S * 0.5, 70, 95, 0.25, Math.PI - 0.25);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(S * 0.67, 175, 22, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'space') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(0, S * 0.46, S, 24);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(0, S * 0.52, S, 24);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(S * 0.3, S * 0.18, S * 0.4, S * 0.2);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(S * 0.38, S * 0.28, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(S * 0.5, S * 0.28, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(S * 0.62, S * 0.28, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'santa' || style === 'elf') {
      ctx.fillStyle = style === 'santa' ? '#ffffff' : '#ef4444';
      ctx.fillRect(S * 0.44, 0, S * 0.12, S);
      ctx.fillRect(0, S * 0.86, S, S * 0.14);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, S * 0.66, S, 54);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(S * 0.39, S * 0.63, S * 0.22, 68);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(S * 0.44, S * 0.68, S * 0.12, 42);
    } else if (style === 'mail') {
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(S * 0.58, 100, 120, 74);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 32px "Montserrat", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAIL', S * 0.58 + 60, 148);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 36;
      ctx.beginPath();
      ctx.moveTo(40, 0);
      ctx.lineTo(S - 40, S);
      ctx.stroke();
    } else if (style === 'hoodie' || style === 'zip_hoodie') {
      if (spec.sparkles) {
        const rng = makeRng(777);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 36; i++) {
          const sx = 24 + rng() * (S - 48);
          const sy = 24 + rng() * (S - 110);
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2 + rng() * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (style === 'zip_hoodie') {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(S * 0.36, 0);
        ctx.lineTo(S * 0.64, 0);
        ctx.lineTo(S * 0.5, 92);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = shiftHex(base, -0.25);
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(S * 0.5, 84);
        ctx.lineTo(S * 0.5, S);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(S * 0.2, S * 0.94);
      ctx.lineTo(S * 0.25, S * 0.72);
      ctx.lineTo(S * 0.75, S * 0.72);
      ctx.lineTo(S * 0.8, S * 0.94);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, S * 0.92, S, S * 0.08);
    } else if (style === 'sweater') {
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      for (let x = 0; x < S; x += 24) ctx.fillRect(x, 0, 8, S);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, S * 0.9, S, S * 0.1);
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(S * 0.5, 0, 72, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    if (spec.logo) {
      const col = spec.logoColor || '#ffffff';
      ctx.font = '900 108px "Georgia", "Montserrat", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxW = S * 0.82;
      const mw = ctx.measureText(spec.logo).width;
      const fsize = mw > maxW ? Math.floor(108 * (maxW / mw)) : 108;
      ctx.font = `900 ${fsize}px "Georgia", "Montserrat", serif`;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillText(spec.logo, S * 0.5, (spec.logoY ?? 0.52) * S + 5);
      ctx.fillStyle = col;
      ctx.fillText(spec.logo, S * 0.5, (spec.logoY ?? 0.52) * S);
    }

    return finalize(cv, { repeat: false, aniso });
  });
}

export function makeBadgeTexture(letter, bgHex = '#4f7ef8', fgHex = '#facc15', aniso = 16) {
  return cached(`badge|${letter}|${bgHex}|${fgHex}`, () => {
    const S = 128;
    const cv = document.createElement('canvas');
    cv.width = S;
    cv.height = S;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = fgHex;
    ctx.font = '900 84px "Georgia", "Montserrat", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, S / 2, S / 2 + 4);
    return finalize(cv, { repeat: false, aniso });
  });
}
