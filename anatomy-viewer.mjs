import * as THREE from 'https://esm.sh/three@0.180.0/es2022/three.mjs';
import { OrbitControls } from 'https://esm.sh/three@0.180.0/es2022/examples/jsm/controls/OrbitControls.mjs';
import { GLTFLoader } from 'https://esm.sh/three@0.180.0/es2022/examples/jsm/loaders/GLTFLoader.mjs';
import { DRACOLoader } from 'https://esm.sh/three@0.180.0/es2022/examples/jsm/loaders/DRACOLoader.mjs';

const assetRoot = 'https://raw.githubusercontent.com/SeemaBansal1/3d-human-body-anatomy/28912432581accd7a1c62129d55f0e9758221d48/web/public/models/';
const decoderRoot = 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/draco/gltf/';
const names = /^(temporal pole|occipital pole|central sulcus|parieto-occipital sulcus|subparietal sulcus|cingulate|circular sulcus|collateral sulcus|anterior occipital sulcus|opercular part|orbital part|triangular part|orbital gyri|paracentral|transverse frontopolar|straight gyrus|lat fis|inferior frontal sulcus|middle frontal gyrus|precentral|superior frontal|orbital sulci|olfactory sulcus|angular gyrus|supramarginal gyrus|postcentral|precuneus|superior parietal|intraparietal|inferior occipital|lingual gyrus|lateral occipital|calcarine|cuneus|superior occipital|lunate sulcus|transverse occipital|transverse temporal|temporal plane|superior temporal|lateral occipitotemporal|medial occipitotemporal|inferior temporal|middle temporal|occipitotemporal|insula|corpus callosum|posterior transverse|sulcus interm|base of peduncle|midbrain|interpeduncular|pons|medulla oblongata|wing of central|uvula of vermis|tuber of vermis|tonsil of cerebellum|superior semilunar|superior cerebellar|pyramis of vermis|posterior quadrangular|peduncle of flocculus|nodule of vermis|lingula of cerebellum|inferior semilunar|gracile lobule|folium of vermis|flocculus|declive|culmen|central lobule|biventral lobule|anterior quadrangular)/i;
const cordNames = /fasciculus proprius|^spinal cord/i;
const armNames = /^(median nerve|ulnar nerve|radial nerve|musculocutaneous nerve|axillary nerve|.*brachial plexus|.* (median|ulnar|radial) nerve)/i;
const meshName = mesh => (mesh.userData.name || mesh.name.replaceAll('_', ' '));

function release(root) {
  const materials = new Set();
  root.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) materials.add(material);
  });
  for (const material of materials) material.dispose();
}

function meshBounds(meshes) {
  const box = new THREE.Box3();
  for (const mesh of meshes) box.union(new THREE.Box3().setFromObject(mesh));
  return box;
}

function firstNamed(meshes, expression) {
  return meshes.find(mesh => expression.test(meshName(mesh)));
}

// Sample a path through the imported median nerve mesh for the educational pulse.
function centerline(mesh) {
  if (!mesh) return null;
  const geometry = mesh.geometry;
  const positions = geometry.getAttribute('position');
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  const size = bounds.getSize(new THREE.Vector3());
  const axis = size.y >= size.x && size.y >= size.z ? 'y' : size.x >= size.z ? 'x' : 'z';
  if (!size[axis]) return null;

  const bins = Array.from({ length: 28 }, () => ({ point: new THREE.Vector3(), count: 0 }));
  const point = new THREE.Vector3();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    const index = Math.min(bins.length - 1, Math.floor((point[axis] - bounds.min[axis]) / size[axis] * bins.length));
    const bin = bins[Math.max(0, index)];
    bin.point.add(point);
    bin.count++;
  }
  const route = bins.filter(bin => bin.count).map(({ point, count }) => mesh.localToWorld(point.divideScalar(count)));
  if (route.length < 3) return null;
  if (route[0].y < route.at(-1).y) route.reverse();
  return new THREE.CatmullRomCurve3(route);
}

export async function connect(stage, onStatus, signal) {
  const canvas = stage.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(0x101a2a);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.001, 1000);
  camera.position.set(1, 1, 3);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableDamping = false;
  orbit.screenSpacePanning = true;
  orbit.zoomSpeed = 0.85;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe4f0ff, 0x574236, 2.5));
  const key = new THREE.DirectionalLight(0xffe6d5, 3.1);
  key.position.set(-2, 4, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xa6c8ff, 2.3);
  rim.position.set(3, 1, -3);
  scene.add(rim);

  const model = new THREE.Group();
  scene.add(model);
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffe0 }));
  pulse.visible = false;
  scene.add(pulse);

  const makeMaterial = (color, options = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.43, metalness: 0.04, ...options });
  const materials = {
    skin: makeMaterial(0x749ab8, { transparent: true, opacity: 0.30, depthWrite: false }),
    brain: makeMaterial(0xd38c80),
    brainSelected: makeMaterial(0xf6a68e),
    cord: makeMaterial(0xadcbee),
    cordSelected: makeMaterial(0xc2ecff, { emissive: 0x315676 }),
    nerves: makeMaterial(0xca9841),
    nervesSelected: makeMaterial(0xffcd6f, { emissive: 0x644215 })
  };

  let disposed = false;
  let frame = null;
  let pulseFrame = null;
  let skin;
  let route;
  let whole;
  let focus = 0;
  let fullView = true;
  let side = false;
  const buckets = { brain: [], cord: [], nerves: [], arm: [] };

  function render() {
    frame = null;
    if (disposed || renderer.getContext().isContextLost()) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dimensions = renderer.getSize(new THREE.Vector2());
    if (dimensions.x !== width || dimensions.y !== height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }

  function redraw() {
    if (!disposed && frame === null) frame = requestAnimationFrame(render);
  }

  function stopPulse() {
    if (pulseFrame !== null) cancelAnimationFrame(pulseFrame);
    pulseFrame = null;
    pulse.visible = false;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (frame !== null) cancelAnimationFrame(frame);
    stopPulse();
    observer.disconnect();
    orbit.dispose();
    decoder.dispose();
    release(model);
    release(pulse);
    Object.values(materials).forEach(material => material.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }

  const observer = new ResizeObserver(redraw);
  observer.observe(canvas);
  orbit.addEventListener('change', redraw);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (!disposed) onStatus('توقّف عرض المجسّم. أعد فتح النشاط للمحاولة مجدداً.');
  });

  const decoder = new DRACOLoader().setDecoderPath(decoderRoot).setWorkerLimit(2);
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  signal.addEventListener('abort', dispose, { once: true });

  const assets = ['nerves', 'organs', 'skin'];
  const downloads = await Promise.allSettled(assets.map(name => loader.loadAsync(assetRoot + name + '.glb')));
  const failed = downloads.find(result => result.status === 'rejected');
  if (signal.aborted || failed) {
    for (const download of downloads) {
      if (download.status === 'fulfilled') release(download.value.scene);
    }
    dispose();
    throw failed?.reason || new DOMException('Aborted', 'AbortError');
  }

  downloads.forEach(({ value }, layer) => {
    const originalMaterials = new Set();
    value.scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      const name = meshName(mesh);
      for (const material of [mesh.material].flat()) originalMaterials.add(material);
      if (layer === 0) {
        buckets.nerves.push(mesh);
        if (armNames.test(name)) buckets.arm.push(mesh);
        mesh.material = materials.nerves;
      } else if (layer === 1 && cordNames.test(name)) {
        buckets.cord.push(mesh);
        mesh.material = materials.cord;
      } else if (layer === 1 && names.test(name)) {
        buckets.brain.push(mesh);
        mesh.material = materials.brain;
      } else if (layer === 1) {
        mesh.visible = false;
      } else {
        mesh.material = materials.skin;
      }
    });
    model.add(value.scene);
    originalMaterials.forEach(material => material.dispose());
  });

  try {
    if (!buckets.nerves.length || !buckets.brain.length || !buckets.cord.length || !buckets.arm.length) {
      throw new Error('Named neural structures unavailable');
    }
    skin = downloads[2].value.scene;
    whole = new THREE.Box3().setFromObject(skin);
    const originalSize = whole.getSize(new THREE.Vector3());
    if (originalSize.y <= 0) throw new Error('Invalid anatomical model bounds');
    model.scale.setScalar(1.75 / originalSize.y);
    model.position.copy(whole.getCenter(new THREE.Vector3())).multiplyScalar(-model.scale.x);
    model.updateMatrixWorld(true);
    whole.setFromObject(skin);
    route = centerline(firstNamed(buckets.arm, /^median nerve[. ]r[. ]001$/i));
  } catch (error) {
    dispose();
    throw error;
  }

  function fit() {
    const visible = [buckets.brain, buckets.cord, buckets.arm][focus];
    const box = fullView ? whole : meshBounds(visible);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const fov = THREE.MathUtils.degToRad(camera.fov / 2);
    const width = side ? size.z : size.x;
    const distance = Math.max(size.y / Math.tan(fov), width / (Math.tan(fov) * Math.max(aspect, 0.3))) * 0.55
      + (side ? size.x : size.z) * 0.62;
    orbit.target.copy(centre);
    camera.position.copy(centre).add(new THREE.Vector3(side ? distance : distance * 0.12, distance * 0.045,
      side ? distance * 0.04 : distance));
    orbit.minDistance = Math.max(0.065, distance * 0.16);
    orbit.maxDistance = Math.max(4, distance * 3);
    orbit.update();
    redraw();
  }

  function select(index, closeUp = true) {
    focus = index;
    fullView = !closeUp;
    stopPulse();
    for (const mesh of buckets.brain) mesh.material = index === 0 ? materials.brainSelected : materials.brain;
    for (const mesh of buckets.cord) mesh.material = index === 1 ? materials.cordSelected : materials.cord;
    for (const mesh of buckets.nerves) mesh.material = materials.nerves;
    if (index === 2) for (const mesh of buckets.arm) mesh.material = materials.nervesSelected;
    fit();
  }

  function play() {
    if (!route) return false;
    select(2);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pulse.position.copy(route.getPointAt(1));
      pulse.visible = true;
      redraw();
      return true;
    }
    let started;
    function tick(timestamp) {
      if (disposed || stage.closest('[hidden], .hidden')) {
        stopPulse();
        return;
      }
      started ??= timestamp;
      const progress = Math.min((timestamp - started) / 2100, 1);
      pulse.position.copy(route.getPointAt(progress));
      pulse.visible = true;
      redraw();
      pulseFrame = progress < 1 ? requestAnimationFrame(tick) : null;
    }
    pulseFrame = requestAnimationFrame(tick);
    return true;
  }

  // Arrow keys orbit the active view. Zoom also has visible buttons.
  canvas.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const offset = camera.position.clone().sub(orbit.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    if (event.key === 'ArrowLeft') spherical.theta -= 0.14;
    if (event.key === 'ArrowRight') spherical.theta += 0.14;
    if (event.key === 'ArrowUp') spherical.phi = Math.max(0.1, spherical.phi - 0.12);
    if (event.key === 'ArrowDown') spherical.phi = Math.min(Math.PI - 0.1, spherical.phi + 0.12);
    camera.position.copy(orbit.target).add(new THREE.Vector3().setFromSpherical(spherical));
    orbit.update();
    redraw();
  });

  render();
  select(0, false);
  onStatus('');
  return {
    select, play, dispose,
    hasSignal: Boolean(route),
    showBody(visible) { skin.visible = visible; redraw(); },
    view(profile) { side = profile === 'side'; fit(); },
    overview() { fullView = true; fit(); },
    zoom(factor) {
      camera.position.sub(orbit.target);
      camera.position.setLength(THREE.MathUtils.clamp(camera.position.length() * factor, orbit.minDistance, orbit.maxDistance));
      camera.position.add(orbit.target);
      orbit.update();
      redraw();
    }
  };
}
