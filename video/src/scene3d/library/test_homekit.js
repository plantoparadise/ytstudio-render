// Visual check of story/home_kit.js: one place per second. job test_homekit
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { makeHomeKit } from '../story/home_kit.js';
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500), H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const P = [H.living(), H.kitchen(), H.bedroom(), H.yard(), H.bedroom({ night: true })], tab = H.table(), tab2 = H.table({ z: 0.75 });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry), hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(pal.root, hero.root); pal.fork.visible = false;
  const F = ['bread', 'egg', 'donut', 'pizza', 'steak', 'cookie', 'can', 'cup', 'chips'].map((k) => H.food(k)); const post = { focus: 4, aperture: 0.0008 };
  const cam = (p, l) => { camera.position.set(...p); camera.lookAt(...l); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  return { scene, camera, post, dof: true, bloom: [0.2, 0.45, 0.95], update(t) {
    const i = Math.min(5, Math.floor(t)); pal.hat.visible = true; P.forEach((p, k) => (p.group.visible = k === (i === 5 ? 0 : i))); tab.visible = i === 5; tab2.visible = i === 1; F.forEach((f) => (f.visible = false)); hero.root.visible = pal.root.visible = true; pal.root.rotation.order = 'XYZ';
    const stand = (a, x, z, ry) => { a.resetPose(); a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
    if (i === 0) { H.sit(pal, -0.5, P[0].seat, -0.95); H.sit(hero, 0.55, P[0].seat, -0.95); pal.setFace('joy'); H.reach(pal, 'right', V(-0.7, 1.3, 0)); H.hold(F[2], pal, 'right', [0, 0.18, 0.12]); cam([0, 1.25, 4.6], [0, 1.15, -0.8]); }
    if (i === 1) { stand(pal, -0.4, 0, 0); stand(hero, 0.6, 0, -0.2); pal.setFace('grin'); H.reach(pal, 'left', V(0, 1.05, 0.7)); H.hold(F[0], pal, 'left', [0, 0.2, 0.1]); F[0].cook(0.45); cam([0, 1.6, 5.2], [0, 1.25, 0]); }
    if (i === 2 || i === 4) { pal.hat.visible = false; H.lie(pal, -0.95, P[2].bedTop + 0.12, -0.9); pal.setFace('sleep'); stand(hero, 1.2, 0.4, -0.6); cam([-0.2, 2.3, 5.6], [-0.15, 1.05, -0.8]); }
    if (i === 3) { stand(pal, -0.45, 0, 0.2); stand(hero, 0.55, 0, -0.2); pal.setFace('shock'); cam([0, 1.3, 5.2], [0, 1.25, 0]); }
    if (i === 5) { hero.root.visible = false; stand(pal, 0, -0.1, 0); pal.setFace('love'); F.forEach((f, k) => { f.visible = true; f.position.set(-0.62 + (k % 5) * 0.31, k < 5 ? 1.0 : 1.36, 0.85); f.scale.setScalar(0.8); f.cook(k * 0.2); }); cam([0, 1.5, 3.6], [0, 1.2, 0.5]); }
  } };
}
