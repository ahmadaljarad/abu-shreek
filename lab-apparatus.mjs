import * as THREE from 'https://esm.sh/three@0.180.0/es2022/three.mjs';
import { OrbitControls } from 'https://esm.sh/three@0.180.0/es2022/examples/jsm/controls/OrbitControls.mjs';

const TAU = 2 * Math.PI;

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.44, ...options });
}

function mesh(geometry, appearance, parent, x = 0, y = 0, z = 0) {
  const part = new THREE.Mesh(geometry, appearance);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function rod(radius, length, appearance, parent, x, y, z) {
  return mesh(new THREE.CylinderGeometry(radius, radius, length, 32), appearance, parent, x, y, z);
}

function line(points, color, parent, dashed = false) {
  const appearance = dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: 0.04, gapSize: 0.025 })
    : new THREE.LineBasicMaterial({ color });
  const result = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), appearance);
  if (dashed) result.computeLineDistances();
  parent.add(result);
  return result;
}

function label(text, color, parent) {
  const canvas = document.createElement('canvas');
  canvas.width = 120;
  canvas.height = 56;
  const context = canvas.getContext('2d');
  context.font = '700 38px system-ui';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = color;
  context.fillText(text, 60, 28);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }));
  sprite.scale.set(0.42, 0.20, 1);
  parent.add(sprite);
  return sprite;
}

class Coil extends THREE.Curve {
  getPoint(t, point = new THREE.Vector3()) {
    const radius = 0.11 * Math.min(1, t * 32, (1-t) * 32);
    return point.set(t, radius * Math.cos(t * TAU * 13), radius * Math.sin(t * TAU * 13));
  }
}

function spring(root) {
  const steel = material(0xa6b6c7, { roughness: 0.26, metalness: 0.60 });
  const blue = material(0x35687c, { metalness: 0.25 });
  const brass = material(0xe4a45b, { metalness: 0.46, roughness: 0.32 });
  const apparatus = new THREE.Group();
  root.add(apparatus);
  mesh(new THREE.BoxGeometry(3.42, 0.10, 0.51), blue, apparatus, 0, -0.31);
  mesh(new THREE.BoxGeometry(3.29, 0.02, 0.42), steel, apparatus, 0, -0.251);
  for (const z of [-0.149, 0.149]) {
    const rail = rod(0.024, 3.28, steel, apparatus, 0, -0.152, z);
    rail.rotation.z = Math.PI / 2;
  }
  for (let i = -15; i <= 15; i++) {
    const x = i / 10;
    line([new THREE.Vector3(x, -0.239, 0.159), new THREE.Vector3(x, -0.239, i % 5 ? 0.188 : 0.209)],
      i === 0 ? 0xffc777 : 0xeff1e9, apparatus);
  }
  const left = mesh(new THREE.BoxGeometry(0.10, 0.50, 0.49), blue, apparatus, -1.65, -0.045);
  const right = left.clone();
  right.position.x = 1.65;
  apparatus.add(right);

  const cart = new THREE.Group();
  apparatus.add(cart);
  mesh(new THREE.BoxGeometry(0.48, 0.075, 0.37), blue, cart, 0, -0.112);
  mesh(new THREE.BoxGeometry(0.33, 0.20, 0.26), brass, cart, 0, 0.012);
  for (const x of [-0.167, 0.167]) for (const z of [-0.155, 0.155]) {
    const wheel = rod(0.042, 0.033, steel, cart, x, -0.161, z);
    wheel.rotation.x = Math.PI / 2;
  }
  const geometry = new THREE.TubeGeometry(new Coil(), 208, 0.021, 8, false);
  const first = mesh(geometry, steel, apparatus);
  const second = mesh(geometry, steel, apparatus);
  line([new THREE.Vector3(0, -0.24, 0.20), new THREE.Vector3(0, 0.35, 0.20)], 0xffba57, apparatus, true);
  label('0', '#ffe1a0', apparatus).position.set(0, 0.37, 0.20);
  return ([displacement, two, vertical]) => {
    const x = displacement * 2.45;
    cart.position.x = x;
    first.position.x = -1.595;
    first.scale.x = x - 0.24 - first.position.x;
    second.position.x = x + 0.24;
    second.scale.x = 1.595 - second.position.x;
    second.visible = right.visible = two;
    apparatus.rotation.z = vertical ? -Math.PI / 2 : 0;
  };
}

function gas(root) {
  const steel = material(0xb7bdca, { metalness: 0.58, roughness: 0.25 });
  const blue = material(0x315361, { metalness: 0.22 });
  const air = material(0x7ae6da, { emissive: 0x216c66, roughness: 0.28 });
  const glass = material(0x92d6ef, {
    transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide
  });
  const radius = 0.54;
  const bottom = -0.78;
  rod(0.72, 0.10, blue, root, 0, -0.87, 0);
  rod(0.61, 0.12, steel, root, 0, -0.79, 0);
  mesh(new THREE.CylinderGeometry(radius, radius, 1.59, 64, 1, true), glass, root, 0, 0.025);
  for (const y of [-0.72, 0.82]) {
    const rim = mesh(new THREE.TorusGeometry(radius, 0.033, 12, 72), steel, root, 0, y);
    rim.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i <= 10; i++) {
    const y = bottom + i * 0.148;
    line([new THREE.Vector3(0.49, y, 0.251), new THREE.Vector3(i % 5 ? 0.43 : 0.35, y, 0.318)],
      0xe7edf1, root);
  }
  const piston = new THREE.Group();
  root.add(piston);
  rod(0.524, 0.064, steel, piston, 0, 0, 0);
  rod(0.515, 0.035, blue, piston, 0, -0.036, 0);
  rod(0.057, 0.55, steel, piston, 0, 0.31, 0);
  rod(0.18, 0.071, blue, piston, 0, 0.59, 0);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.031, 12, 10), air, 34);
  root.add(dots);
  const matrix = new THREE.Matrix4();

  return ([temperature, volume]) => {
    const floor = -0.69;
    const height = 1.42 * volume / 30;
    piston.position.y = floor + height;
    for (let i = 0; i < dots.count; i++) {
      const angle = i * 2.399963;
      const r = 0.44 * Math.sqrt(((11 * i) % 34 + 0.5) / 34);
      matrix.makeTranslation(r * Math.cos(angle), floor + (0.11 + 0.79 * ((19 * i) % 34) / 33) * height,
        r * Math.sin(angle));
      dots.setMatrixAt(i, matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
    air.emissiveIntensity = 0.6 + (temperature - 250) / 150;
  };
}

function vector(root) {
  const grid = new THREE.GridHelper(2.6, 12, 0x537a83, 0x35505d);
  root.add(grid);
  const directions = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)];
  const colors = [0x73ead8, 0xffce81, 0xaabdff];
  directions.forEach((axis, i) => {
    const start = axis.clone().multiplyScalar(-1.3);
    root.add(new THREE.ArrowHelper(axis, start, 2.6, colors[i], 0.13, 0.075));
    label(['x', 'y', 'z'][i], ['#73ead8', '#ffce81', '#aabdff'][i], root)
      .position.copy(axis.clone().multiplyScalar(1.43));
  });
  const dot = mesh(new THREE.SphereGeometry(0.056, 20, 16), material(0xfffaf0, { emissive: 0x687a83 }), root);
  const origin = new THREE.Vector3();
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), origin, 1, 0xfcfaf0, 0.13, 0.08);
  root.add(arrow);
  const points = [origin, new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const guide = line(points, 0xa6c0cf, root, true);
  return ([y, z, x]) => {
    dot.position.set(x / 6, z / 6, -y / 6);
    const length = dot.position.length();
    arrow.visible = length > 0.001;
    if (arrow.visible) {
      arrow.setDirection(dot.position.clone().normalize());
      arrow.setLength(length, Math.min(0.13, length * 0.3), Math.min(0.08, length * 0.2));
    }
    points[1].set(dot.position.x, 0, 0);
    points[2].set(dot.position.x, 0, dot.position.z);
    points[3].copy(dot.position);
    guide.geometry.setFromPoints(points);
    guide.computeLineDistances();
    guide.geometry.computeBoundingSphere();
  };
}

const setup = { spring, gas, vector };

export function connect(canvas, kind, values) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(0x101b2a);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  const camera = new THREE.PerspectiveCamera(33, 1, 0.05, 40);
  camera.position.set(3.0, 2.0, 4.65);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe1f0ff, 0x495059, 2.5));
  const key = new THREE.DirectionalLight(0xffe6c6, 3.1);
  key.position.set(-2, 4, 4);
  scene.add(key);
  const edge = new THREE.DirectionalLight(0x82c9f8, 2.5);
  edge.position.set(3, 1, -3);
  scene.add(edge);

  let floor;
  if (kind !== 'vector') {
    floor = mesh(new THREE.PlaneGeometry(200, 200), material(0x1d2c3b), scene, 0, kind === 'spring' ? -1.79 : -0.93);
    floor.rotation.x = -Math.PI / 2;
  }
  const model = new THREE.Group();
  scene.add(model);
  const renderModel = setup[kind](model);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableDamping = false;
  orbit.enablePan = false;
  orbit.minDistance = 1.4;
  orbit.maxDistance = 12;
  let frame = null;
  let disposed = false;

  function redraw() {
    if (disposed || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height || renderer.getContext().isContextLost()) return;
      const size = renderer.getSize(new THREE.Vector2());
      if (size.x !== width || size.y !== height) {
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const current = values();
      if (kind === 'spring') floor.position.y = current[2] ? -1.79 : -0.37;
      renderModel(current);
      renderer.render(scene, camera);
    });
  }

  function view(front = false) {
    camera.position.set(front ? 0.001 : 2.45, front ? 0.25 : 1.65, kind === 'spring' ? 5.9 : 4.65);
    orbit.target.set(0, kind === 'gas' ? 0.18 : 0, 0);
    orbit.update();
    redraw();
  }

  const observer = new ResizeObserver(redraw);
  observer.observe(canvas);
  orbit.addEventListener('change', redraw);
  view();
  return {
    redraw, view,
    dispose() {
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      orbit.dispose();
      const resources = new Set();
      scene.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        if (object.material) {
          if (object.material.map) resources.add(object.material.map);
          resources.add(object.material);
        }
      });
      resources.forEach(resource => resource.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
