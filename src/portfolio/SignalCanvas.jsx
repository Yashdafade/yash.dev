import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { illustrativeCurve, phases } from './signalData';

const columnCount = illustrativeCurve.length;
const plotWidth = 7.6;
const plotDepth = 3.5;
const correctedHour = 17;
const signalInk = 0xff9b62;

function signalPoint(sample, revised) {
  const demand = illustrativeCurve[sample] + (revised && sample === correctedHour ? 8 : 0);
  return new THREE.Vector3(
    -plotWidth / 2 + 0.35 + (plotWidth - 0.7) * sample / (columnCount - 1),
    0.06,
    plotDepth / 2 - 0.35 - (plotDepth - 0.7) * demand / 100,
  );
}

function makePlate(index) {
  const group = new THREE.Group();
  const sheet = new THREE.PlaneGeometry(plotWidth, plotDepth);
  sheet.rotateX(-Math.PI / 2);

  const surface = new THREE.MeshBasicMaterial({
    color: 0x322e29, transparent: true, opacity: 0.82,
    side: THREE.DoubleSide, depthWrite: false,
  });
  group.add(new THREE.Mesh(sheet, surface));

  const grid = [];
  const addLine = (x1, z1, x2, z2) => {
    grid.push(new THREE.Vector3(x1, 0.015, z1), new THREE.Vector3(x2, 0.015, z2));
  };
  for (let column = 0; column <= 24; column++) {
    const x = -plotWidth / 2 + plotWidth * column / 24;
    addLine(x, -plotDepth / 2, x, plotDepth / 2);
  }
  for (let row = 0; row <= 7; row++) {
    const z = -plotDepth / 2 + plotDepth * row / 7;
    addLine(-plotWidth / 2, z, plotWidth / 2, z);
  }
  const gridInk = new THREE.LineBasicMaterial({ color: 0xb6a99a, transparent: true, opacity: 0.46 });
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(grid), gridInk));

  const curve = illustrativeCurve.map((_, sample) => signalPoint(sample, index >= 2));
  const traceInk = new THREE.LineBasicMaterial({ color: 0xe2d8c8 });
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve), traceInk));

  const node = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 16, 12),
    new THREE.MeshBasicMaterial({ color: signalInk }),
  );
  node.position.copy(curve[correctedHour]);
  group.add(node);

  const edge = [
    [-plotWidth / 2, -plotDepth / 2], [plotWidth / 2, -plotDepth / 2],
    [plotWidth / 2, plotDepth / 2], [-plotWidth / 2, plotDepth / 2],
  ].map(([x, z]) => new THREE.Vector3(x, 0.017, z));
  const edgeInk = new THREE.LineBasicMaterial({ color: 0xc6b9aa, transparent: true, opacity: 0.65 });
  group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(edge), edgeInk));

  return { group, node, surface, gridInk, traceInk, edgeInk };
}

function releaseScene(scene) {
  const materials = new Set();
  const geometry = new Set();
  scene.traverse(item => {
    if (item.material) materials.add(item.material);
    if (item.geometry) geometry.add(item.geometry);
  });
  materials.forEach(material => material.dispose());
  geometry.forEach(shape => shape.dispose());
}

export default function SignalCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const figure = canvas.parentElement;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (media.matches) return;

    let renderer;
    try {
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (!context) return;
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 90);
    const model = new THREE.Group();
    const plates = phases.map((_, index) => makePlate(index));
    plates.forEach(plate => model.add(plate.group));
    scene.add(model);

    const pathGeometry = new THREE.BufferGeometry();
    const pathPoints = new THREE.BufferAttribute(new Float32Array(plates.length * 3), 3);
    pathGeometry.setAttribute('position', pathPoints);
    const path = new THREE.Line(pathGeometry, new THREE.LineBasicMaterial({ color: signalInk, transparent: true, opacity: 0.92 }));
    path.frustumCulled = false;
    model.add(path);

    const packet = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.12, 0.32),
      new THREE.MeshBasicMaterial({ color: signalInk }),
    );
    packet.rotation.y = Math.PI / 4;
    model.add(packet);
    const packetStart = new THREE.Vector3();
    const packetEnd = new THREE.Vector3();

    const stageOffset = new THREE.Color(0x322e29);
    const stageHighlight = new THREE.Color(0x624333);
    const traceIdle = new THREE.Color(0xcac0af);
    const traceActive = new THREE.Color(signalInk);
    const pointer = { x: 0, y: 0 };
    let frameId = 0;
    let visible = true;
    let lost = false;
    let displayedStage = 0;
    let firstFrame = true;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    function invalidate() {
      if (visible && !lost && !frameId) frameId = window.requestAnimationFrame(render);
    }

    function render() {
      frameId = 0;
      const motion = !media.matches;
      const phase = Number(figure.dataset.signalStage) || 0;
      const progress = motion ? Number(figure.dataset.signalProgress ?? phase) : phase;
      const tension = firstFrame || !motion ? 1 : 0.15;
      let approaching = false;

      const ease = (value, target) => {
        if (Math.abs(target - value) <= 0.001) return target;
        approaching = true;
        return THREE.MathUtils.lerp(value, target, tension);
      };

      displayedStage = ease(displayedStage, progress);
      const depth = motion ? displayedStage / (plates.length - 1) : 0;
      model.rotation.x = ease(model.rotation.x, motion ? pointer.y * 0.19 + depth * 0.18 : 0);
      model.rotation.y = ease(model.rotation.y, motion ? pointer.x * 0.3 - depth * 0.44 : 0);
      const framing = camera.aspect > 1.85 ? 1.26 : 1.1;
      camera.zoom = ease(camera.zoom, framing + depth * 0.15);
      camera.updateProjectionMatrix();

      plates.forEach(({ group, node, surface, gridInk, traceInk, edgeInk }, index) => {
        const active = Math.max(0, 1 - Math.abs(index - displayedStage));
        const spread = 1.02 + displayedStage * 0.095;
        group.position.x = ease(group.position.x, (index - 1.5) * -0.22 + active * 0.74);
        group.position.y = ease(group.position.y, (1.5 - index) * spread);
        group.position.z = ease(group.position.z, (index - 1.5) * 0.13 + active * 0.27);
        surface.color.copy(stageOffset).lerp(stageHighlight, active);
        gridInk.opacity = 0.35 + active * 0.33;
        edgeInk.opacity = 0.58 + active * 0.34;
        traceInk.color.copy(traceIdle).lerp(traceActive, active);
        node.scale.setScalar(0.86 + active * 0.43);
        pathPoints.setXYZ(index, group.position.x + node.position.x, group.position.y + node.position.y, group.position.z + node.position.z);
      });
      const from = Math.floor(displayedStage);
      const to = Math.min(plates.length - 1, from + 1);
      packet.position.copy(packetStart.fromBufferAttribute(pathPoints, from))
        .lerp(packetEnd.fromBufferAttribute(pathPoints, to), displayedStage - from);
      packet.position.y += 0.11;
      pathPoints.needsUpdate = true;
      renderer.render(scene, camera);
      if (firstFrame) figure.dataset.canvasReady = 'true';
      firstFrame = false;
      if (approaching && motion) invalidate();
    }

    function resize() {
      const { clientWidth: width, clientHeight: height } = figure;
      if (!width || !height) return;

      camera.aspect = width / height;
      const distance = camera.aspect < 1.3 ? 1.13 : 1.0;
      camera.position.set(9 * distance, 8 * distance, 14 * distance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      invalidate();
    }

    function aim(event) {
      if (media.matches || !pointerMedia.matches || event.pointerType !== 'mouse') return;
      const rect = figure.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
      pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
      invalidate();
    }

    function releasePointer() {
      pointer.x = 0;
      pointer.y = 0;
      invalidate();
    }

    function loseContext() {
      lost = true;
      delete figure.dataset.canvasReady;
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }

    function restoreContext() {
      lost = false;
      firstFrame = true;
      resize();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) invalidate();
    });
    const stageObserver = new MutationObserver(invalidate);
    const resizeObserver = new ResizeObserver(resize);
    intersection.observe(figure);
    resizeObserver.observe(figure);
    stageObserver.observe(figure, { attributes: true, attributeFilter: ['data-signal-stage', 'data-signal-progress'] });
    media.addEventListener('change', releasePointer);
    figure.addEventListener('pointermove', aim);
    figure.addEventListener('pointerleave', releasePointer);
    canvas.addEventListener('webglcontextlost', loseContext);
    canvas.addEventListener('webglcontextrestored', restoreContext);
    resize();

    return () => {
      window.cancelAnimationFrame(frameId);
      intersection.disconnect();
      stageObserver.disconnect();
      resizeObserver.disconnect();
      media.removeEventListener('change', releasePointer);
      figure.removeEventListener('pointermove', aim);
      figure.removeEventListener('pointerleave', releasePointer);
      canvas.removeEventListener('webglcontextlost', loseContext);
      canvas.removeEventListener('webglcontextrestored', restoreContext);
      releaseScene(scene);
      renderer.dispose();
      delete figure.dataset.canvasReady;
    };
  }, []);

  return <canvas className="signal-canvas" ref={canvasRef} />;
}
