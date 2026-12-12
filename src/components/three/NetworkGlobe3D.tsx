import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

const HUBS: Array<{ name: string; lat: number; lon: number }> = [
  { name: 'Mumbai Core', lat: 19.07, lon: 72.87 },
  { name: 'Singapore Hub', lat: 1.35, lon: 103.81 },
  { name: 'London Node', lat: 51.5, lon: -0.12 },
  { name: 'Tokyo Edge', lat: 35.67, lon: 139.65 },
  { name: 'Dubai PoP', lat: 25.2, lon: 55.27 },
  { name: 'New York Relay', lat: 40.71, lon: -74.0 },
];

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/**
 * Dotted particle network globe with animated curved SRT broadcast arcs
 * linking Digital Roundabout affiliate stations.
 */
export function NetworkGlobe3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 340;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 0.35, 4.4);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const radius = 1.45;
    const dotCount = isSoftwareGl ? 750 : 2200;
    const dotPos = new Float32Array(dotCount * 3);
    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / dotCount));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dotPos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      dotPos[i * 3 + 1] = Math.cos(phi) * radius;
      dotPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
    }

    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
    const dotsMat = new THREE.PointsMaterial({
      color: 0x4c7dff,
      size: isSoftwareGl ? 0.036 : 0.028,
      transparent: true,
      opacity: 0.65,
    });
    globeGroup.add(new THREE.Points(dotsGeo, dotsMat));

    // Faint equator hairline ring
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * 1.72, 0, Math.sin(a) * 1.72));
    }
    const eqRing = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0x2ef2d0, transparent: true, opacity: 0.28 }),
    );
    eqRing.rotation.z = 0.25;
    globeGroup.add(eqRing);

    // Great-circle SRT broadcast arcs + moving signal beads
    const arcPairs: Array<[number, number]> = [
      [0, 1],
      [0, 2],
      [0, 4],
      [1, 3],
      [2, 5],
    ];
    const movingBeads: Array<{ curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; offset: number }> = [];

    const hubBeaconGeo = new THREE.SphereGeometry(0.038, 12, 12);
    const hubBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff8a3d });
    HUBS.forEach((hub) => {
      const mesh = new THREE.Mesh(hubBeaconGeo, hubBeaconMat);
      mesh.position.copy(latLonToVec3(hub.lat, hub.lon, radius));
      globeGroup.add(mesh);
    });

    const beadGeo = new THREE.SphereGeometry(0.032, 10, 10);
    const beadMat = new THREE.MeshBasicMaterial({ color: 0x2ef2d0 });

    arcPairs.forEach(([aIdx, bIdx], idx) => {
      const start = latLonToVec3(HUBS[aIdx].lat, HUBS[aIdx].lon, radius);
      const end = latLonToVec3(HUBS[bIdx].lat, HUBS[bIdx].lon, radius);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.38);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const curveGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(42));
      const line = new THREE.Line(
        curveGeo,
        new THREE.LineBasicMaterial({ color: 0x2ef2d0, transparent: true, opacity: 0.55 }),
      );
      globeGroup.add(line);

      const bead = new THREE.Mesh(beadGeo, beadMat);
      globeGroup.add(bead);
      movingBeads.push({ curve, mesh: bead, offset: idx * 0.21 });
    });

    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerOffsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.35;
      pointerOffsetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.22;
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let clock = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const loop = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (isVisible && !document.hidden) {
        clock += dt * (reducedMotion ? 0.15 : 1);
        globeGroup.rotation.y = clock * 0.18 + pointerOffsetX;
        globeGroup.rotation.x = THREE.MathUtils.lerp(globeGroup.rotation.x, 0.25 + pointerOffsetY, 0.08);

        movingBeads.forEach((b) => {
          const t = (clock * 0.28 + b.offset) % 1;
          b.mesh.position.copy(b.curve.getPoint(t));
        });

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed) frameId = requestAnimationFrame(loop);
        });
      } else {
        frameId = requestAnimationFrame(loop);
      }
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    frameId = requestAnimationFrame(loop);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="flex h-full min-h-[300px] items-center justify-center rounded-2xl border border-[var(--line-strong)] bg-[#04060D] p-6 text-center text-xs text-[#8E97B5]">
        Global SRT Affiliate Network · 99.999% Broadcast Uptime
      </div>
    );
  }

  return (
    <div
      data-testid="network-globe-3d"
      className="relative h-full min-h-[300px] w-full overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[#04060D]"
    >
      <div ref={mountRef} className="h-full min-h-[300px] w-full" />

      <div className="liquid-glass-solid pointer-events-none absolute left-3.5 top-3.5 rounded-xl px-3 py-2">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[var(--pulse)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--ember)]" />
          <span>GLOBAL SRT MESH</span>
        </div>
        <div className="mt-0.5 text-xs font-medium text-[#EEF2FF]">
          2,000+ Affiliate Drop-Off Points · 99.999%
        </div>
      </div>
    </div>
  );
}
