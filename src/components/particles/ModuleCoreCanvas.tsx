import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, disposeObject3D } from '../three/webglSupport';
import { MathFormationKind, generateMathFormation } from '../../particles/formations';
import { SHARED_MORPH_GLSL, useParticleDirector } from '../../particles/ParticleDirector';
import { hash01 } from '../../particles/tokens';

interface ModuleCoreCanvasProps {
  activeIndex: number;
  activeModuleName: string;
}

const MODULE_PATTERNS: MathFormationKind[] = [
  'waveform',
  'grid',
  'mesh',
  'rings',
  'helix',
  'lattice',
  'matrix',
  'orbit',
];

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uBlend;
  uniform float uTime;
  uniform float uPulseT;     // 0..1 repeating ~2s data pulse travelling along active cluster -> core
  uniform float uRippleT;    // 0..1 outward ripple when switching modules
  uniform vec3 uActiveNode;  // world position of active orbiting node cluster
  uniform float uReducedMotion;
  uniform float uPointSize;

  attribute vec3 aTarget;
  attribute vec4 aMeta; // x: role (0=core, 1=cluster, 2=stream), y: clusterIdx, z: stagger, w: seed

  varying vec3 vColor;
  varying float vAlpha;

  ${SHARED_MORPH_GLSL}

  void main() {
    float role = aMeta.x;
    float clusterIdx = aMeta.y;
    float stagger = aMeta.z;
    float seed = aMeta.w;

    vec3 pos = position;
    vec3 colWhite = vec3(0.937, 0.925, 0.902);
    vec3 colTeal  = vec3(0.180, 0.949, 0.753);
    vec3 color = colWhite;
    float alpha = 0.72;
    float sizeScale = 1.0;

    if (role < 0.5) {
      // Core particles smoothly morph between previous and active module patterns
      float t = particleMorphProgress(uBlend, stagger);
      t = mix(t, step(0.5, uBlend), uReducedMotion);
      pos = mix(position, aTarget, t);

      float mid = sin(t * 3.14159265) * (1.0 - uReducedMotion);
      pos += particleCurl3(pos, uTime) * 0.16 * mid;

      // Outward ripple from active cluster connection point on module switch
      if (uRippleT > 0.001 && uRippleT < 0.999 && uReducedMotion < 0.5) {
        float dist = distance(pos, uActiveNode * 0.55);
        float waveFront = uRippleT * 1.95;
        float band = exp(-pow((dist - waveFront) * 5.0, 2.0)) * (1.0 - uRippleT);
        pos += normalize(pos + vec3(0.001)) * band * 0.14;
        color = mix(color, colTeal, band * 0.85);
        alpha += band * 0.25;
      }

      color = mix(color, colTeal, clamp(seed * 0.28 + mid * 0.4, 0.0, 0.6));
      alpha += mid * 0.22;
    } else if (role < 1.5) {
      // Eight orbiting node clusters around the core
      float angle = (clusterIdx / 8.0) * 6.2831853 + uTime * 0.12 * (1.0 - uReducedMotion);
      float tilt = sin(clusterIdx * 1.3) * 0.45;
      vec3 center = vec3(cos(angle) * 1.48, tilt, sin(angle) * 1.48);
      pos = center + position * 0.18;

      float activeDist = distance(center, uActiveNode);
      float isActive = 1.0 - smoothstep(0.15, 0.65, activeDist);
      color = mix(colWhite, colTeal, isActive);
      alpha = mix(0.42, 0.95, isActive);
      sizeScale = mix(0.85, 1.35, isActive);
    } else {
      // Data-pulse stream travelling from active cluster into the core every ~2s
      float localP = fract(uPulseT - seed * 0.35);
      vec3 p0 = uActiveNode;
      vec3 p1 = normalize(uActiveNode + vec3(0.001)) * 0.35;
      vec3 arch = vec3(0.0, sin(localP * 3.14159265) * 0.24, 0.0);
      pos = mix(p0, p1, localP) + arch + position * 0.05;
      color = colTeal;
      alpha = sin(localP * 3.14159265) * 0.92 * (1.0 - uReducedMotion);
      sizeScale = 1.15;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(uPointSize * sizeScale * (3.6 / max(-mvPos.z, 1.0)), 1.5, 4.5);
    vColor = color;
    vAlpha = alpha;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.1, d) * vAlpha);
  }
`;

export function ModuleCoreCanvas({ activeIndex, activeModuleName }: ModuleCoreCanvasProps) {
  const { effectsDisabled, degradeTier, registerFormation, unregisterFormation } =
    useParticleDirector();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const safeIdx = ((activeIndex % 8) + 8) % 8;
  const activeIdxRef = useRef(safeIdx);
  const switchTriggerRef = useRef<{ prevIdx: number; switchAt: number }>({
    prevIdx: safeIdx,
    switchAt: -10,
  });

  useEffect(() => {
    if (activeIdxRef.current !== safeIdx) {
      switchTriggerRef.current = {
        prevIdx: activeIdxRef.current,
        switchAt: performance.now(),
      };
      activeIdxRef.current = safeIdx;
    }
  }, [safeIdx]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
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

    renderer.setClearColor(0x141414, 1);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    const w0 = container.clientWidth || 440;
    const h0 = container.clientHeight || 200;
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
    const camera = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 30);
    camera.position.set(0, 0.45, 4.15);
    camera.lookAt(0, 0, 0);

    const isMobile = window.innerWidth < 768;
    const scale = degradeTier === 1 ? 0.5 : 1;
    const coreCount = Math.round((isMobile ? 600 : 1500) * scale);
    const clusterCount = Math.round((isMobile ? 240 : 480) * scale);
    const streamCount = Math.round((isMobile ? 40 : 96) * scale);
    const totalCount = coreCount + clusterCount + streamCount;

    registerFormation('ModuleCoreCanvas:core', totalCount);

    // Pre-compute the 8 module pattern buffers ONCE
    const patternBuffers = MODULE_PATTERNS.map((kind) =>
      generateMathFormation(kind, coreCount, 0.86),
    );

    const positions = new Float32Array(totalCount * 3);
    const targets = new Float32Array(totalCount * 3);
    const meta = new Float32Array(totalCount * 4);

    // Populate core slots
    positions.set(patternBuffers[safeIdx], 0);
    targets.set(patternBuffers[safeIdx], 0);
    for (let i = 0; i < coreCount; i++) {
      meta[i * 4] = 0; // role=core
      meta[i * 4 + 1] = 0;
      meta[i * 4 + 2] = hash01(i, 1.9) * 0.35; // stagger
      meta[i * 4 + 3] = hash01(i, 4.7);
    }

    // Populate 8 orbiting node cluster slots
    for (let i = 0; i < clusterCount; i++) {
      const slot = coreCount + i;
      const cluster = i % 8;
      const phi = Math.acos(1 - 2 * hash01(i, 2.3));
      const theta = hash01(i, 5.1) * Math.PI * 2;
      const r = Math.cbrt(hash01(i, 7.7));
      positions[slot * 3] = Math.sin(phi) * Math.cos(theta) * r;
      positions[slot * 3 + 1] = Math.cos(phi) * r;
      positions[slot * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
      meta[slot * 4] = 1; // role=cluster
      meta[slot * 4 + 1] = cluster;
      meta[slot * 4 + 2] = 0;
      meta[slot * 4 + 3] = hash01(i, 9.3);
    }

    // Populate data-pulse stream slots
    for (let i = 0; i < streamCount; i++) {
      const slot = coreCount + clusterCount + i;
      positions[slot * 3] = (hash01(i, 1.1) - 0.5) * 2;
      positions[slot * 3 + 1] = (hash01(i, 2.1) - 0.5) * 2;
      positions[slot * 3 + 2] = (hash01(i, 3.1) - 0.5) * 2;
      meta[slot * 4] = 2; // role=stream
      meta[slot * 4 + 1] = 0;
      meta[slot * 4 + 2] = 0;
      meta[slot * 4 + 3] = i / Math.max(1, streamCount);
    }

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    const targetAttr = new THREE.BufferAttribute(targets, 3);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('aTarget', targetAttr);
    geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uBlend: { value: 1 },
        uTime: { value: 0 },
        uPulseT: { value: 0 },
        uRippleT: { value: 1 },
        uActiveNode: { value: new THREE.Vector3(1.48, 0, 0) },
        uReducedMotion: { value: effectsDisabled ? 1 : 0 },
        uPointSize: { value: isMobile ? 2.4 : 2.2 },
      },
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    let lastAppliedIdx = safeIdx;
    let morphBlend = 1;
    let clock = 0;
    let disposed = false;
    let isVisible = true;
    let frameId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      if (disposed) return;
      if (!isVisible || document.hidden) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.05);
      lastNow = now;
      clock += dt;

      const desiredIdx = activeIdxRef.current;
      if (desiredIdx !== lastAppliedIdx) {
        // Swap previous -> current smoothly over 750ms
        posAttr.array.set(patternBuffers[lastAppliedIdx], 0);
        targetAttr.array.set(patternBuffers[desiredIdx], 0);
        posAttr.needsUpdate = true;
        targetAttr.needsUpdate = true;
        lastAppliedIdx = desiredIdx;
        morphBlend = 0;
      }

      if (morphBlend < 1) {
        morphBlend = Math.min(1, morphBlend + dt / 0.75);
      }

      const rippleElapsed = (now - switchTriggerRef.current.switchAt) / 750;
      const rippleT = rippleElapsed >= 0 && rippleElapsed <= 1 ? rippleElapsed : 1;

      const angle =
        (desiredIdx / 8) * Math.PI * 2 +
        clock * 0.12 * (effectsDisabled ? 0 : 1);
      const tilt = Math.sin(desiredIdx * 1.3) * 0.45;
      mat.uniforms.uActiveNode.value.set(
        Math.cos(angle) * 1.48,
        tilt,
        Math.sin(angle) * 1.48,
      );

      mat.uniforms.uBlend.value = effectsDisabled ? 1 : morphBlend;
      mat.uniforms.uTime.value = clock;
      mat.uniforms.uPulseT.value = (clock * 0.5) % 1; // 2s periodic data pulse
      mat.uniforms.uRippleT.value = rippleT;
      mat.uniforms.uReducedMotion.value = effectsDisabled ? 1 : 0;

      points.rotation.y = effectsDisabled ? 0 : Math.sin(clock * 0.25) * 0.15;
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        frameId = window.setTimeout(() => {
          if (!disposed) frameId = requestAnimationFrame(tick);
        }, 85);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 200;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    if (!isSoftwareGl) renderer.compile(scene, camera);
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      unregisterFormation('ModuleCoreCanvas:core');
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [degradeTier, effectsDisabled, registerFormation, unregisterFormation]);

  return (
    <div className="card-surface-dark relative mt-[var(--space-24)] overflow-hidden bg-[var(--ink)]">
      <div className="type-mono flex items-center justify-between gap-[var(--space-12)] border-b border-[var(--line-dark)] px-[var(--space-16)] py-[var(--space-8)]">
        <span className="shrink-0 text-[var(--accent)]">CORE · 8 MODULE CLUSTERS</span>
        <span className="truncate text-[var(--text-on-dark-muted)]">{activeModuleName}</span>
      </div>
      {webglFailed ? (
        <div className="type-mono flex h-[180px] items-center justify-center px-[var(--space-16)] text-center text-[var(--text-on-dark-muted)]">
          CORE TOPOLOGY · {activeModuleName}
        </div>
      ) : (
        <div ref={mountRef} aria-hidden="true" className="h-[180px] w-full" />
      )}
    </div>
  );
}
