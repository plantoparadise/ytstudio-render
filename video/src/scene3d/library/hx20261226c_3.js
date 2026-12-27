// "When Dad steps in": the farmer fights a pickle jar, a lamp and a grill; Dad does each in one second, too well.
// Last: Hussly, who caught the lid, calmly screws it back on. Now Dad can't open it. "Need your dad?"
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const yard = H.yard();
  // flower beds and bunting: a rich, bright garden
  const FL = ['#ff4a5c', '#ffd23c', '#ff8ad0', '#ffffff', '#8a6aff'];
  for (let i = 0; i < 70; i++) { const x = ((i * 0.6180339) % 1) * 9 - 4.5, z = -2.4 - ((i * 0.414) % 1) * 1.3; put(scene, new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), std('#3f7f32'), x, 0.14, z); put(scene, new THREE.SphereGeometry(0.07, 10, 8), std(FL[i % 5]), x, 0.3, z).scale.y = 0.6; }
  for (let i = -8; i <= 8; i++) { const x = i * 0.3, y = 2.33 + 0.012 * i * i * 0.6; const f = put(scene, new THREE.ConeGeometry(0.11, 0.2, 3), std(FL[(i + 8) % 3], { roughness: 0.6 }), x, y - 0.1, -3.1); f.rotation.x = Math.PI; f.scale.z = 0.15; put(scene, box(0.31, 0.012, 0.012, 0.004), std('#6d452a'), x, y, -3.1).rotation.z = Math.atan(0.0144 * i / 0.3); }

  const TOP = 0.74, TZ = 0.92; H.table({ x: 0, y: TOP, z: TZ, w: 1.5, d: 0.46 });
  const FONT = 'Fredoka, Baloo, "Arial Rounded MT Bold", Arial, sans-serif';
  const tag = (word, x) => { const t = tex(256, 96, (g, w, h) => { g.fillStyle = '#20222e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 64px ${FONT}`; g.fillText(word, w / 2, h / 2 + 4); }); put(scene, box(0.3, 0.12, 0.05, 0.015), std('#20222e'), x, TOP + 0.06, TZ + 0.2); put(scene, new THREE.PlaneGeometry(0.28, 0.105), new THREE.MeshBasicMaterial({ map: t }), x, TOP + 0.06, TZ + 0.227); };
  tag('JAR', 0); tag('LAMP', -0.43); tag('GRILL', 0.43);

  // ---------- jar ----------
  const jar = group(); { const gl = std('#dff6ff', { transparent: true, opacity: 0.28, roughness: 0.08, depthWrite: false });
    put(jar, new THREE.CylinderGeometry(0.15, 0.15, 0.34, 32), gl).castShadow = false; put(jar, new THREE.CylinderGeometry(0.152, 0.152, 0.03, 32), std('#bfe6ee', { roughness: 0.1 }), 0, -0.175, 0); put(jar, new THREE.TorusGeometry(0.135, 0.018, 8, 32), std('#cfeef6', { roughness: 0.1 }), 0, 0.172, 0).rotation.x = Math.PI / 2;
    const gm = std('#5da532', { roughness: 0.35 }); [[-0.07, 0.04, 0.1], [0.06, -0.06, -0.12], [0, 0.09, 0.05], [0.02, -0.08, 0.2], [-0.05, -0.06, -0.2]].forEach(([x, z, r], i) => { const p = put(jar, new THREE.CapsuleGeometry(0.04, 0.2, 6, 12), gm, x, -0.03 + (i % 2) * 0.015, z); p.rotation.z = r; }); }
  const lid = group(); { put(lid, new THREE.CylinderGeometry(0.163, 0.163, 0.07, 32), std('#e8352c', { roughness: 0.35, metalness: 0.3 })); put(lid, new THREE.TorusGeometry(0.163, 0.012, 8, 32), std('#ffd23c'), 0, -0.02, 0).rotation.x = Math.PI / 2; put(lid, new THREE.CylinderGeometry(0.1, 0.1, 0.008, 28), std('#ffffff'), 0, 0.039, 0); }
  const pickle = group(); put(pickle, new THREE.CapsuleGeometry(0.048, 0.2, 6, 12), std('#5da532', { roughness: 0.35 }));
  // ---------- lamp and bulb ----------
  const LX = -0.43; { const m = std('#2f7fe0', { roughness: 0.35 }); put(scene, new THREE.CylinderGeometry(0.1, 0.14, 0.14, 24), m, LX, TOP + 0.19, TZ - 0.06); put(scene, new THREE.CylinderGeometry(0.035, 0.035, 0.08, 16), std('#d8dde4', { metalness: 0.7, roughness: 0.3 }), LX, TOP + 0.29, TZ - 0.06); put(scene, new THREE.CylinderGeometry(0.11, 0.11, 0.12, 24), m, LX, TOP + 0.06, TZ - 0.06); }
  const SOCK = V(LX, TOP + 0.36, TZ - 0.06);
  const bulbM = std('#fff6c8', { roughness: 0.15, emissive: '#ffcc40', emissiveIntensity: 0.12 });
  const bulb = group(); put(bulb, new THREE.SphereGeometry(0.11, 24, 18), bulbM, 0, 0.08, 0); put(bulb, new THREE.CylinderGeometry(0.06, 0.045, 0.09, 18), std('#aeb4bd', { metalness: 0.8, roughness: 0.3 }), 0, -0.04, 0); for (let i = 0; i < 3; i++) put(bulb, new THREE.TorusGeometry(0.052, 0.008, 6, 20), std('#8b929c', { metalness: 0.8 }), 0, -0.02 - i * 0.026, 0).rotation.x = Math.PI / 2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,250,200,1)'); q.addColorStop(0.3, 'rgba(255,215,90,.6)'); q.addColorStop(1, 'rgba(255,190,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(glow);
  const lamp = new THREE.PointLight('#ffd060', 0, 5, 1.4); scene.add(lamp);
  // ---------- grill ----------
  const GX = 0.43; { const red = std('#e23b2e', { roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide }), blk = std('#24252b', { metalness: 0.5, roughness: 0.4 });
    const bowl = put(scene, new THREE.SphereGeometry(0.21, 32, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), red, GX, TOP + 0.27, TZ - 0.04); bowl.scale.y = 0.75;
    put(scene, new THREE.TorusGeometry(0.21, 0.014, 8, 40), blk, GX, TOP + 0.27, TZ - 0.04).rotation.x = Math.PI / 2; for (let i = -3; i <= 3; i++) put(scene, new THREE.CylinderGeometry(0.007, 0.007, 2 * Math.sqrt(0.044 - (i * 0.055) ** 2), 6), blk, GX + i * 0.055, TOP + 0.27, TZ - 0.04).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) put(scene, new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), blk, GX + s * 0.12, TOP + 0.08, TZ - 0.04).rotation.z = s * 0.35;
    for (let i = 0; i < 9; i++) put(scene, new THREE.DodecahedronGeometry(0.04), std('#2a2420'), GX + Math.cos(i * 2.4) * 0.11, TOP + 0.22, TZ - 0.04 + Math.sin(i * 2.4) * 0.1); }
  const fire = H.fire(0.5, { logs: false }); fire.position.set(GX, TOP + 0.24, TZ - 0.04);
  const sausM = std('#e98d84', { roughness: 0.4 }), saus = group(); { put(saus, new THREE.CapsuleGeometry(0.06, 0.2, 8, 16), sausM).rotation.z = Math.PI / 2; put(saus, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), H.mats.wood, 0, -0.19, 0); }
  const marks = [-0.07, 0, 0.07].map((x) => { const m = put(saus, new THREE.TorusGeometry(0.061, 0.009, 6, 24), std('#5a2410'), x, 0, 0); m.rotation.y = Math.PI / 2; m.rotation.x = 0.35; return m; });
  const match = group(); put(match, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), std('#e8c48a')); put(match, new THREE.SphereGeometry(0.024, 10, 8), std('#c22a1a'), 0, 0.125, 0); const mflame = put(match, new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffb020' }), 0, 0.17, 0);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const dad = avatarKit.createAvatar({ skin: '#d99e6c', shirt: '#2f7d46', pants: '#4a3b30', shoe: '#2a1c14', shirtStyle: 'tee', longSleeve: false, hair: 'short', hairColor: '#2c1a12', height: 1.04 }, { name: 'dad' }); scene.add(dad.root);
  { const check = tex(256, 256, (g, w) => { g.fillStyle = '#35905a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(10,50,20,.5)'; g.fillRect(i * 64, 0, 26, w); g.fillRect(0, i * 64, w, 26); g.fillStyle = 'rgba(230,255,200,.45)'; g.fillRect(i * 64 + 40, 0, 5, w); g.fillRect(0, i * 64 + 40, w, 5); } });
    const m = std('#ffffff', { map: check, roughness: 0.95 }); dad.parts.torso.material = m; dad.parts.torso.children.forEach((c) => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; });
    for (const k of ['leftArm', 'rightArm']) put(dad.parts[k], box(1.04, 0.85, 1.04, 0.07), m, 0, 0.55, 0);
    const h = dad.parts.head, hm = std('#2c1a12'); for (const s of [-1, 1]) { const q = put(h, new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), hm, s * 0.17, -0.19, 0.67); q.rotation.z = Math.PI / 2 - s * 0.28; } }
  const shades = group(dad.parts.head); { const m = std('#101218', { roughness: 0.15, metalness: 0.5 }); for (const s of [-1, 1]) put(shades, box(0.42, 0.26, 0.08, 0.08), m, s * 0.27, 0.1, 0.68); put(shades, box(0.14, 0.05, 0.05, 0.02), m, 0, 0.16, 0.68); }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const stool = group(); put(stool, new THREE.CylinderGeometry(0.27, 0.27, 0.09, 28), std('#ff9a1f'), 0, 0.45, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(stool, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), H.mats.darkWood, a * 0.15, 0.21, b * 0.15);

  // ---------- marks on faces (one step each) ----------
  const spot = (a, col, x, y, r, sy = 0.8, o = {}) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), std(col, o)); m.position.set(x, y, 0.635); m.scale.set(1.2, sy, 0.1); a.parts.head.add(m); return m; };
  const juice = [[-0.46, -0.16, 0.11], [0.44, 0.34, 0.1], [0.5, -0.3, 0.08], [-0.28, 0.4, 0.07]].map(([x, y, r]) => spot(pal, '#5f9a1c', x, y, r, 1.25, { roughness: 0.6, transparent: true, opacity: 0.85 }));
  const soot = [[-0.46, -0.22, 0.14], [0.47, -0.14, 0.13], [0.2, 0.42, 0.11], [-0.34, 0.36, 0.08]].map(([x, y, r]) => spot(pal, '#2a2624', x, y, r));
  const smudge = tex(128, 128, (g) => { for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = 44 * Math.sqrt(i / 60), x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, 18); q.addColorStop(0, 'rgba(105,98,92,.42)'); q.addColorStop(1, 'rgba(105,98,92,0)'); g.fillStyle = q; g.fillRect(x - 18, y - 18, 36, 36); } });
  const ash = [[-0.4, -0.14, 0.56], [0.4, 0.3, 0.52], [0.44, -0.24, 0.4], [-0.22, 0.4, 0.44]].map(([x, y, w]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.8), new THREE.MeshStandardMaterial({ map: smudge, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, 0.69); pal.parts.head.add(m); return m; });
  const red = [-1, 1].map((s) => spot(dad, '#ee4a3a', s * 0.47, -0.17, 0.13));

  const dust = H.puffs(22, '#8d8883'), smoke = H.puffs(10, '#d8d4ce'), shine = H.sparkles(12), zap = H.sparkles(9, '#8fe8ff'), pop = H.bits(34, '#9ade3a', 0.026);
  const sweat = Array.from({ length: 4 }, () => put(scene, new THREE.SphereGeometry(0.028, 10, 8), std('#8fdcff', { roughness: 0.1, emissive: '#2a9fe0', emissiveIntensity: 0.6 })));

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0006 };
  const cam = (t, a, b, u, kicks = []) => { const p = a[0].map((v, i) => lerp(v, b[0][i], u)), l = a[1].map((v, i) => lerp(v, b[1][i], u)); const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const lips = callMouth(timings), C = timings?.calls || [];
  const lineAt = (t) => { let k = -1; C.forEach((c, i) => { if (t >= c[0] - 0.05 && t < c[0] + c[1].length / 30 + 0.05) k = i; }); return k; };
  const DAD_LINES = [2, 6, 10, 12, 13];
  const mood = (t, f) => pal.setFace(DAD_LINES.includes(lineAt(t)) ? f : talkFace(f, lips(t)));
  const dmood = (t, f) => dad.setFace(DAD_LINES.includes(lineAt(t)) ? talkFace(f, lips(t)) : f);
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(1); if (a.contactShadow) a.contactShadow.visible = true; };
  const headPos = (a) => { a.root.updateMatrixWorld(true); return a.parts.head.getWorldPosition(V(0, 0, 0)); };
  const front = (h, dy = 0.05, dz = 0.13) => h.clone().add(V(0, dy, dz));
  const walk = (a, t) => { const s = Math.sin(t * 13); a.joints.leftLeg.rotation.x = s * 0.55; a.joints.rightLeg.rotation.x = -s * 0.55; a.root.position.y = Math.abs(Math.cos(t * 13)) * 0.035; };
  const hang = (a, side) => H.reach(a, side, V(a.root.position.x + (side === 'left' ? 0.42 : -0.42), 0.62, a.root.position.z + 0.08));
  const drops = (t, p) => sweat.forEach((d, i) => { d.visible = true; const u = (t * 1.6 + i / 4) % 1, s = i % 2 ? 1 : -1; d.position.set(p.x + s * (0.28 + u * 0.12), p.y + 0.12 + u * 0.14 - u * u * 0.36, p.z + 0.27); d.scale.set(1 - u * 0.5, 1.5 - u * 0.6, 1); });
  // two block hands round a jar centred on c
  const gripJar = (a, c, wig = 0) => { H.reach(a, 'left', c.clone().add(V(0.2, -0.04 + wig, -0.1))); H.reach(a, 'right', c.clone().add(V(-0.1 + wig, 0.24, -0.08))); jar.visible = true; jar.position.copy(c); jar.rotation.set(0, 0, wig * 1.5); lid.visible = true; lid.position.set(c.x - wig * 0.3, c.y + 0.21, c.z); lid.rotation.set(0.12, wig * 9, wig * 1.5); };
  const JTAB = V(-0.02, TOP + 0.19, TZ - 0.03); // the jar's place on the table
  const lidOn = () => { lid.visible = true; lid.position.set(jar.position.x, jar.position.y + 0.21, jar.position.z); };

  const ONE = [[0, 1.66, 4.5], [0, 1.42, 0.3]], NEAR = [[0, 1.6, 4.1], [0, 1.41, 0.3]], TWO = [[0, 1.72, 5.15], [0, 1.3, 0.2]], SAY = [[0, 1.64, 4.6], [0, 1.39, 0.3]], PROUD = [[-0.06, 1.77, 6.2], [-0.06, 1.3, 0.2]];
  const HX = -0.72, HZ = -1.15, SEAT = 1.0; // a tall bar stool: his head and the catch stay above the farmer's hat

  function update(t) {
    [jar, lid, pickle, bulb, saus, match].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
    [...juice, ...soot, ...ash, ...red, ...sweat].forEach((s) => { s.visible = false; });
    dad.root.visible = false; shades.visible = false; pal.hat.position.set(0, 0.5, -0.04);
    let du = 0, duP = V(0, 0, 0), sm = 0, smP = V(0, 0, 0), sh = 0, shP = V(0, 0, 0), za = 0, zaP = V(0, 0, 0), lit = 0, fp = 0;
    // Hussly on his stool, calm; from the pop on he has the lid
    const catchPt = V(-0.16, 2.12, -0.85), lap = V(HX + 0.34, SEAT + 0.1, HZ + 0.4), keep = V(HX + 0.34, SEAT + 0.35, HZ + 0.55);
    const sitHero = () => { H.sit(hero, HX, SEAT, HZ, 0.3); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = 0.15; };
    stool.visible = true; stool.position.set(HX, 0, HZ); stool.scale.y = SEAT / 0.5; sitHero();
    let heroHand = null;
    if (t < 27.0) { heroHand = H.reach(hero, 'left', t < 5.5 ? lap : lap.clone().lerp(catchPt, E(t, 5.6, 6.3)).lerp(keep, E(t, 7.5, 8.2))); H.reach(hero, 'right', V(HX - 0.34, SEAT + 0.16, HZ + 0.3)); }

    // the jar rests on the table between step 1 and the last beat
    if (t >= 7.9 && t < 26.0) { jar.visible = true; jar.position.copy(JTAB); }

    if (t < 8.5) { // ================= the jar
      const dadIn = E(t, 3.9, 4.8), move = E(t, 3.95, 4.55), x = lerp(0, -0.42, move);
      stand(pal, x, 0.2, 0); const J = pal.joints;
      const show = E(t, 1.55, 1.85) * (1 - E(t, 2.95, 3.2));
      const strain = t < 1.55 || (t > 3.0 && t < 4.3);
      const wig = strain ? Math.sin(t * 38) * 0.016 : 0;
      const c = V(x, 1.04, 0.68).lerp(V(x + 0.32, 1.38, 0.72), show);
      if (t < 7.2) {
        gripJar(pal, c, wig);
        if (show > 0.01) { H.reach(pal, 'right', V(x - 0.42, 0.62, 0.3).lerp(c.clone().add(V(-0.1, 0.24, -0.08)), 1 - show)); }
        if (t > 4.4) hang(pal, 'right');
      } else { const u = E(t, 7.2, 7.9); const p = V(x, 1.04, 0.68).lerp(JTAB, u); p.y += Math.sin(Math.PI * u) * 0.15; H.reach(pal, 'left', p.clone().add(V(0.2, -0.04, -0.1))); hang(pal, 'right'); jar.visible = true; jar.position.copy(p); }
      if (strain) { J.head.rotation.z = Math.sin(t * 31) * 0.045; J.head.rotation.x = 0.06; pal.root.position.y = Math.abs(Math.sin(t * 17)) * 0.012; drops(t, headPos(pal)); }
      if (t > 4.3 && t < 5.45) J.head.rotation.y = 0.45 * E(t, 4.3, 4.6);
      // Dad walks in and taps the lid once
      if (t > 3.9) {
        const dx = lerp(1.7, 0.42, dadIn); stand(dad, dx, 0.12, lerp(-0.9, -0.2, E(t, 4.7, 5.0))); if (dadIn < 1) walk(dad, t);
        hang(dad, 'left');
        const tap = E(t, 5.0, 5.45) * (1 - E(t, 5.75, 6.2));
        H.reach(dad, 'right', V(dx - 0.42, 0.62, 0.2).lerp(V(x + 0.2, 1.22, 0.64), tap));
        if (t > 6.0) { dad.joints.head.rotation.y = 0.2 * (1 - E(t, 6.3, 6.6)); dad.joints.head.rotation.z = -0.08 * E(t, 6.0, 6.2); }
        dmood(t, t < 5.0 ? 'happy' : t < 5.9 ? 'smug' : 'grin');
      }
      // the lid flies, in one clear arc, into Hussly's hand
      if (t >= 5.45) { const u = seg(t, 5.45, 6.55); const a = V(x, 1.25, 0.68), b = front(heroHand, 0.06, 0.1); lid.visible = true; lid.position.lerpVectors(a, b, u); lid.position.y += Math.sin(Math.PI * u) * 0.45; lid.rotation.set(u < 1 ? u * 19 : 0.5, 0, u < 1 ? u * 7 : 0.2); }
      if (t >= 5.45) { juice.forEach((s) => { s.visible = true; }); }
      mood(t, t < 1.55 ? 'pain' : t < 3.0 ? 'angry' : t < 4.3 ? 'pain' : t < 5.45 ? 'sus' : t < 7.0 ? 'blank' : 'shock');
      pop.burst(t - 5.45, x, 1.28, 0.7, 0.9);
      if (t < 1.55) cam(t, ONE, NEAR, E(t, 0, 1.4));
      else if (t < 3.9) cam(t, NEAR, SAY, E(t, 1.55, 1.85));
      else { const h = E(t, 5.5, 6.3) * (1 - E(t, 7.7, 8.5)); cam(t, SAY, [[TWO[0][0], TWO[0][1] + 0.6 * h, TWO[0][2]], TWO[1]], E(t, 3.9, 4.6), [[5.45, 0.06, 0.4]]); }
    } else if (t < 17.0) { // ================= the lamp
      pop.burst(-1, 0, 0, 0, 0);
      const dadIn = E(t, 12.8, 13.45), aside = E(t, 12.8, 13.35), x = lerp(-0.05, -0.02, aside);
      lid.visible = true; lid.position.copy(front(heroHand, 0.06, 0.1)); lid.rotation.set(0.5, 0, 0.2);
      const zapped = t >= 11.65;
      stand(pal, lerp(x, 0.45, aside), lerp(0.2, 0.05, aside), 0); const J = pal.joints;
      const px = pal.root.position.x;
      const down = E(t, 9.95, 10.5), up = ease.back(seg(t, 8.55, 9.0), 1.2);
      let b = V(-0.38, 0.95, 0.75).lerp(V(-0.34, 1.38, 0.75), up).lerp(SOCK.clone().add(V(0, 0.06, 0)), down);
      if (t < 12.8) { H.reach(pal, 'right', b.clone().add(V(-0.04, 0.0, -0.13))); hang(pal, 'left'); bulb.visible = true; bulb.position.copy(b); bulb.rotation.y = t > 10.5 ? Math.sin(t * 9) * 1.2 : 0; if (t >= 11.65) { bulb.position.copy(SOCK).add(V(0, 0.06, 0)); const r = E(t, 11.65, 11.95); H.reach(pal, 'right', b.clone().add(V(-0.04, 0, -0.13)).lerp(V(px - 0.55, 1.45, 0.5), r)); H.reach(pal, 'left', V(px + 0.42, 0.62, 0.3).lerp(V(px + 0.55, 1.45, 0.5), r)); } }
      else { hang(pal, 'left'); hang(pal, 'right'); bulb.visible = true; bulb.position.copy(SOCK).add(V(0, 0.06, 0)); }
      if (t > 10.55 && t < 11.65) { lit = Math.sin(t * 43) > 0.55 ? 0.35 : 0; J.head.rotation.x = 0.12; }
      if (zapped && t < 12.8) { const k = Math.exp(-(t - 11.65) * 3.5); pal.hat.position.y = 0.5 + Math.sin(Math.PI * seg(t, 11.65, 12.15)) * 0.45; J.head.rotation.z = Math.sin(t * 46) * 0.11 * k; pal.root.position.y = Math.sin(Math.PI * seg(t, 11.65, 12.0)) * 0.14; za = 1 - seg(t, 11.9, 12.3); zaP = SOCK.clone().add(V(0, 0.14, 0.1)); }
      if (zapped) { soot.forEach((s) => { s.visible = true; }); sm = 0.7 * (1 - seg(t, 13, 14)); smP = headPos(pal).add(V(0, 0.55, 0.1)); }
      // Dad: one twist
      if (t > 12.8) {
        const dx = lerp(-1.7, -0.45, dadIn); stand(dad, dx, 0.16, lerp(0.9, 0.2, E(t, 13.4, 13.6))); if (dadIn < 1) walk(dad, t);
        hang(dad, 'right'); const tw = E(t, 13.45, 13.8) * (1 - E(t, 14.35, 14.7));
        H.reach(dad, 'left', V(dx + 0.42, 0.62, 0.24).lerp(SOCK.clone().add(V(0.02, 0.1, -0.1)), tw));
        if (t > 13.8 && t < 14.1) bulb.rotation.y = E(t, 13.8, 14.0) * 6;
        shades.visible = t >= 14.05; if (shades.visible) shades.position.set(0, (1 - ease.back(seg(t, 14.05, 14.35), 1.5)) * 0.6, 0);
        dmood(t, t < 14.0 ? 'smug' : 'grin');
      }
      if (t >= 14.0) { lit = 1; sh = 1; shP = SOCK.clone().add(V(0, 0.12, 0.05)); }
      if (t > 15.0) { const k = E(t, 15.0, 15.3); const h = headPos(pal); H.reach(pal, 'right', V(px - 0.42, 0.62, 0.15).lerp(V(px - 0.55, 1.6, 0.6), k)); H.reach(pal, 'left', V(px + 0.42, 0.62, 0.15).lerp(V(px + 0.55, 1.6, 0.6), k)); J.head.rotation.y = 0.2 * k; J.head.rotation.x = -0.1 * k; }
      mood(t, t < 9.9 ? 'joy' : t < 10.9 ? 'happy' : t < 11.65 ? 'worried' : t < 13.0 ? 'dizzy' : t < 14.0 ? 'sus' : t < 15.0 ? 'shock' : 'pain');
      if (t < 10.0) cam(t, SAY, SAY, 0);
      else if (t < 12.8) cam(t, SAY, [[-0.22, 1.66, 3.85], [-0.22, 1.41, 0.3]], E(t, 10.0, 10.4), [[11.65, 0.07, 0.45]]);
      else cam(t, [[-0.22, 1.66, 3.85], [-0.22, 1.41, 0.3]], TWO, E(t, 12.8, 13.3), [[14.0, 0.05, 0.4]]);
    } else if (t < 26.0) { // ================= the grill
      const dadIn = E(t, 21.15, 21.75), aside = E(t, 21.1, 21.6);
      lid.visible = true; lid.position.copy(front(heroHand, 0.06, 0.1)); lid.rotation.set(0.5, 0, 0.2);
      bulb.visible = true; bulb.position.copy(SOCK).add(V(0, 0.06, 0)); lit = 0.12;
      const px = lerp(0.02, -0.38, aside); stand(pal, px, 0.2, 0); const J = pal.joints;
      if (t >= 21.1 && t < 21.6) walk(pal, t);
      const up = ease.back(seg(t, 17.05, 17.5), 1.2), lower = E(t, 18.0, 18.3);
      if (t < 23.0) {
        if (t < 18.2) { const h = H.reach(pal, 'left', V(0.42, 0.75, 0.6).lerp(V(0.42, 1.2, 0.72), up).lerp(V(0.44, 0.66, 0.55), lower)); saus.visible = t < 18.1; saus.position.copy(front(h, 0.2, 0.13)); saus.rotation.z = -0.1; marks.forEach((m) => { m.visible = false; }); sausM.color.set('#e98d84'); hang(pal, 'right'); }
        else {
          hang(pal, 'left');
          if (t < 19.4) { const k = E(t, 18.2, 18.55); const h = H.reach(pal, 'right', V(-0.4, 0.7, 0.6).lerp(V(0.2, 1.15, 0.78), k)); match.visible = true; match.position.copy(front(h, 0.04, 0.13)); match.rotation.z = -0.7 * k; mflame.visible = t > 18.45 && t < 19.0; mflame.scale.set(1, 1.5 - seg(t, 18.6, 19.0), 1).multiplyScalar(1 - seg(t, 18.75, 19.0) * 0.8); if (t >= 19.0) { sm = 0.6; smP = match.position.clone().add(V(0.1, 0.16, 0)); } }
          else hang(pal, 'right');
          // blows into the coals: ash in the face
          const lean = E(t, 19.4, 19.6) * (1 - E(t, 19.85, 20.0));
          J.torso.rotation.x = 0.12 * lean; J.head.rotation.x = 0.06 * lean; J.head.rotation.y = 0.35 * lean;
        }
      } else hang(pal, 'right');
      if (t >= 19.85 && t < 20.9) { du = 1 - seg(t, 20.0, 20.7); duP = V(0.3, 1.25, 0.75); }
      if (t >= 19.95 && t < 26) ash.forEach((s) => { s.visible = true; });
      // Dad snaps: a huge flame, a perfect sausage
      if (t > 21.15) {
        const dx = lerp(1.7, 0.45, dadIn); stand(dad, dx, 0.14, lerp(-0.9, -0.15, E(t, 21.7, 21.9))); if (dadIn < 1) walk(dad, t);
        const snap = E(t, 21.8, 22.15) * (1 - E(t, 22.5, 22.8));
        H.reach(dad, 'left', V(dx + 0.42, 0.62, 0.22).lerp(V(dx + 0.55, 1.45, 0.55), snap));
        hang(dad, 'right');
        dmood(t, t < 22.15 ? 'smug' : 'grin');
      }
      if (t >= 22.15) { fp = t < 22.8 ? 1 : lerp(1, 0.3, E(t, 22.8, 23.3)); }
      if (t >= 22.3 && t < 23.0) { // the sausage, perfect, out of the flame
        const u = E(t, 22.45, 23.0); saus.visible = true; saus.position.set(GX, TOP + 0.36, TZ - 0.04).lerp(front(H.hand(pal, 'right'), 0.2, 0.13), u); saus.position.y += Math.sin(Math.PI * u) * 0.45; saus.rotation.z = u * 6.283; marks.forEach((m) => { m.visible = true; }); sausM.color.set('#b5531f'); sh = 1; shP = saus.position.clone(); }
      if (t >= 23.0) {
        const mo = H.mouthOf(pal), bite = E(t, 23.45, 23.85) * (1 - E(t, 24.0, 24.35));
        const h = H.reach(pal, 'right', V(px - 0.36, 0.95, 0.72).lerp(V(px - 0.18, mo.y - 0.2, 0.7), bite));
        saus.visible = true; saus.position.copy(front(h, 0.2, 0.13)).lerp(V(mo.x - 0.1, mo.y - 0.02, mo.z + 0.09), bite); saus.rotation.z = -0.25 * bite; marks.forEach((m) => { m.visible = true; }); sausM.color.set('#b5531f'); if (t > 23.85) saus.children[0].scale.y = 0.72; 
        J.head.rotation.z = Math.sin((t - 24.2) * 6) * 0.09 * E(t, 24.2, 24.4);
      }
      if (t < 23.85) saus.children[0].scale.y = 1;
      mood(t, t < 18.3 ? 'smug' : t < 19.05 ? 'happy' : t < 19.5 ? 'angry' : t < 19.9 ? 'angry' : t < 20.45 ? 'blank' : t < 21.6 ? 'angry' : t < 22.15 ? 'sus' : t < 23.0 ? 'shock' : t < 23.9 ? 'joy' : 'love');
      if (t < 18.1) cam(t, SAY, SAY, 0);
      else if (t < 21.1) cam(t, SAY, [[0.12, 1.6, 4.1], [0.12, 1.33, 0.3]], E(t, 18.1, 18.5), [[19.85, 0.03, 0.3]]);
      else if (t < 23.3) cam(t, [[0.12, 1.6, 4.1], [0.12, 1.33, 0.3]], TWO, E(t, 21.1, 21.6), [[22.15, 0.08, 0.6]]);
      else { dad.root.visible = false; cam(t, [[-0.38, 1.64, 4.3], [-0.38, 1.38, 0.3]], [[-0.38, 1.6, 4.0], [-0.38, 1.38, 0.3]], E(t, 23.3, 25.8)); }
    } else { // ================= too easy. Hussly. Now Dad.
      bulb.visible = true; bulb.position.copy(SOCK).add(V(0, 0.06, 0)); lit = 0.12;
      const smug = E(t, 32.3, 32.6);
      stand(pal, -0.7, 0.3, 0.12); const J = pal.joints; hang(pal, 'left'); hang(pal, 'right');
      stand(dad, 0.58, 0.22, -0.12); const D = dad.joints;
      const strain = E(t, 30.7, 31.0);
      const wig = t > 30.9 ? Math.sin(t * 36) * 0.017 : 0;
      const c = V(0.29, 1.22, 0.72);
      jar.visible = true; jar.position.copy(c); jar.position.x += wig;
      const flex = E(t, 26.25, 26.55) * (1 - E(t, 27.6, 28.0));
      const hl = H.reach(dad, 'left', c.clone().add(V(0.2 + wig, -0.05, -0.1)));
      // right hand: holds a pickle up, proud; then eats nothing more and waits for the jar
      const proud = 1 - E(t, 27.95, 28.3), munch = E(t, 27.45, 27.7) * (1 - E(t, 27.85, 28.05));
      const hr = H.reach(dad, 'right', V(0.0, 0.72, 0.4).lerp(V(-0.08, 1.45, 0.62).lerp(V(0.36, 1.68, 0.62), munch), proud).lerp(c.clone().add(V(-0.12 + wig, 0.25, -0.08)), E(t, 30.15, 30.55)));
      if (t < 27.95) { const mo = H.mouthOf(dad); pickle.visible = true; pickle.position.copy(front(hr, 0.1, 0.13)).lerp(V(mo.x - 0.07, mo.y, mo.z + 0.08), munch); pickle.rotation.z = -0.3 - munch * 0.9 + Math.sin(t * 9) * 0.1 * flex; if (t > 27.7) pickle.scale.set(1, 0.6, 1); }
      // Hussly gets up with the lid and screws it back on
      const up = E(t, 27.0, 27.35), go = E(t, 27.3, 28.5);
      let lp;
      if (t >= 27.0) { const sy = hero.root.position.y; stand(hero, lerp(HX, -0.2, go), lerp(HZ, 0.2, go), lerp(0.3, 0.55, go)); if (up < 1) { hero.root.position.y = sy * (1 - up); for (const [l, k] of [['leftLeg', 1], ['rightLeg', -1]]) hero.joints[l].rotation.set(-1.32 * (1 - up), k * 0.12 * (1 - up), 0); } if (go > 0 && go < 1) walk(hero, t * 0.8); hero.applyIdleBreathing(t, 3); }
      const twist = E(t, 29.2, 29.35) * (1 - E(t, 29.55, 29.7)), rest = V(hero.root.position.x + 0.36, 1.0, hero.root.position.z + 0.1), top = V(c.x - 0.05 + Math.cos(t * 19) * 0.06 * twist, c.y + 0.3, c.z - 0.03 + Math.sin(t * 19) * 0.06 * twist), out = E(t, 28.45, 28.95), back = E(t, 29.75, 30.2);
      const hh = H.reach(hero, 'left', V(HX + 0.34, SEAT + 0.35, HZ + 0.55).lerp(rest, up).lerp(top, out * (1 - back)));
      // he steps in just far enough that his hand is really on the lid
      const w = out * (1 - back); if (w > 0) { const at = H.hand(hero, 'left'); hero.root.position.x += (top.x - at.x) * w; hero.root.position.z += (top.z - at.z) * w; hero.root.position.y += Math.max(0, top.y - at.y) * w * 0.5; H.reach(hero, 'left', top); hh.copy(H.hand(hero, 'left')); }
      H.reach(hero, 'right', V(hero.root.position.x - 0.4, 0.66, hero.root.position.z + 0.2));
      lid.visible = true;
      if (t < 28.95) { lp = front(hh, 0.06, 0.1).lerp(V(c.x, c.y + 0.21, c.z), out); lid.position.copy(lp); lid.rotation.set(0.5 * (1 - out), 0, 0.2 * (1 - out)); }
      else { lid.position.set(jar.position.x, c.y + 0.21 - 0.012 * E(t, 29.3, 29.55), c.z); lid.rotation.set(0, E(t, 29.3, 29.55) * 4.5, 0); }
      if (t > 29.5 && t < 30.1) { sh = 1; shP = V(c.x, c.y + 0.24, c.z + 0.1); }
      hero.joints.head.rotation.y = t < 29.8 ? 0.15 : -0.1;
      // Dad: proud, then nothing moves
      if (t < 28.0) { D.head.rotation.z = -0.1 * flex; dad.root.position.y = Math.abs(Math.sin(t * 9)) * 0.03 * flex; }
      else if (t < 30.7) D.head.rotation.y = -0.35 * E(t, 28.4, 28.8) * (1 - E(t, 29.9, 30.2));
      else { D.head.rotation.z = Math.sin(t * 29) * 0.045 * strain; D.head.rotation.x = 0.08 * strain; dad.root.position.y = Math.abs(Math.sin(t * 17)) * 0.012; if (t > 31.0) { red.forEach((r) => { r.visible = true; r.scale.set(1.2, 0.8, 0.1).multiplyScalar(0.3 + 0.7 * E(t, 31.0, 31.6)); }); drops(t, headPos(dad)); } }
      dmood(t, t < 28.4 ? 'grin' : t < 29.4 ? 'blank' : t < 30.6 ? 'smug' : 'pain');
      if (t > 30.9) J.head.rotation.y = 0.45 * E(t, 30.9, 31.3) * (1 - smug) + 0.08 * smug;
      else if (t > 28.0) J.head.rotation.y = 0.35 * E(t, 28.0, 28.4);
      J.head.rotation.z = -0.1 * smug;
      mood(t, t < 27.6 ? 'happy' : t < 30.7 ? 'sus' : t < 32.3 ? 'shock' : 'smug');
      if (t >= 28.4 && t < 30.6) { pal.root.visible = false; sweat.forEach((d) => { d.visible = false; }); cam(t, [[0.18, 1.66, 4.4], [0.18, 1.38, 0.4]], [[0.2, 1.64, 4.1], [0.2, 1.39, 0.4]], E(t, 28.4, 30.5), [[29.55, 0.04, 0.35]]); }
      else cam(t, PROUD, [[-0.05, 1.72, 5.7], [-0.05, 1.32, 0.3]], E(t, 30.6, 31.4));
    }
    // the light
    bulbM.emissiveIntensity = 0.12 + lit * 1.7; lamp.position.copy(SOCK).add(V(0, 0.12, 0.2)); lamp.intensity = lit * (t > 14 && t < 17 ? 4 : 2);
    const blaze = t >= 14.0 && t < 17.0 ? E(t, 14.0, 14.2) : 0; glow.visible = lit > 0; glow.position.copy(SOCK).add(V(0, 0.08, 0.14)); glow.scale.setScalar(0.22 + lit * 0.2 + blaze * (0.55 + Math.sin(t * 8) * 0.05)); glow.material.opacity = 0.2 + 0.6 * lit;
    post.flash = t >= 14.0 && t < 14.35 ? 0.4 * (1 - seg(t, 14.0, 14.35)) : 0;
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
    fire.update(t, fp);
    dust.update(t * 2, duP.x, duP.y, duP.z, du, 0.45, 0.4, 0.22); smoke.update(t, smP.x, smP.y, smP.z, sm, 0.45, 0.08, 0.14); shine.update(t, shP.x, shP.y, shP.z, 0.42, sh); zap.update(t * 3, zaP.x, zaP.y, zaP.z, 0.3, za);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.45, 0.95], exposure: 1.04 };
}
