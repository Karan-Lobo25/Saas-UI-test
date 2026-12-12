import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { SOFTWARE_PRODUCTS } from '../../data/catalog';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

interface PulseCore3DProps {
  onSelectProductById?: (productId: string) => void;
}

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying float vDisp;

  // Compact 3D value-noise helper
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    float heartbeat = 0.5 + 0.5 * sin(uTime * 1.45);
    float n = noise(position * 2.2 + vec3(uTime * 0.25, uTime * 0.18, -uTime * 0.2));
    float disp = (n - 0.5) * (0.12 + 0.08 * heartbeat);
    vec3 displaced = position + normal * disp;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vDisp = disp;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying float vDisp;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.4);

    vec3 deepIndigo = vec3(0.04, 0.06, 0.14);
    vec3 cobalt = vec3(0.298, 0.490, 1.0);
    vec3 aqua = vec3(0.180, 0.949, 0.816);
    vec3 violet = vec3(0.541, 0.486, 1.0);

    float band = 0.5 + 0.5 * sin(uTime * 0.6 + vNormalW.y * 2.5 + vDisp * 12.0);
    vec3 spectrum = mix(aqua, mix(cobalt, violet, band), clamp(fresnel * 1.15, 0.0, 1.0));

    vec3 body = mix(deepIndigo, spectrum, fresnel * 0.92 + 0.14);
    float corePulse = smoothstep(-0.04, 0.08, vDisp) * 0.28;
    vec3 finalColor = body + aqua * corePulse;

    gl_FragColor = vec4(finalColor, 0.98);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPointSize;
  uniform float uExplode;
  attribute float aSeed;
  attribute float aRing;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float speed = (aRing == 0.0) ? 0.24 : ((aRing == 1.0) ? -0.19 : 0.15);
    float angle = uTime * speed + aSeed * 6.2831853;
    float c = cos(angle);
    float s = sin(angle);

    vec3 p = position * (1.0 + uExplode * 0.34);
    vec3 rotated = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);

    // Apply fixed ring tilt
    float tilt = (aRing == 0.0) ? 0.32 : ((aRing == 1.0) ? -0.44 : 0.18);
    float ct = cos(tilt);
    float st = sin(tilt);
    vec3 tilted = vec3(rotated.x, rotated.y * ct - rotated.z * st, rotated.y * st + rotated.z * ct);

    vec4 mvPos = modelViewMatrix * vec4(tilted, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(uPointSize * (4.2 / max(-mvPos.z, 1.2)), 1.5, 6.5);
    vColor = aColor;
    vAlpha = 0.62 + 0.32 * sin(uTime * 1.6 + aSeed * 18.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export function PulseCore3D({ onSelectProductById }: PulseCore3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(SOFTWARE_PRODUCTS[0].id);
  const [exploded, setExploded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const runtimeRef = useRef({
    exploded: false,
    paused: false,
    hoveredId: null as string | null,
    selectedId: SOFTWARE_PRODUCTS[0].id,
    explodeBlend: 0,
    desiredCamPos: new THREE.Vector3(0.4, 2.25, 5.4),
    desiredTarget: new THREE.Vector3(0, 0, 0),
    camAnimating: false,
    focusSatellite: (_id: string) => {},
  });

  useEffect(() => {
    runtimeRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    runtimeRef.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    const outer = containerRef.current;
    if (!container || !outer) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;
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
    scene.fog = new THREE.FogExp2(0x04060d, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0.4, 2.25, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.6;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.minPolarAngle = Math.PI * 0.18;

    scene.add(new THREE.HemisphereLight(0x2ef2d0, 0x0a0f1f, 0.65));
    const key = new THREE.DirectionalLight(0xeef2ff, 1.8);
    key.position.set(4, 6, 4);
    scene.add(key);

    // 1. Central Liquid-Metal Core Sphere with Custom ShaderMaterial
    const coreMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
    });
    const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.92, 56, 56), coreMat);
    scene.add(coreMesh);

    // Thin inner orbital halo ring
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.009, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x2ef2d0, transparent: true, opacity: 0.55 }),
    );
    haloRing.rotation.x = Math.PI / 2.6;
    scene.add(haloRing);

    // 2. 3 Tilted GPU Particle Orbital Rings
    const particleCount = isSoftwareGl ? 1800 : isMobile ? 3200 : 12000;
    const positions = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);
    const ringAttr = new Float32Array(particleCount);
    const colors = new Float32Array(particleCount * 3);

    const cAqua = new THREE.Color(0x2ef2d0);
    const cCobalt = new THREE.Color(0x4c7dff);
    const cViolet = new THREE.Color(0x8a7cff);
    const ringRadii = [1.85, 2.35, 2.85];

    for (let i = 0; i < particleCount; i++) {
      const ringIdx = i % 3;
      const baseR = ringRadii[ringIdx] + (Math.random() - 0.5) * 0.24;
      const theta = Math.random() * Math.PI * 2;
      const spreadY = (Math.random() - 0.5) * 0.09;

      positions[i * 3] = Math.cos(theta) * baseR;
      positions[i * 3 + 1] = spreadY;
      positions[i * 3 + 2] = Math.sin(theta) * baseR;

      seeds[i] = Math.random();
      ringAttr[i] = ringIdx;

      const mixCol = new THREE.Color();
      if (ringIdx === 0) mixCol.lerpColors(cAqua, cCobalt, Math.random() * 0.65);
      else if (ringIdx === 1) mixCol.lerpColors(cCobalt, cViolet, Math.random());
      else mixCol.lerpColors(cAqua, cViolet, Math.random());

      colors[i * 3] = mixCol.r;
      colors[i * 3 + 1] = mixCol.g;
      colors[i * 3 + 2] = mixCol.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    pGeo.setAttribute('aRing', new THREE.BufferAttribute(ringAttr, 1));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPointSize: { value: isSoftwareGl ? 3.5 : 3.2 },
        uExplode: { value: 0 },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(pGeo, particleMat);
    scene.add(particleSystem);

    // Subtle wireframe orbital guide tracks
    const trackTilts = [0.32, -0.44, 0.18];
    const guideTracks: THREE.LineLoop[] = [];
    ringRadii.forEach((r, idx) => {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s < 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      const line = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({
          color: idx === 0 ? 0x2ef2d0 : idx === 1 ? 0x4c7dff : 0x8a7cff,
          transparent: true,
          opacity: 0.22,
        }),
      );
      line.rotation.x = trackTilts[idx];
      guideTracks.push(line);
      scene.add(line);
    });

    // 3. 8 Orbiting Glass Satellite Orbs (one per DRPulse 360 catalog module)
    const satellites: Array<{
      id: string;
      ringIndex: number;
      radius: number;
      baseAngle: number;
      tilt: number;
      mesh: THREE.Mesh;
    }> = [];

    const satGeo = new THREE.SphereGeometry(0.145, 24, 24);
    SOFTWARE_PRODUCTS.forEach((product, idx) => {
      const ringIndex = idx % 3;
      const radius = ringRadii[ringIndex];
      const baseAngle = (idx / SOFTWARE_PRODUCTS.length) * Math.PI * 2;

      const mat = isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: product.featured ? 0x2ef2d0 : 0x4c7dff,
            emissive: product.featured ? 0x0b5247 : 0x162b66,
            emissiveIntensity: 0.75,
            roughness: 0.2,
            metalness: 0.6,
          })
        : new THREE.MeshPhysicalMaterial({
            color: product.featured ? 0x2ef2d0 : 0x4c7dff,
            emissive: product.featured ? 0x083b34 : 0x122252,
            emissiveIntensity: 0.55,
            roughness: 0.12,
            metalness: 0.25,
            transmission: 0.55,
            thickness: 0.5,
            ior: 1.45,
          });

      const mesh = new THREE.Mesh(satGeo, mat);
      mesh.userData = { productId: product.id };
      scene.add(mesh);

      satellites.push({
        id: product.id,
        ringIndex,
        radius,
        baseAngle,
        tilt: trackTilts[ringIndex],
        mesh,
      });
    });

    const getSatellitePosition = (
      sat: (typeof satellites)[number],
      orbitClock: number,
      explodeAmt: number,
    ) => {
      const speed = sat.ringIndex === 0 ? 0.24 : sat.ringIndex === 1 ? -0.19 : 0.15;
      const angle = orbitClock * speed + sat.baseAngle;
      const r = sat.radius * (1 + explodeAmt * 0.34);
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const ct = Math.cos(sat.tilt);
      const st = Math.sin(sat.tilt);
      return new THREE.Vector3(x, -z * st, z * ct);
    };

    runtimeRef.current.focusSatellite = (id: string) => {
      setSelectedId(id);
      runtimeRef.current.selectedId = id;
      const found = satellites.find((s) => s.id === id);
      if (!found) return;
      const pos = found.mesh.position.clone();
      const dir = pos.clone().normalize();
      runtimeRef.current.desiredCamPos.copy(pos).addScaledVector(dir, 2.6).add(new THREE.Vector3(0, 0.9, 0));
      runtimeRef.current.desiredTarget.copy(pos).multiplyScalar(0.38);
      runtimeRef.current.camAnimating = true;
    };

    // Pointer raycasting & parallax
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(
        satellites.map((s) => s.mesh),
        false,
      );
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.productId as string;
        if (runtimeRef.current.hoveredId !== hitId) {
          runtimeRef.current.hoveredId = hitId;
          setHoveredProductId(hitId);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (runtimeRef.current.hoveredId !== null) {
          runtimeRef.current.hoveredId = null;
          setHoveredProductId(null);
        }
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerClick = () => {
      if (runtimeRef.current.hoveredId) {
        runtimeRef.current.focusSatellite(runtimeRef.current.hoveredId);
      }
    };

    const onPointerLeave = () => {
      runtimeRef.current.hoveredId = null;
      setHoveredProductId(null);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onPointerClick);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const onControlStart = () => {
      runtimeRef.current.camAnimating = false;
    };
    controls.addEventListener('start', onControlStart);

    // Visibility / IntersectionObserver gating
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(outer);

    let disposed = false;
    let frameId = 0;
    let simClock = 0;
    let coreClock = 0;
    let lastTime = performance.now();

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
        const st = runtimeRef.current;
        const speedMult = reducedMotion ? 0.15 : 1;

        coreClock += dt * speedMult;
        coreMat.uniforms.uTime.value = coreClock;

        if (!st.paused && !st.hoveredId) {
          simClock += dt * speedMult;
        }

        st.explodeBlend = THREE.MathUtils.damp(
          st.explodeBlend,
          st.exploded ? 1 : 0,
          6,
          dt,
        );
        particleMat.uniforms.uTime.value = simClock;
        particleMat.uniforms.uExplode.value = st.explodeBlend;

        haloRing.rotation.z = coreClock * 0.25;
        guideTracks.forEach((line, idx) => {
          const s = 1 + st.explodeBlend * 0.34;
          line.scale.setScalar(s);
          line.rotation.y = simClock * (idx === 0 ? 0.24 : idx === 1 ? -0.19 : 0.15);
        });

        satellites.forEach((sat) => {
          const pos = getSatellitePosition(sat, simClock, st.explodeBlend);
          sat.mesh.position.copy(pos);
          const isFocus = sat.id === st.hoveredId || sat.id === st.selectedId;
          const targetScale = isFocus ? 1.48 : 1.0;
          sat.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
        });

        if (st.camAnimating) {
          camera.position.lerp(st.desiredCamPos, 1 - Math.exp(-5 * dt));
          controls.target.lerp(st.desiredTarget, 1 - Math.exp(-5 * dt));
          if (camera.position.distanceTo(st.desiredCamPos) < 0.04) {
            st.camAnimating = false;
          }
        }

        controls.update();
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

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    frameId = requestAnimationFrame(loop);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(outer);
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onPointerClick);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      envTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeProduct =
    SOFTWARE_PRODUCTS.find((p) => p.id === (hoveredProductId || selectedId)) ??
    SOFTWARE_PRODUCTS[0];

  if (webglFailed) {
    return (
      <div className="flex h-full min-h-[430px] flex-col items-center justify-center rounded-2xl border border-[var(--line-strong)] bg-[var(--abyss)] p-8 text-center">
        <p className="font-display text-lg font-semibold text-[var(--text-hi)]">
          DRPulse 360 Orbital Broadcast Core
        </p>
        <p className="mt-2 max-w-md text-xs text-[var(--text-lo)]">
          3D signal rings span all 8 DRPulse 360 live modules across intake, AI localization, SRT delivery, and EBox playout.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="pulse-core-3d"
      className="relative h-full min-h-[440px] w-full overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[#04060D]"
    >
      <div ref={mountRef} className="h-full min-h-[440px] w-full" />

      {/* Solid Over-WebGL Node Readout (zero backdrop-filter over active WebGL canvas) */}
      <div className="liquid-glass-solid pointer-events-auto absolute left-3.5 top-3.5 z-10 max-w-[300px] rounded-xl px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--pulse)]">
            {hoveredProductId ? 'SATELLITE LOCK · HOVER PAUSED' : 'ORBITAL NODE'}
          </span>
          <span className="font-mono text-[10px] text-[var(--ember)]">LIVE</span>
        </div>
        <div className="mt-1 truncate font-display text-sm font-semibold text-[#EEF2FF]">
          {activeProduct.index} · {activeProduct.name}
        </div>
        <div className="mt-0.5 truncate text-[11px] text-[#8E97B5]">
          {activeProduct.metrics[0]?.value} {activeProduct.metrics[0]?.label}
        </div>
        {onSelectProductById && (
          <button
            type="button"
            onClick={() => onSelectProductById(activeProduct.id)}
            className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--pulse)] hover:underline"
          >
            <span>Inspect {activeProduct.name}</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Collapsible Solid Control Dock (zero backdrop-filter over canvas) */}
      <div className="absolute bottom-3 left-1/2 z-10 flex w-[min(95%,560px)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="liquid-glass-solid inline-flex items-center gap-1.5 rounded-t-lg border-b-0 px-3 py-1 font-mono text-[11px] text-[#EEF2FF]"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{dockOpen ? 'Hide Orbital Controls' : 'Show Orbital Controls'}</span>
        </button>

        {dockOpen && (
          <div className="liquid-glass-solid w-full rounded-xl p-2.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {SOFTWARE_PRODUCTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => runtimeRef.current.focusSatellite(p.id)}
                    aria-label={`Focus satellite ${p.index} ${p.name}`}
                    className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                      selectedId === p.id
                        ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                        : 'text-[#8E97B5] hover:bg-white/10 hover:text-[#EEF2FF]'
                    }`}
                  >
                    {p.index}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume orbit' : 'Pause orbit'}
                  className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 font-mono text-[11px] text-[#EEF2FF] hover:bg-white/10"
                >
                  {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  <span>{paused ? 'Resume' : 'Pause'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExploded((e) => !e)}
                  aria-pressed={exploded}
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] ${
                    exploded
                      ? 'border-[var(--pulse)] bg-[var(--pulse)]/20 text-[var(--pulse)]'
                      : 'border-white/15 text-[#EEF2FF] hover:bg-white/10'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>{exploded ? 'Compact Rings' : 'Expand Rings'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExploded(false);
                    setPaused(false);
                    runtimeRef.current.desiredCamPos.set(0.4, 2.25, 5.4);
                    runtimeRef.current.desiredTarget.set(0, 0, 0);
                    runtimeRef.current.camAnimating = true;
                  }}
                  aria-label="Reset camera"
                  className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2 py-1 font-mono text-[11px] text-[#EEF2FF] hover:bg-white/10"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
