# Systematic Visual QA Checklist (Inspect Before Every Final Render!)

**Never render a final MP4 blind.** Visually inspecting 6–12 strategic frames takes 3 seconds and fixes 95% of amateur 3D mistakes.

---

## 1. Two-Pass Inspection Strategy

### Pass 1: Story Overview Grid (6–9 frames across the entire video)
Pick **one frame inside every major shot** (especially `0.3s` hook, every camera cut, every major prop gag, and the final twist frame):
- Local: `node <skill-dir>/scripts/local-render.mjs ./my-short --snapshot --timestamps 0.3,2.6,5.2,8.0,11.4,14.2 --out ./my-short/qa-pass1.jpg`
- Cloud MCP: call `preview_frames` with `sceneCode`, `timings`, and `timestamps: [0.3, 2.6, 5.2, 8.0, 11.4, 14.2]`

### Pass 2: Focused Action Zoom (only on complex beats or after fixes!)
Zoom into any fast action, close-up face swap, or doorway pass with `--range` / `range`:
- Local: `node <skill-dir>/scripts/local-render.mjs ./my-short --snapshot --range 2.4,4.2,6 --out ./my-short/qa-zoom.jpg`
- Single high-res face check: `--timestamps 12.4 --layout single --tile-width 540`

---

## 2. The 10-Point Visual Inspection Checklist

Inspect EVERY tile in your contact sheet against these 10 criteria before declaring the scene ready:

| # | Defect to Check | How to Spot It in the Contact Sheet | Exact Fix in `scene.js` |
| --- | --- | --- | --- |
| **1** | **JS / Runtime Console Errors** | Any non-empty `consoleErrors` array or black/frozen frames | Fix typos, undefined refs, or non-deterministic bugs before inspecting visuals. |
| **2** | **Caption Covering Mouth / Face** | White Fredoka caption at `y = 72%` overlaps a character's chin or eyes | Lower `camera.lookAt.y` by `0.2–0.35m` OR step camera back `0.6m` so faces stay in the **18%–62% upper band**. |
| **3** | **9:16 Horizontal Cropping** | Left/right character has half their shoulder or face cut off by vertical edges | Move characters closer (`0.95–1.2m` apart) OR increase camera distance `z + 0.8m` / `fov + 4°`. |
| **4** | **Camera Occlusion** | A lamppost, tree trunk, wall, or character's back blocks the speaking face | Move prop outside the camera corridor; for dialogue, offset camera angle 30°–50°; for interiors, remove the `+Z` wall. |
| **5** | **Back-Facing / Unreadable Faces** | Characters face pure 90° sideways or away from camera during dialogue | Angle characters `25°–40°` toward camera (`root.rotation.y = ±0.5`) so glossy vector expressions read clearly. |
| **6** | **Muddy / Pitch-Black Lighting** | In night/horror scenes, hoodies & hair melt into a dark blob | Switch sky to deep cobalt `#182e5c`, raise `HemisphereLight` to `1.1+`, and add a warm `PointLight` face fill near camera. |
| **7** | **Floating Feet / Unnatural Crab-Walking** | Gap under shoes, shoes buried in sidewalk, or character sliding sideways while legs swing | Match `root.position.y` to exact floor top (e.g. sidewalk `y = 0.08`), ALWAYS use `avatar.applyIdleBreathing(t)` & `avatar.walkAlongPath(...)`, and NEVER set `hips.position.y > 2.0` unless mid-jump! |
| **8** | **Detached Limbs / Splitting Waist** | Torso floats above legs during bounce/crouch | NEVER move `joints.torso.position.y`! Always animate `joints.hips.position.y` (default `2.0`). |
| **9** | **Barren / Ugly Empty Background** | Flat green plane ending abruptly against sky with nothing behind subjects | Add distant hills/trees/neighbor houses + fences + clouds + matching `THREE.Fog`. |
| **10** | **Static Shots / Generic Clone Cast** | 3 tiles in a row look identical, OR characters reuse unmodified stock clone outfits / brand logos | Cut camera angle/pose every 2–3s AND ensure every character has an original, story-matched custom spec/outfit & accessories. |

---

## 3. Pass/Fail Gate

Only proceed to final MP4 export (MCP `render_cloud_video` by default, or free local `local-render.mjs --mp4` fallback) when:
- `consoleErrors.length === 0`
- Every tile in Pass 1 & Pass 2 passes all 10 checks above
- Frame `t = 0.2s` already has eye-catching composition and motion (never a blank or boring intro frame!)
