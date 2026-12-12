import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';
import {
  createRadialShadowTexture,
  createRoundedRectShape,
  detectSoftwareWebGL,
  disposeObject3D,
} from './webglSupport';

type FinishPreset = 'obsidian' | 'titanium' | 'cobalt';
type CameraPreset = 'orbit' | 'ebox' | 'exploded' | 'mesh';

interface NodeMetadata {
  id: string;
  productId: string;
  label: string;
  detail: string;
}

const ORBITAL_NODES: NodeMetadata[] = [
  {
    id: 'subtitles',
    productId: 'subtitle-management',
    label: 'Subtitle Pipeline',
    detail: '100+ subtitlers · 20+ formats · 50K+ hrs',
  },
  {
    id: 'inprinting',
    productId: 'inprinting',
    label: 'AI Inprinting Node',
    detail: '20+ global GPU nodes · regional reconstruction',
  },
  {
    id: 'srt',
    productId: 'srt-delivery',
    label: 'SRT Affiliate Mesh',
    detail: '12+ live channels · 2,000+ points · 99.999% uptime',
  },
  {
    id: 'ebox',
    productId: 'localised-revenue',
    label: 'EBox Edge Core',
    detail: '3-in-1 watermarking, local ads & contextual playout',
  },
];

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  orbit: { pos: [5.6, 3.8, 6.0], target: [0, -0.25, 0] },
  ebox: { pos: [3.3, 1.9, 4.0], target: [0, -0.15, 0] },
  exploded: { pos: [5.1, 4.0, 5.5], target: [0, 0.1, 0] },
  mesh: { pos: [0.2, 5.8, 4.8], target: [0, -0.15, 0] },
};

interface BroadcastCore3DProps {
  onSelectProductById?: (productId: string) => void;
}

export function BroadcastCore3D({ onSelectProductById }: BroadcastCore3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explode, setExplode] = useState(0);
  const [finish, setFinish] = useState<FinishPreset>('obsidian');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit');
  const [dockOpen, setDockOpen] = useState(true);
  const [activeNode, setActiveNode] = useState<NodeMetadata>(ORBITAL_NODES[3]);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    targetExplode: 0,
    currentExplode: 0,
    finish: 'obsidian' as FinishPreset,
    desiredCamPos: new THREE.Vector3(...CAMERA_PRESETS.orbit.pos),
    desiredTarget: new THREE.Vector3(...CAMERA_PRESETS.orbit.target),
    camAnimating: false,
    requestRender: () => {},
  });

  useEffect(() => {
    stateRef.current.targetExplode = explode;
    stateRef.current.requestRender();
  }, [explode]);

  useEffect(() => {
    stateRef.current.finish = finish;
    stateRef.current.requestRender();
  }, [finish]);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'exploded') {
      setExplode(0.85);
    } else if (explode > 0 && preset === 'orbit') {
      setExplode(0);
    }
    const cfg = CAMERA_PRESETS[preset];
    stateRef.current.desiredCamPos.set(...cfg.pos);
    stateRef.current.desiredTarget.set(...cfg.target);
    stateRef.current.camAnimating = true;
    stateRef.current.requestRender();
  };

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

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090c12);
    scene.fog = new THREE.FogExp2(0x090c12, 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.orbit.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(...CAMERA_PRESETS.orbit.target);

    // 3-Point Warm/Cool Studio Lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.1);
    keyLight.position.set(5, 7.5, 4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 1.45);
    rimLight.position.set(-5, 3.5, -4.5);
    scene.add(rimLight);

    // Subtle ground grid + contact shadow disc
    const grid = new THREE.GridHelper(16, 24, 0x1e3a8a, 0x161d2b);
    grid.position.y = -0.58;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    for (const gm of gridMats) {
      gm.polygonOffset = true;
      gm.polygonOffsetFactor = 1;
      gm.polygonOffsetUnits = 1;
      gm.transparent = true;
      gm.opacity = 0.45;
    }
    scene.add(grid);

    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 40),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.56;
    scene.add(shadowPlane);

    // Composite 8-Part EBox Edge Core + Broadcast Orbital Assembly
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const chassisMat = new THREE.MeshPhysicalMaterial({
      color: 0x262f3d,
      metalness: 0.85,
      roughness: 0.28,
      clearcoat: 0.3,
      clearcoatRoughness: 0.35,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.45,
      roughness: 0.65,
    });

    const corePrismMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.85,
      metalness: 0.1,
      roughness: 0.12,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.78 : 1,
      ior: 1.5,
      thickness: 0.6,
    });

    // Part 1: Lower Machined Chassis Plate
    const baseShape = createRoundedRectShape(2.4, 2.0, 0.18);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, accentMat);
    baseMesh.position.y = -0.42;
    baseMesh.receiveShadow = !isSoftwareGl;
    baseMesh.castShadow = !isSoftwareGl;
    rootGroup.add(baseMesh);

    // Part 2: Internal AI PCB Board
    const pcbGeo = new THREE.BoxGeometry(2.05, 0.06, 1.65);
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.25,
      roughness: 0.72,
    });
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.position.y = -0.14;
    rootGroup.add(pcbMesh);

    // Part 3: Instanced Machined Cooling Fins (18 fins)
    const finGeo = new THREE.BoxGeometry(0.05, 0.28, 1.45);
    const finMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.9,
      roughness: 0.22,
    });
    const finCount = 18;
    const finsInstanced = new THREE.InstancedMesh(finGeo, finMat, finCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < finCount; i++) {
      const x = -0.85 + (i / (finCount - 1)) * 1.7;
      dummy.position.set(x, 0.06, 0);
      dummy.updateMatrix();
      finsInstanced.setMatrixAt(i, dummy.matrix);
    }
    finsInstanced.computeBoundingSphere();
    rootGroup.add(finsInstanced);

    // Part 4: Central Sapphire Watermarking / AI Core Prism
    const prismGeo = new THREE.OctahedronGeometry(0.32, 0);
    const prismMesh = new THREE.Mesh(prismGeo, corePrismMat);
    prismMesh.position.y = 0.24;
    prismMesh.userData = { nodeIndex: 3 };
    prismMesh.layers.enable(1);
    rootGroup.add(prismMesh);

    // Part 5: Upper Beveled Anodized Cover
    const topShape = createRoundedRectShape(2.42, 2.02, 0.18);
    const topGeo = new THREE.ExtrudeGeometry(topShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    topGeo.rotateX(-Math.PI / 2);
    const topCover = new THREE.Mesh(topGeo, chassisMat);
    topCover.position.y = 0.18;
    topCover.castShadow = !isSoftwareGl;
    rootGroup.add(topCover);

    // Part 6: Front Recessed I/O Ports (RJ45 & SFP+ cages)
    const portGroup = new THREE.Group();
    const portMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 });
    for (let p = 0; p < 3; p++) {
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), portMat);
      port.position.set(-0.45 + p * 0.45, -0.18, 1.02);
      portGroup.add(port);
    }
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.24, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
    );
    ledStrip.position.set(0, 0.05, 1.04);
    portGroup.add(ledStrip);
    rootGroup.add(portGroup);

    // Part 7: 3 Orbital Broadcast Signal Rings + Interactive Node Satellites
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 0.2;
    rootGroup.add(orbitGroup);

    const ringSpecs = [
      { radius: 2.15, tube: 0.018, tiltX: 0.42, tiltZ: 0.18, color: 0x3b82f6 },
      { radius: 2.55, tube: 0.014, tiltX: -0.35, tiltZ: 0.48, color: 0x64748b },
      { radius: 2.95, tube: 0.012, tiltX: 0.18, tiltZ: -0.45, color: 0x93c5fd },
    ];

    const satelliteMeshes: THREE.Mesh[] = [];
    const ringGroups: THREE.Group[] = [];

    ringSpecs.forEach((spec, idx) => {
      const rg = new THREE.Group();
      rg.rotation.set(spec.tiltX, idx * 0.7, spec.tiltZ);
      const ringGeo = new THREE.TorusGeometry(spec.radius, spec.tube, 14, 72);
      ringGeo.rotateX(Math.PI / 2);
      const ringMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        metalness: 0.7,
        roughness: 0.25,
      });
      rg.add(new THREE.Mesh(ringGeo, ringMat));

      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 18, 18),
        new THREE.MeshStandardMaterial({
          color: idx === 0 ? 0x60a5fa : 0xe2e8f0,
          emissive: idx === 0 ? 0x2563eb : 0x1e293b,
          emissiveIntensity: 0.7,
          metalness: 0.4,
          roughness: 0.2,
        }),
      );
      sat.position.set(spec.radius, 0, 0);
      sat.userData = { nodeIndex: idx };
      sat.layers.enable(1);
      rg.add(sat);
      satelliteMeshes.push(sat);
      ringGroups.push(rg);
      orbitGroup.add(rg);
    });

    const interactables = [...satelliteMeshes, prismMesh];
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();

    const handlePointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.nodeIndex as number;
        if (ORBITAL_NODES[idx]) {
          setActiveNode(ORBITAL_NODES[idx]);
          stateRef.current.requestRender();
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const onControlsStart = () => {
      stateRef.current.camAnimating = false;
    };
    controls.addEventListener('start', onControlsStart);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        renderDirty = false;

        const st = stateRef.current;

        // Apply finish material color smoothly
        if (st.finish === 'obsidian') {
          chassisMat.color.setHex(0x262f3d);
          chassisMat.roughness = 0.28;
        } else if (st.finish === 'titanium') {
          chassisMat.color.setHex(0x94a3b8);
          chassisMat.roughness = 0.2;
        } else {
          chassisMat.color.setHex(0x1e3a8a);
          chassisMat.roughness = 0.25;
        }

        // Exponential damping for exploded view
        st.currentExplode = THREE.MathUtils.damp(st.currentExplode, st.targetExplode, 7, delta);
        const e = st.currentExplode;
        topCover.position.y = 0.18 + e * 1.15;
        prismMesh.position.y = 0.24 + e * 0.65;
        finsInstanced.position.y = e * 0.35;
        pcbMesh.position.y = -0.14 + e * 0.12;
        orbitGroup.scale.setScalar(1 + e * 0.22);

        if (st.camAnimating) {
          camera.position.lerp(st.desiredCamPos, 1 - Math.exp(-6 * delta));
          controls.target.lerp(st.desiredTarget, 1 - Math.exp(-6 * delta));
          if (camera.position.distanceTo(st.desiredCamPos) < 0.03) {
            camera.position.copy(st.desiredCamPos);
            controls.target.copy(st.desiredTarget);
            st.camAnimating = false;
          } else {
            renderDirty = true;
          }
        }

        if (Math.abs(st.currentExplode - st.targetExplode) > 0.005) {
          renderDirty = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    stateRef.current.requestRender = requestRender;
    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('change', requestRender);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0B0F17] p-8 text-center">
        <p className="font-display text-lg font-medium text-white">DRPulse 360 Spatial Core</p>
        <p className="mt-2 max-w-sm text-xs text-slate-400">
          3D hardware viewport suspended in this browser context. All interactive product simulators remain available below.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="broadcast-core-3d"
      className="relative h-full min-h-[380px] w-full overflow-hidden rounded-xl border border-white/10 bg-[#090C12]"
    >
      {/* Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="h-full min-h-[380px] w-full" />

      {/* Top-Left Minimal Spatial Readout (Solid rgba, no backdrop-blur over WebGL) */}
      <div className="absolute left-4 top-4 z-10 max-w-[265px] rounded-lg border border-white/10 bg-[#090C12]/90 px-3.5 py-2.5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#60A5FA]">
          Interactive 3D Core
        </div>
        <div className="mt-0.5 font-display text-sm font-semibold text-white">
          {activeNode.label}
        </div>
        <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{activeNode.detail}</div>
        {onSelectProductById && (
          <button
            type="button"
            onClick={() => onSelectProductById(activeNode.productId)}
            className="mt-2 inline-flex items-center gap-1 rounded border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#93C5FD] transition-colors hover:border-[#3B82F6] hover:bg-[#2563EB] hover:text-white"
          >
            <span>Inspect {activeNode.label}</span>
          </button>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
      <div className="absolute bottom-3 left-1/2 z-10 flex w-[min(94%,600px)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0E131D]/95 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{dockOpen ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
        </button>

        {dockOpen && (
          <div className="w-full rounded-xl border border-white/15 bg-[#0E131D]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'orbit', label: 'Orbit' },
                    { id: 'ebox', label: 'EBox' },
                    { id: 'exploded', label: 'Explode' },
                    { id: 'mesh', label: 'Top Mesh' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyCameraPreset(preset.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      cameraPreset === preset.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'obsidian', label: 'Obsidian', swatch: 'bg-slate-700' },
                    { id: 'titanium', label: 'Titanium', swatch: 'bg-slate-300' },
                    { id: 'cobalt', label: 'Cobalt', swatch: 'bg-blue-600' },
                  ] as const
                ).map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    aria-label={`Material finish ${sw.label}`}
                    onClick={() => setFinish(sw.id)}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full border ${
                      finish === sw.id ? 'border-white' : 'border-white/20'
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full ${sw.swatch}`} />
                  </button>
                ))}

                <button
                  type="button"
                  aria-label="Reset 3D view"
                  onClick={() => applyCameraPreset('orbit')}
                  className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/15 text-slate-300 hover:bg-white/10"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-3 border-t border-white/10 pt-2">
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-slate-400">
                <Layers className="h-3 w-3 text-[#60A5FA]" />
                Explode {Math.round(explode * 100)}%
              </span>
              <input
                aria-label="Explode 3D hardware layers"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
