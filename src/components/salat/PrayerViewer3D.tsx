'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Eye,
  Compass,
  MoveRight,
  CircleDot,
  ArrowDownToLine,
  Hand,
  Footprints,
  Info,
  X,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraViewId,
  LangCode,
  MadhhabId,
  PrayerStepData,
  SALAT_UI_TEXT,
  getResolvedStepPose,
} from '@/data/salatData';
import {
  ArticulatedPrayerRig,
  FullJointPose,
  applyFullPose,
  buildArticulatedPrayerRig,
  interpolateFullPose,
} from './prayerRig';

interface PrayerViewer3DProps {
  step: PrayerStepData;
  madhhab: MadhhabId;
  lng: LangCode;
  theme: 'dark' | 'light';
  cameraView: CameraViewId;
  onCameraChange: (view: CameraViewId) => void;
  showSkeleton: boolean;
  onToggleSkeleton: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function createPrayerMatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#0D4A36');
  bg.addColorStop(0.5, '#093828');
  bg.addColorStop(1, '#0D4A36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  ctx.strokeStyle = 'rgba(201, 162, 75, 0.06)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 1024; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#C9A24B';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 976);

  ctx.strokeStyle = '#F9E498';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 416, 928);

  ctx.fillStyle = '#06261B';
  ctx.fillRect(68, 72, 376, 880);

  // Mihrab arch pointing toward Qibla (+Z)
  ctx.strokeStyle = '#C9A24B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(96, 890);
  ctx.lineTo(96, 300);
  ctx.quadraticCurveTo(96, 170, 256, 105);
  ctx.quadraticCurveTo(416, 170, 416, 300);
  ctx.lineTo(416, 890);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(249, 228, 152, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(116, 870);
  ctx.lineTo(116, 310);
  ctx.quadraticCurveTo(116, 195, 256, 136);
  ctx.quadraticCurveTo(396, 195, 396, 310);
  ctx.lineTo(396, 870);
  ctx.closePath();
  ctx.stroke();

  // Central subtle diamond star
  ctx.save();
  ctx.translate(256, 510);
  ctx.strokeStyle = 'rgba(201, 162, 75, 0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    ctx.rotate((Math.PI / 4) * i);
    ctx.strokeRect(-58, -58, 116, 116);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

interface ScreenAnnotation {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export default function PrayerViewer3D({
  step,
  madhhab,
  lng,
  theme,
  cameraView,
  onCameraChange,
  showSkeleton,
  onToggleSkeleton,
  isFullscreen,
  onToggleFullscreen,
}: PrayerViewer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); // Start paused on exact hold posture so anatomy is crystal clear!
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [progress, setProgress] = useState(0.5);
  const [enableTashahhud, setEnableTashahhud] = useState(true);
  const [showAnatomyPanel, setShowAnatomyPanel] = useState(true);
  const [activeTip, setActiveTip] = useState<{ stepId: string; id: string } | null>(null);
  const [annotationsPos, setAnnotationsPos] = useState<ScreenAnnotation[]>([]);

  const stateRef = useRef({
    step,
    madhhab,
    enableTashahhud: true,
    isPlaying: false,
    speed: 1 as 1 | 0.5,
    progress: 0.5,
    needsProgressSync: false,
    showSkeleton,
    cameraView,
    isTransitioningCam: false,
    camTargetPos: new THREE.Vector3(...CAMERA_PRESETS[cameraView].position),
    camTargetLook: new THREE.Vector3(...CAMERA_PRESETS[cameraView].target),
  });

  useEffect(() => {
    stateRef.current.step = step;
    stateRef.current.madhhab = madhhab;
    stateRef.current.enableTashahhud = enableTashahhud;
    stateRef.current.progress = 0.5;
    stateRef.current.needsProgressSync = true;
  }, [step, madhhab, enableTashahhud]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.speed = speed;
  }, [speed]);

  useEffect(() => {
    stateRef.current.showSkeleton = showSkeleton;
  }, [showSkeleton]);

  useEffect(() => {
    stateRef.current.cameraView = cameraView;
    const preset = CAMERA_PRESETS[cameraView];
    stateRef.current.camTargetPos.set(...preset.position);
    stateRef.current.camTargetLook.set(...preset.target);
    stateRef.current.isTransitioningCam = true;
  }, [cameraView]);

  const handleReset = useCallback(() => {
    stateRef.current.progress = 0;
    stateRef.current.needsProgressSync = true;
    setProgress(0);
    setIsPlaying(true);
    onCameraChange(step.defaultCamera);
  }, [step.defaultCamera, onCameraChange]);

  // Mount Three.js WebGL scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      const errTimer = setTimeout(() => setWebglError(true), 0);
      return () => clearTimeout(errTimer);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.08,
      45
    );
    const initialPreset = CAMERA_PRESETS[stateRef.current.cameraView];
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.42; // Allow crisp close-up inspection of fingers & toes!
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.target.set(...initialPreset.target);
    controls.update();

    const cancelCamTransition = () => {
      stateRef.current.isTransitioningCam = false;
    };
    controls.addEventListener('start', cancelCamTransition);

    // ===== SOFT 3-POINT STUDIO LIGHTING (Key + Fill + Rim + Hemisphere) =====
    // Soft ambient hemisphere so zero shadows are crushed black
    const hemi = new THREE.HemisphereLight(0xfdfbf7, 0x164a38, 1.05);
    scene.add(hemi);

    // 1. Key Light (warm front-right soft key casting gentle PCF shadows)
    const keyLight = new THREE.DirectionalLight(0xfff6e2, 1.65);
    keyLight.position.set(2.4, 4.4, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.0;
    keyLight.shadow.camera.right = 2.0;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.0;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    // 2. Fill Light (gentle cool-cream left-side fill revealing finger creases & toe contours)
    const fillLight = new THREE.DirectionalLight(0xd9eee5, 1.0);
    fillLight.position.set(-2.6, 1.8, 2.2);
    scene.add(fillLight);

    // 3. Rim Light (warm golden rear rim separating silhouette crisply from emerald backdrop)
    const rimLight = new THREE.DirectionalLight(0xe5c16a, 1.15);
    rimLight.position.set(-1.8, 2.8, -3.0);
    scene.add(rimLight);

    // Subtle ground bounce light underneath to illuminate palm creases & tucked toes in Sujud!
    const bounceLight = new THREE.PointLight(0xdcf5e9, 0.55, 3.2);
    bounceLight.position.set(0.5, 0.25, 0.6);
    scene.add(bounceLight);

    // Architectural circular floor pedestal
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.35, 64),
      new THREE.MeshStandardMaterial({ color: 0x07261c, roughness: 0.9, metalness: 0.05 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const goldRing = new THREE.Mesh(
      new THREE.RingGeometry(1.52, 1.55, 64),
      new THREE.MeshBasicMaterial({ color: 0xc9a24b, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    goldRing.rotation.x = -Math.PI / 2;
    goldRing.position.y = 0.004;
    scene.add(goldRing);

    // Prayer Mat (Sajjada)
    const matTexture = createPrayerMatTexture();
    const matSide = new THREE.MeshStandardMaterial({ color: 0x0b3b2c, roughness: 0.85 });
    const matTop = new THREE.MeshStandardMaterial({ map: matTexture, roughness: 0.82, metalness: 0.04 });
    const prayerMat = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.016, 1.72),
      [matSide, matSide, matTop, matSide, matSide, matSide]
    );
    prayerMat.position.set(0, 0.008, -0.02);
    prayerMat.receiveShadow = true;
    scene.add(prayerMat);

    // Qibla direction chevron
    const qiblaChevron = new THREE.Mesh(
      new THREE.ConeGeometry(0.052, 0.11, 3),
      new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.7, roughness: 0.3 })
    );
    qiblaChevron.rotation.x = Math.PI / 2;
    qiblaChevron.position.set(0, 0.016, 0.96);
    scene.add(qiblaChevron);

    // ===== HIGH-PRECISION ARTICULATED RIG =====
    const rig: ArticulatedPrayerRig = buildArticulatedPrayerRig();
    scene.add(rig.root);
    scene.add(rig.skeletonGroup);
    scene.add(rig.angle90Group);
    scene.add(rig.axis180Line);
    for (const aura of rig.contactAuras) {
      scene.add(aura);
    }

    // Reusable vectors
    const vPelvis = new THREE.Vector3();
    const vLumbar = new THREE.Vector3();
    const vThoracic = new THREE.Vector3();
    const vCervical = new THREE.Vector3();
    const vHead = new THREE.Vector3();
    const vForehead = new THREE.Vector3();
    const vShR = new THREE.Vector3();
    const vElR = new THREE.Vector3();
    const vWrR = new THREE.Vector3();
    const vShL = new THREE.Vector3();
    const vElL = new THREE.Vector3();
    const vWrL = new THREE.Vector3();
    const vHipR = new THREE.Vector3();
    const vKnR = new THREE.Vector3();
    const vAnR = new THREE.Vector3();
    const vToeR = new THREE.Vector3();
    const vHipL = new THREE.Vector3();
    const vKnL = new THREE.Vector3();
    const vAnL = new THREE.Vector3();
    const vToeL = new THREE.Vector3();
    const vProj = new THREE.Vector3();
    const vMidHands = new THREE.Vector3();
    const vMidFeet = new THREE.Vector3();
    const vDynPos = new THREE.Vector3();
    const vDynLook = new THREE.Vector3();

    const setSeg = (arr: Float32Array, idx: number, a: THREE.Vector3, b: THREE.Vector3) => {
      const o = idx * 6;
      arr[o] = a.x;
      arr[o + 1] = a.y;
      arr[o + 2] = a.z;
      arr[o + 3] = b.x;
      arr[o + 4] = b.y;
      arr[o + 5] = b.z;
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let lastUiSync = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;

      if (st.isPlaying) {
        const dur = Math.max(4, st.step.durationSeconds);
        st.progress = (st.progress + (dt * st.speed) / dur) % 1;
      }

      const resolved = getResolvedStepPose(st.step, st.madhhab, st.enableTashahhud);
      const p = st.progress;
      let pose: FullJointPose;
      if (p < 0.28) {
        pose = interpolateFullPose(resolved.entry, resolved.hold, easeInOutCubic(p / 0.28));
      } else if (p < 0.72) {
        pose = resolved.hold;
      } else {
        pose = interpolateFullPose(resolved.hold, resolved.exit, easeInOutCubic((p - 0.72) / 0.28));
      }

      const breath = Math.sin(elapsed * 2.0) * 0.65;
      applyFullPose(rig, pose, breath, dt, elapsed, st.showSkeleton);
      rig.root.updateMatrixWorld(true);

      // Extract exact world-space positions
      rig.pelvis.getWorldPosition(vPelvis);
      rig.lumbarSpine.getWorldPosition(vLumbar);
      rig.thoracicSpine.getWorldPosition(vThoracic);
      rig.cervicalSpine.getWorldPosition(vCervical);
      rig.head.getWorldPosition(vHead);
      rig.foreheadMarker.getWorldPosition(vForehead);
      rig.shoulderR.getWorldPosition(vShR);
      rig.elbowR.getWorldPosition(vElR);
      rig.handR.wrist.getWorldPosition(vWrR);
      rig.shoulderL.getWorldPosition(vShL);
      rig.elbowL.getWorldPosition(vElL);
      rig.handL.wrist.getWorldPosition(vWrL);
      rig.hipR.getWorldPosition(vHipR);
      rig.kneeR.getWorldPosition(vKnR);
      rig.footR.ankle.getWorldPosition(vAnR);
      rig.footR.toePivot.getWorldPosition(vToeR);
      rig.hipL.getWorldPosition(vHipL);
      rig.kneeL.getWorldPosition(vKnL);
      rig.footL.ankle.getWorldPosition(vAnL);
      rig.footL.toePivot.getWorldPosition(vToeL);

      // Update Skeleton Bone Lines & Joint Spheres
      rig.skeletonGroup.visible = st.showSkeleton;
      if (st.showSkeleton) {
        const arr = (rig.boneLines.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
        setSeg(arr, 0, vPelvis, vLumbar);
        setSeg(arr, 1, vLumbar, vThoracic);
        setSeg(arr, 2, vThoracic, vCervical);
        setSeg(arr, 3, vCervical, vHead);
        setSeg(arr, 4, vThoracic, vShR);
        setSeg(arr, 5, vShR, vElR);
        setSeg(arr, 6, vElR, vWrR);
        setSeg(arr, 7, vThoracic, vShL);
        setSeg(arr, 8, vShL, vElL);
        setSeg(arr, 9, vElL, vWrL);
        setSeg(arr, 10, vPelvis, vHipR);
        setSeg(arr, 11, vHipR, vKnR);
        setSeg(arr, 12, vKnR, vAnR);
        setSeg(arr, 13, vAnR, vToeR);
        setSeg(arr, 14, vPelvis, vHipL);
        setSeg(arr, 15, vHipL, vKnL);
        setSeg(arr, 16, vKnL, vAnL);
        setSeg(arr, 17, vAnL, vToeL);
        rig.boneLines.geometry.attributes.position.needsUpdate = true;

        const pts = [
          vPelvis, vLumbar, vThoracic, vCervical, vHead,
          vShR, vElR, vWrR, vShL, vElL, vWrL,
          vHipR, vKnR, vAnR, vToeR, vHipL, vKnL, vAnL, vToeL,
        ];
        pts.forEach((pt, idx) => rig.boneJoints[idx]?.position.copy(pt));

        const pArr = (rig.plumbLine.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
        const cogZ = (vPelvis.z + vThoracic.z) * 0.5;
        pArr[0] = vPelvis.x;
        pArr[1] = vPelvis.y + 0.08;
        pArr[2] = cogZ;
        pArr[3] = vPelvis.x;
        pArr[4] = 0.018;
        pArr[5] = cogZ;
        rig.plumbLine.geometry.attributes.position.needsUpdate = true;
        rig.plumbLine.computeLineDistances();
        rig.plumbRing.position.set(vPelvis.x, 0.02, cogZ);
      }

      // 90° Angle Arc (Ruku) & 180° Axis Line (Qiyam / I'tidal)
      const deg = st.step.angleBadge?.degrees;
      const show90 = deg === 90 && (st.showSkeleton || (p > 0.25 && p < 0.75));
      rig.angle90Group.visible = show90;
      if (show90) rig.angle90Group.position.set(0, vPelvis.y, vPelvis.z);

      const show180 = deg === 180 && st.showSkeleton;
      rig.axis180Line.visible = show180;
      if (show180) rig.axis180Line.position.set(vPelvis.x, 0, vPelvis.z - (-0.25));

      // Smart Dynamic Zoom Camera Targeting (Hands / Feet close-up tracks the live bones!)
      if (st.isTransitioningCam) {
        const preset = CAMERA_PRESETS[st.cameraView];
        if (preset.dynamicFocus === 'hands') {
          if (st.step.supportsTashahhudToggle && st.enableTashahhud) {
            // Focus straight onto the RIGHT hand performing Tashahhud Halaqa!
            vDynLook.copy(vWrR).add(new THREE.Vector3(0, -0.04, 0.05));
            vDynPos.copy(vDynLook).add(new THREE.Vector3(-0.32, 0.20, 0.34));
          } else {
            vMidHands.addVectors(vWrR, vWrL).multiplyScalar(0.5);
            vDynLook.copy(vMidHands).add(new THREE.Vector3(0, -0.03, 0.04));
            vDynPos.copy(vDynLook).add(new THREE.Vector3(0.46, 0.28, 0.56));
          }
          camera.position.lerp(vDynPos, 0.09);
          controls.target.lerp(vDynLook, 0.09);
          if (camera.position.distanceTo(vDynPos) < 0.012) st.isTransitioningCam = false;
        } else if (preset.dynamicFocus === 'feet') {
          vMidFeet.addVectors(vAnR, vAnL).add(vToeR).add(vToeL).multiplyScalar(0.25);
          vDynLook.copy(vMidFeet).add(new THREE.Vector3(0, 0.03, 0.02));
          vDynPos.copy(vDynLook).add(new THREE.Vector3(0.76, 0.30, 0.42));
          camera.position.lerp(vDynPos, 0.09);
          controls.target.lerp(vDynLook, 0.09);
          if (camera.position.distanceTo(vDynPos) < 0.012) st.isTransitioningCam = false;
        } else {
          camera.position.lerp(st.camTargetPos, 0.09);
          controls.target.lerp(st.camTargetLook, 0.09);
          if (
            camera.position.distanceTo(st.camTargetPos) < 0.015 &&
            controls.target.distanceTo(st.camTargetLook) < 0.015
          ) {
            st.isTransitioningCam = false;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Throttled UI sync for timeline & projected 2D annotations
      if (st.needsProgressSync || elapsed - lastUiSync > 0.05) {
        lastUiSync = elapsed;
        if (st.isPlaying || st.needsProgressSync) {
          st.needsProgressSync = false;
          setProgress(st.progress);
        }

        const w = container.clientWidth;
        const h = container.clientHeight;
        const projected: ScreenAnnotation[] = st.step.annotations.map((ann) => {
          let anchor = vThoracic;
          if (ann.boneKey === 'head') anchor = vForehead;
          else if (ann.boneKey === 'hands') anchor = vWrR;
          else if (ann.boneKey === 'knees') anchor = vKnL;
          else if (ann.boneKey === 'feet') anchor = vToeL;
          else if (ann.boneKey === 'backAngle') anchor = vPelvis;

          vProj.set(anchor.x + ann.offset[0], anchor.y + ann.offset[1], anchor.z + ann.offset[2]);
          vProj.project(camera);
          const visible = vProj.z < 1 && vProj.x >= -0.94 && vProj.x <= 0.94 && vProj.y >= -0.88 && vProj.y <= 0.88;
          return {
            id: ann.id,
            x: (vProj.x * 0.5 + 0.5) * w,
            y: (-vProj.y * 0.5 + 0.5) * h,
            visible,
          };
        });
        setAnnotationsPos(projected);
      }
    };

    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelCamTransition);
      controls.dispose();
      matTexture.dispose();
      renderer.dispose();
    };
  }, []);

  const cameraButtons: { id: CameraViewId; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'orbit', icon: Compass },
    { id: 'side', icon: MoveRight },
    { id: 'front', icon: CircleDot },
    { id: 'top', icon: ArrowDownToLine },
    { id: 'hands', icon: Hand },
    { id: 'feet', icon: Footprints },
  ];

  const activePhaseIdx = progress < 0.28 ? 0 : progress < 0.72 ? 1 : 2;
  const currentTime = progress * step.durationSeconds;

  return (
    <div
      className={`relative rounded-3xl overflow-hidden border-2 border-gold/40 shadow-[0_24px_60px_rgba(0,0,0,0.35)] flex flex-col ${
        isFullscreen ? 'fixed inset-3 md:inset-6 z-[70]' : 'min-h-[520px] lg:min-h-[630px] h-full'
      }`}
      style={{
        background:
          theme === 'light'
            ? 'radial-gradient(circle at 50% 42%, #196449 0%, #0D3E2D 55%, #072219 100%)'
            : 'radial-gradient(circle at 50% 42%, #14533C 0%, #0B3B2C 48%, #051610 100%)',
      }}
    >
      {/* Subtle geometric watermark */}
      <div
        className="absolute inset-0 opacity-[0.045] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l6 24 24 6-24 6-6 24-6-24-24-6 24-6z' fill='%23D4AF37'/%3E%3C/svg%3E")`,
          backgroundSize: '56px 56px',
        }}
      />

      {/* Top Overlay Toolbar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 p-3 md:p-4">
        {/* Step Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#071A12]/75 backdrop-blur-md border border-gold/35 text-gold shadow-lg">
          <span className="w-6 h-6 rounded-full bg-gold text-[#0B3B2C] text-xs font-bold font-tajawal flex items-center justify-center flex-shrink-0">
            {step.number}
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-xs md:text-sm font-bold font-tajawal text-white">{step.title[lng]}</span>
            <div className="flex items-center gap-2">
              {step.angleBadge && (
                <span className="text-[10px] text-emerald-300 font-mono font-bold">{step.angleBadge.label[lng]}</span>
              )}
              {step.contactCountBadge && (
                <span className="text-[10px] text-gold-light font-tajawal">{step.contactCountBadge[lng]}</span>
              )}
            </div>
          </div>
        </div>

        {/* Camera Presets (including Hands & Feet Zoom!) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {cameraButtons.map((btn) => {
            const Icon = btn.icon;
            const active = cameraView === btn.id;
            const isDetail = btn.id === 'hands' || btn.id === 'feet';
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onCameraChange(btn.id)}
                title={CAMERA_PRESETS[btn.id].label[lng]}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold font-tajawal flex items-center gap-1 transition-all border backdrop-blur-md cursor-pointer ${
                  active
                    ? 'bg-gold text-[#0B3B2C] border-gold shadow-[0_0_14px_rgba(212,175,55,0.5)]'
                    : isDetail
                    ? 'bg-emerald-950/80 text-gold-light border-gold/55 hover:bg-gold/25'
                    : 'bg-[#071A12]/70 text-gold-light/90 border-gold/30 hover:bg-gold/20'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className={isDetail ? 'inline' : 'hidden xl:inline'}>
                  {CAMERA_PRESETS[btn.id].label[lng]}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleSkeleton}
            title={SALAT_UI_TEXT.skeletonToggle[lng]}
            className={`p-1.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
              showSkeleton
                ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                : 'bg-[#071A12]/70 border-gold/30 text-gold hover:bg-gold/20'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowAnatomyPanel((v) => !v)}
            title="Anatomy guide"
            className={`p-1.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
              showAnatomyPanel
                ? 'bg-gold/25 border-gold text-gold-light'
                : 'bg-[#071A12]/70 border-gold/30 text-gold hover:bg-gold/20'
            }`}
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? SALAT_UI_TEXT.exitFullscreenBtn[lng] : SALAT_UI_TEXT.fullscreenBtn[lng]}
            className="p-1.5 rounded-xl border border-gold/35 bg-[#071A12]/70 text-gold hover:bg-gold/20 backdrop-blur-md transition-all cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center 3D Viewport */}
      <div className="relative flex-1 min-h-[380px] w-full">
        {webglError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-gold-light">
            <p className="text-sm font-tajawal text-white/90">{step.title[lng]}</p>
            <p className="text-xs text-gold/75 mt-1">{step.dhikrTranslation[lng]}</p>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          />
        )}

        {/* Projected 2D Floating Annotations */}
        {!webglError &&
          annotationsPos.map((pos) => {
            if (!pos.visible) return null;
            const ann = step.annotations.find((a) => a.id === pos.id);
            if (!ann) return null;
            const isOpen = activeTip?.stepId === step.id && activeTip.id === ann.id;
            return (
              <div
                key={ann.id}
                style={{ left: `${pos.x}px`, top: `${pos.y}px`, transform: 'translate(-50%, -50%)' }}
                className="absolute z-10 pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => setActiveTip(isOpen ? null : { stepId: step.id, id: ann.id })}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-tajawal whitespace-nowrap shadow-xl backdrop-blur-md border transition-transform hover:scale-105 cursor-pointer ${
                    ann.accent
                      ? 'bg-[#0B3B2C]/92 border-gold text-gold-light shadow-[0_0_14px_rgba(212,175,55,0.45)]'
                      : 'bg-[#071A12]/85 border-gold/45 text-white/95'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${ann.accent ? 'bg-gold animate-pulse' : 'bg-emerald-300'}`} />
                  <span>{ann.label[lng]}</span>
                </button>
                {isOpen && (
                  <div className="mt-1 max-w-[200px] p-2 rounded-xl bg-[#071A12]/95 border border-gold/50 text-white text-[11px] font-noto-naskh leading-relaxed shadow-2xl backdrop-blur-xl">
                    {ann.detail[lng]}
                  </div>
                )}
              </div>
            );
          })}

        {/* Tashahhud Halaqa Quick Toggle when on Sitting / Tawarruk steps */}
        {step.supportsTashahhudToggle && (
          <div className="absolute top-2 start-3 z-20">
            <button
              type="button"
              onClick={() => setEnableTashahhud((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold font-tajawal border backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer shadow-lg ${
                enableTashahhud
                  ? 'bg-gold text-[#0B3B2C] border-gold'
                  : 'bg-[#071A12]/80 text-gold-light border-gold/40 hover:bg-gold/20'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>{SALAT_UI_TEXT.tashahhudToggle[lng]}</span>
            </button>
          </div>
        )}

        {/* Dynamic Discreet Anatomy Info Panel (Hands / Feet / Back) */}
        {showAnatomyPanel && (
          <div className="absolute bottom-2 start-3 end-3 sm:end-auto sm:max-w-[330px] z-20 p-3 rounded-2xl bg-[#061A12]/88 backdrop-blur-xl border border-gold/40 text-white shadow-2xl space-y-1.5">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-gold/20">
              <span className="text-[11px] font-bold font-tajawal text-gold flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                {step.shortTitle[lng]}
              </span>
              <button
                type="button"
                onClick={() => setShowAnatomyPanel(false)}
                className="text-gold/70 hover:text-gold cursor-pointer"
                aria-label="Close anatomy note"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[10.5px] font-noto-naskh leading-snug space-y-1">
              <p>
                <strong className="text-gold-light font-tajawal">{SALAT_UI_TEXT.anatomyHandsLabel[lng]}:</strong>{' '}
                <span className="text-emerald-50/90">{step.anatomyGuide.hands[lng]}</span>
              </p>
              <p>
                <strong className="text-emerald-300 font-tajawal">{SALAT_UI_TEXT.anatomyFeetLabel[lng]}:</strong>{' '}
                <span className="text-emerald-50/90">{step.anatomyGuide.feet[lng]}</span>
              </p>
              <p>
                <strong className="text-gold font-tajawal">{SALAT_UI_TEXT.anatomyBackLabel[lng]}:</strong>{' '}
                <span className="text-emerald-50/90">{step.anatomyGuide.back[lng]}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Playback Bar */}
      <div className="relative z-20 p-3 md:p-4 bg-[#061811]/92 backdrop-blur-xl border-t border-gold/30 space-y-2">
        <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-tajawal font-bold">
          {step.phases.map((phase, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                const target = i === 0 ? 0.12 : i === 1 ? 0.5 : 0.86;
                stateRef.current.progress = target;
                setProgress(target);
              }}
              className={`py-1 px-2 rounded-lg transition-all cursor-pointer truncate ${
                activePhaseIdx === i
                  ? 'bg-gold/20 text-gold border border-gold/45'
                  : 'text-emerald-100/60 hover:text-gold-light border border-transparent'
              }`}
            >
              {phase[lng]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold via-gold-light to-amber-500 text-[#0B3B2C] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:scale-105 transition-transform flex-shrink-0 cursor-pointer"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="w-9 h-9 rounded-xl bg-gold/10 border border-gold/35 text-gold flex items-center justify-center hover:bg-gold/20 transition-colors flex-shrink-0 cursor-pointer"
            aria-label="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="flex-1 flex flex-col gap-1">
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={progress}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                stateRef.current.progress = v;
                setProgress(v);
              }}
              className="w-full h-2 rounded-full accent-[#D4AF37] bg-white/15 cursor-pointer"
              aria-label="Animation progress"
            />
            <div className="flex justify-between text-[10px] font-mono text-gold/80 px-0.5">
              <span>{formatTimer(currentTime)}</span>
              <span>{formatTimer(step.durationSeconds)}</span>
            </div>
          </div>

          <div className="flex items-center rounded-xl border border-gold/35 bg-black/35 p-0.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setSpeed(1)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-mono transition-all cursor-pointer ${
                speed === 1 ? 'bg-gold text-[#0B3B2C]' : 'text-gold-light/80 hover:text-gold'
              }`}
            >
              1x
            </button>
            <button
              type="button"
              onClick={() => setSpeed(0.5)}
              title={SALAT_UI_TEXT.slowMo[lng]}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-mono transition-all cursor-pointer ${
                speed === 0.5 ? 'bg-gold text-[#0B3B2C]' : 'text-gold-light/80 hover:text-gold'
              }`}
            >
              0.5x
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
