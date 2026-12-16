import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function plateGeometry(width, height, radius, depth, bevel) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  }).translate(0, 0, -depth / 2).rotateX(-Math.PI / 2);
}

function makeDataStack() {
  const group = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x86d5b1,
    transmission: 0.53,
    thickness: 0.24,
    roughness: 0.16,
    metalness: 0.04,
    ior: 1.43,
    clearcoat: 0.9,
    attenuationColor: 0x69c59f,
    attenuationDistance: 2.6,
  });
  const glassEdge = new THREE.MeshPhysicalMaterial({
    color: 0x198961,
    transmission: 0.38,
    thickness: 0.36,
    metalness: 0.15,
    roughness: 0.17,
    clearcoat: 0.95,
  });
  const plate = plateGeometry(4.85, 2.92, 0.33, 0.17, 0.075);
  const silver = new THREE.MeshStandardMaterial({ color: 0xc5d0c5, metalness: 0.76, roughness: 0.27 });
  const spacer = new THREE.CylinderGeometry(0.14, 0.14, 1.38, 24);
  const top = 0.55;

  for (const height of [-0.62, -0.035, top]) {
    const sheet = new THREE.Mesh(plate, [glass, glassEdge]);
    sheet.position.set((height - top) * -0.16, height, (height - top) * 0.095);
    group.add(sheet);
  }

  for (const [x, z] of [[-1.94, -1.06], [1.94, 1.06], [-1.94, 1.06], [1.94, -1.06]]) {
    const screw = new THREE.Mesh(spacer, silver);
    screw.position.set(x, -0.04, z);
    group.add(screw);
  }

  const barGeometry = new THREE.BoxGeometry(0.255, 1, 1.03);
  const barMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x63bda0, roughness: 0.22, metalness: 0.15, clearcoat: 0.7,
  });
  const latestMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x16815b, roughness: 0.19, metalness: 0.2, clearcoat: 0.8,
  });
  const chartFloor = top + 0.162;
  const columns = Array.from({ length: 12 }, (_, index) => {
    const bar = new THREE.Mesh(barGeometry, barMaterial);
    bar.position.set(-1.98 + index * 0.36, chartFloor, -0.1);
    bar.scale.y = 0.001;
    bar.visible = false;
    group.add(bar);
    return bar;
  });

  return { group, columns, chartFloor, barMaterial, latestMaterial };
}

function makeShadow() {
  const image = document.createElement('canvas');
  image.width = image.height = 128;
  const ctx = image.getContext('2d');
  const falloff = ctx.createRadialGradient(64, 64, 10, 64, 64, 64);
  falloff.addColorStop(0, 'rgba(16, 77, 51, 0.36)');
  falloff.addColorStop(0.55, 'rgba(16, 77, 51, 0.16)');
  falloff.addColorStop(1, 'rgba(16, 77, 51, 0)');
  ctx.fillStyle = falloff;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(image);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.4, 5),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.25, -0.91, 0.26);
  return shadow;
}

function makeEnvironment(renderer) {
  const room = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const map = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  return map;
}

export function mountDataModel(field) {
  const visual = field.querySelector('.field-visual');
  const rotate = field.querySelector('.field-rotate');
  const canvas = document.createElement('canvas');
  canvas.className = 'data-model';
  canvas.setAttribute('aria-hidden', 'true');

  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!context) return;

  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.transmissionResolutionScale = 0.6;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  visual.append(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9f6ef);
  let environmentMap = makeEnvironment(renderer);
  scene.environment = environmentMap.texture;
  scene.environmentIntensity = 1.05;

  const key = new THREE.DirectionalLight(0xf1fff8, 2.4);
  key.position.set(-4, 7, 1);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb9f5de, 1.3);
  rim.position.set(4, 3, -4);
  scene.add(rim);
  const { group, columns, chartFloor, barMaterial, latestMaterial } = makeDataStack();
  const heights = Array(columns.length).fill(0.001);
  const shadow = makeShadow();
  scene.add(group, shadow);

  const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
  camera.position.set(5.7, 6.45, 8.8);
  camera.lookAt(0, 0.36, 0);
  group.rotation.y = -0.23;
  const goal = { yaw: -0.23, pitch: 0 };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let drag = null;
  let lost = false;
  let ready = false;

  function showModel(show) {
    field.toggleAttribute('data-model-ready', show);
    rotate.hidden = !show;
    if (show) delete field.dataset.pointer;
    else field.dataset.pointer = 'scan';
    ready = show;
  }

  function invalidate() {
    if (!frame && !lost) frame = window.requestAnimationFrame(render);
  }

  function render() {
    frame = 0;
    const ease = reduce.matches ? 1 : 0.19;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, goal.yaw, ease);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, goal.pitch, ease);
    shadow.rotation.z = -group.rotation.y * 0.45;

    let updatingColumns = false;
    columns.forEach((bar, index) => {
      if (!bar.visible) return;
      bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, heights[index], ease);
      bar.position.y = chartFloor + bar.scale.y / 2;
      if (Math.abs(bar.scale.y - heights[index]) > 0.001) updatingColumns = true;
    });

    renderer.render(scene, camera);
    if (!ready) showModel(true);
    if (Math.abs(group.rotation.y - goal.yaw) > 0.001 ||
        Math.abs(group.rotation.x - goal.pitch) > 0.001 ||
        updatingColumns) invalidate();
  }

  function resize() {
    const width = visual.clientWidth;
    const height = visual.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const span = Math.max(4.95, 7.15 / aspect);
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    invalidate();
  }

  rotate.addEventListener('click', () => {
    goal.yaw += Math.PI / 4;
    invalidate();
  });
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: goal.yaw, pitch: goal.pitch };
    canvas.setPointerCapture(event.pointerId);
    field.setAttribute('data-dragging', '');
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    goal.yaw = drag.yaw + (event.clientX - drag.x) * 0.012;
    goal.pitch = THREE.MathUtils.clamp(drag.pitch + (event.clientY - drag.y) * 0.007, -0.44, 0.44);
    invalidate();
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
    field.removeAttribute('data-dragging');
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    window.cancelAnimationFrame(frame);
    frame = 0;
    showModel(false);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    environmentMap.dispose();
    environmentMap = makeEnvironment(renderer);
    scene.environment = environmentMap.texture;
    lost = false;
    resize();
  });

  new ResizeObserver(resize).observe(visual);
  resize();

  return measurements => {
    columns.forEach((bar, index) => {
      bar.visible = index < measurements.length;
      heights[index] = Math.max((measurements[index] || 0) * 1.26, 0.001);
      bar.material = index === measurements.length - 1 ? latestMaterial : barMaterial;
    });
    invalidate();
  };
}
