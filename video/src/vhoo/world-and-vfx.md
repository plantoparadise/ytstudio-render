# World-Building, Stylized Toy Art Direction & 3D VFX Recipes

The #1 difference between a cheap demo and a viral 1M-view Roblox 3D short is **set richness and visual contrast**. Never drop two avatars on a flat green plane next to bare cubes.

---

## 1. The Stylized Matte-Toy Art Bible

1. **Always Bevel Edges**: Use `new RoundedBoxGeometry(w, h, d, 3, radius)` for houses, roofs, sidewalks, benches, cars, desks, and lockers. Avoid razor-sharp `BoxGeometry` on hero set pieces.
2. **Consistent Toy Roughness**: Use `MeshStandardMaterial({ roughness: 0.74..0.86, metalness: 0.0 })` for walls, wood, grass, and plastic. Reserve low roughness (`0.18..0.3`) ONLY for glass, water, screens, and shiny metal trim.
3. **Figure-Ground Color Separation (Critical!)**:
   - **Characters**: Saturated, punchy primaries (`#4f7ef8`, `#e44236`, `#facc15`, `#22c55e`).
   - **Background Sets**: Slightly softer pastels (`#93c5fd`, `#fde68a`, `#fbcfe8`, `#cbd5e1`) or deeper muted tones (`#2b3d63`, `#334155`) so characters **pop off the background immediately** even in small phone thumbnails!
4. **Never Leave an Empty Horizon**: Always place a **background layer** (`z = -12..-28`) of gentle rounded hills, distant silhouette buildings, tree lines, or fences + matching `THREE.Fog(skyHex, 18, 55)` so the ground plane never ends in a hard ugly line.
5. **Foreground Depth & Framing**: Place grass curbs, white sidewalks, picket fences, streetlamps, mailboxes, bushes, and fluffy multi-sphere clouds so every camera angle has foreground, midground, and background depth (while keeping the camera corridor unobstructed!).

---

## 2. Four Proven Lighting & Atmosphere Recipes

Always enable soft shadows on your key `DirectionalLight` (`castShadow = true`, `shadow.mapSize.set(2048, 2048)`, `shadow.bias = -0.0006`, tight shadow camera bounds `[-14, 14]`).

### Recipe 1: Sunny Pastel Town (Default Comedy / "In This Town")
```js
scene.background = new THREE.Color('#7ec8ff');
scene.fog = new THREE.Fog('#b8e4ff', 22, 62);
scene.add(new THREE.HemisphereLight('#f4fbff', '#58b368', 1.25));
const sun = new THREE.DirectionalLight('#fff6e5', 1.55);
sun.position.set(8, 15, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
sun.shadow.bias = -0.0006;
scene.add(sun);
```

### Recipe 2: Cobalt Midnight Horror (Readable, Never Pitch-Black!)
```js
scene.background = new THREE.Color('#182e5c');
scene.fog = new THREE.Fog('#1d3569', 14, 42);
scene.add(new THREE.HemisphereLight('#6f9be8', '#2d284d', 1.15));
const moon = new THREE.DirectionalLight('#c4dcff', 1.45);
moon.position.set(-7, 13, 8);
moon.castShadow = true;
scene.add(moon);
// Warm accent lamps & glowing orange house windows (#ffaa44) create huge horror contrast!
// Add a gentle face fill light near the hero so expressions NEVER turn muddy:
const faceFill = new THREE.PointLight('#ffe2c6', 0.9, 9);
faceFill.position.set(0.5, 2.2, 3.0);
scene.add(faceFill);
```

### Recipe 3: Golden Hour Sunset (Drama / Twists)
```js
scene.background = new THREE.Color('#ffa87a');
scene.fog = new THREE.Fog('#ffc69c', 20, 56);
scene.add(new THREE.HemisphereLight('#ffd5b0', '#4f3f69', 1.15));
const sun = new THREE.DirectionalLight('#ffbe73', 1.65);
sun.position.set(-12, 7, 9);
sun.castShadow = true;
scene.add(sun);
```

### Recipe 4: Bright School / Sci-Fi Interior (Cutaway Room)
```js
scene.background = new THREE.Color('#1e293b');
scene.add(new THREE.HemisphereLight('#e0f2fe', '#475569', 1.25));
const key = new THREE.DirectionalLight('#ffffff', 1.35);
key.position.set(4, 9, 7);
key.castShadow = true;
scene.add(key);
// Build interior >= 6m x 6m x 3.4m and REMOVE the +Z front wall facing the camera!
```

---

## 3. Zero-Dependency Procedural Canvas Textures (`THREE.CanvasTexture`)

Canvas textures make signs, roads, clocks, windows, and floating popups look 10x richer with zero external URLs (which are blocked inside the sandbox anyway!):

```js
// Crisp readable sign, street board, or floating "+1 LIE" popup
function makeSignMesh(text, { w = 1.6, h = 0.65, bg = '#fff7ed', border = '#1e293b', fg = '#111827', font = '800 68px Fredoka, sans-serif' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * (h / w));
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, c.width - 18, c.height - 18);
  ctx.fillStyle = fg;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 4, c.width - 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
}

// Asphalt road with dashed center stripes
function makeRoadTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b4252';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#fbbf24';
  for (let x = 20; x < 512; x += 128) ctx.fillRect(x, 246, 68, 20);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 14, 512, 10);
  ctx.fillRect(0, 488, 512, 10);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
```

---

## 4. High-Density Set Checklists (By Location)

- **Suburban Town Street**: Textured asphalt road (`z = 2.2..6.2`) + raised light-gray sidewalk curbs (`y = 0.08`) + lush grass lawns + 3–5 pastel houses with pitched roofs, shutters, glowing/glass window frames, doorsteps, and chimneys + white picket fences + round-canopy trees + streetlamps + fluffy multi-sphere clouds + distant rolling green hills.
- **Cutaway Interior Room**: Warm wood-plank or tiled floor + baseboard trim + colorful rug + back wall (`z = -2.4`) + side walls (`x = ±3.2`) + framed window showing exterior sky + desk/bed/couch/mirror/wall clock (`CanvasTexture` hands driven by `t`!) — **NEVER put a solid wall at `+Z` between camera and subjects**.
- **School Hallway / Classroom**: Checkerboard tile floor + row of colorful metal lockers with vent slats + chalkboard (`CanvasTexture` with funny rule written on it) + student desks + glowing EXIT sign.

---

## 5. Punchy 3D VFX & Gag Helpers (Pure Deterministic Time `t`)

1. **Dust / Smoke Ring Burst (on landings, house launches, door slams)**:
   Create 8 white matte spheres (`r = 0.24`) around `(x, y, z)`. For `u = seg(t, t0, t0 + 0.65)`, expand outward radially (`dist = u * 1.4`), rise slightly (`+u * 0.45`), and shrink to `scale = Math.sin(u * Math.PI) * (1 - u * 0.4)` (hide when `u <= 0 || u >= 1`).
2. **Floating Cartoon Popups (`"+1 LIE"`, `"FLOOR 4!"`, `"!!!"`, `"?"`)**:
   Use `makeSignMesh` with `easeOutBack` pop-in scale (`0 -> 1.05 -> 1.0`) and smooth upward float (`y0 + u * 0.9`), facing the camera (`mesh.lookAt(camera.position)`).
3. **Emissive Alarm / Lightning Flash**:
   On horror/chaos beats, pulse a red `PointLight` (`intensity = Math.max(0, Math.sin(t * 14)) * 3.5`) or briefly flash `scene.background` / directional light intensity for `0.12s` on a lightning strike.
4. **Speed / Shock Lines & Confetti**:
   Pre-allocate 24 small colored `RoundedBoxGeometry(0.12, 0.12, 0.03)` meshes and compute deterministic parabolic trajectories `x = vx * dt`, `y = vy * dt - 4.9 * dt * dt` directly from `dt = t - t0`!
