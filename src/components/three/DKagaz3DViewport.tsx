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

type ScreenPage = 'blueprint' | 'cuesheet' | 'masked';

interface DKagaz3DViewportProps {
  externalExplosion?: number;
}

function drawEInkScreenTexture(page: ScreenPage, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = page === 'masked' ? '#E4E0D8' : '#EFECE6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(20, 20, 20, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 32; x < canvas.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 32; y < canvas.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    if (page === 'masked') {
      ctx.fillStyle = '#141414';
      ctx.font = '500 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KLOUD NOTE / MASK PRIVACY ACTIVE', canvas.width / 2, canvas.height / 2 - 18);
      ctx.font = '400 18px sans-serif';
      ctx.fillStyle = '#404040';
      ctx.fillText('Hover Wacom Stylus above display to reveal notes', canvas.width / 2, canvas.height / 2 + 24);
    } else if (page === 'blueprint') {
      ctx.fillStyle = '#141414';
      ctx.font = '500 28px sans-serif';
      ctx.fillText('d-Kagaz · 10.3" Mobius TFT', 56, 84);
      ctx.font = '400 18px monospace';
      ctx.fillStyle = '#404040';
      ctx.fillText('KLOUD NOTE CAD LAYER / ZERO GLARE E-INK', 56, 122);

      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(72, 180, 624, 340);
      ctx.strokeRect(120, 230, 240, 240);
      ctx.strokeRect(410, 230, 240, 140);
      ctx.beginPath();
      ctx.moveTo(72, 180);
      ctx.lineTo(384, 130);
      ctx.lineTo(696, 180);
      ctx.stroke();

      ctx.strokeStyle = '#0A7B5E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(88, 630);
      ctx.bezierCurveTo(210, 560, 340, 720, 470, 610);
      ctx.bezierCurveTo(560, 540, 630, 670, 690, 600);
      ctx.stroke();

      ctx.fillStyle = '#141414';
      ctx.font = '500 20px monospace';
      ctx.fillText('01 / 4,096 PRESSURE LEVELS · WACOM EMR', 72, 780);
      ctx.fillText('02 / 4,000 MAH LI-PO · >4 WEEKS READING', 72, 824);
    } else {
      ctx.fillStyle = '#141414';
      ctx.font = '500 28px sans-serif';
      ctx.fillText('DRPulse 360 · Broadcast Cue Review', 56, 84);
      ctx.fillStyle = '#0A7B5E';
      ctx.font = '500 18px monospace';
      ctx.fillText('EPISODE 14 / SRT + REGIONAL INPRINTING NOTES', 56, 124);

      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 1.5;
      for (let row = 0; row < 6; row++) {
        const y = 190 + row * 115;
        ctx.strokeRect(56, y, 656, 92);
        ctx.fillStyle = '#141414';
        ctx.font = '500 18px monospace';
        ctx.fillText(`00:0${row + 2}:14.00  ->  QC SIGN-OFF READY`, 80, y + 36);
        ctx.fillStyle = '#404040';
        ctx.font = '400 17px sans-serif';
        ctx.fillText('Approved regional aston overlay & music replacement cue', 80, y + 68);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function DKagaz3DViewport({ externalExplosion }: DKagaz3DViewportProps = {}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explode, setExplode] = useState(externalExplosion ?? 0);
  const [screenPage, setScreenPage] = useState<ScreenPage>('blueprint');
  const [stylusHover, setStylusHover] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    targetExplode: externalExplosion ?? 0,
    currentExplode: externalExplosion ?? 0,
    targetStylusHover: 1,
    currentStylusHover: 1,
    screenPage: 'blueprint' as ScreenPage,
    lastAppliedPage: 'blueprint' as ScreenPage,
    desiredCamPos: new THREE.Vector3(3.45, 3.1, 4.4),
    camAnimating: false,
    requestRender: () => {},
  });

  useEffect(() => {
    if (typeof externalExplosion === 'number') {
      setExplode(externalExplosion);
    }
  }, [externalExplosion]);

  useEffect(() => {
    stateRef.current.targetExplode = explode;
    stateRef.current.requestRender();
  }, [explode]);

  useEffect(() => {
    stateRef.current.targetStylusHover = stylusHover ? 1 : 0;
    stateRef.current.requestRender();
  }, [stylusHover]);

  useEffect(() => {
    stateRef.current.screenPage = screenPage;
    stateRef.current.requestRender();
  }, [screenPage]);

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
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;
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
    scene.fog = new THREE.FogExp2(0x141414, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(3.45, 3.1, 4.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.4;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0.15, -0.3, 0);

    const hemi = new THREE.HemisphereLight(0xefece6, 0x1a1a1a, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xefece6, 2.0);
    keyLight.position.set(4, 6, 3.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2ef2c0, 0.9);
    rimLight.position.set(-4, 3, -3.5);
    scene.add(rimLight);

    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.35;
    scene.add(shadowPlane);

    const assembly = new THREE.Group();
    assembly.rotation.y = -0.25;
    scene.add(assembly);

    const chassisMat = new THREE.MeshPhysicalMaterial({
      color: 0x222222,
      metalness: 0.65,
      roughness: 0.45,
      clearcoat: 0.12,
    });

    const backShape = createRoundedRectShape(2.15, 2.85, 0.06);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    backGeo.rotateX(-Math.PI / 2);
    const backPlate = new THREE.Mesh(backGeo, chassisMat);
    backPlate.position.y = -0.08;
    backPlate.castShadow = !isSoftwareGl;
    assembly.add(backPlate);

    const batteryMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.028, 2.15),
      new THREE.MeshStandardMaterial({ color: 0x353535, metalness: 0.45, roughness: 0.45 }),
    );
    batteryMesh.position.y = -0.02;
    assembly.add(batteryMesh);

    const emrMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 0.016, 2.48),
      new THREE.MeshStandardMaterial({ color: 0x2a3330, metalness: 0.4, roughness: 0.5 }),
    );
    emrMesh.position.y = 0.015;
    assembly.add(emrMesh);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let currentScreenTex = drawEInkScreenTexture('blueprint', maxAniso);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: currentScreenTex,
      roughness: 0.85,
      metalness: 0.02,
    });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.48), screenMat);
    screenMesh.rotation.x = -Math.PI / 2;
    screenMesh.position.y = 0.045;
    assembly.add(screenMesh);

    const bezelShape = createRoundedRectShape(2.16, 2.86, 0.06);
    const holePath = new THREE.Path();
    const hw = 0.93;
    const hh = 1.24;
    holePath.moveTo(-hw, -hh);
    holePath.lineTo(hw, -hh);
    holePath.lineTo(hw, hh);
    holePath.lineTo(-hw, hh);
    holePath.closePath();
    bezelShape.holes.push(holePath);

    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    bezelGeo.rotateX(-Math.PI / 2);
    const bezelMesh = new THREE.Mesh(
      bezelGeo,
      new THREE.MeshStandardMaterial({ color: 0x181818, metalness: 0.2, roughness: 0.72 }),
    );
    bezelMesh.position.y = 0.05;
    assembly.add(bezelMesh);

    const usbPort = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.03, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xa3a3a3, metalness: 0.9, roughness: 0.2 }),
    );
    usbPort.position.set(0, -0.04, 1.44);
    assembly.add(usbPort);

    const stylusGroup = new THREE.Group();
    const stylusPoints = [
      new THREE.Vector2(0.0, 0),
      new THREE.Vector2(0.012, 0.04),
      new THREE.Vector2(0.046, 0.22),
      new THREE.Vector2(0.052, 0.45),
      new THREE.Vector2(0.052, 2.15),
      new THREE.Vector2(0.044, 2.25),
      new THREE.Vector2(0.0, 2.27),
    ];
    const stylusGeo = new THREE.LatheGeometry(stylusPoints, 20);
    const stylusMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c1c1c,
      metalness: 0.35,
      roughness: 0.42,
      clearcoat: 0.2,
    });
    const stylusBody = new THREE.Mesh(stylusGeo, stylusMat);
    stylusBody.rotation.x = Math.PI / 2;
    stylusBody.position.z = -1.1;
    stylusBody.castShadow = !isSoftwareGl;
    stylusGroup.add(stylusBody);

    const gripRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.053, 0.008, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0x2ef2c0, metalness: 0.6, roughness: 0.25 }),
    );
    gripRing.position.z = -0.62;
    stylusGroup.add(gripRing);

    stylusGroup.position.set(1.45, -0.03, 0.05);
    assembly.add(stylusGroup);

    const onControlsStart = () => {
      stateRef.current.camAnimating = false;
    };
    controls.addEventListener('start', onControlsStart);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let isVisible = true;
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
      if (disposed || (!isVisible && !renderBusy)) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      lastTime = performance.now();
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
        lastTime = now;
        renderDirty = false;

        const st = stateRef.current;

        if (st.lastAppliedPage !== st.screenPage) {
          const old = currentScreenTex;
          currentScreenTex = drawEInkScreenTexture(st.screenPage, maxAniso);
          screenMat.map = currentScreenTex;
          screenMat.needsUpdate = true;
          old.dispose();
          st.lastAppliedPage = st.screenPage;
        }

        st.currentExplode = THREE.MathUtils.damp(st.currentExplode, st.targetExplode, 9, delta);
        st.currentStylusHover = THREE.MathUtils.damp(st.currentStylusHover, st.targetStylusHover, 8, delta);

        if (Math.abs(st.currentExplode - st.targetExplode) <= 0.0008) {
          st.currentExplode = st.targetExplode;
        } else {
          renderDirty = true;
        }

        if (Math.abs(st.currentStylusHover - st.targetStylusHover) <= 0.0008) {
          st.currentStylusHover = st.targetStylusHover;
        } else {
          renderDirty = true;
        }

        const e = st.currentExplode;
        const sh = st.currentStylusHover;
        backPlate.position.y = -0.08 - e * 0.48;
        batteryMesh.position.y = -0.02 - e * 0.22;
        emrMesh.position.y = 0.015 + e * 0.08;
        screenMesh.position.y = 0.045 + e * 0.36;
        bezelMesh.position.y = 0.05 + e * 0.62;
        stylusGroup.position.set(
          1.45 - sh * 0.85,
          -0.03 + e * 0.42 + sh * 0.26,
          0.05 + sh * 0.12,
        );
        stylusGroup.rotation.z = sh * 0.22;
        stylusGroup.rotation.y = sh * -0.45;

        if (st.camAnimating) {
          camera.position.lerp(st.desiredCamPos, 1 - Math.exp(-6 * delta));
          if (camera.position.distanceTo(st.desiredCamPos) < 0.02) {
            camera.position.copy(st.desiredCamPos);
            st.camAnimating = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed && isVisible && !document.hidden) requestRender();
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    stateRef.current.requestRender = requestRender;
    controls.addEventListener('change', requestRender);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) requestRender();
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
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
      io.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('change', requestRender);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTex.dispose();
      currentScreenTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="flex h-full min-h-[460px] items-center justify-center rounded-[4px] border border-[#EFECE6]/18 bg-[#141414] p-8 text-center font-mono text-xs uppercase tracking-[0.06em] text-[#EFECE6]/78 lg:min-h-[520px]">
        d-Kagaz 10.3&quot; Mobius E Ink Hardware Viewport
      </div>
    );
  }

  return (
    <div
      data-testid="dkagaz-3d-viewport"
      data-cursor="DRAG"
      className="relative h-full min-h-[460px] w-full overflow-hidden rounded-[4px] border border-[#EFECE6]/18 bg-[#141414] lg:min-h-[520px]"
    >
      <div ref={mountRef} className="h-full min-h-[460px] w-full lg:min-h-[520px]" />

      {/* Top-left crisp monochrome label */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-[4px] border border-[#EFECE6]/18 bg-[#141414]/92 px-3 py-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
          3D HARDWARE STACK
        </div>
        <div className="mt-0.5 text-xs font-medium text-[#EFECE6]">
          d-Kagaz 10.3&quot; Mobius TFT + Wacom EMR Stylus
        </div>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 z-10 flex w-[min(94%,580px)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="inline-flex items-center gap-1.5 rounded-t-[4px] border border-b-0 border-[#EFECE6]/22 bg-[#1A1A1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/82 hover:text-[#EFECE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{dockOpen ? 'HIDE 3D CONTROLS' : 'SHOW 3D CONTROLS'}</span>
        </button>

        {dockOpen && (
          <div className="w-full rounded-[4px] border border-[#EFECE6]/22 bg-[#1A1A1A]/96 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'blueprint', label: 'BLUEPRINT' },
                    { id: 'cuesheet', label: 'CUE SHEET' },
                    { id: 'masked', label: 'MASK VEIL' },
                  ] as const
                ).map((pg) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => setScreenPage(pg.id)}
                    className={`rounded-[4px] px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                      screenPage === pg.id
                        ? 'bg-[#EFECE6] font-medium text-[#141414]'
                        : 'text-[#EFECE6]/80 hover:bg-[#EFECE6]/12 hover:text-[#EFECE6]'
                    }`}
                  >
                    {pg.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStylusHover((s) => !s)}
                  aria-pressed={stylusHover}
                  className={`rounded-[4px] border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                    stylusHover
                      ? 'border-[#2EF2C0]/75 bg-[#2EF2C0]/14 text-[#2EF2C0]'
                      : 'border-[#EFECE6]/22 text-[#EFECE6]/80 hover:text-[#EFECE6]'
                  }`}
                >
                  {stylusHover ? 'HOVER STYLUS' : 'DOCK STYLUS'}
                </button>

                <button
                  type="button"
                  aria-label="Reset d-Kagaz 3D stack"
                  onClick={() => {
                    setExplode(0);
                    setStylusHover(true);
                    stateRef.current.desiredCamPos.set(3.45, 3.1, 4.4);
                    stateRef.current.camAnimating = true;
                    stateRef.current.requestRender();
                  }}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[#EFECE6]/22 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/82 hover:border-[#EFECE6]/45 hover:text-[#EFECE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>RESET</span>
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-3 border-t border-[#EFECE6]/14 pt-2">
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/78">
                <Layers className="h-3.5 w-3.5 text-[#2EF2C0]" />
                LAYER STACK {Math.round(explode * 100)}%
              </span>
              <input
                aria-label="Explode d-Kagaz hardware layers"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#2EF2C0]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
