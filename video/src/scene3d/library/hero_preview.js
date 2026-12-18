// Character turnaround for reviews: hero front / 3-4 / side / back on a clean studio floor.
import { createHusslyGLB } from '../story/hero.js';
export async function createScene({ THREE, avatarKit, width, height }) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#3a4258');
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
  scene.add(new THREE.HemisphereLight('#dfe6ff', '#2a2a35', 1.3));
  const key = new THREE.DirectionalLight('#ffffff', 2.0); key.position.set(3, 6, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
  const rim = new THREE.DirectionalLight('#ff4050', 1.2); rim.position.set(-4, 3, -5); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.MeshStandardMaterial({ color: '#4a5270', roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const yaws = [0, -0.7, -Math.PI / 2, Math.PI];
  for (let i = 0; i < 4; i++) { const a = await createHusslyGLB(avatarKit, THREE, { name: 'h' + i }); a.root.position.set((i - 1.5) * 1.15, 0, 0); a.root.rotation.y = yaws[i]; a.resetPose(); scene.add(a.root); }
  const land = width > height;
  camera.position.set(0, 1.0, land ? 6.2 : 11); camera.lookAt(0, 0.9, 0);
  return { scene, camera, update() {} };
}
