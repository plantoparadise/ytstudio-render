// Hussly world dressing: what makes a set look like a finished 3D world instead of a stage.
// Gradient sky dome, puffy clouds, a low-poly mountain ring, and extra rows of houses/trees far behind the stage.
// Everything here lives at z <= -12 (or high in the sky), so the STAGE RULE in kits.js still holds.

const SKY = {
  day: { top: '#1f6fd6', mid: '#5fb2f5', hor: '#bfe3fb' },
  dusk: { top: '#3b2d7a', mid: '#c06a9a', hor: '#ffc38a' },
  night: { top: '#030616', mid: '#0b1640', hor: '#1f3478' },
  dark: { top: '#010208', mid: '#05060f', hor: '#0b1030' },
};

export function makeSky(THREE) {
  const u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0.3, 0.35, -1).normalize() }, sunCol: { value: new THREE.Color('#fff3c4') }, sunAmt: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunAmt; varying vec3 vD;
      void main(){ float h = clamp(vD.y, -0.2, 1.0);
        vec3 c = h < 0.18 ? mix(hor, mid, smoothstep(-0.02, 0.18, h)) : mix(mid, top, smoothstep(0.18, 0.75, h));
        float s = max(dot(normalize(vD), sunDir), 0.0);
        c += sunCol * (pow(s, 900.0) * 1.6 + pow(s, 24.0) * 0.12) * sunAmt;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), mat);
  dome.renderOrder = -10; dome.frustumCulled = false;
  return {
    dome,
    set(kind) { const k = SKY[kind] || SKY.day; u.top.value.set(k.top); u.mid.value.set(k.mid); u.hor.value.set(k.hor); u.sunAmt.value = kind === 'day' ? 1 : kind === 'dusk' ? 1.2 : 0; u.sunCol.value.set(kind === 'dusk' ? '#ffb070' : '#fff3c4'); },
  };
}

export function skyKind(light, time) {
  const dark = ['#05060f', '#02030a', '#0c0a09'].includes(light.sky);
  if (dark) return 'dark';
  if (light.sky === '#0b1640' || time === 'night') return 'night';
  if (time === 'dusk' || light.sky === '#f59e7a') return 'dusk';
  return 'day';
}

// ---- clouds: soft white puffs, flat-ish bottoms
function cloud(T, x, y, z, s) {
  const g = new T.THREE.Group();
  const m = T.mat('#ffffff', 1, 0, { emissive: '#eef6ff', emissiveIntensity: 0.6 });
  const n = 4 + Math.floor(T.rnd() * 4);
  for (let i = 0; i < n; i++) {
    const r = (1.6 + T.rnd() * 1.6) * s;
    const p = new T.THREE.Mesh(new T.THREE.SphereGeometry(r, 14, 10), m);
    p.position.set((i - n / 2) * 1.7 * s + T.rnd() * s, T.rnd() * 0.9 * s, (T.rnd() - 0.5) * 1.6 * s);
    p.scale.y = 0.72; g.add(p);
  }
  g.position.set(x, y, z);
  return g;
}

// ---- mountains: low-poly cones with snow caps, tinted by time of day
function mountains(T, g, kind) {
  const base = { day: '#6b8fb0', dusk: '#6d5a8c', night: '#1a2550', dark: '#0d1124' }[kind] || '#6b8fb0';
  const rock = T.mat(base, 0.95, 0, { flatShading: true });
  const snow = T.mat(kind === 'day' ? '#f8fafc' : kind === 'dusk' ? '#ffd9c2' : '#5b6ba8', 0.9, 0, { flatShading: true });
  for (let i = 0; i < 26; i++) {
    const x = -230 + i * 18 + (T.rnd() - 0.5) * 10, z = -150 - T.rnd() * 60;
    const h = 30 + T.rnd() * 45, r = 22 + T.rnd() * 18;
    const m = new T.THREE.Mesh(new T.THREE.ConeGeometry(r, h, 5 + Math.floor(T.rnd() * 3), 1), rock);
    m.rotation.y = T.rnd() * 3; m.position.set(x, h / 2 - 2, z); g.add(m);
    if (h > 45) { const c = new T.THREE.Mesh(new T.THREE.ConeGeometry(r * 0.32, h * 0.32, m.geometry.parameters.radialSegments, 1), snow); c.rotation.y = m.rotation.y; c.position.set(x, h - h * 0.16 - 2 + 0.2, z); g.add(c); }
  }
}

// ---- background town rows (what makes "In this town" shots feel like a whole town)
function townRows(T, g, night, from = -18, rows = 3) {
  for (let r = 0; r < rows; r++) {
    const z = from - r * 8, n = 13 + r * 3;
    for (let i = 0; i < n; i++) {
      const x = (i - n / 2) * 5.2 + (r % 2) * 2.6 + (T.rnd() - 0.5);
      T.house(g, x, z - T.rnd() * 1.5, { night, w: 3 + T.rnd() * 0.8, h: 2.4 + T.rnd() * 1.2, ry: (T.rnd() - 0.5) * 0.3 });
      if (T.rnd() < 0.6) T.tree(g, x + 2.6, z - 2.5, 1.1 + T.rnd() * 0.6);
    }
  }
}

function treeLine(T, g, z, n = 24, spread = 130, dark) {
  for (let i = 0; i < n; i++) T.tree(g, (i / (n - 1) - 0.5) * spread + (T.rnd() - 0.5) * 3, z - T.rnd() * 6, 1.5 + T.rnd() * 1.2, dark);
}

const OUT_TOWN = new Set(['town', 'suburb', 'park', 'abandoned_town']);
const OUT_OPEN = new Set(['field', 'beach', 'desert', 'snow', 'hangar', 'mansion', 'border', 'dump', 'city_towers', 'rooftop', 'sky_city', 'forest_night', 'glowing_forest']);

export function dressWorld(T, k, loc, time) {
  if (k.indoor || ['space', 'moon', 'underground_floors', 'staircase', 'tunnel'].includes(loc)) return;
  const kind = skyKind(k.light, time);
  k.sky = kind;
  const g = k.group, night = kind === 'night' || kind === 'dark';
  // far fog so mountains read as distance, not a wall
  const L = k.light;
  k.light = { ...L, fog: [L.fog[0], Math.max(L.fog[1], night ? 40 : 90), Math.max(L.fog[2], night ? 260 : 420)] };
  // big ground so the horizon is never an edge
  if (!['rooftop', 'sky_city', 'border'].includes(loc)) {
    const col = { beach: '#f3d98a', desert: '#e9b467', snow: '#eef2f7', dump: '#78716c', city_towers: '#64748b', hangar: '#6b7280', abandoned_town: '#6b7f52', forest_night: '#1e3a5f', glowing_forest: '#1e3a5f' }[loc] || '#4caf50';
    const far = new T.THREE.Mesh(new T.THREE.PlaneGeometry(900, 900), T.mat(col, 1));
    far.rotation.x = -Math.PI / 2; far.position.y = -0.03; far.receiveShadow = true; g.add(far);
  }
  if (!['rooftop', 'sky_city', 'city_towers', 'beach'].includes(loc)) mountains(T, g, kind);
  if (loc === 'beach') { // islands on the horizon instead of mountains
    for (let i = 0; i < 6; i++) { const s = 10 + T.rnd() * 14; const m = new T.THREE.Mesh(new T.THREE.ConeGeometry(s * 1.8, s, 6), T.mat('#2f7d4f', 0.95, 0, { flatShading: true })); m.position.set(-160 + i * 60 + T.rnd() * 20, s / 2 - 2, -190 - T.rnd() * 30); g.add(m); }
  }
  if (OUT_TOWN.has(loc)) townRows(T, g, night, loc === 'suburb' ? -20 : -19, 3);
  if (['field', 'park', 'mansion', 'hangar', 'border'].includes(loc)) treeLine(T, g, -40, 30, 160);
  if (['town', 'suburb', 'park', 'field'].includes(loc)) treeLine(T, g, -48, 34, 200);
  // clouds (not in the dark)
  const clouds = [];
  if (kind === 'day' || kind === 'dusk') {
    for (let i = 0; i < 16; i++) {
      const c = cloud(T, (T.rnd() - 0.5) * 300, 28 + T.rnd() * 26, -70 - T.rnd() * 140, 1.6 + T.rnd() * 1.8);
      g.add(c); clouds.push([c, c.position.x]);
    }
  }
  const prev = k.tick;
  k.tick = (t) => { if (prev) prev(t); for (const [c, x0] of clouds) c.position.x = x0 + t * 0.6; };
}
