# 9:16 Camera Craft, Shot Architecture & R6 Character Acting

This is the technical heart of turning blocky R6 characters into expressive, cinematic short films.

---

## 1. Vertical 9:16 Framing Math (Avoid Cropped Faces!)

In Three.js, `PerspectiveCamera(fov, aspect)` specifies **vertical FOV**. On a 9:16 vertical frame (`aspect = 0.5625`), **horizontal FOV is dramatically narrower than landscape!**

| Vertical `fov` | Effective Horizontal FOV | Visible Width at `d = 2.0m` | Visible Width at `d = 4.0m` | Visible Width at `d = 6.0m` |
| --- | --- | --- | --- | --- |
| `32°` (Telephoto CU) | `18.5°` | `0.65m` | `1.30m` | `1.95m` |
| `38°` (Portrait MCU) | `22.2°` | `0.79m` | `1.57m` | `2.36m` |
| `44°` (Standard Medium) | `26.0°` | `0.92m` | `1.85m` | `2.77m` |
| `54°` (Wide / Low Action) | `32.5°` | `1.17m` | `2.34m` | `3.51m` |

### Golden 9:16 Blocking Rules
1. **Caption Safe Zone (`y = 72%` from top)**: Fredoka captions sit at the lower third (`65%–82%`). Aim `lookAt.y` slightly *below* the head (`y = 1.05..1.35m` for medium shots, `y = 1.42..1.52m` for close-ups) so heads land comfortably in the **18%–62% upper-middle golden band**—never behind captions and never clipped at the top edge!
2. **Two-Person Spacing**: On 9:16, place two characters **`0.95m – 1.25m` apart** (e.g., `x = -0.58` and `x = +0.58`), NOT `3.0m` apart! At `d = 4.4m, fov = 44°`, visible width is `2.03m`, framing both full torsos with clean breathing room.
3. **Single Character Close-Up**: Distance **`1.7m – 2.2m`**, `fov = 34°–38°`, `cam.y = 1.52`, `lookAt.y = 1.42`.
4. **Full-Body Character (`1.80m` tall)**: Distance **`4.2m – 5.2m`**, `fov = 44°`, `cam.y = 1.35`, `lookAt.y = 1.05`.
5. **180° Axis & Triangle Rule**: For dialogue between A (left) and B (right), keep all cameras on the `+Z` side of the line connecting them so screen-left stays A and screen-right stays B. Angle speakers **25°–40° toward the camera** (`rotation.y = ±0.55`), never pure 90° profile where the cartoon face vanishes!

---

## 2. Declarative Shot-List & Easing Architecture

**NEVER write a giant fragile chain of `if (t < 2.1) ... else if (t < 4.8) ...` for cameras.**
Use a clean declarative `SHOTS` table + easing toolkit inside `scene.js`:

```js
// --- Reusable Easing & Deterministic Math Toolkit ---
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, t0, t1) => clamp01((t - t0) / Math.max(1e-4, t1 - t0));
const smoothstep = (u) => u * u * (3 - 2 * u);
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
const easeInOutCubic = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutBack = (u, s = 1.70158) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
const easeOutElastic = (u) =>
  u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;

// Event-driven damped impact punch (keep freq <= 20 so 30fps never aliases/flickers)
function impactShake(t, t0, amp = 0.04, decay = 7.5, freq = 18) {
  if (t < t0) return { x: 0, y: 0, fovBump: 0 };
  const dt = t - t0;
  const env = Math.exp(-dt * decay);
  return {
    x: Math.sin(dt * freq) * amp * env,
    y: Math.cos(dt * freq * 1.25) * amp * 0.65 * env,
    fovBump: -3.5 * Math.exp(-dt * 9.0),
  };
}

// Declarative camera evaluator
function applyShotList(camera, t, shots) {
  const shot = shots.find((s) => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
  const u = seg(t, shot.t0, shot.t1);
  const e = (shot.ease || easeInOutCubic)(u);
  const pos = typeof shot.pos === 'function' ? shot.pos(u, e, t) : shot.pos;
  const look = typeof shot.look === 'function' ? shot.look(u, e, t) : shot.look;
  const fov = typeof shot.fov === 'function' ? shot.fov(u, e, t) : (shot.fov ?? 44);
  const roll = typeof shot.roll === 'function' ? shot.roll(u, e, t) : (shot.roll ?? 0);

  // Subtle organic handheld micro-breath (prevents sterile tripod look)
  const breath = shot.breath ?? 0.014;
  camera.position.set(
    pos[0] + Math.sin(t * 1.7) * breath,
    pos[1] + Math.cos(t * 2.3) * breath * 0.65,
    pos[2]
  );
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.lookAt(look[0], look[1], look[2]);
  if (roll) camera.rotateZ(roll);
}
```

### 10 Cinematic Camera Moves (Drop Straight Into `SHOTS`)
1. **Establishing Swoop**: `pos: (u, e) => [lerp(-1.4, 0.2, e), lerp(4.2, 1.5, e), lerp(9.2, 4.9, e)]`, `fov: (u, e) => lerp(48, 43, e)`
2. **Tight Reaction Close-Up**: `pos: [charX + 0.18, 1.54, charZ + 1.85]`, `look: [charX, 1.44, charZ]`, `fov: 34`
3. **Dramatic Push-In (Suspense / Realization)**: `pos: (u, e) => [charX, 1.52, lerp(charZ + 2.8, charZ + 1.65, e)]`, `look: [charX, 1.44, charZ]`, `fov: 36`
4. **Vertigo Dolly Zoom (Horror / Twist)**: Push closer while widening FOV so the head stays same size while the street warps behind:
   `pos: (u, e) => [charX, 1.52, lerp(charZ + 3.4, charZ + 1.5, e)]`, `fov: (u, e) => lerp(28, 56, e)`
5. **Low-Angle Hero / Giant Tilt-Up**: `pos: [0.8, 0.72, 5.2]`, `look: (u, e) => [0.5, lerp(1.5, 5.8, easeOutCubic(u)), -2.0]`, `fov: 52`
6. **Orbital Dialogue Arc**: `pos: (u, e) => { const a = lerp(-0.35, 0.35, e); return [Math.sin(a) * 4.4, 1.42, Math.cos(a) * 4.4]; }`, `look: [0, 1.15, 0]`
7. **Low Pursuit Tracking**: Camera runs backwards ahead of sprinting hero (`z = heroZ + 2.8`, `y = 0.78`, `fov = 54`, `roll: Math.sin(t * 10) * 0.028`).
8. **Dutch Angle (Unease / Chaos)**: Add `roll: 0.12` (≈ 7° tilt) during horror reveals or gravity-flip gags.
9. **Over-The-Shoulder (OTS)**: Place camera `0.55m` to the side and `0.85m` behind listener's shoulder (`y = 1.62`), aiming straight at the speaker's face (NEVER directly behind the listener's head!).
10. **Whip-Pan Transition**: Last `0.18s` of a shot accelerates yaw/X rapidly into the next shot's motion direction for snappy comedy cuts.

---

## 3. Making R6 Characters Grounded & Alive (Zero Floating, Natural Walking!)

**Why R6 characters float or look robotic (and how to prevent it 100%):**
1. **NEVER lift `hips.position.y > 2.0` during idle, talking, or walking!** Legs are children of `hips`, so `hips.position.y = 2.05` lifts both shoes off the floor! Only exceed `2.0` during explicit mid-air jumps.
2. **NEVER translate a character sideways while facing the camera!** That causes unnatural "crab-sliding on ice." Always face the travel direction while moving (`Math.atan2(dx, dz)`), then turn toward the camera/speaker when stopping.
3. **ALWAYS use the built-in grounded helpers on every `avatar` instance** (`avatar.applyIdleBreathing`, `avatar.walkAlongPath`, `avatar.applyWalkCycle`) — they automatically lower `hips.position.y = 2.0 * Math.cos(|legAngle|) + 0.44 * Math.sin(|legAngle|)` so soles kiss the ground on every step with real pelvis/torso weight!

### Layer A: Grounded Idle Breathing (Always On — Feet Glued to Floor!)
```js
// Built directly into avatarKit! Animates chest scale, gentle torso sway, arms, and gaze
// while keeping hips strictly anchored at y = 2.0 (soles 100% planted on groundY).
avatar.applyIdleBreathing(t, seed);
```

### Layer B: Grounded Zero-Slip Walking (`avatar.walkAlongPath`)
```js
// Moves cleanly along groundY, faces travel vector automatically (no crab-sliding!),
// matches leg stride to real meters traveled, keeps feet planted, and turns to endYaw on arrival:
const walkState = hero.walkAlongPath(
  t,
  0.0,
  2.4,
  [-1.2, 0.25], // start [x, z]
  [-0.52, 0.45], // destination [x, z]
  { groundY: SIDEWALK_Y, endYaw: 0.42, amplitude: 0.5 }
);
// For custom curved paths or sprints, call applyWalkCycle with distanceMeters:
// hero.applyWalkCycle(0, { distanceMeters: traveledMeters, amplitude: 0.82, blend: speedBlend, lean: 0.22 });
```

### Layer C: Word-Synced Talking Performance (Synced to `timings.json`, Zero Foot Lift!)
```js
function isSpeakingAt(timings, t) {
  if (!timings?.times?.length) return false;
  for (let i = 0; i < timings.times.length; i++) {
    const [a, b] = timings.times[i];
    if (t >= a && t <= b + 0.05) return true;
  }
  return false;
}

// NEVER toggle setFace() with high-frequency Math.sin(t * 14) — that flashes a
// different expression for 1 single frame every 0.2s! Keep the face steady per spoken
// phrase (or keep strong emotions like 'angry'/'panic' steady) and animate talking with
// smooth head nods + hand gestures instead.
function applyTalkBeat(avatar, t, active, baseFace = 'happy') {
  if (!active) {
    avatar.setFace(baseFace);
    return;
  }
  const keepEmotion = ['angry', 'furious', 'panic', 'terror', 'scream', 'cry', 'sob', 'shock'].includes(baseFace);
  avatar.setFace(keepEmotion ? baseFace : 'talk');
  const pulse = 0.5 + 0.5 * Math.sin(t * 9.5);
  // Nod head & gesture with torso/arms — NEVER lift hips above 2.0!
  avatar.joints.head.rotation.x -= pulse * 0.07;
  avatar.joints.torso.rotation.x += pulse * 0.025;
  avatar.joints.rightArm.rotation.x -= 0.42 + pulse * 0.24;
  avatar.joints.rightArm.rotation.z -= 0.14;
}
```

### Layer D: 12 Expressive R6 Pose Recipes (Exact Joint Radians)
*(Remember: call `avatar.resetPose()` first! `hips.position.y` default is `2.0` stud-units; keep `<= 2.0` when grounded! `arm.rotation.x < 0` raises arm forward `+Z`; `leftArm.rotation.z > 0` abducts outward left; `rightArm.rotation.z < 0` abducts outward right.)*

1. **Point / Accuse (Right Arm)**:
   `rightArm.rotation.set(-1.45, -0.1, -0.08)`; `torso.rotation.y = 0.18`; `head.rotation.y = -0.12`; `setFace('angry' | 'smug')`.
2. **Panic / Hands on Head**:
   `leftArm.rotation.set(-2.55, 0, -0.45)`; `rightArm.rotation.set(-2.55, 0, 0.45)`; `hips.position.y = 1.92 - Math.abs(Math.sin(t * 16)) * 0.08`; `head.rotation.z = Math.sin(t * 22) * 0.1`; `setFace('panic' | 'scream')`.
3. **Shocked Jump-Back (Explicit Mid-Air Jump with `easeOutBack`)**:
   At impact `t0`, `u = seg(t, t0, t0 + 0.45)`: `hips.position.y = 2.0 + Math.sin(u * Math.PI) * 0.72`; `torso.rotation.x = -0.22 * Math.sin(u * Math.PI)`; `leftArm.rotation.set(-1.3, 0, 0.65)`; `rightArm.rotation.set(-1.3, 0, -0.65)`; `setFace('shock')`.
4. **Smug / Crossed or Cocky Stance**:
   `torso.rotation.x = -0.08`; `head.rotation.z = 0.12`; `leftArm.rotation.set(-0.55, 0, -0.35)`; `rightArm.rotation.set(-0.55, 0, 0.35)`; `setFace('smug' | 'grin')`.
5. **Friendly Wave**:
   `rightArm.rotation.set(-2.35, 0, -0.35 + Math.sin(t * 12) * 0.28)`; `head.rotation.z = -0.08`; `setFace('happy' | 'joy')`.
6. **Look Up in Awe (Tall House / Falling Sky)**:
   `head.rotation.x = -0.58`; `torso.rotation.x = -0.14`; `leftArm.rotation.set(-1.95, 0, 0.25)` (pointing skyward); `setFace('shock' | 'worried')`.
7. **Sneak / Creep Forward**:
   Call `avatar.applyWalkCycle(0, { distanceMeters: dist, amplitude: 0.4, lean: 0.28 })`; `hips.position.y -= 0.18`; `head.rotation.x = -0.22`; `leftArm.rotation.x = -0.55`; `rightArm.rotation.x = -0.55`; `setFace('sus')`.
8. **Sprint / Panic Run**:
   Call `avatar.applyWalkCycle(0, { distanceMeters: dist, amplitude: 0.85, lean: 0.24 })`; `head.rotation.x = -0.16`; `setFace('terror' | 'panic')`.
9. **Hold Flashlight / Phone / Sign in Right Hand**:
   Mount prop inside `avatar.hands.right.add(prop)`; pose `rightArm.rotation.set(-1.25, 0.15, -0.08)`.
10. **Slow Horror Head-Turn**:
    Keep body facing away (`root.rotation.y = Math.PI`), then slowly turn ONLY `head.rotation.y = lerp(0, Math.PI * 0.92, easeInOutCubic(u))` while snapping `setFace('evil')`!
11. **Collapse / Slip on Banana Peel**:
    `u = seg(t, t0, t0 + 0.5)`: `root.rotation.x = lerp(0, -Math.PI * 0.48, easeOutBack(u))`; `root.position.y = lerp(groundY, groundY + 0.22, u)`; `leftLeg.rotation.x = -0.9`; `rightLeg.rotation.x = -1.1`; `setFace('dizzy' | 'pain')`.
12. **Crowd Cheer / Bounce**:
    For background extras (`i = 0..n`), offset phase by `i * 1.1`: `hips.position.y = 2.0 + Math.abs(Math.sin(t * 7 + i)) * 0.28`; both arms `rotation.x = -2.6 + Math.sin(t * 9 + i) * 0.25`.
