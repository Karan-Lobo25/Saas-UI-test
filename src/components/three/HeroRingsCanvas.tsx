import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

interface HeroRingsCanvasProps {
  onHoldComplete: () => void;
}

const RING_TEXT = 'SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT · ';

const RING_CONFIG = [
  { radius: 1.54, speed: 0.11, tiltX: 0.26, tiltZ: 0.1, alpha: 0.96, repeatX: 2 },
  { radius: 1.94, speed: -0.085, tiltX: -0.32, tiltZ: -0.16, alpha: 0.86, repeatX: 2 },
  { radius: 2.34, speed: 0.065, tiltX: 0.18, tiltZ: -0.24, alpha: 0.76, repeatX: 3 },
];

function createRingTextTexture(text: string, repeatX: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '600 34px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const unitWidth = ctx.measureText(text).width;
    const repeats = Math.max(1, Math.round(canvas.width / Math.max(1, unitWidth)));
    const totalWidth = unitWidth * repeats;
    ctx.save();
    ctx.scale(canvas.width / totalWidth, 1);

    let cursorX = 0;
    for (let r = 0; r < repeats; r++) {
      for (const ch of text) {
        ctx.fillStyle = ch === '·' ? '#2EF2C0' : '#FFFFFF';
        ctx.fillText(ch, cursorX, 64);
        cursorX += ctx.measureText(ch).width;
      }
    }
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

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 28, 128, 128, 126);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    grad.addColorStop(0.45, 'rgba(239, 250, 246, 0.16)');
    grad.addColorStop(0.75, 'rgba(46, 242, 192, 0.06)');
    grad.addColorStop(1, 'rgba(20, 20, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
    const h0 = container.clientHeight || 640;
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

    const fovDeg = 40;
    const fovRad = THREE.MathUtils.degToRad(fovDeg);
    const camera = new THREE.PerspectiveCamera(fovDeg, w0 / h0, 0.1, 50);

    // Pure-white shaded core lighting with subtle soft fill so shadow side never turns muddy grey
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe8edf0, 1.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(-2.5, 3.6, 5.0);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x2ef2c0, 0.22);
    rimLight.position.set(3.5, -2.0, -2.5);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Pure white central sphere + subtle soft radial glow halo behind it
    const coreGeo = new THREE.SphereGeometry(1, 48, 48);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.24,
      roughness: 0.34,
      metalness: 0.02,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    const glowTex = createGlowTexture();
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowSprite = new THREE.Sprite(glowMat);
    rootGroup.add(glowSprite);

    // Concentric counter-rotating typographic rings
    const ringMeshes: Array<{ mesh: THREE.Mesh; speed: number }> = [];
    RING_CONFIG.forEach((cfg) => {
      const tex = createRingTextTexture(RING_TEXT, cfg.repeatX);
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

    let baseCamZ = 8.4;
    const updateFraming = (w: number, h: number) => {
      const aspect = Math.max(0.4, w / Math.max(1, h));
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const outerRadius = 2.42;
      const tanHalfV = Math.tan(fovRad / 2);
      const tanHalfH = tanHalfV * aspect;

      // Ensure zero ring clipping horizontally or vertically
      const zForWidth = (outerRadius * 1.18) / tanHalfH;
      const zForHeight = (outerRadius * 1.18) / tanHalfV;
      baseCamZ = Math.max(6.2, zForWidth, zForHeight);

      // Size sphere diameter to ~40% of panel width (radius ~20% of visible width, capped nicely inside inner ring)
      const visibleWidthAtOrigin = 2 * baseCamZ * tanHalfH;
      const desiredSphereRadius = Math.min(1.12, Math.max(0.76, visibleWidthAtOrigin * 0.2));
      coreMesh.scale.setScalar(desiredSphereRadius);
      glowSprite.scale.setScalar(desiredSphereRadius * 3.15);
    };

    updateFraming(w0, h0);
    camera.position.set(0, 0.35, baseCamZ);
    camera.lookAt(0, 0, 0);

    // Pointer distortion tracking
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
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

    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();

    const drawLoop = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const motionFactor = reduced ? 0 : 1;

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      rootGroup.rotation.y = pointer.x * -0.2 * motionFactor;
      rootGroup.rotation.x = pointer.y * 0.14 * motionFactor;

      ringMeshes.forEach((entry) => {
        entry.mesh.rotation.y += entry.speed * dt * motionFactor;
      });

      // Hold-to-zoom core (mouse or touch long-press)
      const h = holdRef.current;
      if (h.active && !h.fired) {
        h.progress = Math.min(1, h.progress + dt * 1.15);
        setHoldPct(Math.round(h.progress * 100));
        if (h.progress >= 1) {
          h.fired = true;
          onHoldComplete();
        }
      } else if (!h.active && h.progress > 0) {
        h.progress = Math.max(0, h.progress - dt * 2.4);
        setHoldPct(Math.round(h.progress * 100));
        if (h.progress === 0) h.fired = false;
      }

      const targetZ = baseCamZ - h.progress * (baseCamZ * 0.52);
      camera.position.z += (targetZ - camera.position.z) * 0.16;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (reduced && !h.active && h.progress === 0) {
        rafId = 0;
        return;
      }

      if (isSoftwareGl) {
        rafId = window.setTimeout(() => {
          if (!disposed && isVisible && !document.hidden) {
            rafId = requestAnimationFrame(drawLoop);
          } else {
            rafId = 0;
          }
        }, 70);
      } else {
        rafId = requestAnimationFrame(drawLoop);
      }
    };

    const scheduleLoop = () => {
      if (disposed || rafId) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(drawLoop);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && (!reduced || holdRef.current.active || holdRef.current.progress > 0)) {
          scheduleLoop();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(outer);

    const onVisibilityChange = () => {
      if (!document.hidden && isVisible && !reduced) {
        scheduleLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    renderer.render(scene, camera);

    if (!reduced) {
      scheduleLoop();
    }

    const onHoldGesture = () => {
      if (!disposed) {
        scheduleLoop();
      }
    };
    outer.addEventListener('pointerdown', onHoldGesture, { passive: true });

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      updateFraming(w, h);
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
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      outer.removeEventListener('pointermove', onPointerMove);
      outer.removeEventListener('pointerleave', onPointerLeave);
      outer.removeEventListener('pointerdown', onHoldGesture);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      glowTex.dispose();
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

  // Circular SVG progress ring math
  const radius = 13;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (holdPct / 100) * circumference;

  return (
    <div
      ref={outerRef}
      data-cursor="HOLD"
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerLeave={endHold}
      onPointerCancel={endHold}
      onContextMenu={(e) => e.preventDefault()}
      style={{ touchAction: 'pan-y' }}
      className="relative h-full w-full cursor-pointer select-none overflow-hidden bg-[#141414]"
    >
      {!webglFailed ? (
        <div ref={mountRef} className="h-full w-full" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center p-8 text-center text-[#EFECE6]">
          <div className="h-32 w-32 rounded-full bg-white shadow-[0_0_60px_rgba(255,255,255,0.28)]" />
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.08em] text-[#EFECE6]/80">
            SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT
          </p>
        </div>
      )}

      {/* Soft edge vignette so rings blend smoothly into panel frame */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at center, transparent 52%, rgba(20,20,20,0.58) 84%, #141414 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Hold-to-zoom core HUD with SVG progress ring */}
      <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/82">
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            startHold();
          }}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onPointerCancel={endHold}
          onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-auto inline-flex min-h-10 items-center gap-2.5 rounded-full border border-[#EFECE6]/20 bg-[#141414]/88 px-3.5 py-1.5 text-[#EFECE6] transition-colors hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
        >
          <span className="relative inline-flex h-8 w-8 items-center justify-center">
            <svg className="h-8 w-8 -rotate-90" viewBox="0 0 32 32" aria-hidden="true">
              <circle
                cx="16"
                cy="16"
                r={radius}
                fill="none"
                stroke="rgba(239, 236, 230, 0.2)"
                strokeWidth="2"
              />
              <circle
                cx="16"
                cy="16"
                r={radius}
                fill="none"
                stroke="#2EF2C0"
                strokeWidth="2"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
          </span>
          <span className="tabular-nums">
            Hold to zoom core {holdPct > 0 ? `· ${holdPct}%` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onHoldComplete();
          }}
          className="pointer-events-auto inline-flex min-h-10 items-center rounded-full border border-[#EFECE6]/22 bg-[#141414]/88 px-3.5 py-1 text-[11px] text-[#EFECE6] transition-colors hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
        >
          DIVE →
        </button>
      </div>
    </div>
  );
}
