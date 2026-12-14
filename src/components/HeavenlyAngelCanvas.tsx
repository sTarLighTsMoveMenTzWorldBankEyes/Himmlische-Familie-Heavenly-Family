import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildHeavenlyAngelRig, HeavenlyAngelRig } from '../three/buildHeavenlyAngel';
import { createStarMoteTexture } from '../three/proceduralTextures';
import type { BannerFlowSpeed } from '../types/portalTranslation';
import { computeNormalizationTransform } from '../utils/compendiumLogic';

export type CameraPresetId = 'sanctuary' | 'banner' | 'wings' | 'zeroPoints' | 'halo';

export interface CustomGlbRequest {
  id: number;
  buffer: ArrayBuffer;
  filename: string;
}

interface HeavenlyAngelCanvasProps {
  cameraPreset: CameraPresetId;
  cameraPresetTrigger: number;
  isPaused: boolean;
  bannerFlowSpeed: BannerFlowSpeed;
  bannerPrimaryText: string;
  bannerSecondaryText: string;
  bannerDirection: 'ltr' | 'rtl';
  customGlb: CustomGlbRequest | null;
  onModelStatusChange: (status: {
    mode: 'procedural' | 'custom-glb';
    label: string;
    error: string | null;
  }) => void;
}

// Smooth, unmistakably alive ceremonial reading speeds (radians/sec around 360° halo ribbon):
// slow ~39s/rev, harmonic ~24s/rev (default), flowing ~16.5s/rev
const BANNER_FLOW_RAD_PER_SEC: Record<BannerFlowSpeed, number> = {
  slow: 0.16,
  harmonic: 0.26,
  flowing: 0.38,
};

interface CameraPresetConfig {
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  sanctuary: { position: [0, 0.38, 6.45], target: [0, -0.46, 0] },
  banner: { position: [0, 0.04, 5.55], target: [0, -0.52, 0] },
  wings: { position: [2.95, 0.92, 4.15], target: [0, 0.25, -0.1] },
  zeroPoints: { position: [-1.55, 0.28, 3.05], target: [0, 0.14, 0.35] },
  halo: { position: [0.35, 1.75, 3.55], target: [0, 0.88, 0] },
};

function getResponsiveCameraPosition(
  preset: CameraPresetId,
  aspect: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const cfg = CAMERA_PRESETS[preset];
  const portraitScale =
    aspect < 1 ? Math.min(2.08, Math.max(1.12, 0.96 / Math.max(aspect, 0.42))) : 1;
  out.set(
    cfg.position[0] * portraitScale,
    cfg.position[1],
    cfg.position[2] * portraitScale,
  );
  return out;
}

// Reusable scratch vectors allocated once at module scope (zero per-frame GC)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function HeavenlyAngelCanvas({
  cameraPreset,
  cameraPresetTrigger,
  isPaused,
  bannerFlowSpeed,
  bannerPrimaryText,
  bannerSecondaryText,
  bannerDirection,
  customGlb,
  onModelStatusChange,
}: HeavenlyAngelCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Mutable refs so React UI updates never tear down or reset the WebGL canvas
  const isPausedRef = useRef(isPaused);
  const bannerFlowSpeedRef = useRef<BannerFlowSpeed>(bannerFlowSpeed);
  const bannerDirectionRef = useRef<'ltr' | 'rtl'>(bannerDirection);
  const bannerTextsRef = useRef({
    primary: bannerPrimaryText,
    secondary: bannerSecondaryText,
    direction: bannerDirection,
  });
  const onStatusRef = useRef(onModelStatusChange);
  const rigRef = useRef<HeavenlyAngelRig | null>(null);
  const customLoadedGroupRef = useRef<THREE.Object3D | null>(null);
  const cameraTransitionRef = useRef<{
    active: boolean;
    preset: CameraPresetId;
  }>({ active: false, preset: 'sanctuary' });

  const pendingBannerAngleRef = useRef<number | null>(null);

  isPausedRef.current = isPaused;
  bannerFlowSpeedRef.current = bannerFlowSpeed;
  bannerDirectionRef.current = bannerDirection;
  bannerTextsRef.current = {
    primary: bannerPrimaryText,
    secondary: bannerSecondaryText,
    direction: bannerDirection,
  };
  onStatusRef.current = onModelStatusChange;

  useEffect(() => {
    if (rigRef.current) {
      rigRef.current.updateBannerText(
        bannerPrimaryText,
        bannerSecondaryText,
        bannerDirection,
      );
      // Reset front-arc phase cleanly so both LTR (start left) and RTL (start right) begin legibly at front center
      pendingBannerAngleRef.current = bannerDirection === 'rtl' ? 0.58 : -0.58;
    }
  }, [bannerPrimaryText, bannerSecondaryText, bannerDirection]);

  useEffect(() => {
    cameraTransitionRef.current = {
      active: true,
      preset: cameraPreset,
    };
  }, [cameraPreset, cameraPresetTrigger]);

  // Handle user-uploaded .glb model or reset back to procedural Light-Angel
  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;

    const clearCustomModel = () => {
      if (customLoadedGroupRef.current) {
        rig.customModelContainer.remove(customLoadedGroupRef.current);
        customLoadedGroupRef.current.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry?.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material?.dispose();
            }
          }
        });
        customLoadedGroupRef.current = null;
      }
      rig.customModelContainer.visible = false;
      rig.proceduralAngel.visible = true;
    };

    if (!customGlb) {
      clearCustomModel();
      onStatusRef.current({
        mode: 'procedural',
        label: 'Integrierter Geometrischer Licht-Engel',
        error: null,
      });
      return;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    loader.parse(
      customGlb.buffer,
      '',
      (gltf) => {
        if (cancelled || !rigRef.current) return;
        clearCustomModel();

        const loadedRoot = gltf.scene;
        const box = new THREE.Box3().setFromObject(loadedRoot);
        if (box.isEmpty()) {
          onStatusRef.current({
            mode: 'procedural',
            label: 'Integrierter Geometrischer Licht-Engel',
            error:
              'Die GLB-Datei enthält keine sichtbare Geometrie. Der integrierte Licht-Engel bleibt aktiv.',
          });
          return;
        }

        const norm = computeNormalizationTransform(box.min, box.max, 2.6);
        loadedRoot.scale.setScalar(norm.scale);
        loadedRoot.position.set(norm.offset.x, norm.offset.y, norm.offset.z);

        // Apply warm-gold / luminous alabaster polish when material has no texture map
        loadedRoot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            const mat = child.material as THREE.MeshStandardMaterial | undefined;
            if (mat && !mat.map && mat.color) {
              mat.color.lerp(new THREE.Color(0xf6ead0), 0.35);
              mat.roughness = Math.min(mat.roughness ?? 0.45, 0.5);
            }
          }
        });

        rig.customModelContainer.add(loadedRoot);
        customLoadedGroupRef.current = loadedRoot;
        rig.proceduralAngel.visible = false;
        rig.customModelContainer.visible = true;

        onStatusRef.current({
          mode: 'custom-glb',
          label: customGlb.filename,
          error: null,
        });
      },
      () => {
        if (cancelled) return;
        clearCustomModel();
        onStatusRef.current({
          mode: 'procedural',
          label: 'Integrierter Geometrischer Licht-Engel',
          error:
            'Das gewählte 3D-Modell konnte nicht geladen werden – automatischer Rückgriff auf den integrierten Licht-Engel.',
        });
      },
    );

    return () => {
      cancelled = true;
    };
  }, [customGlb]);

  // Mount Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050814);
    scene.fog = new THREE.FogExp2(0x050814, 0.036);

    // Studio IBL environment map so metallic gold & pearl surfaces gleam authentically on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const initialAspect = width / Math.max(height, 1);
    const camera = new THREE.PerspectiveCamera(42, initialAspect, 0.1, 120);
    getResponsiveCameraPosition('sanctuary', initialAspect, camera.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.sanctuary.target);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.minDistance = 2.4;
    controls.maxDistance = 14.5;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.update();

    // Cancel automated camera preset glides as soon as visitor orbits manually
    const onControlStart = () => {
      cameraTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Three-Point Celestial Lighting Rig (calibrated for rich sculptural shading without white glare)
    // 1. Warm Golden Key Light (angled from upper right to carve folds & feathers)
    const keyLight = new THREE.DirectionalLight(0xffd796, 1.85);
    keyLight.position.set(5.0, 5.8, 4.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // 2. Cool Celestial Sky Rim / Contour Light
    const rimLight = new THREE.DirectionalLight(0x6dbbff, 2.05);
    rimLight.position.set(-5.2, 3.6, -4.6);
    scene.add(rimLight);

    // 3. Balanced Warm/Cool Hemisphere Fill
    const hemiLight = new THREE.HemisphereLight(0x88baff, 0x201810, 0.7);
    scene.add(hemiLight);

    // 4. Inner Heart Golden Point Light (subtle warm glow from the Earth Zero-Points Sphere)
    const heartLight = new THREE.PointLight(0xffc864, 1.05, 4.2, 2.0);
    heartLight.position.set(0, 0.24, 0.78);
    scene.add(heartLight);

    // Build Heavenly Angel Rig & 3D Live-Sync Circular Banner
    const angelRig = buildHeavenlyAngelRig(
      renderer.capabilities.getMaxAnisotropy(),
      renderer.capabilities.maxTextureSize,
    );
    angelRig.updateBannerText(
      bannerTextsRef.current.primary,
      bannerTextsRef.current.secondary,
      bannerTextsRef.current.direction,
    );
    rigRef.current = angelRig;
    scene.add(angelRig.root);
    scene.add(angelRig.baseMeridianRings);
    scene.add(angelRig.liveSyncBanner);

    // Deep Star Cosmos (Points)
    const starCount = 720;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const warmStar = new THREE.Color(0xffe7b3);
    const coolStar = new THREE.Color(0xa6d2ff);
    const whiteStar = new THREE.Color(0xffffff);

    for (let i = 0; i < starCount; i += 1) {
      const r = 10 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const pick = i % 5 === 0 ? warmStar : i % 3 === 0 ? coolStar : whiteStar;
      const brightness = 0.55 + Math.random() * 0.45;
      starColors[i * 3] = pick.r * brightness;
      starColors[i * 3 + 1] = pick.g * brightness;
      starColors[i * 3 + 2] = pick.b * brightness;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starTexture = createStarMoteTexture(128);
    const starMat = new THREE.PointsMaterial({
      size: 0.24,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Rising Golden Peace Particles (fine delicate celestial glints — single draw call)
    const moteCount = 72;
    const moteGeo = new THREE.OctahedronGeometry(0.015, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xffdf99,
      emissive: new THREE.Color(0xf7c562),
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.7,
    });
    const peaceMotes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    peaceMotes.frustumCulled = false;

    const moteSeeds = Array.from({ length: moteCount }, (_, idx) => ({
      angle: (idx / moteCount) * Math.PI * 2 + Math.random() * 0.45,
      radius: 1.85 + Math.random() * 2.15,
      baseY: -1.6 + Math.random() * 3.6,
      speed: 0.12 + Math.random() * 0.18,
      orbitSpeed: 0.06 + Math.random() * 0.12,
      scale: 0.45 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
    }));

    const updatePeaceMotes = (elapsed: number) => {
      for (let i = 0; i < moteCount; i += 1) {
        const s = moteSeeds[i];
        const a = s.angle + elapsed * s.orbitSpeed;
        const yRange = 3.9;
        const rawY = s.baseY + elapsed * s.speed;
        const y = ((rawY + 1.8) % yRange) - 1.8;
        const breathR = s.radius + Math.sin(elapsed * 0.6 + s.phase) * 0.16;

        _dummyObj.position.set(
          Math.cos(a) * breathR,
          y,
          Math.sin(a) * breathR,
        );
        _dummyObj.rotation.set(
          elapsed * 0.7 + s.phase,
          elapsed * 0.9 + s.phase,
          0,
        );
        const fade = Math.sin(((y + 1.8) / yRange) * Math.PI);
        _dummyObj.scale.setScalar(s.scale * (0.4 + fade * 0.8));
        _dummyObj.updateMatrix();
        peaceMotes.setMatrixAt(i, _dummyObj.matrix);
      }
      peaceMotes.instanceMatrix.needsUpdate = true;
    };
    updatePeaceMotes(0);
    scene.add(peaceMotes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Handle WebGL context loss gracefully
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver (automatically reframes portrait mobile vs desktop)
    let prevPortrait = initialAspect < 1;
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const nextAspect = w / Math.max(h, 1);
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const nextPortrait = nextAspect < 1;
      if (nextPortrait !== prevPortrait) {
        prevPortrait = nextPortrait;
        getResponsiveCameraPosition(cameraTransitionRef.current.preset, nextAspect, camera.position);
        controls.target.set(...CAMERA_PRESETS[cameraTransitionRef.current.preset].target);
        controls.update();
      }
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop with proper software-WebGL fence pacing (afterDraw)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsedSim = 0;
    // Start with the opening words framed cleanly left-to-right (or right-to-left for RTL) across the front arc
    let bannerAngle = bannerTextsRef.current.direction === 'rtl' ? 0.58 : -0.58;
    angelRig.liveSyncBannerRing.rotation.y = bannerAngle;

    // Redraw the 3D circular banner texture once Google Fonts finish loading for crisp typography
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!disposed) {
            angelRig.refreshBannerFonts();
          }
        })
        .catch(() => {
          // Fallback system fonts are already painted cleanly
        });
    }

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Live-Sync Circular Banner ALWAYS circulates automatically unless explicitly paused by the user
      if (pendingBannerAngleRef.current !== null) {
        bannerAngle = pendingBannerAngleRef.current;
        pendingBannerAngleRef.current = null;
      }
      if (!isPausedRef.current) {
        const angularSpeed = BANNER_FLOW_RAD_PER_SEC[bannerFlowSpeedRef.current];
        const flowSign = bannerDirectionRef.current === 'rtl' ? 1 : -1;
        bannerAngle += dt * angularSpeed * flowSign;
        if (bannerAngle > Math.PI * 2) bannerAngle -= Math.PI * 2;
        if (bannerAngle < -Math.PI * 2) bannerAngle += Math.PI * 2;
      }
      angelRig.liveSyncBannerRing.rotation.y = bannerAngle;

      if (!isPausedRef.current && !prefersReducedMotion) {
        elapsedSim += dt;

        // Calm breathing hover of the Heavenly Angel
        const breath = Math.sin(elapsedSim * 0.92);
        angelRig.root.position.y = breath * 0.11;
        angelRig.root.rotation.y = Math.sin(elapsedSim * 0.28) * 0.14;

        // Gentle angelic wing breath
        const wingAngle = Math.sin(elapsedSim * 0.92 - 0.35) * 0.085;
        angelRig.wingLeft.rotation.y = 0.08 + wingAngle;
        angelRig.wingRight.rotation.y = -0.08 - wingAngle;

        // Subtle halo & Earth Zero-Points sphere rotation
        angelRig.haloGroup.rotation.y = elapsedSim * 0.26;
        angelRig.zeroPointsSphere.rotation.y = elapsedSim * 0.55;
        angelRig.zeroPointsSphere.rotation.x = Math.sin(elapsedSim * 0.4) * 0.2;

        // Cosmic base meridian precession & calm star drift
        angelRig.baseMeridianRings.rotation.y = -elapsedSim * 0.12;
        starField.rotation.y = elapsedSim * 0.014;

        angelRig.liveSyncBanner.position.y = -0.44 + breath * 0.045;

        // Soft aura breathing luminosity
        const auraScale = 4.35 + breath * 0.2;
        angelRig.auraSprites[0].scale.set(auraScale, auraScale, 1);
        heartLight.intensity = 1.0 + breath * 0.18;

        updatePeaceMotes(elapsedSim);
      }

      // Smooth damped camera preset transitions
      if (cameraTransitionRef.current.active) {
        const presetId = cameraTransitionRef.current.preset;
        const cfg = CAMERA_PRESETS[presetId];
        getResponsiveCameraPosition(presetId, camera.aspect, _targetCamPos);
        _targetLookAt.set(...cfg.target);

        const lambda = 4.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, lambda, dt);

        if (
          camera.position.distanceToSquared(_targetCamPos) < 0.0004 &&
          controls.target.distanceToSquared(_targetLookAt) < 0.0004
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
          cameraTransitionRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      angelRig.dispose();
      starGeo.dispose();
      starMat.dispose();
      starTexture.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        data-testid="angel-webgl-fallback"
        className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#050814] via-[#0c142b] to-[#050814] px-6 text-center"
      >
        <div className="max-w-md space-y-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#dfb86b]/40 bg-[#dfb86b]/10 text-[#f3d99b]">
            <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <ellipse cx="32" cy="14" rx="10" ry="3.5" />
              <circle cx="32" cy="24" r="5" />
              <path d="M22 33 C10 24, 6 36, 16 46 C20 50, 25 46, 26 40" />
              <path d="M42 33 C54 24, 58 36, 48 46 C44 50, 39 46, 38 40" />
              <path d="M26 32 L21 56 L43 56 L38 32 Z" />
            </svg>
          </div>
          <p className="font-display text-2xl text-[#f4efe6]">
            Himmlischer Engel · Licht-Ansicht
          </p>
          <p className="text-sm text-[#c7c2b8]">
            Die interaktive 3D-Ansicht benötigt WebGL. Das Friedensbekenntnis und alle sieben unverbindlichen PDF-Kompendien stehen Ihnen unten uneingeschränkt zur Verfügung.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="heavenly-angel-canvas"
      className="fixed inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interaktive 3D-Szene: Himmlischer Engel im Kosmos"
    />
  );
}
