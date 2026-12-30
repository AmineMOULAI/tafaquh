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
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraViewId,
  JointPose,
  LangCode,
  PrayerStepData,
  SALAT_UI_TEXT,
} from '@/data/salatData';

interface PrayerViewer3DProps {
  step: PrayerStepData;
  lng: LangCode;
  theme: 'dark' | 'light';
  cameraView: CameraViewId;
  onCameraChange: (view: CameraViewId) => void;
  showSkeleton: boolean;
  onToggleSkeleton: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onHighlightStep?: () => void;
}

const DEG = Math.PI / 180;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function interpolatePose(a: JointPose, b: JointPose, t: number): JointPose {
  return {
    pelvisY: lerp(a.pelvisY, b.pelvisY, t),
    pelvisZ: lerp(a.pelvisZ, b.pelvisZ, t),
    spineX: lerp(a.spineX, b.spineX, t),
    chestX: lerp(a.chestX, b.chestX, t),
    neckX: lerp(a.neckX, b.neckX, t),
    shoulderRX: lerp(a.shoulderRX, b.shoulderRX, t),
    shoulderRZ: lerp(a.shoulderRZ, b.shoulderRZ, t),
    elbowRX: lerp(a.elbowRX, b.elbowRX, t),
    shoulderLX: lerp(a.shoulderLX, b.shoulderLX, t),
    shoulderLZ: lerp(a.shoulderLZ, b.shoulderLZ, t),
    elbowLX: lerp(a.elbowLX, b.elbowLX, t),
    hipRX: lerp(a.hipRX, b.hipRX, t),
    kneeRX: lerp(a.kneeRX, b.kneeRX, t),
    ankleRX: lerp(a.ankleRX, b.ankleRX, t),
    hipLX: lerp(a.hipLX, b.hipLX, t),
    kneeLX: lerp(a.kneeLX, b.kneeLX, t),
    ankleLX: lerp(a.ankleLX, b.ankleLX, t),
  };
}

function createPrayerMatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Deep emerald woven base
  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#0D4A36');
  bg.addColorStop(0.5, '#093828');
  bg.addColorStop(1, '#0D4A36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle woven textile sheen
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.05)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 1024; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Outer gold decorative border
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 976);

  ctx.strokeStyle = '#F9E498';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 416, 928);

  // Geometric border diamonds
  ctx.fillStyle = 'rgba(212, 175, 55, 0.45)';
  for (let x = 68; x <= 444; x += 28) {
    ctx.beginPath();
    ctx.arc(x, 36, 3, 0, Math.PI * 2);
    ctx.arc(x, 988, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner darker emerald panel
  ctx.fillStyle = '#06261B';
  ctx.fillRect(68, 72, 376, 880);

  // Mihrab arch pointing toward top (Qibla +Z)
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(96, 890);
  ctx.lineTo(96, 300);
  ctx.quadraticCurveTo(96, 170, 256, 105);
  ctx.quadraticCurveTo(416, 170, 416, 300);
  ctx.lineTo(416, 890);
  ctx.closePath();
  ctx.stroke();

  // Inner arch highlight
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

  // Subtle central medallion star
  ctx.save();
  ctx.translate(256, 510);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    ctx.rotate((Math.PI / 4) * i);
    ctx.strokeRect(-58, -58, 116, 116);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Sujud spot subtle diamond near the top arch
  ctx.save();
  ctx.translate(256, 230);
  ctx.strokeStyle = 'rgba(249, 228, 152, 0.5)';
  ctx.lineWidth = 2;
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-22, -22, 44, 44);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(clamped % 60).padStart(2, '0');
  return `${m}:${s}`;
}

interface ScreenAnnotation {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

interface RigRefs {
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  shoulderR: THREE.Group;
  elbowR: THREE.Group;
  handR: THREE.Group;
  shoulderL: THREE.Group;
  elbowL: THREE.Group;
  handL: THREE.Group;
  hipR: THREE.Group;
  kneeR: THREE.Group;
  ankleR: THREE.Group;
  hipL: THREE.Group;
  kneeL: THREE.Group;
  ankleL: THREE.Group;
  skeletonGroup: THREE.Group;
  boneLines: THREE.LineSegments;
  boneJoints: THREE.Mesh[];
  plumbLine: THREE.Line;
  plumbRing: THREE.Mesh;
  angleArcGroup: THREE.Group;
}

function buildArticulatedFigure(): RigRefs {
  const root = new THREE.Group();

  // Materials matching Tafaqquh emerald + gold + cream identity
  const garmentMat = new THREE.MeshStandardMaterial({
    color: 0xe6e1d3, // warm ivory thobe
    roughness: 0.65,
    metalness: 0.04,
  });
  const mantleMat = new THREE.MeshStandardMaterial({
    color: 0x0f513a, // deep emerald educational vest/accent
    roughness: 0.55,
    metalness: 0.12,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.35,
    metalness: 0.72,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xcfb79b, // warm minimalist matte mannequin tone
    roughness: 0.7,
    metalness: 0.02,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x1e382e,
    roughness: 0.75,
    metalness: 0.05,
  });

  // Pelvis
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.92, -0.25);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.145, 0.11, 10, 18),
    mantleMat
  );
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  pelvis.add(pelvisMesh);

  // Subtle gold belt line
  const beltMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.148, 0.155, 0.04, 20),
    goldTrimMat
  );
  beltMesh.position.set(0, 0.07, 0);
  beltMesh.scale.set(1.12, 1, 0.86);
  pelvis.add(beltMesh);

  // Spine (lower back)
  const spine = new THREE.Group();
  spine.position.set(0, 0.08, 0);
  pelvis.add(spine);

  const abdomenMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.14, 0.24, 18),
    garmentMat
  );
  abdomenMesh.position.set(0, 0.12, 0);
  abdomenMesh.scale.set(1.12, 1, 0.82);
  abdomenMesh.castShadow = true;
  spine.add(abdomenMesh);

  // Chest (upper torso)
  const chest = new THREE.Group();
  chest.position.set(0, 0.24, 0);
  spine.add(chest);

  const chestMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.135, 0.28, 20),
    garmentMat
  );
  chestMesh.position.set(0, 0.14, 0);
  chestMesh.scale.set(1.12, 1, 0.78);
  chestMesh.castShadow = true;
  chest.add(chestMesh);

  // Emerald vest/shoulder band
  const shoulderBar = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.068, 0.30, 8, 16),
    mantleMat
  );
  shoulderBar.rotation.z = Math.PI / 2;
  shoulderBar.position.set(0, 0.245, 0);
  shoulderBar.castShadow = true;
  chest.add(shoulderBar);

  // Subtle gold collar ring
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.012, 10, 24),
    goldTrimMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.28, 0.005);
  chest.add(collar);

  // Neck + Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.29, 0.005);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.062, 0.10, 14),
    skinMat
  );
  neckMesh.position.set(0, 0.04, 0);
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.10, 0.01);
  neck.add(head);

  // Smooth, dignified feature-less head sphere
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.108, 24, 20),
    skinMat
  );
  headMesh.position.set(0, 0.085, 0);
  headMesh.scale.set(0.92, 1.08, 0.98);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Minimalist emerald kufi cap with gold rim (indicates orientation clearly)
  const capMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.103, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
    mantleMat
  );
  capMesh.position.set(0, 0.115, -0.005);
  capMesh.scale.set(0.95, 0.9, 1.0);
  head.add(capMesh);

  const capRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.098, 0.008, 8, 24),
    goldTrimMat
  );
  capRim.rotation.x = Math.PI / 2;
  capRim.position.set(0, 0.118, -0.004);
  capRim.scale.set(0.96, 1.0, 1.0);
  head.add(capRim);

  // Helper for Arms
  const makeArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.24, 0);
    chest.add(shoulder);

    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.048, 0.23, 8, 12),
      garmentMat
    );
    upperArm.position.set(0, -0.135, 0);
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 12, 12),
      goldTrimMat
    );
    elbow.add(elbowJoint);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.039, 0.21, 8, 12),
      garmentMat
    );
    forearm.position.set(0, -0.125, 0);
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Group();
    hand.position.set(0, -0.255, 0.01);
    elbow.add(hand);

    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.095, 0.024),
      skinMat
    );
    palm.position.set(0, -0.042, 0);
    palm.castShadow = true;
    hand.add(palm);

    return { shoulder, elbow, hand };
  };

  const rightArm = makeArm(-1);
  const leftArm = makeArm(1);

  // Helper for Legs
  const makeLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.02, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.34, 8, 14),
      garmentMat
    );
    thigh.position.set(0, -0.21, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.34, 8, 14),
      garmentMat
    );
    shin.position.set(0, -0.21, 0);
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.43, 0);
    knee.add(ankle);

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.052, 0.215),
      footMat
    );
    foot.position.set(0, -0.015, 0.065);
    foot.castShadow = true;
    foot.receiveShadow = true;
    ankle.add(foot);

    return { hip, knee, ankle };
  };

  const rightLeg = makeLeg(-1);
  const leftLeg = makeLeg(1);

  // Skeleton & Balance Overlay (world-space lines updated each frame)
  const skeletonGroup = new THREE.Group();
  skeletonGroup.visible = false;

  // 15 segments * 2 endpoints * 3 floats
  const segmentPositions = new Float32Array(15 * 2 * 3);
  const lineGeom = new THREE.BufferGeometry();
  lineGeom.setAttribute('position', new THREE.BufferAttribute(segmentPositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xf9e498,
    depthTest: false,
    transparent: true,
    opacity: 0.95,
  });
  const boneLines = new THREE.LineSegments(lineGeom, lineMat);
  boneLines.renderOrder = 10;
  skeletonGroup.add(boneLines);

  const jointGeom = new THREE.SphereGeometry(0.026, 12, 12);
  const jointMat = new THREE.MeshBasicMaterial({
    color: 0xd4af37,
    depthTest: false,
    transparent: true,
    opacity: 0.95,
  });
  const boneJoints: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const j = new THREE.Mesh(jointGeom, jointMat);
    j.renderOrder = 11;
    skeletonGroup.add(j);
    boneJoints.push(j);
  }

  // Vertical center-of-gravity plumb line
  const plumbGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.9, -0.25),
    new THREE.Vector3(0, 0.015, -0.25),
  ]);
  const plumbMat = new THREE.LineDashedMaterial({
    color: 0x34d399,
    dashSize: 0.05,
    gapSize: 0.04,
    depthTest: false,
    transparent: true,
    opacity: 0.9,
  });
  const plumbLine = new THREE.Line(plumbGeom, plumbMat);
  plumbLine.renderOrder = 9;
  skeletonGroup.add(plumbLine);

  const plumbRing = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.13, 32),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
      depthTest: false,
    })
  );
  plumbRing.rotation.x = -Math.PI / 2;
  plumbRing.position.set(0, 0.018, -0.25);
  plumbRing.renderOrder = 9;
  skeletonGroup.add(plumbRing);

  // 90° Angle Arc Indicator (positioned at hip during Ruku)
  const angleArcGroup = new THREE.Group();
  const arcPts: THREE.Vector3[] = [];
  const arcR = 0.28;
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * (Math.PI / 2);
    // In YZ plane facing +Z (forward) and -Y (down toward legs)
    arcPts.push(new THREE.Vector3(0.24, -Math.sin(a) * arcR, Math.cos(a) * arcR));
  }
  const arcLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arcPts),
    new THREE.LineBasicMaterial({ color: 0xf9e498, depthTest: false, transparent: true, opacity: 0.95 })
  );
  arcLine.renderOrder = 12;
  angleArcGroup.add(arcLine);

  // Right-angle square marker lines
  const refH = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.24, 0, 0),
      new THREE.Vector3(0.24, 0, 0.42),
    ]),
    new THREE.LineBasicMaterial({ color: 0xd4af37, depthTest: false, transparent: true, opacity: 0.85 })
  );
  const refV = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.24, 0, 0),
      new THREE.Vector3(0.24, -0.42, 0),
    ]),
    new THREE.LineBasicMaterial({ color: 0xd4af37, depthTest: false, transparent: true, opacity: 0.85 })
  );
  refH.renderOrder = 12;
  refV.renderOrder = 12;
  angleArcGroup.add(refH, refV);
  angleArcGroup.visible = false;

  return {
    root,
    pelvis,
    spine,
    chest,
    neck,
    head,
    shoulderR: rightArm.shoulder,
    elbowR: rightArm.elbow,
    handR: rightArm.hand,
    shoulderL: leftArm.shoulder,
    elbowL: leftArm.elbow,
    handL: leftArm.hand,
    hipR: rightLeg.hip,
    kneeR: rightLeg.knee,
    ankleR: rightLeg.ankle,
    hipL: leftLeg.hip,
    kneeL: leftLeg.knee,
    ankleL: leftLeg.ankle,
    skeletonGroup,
    boneLines,
    boneJoints,
    plumbLine,
    plumbRing,
    angleArcGroup,
  };
}

function applyPose(rig: RigRefs, p: JointPose, breathOffset: number) {
  rig.pelvis.position.set(0, p.pelvisY, p.pelvisZ);
  rig.spine.rotation.set((p.spineX + breathOffset * 0.6) * DEG, 0, 0);
  rig.chest.rotation.set((p.chestX + breathOffset) * DEG, 0, 0);
  rig.neck.rotation.set(p.neckX * DEG, 0, 0);

  rig.shoulderR.rotation.set(p.shoulderRX * DEG, 0, p.shoulderRZ * DEG);
  rig.elbowR.rotation.set(p.elbowRX * DEG, 0, 0);
  rig.shoulderL.rotation.set(p.shoulderLX * DEG, 0, p.shoulderLZ * DEG);
  rig.elbowL.rotation.set(p.elbowLX * DEG, 0, 0);

  rig.hipR.rotation.set(p.hipRX * DEG, 0, 0);
  rig.kneeR.rotation.set(p.kneeRX * DEG, 0, 0);
  rig.ankleR.rotation.set(p.ankleRX * DEG, 0, 0);

  rig.hipL.rotation.set(p.hipLX * DEG, 0, 0);
  rig.kneeL.rotation.set(p.kneeLX * DEG, 0, 0);
  rig.ankleL.rotation.set(p.ankleLX * DEG, 0, 0);
}

export default function PrayerViewer3D({
  step,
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
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [progress, setProgress] = useState(0.48); // Start right on the signature posture hold
  const [activeTip, setActiveTip] = useState<{ stepId: string; id: string } | null>(null);
  const [annotationsPos, setAnnotationsPos] = useState<ScreenAnnotation[]>([]);

  // Refs synced into the animation loop
  const stateRef = useRef({
    step,
    isPlaying: true,
    speed: 1 as 1 | 0.5,
    progress: 0.48,
    needsProgressSync: false,
    showSkeleton,
    cameraView,
    isTransitioningCam: false,
    camTargetPos: new THREE.Vector3(...CAMERA_PRESETS[cameraView].position),
    camTargetLook: new THREE.Vector3(...CAMERA_PRESETS[cameraView].target),
  });

  useEffect(() => {
    stateRef.current.step = step;
    // Snap gracefully to the iconic hold pose when switching steps (synced on next rAF tick)
    stateRef.current.progress = 0.48;
    stateRef.current.needsProgressSync = true;
  }, [step]);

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
    setProgress(0);
    setIsPlaying(true);
    const preset = CAMERA_PRESETS[step.defaultCamera];
    stateRef.current.camTargetPos.set(...preset.position);
    stateRef.current.camTargetLook.set(...preset.target);
    stateRef.current.isTransitioningCam = true;
    onCameraChange(step.defaultCamera);
  }, [step.defaultCamera, onCameraChange]);

  // Mount Three.js scene once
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
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    const initialPreset = CAMERA_PRESETS[stateRef.current.cameraView];
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.45;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(...initialPreset.target);
    controls.update();

    const cancelCamTransition = () => {
      stateRef.current.isTransitioningCam = false;
    };
    controls.addEventListener('start', cancelCamTransition);

    // Lighting — soft emerald-gold studio look
    const hemi = new THREE.HemisphereLight(0xfdfbf7, 0x0b3b2c, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5dc, 1.75);
    keyLight.position.set(2.8, 4.8, 2.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4af37, 0.85);
    rimLight.position.set(-2.8, 2.4, -2.5);
    scene.add(rimLight);

    // Architectural circular floor pedestal with subtle gold ring
    const floorGeom = new THREE.CircleGeometry(2.35, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x07261c,
      roughness: 0.88,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringGeom = new THREE.RingGeometry(1.52, 1.55, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const goldRing = new THREE.Mesh(ringGeom, ringMat);
    goldRing.rotation.x = -Math.PI / 2;
    goldRing.position.y = 0.004;
    scene.add(goldRing);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.28, 2.31, 64),
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.003;
    scene.add(outerRing);

    // Prayer Mat (Sajjada)
    const matTexture = createPrayerMatTexture();
    const matGeom = new THREE.BoxGeometry(0.92, 0.016, 1.66);
    const matSide = new THREE.MeshStandardMaterial({ color: 0x0b3b2c, roughness: 0.85 });
    const matTop = new THREE.MeshStandardMaterial({ map: matTexture, roughness: 0.8, metalness: 0.05 });
    const prayerMat = new THREE.Mesh(matGeom, [matSide, matSide, matTop, matSide, matSide, matSide]);
    prayerMat.position.set(0, 0.008, 0.06);
    prayerMat.receiveShadow = true;
    scene.add(prayerMat);

    // Subtle Qibla compass chevron on the front edge
    const qiblaChevron = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.12, 3),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.3 })
    );
    qiblaChevron.rotation.x = Math.PI / 2;
    qiblaChevron.position.set(0, 0.016, 1.02);
    scene.add(qiblaChevron);

    // Articulated Figure + Skeleton Overlay
    const rig = buildArticulatedFigure();
    scene.add(rig.root);
    scene.add(rig.skeletonGroup);
    scene.add(rig.angleArcGroup);

    // Reusable temporary vectors
    const vPelvis = new THREE.Vector3();
    const vSpine = new THREE.Vector3();
    const vChest = new THREE.Vector3();
    const vHead = new THREE.Vector3();
    const vShoulderR = new THREE.Vector3();
    const vElbowR = new THREE.Vector3();
    const vHandR = new THREE.Vector3();
    const vShoulderL = new THREE.Vector3();
    const vElbowL = new THREE.Vector3();
    const vHandL = new THREE.Vector3();
    const vHipR = new THREE.Vector3();
    const vKneeR = new THREE.Vector3();
    const vAnkleR = new THREE.Vector3();
    const vHipL = new THREE.Vector3();
    const vKneeL = new THREE.Vector3();
    const vAnkleL = new THREE.Vector3();
    const vProj = new THREE.Vector3();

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

      // Advance timeline
      if (st.isPlaying) {
        const dur = Math.max(4, st.step.durationSeconds);
        st.progress = (st.progress + (dt * st.speed) / dur) % 1;
      }

      // Compute pose interpolation across Entry -> Hold -> Exit
      const p = st.progress;
      let pose: JointPose;
      if (p < 0.28) {
        pose = interpolatePose(st.step.poseEntry, st.step.poseHold, easeInOutCubic(p / 0.28));
      } else if (p < 0.72) {
        pose = st.step.poseHold;
      } else {
        pose = interpolatePose(st.step.poseHold, st.step.poseExit, easeInOutCubic((p - 0.72) / 0.28));
      }

      const breath = Math.sin(elapsed * 2.1) * 0.9;
      applyPose(rig, pose, breath);
      rig.root.updateMatrixWorld(true);

      // Extract bone world coordinates
      rig.pelvis.getWorldPosition(vPelvis);
      rig.spine.getWorldPosition(vSpine);
      rig.chest.getWorldPosition(vChest);
      rig.head.getWorldPosition(vHead);
      rig.shoulderR.getWorldPosition(vShoulderR);
      rig.elbowR.getWorldPosition(vElbowR);
      rig.handR.getWorldPosition(vHandR);
      rig.shoulderL.getWorldPosition(vShoulderL);
      rig.elbowL.getWorldPosition(vElbowL);
      rig.handL.getWorldPosition(vHandL);
      rig.hipR.getWorldPosition(vHipR);
      rig.kneeR.getWorldPosition(vKneeR);
      rig.ankleR.getWorldPosition(vAnkleR);
      rig.hipL.getWorldPosition(vHipL);
      rig.kneeL.getWorldPosition(vKneeL);
      rig.ankleL.getWorldPosition(vAnkleL);

      // Update Skeleton & Balance Overlay
      rig.skeletonGroup.visible = st.showSkeleton;
      if (st.showSkeleton) {
        const arr = (rig.boneLines.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
        setSeg(arr, 0, vPelvis, vSpine);
        setSeg(arr, 1, vSpine, vChest);
        setSeg(arr, 2, vChest, vHead);
        setSeg(arr, 3, vChest, vShoulderR);
        setSeg(arr, 4, vShoulderR, vElbowR);
        setSeg(arr, 5, vElbowR, vHandR);
        setSeg(arr, 6, vChest, vShoulderL);
        setSeg(arr, 7, vShoulderL, vElbowL);
        setSeg(arr, 8, vElbowL, vHandL);
        setSeg(arr, 9, vPelvis, vHipR);
        setSeg(arr, 10, vHipR, vKneeR);
        setSeg(arr, 11, vKneeR, vAnkleR);
        setSeg(arr, 12, vPelvis, vHipL);
        setSeg(arr, 13, vHipL, vKneeL);
        setSeg(arr, 14, vKneeL, vAnkleL);
        rig.boneLines.geometry.attributes.position.needsUpdate = true;

        const pts = [
          vPelvis, vSpine, vChest, vHead,
          vShoulderR, vElbowR, vHandR,
          vShoulderL, vElbowL, vHandL,
          vHipR, vKneeR, vAnkleR,
          vHipL, vKneeL, vAnkleL,
        ];
        pts.forEach((pt, idx) => rig.boneJoints[idx]?.position.copy(pt));

        // Center of gravity plumb line
        const pArr = (rig.plumbLine.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
        const cogZ = (vPelvis.z + vChest.z) * 0.5;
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

      // Show 90° arc on Ruku during hold or whenever skeleton is active
      const showArc = Boolean(st.step.angleArc) && (st.showSkeleton || (p > 0.25 && p < 0.75));
      rig.angleArcGroup.visible = showArc;
      if (showArc) {
        rig.angleArcGroup.position.set(0, vPelvis.y, vPelvis.z);
      }

      // Smooth camera transition
      if (st.isTransitioningCam) {
        camera.position.lerp(st.camTargetPos, 0.085);
        controls.target.lerp(st.camTargetLook, 0.085);
        if (
          camera.position.distanceTo(st.camTargetPos) < 0.015 &&
          controls.target.distanceTo(st.camTargetLook) < 0.015
        ) {
          st.isTransitioningCam = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Throttled UI sync for timeline & 2D projected annotation pins (~20 fps)
      if (st.needsProgressSync || elapsed - lastUiSync > 0.05) {
        lastUiSync = elapsed;
        if (st.isPlaying || st.needsProgressSync) {
          st.needsProgressSync = false;
          setProgress(st.progress);
        }

        const w = container.clientWidth;
        const h = container.clientHeight;
        const projected: ScreenAnnotation[] = st.step.annotations.map((ann) => {
          let anchor = vSpine;
          if (ann.boneKey === 'head') anchor = vHead;
          else if (ann.boneKey === 'hands') anchor = vHandL;
          else if (ann.boneKey === 'knees') anchor = vKneeL;
          else if (ann.boneKey === 'feet') anchor = vAnkleL;
          else if (ann.boneKey === 'backAngle') anchor = vPelvis;

          vProj.set(
            anchor.x + ann.offset[0],
            anchor.y + ann.offset[1],
            anchor.z + ann.offset[2]
          );
          vProj.project(camera);
          const visible = vProj.z < 1 && vProj.x >= -0.95 && vProj.x <= 0.95 && vProj.y >= -0.9 && vProj.y <= 0.9;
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

    // Handle container resize cleanly (including fullscreen toggles & sidebar collapse)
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
  ];

  const activePhaseIdx = progress < 0.28 ? 0 : progress < 0.72 ? 1 : 2;
  const currentTime = progress * step.durationSeconds;

  return (
    <div
      className={`relative rounded-3xl overflow-hidden border-2 border-gold/40 shadow-[0_24px_60px_rgba(0,0,0,0.35)] flex flex-col ${
        isFullscreen
          ? 'fixed inset-3 md:inset-6 z-[70] rounded-3xl'
          : 'min-h-[480px] lg:min-h-[580px] h-full'
      }`}
      style={{
        background:
          theme === 'light'
            ? 'radial-gradient(circle at 50% 38%, #186248 0%, #0D3E2D 55%, #072219 100%)'
            : 'radial-gradient(circle at 50% 38%, #14533C 0%, #0B3B2C 45%, #051610 100%)',
      }}
    >
      {/* Subtle geometric background watermark */}
      <div
        className="absolute inset-0 opacity-[0.045] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l6 24 24 6-24 6-6 24-6-24-24-6 24-6z' fill='%23D4AF37'/%3E%3C/svg%3E")`,
          backgroundSize: '56px 56px',
        }}
      />

      {/* Top Overlay Header inside Viewer */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 p-3 md:p-4">
        {/* Step Dhikr Pill */}
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#071A12]/70 backdrop-blur-md border border-gold/35 text-gold shadow-lg">
          <span className="w-6 h-6 rounded-full bg-gold text-[#0B3B2C] text-xs font-bold font-tajawal flex items-center justify-center flex-shrink-0">
            {step.number}
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold font-tajawal text-white">{step.title[lng]}</span>
            <span className="text-xs font-quran text-gold-light/90">{step.dhikr}</span>
          </div>
        </div>

        {/* Camera Preset Pills + Skeleton & Fullscreen Quick Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          {cameraButtons.map((btn) => {
            const Icon = btn.icon;
            const active = cameraView === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onCameraChange(btn.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold font-tajawal flex items-center gap-1 transition-all border backdrop-blur-md cursor-pointer ${
                  active
                    ? 'bg-gold text-[#0B3B2C] border-gold shadow-[0_0_14px_rgba(212,175,55,0.45)]'
                    : 'bg-[#071A12]/65 text-gold-light/90 border-gold/30 hover:bg-gold/20 hover:border-gold/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{CAMERA_PRESETS[btn.id].label[lng]}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleSkeleton}
            title={SALAT_UI_TEXT.skeletonToggle[lng]}
            className={`p-1.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
              showSkeleton
                ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.4)]'
                : 'bg-[#071A12]/65 border-gold/30 text-gold hover:bg-gold/20'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? SALAT_UI_TEXT.exitFullscreenBtn[lng] : SALAT_UI_TEXT.fullscreenBtn[lng]}
            className="p-1.5 rounded-xl border border-gold/35 bg-[#071A12]/65 text-gold hover:bg-gold/20 backdrop-blur-md transition-all cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center 3D Canvas Area */}
      <div className="relative flex-1 min-h-[340px] w-full">
        {webglError ? (
          /* Clean SVG fallback when WebGL is unavailable */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-gold-light">
            <svg viewBox="0 0 260 220" className="w-60 h-52 opacity-90" fill="none">
              <line x1="20" y1="195" x2="240" y2="195" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
              {/* Simplified Ruku side profile fallback */}
              <circle cx="178" cy="96" r="14" stroke="#F9E498" strokeWidth="3" />
              <line x1="90" y1="98" x2="164" y2="98" stroke="#F9E498" strokeWidth="5" strokeLinecap="round" />
              <line x1="90" y1="98" x2="90" y2="190" stroke="#F9E498" strokeWidth="5" strokeLinecap="round" />
              <line x1="145" y1="100" x2="108" y2="152" stroke="#D4AF37" strokeWidth="4" strokeLinecap="round" />
              <path d="M90 124 A26 26 0 0 0 116 98" stroke="#34D399" strokeWidth="2.5" fill="none" />
              <text x="120" y="132" fill="#34D399" fontSize="12" fontWeight="bold">90°</text>
            </svg>
            <p className="text-sm font-tajawal text-white/90">{step.title[lng]}</p>
            <p className="text-xs text-gold/75 mt-1">{step.dhikrTranslation[lng]}</p>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          />
        )}

        {/* 2D Projected Floating Annotations (Hotspots) */}
        {!webglError &&
          annotationsPos.map((pos) => {
            if (!pos.visible) return null;
            const ann = step.annotations.find((a) => a.id === pos.id);
            if (!ann) return null;
            const isOpen = activeTip?.stepId === step.id && activeTip.id === ann.id;

            return (
              <div
                key={ann.id}
                style={{
                  left: `${pos.x}px`,
                  top: `${pos.y}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-10 pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => setActiveTip(isOpen ? null : { stepId: step.id, id: ann.id })}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold font-tajawal whitespace-nowrap shadow-xl backdrop-blur-md border transition-transform hover:scale-105 cursor-pointer ${
                    ann.accent
                      ? 'bg-[#0B3B2C]/90 border-gold text-gold-light shadow-[0_0_16px_rgba(212,175,55,0.45)]'
                      : 'bg-[#071A12]/80 border-gold/45 text-white/95'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      ann.accent ? 'bg-gold animate-pulse' : 'bg-emerald-300'
                    }`}
                  />
                  <span>{ann.label[lng]}</span>
                </button>

                {isOpen && (
                  <div className="mt-1.5 max-w-[210px] p-2.5 rounded-xl bg-[#071A12]/95 border border-gold/50 text-white text-[11px] font-noto-naskh leading-relaxed shadow-2xl backdrop-blur-xl">
                    {ann.detail[lng]}
                  </div>
                )}
              </div>
            );
          })}

        {/* Subtle interactive drag hint */}
        <div className="pointer-events-none absolute bottom-2 start-3 z-10 px-2.5 py-1 rounded-full bg-black/40 border border-gold/25 text-[10px] text-gold-light/80 font-tajawal backdrop-blur-sm">
          {lng === 'ar'
            ? 'اسحب للتدوير 360° • قرّب للتفاصيل'
            : lng === 'fr'
            ? 'Glisser pour pivoter 360° • Zoom'
            : 'Drag to orbit 360° • Scroll to zoom'}
        </div>

        {showSkeleton && (
          <div className="pointer-events-none absolute bottom-2 end-3 z-10 px-2.5 py-1 rounded-full bg-emerald-950/85 border border-emerald-400/50 text-[10px] text-emerald-200 font-tajawal backdrop-blur-sm flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{SALAT_UI_TEXT.skeletonToggle[lng]}</span>
          </div>
        )}
      </div>

      {/* Bottom Playback Bar */}
      <div className="relative z-20 p-3 md:p-4 bg-[#061811]/90 backdrop-blur-xl border-t border-gold/30 space-y-2.5">
        {/* Phase Labels */}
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

        {/* Scrubber + Buttons */}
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

          {/* Timeline Slider */}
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

          {/* Speed Selector */}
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
