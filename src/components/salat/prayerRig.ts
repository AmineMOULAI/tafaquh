import * as THREE from 'three';

const DEG = Math.PI / 180;

export type HandGestureId =
  | 'open-joined'       // Takbir / raised hands: straight, gently joined
  | 'open-spread'       // Relaxed wide
  | 'ruku-grip'         // Curled gripping kneecaps, visibly spread (tafriij al-asabi')
  | 'sujud-flat'        // Flat palms on mat, fingers joined toward Qibla (damm)
  | 'thigh-flat'        // Flat resting on thighs/knees, fingers gently joined
  | 'tashahhud-halaqa'  // Ring & pinky curled, thumb+middle ring (halaqa), index pointing
  | 'tashahhud-fold'    // Pinky/ring/middle curled, thumb at base of middle, index pointing
  | 'qabd-wrap'         // Right hand gently wrapping left wrist/forearm
  | 'relaxed';          // Natural slightly curved standing hands (sadl)

export interface FullJointPose {
  // Root pelvis placement on prayer mat (+Z faces Qibla/front, +Y up)
  pelvisX: number;
  pelvisY: number;
  pelvisZ: number;
  pelvisPitchX: number;
  pelvisRollZ: number;
  pelvisYawY: number;

  // 3-segment spine: lumbar, thoracic, cervical + head
  lumbarX: number;
  thoracicX: number;
  cervicalX: number;
  headX: number;
  headY: number;

  // Right arm (side = -1 in world when facing +Z)
  shoulderRX: number;
  shoulderRY: number;
  shoulderRZ: number;
  elbowRX: number;
  elbowRZ: number;
  wristRX: number;
  wristRY: number;
  wristRZ: number;
  handGestureR: HandGestureId;

  // Left arm (side = +1 in world when facing +Z)
  shoulderLX: number;
  shoulderLY: number;
  shoulderLZ: number;
  elbowLX: number;
  elbowLZ: number;
  wristLX: number;
  wristLY: number;
  wristLZ: number;
  handGestureL: HandGestureId;

  // Right leg & articulated foot/toes
  hipRX: number;
  hipRY: number;
  hipRZ: number;
  kneeRX: number;
  ankleRX: number;
  ankleRZ: number;
  toeBendRX: number; // positive curls toes upward relative to sole (tucked on floor)

  // Left leg & articulated foot/toes
  hipLX: number;
  hipLY: number;
  hipLZ: number;
  kneeLX: number;
  ankleLX: number;
  ankleLZ: number;
  toeBendLX: number;

  // Contact aura indicator positions (world-space XYZ, y ignored -> placed on mat)
  contacts: Array<{ x: number; z: number; r?: number }>;
  // Optional 0..1 blend weight for garment hem lift when sitting/prostrating
  tunicFlare?: number;
}

interface FingerRig {
  base: THREE.Group;
  proximal: THREE.Group;
  distal: THREE.Group;
}

interface HandRig {
  wrist: THREE.Group;
  palm: THREE.Group;
  thumb: FingerRig;
  index: FingerRig;
  middle: FingerRig;
  ring: FingerRig;
  pinky: FingerRig;
  // Current interpolated angle values (degrees) for smooth finger transitions
  state: Record<string, number>;
}

interface FootRig {
  ankle: THREE.Group;
  sole: THREE.Group;
  toePivot: THREE.Group;
  toes: THREE.Mesh[];
}

export interface ArticulatedPrayerRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  lumbarSpine: THREE.Group;
  thoracicSpine: THREE.Group;
  cervicalSpine: THREE.Group;
  head: THREE.Group;
  foreheadMarker: THREE.Object3D;

  shoulderR: THREE.Group;
  elbowR: THREE.Group;
  handR: HandRig;

  shoulderL: THREE.Group;
  elbowL: THREE.Group;
  handL: HandRig;

  hipR: THREE.Group;
  kneeR: THREE.Group;
  footR: FootRig;

  hipL: THREE.Group;
  kneeL: THREE.Group;
  footL: FootRig;

  // Garment parts whose transparency updates in skeleton mode
  garmentMaterials: THREE.MeshStandardMaterial[];
  tunicSkirt: THREE.Mesh;

  // Skeleton & Balance Overlay
  skeletonGroup: THREE.Group;
  boneLines: THREE.LineSegments;
  boneJoints: THREE.Mesh[];
  plumbLine: THREE.Line;
  plumbRing: THREE.Mesh;
  angle90Group: THREE.Group;
  axis180Line: THREE.Line;

  // Ground Contact Auras (up to 7 golden rings/glows)
  contactAuras: THREE.Mesh[];
}

interface FingerSpec {
  proxCurl: number;
  distCurl: number;
  spreadZ: number;
  thumbYawY?: number;
}

function getFingerTargets(gesture: HandGestureId, isRight: boolean): {
  thumb: FingerSpec;
  index: FingerSpec;
  middle: FingerSpec;
  ring: FingerSpec;
  pinky: FingerSpec;
} {
  const s = isRight ? 1 : -1;
  switch (gesture) {
    case 'open-spread':
      return {
        thumb: { proxCurl: 12, distCurl: 8, spreadZ: 34 * s, thumbYawY: -22 * s },
        index: { proxCurl: 6, distCurl: 5, spreadZ: 14 * s },
        middle: { proxCurl: 5, distCurl: 5, spreadZ: 2 * s },
        ring: { proxCurl: 6, distCurl: 5, spreadZ: -10 * s },
        pinky: { proxCurl: 8, distCurl: 6, spreadZ: -20 * s },
      };
    case 'ruku-grip':
      // Clearly spread fingers (tafriij al-asabi') curled around kneecaps
      return {
        thumb: { proxCurl: 36, distCurl: 30, spreadZ: 32 * s, thumbYawY: -36 * s },
        index: { proxCurl: 44, distCurl: 42, spreadZ: 17 * s },
        middle: { proxCurl: 46, distCurl: 44, spreadZ: 2 * s },
        ring: { proxCurl: 48, distCurl: 45, spreadZ: -13 * s },
        pinky: { proxCurl: 50, distCurl: 46, spreadZ: -25 * s },
      };
    case 'sujud-flat':
    case 'thigh-flat':
      // Flat fingers gently joined (damm) facing Qibla
      return {
        thumb: { proxCurl: 6, distCurl: 4, spreadZ: 16 * s, thumbYawY: -10 * s },
        index: { proxCurl: 4, distCurl: 2, spreadZ: 2 * s },
        middle: { proxCurl: 3, distCurl: 2, spreadZ: 0 },
        ring: { proxCurl: 4, distCurl: 2, spreadZ: -2 * s },
        pinky: { proxCurl: 5, distCurl: 3, spreadZ: -4 * s },
      };
    case 'tashahhud-halaqa':
      // Authentic Sunnah halaqa: ring & pinky folded, thumb + middle touch in a circle, index extended!
      return {
        thumb: { proxCurl: 36, distCurl: 26, spreadZ: -24 * s, thumbYawY: -62 * s },
        index: { proxCurl: 6, distCurl: 4, spreadZ: 4 * s },
        middle: { proxCurl: 78, distCurl: 64, spreadZ: 8 * s },
        ring: { proxCurl: 92, distCurl: 84, spreadZ: -3 * s },
        pinky: { proxCurl: 95, distCurl: 86, spreadZ: -6 * s },
      };
    case 'tashahhud-fold':
      // Alternative 53-gesture: pinky, ring, middle folded; thumb against middle knuckle; index extended
      return {
        thumb: { proxCurl: 42, distCurl: 30, spreadZ: -28 * s, thumbYawY: -68 * s },
        index: { proxCurl: 6, distCurl: 4, spreadZ: 4 * s },
        middle: { proxCurl: 90, distCurl: 84, spreadZ: 0 },
        ring: { proxCurl: 94, distCurl: 86, spreadZ: -2 * s },
        pinky: { proxCurl: 96, distCurl: 88, spreadZ: -4 * s },
      };
    case 'qabd-wrap':
      // Right hand softly gripping left wrist/forearm
      return {
        thumb: { proxCurl: 44, distCurl: 30, spreadZ: 22 * s, thumbYawY: -42 * s },
        index: { proxCurl: 56, distCurl: 52, spreadZ: 6 * s },
        middle: { proxCurl: 58, distCurl: 54, spreadZ: 1 * s },
        ring: { proxCurl: 60, distCurl: 54, spreadZ: -4 * s },
        pinky: { proxCurl: 62, distCurl: 55, spreadZ: -8 * s },
      };
    case 'relaxed':
      return {
        thumb: { proxCurl: 14, distCurl: 10, spreadZ: 18 * s, thumbYawY: -18 * s },
        index: { proxCurl: 14, distCurl: 12, spreadZ: 3 * s },
        middle: { proxCurl: 16, distCurl: 13, spreadZ: 0 },
        ring: { proxCurl: 18, distCurl: 15, spreadZ: -3 * s },
        pinky: { proxCurl: 20, distCurl: 16, spreadZ: -6 * s },
      };
    case 'open-joined':
    default:
      // Takbirat al-Ihram: straight palms facing Qibla, fingers comfortably together
      return {
        thumb: { proxCurl: 6, distCurl: 4, spreadZ: 20 * s, thumbYawY: -14 * s },
        index: { proxCurl: 2, distCurl: 2, spreadZ: 2 * s },
        middle: { proxCurl: 2, distCurl: 2, spreadZ: 0 },
        ring: { proxCurl: 2, distCurl: 2, spreadZ: -2 * s },
        pinky: { proxCurl: 3, distCurl: 2, spreadZ: -4 * s },
      };
  }
}

function buildHand(
  side: -1 | 1,
  skinMat: THREE.Material,
  skinCreaseMat: THREE.Material,
  nailMat: THREE.Material
): HandRig {
  const isRight = side === -1;
  const wrist = new THREE.Group();
  const palm = new THREE.Group();
  wrist.add(palm);

  // Subtle wrist joint capsule for clear articulation
  const wristJoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 12, 10),
    skinCreaseMat
  );
  wristJoint.scale.set(1.15, 0.85, 0.72);
  wrist.add(wristJoint);

  // Sculpted flat-ish palm (palm normal faces +Z when neutral, fingers extend -Y)
  const palmMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.078, 0.082, 0.024),
    skinMat
  );
  palmMesh.position.set(0, -0.044, 0);
  palmMesh.castShadow = true;
  palmMesh.receiveShadow = true;
  palm.add(palmMesh);

  // Rounded knuckle ridge so fingers connect organically
  const knuckleRidge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.014, 0.062, 6, 12),
    skinCreaseMat
  );
  knuckleRidge.rotation.z = Math.PI / 2;
  knuckleRidge.position.set(0, -0.084, 0);
  palm.add(knuckleRidge);

  // Slight thumb pad (thenar eminence)
  const thenar = new THREE.Mesh(
    new THREE.SphereGeometry(0.019, 10, 8),
    skinMat
  );
  thenar.position.set(isRight ? 0.028 : -0.028, -0.045, 0.008);
  thenar.scale.set(0.95, 1.35, 0.7);
  palm.add(thenar);

  const makeFinger = (
    x: number,
    y: number,
    z: number,
    proxLen: number,
    distLen: number,
    radius: number
  ): FingerRig => {
    const base = new THREE.Group();
    base.position.set(x, y, z);
    palm.add(base);

    const knuckle = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.08, 10, 8),
      skinCreaseMat
    );
    base.add(knuckle);

    const proximal = new THREE.Group();
    base.add(proximal);

    const pMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius, proxLen, 6, 10),
      skinMat
    );
    pMesh.position.set(0, -(proxLen * 0.5 + radius * 0.35), 0);
    pMesh.castShadow = true;
    proximal.add(pMesh);

    const midJointPosY = -(proxLen + radius * 0.9);
    const distal = new THREE.Group();
    distal.position.set(0, midJointPosY, 0);
    proximal.add(distal);

    const pipJoint = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.96, 8, 8),
      skinCreaseMat
    );
    distal.add(pipJoint);

    const dMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius * 0.88, distLen, 6, 10),
      skinMat
    );
    dMesh.position.set(0, -(distLen * 0.5 + radius * 0.25), 0);
    dMesh.castShadow = true;
    distal.add(dMesh);

    // Tiny subtle fingernail on back of hand (-Z) to make hand orientation unmistakably clear!
    const nail = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.25, radius * 1.35, 0.004),
      nailMat
    );
    nail.position.set(0, -(distLen + radius * 0.15), -radius * 0.82);
    distal.add(nail);

    return { base, proximal, distal };
  };

  // Medial-to-lateral finger order depends on Left vs Right palm facing +Z
  // Right hand (side=-1): thumb is on +X (medial toward body midline), pinky on -X
  // Left hand (side=+1): thumb is on -X, pinky on +X
  const s = isRight ? 1 : -1;
  const index = makeFinger(0.027 * s, -0.084, 0, 0.032, 0.028, 0.0092);
  const middle = makeFinger(0.009 * s, -0.087, 0, 0.036, 0.031, 0.0095);
  const ring = makeFinger(-0.010 * s, -0.085, 0, 0.033, 0.028, 0.0090);
  const pinky = makeFinger(-0.028 * s, -0.080, 0, 0.025, 0.023, 0.0078);
  const thumb = makeFinger(0.041 * s, -0.046, 0.006, 0.026, 0.024, 0.0108);

  return {
    wrist,
    palm,
    thumb,
    index,
    middle,
    ring,
    pinky,
    state: {},
  };
}

function buildFoot(
  side: -1 | 1,
  skinMat: THREE.Material,
  skinCreaseMat: THREE.Material,
  nailMat: THREE.Material
): FootRig {
  const isRight = side === -1;
  const ankle = new THREE.Group();

  // Visible sculpted ankle malleoli
  const ankleJoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 10),
    skinCreaseMat
  );
  ankleJoint.scale.set(0.95, 1.0, 1.05);
  ankle.add(ankleJoint);

  const malleolusOut = new THREE.Mesh(
    new THREE.SphereGeometry(0.016, 10, 8),
    skinCreaseMat
  );
  malleolusOut.position.set(side * 0.032, -0.008, -0.004);
  ankle.add(malleolusOut);

  const sole = new THREE.Group();
  ankle.add(sole);

  // Heel bone (calcaneus)
  const heel = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 14, 12),
    skinMat
  );
  heel.position.set(0, -0.042, -0.022);
  heel.scale.set(0.92, 0.78, 1.15);
  heel.castShadow = true;
  heel.receiveShadow = true;
  sole.add(heel);

  // Midfoot / Arch (tarsals + metatarsals)
  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(0.078, 0.042, 0.122),
    skinMat
  );
  arch.position.set(0, -0.046, 0.056);
  arch.castShadow = true;
  arch.receiveShadow = true;
  sole.add(arch);

  // Top instep slope (dorsum) for natural foot profile
  const instep = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.040, 0.115, 12),
    skinMat
  );
  instep.rotation.x = Math.PI / 2 - 0.18;
  instep.position.set(0, -0.026, 0.054);
  instep.scale.set(1.06, 0.85, 1.0);
  sole.add(instep);

  // Articulated Toe Pivot (metatarsal hinge) so toes bend realistically toward Qibla!
  const toePivot = new THREE.Group();
  toePivot.position.set(0, -0.054, 0.116);
  sole.add(toePivot);

  const ballRidge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.015, 0.052, 6, 10),
    skinCreaseMat
  );
  ballRidge.rotation.z = Math.PI / 2;
  toePivot.add(ballRidge);

  // 5 Distinct Anatomical Toes (Big toe medial, pinky toe lateral)
  const s = isRight ? 1 : -1;
  const toeDefs = [
    { x: 0.026 * s, len: 0.046, r: 0.0125 }, // Big toe (hallux)
    { x: 0.009 * s, len: 0.044, r: 0.0094 }, // 2nd
    { x: -0.007 * s, len: 0.039, r: 0.0088 }, // 3rd
    { x: -0.021 * s, len: 0.034, r: 0.0082 }, // 4th
    { x: -0.033 * s, len: 0.028, r: 0.0074 }, // Little toe
  ];

  const toes: THREE.Mesh[] = [];
  for (const td of toeDefs) {
    const toe = new THREE.Mesh(
      new THREE.CapsuleGeometry(td.r, td.len * 0.55, 6, 10),
      skinMat
    );
    toe.rotation.x = Math.PI / 2;
    toe.position.set(td.x, 0.001, td.len * 0.55);
    toe.castShadow = true;
    toe.receiveShadow = true;
    toePivot.add(toe);
    toes.push(toe);

    const tNail = new THREE.Mesh(
      new THREE.BoxGeometry(td.r * 1.25, 0.004, td.r * 1.15),
      nailMat
    );
    tNail.position.set(td.x, td.r * 0.92, td.len * 0.72);
    toePivot.add(tNail);
  }

  return { ankle, sole, toePivot, toes };
}

export function buildArticulatedPrayerRig(): ArticulatedPrayerRig {
  const root = new THREE.Group();

  // Garment materials (tracked for opacity: 0.25 in Skeleton Mode!)
  const qamisMat = new THREE.MeshStandardMaterial({
    color: 0xe9e4d5, // warm cream modest qamis
    roughness: 0.72,
    metalness: 0.02,
    transparent: false,
    opacity: 1,
  });
  const mantleMat = new THREE.MeshStandardMaterial({
    color: 0x165e45, // refined soft emerald trim / shoulder tunic
    roughness: 0.62,
    metalness: 0.06,
    transparent: false,
    opacity: 1,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc9a24b, // matte gold trim matching specs
    roughness: 0.35,
    metalness: 0.65,
    transparent: false,
    opacity: 1,
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    color: 0xd9d3c3, // soft cream fitted trousers stopping cleanly above ankle
    roughness: 0.75,
    metalness: 0.02,
    transparent: false,
    opacity: 1,
  });
  const garmentMaterials = [qamisMat, mantleMat, goldTrimMat, trouserMat];

  // Anatomical skin materials (always opaque & softly shaded so fingers/toes pop cleanly!)
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd2b391,
    roughness: 0.58,
    metalness: 0.02,
  });
  const skinCreaseMat = new THREE.MeshStandardMaterial({
    color: 0xbd9d7b,
    roughness: 0.65,
    metalness: 0.02,
  });
  const nailMat = new THREE.MeshStandardMaterial({
    color: 0xead8c3,
    roughness: 0.38,
    metalness: 0.05,
  });

  // PELVIS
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

  // Above-ankle modest qamis lower skirt (transparently shows knees/ankles in skeleton mode; subtle open split at bottom)
  const tunicSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.162, 0.215, 0.50, 24, 1, true),
    qamisMat
  );
  tunicSkirt.position.set(0, -0.26, 0);
  tunicSkirt.scale.set(1.08, 1, 0.85);
  tunicSkirt.material = qamisMat;
  tunicSkirt.castShadow = true;
  tunicSkirt.receiveShadow = true;
  qamisMat.side = THREE.DoubleSide;
  pelvis.add(tunicSkirt);

  const waistBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.148, 0.156, 0.036, 22),
    goldTrimMat
  );
  waistBand.position.set(0, 0.06, 0);
  waistBand.scale.set(1.12, 1, 0.84);
  pelvis.add(waistBand);

  // 1. LUMBAR SPINE (lower back)
  const lumbarSpine = new THREE.Group();
  lumbarSpine.position.set(0, 0.075, 0);
  pelvis.add(lumbarSpine);

  const lumbarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.138, 0.146, 0.19, 20),
    qamisMat
  );
  lumbarMesh.position.set(0, 0.095, 0);
  lumbarMesh.scale.set(1.12, 1, 0.82);
  lumbarMesh.castShadow = true;
  lumbarSpine.add(lumbarMesh);

  // 2. THORACIC SPINE (upper torso / chest)
  const thoracicSpine = new THREE.Group();
  thoracicSpine.position.set(0, 0.19, 0);
  lumbarSpine.add(thoracicSpine);

  const chestMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.178, 0.138, 0.30, 22),
    qamisMat
  );
  chestMesh.position.set(0, 0.15, 0);
  chestMesh.scale.set(1.12, 1, 0.78);
  chestMesh.castShadow = true;
  thoracicSpine.add(chestMesh);

  // Subtle vertical placket / gold stitching down chest center (+Z)
  const placket = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.24, 0.014),
    goldTrimMat
  );
  placket.position.set(0, 0.19, 0.134);
  thoracicSpine.add(placket);

  // Refined emerald shoulder yoke
  const shoulderBar = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.068, 0.31, 8, 16),
    mantleMat
  );
  shoulderBar.rotation.z = Math.PI / 2;
  shoulderBar.position.set(0, 0.27, 0);
  shoulderBar.castShadow = true;
  thoracicSpine.add(shoulderBar);

  // Collar
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.013, 10, 24),
    goldTrimMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.312, 0.005);
  thoracicSpine.add(collar);

  // 3. CERVICAL SPINE (neck) & HEAD
  const cervicalSpine = new THREE.Group();
  cervicalSpine.position.set(0, 0.315, 0.005);
  thoracicSpine.add(cervicalSpine);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.050, 0.058, 0.095, 16),
    skinMat
  );
  neckMesh.position.set(0, 0.045, 0);
  cervicalSpine.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.095, 0.008);
  cervicalSpine.add(head);

  // Respectful minimalist sculptural head (no eyes/mouth drawn)
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.106, 26, 22),
    skinMat
  );
  headMesh.position.set(0, 0.088, 0);
  headMesh.scale.set(0.90, 1.08, 0.98);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Subtle nose bridge bump (critical for visualizing forehead + nose contact in Sujud!)
  const noseBridge = new THREE.Mesh(
    new THREE.ConeGeometry(0.015, 0.036, 10),
    skinMat
  );
  noseBridge.rotation.x = Math.PI / 2 - 0.15;
  noseBridge.position.set(0, 0.072, 0.108);
  head.add(noseBridge);

  // Minimalist ears (important reference for Takbirat al-Ihram earlobe alignment!)
  const earGeom = new THREE.SphereGeometry(0.018, 10, 8);
  const earR = new THREE.Mesh(earGeom, skinCreaseMat);
  earR.position.set(-0.096, 0.078, -0.005);
  earR.scale.set(0.45, 1.15, 0.72);
  const earL = earR.clone();
  earL.position.x = 0.096;
  head.add(earR, earL);

  // Modest emerald kufi cap with crisp matte gold rim
  const capMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.102, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46),
    mantleMat
  );
  capMesh.position.set(0, 0.118, -0.006);
  capMesh.scale.set(0.93, 0.88, 1.0);
  head.add(capMesh);

  const capRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.096, 0.0075, 8, 24),
    goldTrimMat
  );
  capRim.rotation.x = Math.PI / 2;
  capRim.position.set(0, 0.120, -0.005);
  capRim.scale.set(0.94, 1.0, 1.0);
  head.add(capRim);

  // Marker positioned at forehead/nose bridge for live ground aura & annotation tracking
  const foreheadMarker = new THREE.Object3D();
  foreheadMarker.position.set(0, 0.115, 0.102);
  head.add(foreheadMarker);

  // ARMS — Rolled/fitted sleeves stopping cleanly above the wrists!
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.265, 0);
    thoracicSpine.add(shoulder);

    const upperArmSleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.050, 0.22, 8, 14),
      qamisMat
    );
    upperArmSleeve.position.set(0, -0.13, 0);
    upperArmSleeve.castShadow = true;
    shoulder.add(upperArmSleeve);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.265, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 12, 10),
      mantleMat
    );
    elbow.add(elbowJoint);

    // Rolled sleeve stopping 6cm above wrist so wrist joint & full hand are 100% exposed!
    const forearmSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.041, 0.045, 0.155, 14),
      qamisMat
    );
    forearmSleeve.position.set(0, -0.088, 0);
    forearmSleeve.castShadow = true;
    elbow.add(forearmSleeve);

    const cuffTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.043, 0.0085, 8, 18),
      goldTrimMat
    );
    cuffTrim.rotation.x = Math.PI / 2;
    cuffTrim.position.set(0, -0.165, 0);
    elbow.add(cuffTrim);

    // Exposed bare forearm down to the wrist
    const bareForearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.031, 0.068, 8, 12),
      skinMat
    );
    bareForearm.position.set(0, -0.205, 0);
    bareForearm.castShadow = true;
    elbow.add(bareForearm);

    const handRig = buildHand(side, skinMat, skinCreaseMat, nailMat);
    handRig.wrist.position.set(0, -0.258, 0);
    elbow.add(handRig.wrist);

    return { shoulder, elbow, handRig };
  };

  const rightArm = makeArm(-1);
  const leftArm = makeArm(1);

  // LEGS — Fitted trouser cuffs stopping cleanly above the ankles!
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.106, -0.02, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.34, 10, 14),
      trouserMat
    );
    thigh.position.set(0, -0.21, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    // Subtle knee cap shape
    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 14, 12),
      trouserMat
    );
    kneeCap.position.set(0, 0, 0.015);
    knee.add(kneeCap);

    // Shin trouser stopping ~7cm above ankle joint!
    const shinTrouser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.048, 0.30, 14),
      trouserMat
    );
    shinTrouser.position.set(0, -0.17, 0);
    shinTrouser.castShadow = true;
    knee.add(shinTrouser);

    const ankleCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.008, 8, 18),
      goldTrimMat
    );
    ankleCuff.rotation.x = Math.PI / 2;
    ankleCuff.position.set(0, -0.32, 0);
    knee.add(ankleCuff);

    // Exposed bare lower shin / Achilles / ankle so ankles & feet are 100% readable!
    const bareAnkle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.039, 0.036, 0.11, 14),
      skinMat
    );
    bareAnkle.position.set(0, -0.375, 0);
    bareAnkle.castShadow = true;
    knee.add(bareAnkle);

    const footRig = buildFoot(side, skinMat, skinCreaseMat, nailMat);
    footRig.ankle.position.set(0, -0.43, 0);
    knee.add(footRig.ankle);

    return { hip, knee, footRig };
  };

  const rightLeg = makeLeg(-1);
  const leftLeg = makeLeg(1);

  // SKELETON & BALANCE OVERLAY
  const skeletonGroup = new THREE.Group();
  skeletonGroup.visible = false;

  // 18 bone segments (3-segment spine + head + both arms/wrists + both legs/ankles/toes)
  const segCount = 18;
  const lineGeom = new THREE.BufferGeometry();
  lineGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segCount * 2 * 3), 3));
  const boneLines = new THREE.LineSegments(
    lineGeom,
    new THREE.LineBasicMaterial({ color: 0xf9e498, depthTest: false, transparent: true, opacity: 0.96 })
  );
  boneLines.renderOrder = 20;
  skeletonGroup.add(boneLines);

  const jointGeom = new THREE.SphereGeometry(0.022, 12, 10);
  const jointMat = new THREE.MeshBasicMaterial({ color: 0xc9a24b, depthTest: false, transparent: true, opacity: 0.98 });
  const boneJoints: THREE.Mesh[] = [];
  for (let i = 0; i < 19; i++) {
    const j = new THREE.Mesh(jointGeom, jointMat);
    j.renderOrder = 21;
    skeletonGroup.add(j);
    boneJoints.push(j);
  }

  // Vertical Center-of-Gravity Plumb Line
  const plumbLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.9, -0.25),
      new THREE.Vector3(0, 0.02, -0.25),
    ]),
    new THREE.LineDashedMaterial({
      color: 0x34d399,
      dashSize: 0.045,
      gapSize: 0.035,
      depthTest: false,
      transparent: true,
      opacity: 0.92,
    })
  );
  plumbLine.renderOrder = 19;
  skeletonGroup.add(plumbLine);

  const plumbRing = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.13, 32),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
      depthTest: false,
    })
  );
  plumbRing.rotation.x = -Math.PI / 2;
  plumbRing.position.set(0, 0.019, -0.25);
  plumbRing.renderOrder = 19;
  skeletonGroup.add(plumbRing);

  // 90° Angle Arc Indicator (Ruku)
  const angle90Group = new THREE.Group();
  const arcPts: THREE.Vector3[] = [];
  const arcR = 0.28;
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * (Math.PI / 2);
    arcPts.push(new THREE.Vector3(0.24, -Math.sin(a) * arcR, Math.cos(a) * arcR));
  }
  const arcLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arcPts),
    new THREE.LineBasicMaterial({ color: 0xf9e498, depthTest: false, transparent: true, opacity: 0.96 })
  );
  const refH = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.24, 0, 0),
      new THREE.Vector3(0.24, 0, 0.44),
    ]),
    new THREE.LineBasicMaterial({ color: 0xc9a24b, depthTest: false, transparent: true, opacity: 0.88 })
  );
  const refV = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.24, 0, 0),
      new THREE.Vector3(0.24, -0.44, 0),
    ]),
    new THREE.LineBasicMaterial({ color: 0xc9a24b, depthTest: false, transparent: true, opacity: 0.88 })
  );
  arcLine.renderOrder = 22;
  refH.renderOrder = 22;
  refV.renderOrder = 22;
  angle90Group.add(arcLine, refH, refV);
  angle90Group.visible = false;

  // 180° Vertical Spinal Axis Line (Qiyam / I'tidal)
  const axis180Line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.02, -0.25),
      new THREE.Vector3(0, 1.88, -0.25),
    ]),
    new THREE.LineDashedMaterial({
      color: 0xc9a24b,
      dashSize: 0.06,
      gapSize: 0.04,
      depthTest: false,
      transparent: true,
      opacity: 0.82,
    })
  );
  axis180Line.computeLineDistances();
  axis180Line.renderOrder = 19;
  axis180Line.visible = false;

  // 7 GOLDEN GROUND CONTACT AURAS (#C9A24B)
  const contactAuras: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.032, 0.088, 32),
      new THREE.MeshBasicMaterial({
        color: 0xc9a24b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.82,
        depthTest: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.021;
    disc.renderOrder = 15;
    disc.visible = false;
    contactAuras.push(disc);
  }

  return {
    root,
    pelvis,
    lumbarSpine,
    thoracicSpine,
    cervicalSpine,
    head,
    foreheadMarker,
    shoulderR: rightArm.shoulder,
    elbowR: rightArm.elbow,
    handR: rightArm.handRig,
    shoulderL: leftArm.shoulder,
    elbowL: leftArm.elbow,
    handL: leftArm.handRig,
    hipR: rightLeg.hip,
    kneeR: rightLeg.knee,
    footR: rightLeg.footRig,
    hipL: leftLeg.hip,
    kneeL: leftLeg.knee,
    footL: leftLeg.footRig,
    garmentMaterials,
    tunicSkirt,
    skeletonGroup,
    boneLines,
    boneJoints,
    plumbLine,
    plumbRing,
    angle90Group,
    axis180Line,
    contactAuras,
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function interpolateFullPose(a: FullJointPose, b: FullJointPose, t: number): FullJointPose {
  return {
    pelvisX: lerp(a.pelvisX, b.pelvisX, t),
    pelvisY: lerp(a.pelvisY, b.pelvisY, t),
    pelvisZ: lerp(a.pelvisZ, b.pelvisZ, t),
    pelvisPitchX: lerp(a.pelvisPitchX, b.pelvisPitchX, t),
    pelvisRollZ: lerp(a.pelvisRollZ, b.pelvisRollZ, t),
    pelvisYawY: lerp(a.pelvisYawY, b.pelvisYawY, t),
    lumbarX: lerp(a.lumbarX, b.lumbarX, t),
    thoracicX: lerp(a.thoracicX, b.thoracicX, t),
    cervicalX: lerp(a.cervicalX, b.cervicalX, t),
    headX: lerp(a.headX, b.headX, t),
    headY: lerp(a.headY, b.headY, t),
    shoulderRX: lerp(a.shoulderRX, b.shoulderRX, t),
    shoulderRY: lerp(a.shoulderRY, b.shoulderRY, t),
    shoulderRZ: lerp(a.shoulderRZ, b.shoulderRZ, t),
    elbowRX: lerp(a.elbowRX, b.elbowRX, t),
    elbowRZ: lerp(a.elbowRZ, b.elbowRZ, t),
    wristRX: lerp(a.wristRX, b.wristRX, t),
    wristRY: lerp(a.wristRY, b.wristRY, t),
    wristRZ: lerp(a.wristRZ, b.wristRZ, t),
    handGestureR: t < 0.5 ? a.handGestureR : b.handGestureR,
    shoulderLX: lerp(a.shoulderLX, b.shoulderLX, t),
    shoulderLY: lerp(a.shoulderLY, b.shoulderLY, t),
    shoulderLZ: lerp(a.shoulderLZ, b.shoulderLZ, t),
    elbowLX: lerp(a.elbowLX, b.elbowLX, t),
    elbowLZ: lerp(a.elbowLZ, b.elbowLZ, t),
    wristLX: lerp(a.wristLX, b.wristLX, t),
    wristLY: lerp(a.wristLY, b.wristLY, t),
    wristLZ: lerp(a.wristLZ, b.wristLZ, t),
    handGestureL: t < 0.5 ? a.handGestureL : b.handGestureL,
    hipRX: lerp(a.hipRX, b.hipRX, t),
    hipRY: lerp(a.hipRY, b.hipRY, t),
    hipRZ: lerp(a.hipRZ, b.hipRZ, t),
    kneeRX: lerp(a.kneeRX, b.kneeRX, t),
    ankleRX: lerp(a.ankleRX, b.ankleRX, t),
    ankleRZ: lerp(a.ankleRZ, b.ankleRZ, t),
    toeBendRX: lerp(a.toeBendRX, b.toeBendRX, t),
    hipLX: lerp(a.hipLX, b.hipLX, t),
    hipLY: lerp(a.hipLY, b.hipLY, t),
    hipLZ: lerp(a.hipLZ, b.hipLZ, t),
    kneeLX: lerp(a.kneeLX, b.kneeLX, t),
    ankleLX: lerp(a.ankleLX, b.ankleLX, t),
    ankleLZ: lerp(a.ankleLZ, b.ankleLZ, t),
    toeBendLX: lerp(a.toeBendLX, b.toeBendLX, t),
    contacts: t < 0.35 ? a.contacts : b.contacts,
    tunicFlare: lerp(a.tunicFlare ?? 1, b.tunicFlare ?? 1, t),
  };
}

function applyHandGestureSmooth(hand: HandRig, gesture: HandGestureId, isRight: boolean, dt: number) {
  const targets = getFingerTargets(gesture, isRight);
  const k = Math.min(1, dt * 10);

  const update = (key: string, target: number) => {
    const cur = hand.state[key] ?? target;
    const next = cur + (target - cur) * k;
    hand.state[key] = next;
    return next;
  };

  const fingers: Array<['thumb' | 'index' | 'middle' | 'ring' | 'pinky', FingerRig, FingerSpec]> = [
    ['thumb', hand.thumb, targets.thumb],
    ['index', hand.index, targets.index],
    ['middle', hand.middle, targets.middle],
    ['ring', hand.ring, targets.ring],
    ['pinky', hand.pinky, targets.pinky],
  ];

  for (const [name, rig, spec] of fingers) {
    const pCurl = update(`${name}_p`, spec.proxCurl);
    const dCurl = update(`${name}_d`, spec.distCurl);
    const spread = update(`${name}_s`, spec.spreadZ);
    const yaw = update(`${name}_y`, spec.thumbYawY ?? 0);

    // Curl toward palm (+Z) -> rotate around X by negative degrees!
    rig.base.rotation.set(0, yaw * DEG, spread * DEG);
    rig.proximal.rotation.set(-pCurl * DEG, 0, 0);
    rig.distal.rotation.set(-dCurl * DEG, 0, 0);
  }
}

export function applyFullPose(
  rig: ArticulatedPrayerRig,
  p: FullJointPose,
  breath: number,
  dt: number,
  elapsed: number,
  showSkeleton: boolean
) {
  rig.pelvis.position.set(p.pelvisX, p.pelvisY, p.pelvisZ);
  rig.pelvis.rotation.set(p.pelvisPitchX * DEG, p.pelvisYawY * DEG, p.pelvisRollZ * DEG);

  rig.lumbarSpine.rotation.set((p.lumbarX + breath * 0.4) * DEG, 0, 0);
  rig.thoracicSpine.rotation.set((p.thoracicX + breath * 0.8) * DEG, 0, 0);
  rig.cervicalSpine.rotation.set(p.cervicalX * DEG, 0, 0);
  rig.head.rotation.set(p.headX * DEG, p.headY * DEG, 0);

  // Subtle hem flare when sitting/kneeling so garment doesn't slice tightly
  const flare = p.tunicFlare ?? 1;
  rig.tunicSkirt.scale.set(1.08 * flare, flare < 0.85 ? 0.68 : 1, 0.85 * flare);
  rig.tunicSkirt.visible = flare > 0.35;

  // Arms + Wrists
  rig.shoulderR.rotation.set(p.shoulderRX * DEG, p.shoulderRY * DEG, p.shoulderRZ * DEG);
  rig.elbowR.rotation.set(p.elbowRX * DEG, 0, p.elbowRZ * DEG);
  rig.handR.wrist.rotation.set(p.wristRX * DEG, p.wristRY * DEG, p.wristRZ * DEG);
  applyHandGestureSmooth(rig.handR, p.handGestureR, true, dt);

  rig.shoulderL.rotation.set(p.shoulderLX * DEG, p.shoulderLY * DEG, p.shoulderLZ * DEG);
  rig.elbowL.rotation.set(p.elbowLX * DEG, 0, p.elbowLZ * DEG);
  rig.handL.wrist.rotation.set(p.wristLX * DEG, p.wristLY * DEG, p.wristLZ * DEG);
  applyHandGestureSmooth(rig.handL, p.handGestureL, false, dt);

  // Legs + Ankles + Articulated Toes
  rig.hipR.rotation.set(p.hipRX * DEG, p.hipRY * DEG, p.hipRZ * DEG);
  rig.kneeR.rotation.set(p.kneeRX * DEG, 0, 0);
  rig.footR.ankle.rotation.set(p.ankleRX * DEG, 0, p.ankleRZ * DEG);
  rig.footR.toePivot.rotation.set(-p.toeBendRX * DEG, 0, 0);

  rig.hipL.rotation.set(p.hipLX * DEG, p.hipLY * DEG, p.hipLZ * DEG);
  rig.kneeL.rotation.set(p.kneeLX * DEG, 0, 0);
  rig.footL.ankle.rotation.set(p.ankleLX * DEG, 0, p.ankleLZ * DEG);
  rig.footL.toePivot.rotation.set(-p.toeBendLX * DEG, 0, 0);

  // Toggle garment semi-transparency (opacity: 0.25) when Skeleton Mode is enabled!
  const targetOpacity = showSkeleton ? 0.25 : 1.0;
  for (const mat of rig.garmentMaterials) {
    if (mat.opacity !== targetOpacity) {
      mat.opacity = targetOpacity;
      mat.transparent = showSkeleton;
      mat.depthWrite = !showSkeleton;
      mat.needsUpdate = true;
    }
  }

  // Update Golden Ground Contact Auras (#C9A24B)
  const pulse = 0.88 + Math.sin(elapsed * 3.2) * 0.12;
  for (let i = 0; i < rig.contactAuras.length; i++) {
    const aura = rig.contactAuras[i];
    const c = p.contacts[i];
    if (c) {
      aura.visible = true;
      aura.position.set(c.x, 0.021, c.z);
      const rScale = (c.r ?? 1) * (showSkeleton ? 1.25 : 1.0) * pulse;
      aura.scale.set(rScale, rScale, 1);
      (aura.material as THREE.MeshBasicMaterial).opacity = showSkeleton ? 0.92 : 0.62;
    } else {
      aura.visible = false;
    }
  }
}
