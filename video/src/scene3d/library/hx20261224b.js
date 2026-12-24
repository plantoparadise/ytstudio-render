// "2000 / 2026 / 2050": three cookie plates stand ready on a garden table, the farmer says each year himself.
// The sandwich shrinks every time. Last: Hussly reaches INTO the magnifying glass and pulls the magnified cookie out, huge.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const set = H.yard();
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const TOP = 0.62, TZ = 0.86, PZ = 0.22, X = [-0.44, 0, 0.44];
  H.table({ x: 0, y: TOP, z: TZ, w: 2.3, d: 0.66 });

  // ---------- cookie sandwich: two golden chocolate-chip cookies with strawberry cream ----------
  const dough = H.tex(256, 256, (g, w) => { g.fillStyle = '#dc9a48'; g.fillRect(0, 0, w, w); for (let i = 0; i < 700; i++) { g.fillStyle = ['rgba(255,220,150,.4)', 'rgba(150,85,25,.3)', 'rgba(190,120,50,.4)'][i % 3]; g.beginPath(); g.arc((i * 97.3) % w, (i * 57.9 + i * i * 0.37) % w, 2 + (i % 5) * 1.3, 0, 7); g.fill(); } });
  const cookieM = H.std('#ffffff', { map: dough, bumpMap: dough, bumpScale: 2.5, roughness: 0.8 }), chipM = H.std('#4a2614', { roughness: 0.45 }), creamM = H.std('#ff8fbd', { roughness: 0.38, emissive: '#ff4f95', emissiveIntensity: 0.12 });
  function sandwich(r, ct, cr, { dot = false } = {}) {
    const g = H.group(); const disc = () => { const d = new THREE.Group(); const e = Math.min(ct * 0.45, r * 0.12); H.put(d, new THREE.LatheGeometry([[0.001, -ct / 2], [r - e, -ct / 2], [r - e * 0.2, -ct * 0.3], [r, 0], [r - e * 0.2, ct * 0.3], [r - e, ct / 2], [0.001, ct / 2]].map(([a, b]) => new THREE.Vector2(a, b)), 40), cookieM); return d; };
    const bot = disc(), top = disc(); g.add(bot, top); bot.position.y = ct / 2; top.position.y = ct * 1.5 + cr;
    for (let i = 0; i < 11; i++) { const a = i * 2.4, q = r * 0.24 * Math.sqrt(i * 0.95 + 0.4); H.put(top, new THREE.SphereGeometry(r * 0.095, 10, 8), chipM, Math.cos(a) * q, ct / 2, Math.sin(a) * q).scale.y = 0.55; }
    const cream = new THREE.Group(); g.add(cream); cream.position.y = ct;
    if (dot) H.put(cream, new THREE.SphereGeometry(r * 0.2, 16, 10), creamM, 0, cr / 2, 0).scale.y = Math.max(0.2, cr / (r * 0.4));
    else { H.put(cream, new THREE.CylinderGeometry(r * 0.93, r * 0.93, cr, 40), creamM, 0, cr / 2, 0); for (const y of [0.22, 0.5, 0.78]) { const t = H.put(cream, new THREE.TorusGeometry(r * 0.91, Math.min(cr * 0.17, r * 0.13), 10, 48), creamM, 0, cr * y, 0); t.rotation.x = Math.PI / 2; } }
    g.h = ct * 2 + cr; g.open = (gap) => { top.position.y = ct * 1.5 + cr + gap; cream.scale.y = dot ? 1 : 1 + (gap / cr) * 0.92; }; g.top = top; return g;
  }
  // the same sandwich with a round bite out of its upper edge
  function bitten(r, ct, cr) {
    const g = H.group(), pts = [], BA = Math.PI / 2 + 0.62, W = 0.55, side = H.std('#d9953f', { roughness: 0.8 });
    for (let i = 0; i <= 60; i++) { const a = BA + W + (i / 60) * (Math.PI * 2 - 2 * W); pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
    for (let i = 1; i < 18; i++) { const u = i / 18, a = BA - W + u * 2 * W, q = r * (1 - 0.46 * Math.sin(Math.PI * u) + 0.07 * Math.abs(Math.sin(u * Math.PI * 4))); pts.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q)); }
    const slab = (h, y, m, k = 1) => { const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => p.clone().multiplyScalar(k))), { depth: h, bevelEnabled: false }); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (2 * r) + 0.5, uv.getY(i) / (2 * r) + 0.5); const o = H.put(g, geo, [m, m === cookieM ? side : m], 0, y, 0); o.rotation.x = -Math.PI / 2; return o; };
    slab(ct, 0, cookieM); slab(cr, ct, creamM, 0.95); slab(ct, ct + cr, cookieM);
    const rim = new THREE.CatmullRomCurve3(pts.map((p) => V(p.x * 0.95, 0, -p.y * 0.95)), true); for (const k of [0.22, 0.5, 0.78]) H.put(g, new THREE.TubeGeometry(rim, 160, Math.min(cr * 0.17, r * 0.13), 8, true), creamM, 0, ct + cr * k, 0);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, q = r * 0.24 * Math.sqrt(i * 0.95 + 0.4), x = Math.cos(a) * q, z = Math.sin(a) * q; if (Math.hypot(x - Math.cos(BA) * r, z + Math.sin(BA) * r) > r * 0.62) H.put(g, new THREE.SphereGeometry(r * 0.095, 10, 8), chipM, x, ct * 2 + cr, z).scale.y = 0.55; }
    g.h = ct * 2 + cr; return g;
  }
  // plates with year blocks: everything is ready in frame 0
  const YEARS = ['2000', '2026', '2050'], COL = ['#2f7fd6', '#3f9e58', '#d6382f'];
  X.forEach((x, i) => {
    H.put(scene, new THREE.CylinderGeometry(0.21, 0.18, 0.035, 40), H.std('#f7f4ee', { roughness: 0.25 }), x, TOP + 0.018, 0.8);
    H.put(scene, new THREE.TorusGeometry(0.205, 0.012, 8, 48), H.std(COL[i]), x, TOP + 0.037, 0.8).rotation.x = Math.PI / 2;
    H.put(scene, H.box(0.33, 0.16, 0.1, 0.03), H.std(COL[i], { roughness: 0.5 }), x, TOP + 0.085, 1.12);
    const lt = H.tex(256, 112, (c, w, h) => { c.fillStyle = COL[i]; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 92px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(YEARS[i], w / 2, h / 2 + 5); });
    H.put(scene, new THREE.PlaneGeometry(0.29, 0.13), new THREE.MeshStandardMaterial({ map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.25 }), x, TOP + 0.085, 1.172).castShadow = false;
  });
  const P0 = TOP + 0.036;
  const tower = [0, 1, 2].map((i) => { const s = sandwich(0.175, 0.045, 0.085); s.position.set(X[0] + [0.008, -0.012, 0.006][i], P0 + i * s.h, 0.8); s.rotation.y = i * 2.1; return s; });
  const thin = [0, 1].map((i) => { const s = sandwich(0.14, 0.022, 0.014, { dot: true }); s.position.set(X[1] + [-0.02, 0.015][i], P0 + i * s.h, 0.8); return s; });
  const crumb = sandwich(0.03, 0.008, 0.012);
  const held = sandwich(0.19, 0.045, 0.085), heldThin = sandwich(0.15, 0.022, 0.012, { dot: true }), giant = sandwich(0.43, 0.085, 0.2);
  const heldBit = bitten(0.19, 0.045, 0.085), giantBit = bitten(0.43, 0.085, 0.2);
  const heldPlate = H.group(); H.put(heldPlate, new THREE.CylinderGeometry(0.235, 0.2, 0.035, 40), H.std('#f7f4ee', { roughness: 0.25 })); H.put(heldPlate, new THREE.TorusGeometry(0.228, 0.012, 8, 48), H.std(COL[2]), 0, 0.019, 0).rotation.x = Math.PI / 2;

  // ---------- magnifying glass, with what it shows ----------
  const lens = H.group(), RL = 0.21;
  H.put(lens, new THREE.TorusGeometry(RL, 0.028, 14, 56), H.std('#e9b53c', { metalness: 0.6, roughness: 0.3 }));
  H.put(lens, new THREE.CylinderGeometry(0.036, 0.03, 0.26, 14), H.mats.darkWood, 0, -RL - 0.14, 0);
  const view = (draw) => { const t = H.tex(256, 256, (g) => { g.save(); g.beginPath(); g.arc(128, 128, 128, 0, 7); g.clip(); draw(g); g.restore(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 108, 3.6, 4.5); g.stroke(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(RL, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); lens.add(m); return m; };
  const vEye = view((g) => { g.fillStyle = '#dba673'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(128, 138, 92, 76, 0, 0, 7); g.fill(); g.fillStyle = '#5a3418'; g.beginPath(); g.arc(128, 142, 52, 0, 7); g.fill(); g.fillStyle = '#140c08'; g.beginPath(); g.arc(128, 142, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(108, 120, 15, 0, 7); g.fill(); g.strokeStyle = '#4a2c14'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 58); g.quadraticCurveTo(128, 20, 210, 56); g.stroke(); });
  const vCookie = view((g) => { g.fillStyle = '#cfeaff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f7f4ee'; g.fillRect(0, 190, 256, 66); const disc = (y) => { g.fillStyle = '#dc9a48'; g.beginPath(); g.roundRect(34, y, 188, 40, 20); g.fill(); g.fillStyle = '#4a2614'; for (const x of [62, 104, 150, 190]) { g.beginPath(); g.arc(x, y + 16 + (x % 3) * 5, 8, 0, 7); g.fill(); } }; disc(150); g.fillStyle = '#ff8fbd'; g.beginPath(); g.roundRect(40, 104, 176, 54, 26); g.fill(); disc(70); });
  const vGlass = new THREE.Mesh(new THREE.CircleGeometry(RL, 48), new THREE.MeshBasicMaterial({ color: '#d8efff', transparent: true, opacity: 0.28, depthWrite: false })); lens.add(vGlass);

  // cream left on his face: stays
  const goo = [[0.0, -0.21, 0.09], [0.24, -0.5, 0.12], [0.11, -0.57, 0.1], [-0.25, -0.47, 0.085], [0.34, -0.38, 0.065]].map(([x, y, r]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), creamM); o.position.set(x, y, 0.65); o.scale.z = 0.38; pal.parts.head.add(o); return o; });
  const crumbs = H.bits(14, '#dc9a48', 0.022), pinkBits = H.bits(9, '#ff8fbd', 0.022), stars = H.sparkles(10), breath = H.puffs(9, '#ffffff');
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const chew = (t, a, b) => (t > a && t < b ? Math.sin((t - a) * 19) * 0.04 : 0);
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const WIDE = [[0, 1.5, 5.2], [0, 1.17, 0.2]], MED = [[0, 1.48, 4.3], [0, 1.3, 0.2]];
  const T = [2.0, 8.6, 14.8], TE = 22.6;
  const rest = (side) => H.reach(pal, side, V(side === 'left' ? 0.62 : -0.62, 0.85, 0.5));
  // holds a sandwich (origin = its bottom) centred on a point
  const place = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.rotation.set(rx, ry, rz); o.position.set(0, -o.h / 2, 0).applyEuler(o.rotation).add(V(x, y, z)); };

  function update(t) {
    Object.assign(post, { flash: 0 });
    hero.root.visible = false; [held, heldBit, giantBit, heldThin, giant, heldPlate, lens, vEye, vCookie].forEach((o) => { o.visible = false; });
    held.open(0); held.scale.setScalar(1); heldThin.open(0); crumbs.burst(-1, 0, 0, 0); pinkBits.burst(-1, 0, 0, 0);
    tower.forEach((s, i) => { s.visible = !(i === 2 && t > T[0] + 0.3); }); thin.forEach((s, i) => { s.visible = !(i === 1 && t > T[1] + 0.3); });
    crumb.visible = true; crumb.position.set(X[2], P0, 0.8);
    goo.forEach((g) => { g.visible = t > 5.95; });
    let star = 0, br = 0, brAt = V(0, 0, 0);
    stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;

    if (t < T[0]) { // ---- walks in, all three years are ready
      if (t < 1.0) { pal.walkAlongPath(t, 0, 1.0, [0.55, PZ], [0, PZ], { groundY: 0, endYaw: 0, amplitude: 0.55 }); J.head.rotation.y += 0.9; mood(t, 'happy'); }
      else { const w = ease.inOut(seg(t, 1.0, 1.2)); rest('left'); rest('right'); J.head.rotation.x = 0.14 * w; J.head.rotation.y = -0.3 * w * (1 - seg(t, 1.6, 1.95)); J.torso.position.y += Math.abs(Math.sin((t - 1) * 9)) * 0.03; mood(t, 'joy'); }
      cam(t, mix([0, 1.5, 5.4], WIDE[0], ease.out(seg(t, 0, 2))), WIDE[1]);
    } else if (t < TE) {
      const k = t < T[1] ? 0 : t < T[2] ? 1 : 2, s = t - T[k];
      if (s < 1.65) { // picks it up, shows it beside his face, says the year
        const side = k === 0 ? 'right' : 'left', q = side === 'right' ? -1 : 1, grab = ease.inOut(seg(s, 0, 0.3)), lift = ease.back(seg(s, 0.3, 0.65), 1.2);
        const from = V(X[k], P0 + [0.45, 0.09, 0.02][k], 0.8), up = V(q * 0.4, 1.12 + Math.sin(s * 5) * 0.01, 0.62);
        const hp = V(q * 0.62, 0.85, 0.5).lerp(from, grab).lerp(up, lift); H.reach(pal, side, hp); rest(side === 'left' ? 'right' : 'left');
        const h = H.hand(pal, side), at = from.clone().lerp(h.clone().add(V(q * 0.04, 0.17, 0.08)), lift);
        if (s > 0.3) { if (k === 0) place(held, at.x, at.y, at.z, 0.3); else if (k === 1) place(heldThin, at.x, at.y, at.z, 0.45); else { heldPlate.visible = true; heldPlate.position.copy(at); heldPlate.rotation.set(0.5, 0, 0); crumb.position.set(at.x, at.y + 0.02, at.z + 0.01); } }
        mood(t, [['happy', 'joy'], ['neutral', 'happy'], ['neutral', 'worried']][k][s < 0.5 ? 0 : 1]);
        J.head.rotation.y = q * 0.14 * lift; J.head.rotation.z = q * -0.07 * lift;
        cam(t, mix(WIDE[0], [q * 0.04, 1.48, 4.8], ease.inOut(seg(s, 0.3, 1.0))), mix(WIDE[1], [q * 0.06, 1.3, 0.2], ease.inOut(seg(s, 0.3, 1.0))));
      } else if (k < 2 && s < 3.7) { // close-up: he pulls it apart
        const c = s - 1.65, gap = k === 0 ? 0.24 * ease.inOut(seg(c, 0.25, 1.5)) : 0.17 * ease.back(seg(c, 0.3, 0.75), 1.2);
        const o = k === 0 ? held : heldThin, y = 1.04; J.head.rotation.x = 0.22;
        o.visible = true; o.open(gap); o.rotation.set(0.2, c * 0.22, 0); o.position.set(0, y - (o.h + gap) / 2, 0.9);
        H.reach(pal, 'right', V(-0.3, y - gap / 2 - 0.02, 0.88)); H.reach(pal, 'left', V(0.3, y + gap / 2, 0.88));
        mood(t, k === 0 ? 'love' : c < 0.7 ? 'happy' : 'sus'); star = k === 0 && c > 0.9 ? 1 : 0;
        cam(t, mix([0, 1.5, 3.45], [0, 1.47, 3.2], seg(c, 0, 2)), [0, 1.26, 0.6], 34);
        if (star) stars.update(t, 0, y, 1.0, 0.34, 1);
      } else if (k === 0) { // the huge bite
        const c = s - 3.7, B = 0.55, near = ease.inOut(seg(c, 0.2, B)) * (1 - seg(c, B + 0.18, B + 0.5)), mo = H.mouthOf(pal);
        const hp = V(-lerp(0.46, 0.34, near), lerp(1.02, 1.07, near), 0.62); H.reach(pal, 'right', hp); rest('left');
        const tip = V(-0.45, 1.22, 0.7).lerp(V(mo.x - 0.05, mo.y - 0.02, mo.z + 0.14), near); place(c > B ? heldBit : held, tip.x, tip.y, tip.z, c > B ? 0.75 : 0.3);
        if (c > B) { crumbs.burst(c - B, mo.x, mo.y, mo.z + 0.05, 0.4, TOP); pinkBits.burst(c - B, mo.x, mo.y, mo.z + 0.05, 0.3, TOP); }
        J.head.rotation.x = chew(c, 0.8, 1.7); const happy = c > 1.0; if (happy) { J.head.rotation.z = Math.sin((c - 1) * 6) * 0.1; J.torso.rotation.z = Math.sin((c - 1) * 6 - 0.4) * 0.06; }
        mood(t, c < B ? 'joy' : 'love'); star = happy ? 1 : 0;
        cam(t, mix(MED[0], [0, 1.48, 3.95], ease.inOut(seg(c, 0.8, 1.3))), MED[1], 36, [[T[0] + 3.7 + B, 0.035, 0.4]]);
      } else if (k === 1) { // one nibble and it is gone
        const c = s - 3.7, B = 0.5, near = ease.inOut(seg(c, 0.15, B)) * (1 - seg(c, B + 0.12, B + 0.4)), mo = H.mouthOf(pal);
        H.reach(pal, 'left', V(lerp(0.46, 0.3, near), lerp(1.02, 1.08, near), 0.62)); rest('right');
        const tip = V(0.45, 1.2, 0.7).lerp(V(mo.x + 0.04, mo.y - 0.02, mo.z + 0.1), near);
        if (c < B) place(heldThin, tip.x, tip.y, tip.z, 0.45); else crumbs.burst(c - B, mo.x, mo.y, mo.z + 0.05, 0.22, TOP);
        const look = ease.inOut(seg(c, 1.0, 1.25)) * (1 - seg(c, 1.55, 1.75)); J.head.rotation.y = 0.35 * look; J.head.rotation.x = 0.2 * look + chew(c, 0.6, 1.0);
        mood(t, c < B ? 'happy' : c < 1.0 ? 'neutral' : c < 1.65 ? 'sus' : 'blank');
        cam(t, mix(MED[0], [0, 1.48, 3.9], ease.inOut(seg(c, 1.5, 1.8))), MED[1]);
      } else { // ---- 2050
        const c = s - 1.65, mo = H.mouthOf(pal);
        if (c < 1.55) { // close-up of the plate: nothing... one crumb
          rest('left'); rest('right'); mood(t, 'worried'); J.head.rotation.x = 0.25;
          const u = ease.inOut(seg(c, 0.1, 1.35)); cam(t, mix([X[2], 2.0, 3.0], [X[2], 1.75, 1.55], u), mix([X[2], 0.72, 0.85], [X[2], 0.68, 0.84], u), 32);
        } else if (c < 3.55) { // the glass goes to his eye: one giant eye
          const d = c - 1.55, up = ease.back(seg(d, 0.35, 0.75), 1.2); rest('left');
          H.reach(pal, 'right', V(-0.34, lerp(0.85, 1.1, up), 0.75)); const eye = pal.parts.head.localToWorld(V(-0.3, -0.02, 0.95));
          if (up > 0) { lens.visible = true; lens.position.copy(V(-0.4, 0.95, 0.75).lerp(eye, up)); lens.rotation.set(0, 0, 0.35); vEye.visible = up > 0.85; vGlass.visible = !vEye.visible; }
          J.head.rotation.x = 0.06 + 0.16 * seg(d, 1.1, 1.35); J.head.rotation.y = 0.2 * Math.sin(seg(d, 1.0, 1.9) * Math.PI);
          mood(t, d < 0.8 ? 'worried' : 'sus');
          cam(t, mix(MED[0], [0, 1.52, 3.9], ease.inOut(seg(d, 0.4, 0.9))), [0, 1.37, 0.2]);
        } else { // the glass over the crumb: a tiny perfect cookie
          const d = c - 3.55, dn = ease.inOut(seg(d, 0, 0.45)); rest('left');
          const lp = V(-0.1, 1.2, 0.8).lerp(V(0.33, 1.04, 0.95), dn); H.reach(pal, 'right', V(lp.x - 0.12, lp.y - 0.3, lp.z - 0.1));
          lens.visible = true; lens.position.copy(lp); lens.rotation.set(0, 0, 0.55 * dn); vCookie.visible = d > 0.3; vGlass.visible = !vCookie.visible;
          J.torso.rotation.x = 0.1 * dn; J.head.rotation.x = 0.14; J.head.rotation.y = 0.25 * dn * (1 - seg(d, 1.0, 1.3));
          mood(t, d < 1.0 ? 'sad' : 'teary');
          br = d > 1.6 ? 0.35 : 0; brAt = V(0.1, 1.2, 0.8);
          cam(t, mix([0.1, 1.5, 4.2], [0.12, 1.47, 3.95], seg(d, 0, 2)), [0.1, 1.2, 0.4]);
        }
      }
    } else { // ---- Hussly reaches INTO the glass
      const s = t - TE, E = (a, b) => ease.inOut(seg(s, a, b));
      const LP = V(0.22, 1.04, 0.95), GRAB = 1.45, pull = ease.out(seg(s, GRAB + 0.2, GRAB + 1.1)), give = E(3.9, 4.5), BITE = 5.4;
      stand(hero, lerp(1.6, 0.82, ease.out(seg(s, 0, 0.75))), PZ, -0.2); hero.applyIdleBreathing(t, 3);
      hero.joints.head.rotation.y = -0.45 * E(0.7, 1.0) + 0.25 * E(3.0, 3.4); hero.joints.head.rotation.x = 0.16 * E(0.8, 1.15) * (1 - E(2.0, 2.6));
      crumb.visible = s < GRAB + 0.2;
      // Hussly's hand: into the lens, then out with it
      const u = E(0.9, GRAB), inHand = H.reach(hero, 'left', V(1.0, 0.85, 0.6).lerp(V(LP.x, LP.y, LP.z + 0.2), u)), G = LP.clone().lerp(inHand.clone().add(V(-0.02, 0.01, -0.05)), u);
      // the farmer holds the glass out to him, then tosses it aside to grab the cookie
      if (s < 3.9) { const lp = G.clone().lerp(V(-0.34, 1.02, 0.85), E(2.0, 2.6)).lerp(V(-1.5, 0.9, 0.7), E(3.5, 3.9)); H.reach(pal, 'right', V(lp.x - 0.12, lp.y - 0.3, lp.z - 0.1)); lens.visible = true; lens.position.copy(lp); lens.rotation.set(0, 0, lerp(0.55, 0.3, E(2.0, 2.6))); vCookie.visible = s < GRAB + 0.2; vGlass.visible = !vCookie.visible; rest('left'); }
      if (s >= GRAB + 0.2) {
        const big = V(0.36, 0.98, 1.05), mine = V(0, 0.93, 0.9);
        const p = G.clone().add(V(0, 0, 0.04)).lerp(big, pull).lerp(mine, give);
        const mo = H.mouthOf(pal), near = E(BITE - 0.4, BITE) * (1 - E(BITE + 0.2, BITE + 0.6)); p.y += 0.26 * near; p.z -= 0.04 * near;
        const sc = lerp(0.2, 1, ease.back(seg(s, GRAB + 0.2, GRAB + 1.0), 1.5)) * lerp(1, 0.86, give);
        const gm = s > BITE ? giantBit : giant; gm.visible = true; gm.scale.setScalar(sc); gm.rotation.set(0.42, 0, 0.12 * (1 - give) + Math.sin(s * 5) * 0.02); gm.position.set(0, -gm.h * sc / 2, 0).applyEuler(gm.rotation).add(p);
        if (give < 1) H.reach(hero, 'left', V(p.x + 0.45 * sc, p.y - 0.1, p.z - 0.05).lerp(V(1.0, 0.85, 0.6), give));
        if (s >= 3.9) { H.reach(pal, 'right', V(-0.46 * give - 0.1, p.y - 0.05, 0.84)); H.reach(pal, 'left', V(0.46 * give + 0.1, p.y - 0.05, 0.84)); }
        if (s > BITE) { crumbs.burst(s - BITE, mo.x, mo.y, mo.z + 0.1, 0.45, TOP); pinkBits.burst(s - BITE, mo.x, mo.y, mo.z + 0.1, 0.35, TOP); }
        if (s < GRAB + 1.6) stars.update(t, p.x, p.y, p.z + 0.25, 0.3 + 0.35 * sc, 1.3);
        post.flash = 0.3 * seg(s, GRAB + 0.2, GRAB + 0.3) * (1 - seg(s, GRAB + 0.3, GRAB + 0.6));
      }
      J.head.rotation.y = 0.35 * E(0.2, 0.6) * (1 - E(3.9, 4.3)); J.head.rotation.x = s > BITE ? chew(s, BITE + 0.2, BITE + 1.4) : 0;
      if (s > GRAB + 0.2 && s < 3.6) { J.torso.rotation.x = -0.12 * spring(s, GRAB + 0.2, 2.5, 4) - 0.05 * pull; J.head.rotation.x = -0.08; }
      if (s > BITE + 0.5) { J.head.rotation.z = Math.sin((s - BITE) * 6) * 0.1; J.torso.rotation.z = Math.sin((s - BITE) * 6 - 0.4) * 0.05; }
      mood(t, s < 0.5 ? 'teary' : s < GRAB + 0.2 ? 'sus' : s < 3.9 ? 'shock' : s < BITE ? 'joy' : 'love'); star = s > BITE + 0.4 ? 1 : 0;
      const TWO = [[0.28, 1.6, 5.2], [0.28, 1.25, 0.3]], u1 = E(0, 0.7), END = [[0.2, 1.6, 4.9], [0.2, 1.27, 0.3]], u2 = E(3.9, 4.7);
      cam(t, mix(mix([0.12, 1.47, 3.95], TWO[0], u1), END[0], u2), mix(mix([0.1, 1.2, 0.4], TWO[1], u1), END[1], u2), 36, [[TE + GRAB + 0.3, 0.06, 0.6], [TE + BITE, 0.035, 0.4]]);
    }
    { const m = H.mouthOf(pal); if (!(t < TE && t > T[0] + 1.65 && t < T[0] + 3.7)) stars.update(t, m.x, m.y + 0.2, m.z + 0.1, 0.45, t >= TE && t < TE + 3.1 ? 0 : star); if (t >= TE && t > TE + 1.65 && t < TE + 3.1) stars.update(t, 0.36, 1.0, 1.35, 0.55, 1); }
    vCookie.rotation.z = -lens.rotation.z;
    breath.update(t, brAt.x, brAt.y, brAt.z, br, 0.2, 0.05, 0.1);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.4, 0.95], exposure: 1.0 };
}
