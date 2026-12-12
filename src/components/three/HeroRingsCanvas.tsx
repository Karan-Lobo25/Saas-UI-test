import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

interface HeroRingsCanvasProps {
  onHoldComplete: () => void;
}

const RING_CONFIG = [
  {
    radius: 1.55,
    text: 'SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT · ',
    speed: 0.16,
    tiltX: 0.28,
    tiltZ: 0.12,
    alpha: 0.92,
  },
  {
    radius: 2.08,
    text: 'SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT · ',
    speed: -0.12,
    tiltX: -0.34,
    tiltZ: -0.18,
    alpha: 0.72,
  },
  {
    radius: 2.62,
    text: 'SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT · ',
    speed: 0.09,
    tiltX: 0.18,
    tiltZ: -0.26,
    alpha: 0.52,
  },
];

function createRingTextTexture(text: string, repeatX: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#EFECE6';
    ctx.font = '500 30px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const unitWidth = ctx.measureText(text).width;
    const repeats = Math.max(1, Math.round(canvas.width / Math.max(1, unitWidth)));
    const totalWidth = unitWidth * repeats;
    ctx.save();
    ctx.scale(canvas.width / totalWidth, 1);
    ctx.fillText(text.repeat(repeats), 0, 64);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function HeroRingsCanvas({ onHoldComplete }: HeroRingsCanvasProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const holdRef = useRef({ active: false, progress: 0, fired: false });
  const [holdPct, setHoldPct] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    const outer = outerRef.current;
    if (!container || !outer) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const w0 = container.clientWidth || 640;
    const h0 = container.clientHeight || 540;
    renderer.setSize(w0, h0);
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
    scene.background = new THREE.Color(0x141414);

    const camera = new THREE.PerspectiveCamera(42, w0 / h0, 0.1, 40);
    const baseCamZ = 6.2;
    camera.position.set(0, 0.45, baseCamZ);

    // Subtle studio lighting so the central core reads with tactile spherical volume
    scene.add(new THREE.AmbientLight(0xefece6, 0.55));
    const keyLight = new THREE.DirectionalLight(0xefece6, 1.35);
    keyLight.position.set(-3.2, 3.8, 4.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x2ef2c0, 0.25);
    rimLight.position.set(3.5, -2.5, -2.0);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Central warm off-white core sphere with subtle matte studio shading
    const coreMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 48, 48),
      new THREE.MeshStandardMaterial({
        color: 0xefece6,
        roughness: 0.68,
        metalness: 0.08,
      }),
    );
    rootGroup.add(coreMesh);

    // Single surgical teal orbital indicator dot
    const accentDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x2ef2c0 }),
    );
    rootGroup.add(accentDot);

    // Fine 1px wireframe equator ring
    const hairlinePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      hairlinePts.push(new THREE.Vector3(Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15));
    }
    const hairline = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(hairlinePts),
      new THREE.LineBasicMaterial({ color: 0xefece6, transparent: true, opacity: 0.2 }),
    );
    hairline.rotation.x = 0.25;
    rootGroup.add(hairline);

    // Concentric rotating typographic rings
    const ringMeshes: Array<{ mesh: THREE.Mesh; speed: number }> = [];
    RING_CONFIG.forEach((cfg) => {
      const repeatX = cfg.radius > 2.3 ? 3 : 2;
      const tex = createRingTextTexture(cfg.text, repeatX);
      const geo = new THREE.CylinderGeometry(cfg.radius, cfg.radius, 0.24, 96, 1, true);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: cfg.alpha,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.tiltX;
      mesh.rotation.z = cfg.tiltZ;
      rootGroup.add(mesh);
      ringMeshes.push({ mesh, speed: cfg.speed });
    });

    // Cursor distortion/repulsion tracking
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = outer.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    outer.addEventListener('pointermove', onPointerMove, { passive: true });
    outer.addEventListener('pointerleave', onPointerLeave);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(outer);

    let disposed = false;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawLoop = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (isVisible && !document.hidden) {
        const motionFactor = reduced ? 0 : 1;
        elapsed += dt * motionFactor;

        pointer.x += (pointer.tx - pointer.x) * 0.08;
        pointer.y += (pointer.ty - pointer.y) * 0.08;

        // Cursor distortion pushes rings slightly away from pointer angle
        rootGroup.rotation.y = pointer.x * -0.26 * motionFactor;
        rootGroup.rotation.x = pointer.y * 0.18 * motionFactor;

        ringMeshes.forEach((entry, idx) => {
          entry.mesh.rotation.y += entry.speed * dt * motionFactor;
          const nudge = (idx + 1) * 0.04;
          entry.mesh.position.x = -pointer.x * nudge * motionFactor;
          entry.mesh.position.y = -pointer.y * nudge * motionFactor;
        });

        accentDot.position.set(
          Math.cos(elapsed * 0.85) * 1.15,
          Math.sin(elapsed * 0.85) * 0.28,
          Math.sin(elapsed * 0.85) * 1.15,
        );

        // Click-and-hold camera zoom into core
        const h = holdRef.current;
        if (h.active && !h.fired) {
          h.progress = Math.min(1, h.progress + dt * 1.15);
          setHoldPct(Math.round(h.progress * 100));
          if (h.progress >= 1) {
            h.fired = true;
            onHoldComplete();
          }
        } else if (!h.active && h.progress > 0) {
          h.progress = Math.max(0, h.progress - dt * 2.2);
          setHoldPct(Math.round(h.progress * 100));
          if (h.progress === 0) h.fired = false;
        }

        const targetZ = baseCamZ - h.progress * 4.4;
        camera.position.z += (targetZ - camera.position.z) * 0.14;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        rafId = window.setTimeout(() => {
          if (!disposed) requestAnimationFrame(drawLoop);
        }, 70);
      } else {
        rafId = requestAnimationFrame(drawLoop);
      }
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    accentDot.position.set(1.15, 0, 0);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    if (!reduced) {
      rafId = requestAnimationFrame(drawLoop);
    }

    const onHoldGesture = () => {
      if (reduced && !disposed) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(drawLoop);
      }
    };
    outer.addEventListener('pointerdown', onHoldGesture, { passive: true });

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(outer);
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      outer.removeEventListener('pointermove', onPointerMove);
      outer.removeEventListener('pointerleave', onPointerLeave);
      outer.removeEventListener('pointerdown', onHoldGesture);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onHoldComplete]);

  const startHold = () => {
    holdRef.current.active = true;
  };

  const endHold = () => {
    holdRef.current.active = false;
  };

  return (
    <div
      ref={outerRef}
      data-cursor="HOLD"
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerLeave={endHold}
      onPointerCancel={endHold}
      className="relative h-full min-h-[380px] w-full cursor-pointer select-none overflow-hidden bg-[#141414] lg:min-h-[620px]"
    >
      {!webglFailed ? (
        <div ref={mountRef} className="h-full min-h-[380px] w-full lg:min-h-[620px]" />
      ) : (
        <div className="flex h-full min-h-[380px] flex-col items-center justify-center p-8 text-center text-[#EFECE6]">
          <div className="h-20 w-20 rounded-full bg-[#EFECE6]" />
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.08em] text-[#EFECE6]/70">
            SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT
          </p>
        </div>
      )}

      {/* Minimal Mono Telemetry Readout in Dark Hero Panel */}
      <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/65">
        <span className="inline-flex items-center gap-2">
          <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
          <span>HOLD TO ZOOM CORE {holdPct > 0 ? `· ${holdPct}%` : ''}</span>
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onHoldComplete();
          }}
          className="pointer-events-auto rounded-[4px] border border-[#EFECE6]/20 px-2.5 py-1 text-[10px] text-[#EFECE6] transition-colors hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
        >
          DIVE →
        </button>
      </div>
    </div>
  );
}
