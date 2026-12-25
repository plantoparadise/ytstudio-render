// Hussly FX kit: the "anime edit" look (impact frames, aura shockwave, debris, ground crack, camera rush + shake,
// cartoon easing). Scenes build these, then report post-FX per frame through `built.post` (read by Scene3D.tsx):
//   post = { impact: 0..1 (manga ink frame), flash: 0..1 (white), ca: 0..1 (chromatic split), blur: 0..1 (zoom blur), focus?: meters }
// Everything is deterministic (no Math.random): same frame -> same pixels, so chunked renders stitch cleanly.

// ---------------- easing (cartoon physics) ----------------
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = {
  in: (t) => t * t * t,
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  out: (u) => 1 - Math.pow(1 - u, 3),
  expo: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)), // fast in, long settle: camera rushes
  back: (u, s = 1.9) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2), // overshoot then settle
  elastic: (u) => (u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  // anticipation: pull back first (wind-up), then shoot past and settle. Every big move uses this.
  antic: (u, back = 0.12) => (u < 0.25 ? -back * Math.sin((u / 0.25) * Math.PI / 2) : lerp(-back, 1, ease.back((u - 0.25) / 0.75, 1.6))),
};
// damped spring response to a kick at t0 (squash/stretch, wobble): 0 before, oscillates, settles to 0
export const spring = (t, t0, freq = 7, damp = 5) => (t < t0 ? 0 : Math.exp(-(t - t0) * damp) * Math.sin((t - t0) * freq * Math.PI * 2));
// squash & stretch for a hit at t0 (volume preserving)
export function squash(obj, t, t0, amt = 0.25, base = 1) {
  const s = spring(t, t0, 4.5, 6) * amt;
  obj.scale.set(base * (1 + s * 0.5), base * (1 - s), base * (1 + s * 0.5));
}

// ---------------- deterministic noise ----------------
const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i), h1(i + 1), u) * 2 - 1; };

// camera shake: sum of kicks [[t0, amp, dur]], returns {x,y,roll}
export function shake(t, kicks, freq = 22) {
  let x = 0, y = 0, r = 0;
  for (const [t0, amp, dur = 0.6] of kicks) {
    if (t < t0 || t > t0 + dur) continue;
    const k = amp * Math.pow(1 - (t - t0) / dur, 2);
    x += noise1(t * freq + t0 * 13) * k; y += noise1(t * freq + 71 + t0 * 7) * k; r += noise1(t * freq * 0.7 + 151) * k * 0.08;
  }
  return { x, y, r };
}

// camera rush: from -> to with expo ease + a small overshoot, plus shake; returns pos/look vectors (arrays)
export function rush(t, t0, dur, from, to, overshoot = 0.08) {
  const u = seg(t, t0, t0 + dur);
  const e = u < 1 ? ease.expo(u) * (1 + overshoot * Math.sin(u * Math.PI)) : 1;
  return from.map((v, i) => lerp(v, to[i], e));
}

// ---------------- aura shockwave ----------------
export function makeShockwave(THREE, color = '#ff2a3a') {
  const g = new THREE.Group();
  const col = new THREE.Color(color);
  // bubble: fresnel rim, nearly clear in the middle (like a heat dome)
  const bubbleMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { c: { value: col }, a: { value: 0 }, w: { value: new THREE.Color('#ffffff') } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform vec3 w; uniform float a; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(vN,vV)), 3.); vec3 col = mix(c, w, f*f*0.6); gl_FragColor = vec4(col*(f*1.6+0.04), 1.)*a; }',
  });
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), bubbleMat);
  g.add(bubble);
  // ground ring: bright thin band racing outward
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd0d0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02; g.add(ring2);
  // core flash light
  const light = new THREE.PointLight(color, 0, 14, 1.6); light.position.y = 1.4; g.add(light);
  g.visible = false;
  g.userData.update = (t, t0, R = 7, dur = 0.9) => {
    const u = seg(t, t0, t0 + dur);
    g.visible = t >= t0 && u < 1;
    if (!g.visible) { light.intensity = 0; return; }
    const r = R * ease.expo(u);
    bubble.scale.set(r, r * 0.8, r); bubbleMat.uniforms.a.value = (1 - u) * 0.9;
    ring.scale.setScalar(r * 1.04); ringMat.opacity = (1 - u) * 0.95;
    ring2.scale.setScalar(r * 0.9); ring2.material.opacity = (1 - u) * 0.45;
    light.intensity = 60 * Math.pow(1 - u, 2);
  };
  return g;
}

// ---------------- debris: stone chunks + dust, ballistic with spin ----------------
export function makeDebris(THREE, n = 40, colors = ['#5b5560', '#7a7280', '#3d3940']) {
  const g = new THREE.Group();
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true }));
  const pieces = [];
  for (let i = 0; i < n; i++) {
    const s = 0.05 + h1(i * 3.1) * 0.16;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mats[i % mats.length]);
    m.castShadow = true;
    const a = h1(i * 7.7) * Math.PI * 2, sp = 3 + h1(i * 1.3) * 7;
    pieces.push({ m, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 3 + h1(i * 9.2) * 7, spin: (h1(i * 4.4) - 0.5) * 20, r0: 0.3 + h1(i) * 0.8, a });
    g.add(m);
  }
  g.visible = false;
  g.userData.update = (t, t0, life = 2.4) => {
    const dt = t - t0;
    g.visible = dt >= 0 && dt < life;
    if (!g.visible) return;
    for (const p of pieces) {
      let y = 0.1 + p.vy * dt - 9.8 * 0.5 * dt * dt;
      let x = Math.cos(p.a) * p.r0 + p.vx * dt * 0.9, z = Math.sin(p.a) * p.r0 + p.vz * dt * 0.9;
      if (y < 0.05) { y = 0.05 + Math.abs(Math.sin(dt * 9)) * 0.08 * Math.max(0, 1 - dt / life); } // bounce + settle
      p.m.position.set(x, y, z);
      p.m.rotation.set(p.spin * dt, p.spin * dt * 0.7, 0);
      p.m.scale.setScalar(dt > life - 0.4 ? (life - dt) / 0.4 : 1);
    }
  };
  return g;
}

// ---------------- ground crack decal with red glow ----------------
export function makeCrack(THREE, color = '#ff2236') {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.translate(512, 512); g.lineCap = 'round';
  let k = 1;
  const branch = (x, y, a, len, w, depth) => {
    if (depth <= 0 || len < 8) return;
    let px = x, py = y;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const na = a + (h1(k++ * 1.7) - 0.5) * 0.7, l = len / steps;
      const nx = px + Math.cos(na) * l, ny = py + Math.sin(na) * l;
      g.lineWidth = w * (1 - i / steps * 0.6); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
      px = nx; py = ny;
      if (h1(k++ * 3.3) < 0.35) branch(px, py, na + (h1(k++) - 0.5) * 1.6, len * 0.5, w * 0.6, depth - 1);
    }
  };
  g.shadowColor = color; g.shadowBlur = 26; g.strokeStyle = '#ffb3b8';
  for (let i = 0; i < 9; i++) branch(0, 0, (i / 9) * Math.PI * 2 + h1(i) * 0.4, 330 + h1(i * 5) * 150, 14, 3);
  g.shadowBlur = 0; g.strokeStyle = '#120608';
  k = 1; for (let i = 0; i < 9; i++) branch(0, 0, (i / 9) * Math.PI * 2 + h1(i) * 0.4, 330 + h1(i * 5) * 150, 5, 3);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.position.y = 0.025;
  m.visible = false;
  m.userData.update = (t, t0, size = 7) => {
    m.visible = t >= t0;
    if (!m.visible) return;
    const u = ease.expo(seg(t, t0, t0 + 0.25));
    m.scale.setScalar(Math.max(0.01, size * u));
  };
  return m;
}

// ---------------- rising aura (red flame wisps around a character) ----------------
export function makeAuraFlames(THREE, color = '#ff2030', n = 26) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 80, 2, 32, 70, 46); gr.addColorStop(0, 'rgba(255,230,230,1)'); gr.addColorStop(0.3, 'rgba(255,60,70,0.85)'); gr.addColorStop(1, 'rgba(120,0,10,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(32, 70, 26, 56, 0, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c);
  const grp = new THREE.Group(); const sprites = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sprites.push({ s, a: h1(i * 2.3) * Math.PI * 2, ph: h1(i * 5.9), sp: 0.7 + h1(i * 8.1) * 0.8 }); grp.add(s);
  }
  grp.userData.update = (t, power = 1) => {
    grp.visible = power > 0.01;
    for (const p of sprites) {
      const life = (t * p.sp + p.ph) % 1;
      const r = 0.55 + 0.25 * Math.sin(life * Math.PI);
      // behind and beside the body only: never a red haze over the face
      p.s.position.set(Math.cos(p.a + t * 0.6) * r, 0.2 + life * 2.4 * (0.6 + 0.4 * power), -Math.abs(Math.sin(p.a + t * 0.6)) * r * 0.7 - 0.15);
      const sc = (0.35 + 0.45 * Math.sin(life * Math.PI)) * (0.6 + power * 0.6);
      p.s.scale.set(sc * 0.45, sc, 1);
      p.s.material.opacity = Math.sin(life * Math.PI) * 0.4 * Math.min(1, power);
    }
  };
  return grp;
}

// ---------------- post-processing pass (used by Scene3D when the scene exposes `post`) ----------------
// impact: manga ink frame (paper white, ink edges, hatching, radial speed lines). ca: RGB split. flash: white. blur: zoom blur.
export const AnimeShader = {
  uniforms: { tDiffuse: { value: null }, impact: { value: 0 }, flash: { value: 0 }, ca: { value: 0 }, blur: { value: 0 }, time: { value: 0 }, center: { value: [0.5, 0.5] }, res: { value: [1080, 1920] }, grade: { value: 0 }, desat: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float impact, flash, ca, blur, time, grade, desat; uniform vec2 center, res; varying vec2 vUv;
    float lum(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }
    float hash(float n){ return fract(sin(n)*43758.5453); }
    vec3 samp(vec2 uv){
      vec2 d = uv - center;
      vec3 c = vec3(0.);
      if (blur > 0.001) { for (int i = 0; i < 10; i++) { float k = float(i)/9.; c += texture2D(tDiffuse, center + d*(1.-blur*0.12*k)).rgb; } c /= 10.; }
      else c = texture2D(tDiffuse, uv).rgb;
      if (ca > 0.001) { vec2 o = d*ca*0.018; c.r = texture2D(tDiffuse, uv+o).r; c.b = texture2D(tDiffuse, uv-o).b; }
      return c;
    }
    void main(){
      vec3 c = samp(vUv);
      // night grade: lift blues in shadows, warm highlights (the reference look)
      float L = lum(c);
      c = mix(c, c*vec3(0.92,0.98,1.12) + vec3(0.0,0.01,0.03)*(1.-L), grade);
      c = mix(c, vec3(lum(c))*vec3(0.94,0.97,1.12), desat);
      if (impact > 0.001) {
        vec2 px = 1.0/res;
        float l00 = lum(texture2D(tDiffuse, vUv+px*vec2(-1.5,-1.5)).rgb), l10 = lum(texture2D(tDiffuse, vUv+px*vec2(0.,-1.5)).rgb), l20 = lum(texture2D(tDiffuse, vUv+px*vec2(1.5,-1.5)).rgb);
        float l01 = lum(texture2D(tDiffuse, vUv+px*vec2(-1.5,0.)).rgb), l21 = lum(texture2D(tDiffuse, vUv+px*vec2(1.5,0.)).rgb);
        float l02 = lum(texture2D(tDiffuse, vUv+px*vec2(-1.5,1.5)).rgb), l12 = lum(texture2D(tDiffuse, vUv+px*vec2(0.,1.5)).rgb), l22 = lum(texture2D(tDiffuse, vUv+px*vec2(1.5,1.5)).rgb);
        float gx = -l00-2.*l01-l02+l20+2.*l21+l22, gy = -l00-2.*l10-l20+l02+2.*l12+l22;
        float edge = smoothstep(0.10, 0.32, sqrt(gx*gx+gy*gy));
        // hatching from tone: darker areas get denser diagonal ink lines
        vec2 p = vUv*res;
        float tone = clamp(lum(c)*1.6, 0., 1.);
        float h1 = step(0.5, fract((p.x+p.y)/7.)), h2 = step(0.5, fract((p.x-p.y)/7.));
        float ink = 1.;
        if (tone < 0.55) ink *= mix(1., 0.15, h1*0.85);
        if (tone < 0.28) ink *= mix(1., 0.1, h2*0.9);
        if (tone < 0.10) ink = 0.08;
        ink *= 1. - edge;
        // radial speed lines, clear around the centre
        vec2 d = (vUv-center)*vec2(res.x/res.y, 1.);
        float ang = atan(d.y, d.x), r = length(d);
        float id = floor(ang*90./6.2832 + time*0.); float jit = hash(id + floor(time*24.)*13.);
        float line = step(0.6, jit) * smoothstep(0.22+jit*0.18, 0.55+jit*0.2, r) * (1.-smoothstep(0.35, 0.5, abs(fract(ang*90./6.2832)-0.5)*2.));
        ink *= 1. - line*0.95;
        vec3 paper = vec3(0.96,0.95,0.92);
        vec3 manga = paper*ink;
        // keep the hero's red as the only colour on the page
        float red = smoothstep(0.25, 0.5, c.r - max(c.g, c.b));
        manga = mix(manga, vec3(0.85,0.08,0.12)*(0.6+ink*0.4), red*0.9);
        c = mix(c, manga, impact);
      }
      c = mix(c, vec3(1.), flash);
      gl_FragColor = vec4(c, 1.);
    }`,
};
