// Hussly AURA kit: the dark neon "power fantasy" look. Ready-made parts so a nightly scene only writes story + cameras.
//   const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
//   K.night()                                   sky, env reflections, lights  -> { key, rim, fill, sky }
//   K.floor({ w, z0, z1 })                      real stone slabs; floor.lift(t, x, z, power) makes them float around a point
//   K.street({ z0, z1, x })                     timber houses on both sides;  K.castle(z) wall + towers at the end
//   K.titan({ lod, hue })                       sculpted giant, 10 m: .root .j{} .face('angry'|'shock'|'closed', mouth, t) .walk(p) .bow(u) .stand(t)
//   K.fabric(avatar)                            knit / leather relief on an avatarKit character
//   K.rocks(n) K.trails(n) K.motes(n) K.galaxy() K.bolts() K.groundBolt()   each has .update(...)
// Deterministic: no Math.random.
import { clamp01, lerp, ease, seg, noise1 } from './fx.js';

export function makeAuraKit(THREE, RoundedBoxGeometry, scene) {
  let sd = 4242; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tex = (w, h, draw, rep, srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
  };
  const glow = (hex, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), fog: false });
  const add = (hex, k = 1, o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });

  // ---------- tapered tube (strands, hair, trails, lightning): pushes into a shared buffer ----------
  const buf = () => ({ p: [], n: [], i: [] });
  function tube(b, pts, r, sides = 5, taper = (u) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.6)) {
    const base = b.p.length / 3, N = pts.length, T = V(), A = V(), B = V(), up = V();
    for (let k = 0; k < N; k++) {
      T.subVectors(pts[Math.min(N - 1, k + 1)], pts[Math.max(0, k - 1)]).normalize();
      up.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0); A.crossVectors(T, up).normalize(); B.crossVectors(T, A);
      const rr = r * taper(k / (N - 1));
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), nx = A.x * c + B.x * d, ny = A.y * c + B.y * d, nz = A.z * c + B.z * d;
        b.p.push(pts[k].x + nx * rr, pts[k].y + ny * rr, pts[k].z + nz * rr); b.n.push(nx, ny, nz);
        if (k < N - 1) { const q = base + k * sides + s, w = base + k * sides + ((s + 1) % sides); b.i.push(q, q + sides, w, w, q + sides, w + sides); }
      }
    }
  }
  const geo = (b) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setIndex(b.i); return g; };

  // ---------- night ----------
  function night({ top = '#03041a', low = '#1a1c66', fog = '#0d0f3c', near = 14, far = 70 } = {}) {
    scene.background = new THREE.Color(top); scene.fog = new THREE.Fog(fog, near, far);
    // reflections for the glossy giants: violet / blue / ember softboxes on black
    const env = tex(512, 256, (g) => {
      g.fillStyle = '#05051a'; g.fillRect(0, 0, 512, 256);
      const blob = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 256); };
      blob(90, 60, 70, '#8f9cff'); blob(300, 50, 80, '#a04dff'); blob(430, 80, 60, '#c9d4ff'); blob(200, 190, 90, '#5a1a4a'); blob(390, 200, 80, '#7a2a10');
      g.fillStyle = '#dfe6ff'; g.fillRect(60, 36, 46, 12); g.fillRect(330, 30, 60, 10);
    });
    env.mapping = THREE.EquirectangularReflectionMapping; scene.environment = env; scene.environmentIntensity = 0.75;
    const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(low) }, dark: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 a,b; uniform float dark; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
        float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){ float y = clamp(vD.y,0.,1.); vec3 c = mix(b, a, smoothstep(0.,0.55,y)); float cl = n(vD*5.)*.6+n(vD*11.)*.4; c += b*0.55*smoothstep(.5,.85,cl)*(1.-y); c *= 1.-dark*.75;
        vec3 g = vD*260.; float s = step(0.9965, h(floor(g))) * smoothstep(.5,.0,length(fract(g)-.5)) * smoothstep(0.05,0.25,y); gl_FragColor = vec4(c + s*2.2, 1.); }` });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), skyM); scene.add(sky);
    scene.add(new THREE.HemisphereLight('#6f7cf0', '#2a1140', 0.55));
    const key = new THREE.DirectionalLight('#c3ceff', 1.7); key.position.set(7, 15, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -14, right: 14, top: 16, bottom: -12, near: 1, far: 60 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04; scene.add(key, key.target);
    const rim = new THREE.DirectionalLight('#7a5cff', 3.0); rim.position.set(-6, 9, -14); scene.add(rim, rim.target);
    const fill = new THREE.DirectionalLight('#ff7a4a', 0.35); fill.position.set(-9, 3, 8); scene.add(fill);
    return { key, rim, fill, sky: skyM };
  }

  // ---------- stone ----------
  const stoneDraw = (lo, hi, srgb) => (g, w, h) => {
    const im = g.createImageData(w, h);
    const f = (x, y) => { let v = 0, a = 0.5; for (let o = 0; o < 5; o++) { const s = 4 << o; const X = (x / w) * s, Y = (y / h) * s, i = Math.floor(X), j = Math.floor(Y), u = X - i, q = Y - j, H = (m, k) => { const z = Math.sin((m % s) * 127.1 + (k % s) * 311.7 + o * 17) * 43758.5453; return z - Math.floor(z); }; const su = u * u * (3 - 2 * u), sq = q * q * (3 - 2 * q); v += a * lerp(lerp(H(i, j), H(i + 1, j), su), lerp(H(i, j + 1), H(i + 1, j + 1), su), sq); a *= 0.55; } return v; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = f(x, y); const vein = Math.abs(f((x + y * 0.4) % w, y) - 0.5); v = clamp01((v - 0.25) * 1.5) * (vein < 0.018 ? 0.55 : 1); const k = (y * w + x) * 4, c = lo + (hi - lo) * v;
      im.data[k] = c * (srgb ? 0.97 : 1); im.data[k + 1] = c * (srgb ? 0.97 : 1); im.data[k + 2] = srgb ? Math.min(255, c * 1.06) : c; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  };
  const stoneC = tex(256, 256, stoneDraw(95, 215, true)), stoneB = tex(256, 256, stoneDraw(20, 235, false), null, false);

  function floor({ w = 22, z0 = -26, z1 = 16, color = '#8e93b8' } = {}) {
    const slabs = []; let z = z0, r = 0;
    while (z < z1) { const d = 0.72 + rnd() * 0.22; let x = -w / 2 - rnd() * 0.8; while (x < w / 2) { const sw = 0.8 + rnd() * 0.85; slabs.push({ x: x + sw / 2, z: z + d / 2, sx: sw - 0.07, sz: d - 0.07, y: (rnd() - 0.5) * 0.07, rx: (rnd() - 0.5) * 0.035, rz: (rnd() - 0.5) * 0.035, k: rnd(), k2: rnd() }); x += sw; } z += d; r++; }
    const g = new RoundedBoxGeometry(1, 1, 1, 1, 0.045);
    const m = new THREE.MeshStandardMaterial({ map: stoneC, bumpMap: stoneB, bumpScale: 2.4, roughness: 0.58, metalness: 0.08, color });
    const im = new THREE.InstancedMesh(g, m, slabs.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    const o = new THREE.Object3D(), c = new THREE.Color();
    const put = (i, up = 0, rot = 0, push = 0) => { const s = slabs[i]; o.position.set(s.x + push * Math.sign(s.x || 1), s.y - 0.15 + up, s.z); o.rotation.set(s.rx + rot * (s.k - 0.5) * 2.4, rot * (s.k2 - 0.5) * 1.6 + (s.k > 0.5 ? Math.PI : 0), s.rz + rot * (s.k2 - 0.5) * 2.2); o.scale.set(s.sx, 0.3, s.sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); };
    slabs.forEach((s, i) => { put(i); c.setScalar(0.62 + s.k * 0.5); c.b *= 1.04; im.setColorAt(i, c); });
    const under = new THREE.Mesh(new THREE.PlaneGeometry(w + 60, z1 - z0 + 60), new THREE.MeshStandardMaterial({ color: '#07071a', roughness: 1 })); under.rotation.x = -Math.PI / 2; under.position.set(0, -0.32, (z0 + z1) / 2); under.receiveShadow = true;
    const grp = new THREE.Group(); grp.add(im, under); scene.add(grp);
    let dirty = [];
    grp.lift = (t, x, zc, power, lane = 0.95, R = 7.5) => { // slabs beside the lane rise and turn in the air
      for (const i of dirty) put(i); dirty = [];
      if (power > 0.001) slabs.forEach((s, i) => {
        const ax = Math.abs(s.x - x), dz = s.z - zc; if (ax < lane + s.sx * 0.5 || ax > R || dz > 2.2 + s.k || dz < -R || s.k2 < 0.22) return;
        const near = 1 - clamp01((ax - lane) / (R - lane)), p = clamp01(power * 1.5 - s.k * 0.5);
        put(i, p * (0.25 + s.k * 2.6 * (0.35 + near)) + Math.sin(t * 1.3 + s.k * 20) * 0.08 * p, p * (0.35 + 0.15 * Math.sin(t * 0.7 + s.k * 9)), p * 0.4 * s.k2); dirty.push(i);
      });
      im.instanceMatrix.needsUpdate = true;
    };
    return grp;
  }

  // ---------- town ----------
  const brickTex = (cols, bump) => tex(512, 512, (g, w) => {
    g.fillStyle = bump ? '#000' : '#15162e'; g.fillRect(0, 0, w, w); let s = 7; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const bh = 42; for (let y = 0, r = 0; y < w; y += bh, r++) { let x = -(r % 2) * 40; while (x < w) { const bw = 62 + q() * 44, k = 0.7 + q() * 0.45; g.fillStyle = bump ? `rgb(${170 * k | 0},${170 * k | 0},${170 * k | 0})` : `rgb(${cols[0] * k | 0},${cols[1] * k | 0},${cols[2] * k | 0})`; g.beginPath(); g.roundRect(x + 3, y + 3, bw - 6, bh - 6, 8); g.fill(); x += bw; } }
  }, [1, 1], !bump);
  const wallC = brickTex([104, 108, 150]), wallB = brickTex([0, 0, 0], true);
  const facade = (bump) => tex(512, 512, (g, w) => { // plaster + timber frame + windows
    g.fillStyle = bump ? '#777' : '#8d90b4'; g.fillRect(0, 0, w, w);
    let s = 31; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    if (!bump) for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${q() > 0.5 ? '255,255,255' : '20,20,60'},0.05)`; g.fillRect(q() * w, q() * w, 6 + q() * 30, 3 + q() * 8); }
    g.strokeStyle = bump ? '#fff' : '#1d1526'; g.lineCap = 'butt'; const L = (a, b, c, d, t = 24) => { g.lineWidth = t; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
    for (const y of [12, 256, 500]) L(0, y, w, y, 26); for (const x of [10, 170, 342, 502]) L(x, 0, x, w, 22);
    L(10, 244, 160, 24, 16); L(502, 244, 352, 24, 16); L(10, 488, 160, 268, 16); L(502, 488, 352, 268, 16);
    for (const y of [60, 304]) { g.fillStyle = bump ? '#222' : '#0e1030'; g.fillRect(196, y, 120, 150); L(256, y, 256, y + 150, 8); L(196, y + 75, 316, y + 75, 8); g.lineWidth = 12; g.strokeRect(196, y, 120, 150); }
  }, [1, 1], !bump);
  const facC = facade(false), facB = facade(true);
  const facM = new THREE.MeshStandardMaterial({ map: facC, bumpMap: facB, bumpScale: 5, roughness: 0.85 });
  const wallM = new THREE.MeshStandardMaterial({ map: wallC, bumpMap: wallB, bumpScale: 5, roughness: 0.85 });
  const roofM = new THREE.MeshStandardMaterial({ map: brickTex([70, 50, 84]), bumpMap: wallB, bumpScale: 5, roughness: 0.8 });
  function house(x, z, w, h, ry) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, 4), wallM); base.position.y = 0.75;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h - 1.5, 4.3), facM); body.position.y = 1.5 + (h - 1.5) / 2;
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.15, 0); sh.lineTo(w / 2 + 0.15, 0); sh.lineTo(0, w * 0.72); sh.closePath();
    const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#70739a', roughness: 0.9 })); gable.position.set(0, h, -2.1);
    g.add(base, body, gable);
    const len = Math.hypot(w / 2 + 0.5, w * 0.72 + 0.2), an = Math.atan2(w * 0.72, w / 2 + 0.15);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 4.9), roofM); r.position.set(s * (w / 4 + 0.12), h + w * 0.36, 0); r.rotation.z = -s * an; g.add(r); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); scene.add(g); return g;
  }
  function street({ z0 = -28, z1 = 10, x = 10.5 } = {}) { for (const s of [-1, 1]) { let z = z1; while (z > z0) { const w = 3.6 + rnd() * 1.6; house(s * (x + rnd() * 0.5), z - w / 2, w, 5 + rnd() * 2.6, s > 0 ? -Math.PI / 2 : Math.PI / 2); z -= w + 0.35; } } }
  function castle(z = -30) {
    const t = wallC.clone(), b = wallB.clone(); for (const q of [t, b]) { q.repeat.set(8, 3); q.needsUpdate = true; }
    const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: b, bumpScale: 5, roughness: 0.9 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(44, 10, 2), m); wall.position.set(0, 5, z); scene.add(wall);
    for (let i = -14; i <= 14; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1, 2.2), m); c.position.set(i * 1.5, 10.5, z); scene.add(c); }
    for (const x of [-15, -6, 6, 15]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, 15, 14), m); tw.position.set(x, 7.5, z + 0.5); const co = new THREE.Mesh(new THREE.ConeGeometry(2.7, 5, 14), roofM); co.position.set(x, 17.5, z + 0.5); scene.add(tw, co); }
  }

  // ---------- titan: smooth sculpt (signed distance field -> surface nets), neon strands grown on the skin ----------
  const smin = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
  const ell = (p, c, r) => { const x = p.x - c[0], y = p.y - c[1], z = p.z - c[2]; const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]), k1 = Math.hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
  const field = (parts, k) => (p) => { let d = 9; for (const [c, r, kk] of parts) d = smin(d, ell(p, c, r), kk ?? k); return d; };
  const grad = (f, p, e = 0.02) => { const q = V(); const a = p.clone(); for (const ax of ['x', 'y', 'z']) { a[ax] = p[ax] + e; const u = f(a); a[ax] = p[ax] - e; q[ax] = u - f(a); a[ax] = p[ax]; } return q.normalize(); };
  function sculpt(f, lo, hi, cell) {
    const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / cell) + 1), [nx, ny, nz] = n, val = new Float32Array(nx * ny * nz), p = V(), id = (x, y, z) => x + nx * (y + ny * z);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { p.set(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell); val[id(x, y, z)] = f(p); }
    const vi = new Int32Array(nx * ny * nz).fill(-1), P = [], Nn = [], I = [];
    const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const v = C.map((c) => val[id(x + c[0], y + c[1], z + c[2])]); let m = 0, sx = 0, sy = 0, sz = 0;
      for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += lerp(C[a][0], C[b][0], t); sy += lerp(C[a][1], C[b][1], t); sz += lerp(C[a][2], C[b][2], t); m++; }
      if (!m) continue; p.set(lo[0] + (x + sx / m) * cell, lo[1] + (y + sy / m) * cell, lo[2] + (z + sz / m) * cell);
      vi[id(x, y, z)] = P.length / 3; P.push(p.x, p.y, p.z); const g = grad(f, p); Nn.push(g.x, g.y, g.z);
    }
    const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const a = val[id(x, y, z)] < 0;
      if (a !== val[id(x + 1, y, z)] < 0) quad(vi[id(x, y - 1, z - 1)], vi[id(x, y, z - 1)], vi[id(x, y, z)], vi[id(x, y - 1, z)], a);
      if (a !== val[id(x, y + 1, z)] < 0) quad(vi[id(x - 1, y, z - 1)], vi[id(x - 1, y, z)], vi[id(x, y, z)], vi[id(x, y, z - 1)], a);
      if (a !== val[id(x, y, z + 1)] < 0) quad(vi[id(x - 1, y - 1, z)], vi[id(x, y - 1, z)], vi[id(x, y, z)], vi[id(x - 1, y, z)], a);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); return g;
  }
  // neon line that crawls over the sculpt: start point, direction field, reprojected on the skin each step
  function strand(b, f, start, dir, steps, r, lift = 0.02) {
    let p = start.clone(); for (let i = 0; i < 14; i++) p.addScaledVector(grad(f, p), -f(p) * 0.8);
    const pts = []; for (let i = 0; i < steps; i++) { const g = grad(f, p); pts.push(p.clone().addScaledVector(g, lift)); const d = dir(p, i / steps); d.addScaledVector(g, -d.dot(g)); if (d.lengthSq() < 1e-5) break; p.addScaledVector(d.normalize(), 0.09); p.addScaledVector(grad(f, p), -f(p)); }
    if (pts.length > 4) tube(b, pts, r, 5);
  }
  const PARTS = {
    chest: { k: 0.22, lo: [-2.7, -0.5, -1.5], hi: [2.7, 3.9, 1.5], e: [[[0, 0.2, 0], [1.1, 0.7, 0.75]], [[0, 1.1, 0], [1.15, 1.0, 0.72]], [[0, 2.3, -0.1], [1.7, 1.15, 0.85]],
      ...[-1, 1].flatMap((s) => [[[s * 0.78, 2.35, 0.55], [0.88, 0.62, 0.52], 0.1], [[s * 1.45, 1.7, -0.15], [0.6, 1.1, 0.62]], [[s * 0.95, 3.15, -0.15], [0.95, 0.5, 0.55]], [[s * 0.36, 1.3, 0.62], [0.34, 0.25, 0.22], 0.07], [[s * 0.35, 0.82, 0.64], [0.33, 0.24, 0.2], 0.07], [[s * 0.33, 0.35, 0.6], [0.31, 0.25, 0.2], 0.07], [[s * 0.95, 0.75, 0.3], [0.3, 0.6, 0.4], 0.1]]), [[0, 3.45, 0], [0.5, 0.5, 0.45]]] },
    pelvis: { k: 0.3, lo: [-1.7, -1.1, -1.2], hi: [1.7, 0.9, 1.2], e: [[[0, 0.1, 0], [1.2, 0.62, 0.8]], [[-0.7, -0.35, 0], [0.72, 0.6, 0.72]], [[0.7, -0.35, 0], [0.72, 0.6, 0.72]]] },
    uarm: { k: 0.18, lo: [-1.2, -2.7, -1.2], hi: [1.2, 1.0, 1.2], e: [[[0, 0, 0], [0.85, 0.82, 0.82]], [[0.02, -0.95, 0.25], [0.5, 0.78, 0.5], 0.1], [[0.05, -1.0, -0.28], [0.5, 0.8, 0.48], 0.1], [[0, -1.75, 0], [0.42, 0.6, 0.42]]] },
    farm: { k: 0.16, lo: [-1.1, -2.9, -1.1], hi: [1.1, 0.7, 1.1], e: [[[0, 0, 0], [0.46, 0.5, 0.46]], [[0.12, -0.5, 0.02], [0.56, 0.8, 0.54]], [[0, -1.2, 0], [0.36, 0.6, 0.36]], [[0, -1.95, 0.05], [0.55, 0.5, 0.5]], ...[-1.5, -0.5, 0.5, 1.5].map((i) => [[i * 0.25, -2.2, 0.36], [0.15, 0.3, 0.24], 0.05]), [[-0.5, -1.95, 0.38], [0.17, 0.34, 0.2], 0.05]] },
    thigh: { k: 0.2, lo: [-1.2, -2.8, -1.2], hi: [1.2, 0.8, 1.2], e: [[[0, -0.2, 0], [0.82, 0.8, 0.82]], [[0.2, -0.9, 0.25], [0.6, 1.0, 0.55], 0.1], [[-0.22, -1.0, 0.2], [0.5, 0.9, 0.5], 0.1], [[0, -1.0, -0.25], [0.6, 1.0, 0.5]], [[0, -2.05, 0.08], [0.46, 0.42, 0.48]]] },
    shin: { k: 0.18, lo: [-1.0, -2.6, -1.0], hi: [1.0, 0.7, 1.7], e: [[[0, 0, 0.06], [0.46, 0.45, 0.46]], [[0, -0.6, -0.12], [0.55, 0.85, 0.56]], [[0, -1.35, 0], [0.44, 0.6, 0.44]], [[0, -2.02, 0.3], [0.6, 0.34, 0.9]], [[0, -2.0, 0.75], [0.6, 0.32, 0.52]], [[0, -1.7, 0.1], [0.55, 0.3, 0.6]]] },
  };
  const bake = {};
  function titanGeo(lod) {
    if (bake[lod]) return bake[lod];
    const cell = lod === 'hi' ? 0.1 : 0.24, G = {};
    for (const [name, d] of Object.entries(PARTS)) {
      const f = field(d.e, d.k), skin = sculpt(f, d.lo, d.hi, cell), A = buf(), B = buf(), n = lod === 'hi' ? { chest: 46, pelvis: 12, uarm: 20, farm: 18, thigh: 16, shin: 14 }[name] : 5;
      for (let i = 0; i < n; i++) {
        const u = rnd(), a = rnd() * Math.PI * 2, y = lerp(d.lo[1] + 0.5, d.hi[1] - 0.5, u), R = Math.max(d.hi[0], 1.2), thick = (i % 5 === 0 ? 0.036 : 0.014 + rnd() * 0.012) * (lod === 'hi' ? 1 : 2.2);
        const s0 = V(Math.cos(a) * R * 0.8, y, Math.sin(a) * 1.0), swirl = (rnd() - 0.5) * 1.6, sg = rnd() > 0.5 ? 1 : -1;
        let dir;
        if (name === 'chest') dir = (p, q) => V(Math.sign(p.x || 1) * (0.9 - q * 0.3), 0.55 * Math.sin(p.x * 1.5 + i) + swirl * 0.4, 0.25 * Math.cos(i + q * 3));
        else if (i % 4 === 0 && name !== 'pelvis') dir = (p) => V(-p.z, 0.12 * sg, p.x); // rings round the limb
        else dir = (p, q) => V(-p.z * swirl, -1, p.x * swirl);
        strand(i % 3 === 0 ? B : A, f, s0, dir, lod === 'hi' ? 16 + Math.floor(rnd() * 26) : 12, thick);
      }
      G[name] = { skin, a: geo(A), b: geo(B) };
    }
    // hair: swept-back spikes, a few of them lit
    const H = buf(), HL = buf();
    for (let i = 0; i < (lod === 'hi' ? 150 : 26); i++) {
      const x = (rnd() - 0.5) * 1.35, z = 0.62 - rnd() * 1.3, L = 0.8 + rnd() * 0.9, side = Math.sign(x) * (0.2 + rnd() * 0.5), pts = [];
      for (let k = 0; k <= 8; k++) { const q = k / 8; pts.push(V(x * (1 + q * 0.35) + side * q * q * 0.6, 0.5 + Math.sin(q * 2.0) * (0.45 + 0.25 * rnd() * 0) * L * (z > 0.2 ? 1.15 : 0.8) - (z < -0.3 ? q * q * 0.9 : 0), z - q * L * 1.05)); }
      tube(H, pts, lod === 'hi' ? 0.12 + rnd() * 0.07 : 0.24, 6, (u) => Math.pow(1 - u, 0.65));
      if (i % 9 === 0) tube(HL, pts.map((p) => p.clone().add(V(0, 0.13, 0))), 0.014, 4);
    }
    G.hair = { skin: geo(H), a: geo(HL) };
    return (bake[lod] = G);
  }
  const rimSkin = (color, rimC, k = 1.1) => { const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.3 }); m.onBeforeCompile = (s) => { s.uniforms.rimC = { value: new THREE.Color(rimC).multiplyScalar(k) }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimC;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += rimC * pow(clamp(1. - abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.6);'); }; return m; };
  const TM = { skin: rimSkin('#251a78', '#5b2cff', 0.75), cloth: rimSkin('#171047', '#7a30ff', 0.7), hair: rimSkin('#1b1238', '#8a3cff', 0.6), a: glow('#a12bff', 2.4), b: glow('#ff4a1c', 1.9), gold: glow('#ffa51f', 2.0), eye: glow('#ffd92e', 0.98), ink: new THREE.MeshBasicMaterial({ color: '#05020c' }), lip: glow('#ff4a1c', 1.0) };
  const flat = (sh, m, z = 0) => { const o = new THREE.Mesh(new THREE.ShapeGeometry(sh, 20), m); o.position.z = z; return o; };
  function titanFace() {
    const F = {}, mk = (n) => (F[n] = new THREE.Group());
    const almond = (s, open) => { const q = new THREE.Shape(); q.moveTo(s * 0.07, -0.09); q.quadraticCurveTo(s * 0.25, 0.02 + open, s * 0.53, 0.14 + open * 0.4); q.quadraticCurveTo(s * 0.42, -0.14 - open * 0.3, s * 0.07, -0.09); return q; };
    const ovl = (x, y, a, b) => { const q = new THREE.Shape(); q.absellipse(x, y, a, b, 0, Math.PI * 2); return q; };
    const line = (pts, r, m) => { const b = buf(); tube(b, new THREE.CatmullRomCurve3(pts.map((p) => V(...p))).getPoints(20), r, 6, (u) => 0.35 + 0.65 * Math.sin(Math.PI * u)); return new THREE.Mesh(geo(b), m); };
    const part = (g, k) => (g.userData[k] ||= (() => { const q = new THREE.Group(); g.add(q); return q; })()); // eyes (blink) and mouth (talks) move apart from the brows
    const ang = mk('angry'); for (const s of [-1, 1]) { part(ang, 'eyes').add(flat(almond(s, 0.05), TM.eye), flat(ovl(s * 0.29, 0.0, 0.035, 0.06), glow('#fffbe0', 1.4), 0.006)); ang.add(line([[s * 0.04, 0.02, 0.01], [s * 0.3, 0.19, 0.03], [s * 0.6, 0.32, 0]], 0.045, TM.ink)); }
    part(ang, 'mouth').add(line([[-0.3, -0.42, 0], [0, -0.34, 0.02], [0.3, -0.42, 0]], 0.022, TM.lip));
    const sh = mk('shock'); for (const s of [-1, 1]) { part(sh, 'eyes').add(flat(ovl(s * 0.3, 0.04, 0.21, 0.19), TM.eye), flat(ovl(s * 0.27, 0.03, 0.045, 0.06), new THREE.MeshBasicMaterial({ color: '#4a3a10' }), 0.006)); sh.add(line([[s * 0.1, 0.36, 0.01], [s * 0.3, 0.36, 0.02], [s * 0.55, 0.22, 0]], 0.03, TM.ink)); }
    const mo = new THREE.Shape(); mo.moveTo(-0.22, -0.5); mo.quadraticCurveTo(0, -0.12, 0.22, -0.5); mo.quadraticCurveTo(0, -0.44, -0.22, -0.5); part(sh, 'mouth').add(flat(mo, TM.ink), line([[-0.22, -0.5, 0], [-0.12, -0.33, 0.01], [0, -0.28, 0.01], [0.12, -0.33, 0.01], [0.22, -0.5, 0]], 0.016, TM.lip));
    const cl = mk('closed'); for (const s of [-1, 1]) cl.add(line([[s * 0.1, 0.02, 0], [s * 0.3, -0.05, 0.01], [s * 0.52, 0.04, 0]], 0.02, TM.eye)); cl.add(line([[-0.2, -0.42, 0], [0, -0.38, 0], [0.2, -0.42, 0]], 0.016, TM.lip));
    // talking mouths: 6 steps from closed lips to wide open, shared by every expression. corners stay put, the jaw drops
    F.say = Array.from({ length: 6 }, (_, k) => { const o = k / 5, w = 0.27 - 0.05 * o, y = -0.4, up = 0.035 + 0.05 * o, dn = k ? 0.03 + 0.18 * o : -0.02, g = new THREE.Group(), q = new THREE.Shape();
      q.moveTo(-w, y - 0.03); q.quadraticCurveTo(0, y + up * 2, w, y - 0.03); q.quadraticCurveTo(w * 0.75, y - dn * 1.35, 0, y - dn * 1.35); q.quadraticCurveTo(-w * 0.75, y - dn * 1.35, -w, y - 0.03);
      if (k) { g.add(flat(q, TM.ink)); if (k > 2) g.add(flat(ovl(0, y - dn * 1.02, w * 0.48, dn * 0.26), new THREE.MeshBasicMaterial({ color: '#5a1408' }), 0.003)); }
      g.add(line([[-w, y - 0.03, 0], [-w * 0.5, y + up * 0.62, 0.01], [0, y + up * 0.97, 0.01], [w * 0.5, y + up * 0.62, 0.01], [w, y - 0.03, 0]], 0.02, TM.lip));
      if (k) g.add(line([[-w, y - 0.03, 0], [-w * 0.66, y - dn * 1.05, 0.01], [0, y - dn * 1.35, 0.01], [w * 0.66, y - dn * 1.05, 0.01], [w, y - 0.03, 0]], 0.02, TM.lip));
      return g; });
    return F;
  }
  function titan({ lod = 'hi', scale = 1 } = {}) {
    const G = titanGeo(lod), root = new THREE.Group(), j = {}; root.name = 'titan_root'; root.scale.setScalar(scale);
    const put = (name, parent, pos, mat, flip) => { const g = new THREE.Group(); g.position.set(...pos); const m = new THREE.Group(); if (flip) m.scale.x = -1; const s = new THREE.Mesh(G[name].skin, mat); s.castShadow = s.receiveShadow = lod === 'hi'; m.add(s, new THREE.Mesh(G[name].a, TM.a)); if (G[name].b) m.add(new THREE.Mesh(G[name].b, TM.b)); g.add(m); parent.add(g); return g; };
    j.hips = put('pelvis', root, [0, 4.75, 0], TM.cloth); j.spine = new THREE.Group(); j.spine.position.y = 0.35; j.hips.add(j.spine); put('chest', j.spine, [0, 0, 0], TM.skin);
    // glowing belt
    const belt = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 6, 48), TM.b); belt.scale.set(1.2, 0.82, 1); belt.rotation.x = Math.PI / 2; belt.position.y = 0.42; j.hips.add(belt);
    for (const s of [1, -1]) {
      const L = s > 0 ? 'l' : 'r'; j[L + 'Arm'] = put('uarm', j.spine, [s * 2.2, 2.75, -0.1], TM.skin, s < 0); j[L + 'Fore'] = put('farm', j[L + 'Arm'], [0, -2.1, 0], TM.skin, s < 0);
      j[L + 'Leg'] = put('thigh', j.hips, [s * 0.82, -0.35, 0], TM.cloth, s < 0); j[L + 'Knee'] = put('shin', j[L + 'Leg'], [0, -2.05, 0.05], TM.cloth, s < 0);
      const sole = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.16, 2.0, 2, 0.07), TM.b); sole.scale.set(0.9, 0.5, 0.9); sole.position.set(0, -2.27, 0.45); j[L + 'Knee'].add(sole);
    }
    j.head = new THREE.Group(); j.head.position.set(0, 3.75, 0.1); j.spine.add(j.head);
    const hd = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.4, 1.35, 5, 0.3), TM.skin); hd.position.y = 0.62; hd.castShadow = true; j.head.add(hd);
    const hair = new THREE.Group(); hair.position.y = 0.72; hair.add(new THREE.Mesh(G.hair.skin, TM.hair), new THREE.Mesh(G.hair.a, TM.a)); j.head.add(hair);
    const F = titanFace(), say = F.say; delete F.say; for (const f of [...Object.values(F), ...say]) { f.position.set(0, 0.68, 0.69); j.head.add(f); }
    // crown of light: thin ring + long rays (our giants' mark)
    const crown = new THREE.Group(); crown.position.set(0, 1.75, -0.35); crown.rotation.x = -0.25; const cb = buf(), ring = []; for (let i = 0; i <= 72; i++) ring.push(V(Math.cos(i / 72 * Math.PI * 2) * 1.45, 0, Math.sin(i / 72 * Math.PI * 2) * 1.45)); tube(cb, ring, 0.035, 5, () => 1);
    for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.28, c = Math.cos(a), s = Math.sin(a), h = i % 2 ? 0.75 : 1.35; tube(cb, [0, 0.33, 0.66, 1].map((q) => V(c * (1.45 + q * 0.22), -0.2 + q * h, s * (1.45 + q * 0.22))), 0.05, 4); }
    crown.add(new THREE.Mesh(geo(cb), TM.gold)); j.head.add(crown); j.crown = crown;
    const T = { root, j, F, height: 10 * scale };
    T.face = (n, open = -1, t = -1) => { // expression, mouth 0..1 (-1 = not talking), time (blink). one expression per line: never switch it to 'talk'
      if (n === 'talk') { n = 'angry'; open = 0.6; }
      for (const k in F) { F[k].visible = k === n; const u = F[k].userData; if (u.mouth) u.mouth.visible = open < 0; if (u.eyes) { const b = t < 0 ? 9 : (t * 0.31) % 1 * 3.2; u.eyes.scale.y = b < 0.16 ? Math.max(0.08, Math.abs(b - 0.08) / 0.08) : 1; } }
      say.forEach((g, k) => { g.visible = open >= 0 && k === Math.round(clamp01(open) * 5); }); }; T.face('angry');
    T.reset = () => { for (const k in j) if (k !== 'crown') j[k].rotation.set(0, 0, 0); j.hips.position.y = 4.75; crown.rotation.set(-0.25, 0, 0); for (const [L, s] of [['l', 1], ['r', -1]]) { j[L + 'Arm'].rotation.set(0.08, 0, s * 0.3); j[L + 'Fore'].rotation.set(-0.45, 0, -s * 0.12); j[L + 'Leg'].rotation.z = s * 0.1; j[L + 'Knee'].rotation.z = -s * 0.1; } };
    T.stand = (t, k = 0) => { T.reset(); const b = Math.sin(t * 1.5 + k); j.spine.rotation.x = 0.04 + b * 0.015; j.lArm.rotation.z += b * 0.02; j.rArm.rotation.z -= b * 0.02; crown.rotation.y = t * 0.5; };
    T.walk = (t, speed = 2.6) => { T.reset(); const s = Math.sin(t * speed), c = Math.cos(t * speed); j.lLeg.rotation.x = -s * 0.42; j.rLeg.rotation.x = s * 0.42; j.lKnee.rotation.x = Math.max(0, c) * 0.7; j.rKnee.rotation.x = Math.max(0, -c) * 0.7; j.lArm.rotation.x = s * 0.45; j.rArm.rotation.x = -s * 0.45; j.hips.position.y = 4.75 - Math.abs(s) * 0.28; j.spine.rotation.set(0.12, s * 0.12, c * 0.04); j.hips.rotation.y = -s * 0.1; crown.rotation.y = t * 0.5; };
    T.bow = (u, t = 0) => { T.stand(t); const e = ease.inOut(clamp01(u)); // one knee down, head down
      j.hips.position.y = lerp(4.75, 2.72, e); j.lLeg.rotation.x = lerp(0, -1.5, e); j.lKnee.rotation.x = lerp(0, 1.52, e); j.rLeg.rotation.x = lerp(0, 0.12, e); j.rKnee.rotation.x = lerp(0, 1.5, e); j.spine.rotation.x = lerp(0.04, 0.55, e); j.head.rotation.x = lerp(0, 0.55, e); j.rArm.rotation.x = lerp(0, -0.75, e); j.rFore.rotation.x = lerp(-0.45, -0.2, e); j.lArm.rotation.x = lerp(0, -0.55, e); j.lFore.rotation.x = lerp(-0.45, -1.1, e); };
    scene.add(root); return T;
  }

  // ---------- fabric relief on avatars ----------
  const knit = tex(256, 256, (g, w) => { g.fillStyle = '#333'; g.fillRect(0, 0, w, w); const n = 16, s = w / n; for (let y = 0; y < n * 1.6; y++) for (let x = 0; x < n; x++) for (const k of [-1, 1]) { g.save(); g.translate(x * s + s / 2 + k * s * 0.23, y * s * 0.625 + s * 0.3); g.rotate(k * 0.55); const q = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.45); q.addColorStop(0, '#fff'); q.addColorStop(1, '#555'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, s * 0.21, s * 0.43, 0, 0, 7); g.fill(); g.restore(); } }, [0.9, 0.9], false);
  function fabric(a, { scale = 3.5 } = {}) { const skin = new THREE.Color(a.skinHex).getHex(); const P = a.parts, body = new Set([P.torso, P.leftArm, P.rightArm, P.leftLeg, P.rightLeg]); a.root.traverse((o) => { const m = o.material; if (!o.isMesh || !m || !m.isMeshStandardMaterial || m.emissiveMap || m.transparent || m.color.getHex() === skin) return; if (!body.has(o) && !body.has(o.parent)) return; const c = m.clone(); c.bumpMap = knit; c.bumpScale = scale; c.roughness = 0.88; o.material = c; }); return a; }

  // ---------- aura effects ----------
  function rocks(n = 150) {
    const im = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.06), new THREE.MeshStandardMaterial({ map: stoneC, bumpMap: stoneB, bumpScale: 2, roughness: 0.6, color: '#aab2e6' }), n), o = new THREE.Object3D(); im.castShadow = true; im.frustumCulled = false; scene.add(im);
    const R = Array.from({ length: n }, () => ({ a: rnd() * 6.283, r: 1.5 + Math.pow(rnd(), 0.8) * 4.6, y: rnd() * 4.8, s: 0.06 + Math.pow(rnd(), 3) * 0.42, v: 0.12 + rnd() * 0.35, k: rnd() }));
    im.update = (t, x, z, p, cam) => { im.visible = p > 0.01; if (!im.visible) return; R.forEach((q, i) => { const a = q.a + t * q.v, e = clamp01(p * 1.4 - q.k * 0.4); o.position.set(x + Math.cos(a) * q.r, lerp(-0.4, q.y + 0.25 + Math.sin(t * 1.4 + q.k * 9) * 0.15, ease.out(e)), z - 0.6 + Math.sin(a) * q.r * 0.8); if (o.position.z > z + (Math.abs(o.position.x - x) < 2.2 ? 0 : 1.2)) o.position.z = z - 1.5 - q.k * 2; o.rotation.set(t * q.v * 2 + q.k * 9, t * q.v + q.a, q.k * 5); o.scale.setScalar(q.s * (0.3 + 0.7 * e) * (cam ? clamp01((o.position.distanceTo(cam) - 2.4) / 1.5) : 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; };
    return im;
  }
  function trails(n = 16, color = '#cfdcff') { // light ribbons circling the hero
    const g = new THREE.Group(), L = []; for (let i = 0; i < n; i++) { const b = buf(), r = 2.5 + rnd() * 3.4, a0 = rnd() * 6.283, len = 0.7 + rnd() * 1.7, y = 0.3 + rnd() * 4, tl = (rnd() - 0.5) * 0.5, pts = []; for (let k = 0; k <= 34; k++) { const a = a0 + (k / 34) * len; pts.push(V(Math.cos(a) * r, Math.sin(a) * tl, Math.sin(a) * r)); } tube(b, pts, 0.009 + rnd() * 0.013, 5, (u) => Math.pow(u, 0.8) * (1 - Math.pow(u, 14))); const m = new THREE.Mesh(geo(b), add(i % 4 === 3 ? '#ff3848' : color, 1.5)); m.position.y = y; L.push({ m, v: 0.9 + rnd() * 1.5, k: rnd() }); g.add(m); }
    const near = { value: 3 }; L.forEach(({ m }) => { m.material.onBeforeCompile = (s) => { s.uniforms.near = near; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vZ;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\n vZ = -mvPosition.z;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vZ; uniform float near;\nvoid main() {\n if (vZ < near) discard;'); }; });
    scene.add(g); g.update = (t, x, z, p, d = 3) => { near.value = d; g.visible = p > 0.01; g.position.set(x, 0, z); L.forEach((q) => { q.m.rotation.y = -t * q.v; q.m.material.opacity = clamp01(p) * (0.55 + 0.45 * Math.sin(t * 2 + q.k * 9)); }); }; return g;
  }
  function motes(n = 260, color = '#dfe6ff') {
    const P = new Float32Array(n * 3), S = []; for (let i = 0; i < n; i++) S.push([(rnd() - 0.5) * 13, rnd() * 7, (rnd() - 0.5) * 13, rnd()]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const dot = tex(32, 32, (c) => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(0.4, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); });
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, color, size: 0.07, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; scene.add(pts);
    pts.update = (t, x, z, p) => { pts.visible = p > 0.01; pts.material.opacity = clamp01(p); S.forEach((s, i) => { P[i * 3] = x + s[0] + Math.sin(t + s[3] * 9) * 0.3; P[i * 3 + 1] = (s[1] + t * (0.3 + s[3])) % 7; P[i * 3 + 2] = z + s[2]; }); g.attributes.position.needsUpdate = true; }; return pts;
  }
  function galaxy({ n = 9000, pos = [0, 17, -34], r = 13, tilt = -1.05 } = {}) {
    const P = [], C = [], c = new THREE.Color(); for (let i = 0; i < n; i++) { const u = Math.pow(rnd(), 0.65), arm = i % 2, a = u * 7.5 + arm * Math.PI + (rnd() - 0.5) * (0.32 + 0.25 * (1 - u)), q = u * r + (rnd() - 0.5) * 0.35; P.push(Math.cos(a) * q, (rnd() - 0.5) * 0.35, Math.sin(a) * q); c.set(rnd() > 0.86 ? '#ff5566' : '#d4dcff').multiplyScalar((0.5 + rnd() * 1.3) * (1 - u * 0.45)); C.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    const grp = new THREE.Group(), spin = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); grp.add(spin);
    const halo = tex(128, 128, (x) => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(0.12, 'rgba(225,230,255,.9)'); q.addColorStop(0.4, 'rgba(120,130,255,.25)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); });
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); core.scale.setScalar(r * 0.75); grp.add(core);
    grp.position.set(...pos); grp.rotation.x = -tilt; grp.rotation.z = 0.16; scene.add(grp);
    grp.update = (t, u) => { grp.visible = u > 0.005; grp.scale.setScalar(Math.max(0.001, ease.out(clamp01(u)))); spin.rotation.y = t * 0.35 + (1 - clamp01(u)) * 4; spin.material.opacity = clamp01(u * 1.5); core.material.opacity = clamp01(u); }; return grp;
  }
  function zig(b, a, c, w, amp, depth, n = 14) { const pts = [], d = V().subVectors(c, a), L = d.length(); for (let i = 0; i <= n; i++) { const q = i / n, e = Math.sin(Math.PI * q); pts.push(a.clone().addScaledVector(d, q).add(V((rnd() - 0.5) * amp * L * e, (rnd() - 0.5) * amp * L * e * (depth.flat ? 0 : 1), (rnd() - 0.5) * amp * L * e))); } tube(b, pts, w, 4, (u) => 1 - u * 0.75); if (depth.n > 0) for (let k = 0; k < 4; k++) { const i = 2 + Math.floor(rnd() * (n - 4)), p = pts[i], o = d.clone().multiplyScalar(0.28 + rnd() * 0.3).applyAxisAngle(depth.flat ? V(0, 1, 0) : V(0, 0, 1), (rnd() > 0.5 ? 1 : -1) * (0.4 + rnd() * 0.7)); zig(b, p, p.clone().add(o), w * 0.5, amp, { n: depth.n - 1, flat: depth.flat }, 8); } }
  function groundBolt(color = '#bcd2ff', R = 5.5, arms = 9) { const g = new THREE.Group(), v = []; for (let s = 0; s < 3; s++) { const b = buf(); for (let i = 0; i < arms; i++) { const a = (i / arms) * 6.283 + rnd() * 0.4, r = R * (0.6 + rnd() * 0.5); zig(b, V(0, 0, 0), V(Math.cos(a) * r, 0, Math.sin(a) * r), 0.045, 0.16, { n: 1, flat: true }); } const m = new THREE.Mesh(geo(b), add(color, 0.85)); m.position.y = 0.05; v.push(m); g.add(m); } const l = new THREE.PointLight(color, 0, 12, 1.4); l.position.y = 0.6; g.add(l); scene.add(g);
    g.update = (t, t0, x, z, life = 1.1) => { const u = seg(t, t0, t0 + life); g.visible = t >= t0 && u < 1; l.intensity = g.visible ? 6 * Math.pow(1 - u, 1.5) : 0; if (!g.visible) return; g.position.set(x, 0, z); const s = 0.25 + 0.75 * ease.expo(clamp01(u * 4)); v.forEach((m, i) => { m.visible = Math.floor(t * 15) % 3 === i; m.scale.set(s, 1, s); m.material.opacity = Math.pow(1 - u, 0.8); }); }; return g; }
  function bolts(list, color = '#cdd8ff') { const v = []; for (let s = 0; s < 4; s++) { const b = buf(); for (const [a, c, w = 0.07] of list) zig(b, V(...a), V(...c), w, 0.13, { n: 2 }, 22); const m = new THREE.Mesh(geo(b), add(color, 2.4)); v.push(m); scene.add(m); } return { update: (t, p) => v.forEach((m, i) => { m.visible = p > 0.01 && Math.floor(t * 12) % 4 === i; m.material.opacity = p * (0.6 + 0.4 * noise1(t * 30)); }) }; }
  return { night, floor, street, castle, house, titan, fabric, rocks, trails, motes, galaxy, groundBolt, bolts, glow, add, tex, TM };
}
