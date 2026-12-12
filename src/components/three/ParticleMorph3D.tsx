import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

interface ParticleMorph3DProps {
  stageIndex: number;
  stageTitle: string;
  stageProtocol: string;
}

const MORPH_VERTEX_SHADER = /* glsl */ `
  uniform float uBlend;
  uniform float uTime;
  uniform float uPointSize;
  attribute vec3 aTarget;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float t = smoothstep(0.0, 1.0, uBlend);
    vec3 pos = mix(position, aTarget, t);

    pos.y += sin(uTime * 1.4 + aSeed * 12.0) * 0.03;
    pos.x += cos(uTime * 1.1 + aSeed * 9.0) * 0.015;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(uPointSize * (4.0 / max(-mvPos.z, 1.0)), 1.6, 5.2);
    vColor = aColor;
    vAlpha = 0.65 + 0.3 * sin(uTime * 1.8 + aSeed * 16.0);
  }
`;

const MORPH_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function buildStageGeometryPositions(count: number): Float32Array[] {
  const shapes: Float32Array[] = Array.from({ length: 5 }, () => new Float32Array(count * 3));

  for (let i = 0; i < count; i++) {
    const u = i / count;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    // Shape 0: Core Intake Sphere
    const r0 = 1.25 + ((i % 7) - 3) * 0.03;
    shapes[0][i * 3] = Math.sin(phi) * Math.cos(theta) * r0;
    shapes[0][i * 3 + 1] = Math.cos(phi) * r0;
    shapes[0][i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r0;

    // Shape 1: Subtitle Sine Waveform Ribbon
    const x1 = (u - 0.5) * 3.8;
    const band = ((i % 5) - 2) * 0.14;
    const y1 = Math.sin(x1 * 2.6) * 0.68 + Math.cos(x1 * 6.0) * 0.14 + band;
    const z1 = Math.cos(x1 * 2.1) * 0.45 + ((i % 3) - 1) * 0.08;
    shapes[1][i * 3] = x1;
    shapes[1][i * 3 + 1] = y1;
    shapes[1][i * 3 + 2] = z1;

    // Shape 2: Vertical Audio Stem Bars (Music Replacement / Inprinting)
    const barIndex = i % 16;
    const barX = ((barIndex - 7.5) / 7.5) * 1.7;
    const barAmp = 0.45 + Math.abs(Math.sin(barIndex * 0.9)) * 1.15;
    const barY = (((i * 37) % 100) / 100 - 0.5) * barAmp * 2.0;
    const barZ = (((i % 32) / 32) - 0.5) * 0.4;
    shapes[2][i * 3] = barX + (((i * 13) % 10) / 10 - 0.5) * 0.06;
    shapes[2][i * 3 + 1] = barY;
    shapes[2][i * 3 + 2] = barZ;

    // Shape 3: Dotted Globe with Orbital Ring (SRT Delivery)
    if (i % 5 === 0) {
      const ringA = u * Math.PI * 2 * 3.0;
      const rr = 1.72;
      shapes[3][i * 3] = Math.cos(ringA) * rr;
      shapes[3][i * 3 + 1] = Math.sin(ringA) * 0.42;
      shapes[3][i * 3 + 2] = Math.sin(ringA) * rr;
    } else {
      const r3 = 1.32;
      shapes[3][i * 3] = Math.sin(phi) * Math.cos(theta) * r3;
      shapes[3][i * 3 + 1] = Math.cos(phi) * r3;
      shapes[3][i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r3;
    }

    // Shape 4: d-Kagaz Tablet Wireframe Silhouette
    const edgeSeg = i % 6;
    const w = 1.35;
    const h = 1.75;
    const frac = ((i * 29) % 100) / 100 - 0.5;
    let tx = 0;
    let ty = 0;
    const tz = ((((i * 17) % 100) / 100) - 0.5) * 0.08;
    if (edgeSeg === 0) {
      tx = frac * w;
      ty = h * 0.5;
    } else if (edgeSeg === 1) {
      tx = frac * w;
      ty = -h * 0.5;
    } else if (edgeSeg === 2) {
      tx = -w * 0.5;
      ty = frac * h;
    } else if (edgeSeg === 3) {
      tx = w * 0.5;
      ty = frac * h;
    } else {
      const row = (i % 7) - 3;
      tx = frac * (w * 0.78);
      ty = row * 0.2;
    }
    shapes[4][i * 3] = tx;
    shapes[4][i * 3 + 1] = ty;
    shapes[4][i * 3 + 2] = tz;
  }

  return shapes;
}

const SHAPE_NAMES = [
  'Core Signal Sphere',
  'Subtitle Waveform Ribbon',
  'Isolated Audio Stem Array',
  'Global SRT Distribution Globe',
  'd-Kagaz E-Note Silhouette',
];

export function ParticleMorph3D({
  stageIndex,
  stageTitle,
  stageProtocol,
}: ParticleMorph3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stageRef = useRef({
    targetIndex: stageIndex % 5,
    triggerMorph: (_nextIdx: number) => {},
  });

  useEffect(() => {
    const safeIdx = ((stageIndex % 5) + 5) % 5;
    stageRef.current.targetIndex = safeIdx;
    stageRef.current.triggerMorph(safeIdx);
  }, [stageIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 300;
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
    scene.background = new THREE.Color(0x141414);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0.25, 4.4);

    const count = isSoftwareGl ? 1200 : isMobile ? 1800 : 5000;
    const shapeBuffers = buildStageGeometryPositions(count);

    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const cBone = new THREE.Color(0xefece6);
    const cMuted = new THREE.Color(0x9a9791);
    const cTeal = new THREE.Color(0x2ef2c0);

    for (let i = 0; i < count; i++) {
      seeds[i] = ((i * 73) % 1000) / 1000;
      const isHighlight = i % 14 === 0;
      const col = isHighlight
        ? cTeal
        : new THREE.Color().lerpColors(cBone, cMuted, (i % 100) / 100);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const initialIdx = stageRef.current.targetIndex;
    const fromArr = new Float32Array(shapeBuffers[initialIdx]);
    const toArr = new Float32Array(shapeBuffers[initialIdx]);

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(fromArr, 3);
    const targetAttr = new THREE.BufferAttribute(toArr, 3);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('aTarget', targetAttr);
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uBlend: { value: 1 },
        uTime: { value: 0 },
        uPointSize: { value: isSoftwareGl ? 3.5 : 3.0 },
      },
      vertexShader: MORPH_VERTEX_SHADER,
      fragmentShader: MORPH_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let blend = 1;
    let activeFromIdx = initialIdx;

    stageRef.current.triggerMorph = (nextIdx: number) => {
      if (nextIdx === activeFromIdx && blend >= 0.99) return;
      const currentPos = posAttr.array as Float32Array;
      const currentTarget = targetAttr.array as Float32Array;

      if (reduced) {
        currentPos.set(shapeBuffers[nextIdx]);
        currentTarget.set(shapeBuffers[nextIdx]);
        posAttr.needsUpdate = true;
        targetAttr.needsUpdate = true;
        blend = 1;
        mat.uniforms.uBlend.value = 1;
        activeFromIdx = nextIdx;
        renderer.render(scene, camera);
        return;
      }

      const t = blend * blend * (3 - 2 * blend);
      for (let i = 0; i < currentPos.length; i++) {
        currentPos[i] = currentPos[i] + (currentTarget[i] - currentPos[i]) * t;
      }
      posAttr.needsUpdate = true;

      currentTarget.set(shapeBuffers[nextIdx]);
      targetAttr.needsUpdate = true;
      blend = 0;
      activeFromIdx = nextIdx;
    };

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
        clock += dt;
        mat.uniforms.uTime.value = clock;
        if (blend < 1) {
          blend = Math.min(1, blend + dt * 1.9);
          mat.uniforms.uBlend.value = blend;
        }
        points.rotation.y = Math.sin(clock * 0.35) * 0.32;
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
    renderer.render(scene, camera);
    if (!reduced) {
      frameId = requestAnimationFrame(loop);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reduced) renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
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
      <div className="flex h-full min-h-[300px] items-center justify-center rounded-[2px] border border-[#EFECE6]/15 bg-[#141414] p-6 text-center font-mono text-xs uppercase tracking-[0.06em] text-[#EFECE6]/65">
        {SHAPE_NAMES[stageIndex % 5]} · {stageTitle}
      </div>
    );
  }

  return (
    <div
      data-testid="particle-morph-3d"
      className="relative h-full min-h-[310px] w-full overflow-hidden rounded-[2px] border border-[#EFECE6]/15 bg-[#141414]"
    >
      <div ref={mountRef} className="h-full min-h-[310px] w-full" />

      <div className="pointer-events-none absolute left-3.5 top-3.5 rounded-[2px] border border-[#EFECE6]/15 bg-[#141414]/92 px-3 py-2">
        <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#2EF2C0]">
          SIGNAL MORPH · {SHAPE_NAMES[stageIndex % 5]}
        </div>
        <div className="mt-0.5 text-xs font-medium text-[#EFECE6]">
          {stageTitle} · {stageProtocol}
        </div>
      </div>
    </div>
  );
}
