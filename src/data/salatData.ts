import { FullJointPose } from '@/components/salat/prayerRig';

export type MadhhabId = 'hanbali' | 'maliki' | 'shafii' | 'hanafi';
export type CameraViewId = 'orbit' | 'side' | 'front' | 'top' | 'hands' | 'feet';
export type LangCode = 'ar' | 'en' | 'fr';

export interface LocalizedText {
  ar: string;
  en: string;
  fr: string;
}

export interface AnnotationPoint {
  id: string;
  boneKey: 'head' | 'spine' | 'hands' | 'knees' | 'feet' | 'backAngle';
  offset: [number, number, number];
  label: LocalizedText;
  detail: LocalizedText;
  accent?: boolean;
}

export interface AnatomyGuide {
  hands: LocalizedText;
  feet: LocalizedText;
  back: LocalizedText;
}

export interface MadhhabRule {
  heading: LocalizedText;
  points: {
    ar: string[];
    en: string[];
    fr: string[];
  };
  rulingBadge: LocalizedText;
  keyDifference: LocalizedText;
  // Optional 3D posture override so switching madhhab visibly updates the character!
  poseHoldOverride?: Partial<FullJointPose>;
}

export interface PrayerStepData {
  id: string;
  number: number;
  title: LocalizedText;
  shortTitle: LocalizedText;
  transliteration: string;
  dhikr: string;
  dhikrTranslation: LocalizedText;
  phases: [LocalizedText, LocalizedText, LocalizedText];
  durationSeconds: number;
  defaultCamera: CameraViewId;
  poseEntry: FullJointPose;
  poseHold: FullJointPose;
  poseExit: FullJointPose;
  angleBadge?: {
    degrees: number;
    label: LocalizedText;
  };
  contactCountBadge?: LocalizedText;
  supportsTashahhudToggle?: boolean;
  anatomyGuide: AnatomyGuide;
  annotations: AnnotationPoint[];
  hadith: {
    arabic: string;
    source: LocalizedText;
    translation: LocalizedText;
  };
  audioScript: LocalizedText;
  madhhabs: Record<MadhhabId, MadhhabRule>;
}

export const MADHHABS: { id: MadhhabId; label: LocalizedText; shortLabel: LocalizedText; color: string }[] = [
  {
    id: 'hanbali',
    label: { ar: 'المذهب الحنبلي', en: 'Hanbali School', fr: 'École Hanbalite' },
    shortLabel: { ar: 'الحنبلي', en: 'Hanbali', fr: 'Hanbalite' },
    color: '#D4AF37',
  },
  {
    id: 'maliki',
    label: { ar: 'المذهب المالكي', en: 'Maliki School', fr: 'École Malékite' },
    shortLabel: { ar: 'المالكي', en: 'Maliki', fr: 'Malékite' },
    color: '#34D399',
  },
  {
    id: 'shafii',
    label: { ar: 'المذهب الشافعي', en: 'Shafi‘i School', fr: 'École Chaféite' },
    shortLabel: { ar: 'الشافعي', en: 'Shafi‘i', fr: 'Chaféite' },
    color: '#60A5FA',
  },
  {
    id: 'hanafi',
    label: { ar: 'المذهب الحنفي', en: 'Hanafi School', fr: 'École Hanafite' },
    shortLabel: { ar: 'الحنفي', en: 'Hanafi', fr: 'Hanafite' },
    color: '#F59E0B',
  },
];

// ===== PRECISION ANATOMICAL KEYFRAMES (Right-handed Y-up, +Z = Qibla, -X = Right, +X = Left) =====

const STANDING_CONTACTS = [
  { x: -0.106, z: -0.19, r: 1.05 },
  { x: 0.106, z: -0.19, r: 1.05 },
];

export const POSE_STANDING_SADL: FullJointPose = {
  pelvisX: 0, pelvisY: 0.955, pelvisZ: -0.25,
  pelvisPitchX: 0, pelvisRollZ: 0, pelvisYawY: 0,
  lumbarX: 0, thoracicX: 0, cervicalX: 0, headX: 8, headY: 0,
  shoulderRX: 0, shoulderRY: 0, shoulderRZ: -7, elbowRX: -8, elbowRZ: 0,
  wristRX: 0, wristRY: 75, wristRZ: 0, handGestureR: 'relaxed',
  shoulderLX: 0, shoulderLY: 0, shoulderLZ: 7, elbowLX: -8, elbowLZ: 0,
  wristLX: 0, wristLY: -75, wristLZ: 0, handGestureL: 'relaxed',
  hipRX: 0, hipRY: 0, hipRZ: 0, kneeRX: 0, ankleRX: 0, ankleRZ: 0, toeBendRX: 0,
  hipLX: 0, hipLY: 0, hipLZ: 0, kneeLX: 0, ankleLX: 0, ankleLZ: 0, toeBendLX: 0,
  contacts: STANDING_CONTACTS,
  tunicFlare: 1.0,
};

// Takbir — Shoulder Level (Maliki / Hanbali default)
export const POSE_TAKBIR_SHOULDERS: FullJointPose = {
  ...POSE_STANDING_SADL,
  headX: 6,
  shoulderRX: -68, shoulderRY: -12, shoulderRZ: -24, elbowRX: -102, elbowRZ: 0,
  wristRX: 14, wristRY: 0, wristRZ: 0, handGestureR: 'open-joined',
  shoulderLX: -68, shoulderLY: 12, shoulderLZ: 24, elbowLX: -102, elbowLZ: 0,
  wristLX: 14, wristLY: 0, wristLZ: 0, handGestureL: 'open-joined',
};

// Takbir — Ear Level (Hanafi / Shafi'i)
export const POSE_TAKBIR_EARS: Partial<FullJointPose> = {
  shoulderRX: -92, shoulderRY: -10, shoulderRZ: -26, elbowRX: -96,
  wristRX: 16, wristRY: 0, wristRZ: 0, handGestureR: 'open-joined',
  shoulderLX: -92, shoulderLY: 10, shoulderLZ: 26, elbowLX: -96,
  wristLX: 16, wristLY: 0, wristLZ: 0, handGestureL: 'open-joined',
};

// Qiyam — Folded hands (Qabd) below chest / above navel (Shafi'i / general)
export const POSE_QIYAM_QABD_CHEST: FullJointPose = {
  ...POSE_STANDING_SADL,
  lumbarX: 1, thoracicX: 1, headX: 13,
  // Left hand flat near center below chest; Right hand wrapping left wrist/back of hand
  shoulderLX: -30, shoulderLY: 22, shoulderLZ: 14, elbowLX: -94, elbowLZ: 0,
  wristLX: 12, wristLY: -65, wristLZ: 8, handGestureL: 'open-joined',
  shoulderRX: -34, shoulderRY: -26, shoulderRZ: -14, elbowRX: -96, elbowRZ: 0,
  wristRX: 10, wristRY: 62, wristRZ: -10, handGestureR: 'qabd-wrap',
};

// Qiyam — Below navel (Hanafi / Hanbali)
const POSE_QIYAM_NAVEL: Partial<FullJointPose> = {
  shoulderLX: -18, shoulderLY: 22, shoulderLZ: 16, elbowLX: -82,
  wristLX: 8, wristLY: -60, wristLZ: 10, handGestureL: 'open-joined',
  shoulderRX: -22, shoulderRY: -24, shoulderRZ: -16, elbowRX: -84,
  wristRX: 6, wristRY: 58, wristRZ: -12, handGestureR: 'qabd-wrap',
};

// Ruku — Exact 90° Flat Back, palms gripping kneecaps with SPREAD fingers (tafriij)
export const POSE_RUKU: FullJointPose = {
  pelvisX: 0, pelvisY: 0.955, pelvisZ: -0.25,
  // Pelvis 38° + Lumbar 26° + Thoracic 26° = EXACT 90° FLAT BACK parallel to mat!
  pelvisPitchX: 38, pelvisRollZ: 0, pelvisYawY: 0,
  lumbarX: 26, thoracicX: 26, cervicalX: 0, headX: 0, headY: 0,
  // Arms straight down-back gripping kneecaps with visibly spread fingers (tafriij)
  shoulderRX: -46, shoulderRY: 8, shoulderRZ: 10, elbowRX: -8, elbowRZ: 0,
  wristRX: 18, wristRY: 0, wristRZ: 0, handGestureR: 'ruku-grip',
  shoulderLX: -46, shoulderLY: -8, shoulderLZ: -10, elbowLX: -8, elbowLZ: 0,
  wristLX: 18, wristLY: 0, wristLZ: 0, handGestureL: 'ruku-grip',
  hipRX: -38, hipRY: 0, hipRZ: 0, kneeRX: 2, ankleRX: -2, ankleRZ: 0, toeBendRX: 0,
  hipLX: -38, hipLY: 0, hipLZ: 0, kneeLX: 2, ankleLX: -2, ankleLZ: 0, toeBendLX: 0,
  contacts: STANDING_CONTACTS,
  tunicFlare: 0.85,
};

// Sujud — Exact 7 Points of Contact (al-a'da al-sab'a), elbows OFF the mat, toes tucked to Qibla!
export const POSE_SUJUD: FullJointPose = {
  pelvisX: 0, pelvisY: 0.44, pelvisZ: -0.36,
  pelvisPitchX: 0, pelvisRollZ: 0, pelvisYawY: 0,
  // Forehead + nose rest squarely on mat (y ≈ 0.04)
  lumbarX: 86, thoracicX: 56, cervicalX: 6, headX: 0, headY: 0,
  // Palms flat beside shoulders/ears (y ≈ 0.023), fingers joined to Qibla, elbows LIFTED!
  shoulderRX: -128, shoulderRY: -14, shoulderRZ: -18, elbowRX: -80, elbowRZ: 0,
  wristRX: -42, wristRY: 0, wristRZ: 0, handGestureR: 'sujud-flat',
  shoulderLX: -128, shoulderLY: 14, shoulderLZ: 18, elbowLX: -80, elbowLZ: 0,
  wristLX: -42, wristLY: 0, wristLZ: 0, handGestureL: 'sujud-flat',
  // Knees grounded (y ≈ 0.028), ankles raised, ALL toes tucked forward toward Qibla (y ≈ 0.045)!
  hipRX: -24, hipRY: 0, hipRZ: -4, kneeRX: 132, ankleRX: -18, ankleRZ: 0, toeBendRX: 60,
  hipLX: -24, hipLY: 0, hipLZ: 4, kneeLX: 132, ankleLX: -18, ankleLZ: 0, toeBendLX: 60,
  contacts: [
    { x: 0, z: 0.08, r: 0.95 },       // 1. Forehead + nose
    { x: -0.33, z: 0.16, r: 0.85 },   // 2. Right palm
    { x: 0.33, z: 0.16, r: 0.85 },    // 3. Left palm
    { x: -0.14, z: -0.19, r: 0.9 },   // 4. Right knee
    { x: 0.14, z: -0.19, r: 0.9 },    // 5. Left knee
    { x: -0.12, z: -0.62, r: 0.8 },   // 6. Right toes
    { x: 0.12, z: -0.62, r: 0.8 },    // 7. Left toes
  ],
  tunicFlare: 0.25,
};

// Julus / Iftirash — Sitting on flat LEFT foot; RIGHT foot upright with toes bent toward Qibla!
export const POSE_JULUS_IFTIRASH: FullJointPose = {
  pelvisX: 0, pelvisY: 0.34, pelvisZ: -0.36,
  pelvisPitchX: 0, pelvisRollZ: 0, pelvisYawY: 0,
  lumbarX: 6, thoracicX: 4, cervicalX: 0, headX: 14, headY: 0,
  // Hands flat resting gently on thighs near knees, fingers joined toward Qibla
  shoulderRX: -26, shoulderRY: 4, shoulderRZ: 8, elbowRX: -28, elbowRZ: 0,
  wristRX: -12, wristRY: 0, wristRZ: 0, handGestureR: 'thigh-flat',
  shoulderLX: -26, shoulderLY: -4, shoulderLZ: -8, elbowLX: -28, elbowLZ: 0,
  wristLX: -12, wristLY: 0, wristLZ: 0, handGestureL: 'thigh-flat',
  // RIGHT leg: upright foot, toes bent forward toward Qibla!
  hipRX: -58, hipRY: -4, hipRZ: -4, kneeRX: 142, ankleRX: 20, ankleRZ: 0, toeBendRX: 62,
  // LEFT leg: flat foot under seat (Iftirash)
  hipLX: -60, hipLY: 6, hipLZ: 4, kneeLX: 146, ankleLX: 68, ankleLZ: -10, toeBendLX: 4,
  contacts: [
    { x: -0.14, z: 0.00, r: 0.85 },   // Right knee
    { x: 0.14, z: 0.01, r: 0.85 },    // Left knee
    { x: -0.10, z: -0.44, r: 0.8 },   // Right upright toes
    { x: 0.08, z: -0.42, r: 1.0 },    // Left flat foot (Iftirash)
  ],
  tunicFlare: 0.25,
};

// Tashahhud variation (Iftirash + Halaqa / pointing index!)
export const POSE_TASHAHHUD_HALAQA_OVERRIDE: Partial<FullJointPose> = {
  shoulderRX: -28, shoulderRY: 6, shoulderRZ: 8, elbowRX: -32,
  wristRX: -6, wristRY: 12, wristRZ: -12,
  handGestureR: 'tashahhud-halaqa',
};

// Tawarruk — Left hip resting directly ON MAT, left foot passing under right shin & emerging right, right foot upright!
export const POSE_TAWARRUK: FullJointPose = {
  pelvisX: 0.04, pelvisY: 0.32, pelvisZ: -0.38,
  pelvisPitchX: 0, pelvisRollZ: 8, pelvisYawY: -6,
  lumbarX: 6, thoracicX: 4, cervicalX: 0, headX: 14, headY: 4,
  // Right hand performing Tashahhud halaqa + index pointing toward Qibla!
  shoulderRX: -28, shoulderRY: 6, shoulderRZ: 8, elbowRX: -32, elbowRZ: 0,
  wristRX: -6, wristRY: 12, wristRZ: -12, handGestureR: 'tashahhud-halaqa',
  // Left hand flat on left thigh near knee
  shoulderLX: -24, shoulderLY: -4, shoulderLZ: -8, elbowLX: -28, elbowLZ: 0,
  wristLX: -12, wristLY: 0, wristLZ: 0, handGestureL: 'thigh-flat',
  // RIGHT leg: upright foot with toes tucked toward Qibla
  hipRX: -58, hipRY: -8, hipRZ: -6, kneeRX: 140, ankleRX: 20, ankleRZ: 0, toeBendRX: 62,
  // LEFT leg: angled inward passing UNDER the right shin toward the right side!
  hipLX: -62, hipLY: 28, hipLZ: 10, kneeLX: 146, ankleLX: 56, ankleLZ: -18, toeBendLX: 8,
  contacts: [
    { x: 0.09, z: -0.38, r: 1.05 },   // Left hip grounded on mat
    { x: -0.14, z: -0.02, r: 0.85 },  // Right knee
    { x: 0.21, z: -0.00, r: 0.85 },   // Left knee
    { x: -0.08, z: -0.44, r: 0.8 },   // Right upright toes
    { x: -0.20, z: -0.30, r: 0.78 },  // Left foot emerging on right side
  ],
  tunicFlare: 0.25,
};

// ===== HELPER TO RESOLVE FINAL POSE WITH MADHHAB + TASHAHHUD OVERRIDE =====
export function getResolvedStepPose(
  step: PrayerStepData,
  madhhab: MadhhabId,
  enableTashahhud: boolean
): { entry: FullJointPose; hold: FullJointPose; exit: FullJointPose } {
  const override = step.madhhabs[madhhab].poseHoldOverride;
  let hold: FullJointPose = override ? { ...step.poseHold, ...override } : step.poseHold;
  if (step.supportsTashahhudToggle && enableTashahhud) {
    const gesture = madhhab === 'hanafi' ? 'tashahhud-fold' : 'tashahhud-halaqa';
    hold = {
      ...hold,
      ...POSE_TASHAHHUD_HALAQA_OVERRIDE,
      handGestureR: gesture,
    };
  }
  return { entry: step.poseEntry, hold, exit: step.poseExit };
}

export const PRAYER_STEPS: PrayerStepData[] = [
  {
    id: 'takbir',
    number: 1,
    title: { ar: 'تكبيرة الإحرام', en: 'Takbirat al-Ihram', fr: 'Takbirat al-Ihram' },
    shortTitle: { ar: 'التكبيرة', en: 'Takbir', fr: 'Takbir' },
    transliteration: 'Takbīrat al-Iḥrām',
    dhikr: 'اللَّهُ أَكْبَرُ',
    dhikrTranslation: {
      ar: 'بها ينعقد الدخول في الصلاة ويستحضر المصلي عظمة ربه.',
      en: 'Allah is the Greatest — consecrates entry into prayer.',
      fr: 'Allah est le Plus Grand — ouvre la prière sacrée.',
    },
    phases: [
      { ar: 'استقبال القبلة', en: 'Face Qibla', fr: 'Face Qibla' },
      { ar: 'رفع اليدين والتكبير', en: 'Raise & Takbir', fr: 'Élévation' },
      { ar: 'القبض والسكينة', en: 'Settle Hands', fr: 'Pose mains' },
    ],
    durationSeconds: 8,
    defaultCamera: 'front',
    poseEntry: POSE_STANDING_SADL,
    poseHold: POSE_TAKBIR_SHOULDERS,
    poseExit: POSE_QIYAM_QABD_CHEST,
    angleBadge: { degrees: 180, label: { ar: '180° اعتدال القامة', en: '180° Upright Spine', fr: '180° Colonne droite' } },
    anatomyGuide: {
      hands: {
        ar: 'الكفّان مفتوحتان نحو القبلة، الأصابع ممدودة ومضمومة برفق، حذو المنكبين (مالكي/حنبلي) أو فروع الأذنين (حنفي/شافعي).',
        en: 'Palms facing Qibla, fingers extended & gently joined, at shoulder level (Maliki/Hanbali) or earlobes (Hanafi/Shafi‘i).',
        fr: 'Paumes vers la Qibla, doigts tendus et joints, aux épaules (Malékite/Hanbalite) ou oreilles (Hanafite/Chaféite).',
      },
      feet: {
        ar: 'القدمان متوازيتان بمقدار عرض الكتفين، والأصابع متجهة بدقة نحو القبلة.',
        en: 'Feet parallel at shoulder width, toes pointing strictly toward the Qibla.',
        fr: 'Pieds parallèles largeur d’épaules, orteils strictement vers la Qibla.',
      },
      back: {
        ar: 'العمود الفقري معتدل تماماً بزاوية 180° والنظر متجه لموضع السجود.',
        en: 'Spine fully upright (180°), gaze lowered toward the prostration point.',
        fr: 'Colonne verticale (180°), regard posé vers le lieu de prosternation.',
      },
    },
    annotations: [
      {
        id: 'takbir-hands',
        boneKey: 'hands',
        offset: [0.22, 0.14, 0.08],
        label: { ar: 'حذو المنكبين / الأذنين', en: 'Shoulder / Ear Level', fr: 'Épaules / Oreilles' },
        detail: {
          ar: 'يتغير ارتفاع اليدين تلقائياً عند تبديل المذهب الفقهي!',
          en: 'Hand height shifts live when switching schools!',
          fr: 'La hauteur des mains change selon l’école choisie !',
        },
        accent: true,
      },
      {
        id: 'takbir-feet',
        boneKey: 'feet',
        offset: [0.28, 0.08, 0.1],
        label: { ar: 'قدمان متوازيتان للقبلة', en: 'Feet Aligned to Qibla', fr: 'Pieds vers la Qibla' },
        detail: {
          ar: 'استقرار الكعبين والأصابع على عرض الكتفين.',
          en: 'Heels and toes planted evenly shoulder-width apart.',
          fr: 'Talons et orteils bien ancrés largeur d’épaules.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «مِفْتَاحُ الصَّلَاةِ الطُّهُورُ، وَتَحْرِيمُهَا التَّكْبِيرُ، وَتَحْلِيلُهَا التَّسْلِيمُ».',
      source: { ar: 'رواه أبو داود والترمذي', en: 'Abu Dawud & al-Tirmidhi', fr: 'Abu Dawud & al-Tirmidhi' },
      translation: {
        ar: 'التكبير ركن افتتاحي لا تنعقد الصلاة إلا به.',
        en: '“The key to prayer is purification; its opening is the Takbir, and its conclusion is the Taslim.”',
        fr: '« La clé de la prière est la purification ; son ouverture est le Takbir, sa clôture le Taslim. »',
      },
    },
    audioScript: {
      ar: 'تكبيرة الإحرام هي الركن الأول. يستقبل المصلي القبلة مستوياً بقدمين متوازيتين، ويرفع يديه مضمومتي الأصابع حذو منكبيه أو أذنيه قائلاً: الله أكبر.',
      en: 'Takbirat al-Ihram opens prayer. Stand upright with feet parallel, raise both open palms to shoulder or ear level with fingers joined, and say Allahu Akbar.',
      fr: 'Takbirat al-Ihram ouvre la prière. Debout pieds parallèles, levez les paumes aux épaules ou oreilles, doigts joints, en disant Allahu Akbar.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'تكبيرة الإحرام (الحنبلي):', en: 'Opening Takbir (Hanbali):', fr: 'Takbir (Hanbalite) :' },
        points: {
          ar: ['قول «الله أكبر» ركن مع القيام للقادر', 'رفع اليدين حذو المنكبين أو فروع الأذنين سُنّة', 'أصابع ممدودة ومضمومة نحو القبلة', 'النظر إلى موضع السجود بخشوع'],
          en: ['Saying “Allahu Akbar” while standing is a pillar', 'Hands raised to shoulders or earlobes (Sunnah)', 'Fingers extended and gently joined facing Qibla', 'Gaze directed to the Sujud spot'],
          fr: ['« Allahu Akbar » debout est un pilier', 'Mains aux épaules ou lobes d’oreilles (Sunnah)', 'Doigts tendus vers la Qibla', 'Regard vers le lieu du Sujud'],
        },
        rulingBadge: { ar: 'الركن الأول • شرط الانعقاد', en: '1st Pillar • Essential', fr: '1er Pilier • Essentiel' },
        keyDifference: { ar: 'يُسنّ حذو المنكبين أو الأذنين دون لمس الشحمتين.', en: 'Shoulder or ear level without touching earlobes.', fr: 'Hauteur des épaules ou des oreilles.' },
      },
      maliki: {
        heading: { ar: 'تكبيرة الإحرام (المالكي):', en: 'Opening Takbir (Maliki):', fr: 'Takbir (Malékite) :' },
        points: {
          ar: ['التلفظ بـ«الله أكبر» فرض لازم', 'رفع اليدين حذو المنكبين فقط هو المشهور', 'مباشرة السدل بعد التكبير في الفريضة', 'النظر أمام المصلي'],
          en: ['Saying “Allahu Akbar” is obligatory', 'Shoulder level only (famous Maliki view)', 'Lower hands to the sides (sadl) after Takbir', 'Gaze directed forward'],
          fr: ['Dire « Allahu Akbar » est obligatoire', 'Épaules uniquement (avis répandu)', 'Bras relâchés (sadl) après le Takbir', 'Regard porté devant soi'],
        },
        rulingBadge: { ar: 'فرض • حذو المنكبين', en: 'Fard • Shoulder Level', fr: 'Fard • Épaules' },
        keyDifference: { ar: 'الاقتصار على حذو المنكبين فقط.', en: 'Shoulder level only.', fr: 'Hauteur des épaules uniquement.' },
      },
      shafii: {
        heading: { ar: 'تكبيرة الإحرام (الشافعي):', en: 'Opening Takbir (Shafi‘i):', fr: 'Takbir (Chaféite) :' },
        points: {
          ar: ['مقارنة النية للتكبير ركن أساسي', 'محاذاة الإبهامين شحمتي الأذنين', 'تفريج يسير بين الأصابع نحو القبلة', 'النظر لموضع السجود'],
          en: ['Intention paired with opening Takbir', 'Thumbs aligned near earlobes', 'Fingers naturally relaxed facing Qibla', 'Gaze toward Sujud spot'],
          fr: ['Intention simultanée au Takbir', 'Pouces près des lobes d’oreilles', 'Doigts détendus vers la Qibla', 'Regard vers le Sujud'],
        },
        rulingBadge: { ar: 'ركن • حذو الأذنين', en: 'Pillar • Ear Level', fr: 'Pilier • Oreilles' },
        keyDifference: { ar: 'يرفع الشافعية حتى تحاذي الإبهامان شحمتي الأذنين.', en: 'Raises higher so thumbs meet earlobe level.', fr: 'Pouces à hauteur des lobes d’oreilles.' },
        poseHoldOverride: POSE_TAKBIR_EARS,
      },
      hanafi: {
        heading: { ar: 'تكبيرة الإحرام (الحنفي):', en: 'Opening Takbir (Hanafi):', fr: 'Takbir (Hanafite) :' },
        points: {
          ar: ['شرط التحريمة للانعقاد', 'للرجال: حذو شحمتي الأذنين بالإبهامين', 'للنساء: حذو المنكبين للستر', 'بسط الكفين نحو القبلة'],
          en: ['Precondition to enter prayer', 'Men raise thumbs to earlobe level', 'Women raise hands to shoulders', 'Open palms facing Qibla'],
          fr: ['Condition indispensable d’entrée', 'Hommes : lobes des oreilles', 'Femmes : hauteur des épaules', 'Paumes ouvertes vers la Qibla'],
        },
        rulingBadge: { ar: 'شرط تحريمة • الأذنين', en: 'Condition • Ear Level', fr: 'Condition • Oreilles' },
        keyDifference: { ar: 'تمييز دقيق بين الرجل (الأذنين) والمرأة (المنكبين).', en: 'Men ear level; women shoulder level.', fr: 'Hommes oreilles ; femmes épaules.' },
        poseHoldOverride: POSE_TAKBIR_EARS,
      },
    },
  },
  {
    id: 'qiyam',
    number: 2,
    title: { ar: 'القيام وقراءة الفاتحة', en: 'Qiyam & al-Fatihah', fr: 'Qiyam & al-Fatiha' },
    shortTitle: { ar: 'القيام', en: 'Qiyam', fr: 'Qiyam' },
    transliteration: 'Qiyām & Qirā’ah',
    dhikr: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    dhikrTranslation: {
      ar: 'مناجاة العبد لربه في أم الكتاب بسكون وخشوع.',
      en: 'All praise is due to Allah, Lord of the worlds.',
      fr: 'Louange à Allah, Seigneur des mondes.',
    },
    phases: [
      { ar: 'وضع اليدين (قبض/سدل)', en: 'Fold / Lower', fr: 'Position mains' },
      { ar: 'قراءة الفاتحة', en: 'Recite Fatihah', fr: 'Al-Fatiha' },
      { ar: 'السكون قبل الركوع', en: 'Settle Calmly', fr: 'Pause' },
    ],
    durationSeconds: 10,
    defaultCamera: 'hands',
    poseEntry: POSE_TAKBIR_SHOULDERS,
    poseHold: POSE_QIYAM_QABD_CHEST,
    poseExit: POSE_RUKU,
    angleBadge: { degrees: 180, label: { ar: '180° استقامة الظهر', en: '180° Vertical Axis', fr: '180° Axe vertical' } },
    anatomyGuide: {
      hands: {
        ar: 'اليمنى على ظهر اليسرى/الرسغ (فوق السرة عند الشافعية، تحتها عند الحنفية والحنابلة) أو مسدولتان إلى الجانبين في المشهور عند المالكية.',
        en: 'Right hand wraps left wrist/hand (above navel Shafi‘i, below navel Hanafi/Hanbali) or lowered at sides (Maliki sadl).',
        fr: 'Main droite sur poignet gauche (au-dessus du nombril Chaféite, dessous Hanafite/Hanbalite) ou relâchées (sadl Malékite).',
      },
      feet: {
        ar: 'ثبات القدمين على استقامة واحدة وتوزيع الوزن بالتساوي بين الكعب والمشط.',
        en: 'Weight evenly balanced between heels and forefoot, toes facing Qibla.',
        fr: 'Poids réparti équitablement sur talons et avant-pieds vers la Qibla.',
      },
      back: {
        ar: 'استقامة العمود الفقري (180°) وهدوء الكتفين مع انحناء يسير للرأس.',
        en: 'Upright spine (180°), relaxed shoulders, calm slight tilt of head.',
        fr: 'Colonne droite (180°), épaules détendues, légère inclinaison du regard.',
      },
    },
    annotations: [
      {
        id: 'qiyam-hands',
        boneKey: 'hands',
        offset: [0.22, 0.08, 0.14],
        label: { ar: 'موضع القبض أو السدل', en: 'Qabd / Sadl Placement', fr: 'Position Qabd / Sadl' },
        detail: {
          ar: 'يتحرك موضع اليدين في المجسم 3D فوراً عند تغيير المذهب!',
          en: '3D hand placement updates live per school!',
          fr: 'Les mains bougent en 3D selon l’école juridique !',
        },
        accent: true,
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ».',
      source: { ar: 'متفق عليه (البخاري ومسلم)', en: 'al-Bukhari & Muslim', fr: 'al-Bukhari & Muslim' },
      translation: {
        ar: 'تلاوة الفاتحة بتأنٍّ وخشوع هي روح القيام في كل ركعة.',
        en: '“There is no prayer for one who does not recite the Opening of the Book (al-Fatihah).”',
        fr: '« Point de prière pour celui qui ne récite pas al-Fatiha. »',
      },
    },
    audioScript: {
      ar: 'في القيام يضع المصلي يده اليمنى على اليسرى أو يرسلهما حسب مذهبه، وتستوي قامته على قدمين متوازيتين مع قراءة الفاتحة بخشوع.',
      en: 'In Qiyam, fold the right hand over the left wrist (or rest at sides in Maliki sadl), maintain a 180° spine, and recite al-Fatihah calmly.',
      fr: 'Au Qiyam, placez la main droite sur le poignet gauche (ou bras relâchés chez les malékites), colonne à 180°, en récitant al-Fatiha.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'القيام (الحنبلي):', en: 'Qiyam (Hanbali):', fr: 'Qiyam (Hanbalite) :' },
        points: {
          ar: ['وضع اليمنى على كوع اليسرى تحت السرة (المشهور)', 'قراءة دعاء الاستفتاح سِرّاً', 'الفاتحة ركن على الإمام والمنفرد', 'التأمين جَهراً في الجهرية'],
          en: ['Right hand over left wrist below navel', 'Silent opening Istiftah supplication', 'Fatihah required for Imam/solo', 'Amin aloud in audible prayers'],
          fr: ['Droite sur poignet gauche sous le nombril', 'Invocation d’ouverture silencieuse', 'Fatiha pilier pour imam/seul', 'Amin à voix haute'],
        },
        rulingBadge: { ar: 'الركن الثاني • تحت السرة', en: '2nd Pillar • Below Navel', fr: '2e Pilier • Sous nombril' },
        keyDifference: { ar: 'المشهور القبض تحت السرة.', en: 'Well-known placement below navel.', fr: 'Mains placées sous le nombril.' },
        poseHoldOverride: POSE_QIYAM_NAVEL,
      },
      maliki: {
        heading: { ar: 'القيام (المالكي):', en: 'Qiyam (Maliki):', fr: 'Qiyam (Malékite) :' },
        points: {
          ar: ['المشهور إرسال اليدين (السدل) في الفريضة', 'القبض جائز خصوصاً في النوافل', 'ترك دعاء الاستفتاح قبل الفاتحة', 'التأمين سِرّاً'],
          en: ['Famous view: hands lowered at sides (sadl)', 'Folding allowed especially in voluntary prayer', 'No Istiftah before Fatihah', 'Amin silently'],
          fr: ['Avis retenu : bras relâchés (sadl)', 'Croiser permis en surérogatoire', 'Sans Istiftah avant Fatiha', 'Amin silencieux'],
        },
        rulingBadge: { ar: 'فرض • السدل مشهور', en: 'Fard • Sadl Common', fr: 'Fard • Sadl' },
        keyDifference: { ar: 'يظهر المجسم هنا هيئة السدل بإرسال الذراعين.', en: 'Model switches live to sadl (arms lowered).', fr: 'Le modèle affiche le sadl (bras le long du corps).' },
        poseHoldOverride: {
          shoulderLX: 0, shoulderLY: 0, shoulderLZ: 7, elbowLX: -8, wristLX: 0, wristLY: -75, wristLZ: 0, handGestureL: 'relaxed',
          shoulderRX: 0, shoulderRY: 0, shoulderRZ: -7, elbowRX: -8, wristRX: 0, wristRY: 75, wristRZ: 0, handGestureR: 'relaxed',
        },
      },
      shafii: {
        heading: { ar: 'القيام (الشافعي):', en: 'Qiyam (Shafi‘i):', fr: 'Qiyam (Chaféite) :' },
        points: {
          ar: ['القبض تحت الصدر وفوق السرة', 'الفاتحة مع البسملة ركن على كل مصلٍّ', 'تثبيت النظر موضع السجود', 'السكون والطمأنينة'],
          en: ['Folded below chest and above navel', 'Fatihah + Basmalah required for everyone', 'Gaze fixed on Sujud spot', 'Tranquil stillness'],
          fr: ['Mains sous la poitrine, au-dessus du nombril', 'Fatiha + Basmala pour tous', 'Regard vers le Sujud', 'Calme et sérénité'],
        },
        rulingBadge: { ar: 'ركن • فوق السرة', en: 'Pillar • Above Navel', fr: 'Pilier • Au-dessus nombril' },
        keyDifference: { ar: 'توضع اليدان تحت الصدر وفوق السرة.', en: 'Hands positioned below chest, above navel.', fr: 'Mains entre poitrine et nombril.' },
      },
      hanafi: {
        heading: { ar: 'القيام (الحنفي):', en: 'Qiyam (Hanafi):', fr: 'Qiyam (Hanafite) :' },
        points: {
          ar: ['للرجل تحت السرة وللمرأة على الصدر', 'دعاء الثناء «سبحانك اللهم وبحمدك»', 'المأموم ينصت خلف الإمام', 'الفاتحة واجب في الأوليين'],
          en: ['Men below navel; women on chest', 'Silent Thana’ praise', 'Follower listens quietly behind Imam', 'Fatihah Wajib in first two rak‘ahs'],
          fr: ['Hommes sous nombril ; femmes poitrine', 'Thana’ silencieux', 'Le fidèle écoute derrière l’imam', 'Fatiha Wajib'],
        },
        rulingBadge: { ar: 'القيام فرض • تحت السرة', en: 'Fard • Below Navel', fr: 'Fard • Sous nombril' },
        keyDifference: { ar: 'يضع الرجل يده اليمنى تحت السرة ممسكاً رسغ اليسرى.', en: 'Men grasp left wrist below the navel.', fr: 'Saisie du poignet gauche sous le nombril.' },
        poseHoldOverride: POSE_QIYAM_NAVEL,
      },
    },
  },
  {
    id: 'ruku',
    number: 3,
    title: { ar: 'الركوع', en: 'Ruku (Bowing)', fr: 'Ruku (Inclinaison)' },
    shortTitle: { ar: 'الركوع', en: 'Ruku', fr: 'Ruku' },
    transliteration: 'Rukū‘',
    dhikr: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    dhikrTranslation: {
      ar: 'ثلاثاً على الأقل في تمام استواء الظهر (90°) وتفريج الأصابع.',
      en: 'Glory be to my Lord, the Most Great (3×) with exact 90° flat back.',
      fr: 'Gloire à mon Seigneur, le Très Grand (3×), dos exact à 90°.',
    },
    phases: [
      { ar: 'النزول بالتكبير', en: 'Descend', fr: 'Descente' },
      { ar: 'استواء الركوع (90°)', en: 'Hold 90° Ruku', fr: 'Maintien 90°' },
      { ar: 'الرفع والاعتدال', en: 'Rise Up', fr: 'Relèvement' },
    ],
    durationSeconds: 10,
    defaultCamera: 'side',
    poseEntry: POSE_QIYAM_QABD_CHEST,
    poseHold: POSE_RUKU,
    poseExit: POSE_STANDING_SADL,
    angleBadge: { degrees: 90, label: { ar: '90° استواء الظهر', en: '90° Flat Back', fr: '90° Dos plat' } },
    anatomyGuide: {
      hands: {
        ar: 'تمكين الكفين بقوة على صابونتي الركبتين مع تفريج واضح للأصابع (تفريج الأصابع)، والمرفقان مجافيان قليلاً عن الجنبين.',
        en: 'Palms firmly gripping both kneecaps with visibly spread fingers (tafriij al-asabi‘); elbows slightly clear of sides.',
        fr: 'Paumes saisissant fermement les rotules avec doigts nettement écartés (tafriij) ; coudes légèrement écartés des flancs.',
      },
      feet: {
        ar: 'الساقان منتصبتان، والكعبان والأصابع راسخان تماماً على السجادة نحو القبلة.',
        en: 'Legs straight; heels and all ten toes firmly anchored flat facing Qibla.',
        fr: 'Jambes tendues ; talons et orteils bien ancrés à plat vers la Qibla.',
      },
      back: {
        ar: 'زاوية 90° دقيقة عند الورك؛ الظهر موازٍ للأرض كسطح واحد، والرأس على امتداد العمود الفقري تماماً.',
        en: 'Exact 90° hip angle; spine parallel to the mat, head strictly in line with the back.',
        fr: 'Angle exact de 90° aux hanches ; dos plat parallèle au sol, tête dans le prolongement exact.',
      },
    },
    annotations: [
      {
        id: 'ruku-angle',
        boneKey: 'backAngle',
        offset: [-0.30, 0.25, -0.04],
        label: { ar: '90° استواء الظهر', en: '90° Flat Back', fr: '90° Dos plat' },
        detail: { ar: 'الفقرات القطنية والصدرية متوازية مع الأرض.', en: 'Lumbar & thoracic spine level with mat.', fr: 'Colonne lombaire et dorsale horizontale.' },
        accent: true,
      },
      {
        id: 'ruku-hands',
        boneKey: 'hands',
        offset: [0.22, -0.04, 0.14],
        label: { ar: 'تفريج الأصابع على الركبتين', en: 'Spread Fingers (Tafriij)', fr: 'Doigts écartés (Tafriij)' },
        detail: { ar: 'اختر كاميرا «تركيز على اليدين» لرؤية الأصابع عن قرب.', en: 'Use Hands Zoom camera to inspect every finger.', fr: 'Utilisez le zoom Mains pour voir chaque doigt.' },
      },
      {
        id: 'ruku-head',
        boneKey: 'head',
        offset: [0.06, 0.22, 0.14],
        label: { ar: 'الرأس حذاء الظهر', en: 'Head Neutral', fr: 'Tête alignée' },
        detail: { ar: 'لا يُرفع الرأس ولا يُخفض عن خط الظهر.', en: 'Neither lifted nor drooping.', fr: 'Ni relevée ni baissée.' },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ ارْكَعْ حَتَّى تَطْمَئِنَّ رَاكِعاً».',
      source: { ar: 'متفق عليه — حديث المسيء صلاته', en: 'al-Bukhari & Muslim', fr: 'al-Bukhari & Muslim' },
      translation: {
        ar: 'الطمأنينة في الركوع ركن لا تصح الصلاة بغيره عند الجمهور.',
        en: '“Then bow until you are completely tranquil in your bowing.”',
        fr: '« Puis incline-toi jusqu’à être apaisé dans ton inclinaison. »',
      },
    },
    audioScript: {
      ar: 'الركوع هو الركن الثالث؛ يحني المصلي ظهره بزاوية تسعين درجة تامة عند الورك، والرأس حذاء الظهر، ويمكّن كفيه من ركبتيه مفرج الأصابع مع تباعد يسير للمرفقين، ويقول: سبحان ربي العظيم ثلاثاً.',
      en: 'In Ruku, bend at the hips to a precise 90° flat back. Keep head aligned, grip both kneecaps with clearly spread fingers, and say Subhana Rabbiyal-Azim three times.',
      fr: 'Au Ruku, inclinez-vous à exactement 90°. Tête alignée, mains fermes sur les rotules doigts écartés, et dites Subhana Rabbiyal-Azim trois fois.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'الركوع (الحنبلي):', en: 'Ruku (Hanbali):', fr: 'Ruku (Hanbalite) :' },
        points: {
          ar: ['استواء الظهر موازياً للأرض (90°)', 'تمكين الكفين وتفريج الأصابع على الركبتين', 'مد العنق وعدم خفض الرأس أو رفعه', 'قول: سبحان ربي العظيم (ثلاثاً)'],
          en: ['Back straight and parallel to floor (90°)', 'Firm grip on knees with spread fingers', 'Neutral neck aligned with spine', '“Subhana Rabbiyal-Azim” (3×)'],
          fr: ['Dos plat parallèle au sol (90°)', 'Saisie ferme doigts écartés', 'Nuque neutre alignée', '« Subhana Rabbiyal-Azim » (3×)'],
        },
        rulingBadge: { ar: 'الركن الثالث • الطمأنينة واجبة', en: '3rd Pillar • Required', fr: '3e Pilier • Obligatoire' },
        keyDifference: { ar: 'التسبيحة الواحدة واجب، والثلاث سُنّة مؤكدة.', en: 'One Tasbih Wajib, three Sunnah.', fr: 'Un Tasbih Wajib, trois Sunnah.' },
      },
      maliki: {
        heading: { ar: 'الركوع (المالكي):', en: 'Ruku (Maliki):', fr: 'Ruku (Malékite) :' },
        points: {
          ar: ['الأكمل استواء الظهر ومجازاة الرأس', 'تمكين اليدين ومجافاة المرفقين', 'التسبيح مندوب دون تحديد عدد', 'عدم رفع اليدين عند الهوي'],
          en: ['Optimal flat 90° back', 'Hands firm, elbows slightly clear', 'Tasbih recommended without fixed count', 'No raising hands before bowing'],
          fr: ['Idéalement dos plat à 90°', 'Mains fermes, coudes dégagés', 'Tasbih recommandé', 'Pas d’élévation des mains'],
        },
        rulingBadge: { ar: 'فرض • مع الطمأنينة', en: 'Fard • Tranquil', fr: 'Fard • Quiétude' },
        keyDifference: { ar: 'لا يُسنّ رفع اليدين عند الهوي للركوع.', en: 'No raising hands before bowing.', fr: 'Sans élévation des mains avant Ruku.' },
      },
      shafii: {
        heading: { ar: 'الركوع (الشافعي):', en: 'Ruku (Shafi‘i):', fr: 'Ruku (Chaféite) :' },
        points: {
          ar: ['رفع اليدين مع تكبيرة الهوي', 'استواء الظهر والعنق كاللوح الواحد', 'نصب الساقين وتفريج الأصابع', 'الطمأنينة ركن مستقل'],
          en: ['Raise hands entering Ruku', 'Back and neck flat as a board', 'Legs vertical, fingers spread', 'Stillness is an independent pillar'],
          fr: ['Mains levées avant Ruku', 'Dos et nuque plats', 'Jambes droites, doigts écartés', 'Quiétude pilier indépendant'],
        },
        rulingBadge: { ar: 'ركن • مع رفع اليدين', en: 'Pillar • Hands Raised', fr: 'Pilier • Mains levées' },
        keyDifference: { ar: 'يُسنّ رفع اليدين عند النزول للركوع.', en: 'Hands raised entering Ruku.', fr: 'Élévation des mains avant l’inclinaison.' },
      },
      hanafi: {
        heading: { ar: 'الركوع (الحنفي):', en: 'Ruku (Hanafi):', fr: 'Ruku (Hanafite) :' },
        points: {
          ar: ['التربيع (90°) سُنّة مؤكدة', 'مباعدة المرفقين للرجل وضمهما للمرأة', 'تفريج الأصابع على الركبتين', 'الطمأنينة واجب'],
          en: ['90° flat back is emphasized Sunnah', 'Men spread elbows; women close', 'Spread fingers gripping knees', 'Tranquility is Wajib'],
          fr: ['Dos à 90° Sunnah appuyée', 'Coudes écartés (H) / serrés (F)', 'Doigts écartés sur genoux', 'Quiétude Wajib'],
        },
        rulingBadge: { ar: 'فرض • الطمأنينة واجب', en: 'Fard • Tranquility Wajib', fr: 'Fard • Quiétude Wajib' },
        keyDifference: { ar: 'عدم رفع اليدين إلا في تكبيرة الإحرام.', en: 'Hands raised only in opening Takbir.', fr: 'Mains levées seulement au Takbir initial.' },
      },
    },
  },
  {
    id: 'itidal',
    number: 4,
    title: { ar: 'الاعتدال والرفع', en: 'I‘tidal (Rising)', fr: 'I‘tidal (Redressement)' },
    shortTitle: { ar: 'الاعتدال', en: 'I‘tidal', fr: 'I‘tidal' },
    transliteration: 'I‘tidāl',
    dhikr: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ • رَبَّنَا وَلَكَ الْحَمْدُ',
    dhikrTranslation: {
      ar: 'الرجوع إلى استقامة الظهر الكاملة (180°) وهدوء كل مفصل.',
      en: 'Allah hears those who praise Him • Our Lord, to You belongs all praise.',
      fr: 'Allah entend celui qui Le loue • À Toi la louange.',
    },
    phases: [
      { ar: 'الرفع بالتسميع', en: 'Rise & Tasmi‘', fr: 'Relèvement' },
      { ar: 'الاطمئنان قائماً', en: 'Stand 180°', fr: 'Verticale 180°' },
      { ar: 'التحميد', en: 'Tahmid Pause', fr: 'Louange' },
    ],
    durationSeconds: 8,
    defaultCamera: 'side',
    poseEntry: POSE_RUKU,
    poseHold: POSE_STANDING_SADL,
    poseExit: POSE_SUJUD,
    angleBadge: { degrees: 180, label: { ar: '180° اعتدال تام', en: '180° Full Return', fr: '180° Retour vertical' } },
    anatomyGuide: {
      hands: {
        ar: 'تُرفع اليدان مع الرفع عند الحنابلة والشافعية مضمومتي الأصابع نحو القبلة، وتُرسَلان عند المالكية والحنفية.',
        en: 'Raised to shoulders/ears in Hanbali & Shafi‘i schools; lowered calmly in Maliki & Hanafi schools.',
        fr: 'Mains levées (Hanbalite/Chaféite) ou relâchées le long du corps (Malékite/Hanafite).',
      },
      feet: {
        ar: 'الكعبان وأطراف الأصابع ثابتان على السجادة في نفس الموضع تماماً.',
        en: 'Both heels and toes grounded solidly in the exact same position.',
        fr: 'Talons et orteils fixes sur le tapis.',
      },
      back: {
        ar: 'يعود كل فقار في العمود الفقري إلى مكانه بزاوية 180° قبل الهوي للسجود.',
        en: 'Every vertebra settles upright at 180° before descending to Sujud.',
        fr: 'Chaque vertèbre revient à 180° avant le Sujud.',
      },
    },
    annotations: [
      {
        id: 'itidal-spine',
        boneKey: 'spine',
        offset: [-0.32, 0.14, 0],
        label: { ar: '180° رجوع كل فقار لمكانه', en: '180° Full Vertical Spine', fr: '180° Colonne alignée' },
        detail: { ar: 'تبديل المذهب يظهر/يخفي رفع اليدين في الاعتدال.', en: 'Switching school toggles raised hands live!', fr: 'L’élévation des mains suit l’école choisie !' },
        accent: true,
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ ارْفَعْ حَتَّى تَعْتَدِلَ قَائِماً».',
      source: { ar: 'متفق عليه (البخاري ومسلم)', en: 'al-Bukhari & Muslim', fr: 'al-Bukhari & Muslim' },
      translation: {
        ar: 'لا يصح الهوي للسجود قبل الاستقرار الكامل قائماً.',
        en: '“Then rise until you are standing completely straight.”',
        fr: '« Puis redresse-toi jusqu’à être parfaitement debout. »',
      },
    },
    audioScript: {
      ar: 'يرفع المصلي رأسه قائلاً: سمع الله لمن حمده حتى يرجع كل فقار إلى مكانه بزاوية مئة وثمانين درجة، ثم يقول: ربنا ولك الحمد.',
      en: 'Rise until fully upright at 180°, saying Sami‘ Allahu liman hamidah, then Rabbana wa lakal-hamd.',
      fr: 'Redressez-vous pleinement à 180° en disant Sami‘ Allahu liman hamidah, puis Rabbana wa lakal-hamd.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'الاعتدال (الحنبلي):', en: 'I‘tidal (Hanbali):', fr: 'I‘tidal (Hanbalite) :' },
        points: {
          ar: ['ركن مستقل مع الطمأنينة', 'رفع اليدين حذو المنكبين سُنّة مؤكدة', 'قول «ربنا ولك الحمد» واجب', 'السكينة بقدر تسبيحة'],
          en: ['Independent pillar with stillness', 'Raising hands to shoulders (Sunnah)', '“Rabbana wa lakal-hamd” Wajib', 'Brief calm pause'],
          fr: ['Pilier indépendant', 'Lever les mains aux épaules (Sunnah)', 'Tahmid Wajib', 'Pause calme'],
        },
        rulingBadge: { ar: 'الركن الرابع • رفع اليدين', en: '4th Pillar • Raised', fr: '4e Pilier • Mains levées' },
        keyDifference: { ar: 'رفع اليدين سُنّة مع وجوب التحميد.', en: 'Hands raised while rising.', fr: 'Élévation des mains recommandée.' },
        poseHoldOverride: POSE_TAKBIR_SHOULDERS,
      },
      maliki: {
        heading: { ar: 'الاعتدال (المالكي):', en: 'I‘tidal (Maliki):', fr: 'I‘tidal (Malékite) :' },
        points: {
          ar: ['فرض مع الطمأنينة', 'إرسال اليدين إلى الجانبين', 'المأموم يكتفي بالتحميد', 'عدم رفع اليدين'],
          en: ['Fard with stillness', 'Arms lowered at sides', 'Follower says Tahmid only', 'No raising hands'],
          fr: ['Fard avec quiétude', 'Bras relâchés', 'Fidèle : Tahmid uniquement', 'Sans lever les mains'],
        },
        rulingBadge: { ar: 'فرض • سدل اليدين', en: 'Fard • Lowered', fr: 'Fard • Bras relâchés' },
        keyDifference: { ar: 'لا رفع لليدين ولا قبض بعد الرفع.', en: 'Hands remain calmly at sides.', fr: 'Bras le long du corps.' },
      },
      shafii: {
        heading: { ar: 'الاعتدال (الشافعي):', en: 'I‘tidal (Shafi‘i):', fr: 'I‘tidal (Chaféite) :' },
        points: {
          ar: ['رفع اليدين حذو المنكبين', 'ركن قصير لا يُطوَّل إلا لقنوت', 'الجمع بين التسميع والتحميد', 'إرسال اليدين بعد الرفع'],
          en: ['Raise hands to shoulder/ear level', 'Short pillar (except Qunut)', 'Say both Tasmi‘ & Tahmid', 'Lower arms afterwards'],
          fr: ['Lever les mains', 'Pilier court (sauf Qunut)', 'Tasmi‘ et Tahmid', 'Bras relâchés ensuite'],
        },
        rulingBadge: { ar: 'ركن • رفع اليدين', en: 'Pillar • Raised', fr: 'Pilier • Mains levées' },
        keyDifference: { ar: 'يُسنّ رفع اليدين مع التسميع.', en: 'Raises hands with Tasmi‘.', fr: 'Lève les mains avec Tasmi‘.' },
        poseHoldOverride: POSE_TAKBIR_SHOULDERS,
      },
      hanafi: {
        heading: { ar: 'الاعتدال (الحنفي):', en: 'I‘tidal (Hanafi):', fr: 'I‘tidal (Hanafite) :' },
        points: {
          ar: ['القومة واجب عند الجمهور الحنفي', 'إرسال اليدين دون رفعهما', 'الإمام يسمّع والمأموم يحمّد', 'استقامة تامة قبل السجود'],
          en: ['Qawmah is Wajib', 'Hands remain down at sides', 'Imam Tasmi‘, follower Tahmid', 'Full vertical pause before Sujud'],
          fr: ['Qawmah Wajib', 'Bras le long du corps', 'Imam Tasmi‘, fidèle Tahmid', 'Pause verticale avant Sujud'],
        },
        rulingBadge: { ar: 'واجب • سدل اليدين', en: 'Wajib • Lowered', fr: 'Wajib • Bras relâchés' },
        keyDifference: { ar: 'لا رفع لليدين وتعديل الأركان واجب.', en: 'No raising hands; pause is Wajib.', fr: 'Sans lever les mains ; pause Wajib.' },
      },
    },
  },
  {
    id: 'sujud1',
    number: 5,
    title: { ar: 'السجود الأول (الأعضاء السبعة)', en: 'First Sujud (7 Points)', fr: 'Premier Sujud (7 points)' },
    shortTitle: { ar: 'السجود ١', en: 'Sujud I', fr: 'Sujud I' },
    transliteration: 'al-Sujūd al-Awwal',
    dhikr: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    dhikrTranslation: {
      ar: 'التمكين الكامل للأعضاء السبعة مع رفع المرفقين وثني الأصابع للقبلة.',
      en: 'Glory be to my Lord, the Most High — all 7 limbs grounded.',
      fr: 'Gloire à mon Seigneur, le Très-Haut — 7 points d’appui au sol.',
    },
    phases: [
      { ar: 'الهوي بالتكبير', en: 'Descend', fr: 'Descente' },
      { ar: 'الأعضاء السبعة', en: '7 Contact Points', fr: '7 points' },
      { ar: 'الرفع للجلوس', en: 'Rise to Sit', fr: 'Relèvement' },
    ],
    durationSeconds: 10,
    defaultCamera: 'feet',
    poseEntry: POSE_STANDING_SADL,
    poseHold: POSE_SUJUD,
    poseExit: POSE_JULUS_IFTIRASH,
    contactCountBadge: { ar: '7 نقاط ارتكاز ذهبية', en: '7 Ground Contact Points', fr: '7 points d’appui au sol' },
    anatomyGuide: {
      hands: {
        ar: 'الكفّان منبسطتان على السجادة حذو المنكبين أو الأذنين، الأصابع مضمومة (ضم الأصابع) نحو القبلة، والمرفقان مرفوعان بعيداً عن الأرض والجنبين.',
        en: 'Palms flat beside shoulders/ears, fingers joined (damm) pointing Qibla; elbows lifted cleanly off the mat and away from ribs.',
        fr: 'Paumes à plat près des épaules/oreilles, doigts joints (damm) vers la Qibla ; coudes décollés du sol et écartés des côtes.',
      },
      feet: {
        ar: 'الركبتان على الأرض، والقدمان منصوبتان مع ثني أصابع القدمين بقوة نحو القبلة وتقارب الكعبين (أو إلصاقهما).',
        en: 'Knees grounded, feet upright, ALL toes bent firmly forward toward the Qibla with heels close together.',
        fr: 'Genoux au sol, pieds redressés, TOUS les orteils repliés fermement vers la Qibla, talons rapprochés.',
      },
      back: {
        ar: 'تمكين الجبهة والأنف معاً على السجادة، وتفريج البطن عن الفخذين بانسيابية متزنة.',
        en: 'Forehead & nose firmly grounded together; abdomen lifted cleanly off thighs.',
        fr: 'Front et nez posés ensemble au sol ; ventre dégagé des cuisses.',
      },
    },
    annotations: [
      {
        id: 'sujud-head',
        boneKey: 'head',
        offset: [0.05, 0.22, 0.18],
        label: { ar: '١. الجبهة والأنف معاً', en: '1. Forehead & Nose', fr: '1. Front & nez' },
        detail: { ar: 'نقطة ارتكاز مزدوجة ومباشرة على السجادة.', en: 'Both touch the mat together.', fr: 'Posés ensemble sur le tapis.' },
        accent: true,
      },
      {
        id: 'sujud-hands',
        boneKey: 'hands',
        offset: [0.22, 0.14, 0.08],
        label: { ar: '٢-٣. الكفان مضمومتا الأصابع', en: '2-3. Flat Palms (Joined)', fr: '2-3. Paumes doigts joints' },
        detail: { ar: 'المرفقان مرفوعان بعيداً عن الأرض والجنبين!', en: 'Elbows lifted off the mat!', fr: 'Coudes décollés du sol !' },
      },
      {
        id: 'sujud-feet',
        boneKey: 'feet',
        offset: [0.24, 0.14, -0.10],
        label: { ar: '٦-٧. الأصابع مثنية للقبلة', en: '6-7. Toes Tucked to Qibla', fr: '6-7. Orteils vers la Qibla' },
        detail: { ar: 'استعمل كاميرا «تركيز على القدمين» لمشاهدة ثني الأصابع.', en: 'Use Feet Zoom camera to inspect toe bend.', fr: 'Utilisez le zoom Pieds pour voir les orteils.' },
        accent: true,
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ: عَلَى الْجَبْهَةِ — وَأَشَارَ بِيَدِهِ عَلَى أَنْفِهِ — وَالْيَدَيْنِ، وَالرُّكْبَتَيْنِ، وَأَطْرَافِ الْقَدَمَيْنِ».',
      source: { ar: 'متفق عليه (البخاري ومسلم)', en: 'al-Bukhari & Muslim', fr: 'al-Bukhari & Muslim' },
      translation: {
        ar: 'الدوائر الذهبية أسفل المجسم توضح مواضع الأعضاء السبعة بدقة.',
        en: '“I was commanded to prostrate on seven bones: forehead (with nose), two hands, two knees, and tips of the feet.”',
        fr: '« Il m’a été ordonné de me prosterner sur sept os : le front (avec le nez), les mains, les genoux et les orteils. »',
      },
    },
    audioScript: {
      ar: 'السجود على الأعضاء السبعة: الجبهة مع الأنف معاً، والكفان مضمومتا الأصابع نحو القبلة مع رفع المرفقين عن الأرض، والركبتان، وأطراف القدمين مثنيةً بقوة نحو القبلة.',
      en: 'Prostrate on all 7 bones shown in gold: forehead and nose, both flat palms with joined fingers and lifted elbows, both knees, and all toes bent toward the Qibla.',
      fr: 'Prosternez-vous sur les 7 appuis dorés : front et nez, paumes doigts joints coudes levés, genoux, et orteils fermement repliés vers la Qibla.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'السجود (الحنبلي):', en: 'Sujud (Hanbali):', fr: 'Sujud (Hanbalite) :' },
        points: {
          ar: ['الركبتان قبل اليدين عند الهوي', 'تمكين الأنف مع الجبهة واجب', 'ضم أصابع اليدين نحو القبلة ورفع المرفقين', 'نصب القدمين وتوجيه الأصابع للقبلة'],
          en: ['Knees before hands descending', 'Nose + forehead both required', 'Fingers joined, elbows lifted', 'Toes bent toward Qibla'],
          fr: ['Genoux avant mains', 'Front + nez obligatoires', 'Doigts joints, coudes levés', 'Orteils vers la Qibla'],
        },
        rulingBadge: { ar: 'الركن الخامس • 7 أعظم', en: '5th Pillar • 7 Bones', fr: '5e Pilier • 7 membres' },
        keyDifference: { ar: 'الأنف واجب مع الجبهة، والركبتان أولاً.', en: 'Nose mandatory; knees descend first.', fr: 'Nez obligatoire ; genoux en premier.' },
      },
      maliki: {
        heading: { ar: 'السجود (المالكي):', en: 'Sujud (Maliki):', fr: 'Sujud (Malékite) :' },
        points: {
          ar: ['تقديم اليدين قبل الركبتين مشهور', 'الجبهة فرض والأنف سُنّة مؤكدة', 'رفع المرفقين عن الأرض', 'الدعاء مستحب'],
          en: ['Hands before knees (famous view)', 'Forehead Fard; nose emphasized Sunnah', 'Elbows lifted off mat', 'Dua encouraged'],
          fr: ['Mains avant genoux (avis courant)', 'Front Fard ; nez Sunnah', 'Coudes décollés du sol', 'Invocations recommandées'],
        },
        rulingBadge: { ar: 'فرض • تقديم اليدين', en: 'Fard • Hands First', fr: 'Fard • Mains d’abord' },
        keyDifference: { ar: 'يُقدّم اليدين على الركبتين عند الهوي.', en: 'Hands touch mat before knees.', fr: 'Mains posées avant les genoux.' },
      },
      shafii: {
        heading: { ar: 'السجود (الشافعي):', en: 'Sujud (Shafi‘i):', fr: 'Sujud (Chaféite) :' },
        points: {
          ar: ['الركبتان ثم اليدان ثم الجبهة والأنف', 'كشف الجبهة ومباشرة المصلى', 'توجيه جميع أصابع القدمين للقبلة', 'إثقال الرأس على السجادة'],
          en: ['Knees, hands, then forehead/nose', 'Bare forehead directly on mat', 'All toes angled to Qibla', 'Settle slight weight of head'],
          fr: ['Genoux, mains, puis front/nez', 'Front découvert au sol', 'Tous les orteils vers la Qibla', 'Appui léger de la tête'],
        },
        rulingBadge: { ar: 'ركن • مباشرة الجبهة', en: 'Pillar • Bare Forehead', fr: 'Pilier • Front nu' },
        keyDifference: { ar: 'اشتراط كشف الجبهة ونقل ثقل الرأس.', en: 'Requires bare forehead & slight weight.', fr: 'Front découvert et léger appui.' },
      },
      hanafi: {
        heading: { ar: 'السجود (الحنفي):', en: 'Sujud (Hanafi):', fr: 'Sujud (Hanafite) :' },
        points: {
          ar: ['الجمع بين الجبهة والأنف واجب', 'يكفي إصبع واحد فرضاً والكل سُنّة', 'المجافاة للرجل والانضمام للمرأة', 'ثلاث تسبيحات بطمأنينة'],
          en: ['Forehead + nose Wajib', 'One toe Fard; all toes Sunnah', 'Men spread elbows; women tuck', 'Three calm Tasbihs'],
          fr: ['Front + nez Wajib', 'Un orteil Fard ; tous Sunnah', 'Hommes écartent ; femmes serrent', 'Trois Tasbihs calmes'],
        },
        rulingBadge: { ar: 'فرض • الأنف واجب', en: 'Fard • Nose Wajib', fr: 'Fard • Nez Wajib' },
        keyDifference: { ar: 'التمييز بين هيئة الرجل والمرأة.', en: 'Distinguishes men and women posture.', fr: 'Distingue homme et femme.' },
      },
    },
  },
  {
    id: 'julus',
    number: 6,
    title: { ar: 'الجلوس / الافتراش والتشهد الأول', en: 'Julus / Iftirash & Tashahhud', fr: 'Julus / Iftirash & Tashahhud' },
    shortTitle: { ar: 'الافتراش', en: 'Iftirash', fr: 'Iftirash' },
    transliteration: 'Iftirāsh',
    dhikr: 'رَبِّ اغْفِرْ لِي • التَّحِيَّاتُ لِلَّهِ',
    dhikrTranslation: {
      ar: 'الجلوس على القدم اليسرى المفروشة ونصب اليمنى مع إمكانية تفعيل إشارة التشهد.',
      en: 'Sit on flat left foot, right foot upright; toggle Tashahhud finger ring (Halaqa)!',
      fr: 'Assis sur pied gauche plat, droit dressé ; activez l’index du Tashahhud (Halaqa) !',
    },
    phases: [
      { ar: 'الرفع للافتراش', en: 'Rise to Sit', fr: 'Assise' },
      { ar: 'بسط اليسرى ونصب اليمنى', en: 'Iftirash Hold', fr: 'Iftirash' },
      { ar: 'الهوي للثانية', en: 'Descend', fr: 'Descente' },
    ],
    durationSeconds: 9,
    defaultCamera: 'feet',
    poseEntry: POSE_SUJUD,
    poseHold: POSE_JULUS_IFTIRASH,
    poseExit: POSE_SUJUD,
    supportsTashahhudToggle: true,
    anatomyGuide: {
      hands: {
        ar: 'الكفّان منبسطتان على الفخذين قرب الركبتين مضمومتي الأصابع. عند تفعيل «إشارة التشهد»: يُقبض البنصر والخنصر وتُعقَد الحلقة بالإبهام والوسطى مع مدّ السبابة للقبلة.',
        en: 'Palms flat near knees. Toggle Tashahhud to form the Sunnah Halaqa (thumb+middle circle, ring/pinky curled, index pointing to Qibla)!',
        fr: 'Paumes à plat près des genoux. Activez Tashahhud pour former la Halaqa (pouce+majeur en cercle, annulaire/auriculaire pliés, index vers la Qibla) !',
      },
      feet: {
        ar: 'القدم اليسرى مفروشة أفقياً ويجلس عليها المصلي، والقدم اليمنى منصوبة رأسياً مع ثني أصابعها نحو القبلة.',
        en: 'Left foot laid flat underneath the seat; right foot upright vertically with toes tucked toward the Qibla.',
        fr: 'Pied gauche posé à plat sous le siège ; pied droit dressé verticalement, orteils repliés vers la Qibla.',
      },
      back: {
        ar: 'اعتدال العمود الفقري باستقرار وخشوع دون انحناء أو استعجال.',
        en: 'Spine straight and relaxed, poised in calm stillness.',
        fr: 'Colonne droite et apaisée, posture posée.',
      },
    },
    annotations: [
      {
        id: 'julus-feet',
        boneKey: 'feet',
        offset: [0.22, 0.12, -0.05],
        label: { ar: 'افتراش اليسرى ونصب اليمنى', en: 'Flat Left / Upright Right', fr: 'Gauche plat / Droit dressé' },
        detail: { ar: 'اليسرى مفروشة تحت المقعد، وأصابع اليمنى للقبلة.', en: 'Left foot flat, right toes bent forward.', fr: 'Pied gauche à plat, orteils droits vers la Qibla.' },
        accent: true,
      },
      {
        id: 'julus-hands',
        boneKey: 'hands',
        offset: [0.18, 0.12, 0.12],
        label: { ar: 'إشارة التشهد (الحلقة والسبابة)', en: 'Tashahhud Halaqa & Index', fr: 'Halaqa & Index Tashahhud' },
        detail: { ar: 'فعّل زر التشهد وزوم اليدين لفحص كل سلامى!', en: 'Toggle Tashahhud + Hands Zoom to inspect knuckles!', fr: 'Activez Tashahhud + Zoom Mains !' },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ ارْفَعْ حَتَّى تَطْمَئِنَّ جَالِساً».',
      source: { ar: 'متفق عليه (البخاري ومسلم)', en: 'al-Bukhari & Muslim', fr: 'al-Bukhari & Muslim' },
      translation: {
        ar: 'السنة النبوية الدقيقة في الافتراش وحلقة التشهد.',
        en: '“Then rise until you sit with complete tranquility.”',
        fr: '« Puis lève-toi jusqu’à être assis en toute tranquillité. »',
      },
    },
    audioScript: {
      ar: 'الافتراش هو الجلوس على القدم اليسرى المفروشة أفقياً مع نصب القدم اليمنى وأصابعها نحو القبلة، وبسط الكفين على الفخذين، وفي التشهد يُعقد الخنصر والبنصر وتُصنع الحلقة بالإبهام والوسطى مع الإشارة بالسبابة.',
      en: 'Sit flat on the left foot while keeping the right foot upright with toes toward the Qibla. In Tashahhud, curl ring and pinky, circle thumb and middle (Halaqa), and point the index forward.',
      fr: 'Asseyez-vous sur le pied gauche plat, pied droit redressé orteils vers la Qibla. Au Tashahhud, formez le cercle pouce-majeur (Halaqa) et pointez l’index.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'الافتراش (الحنبلي):', en: 'Iftirash (Hanbali):', fr: 'Iftirash (Hanbalite) :' },
        points: {
          ar: ['الافتراش في الجلسة بين السجدتين والتشهد الأول', 'الاستغفار مرة واحدة واجب', 'التشهد: قبض الخنصر والبنصر وعقد الحلقة (53)', 'الإشارة بالسبابة عند ذكر الله'],
          en: ['Iftirash between prostrations & 1st Tashahhud', 'Saying “Rabbighfir li” once Wajib', 'Tashahhud Halaqa circle (thumb + middle)', 'Point index gently at mention of Allah'],
          fr: ['Iftirash entre Sujud et 1er Tashahhud', '« Rabbighfir li » Wajib', 'Cercle Halaqa pouce + majeur', 'Pointer l’index'],
        },
        rulingBadge: { ar: 'الركن السادس • افتراش وحلقة', en: '6th Pillar • Halaqa', fr: '6e Pilier • Halaqa' },
        keyDifference: { ar: 'تحريك السبابة بلا خفق عند ذكر الجلالة.', en: 'Uses Halaqa and index at Allah’s name.', fr: 'Halaqa et index à la mention d’Allah.' },
      },
      maliki: {
        heading: { ar: 'الجلوس (المالكي):', en: 'Sitting (Maliki):', fr: 'Assise (Malékite) :' },
        points: {
          ar: ['المشهور التورك للرجل في جميع الجلسات', 'المعتمد الإشارة بالسبابة مع تحريك لطيف يميناً ويساراً', 'قبض الوسطى والبنصر والخنصر', 'الطمأنينة فرض'],
          en: ['Tawarruk preferred in sitting postures', 'Gentle side-to-side movement of index', 'Last three fingers folded', 'Stillness is Fard'],
          fr: ['Tawarruk courant dans les assises', 'Léger mouvement latéral de l’index', 'Trois doigts repliés', 'Quiétude Fard'],
        },
        rulingBadge: { ar: 'فرض • تحريك السبابة', en: 'Fard • Index Move', fr: 'Fard • Index' },
        keyDifference: { ar: 'تحريك السبابة أفقياً في التشهد.', en: 'Gentle side movement of index.', fr: 'Mouvement doux de l’index.' },
      },
      shafii: {
        heading: { ar: 'الافتراش (الشافعي):', en: 'Iftirash (Shafi‘i):', fr: 'Iftirash (Chaféite) :' },
        points: {
          ar: ['الافتراش في غير الجلسة الأخيرة', 'رفع السبابة عند قول «إلا الله» دون تحريك', 'عقد الحلقة أو قبض الثلاثة', 'ركن قصير'],
          en: ['Iftirash except final sitting', 'Raise index at “illa Allah” without moving', 'Halaqa or folded fingers', 'Short pillar'],
          fr: ['Iftirash sauf dernière assise', 'Lever l’index à « illa Allah » fixe', 'Halaqa ou doigts pliés', 'Pilier court'],
        },
        rulingBadge: { ar: 'ركن قصير • سبابة ثابتة', en: 'Short Pillar • Still Index', fr: 'Pilier court • Index fixe' },
        keyDifference: { ar: 'رفع السبابة ثابتة عند «إلا الله».', en: 'Index raised still at “illa Allah”.', fr: 'Index levé immobile à « illa Allah ».' },
      },
      hanafi: {
        heading: { ar: 'الافتراش (الحنفي):', en: 'Iftirash (Hanafi):', fr: 'Iftirash (Hanafite) :' },
        points: {
          ar: ['الافتراش للرجل في جميع الجلسات', 'الإشارة: قبض الثلاثة ورفع السبابة عند النفي وخفضها عند الإثبات', 'تطابق أطراف الأصابع مع الركب', 'الجلوس واجب'],
          en: ['Iftirash for men in all sittings', 'Fold 3 fingers; raise at negation, lower at affirmation', 'Fingertips aligned with knees', 'Sitting is Wajib'],
          fr: ['Iftirash pour hommes à chaque assise', 'Trois doigts pliés (fold) ; lever/baisser l’index', 'Doigts alignés aux genoux', 'Assise Wajib'],
        },
        rulingBadge: { ar: 'واجب • قبض الثلاثة', en: 'Wajib • Folded Trio', fr: 'Wajib • 3 doigts pliés' },
        keyDifference: { ar: 'هيئة قبض الوسطى والبنصر والخنصر بالإبهام.', en: 'Uses folded-trio finger gesture.', fr: 'Geste des trois doigts repliés.' },
      },
    },
  },
  {
    id: 'sujud2',
    number: 7,
    title: { ar: 'السجود الثاني', en: 'Second Sujud', fr: 'Second Sujud' },
    shortTitle: { ar: 'السجود ٢', en: 'Sujud II', fr: 'Sujud II' },
    transliteration: 'al-Sujūd al-Thānī',
    dhikr: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    dhikrTranslation: {
      ar: 'تمام السجدتين في كل ركعة بنفس الدقة والطمأنينة.',
      en: 'Completing the pair of prostrations with equal stillness and precision.',
      fr: 'Accomplir la seconde prosternation avec la même précision.',
    },
    phases: [
      { ar: 'الهوي بالتكبير', en: 'Descend', fr: 'Descente' },
      { ar: 'التمكين على السبعة', en: '7 Contact Points', fr: '7 appuis' },
      { ar: 'النهوض / التورك', en: 'Rise / Tawarruk', fr: 'Lever / Tawarruk' },
    ],
    durationSeconds: 10,
    defaultCamera: 'side',
    poseEntry: POSE_JULUS_IFTIRASH,
    poseHold: POSE_SUJUD,
    poseExit: POSE_TAWARRUK,
    contactCountBadge: { ar: '7 نقاط ارتكاز ذهبية', en: '7 Ground Contact Points', fr: '7 points d’appui au sol' },
    anatomyGuide: {
      hands: {
        ar: 'نفس التمكين الكامل في السجدة الأولى: الكفان مضمومتا الأصابع نحو القبلة مع رفع المرفقين عن الأرض.',
        en: 'Same precision as Sujud I: palms flat, fingers joined toward Qibla, elbows elevated.',
        fr: 'Même rigueur qu’au Sujud I : paumes à plat, doigts joints vers la Qibla, coudes levés.',
      },
      feet: {
        ar: 'الركبتان وأطراف القدمين العشرة راسخة ومثنية نحو القبلة.',
        en: 'Both knees and all ten toes firmly tucked toward the Qibla.',
        fr: 'Genoux et orteils fermement repliés vers la Qibla.',
      },
      back: {
        ar: 'الجبهة والأنف معاً على السجادة بطمأنينة تامة قبل النهوض أو التورك.',
        en: 'Forehead & nose calmly grounded before rising or moving into Tawarruk.',
        fr: 'Front et nez posés au sol avant de se relever ou passer au Tawarruk.',
      },
    },
    annotations: [
      {
        id: 'sujud2-head',
        boneKey: 'head',
        offset: [0.06, 0.22, 0.18],
        label: { ar: 'طمأنينة مساوية للأولى', en: 'Equal Stillness', fr: 'Même quiétude' },
        detail: { ar: 'تمام السجدتين على الأعضاء السبعة.', en: 'Both prostrations share identical form.', fr: 'Les deux Sujud sont identiques.' },
        accent: true,
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ اسْجُدْ حَتَّى تَطْمَئِنَّ سَاجِداً، ثُمَّ افْعَلْ ذَلِكَ فِي صَلَاتِكَ كُلِّهَا».',
      source: { ar: 'متفق عليه (البخاري ومسلم)', en: 'al-Bukhari & Muslim', fr: 'al-Bukhari & Muslim' },
      translation: {
        ar: 'بهذه السجدة تكتمل الركعة ليبدأ التشهد الأخير (التورك) أو الركعة التالية.',
        en: '“Then prostrate until you are tranquil in your prostration; then do that throughout your entire prayer.”',
        fr: '« Puis prosterne-toi jusqu’à être apaisé ; et fais ainsi toute ta prière. »',
      },
    },
    audioScript: {
      ar: 'السجود الثاني مطابق للأول في تمكين الأعضاء السبعة وثني أصابع القدمين نحو القبلة مع رفع المرفقين، ثم ينتقل المصلي إلى التشهد الأخير أو الركعة التالية.',
      en: 'Repeat the exact seven-point prostration with tucked toes and elevated elbows before moving into final sitting (Tawarruk) or the next rak‘ah.',
      fr: 'Répétez la prosternation sur les sept points avec orteils repliés et coudes levés avant le Tawarruk ou la rak‘ah suivante.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'السجود الثاني (الحنبلي):', en: 'Second Sujud (Hanbali):', fr: 'Second Sujud (Hanbalite) :' },
        points: { ar: ['مطابق للأول تماماً', 'يُستحب الدعاء', 'النهوض على صدور القدمين', 'الانتقال للتورك في الأخيرة'], en: ['Identical to Sujud I', 'Dua encouraged', 'Rise on balls of feet', 'Transition to Tawarruk in final'], fr: ['Identique au 1er', 'Doua recommandée', 'Lever sur la plante des pieds', 'Tawarruk au final'] },
        rulingBadge: { ar: 'الركن السابع • تمام الركعة', en: '7th Pillar', fr: '7e Pilier' },
        keyDifference: { ar: 'الاعتماد على الركبتين عند النهوض.', en: 'Support weight on knees rising.', fr: 'Appui sur les genoux.' },
      },
      maliki: {
        heading: { ar: 'السجود الثاني (المالكي):', en: 'Second Sujud (Maliki):', fr: 'Second Sujud (Malékite) :' },
        points: { ar: ['فرض مطابق للأول', 'دون جلسة استراحة', 'قيام مباشر بالتكبير', 'خشوع تام'], en: ['Identical Fard', 'No rest sit', 'Direct rise', 'Calm focus'], fr: ['Fard identique', 'Sans repos', 'Lever direct', 'Sérénité'] },
        rulingBadge: { ar: 'فرض • دون استراحة', en: 'Fard • Direct', fr: 'Fard • Direct' },
        keyDifference: { ar: 'ترك جلسة الاستراحة.', en: 'Omits resting sit.', fr: 'Sans assise de repos.' },
      },
      shafii: {
        heading: { ar: 'السجود الثاني (الشافعي):', en: 'Second Sujud (Shafi‘i):', fr: 'Second Sujud (Chaféite) :' },
        points: { ar: ['تُسنّ جلسة الاستراحة الخفيفة', 'الاعتماد على اليدين عند النهوض', 'كشف الجبهة', 'تمام التمكين'], en: ['Brief rest sit Sunnah', 'Push gently with palms', 'Bare forehead', 'Full grounding'], fr: ['Repos bref Sunnah', 'Appui sur paumes', 'Front nu', 'Appui complet'] },
        rulingBadge: { ar: 'ركن • جلسة استراحة', en: 'Pillar • Rest Sit', fr: 'Pilier • Repos' },
        keyDifference: { ar: 'استحباب جلسة الاستراحة.', en: 'Recommends Jalsat al-Istirahah.', fr: 'Recommande Jalsat al-Istirahah.' },
      },
      hanafi: {
        heading: { ar: 'السجود الثاني (الحنفي):', en: 'Second Sujud (Hanafi):', fr: 'Second Sujud (Hanafite) :' },
        points: { ar: ['فرض مماثل للأول', 'النهوض مباشرة دون جلوس', 'تقديم الرأس ثم اليدين', 'ثلاث تسبيحات'], en: ['Identical Fard', 'Direct rise', 'Head then hands first', '3 Tasbihs'], fr: ['Fard identique', 'Lever direct', 'Tête puis mains', '3 Tasbihs'] },
        rulingBadge: { ar: 'فرض • تمام السجدتين', en: 'Fard • Complete', fr: 'Fard • Complet' },
        keyDifference: { ar: 'نهوض مباشر للركعة التالية.', en: 'Direct rise without rest sit.', fr: 'Lever immédiat.' },
      },
    },
  },
  {
    id: 'tawarruk',
    number: 8,
    title: { ar: 'التورك والتشهد الأخير', en: 'Tawarruk & Final Tashahhud', fr: 'Tawarruk & Tashahhud final' },
    shortTitle: { ar: 'التورك', en: 'Tawarruk', fr: 'Tawarruk' },
    transliteration: 'Tawarruk',
    dhikr: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّداً رَسُولُهُ',
    dhikrTranslation: {
      ar: 'جلوس التورك المسنون في التشهد الأخير مع الحلقة والإشارة بالسبابة للقبلة.',
      en: 'Final sitting posture (Tawarruk) with Halaqa circle & index pointing to Qibla.',
      fr: 'Posture finale du Tawarruk avec Halaqa et index pointé vers la Qibla.',
    },
    phases: [
      { ar: 'استقرار الورك الأيسر', en: 'Left Hip Down', fr: 'Hanche gauche' },
      { ar: 'إخراج اليسرى + الإشارة', en: 'Tawarruk + Index', fr: 'Tawarruk + Index' },
      { ar: 'التسليم', en: 'Ready for Salam', fr: 'Vers le Salam' },
    ],
    durationSeconds: 10,
    defaultCamera: 'orbit',
    poseEntry: POSE_SUJUD,
    poseHold: POSE_TAWARRUK,
    poseExit: POSE_TAWARRUK,
    supportsTashahhudToggle: true,
    anatomyGuide: {
      hands: {
        ar: 'اليد اليسرى منبسطة على الفخذ الأيسر. اليد اليمنى: قبض الخنصر والبنصر، وتشكيل حلقة (Halaqa) بالإبهام والوسطى مع مدّ السبابة نحو القبلة (وقبض الثلاثة عند الحنفية).',
        en: 'Left palm flat on thigh. Right hand: ring & pinky folded, thumb + middle ring (Halaqa), index extended toward Qibla (or 3 folded in Hanafi).',
        fr: 'Main gauche à plat sur la cuisse. Droite : annulaire/auriculaire pliés, cercle pouce-majeur (Halaqa), index vers la Qibla (3 pliés Hanafite).',
      },
      feet: {
        ar: 'الورك الأيسر على الأرض مباشرة، والقدم اليسرى مارة تحت الساق اليمنى وتخرج من جهة اليمين، واليمنى منصوبة بأصابع مثنية للقبلة.',
        en: 'Left hip directly on the mat; left foot tucked under the right shin emerging to the right side; right foot upright with toes bent toward Qibla.',
        fr: 'Fessier gauche au sol ; pied gauche glissé sous le tibia droit ressortant à droite ; pied droit dressé, orteils vers la Qibla.',
      },
      back: {
        ar: 'استقامة متزنة مع ميل يسير طبيعي نحو اليسار وتوجيه البصر إلى السبابة.',
        en: 'Balanced upright torso resting calmly on left hip; gaze toward the pointing index finger.',
        fr: 'Buste droit et équilibré sur la hanche gauche ; regard dirigé vers l’index.',
      },
    },
    annotations: [
      {
        id: 'tawarruk-feet',
        boneKey: 'feet',
        offset: [0.16, 0.14, -0.06],
        label: { ar: 'تورّك: إخراج اليسرى تحت الساق', en: 'Left Foot Under Right Shin', fr: 'Pied gauche sous tibia droit' },
        detail: { ar: 'الحنفية يختارون الافتراش هنا بينما يطبق الجمهور التورك!', en: 'Hanafi uses Iftirash here; majority uses Tawarruk!', fr: 'Hanafite = Iftirash ; majorité = Tawarruk !' },
        accent: true,
      },
      {
        id: 'tawarruk-hands',
        boneKey: 'hands',
        offset: [-0.20, 0.12, 0.14],
        label: { ar: 'حلقة الإبهام والوسطى والسبابة', en: 'Halaqa & Pointing Index', fr: 'Halaqa & Index' },
        detail: { ar: 'استخدم كاميرا «تركيز على اليدين» لفحص الإشارة.', en: 'Select Hands Zoom camera to inspect every phalanx!', fr: 'Sélectionnez Zoom Mains pour voir les phalanges !' },
        accent: true,
      },
    ],
    hadith: {
      arabic: 'وَإِذَا جَلَسَ فِي الرَّكْعَةِ الْآخِرَةِ قَدَّمَ رِجْلَهُ الْيُسْرَى، وَنَصَبَ الْأُخْرَى، وَقَعَدَ عَلَى مَقْعَدَتِهِ.',
      source: { ar: 'رواه البخاري (حديث أبي حميد الساعدي)', en: 'Sahih al-Bukhari', fr: 'Sahih al-Bukhari' },
      translation: {
        ar: 'صفة التورك المأثورة عن النبي ﷺ في الجلسة الأخيرة.',
        en: '“When he sat in the final rak‘ah, he brought his left foot forward, set the other upright, and sat directly on his hip.”',
        fr: '« Lorsqu’il s’asseyait dans la dernière rak‘ah, il avançait le pied gauche, dressait l’autre et s’asseyait directement sur sa hanche. »',
      },
    },
    audioScript: {
      ar: 'في التشهد الأخير يُسنّ التورك عند الجمهور: يستقر الورك الأيسر على الأرض مباشرة، وتمر القدم اليسرى تحت الساق اليمنى، وتبقى اليمنى منصوبة بأصابعها نحو القبلة، مع الإشارة بالسبابة وعقد الحلقة.',
      en: 'In the final Tashahhud, the majority practices Tawarruk: left hip sits directly on the mat, left foot passes under the right shin, right foot stays upright toward Qibla, and the right index points from the Halaqa.',
      fr: 'Au Tashahhud final, le Tawarruk consiste à poser la hanche gauche au sol, glisser le pied gauche sous le tibia droit, garder le pied droit dressé, et pointer l’index de la Halaqa.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'التورك (الحنبلي):', en: 'Tawarruk (Hanbali):', fr: 'Tawarruk (Hanbalite) :' },
        points: { ar: ['يُسنّ في كل صلاة ذات تشهدين (الرباعية والثلاثية)', 'الورك الأيسر مباشرة على الأرض', 'عقد الحلقة (53) والإشارة بالسبابة', 'إخراج القدم اليسرى من جهة اليمين'], en: ['Sunnah in 3- or 4-rak‘ah final sitting', 'Left hip directly grounded', 'Halaqa circle + pointing index', 'Left foot emerges on right side'], fr: ['Sunnah aux prières à 2 Tashahhud', 'Hanche gauche au sol', 'Cercle Halaqa + index', 'Pied gauche sortant à droite'] },
        rulingBadge: { ar: 'سُنّة مؤكدة • تورّك', en: 'Sunnah • Tawarruk', fr: 'Sunnah • Tawarruk' },
        keyDifference: { ar: 'في ذات التشهدين فقط (الرباعية والثلاثية).', en: 'In prayers with two Tashahhuds only.', fr: 'Seulement aux prières à 2 Tashahhud.' },
      },
      maliki: {
        heading: { ar: 'التورك (المالكي):', en: 'Tawarruk (Maliki):', fr: 'Tawarruk (Malékite) :' },
        points: { ar: ['يُندب التورك في سائر الجلسات للرجل', 'تحريك السبابة لطيفاً يميناً ويساراً', 'القدم اليمنى منصوبة وأصابعها للقبلة', 'الطمأنينة'], en: ['Tawarruk preferred in all sittings', 'Gentle horizontal index motion', 'Right toes bent to Qibla', 'Calm poise'], fr: ['Tawarruk à toutes les assises', 'Mouvement doux de l’index', 'Orteils droits vers la Qibla', 'Quiétude'] },
        rulingBadge: { ar: 'مندوب • تورّك مطلق', en: 'Preferred • Tawarruk', fr: 'Recommandé • Tawarruk' },
        keyDifference: { ar: 'التورك مشهور عند المالكية حتى في الثنائية.', en: 'Preferred even in 2-rak‘ah prayers.', fr: 'Recommandé même en 2 rak‘ahs.' },
      },
      shafii: {
        heading: { ar: 'التورك (الشافعي):', en: 'Tawarruk (Shafi‘i):', fr: 'Tawarruk (Chaféite) :' },
        points: { ar: ['يُسنّ في التشهد الأخير من كل صلاة', 'ثبات السبابة مرفوعة من «إلا الله»', 'قراءة الصلاة الإبراهيمية كاملة', 'الورك الأيسر على السجادة'], en: ['Sunnah in every final Tashahhud', 'Index raised still from “illa Allah”', 'Full Ibrahimiyyah salutation', 'Left hip directly on mat'], fr: ['Sunnah à chaque Tashahhud final', 'Index immobile à « illa Allah »', 'Salat Ibrahimiyyah complète', 'Hanche gauche au sol'] },
        rulingBadge: { ar: 'ركن التشهد • تورّك', en: 'Pillar • Tawarruk', fr: 'Pilier • Tawarruk' },
        keyDifference: { ar: 'يُسنّ في التشهد الأخير حتى في صلاة الصبح.', en: 'Sunnah even in the final sitting of Fajr.', fr: 'Sunnah même à la prière de Fajr.' },
      },
      hanafi: {
        heading: { ar: 'التشهد الأخير (الحنفي):', en: 'Final Sitting (Hanafi):', fr: 'Assise finale (Hanafite) :' },
        points: { ar: ['المعتمد الافتراش للرجل لا التورك', 'تبديل المذهب هنا يحوّل المجسم للافتراش تلقائياً!', 'قبض الأصابع الثلاثة (Fold) مع رفع السبابة عند النفي', 'المرأة تتورّك على وركها الأيسر'], en: ['Men use Iftirash (not Tawarruk)!', 'Model switches live back to Iftirash!', 'Uses folded-trio finger gesture', 'Women sit to the left side'], fr: ['Les hommes gardent l’Iftirash !', 'Le modèle repasse en Iftirash en direct !', 'Trois doigts repliés (fold)', 'Femmes assises à gauche'] },
        rulingBadge: { ar: 'سُنّة • افتراش للرجل', en: 'Sunnah • Iftirash', fr: 'Sunnah • Iftirash' },
        keyDifference: { ar: 'ينفرد الحنفية باستحباب الافتراش للرجل في التشهد الأخير.', en: 'Switches live to Iftirash for Hanafi men.', fr: 'Passe en direct à l’Iftirash.' },
        poseHoldOverride: {
          ...POSE_JULUS_IFTIRASH,
          ...POSE_TASHAHHUD_HALAQA_OVERRIDE,
          handGestureR: 'tashahhud-fold',
        },
      },
    },
  },
];

export const CAMERA_PRESETS: Record<
  CameraViewId,
  {
    label: LocalizedText;
    position: [number, number, number];
    target: [number, number, number];
    dynamicFocus?: 'hands' | 'feet';
  }
> = {
  orbit: {
    label: { ar: 'عرض 360°', en: '360°', fr: '360°' },
    position: [2.15, 1.48, 2.0],
    target: [0, 0.72, -0.05],
  },
  side: {
    label: { ar: 'جانبي', en: 'Side', fr: 'Latéral' },
    position: [2.85, 1.0, -0.08],
    target: [0, 0.65, -0.08],
  },
  front: {
    label: { ar: 'أمامي', en: 'Front', fr: 'Face' },
    position: [0.04, 1.1, 2.9],
    target: [0, 0.72, -0.08],
  },
  top: {
    label: { ar: 'علوي', en: 'Top', fr: 'Dessus' },
    position: [0.04, 3.3, 0.7],
    target: [0, 0.25, -0.08],
  },
  hands: {
    label: { ar: 'تركيز اليدين', en: 'Hands Zoom', fr: 'Zoom Mains' },
    position: [0.52, 1.2, 0.72],
    target: [0, 1.1, 0],
    dynamicFocus: 'hands',
  },
  feet: {
    label: { ar: 'تركيز القدمين', en: 'Feet Zoom', fr: 'Zoom Pieds' },
    position: [0.95, 0.44, 0.56],
    target: [0, 0.14, -0.25],
    dynamicFocus: 'feet',
  },
};

export const SALAT_UI_TEXT = {
  badge: {
    ar: 'منصة فقه الصلاة ثلاثية الأبعاد',
    en: 'Interactive 3D Fiqh of Prayer',
    fr: 'Fiqh de la Prière en 3D',
  },
  title: {
    ar: 'فقه الصلاة التفاعلي',
    en: 'Interactive Fiqh of Prayer',
    fr: 'Fiqh Interactif de la Prière',
  },
  subtitle: {
    ar: 'مجسم 3D تشريحي عالي الدقة يُظهر الأصابع والرسغين والكاحلين وأطراف القدمين مع فروق المذاهب الأربعة.',
    en: 'High-precision anatomical 3D model showcasing hands, fingers, wrists, ankles, feet, and toes across the four schools.',
    fr: 'Modèle 3D anatomique haute précision montrant mains, doigts, poignets, chevilles, pieds et orteils selon les 4 écoles.',
  },
  searchPlaceholder: {
    ar: 'ابحث عن حركة أو حكم فقهي...',
    en: 'Search a movement or ruling...',
    fr: 'Rechercher un mouvement ou avis...',
  },
  guideTitle: {
    ar: 'دليل حركات الصلاة',
    en: 'Prayer Movements Guide',
    fr: 'Guide des mouvements',
  },
  currentStepBadge: {
    ar: 'الحركة الحالية',
    en: 'Current Step',
    fr: 'Étape active',
  },
  madhhabLabel: {
    ar: 'المذهب الفقهي',
    en: 'School of Jurisprudence',
    fr: 'École juridique',
  },
  comparisonTitle: {
    ar: 'أحكام الحركة وفروق المذاهب',
    en: 'Rulings & Madhhab Differences',
    fr: 'Avis & différences des écoles',
  },
  skeletonToggle: {
    ar: 'عرض الهيكل العظمي والتوازن',
    en: 'Show Skeleton & Balance Axis',
    fr: 'Afficher squelette & équilibre',
  },
  tashahhudToggle: {
    ar: 'إشارة التشهد (الحلقة والسبابة)',
    en: 'Tashahhud Gesture (Halaqa)',
    fr: 'Geste Tashahhud (Halaqa)',
  },
  anatomyHandsLabel: {
    ar: 'اليدان والأصابع',
    en: 'Hands & Fingers',
    fr: 'Mains & Doigts',
  },
  anatomyFeetLabel: {
    ar: 'القدمان والأصابع',
    en: 'Feet & Toes',
    fr: 'Pieds & Orteils',
  },
  anatomyBackLabel: {
    ar: 'الظهر والمحاذاة',
    en: 'Back & Alignment',
    fr: 'Dos & Alignement',
  },
  audioTitle: {
    ar: 'الشرح الصوتي للحركة',
    en: 'Audio Explanation',
    fr: 'Explication audio',
  },
  audioSubtitle: {
    ar: 'تلاوة وصفية تفاعلية للهيئة والحكم',
    en: 'Interactive spoken posture guide',
    fr: 'Guide vocal de la posture',
  },
  evidenceTitle: {
    ar: 'الأدلة الشرعية',
    en: 'Textual Evidence (Adilla)',
    fr: 'Preuves textuelles (Adilla)',
  },
  fullscreenBtn: {
    ar: 'معاينة ثلاثية الأبعاد كاملة',
    en: 'Full 3D Preview',
    fr: 'Plein écran 3D',
  },
  exitFullscreenBtn: {
    ar: 'إغلاق ملء الشاشة',
    en: 'Exit Fullscreen',
    fr: 'Quitter plein écran',
  },
  downloadBtn: {
    ar: 'تحميل دليل الحركة',
    en: 'Download Movement Guide',
    fr: 'Télécharger la fiche',
  },
  slowMo: {
    ar: 'عرض بطيء',
    en: 'Slow Mo',
    fr: 'Ralenti',
  },
  mobileTabs: {
    steps: { ar: 'الحركات', en: 'Steps', fr: 'Étapes' },
    viewer: { ar: 'المشهد 3D', en: '3D View', fr: 'Vue 3D' },
    rules: { ar: 'الأحكام والأدلة', en: 'Rulings', fr: 'Avis & Preuves' },
  },
  splashSubtitle: {
    ar: 'منصة فقه الصلاة ثلاثية الأبعاد',
    en: 'Interactive 3D Fiqh of Prayer Platform',
    fr: 'Plateforme 3D du Fiqh de la Prière',
  },
  splashSkip: {
    ar: 'انقر للتخطي',
    en: 'Click to skip',
    fr: 'Cliquer pour passer',
  },
};
