export type MadhhabId = 'hanbali' | 'maliki' | 'shafii' | 'hanafi';
export type CameraViewId = 'orbit' | 'side' | 'front' | 'top';
export type LangCode = 'ar' | 'en' | 'fr';

export interface LocalizedText {
  ar: string;
  en: string;
  fr: string;
}

export interface JointPose {
  // Root position on prayer mat (meters, +z faces Qibla/front, +y up)
  pelvisY: number;
  pelvisZ: number;
  // Rotations in degrees (right-handed: +x bends forward/down, +z raises side/out)
  spineX: number; // lower back bend forward
  chestX: number; // upper torso bend forward
  neckX: number;  // head pitch (+ forward/down, - look up)
  shoulderRX: number;
  shoulderRZ: number;
  elbowRX: number;
  shoulderLX: number;
  shoulderLZ: number;
  elbowLX: number;
  hipRX: number;
  kneeRX: number;
  ankleRX: number;
  hipLX: number;
  kneeLX: number;
  ankleLX: number;
}

export interface AnnotationPoint {
  id: string;
  // World-space anchor hint (updated dynamically from bone positions when boneKey is set)
  boneKey: 'head' | 'spine' | 'hands' | 'knees' | 'feet' | 'backAngle';
  offset: [number, number, number];
  label: LocalizedText;
  detail: LocalizedText;
  accent?: boolean;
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
  handPlacementHint?: 'chest' | 'navel' | 'below-chest' | 'sides';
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
  // Keyframes: entry -> hold (peak) -> exit
  poseEntry: JointPose;
  poseHold: JointPose;
  poseExit: JointPose;
  // Angle indicator shown when skeleton overlay is active (or on Ruku)
  angleArc?: {
    degrees: number;
    label: LocalizedText;
  };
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

// Reusable base poses (right-handed Y-up; figure faces +Z toward Qibla/mihrab)
const POSE_STANDING_NEUTRAL: JointPose = {
  pelvisY: 0.92,
  pelvisZ: -0.25,
  spineX: 0,
  chestX: 0,
  neckX: 8,
  shoulderRX: 0,
  shoulderRZ: -6,
  elbowRX: -8,
  shoulderLX: 0,
  shoulderLZ: 6,
  elbowLX: -8,
  hipRX: 0,
  kneeRX: 0,
  ankleRX: 0,
  hipLX: 0,
  kneeLX: 0,
  ankleLX: 0,
};

const POSE_TAKBIR: JointPose = {
  pelvisY: 0.92,
  pelvisZ: -0.25,
  spineX: 0,
  chestX: 0,
  neckX: 6,
  shoulderRX: -125,
  shoulderRZ: -18,
  elbowRX: -82,
  shoulderLX: -125,
  shoulderLZ: 18,
  elbowLX: -82,
  hipRX: 0,
  kneeRX: 0,
  ankleRX: 0,
  hipLX: 0,
  kneeLX: 0,
  ankleLX: 0,
};

const POSE_QIYAM_FOLDED: JointPose = {
  pelvisY: 0.92,
  pelvisZ: -0.25,
  spineX: 1,
  chestX: 2,
  neckX: 14,
  shoulderRX: -40,
  shoulderRZ: 18,
  elbowRX: -92,
  shoulderLX: -36,
  shoulderLZ: -18,
  elbowLX: -88,
  hipRX: 0,
  kneeRX: 0,
  ankleRX: 0,
  hipLX: 0,
  kneeLX: 0,
  ankleLX: 0,
};

const POSE_RUKU: JointPose = {
  pelvisY: 0.90,
  pelvisZ: -0.25,
  spineX: 46,
  chestX: 44,
  neckX: -2,
  shoulderRX: -86,
  shoulderRZ: -4,
  elbowRX: -8,
  shoulderLX: -86,
  shoulderLZ: 4,
  elbowLX: -8,
  hipRX: -2,
  kneeRX: 4,
  ankleRX: -2,
  hipLX: -2,
  kneeLX: 4,
  ankleLX: -2,
};

const POSE_SUJUD: JointPose = {
  pelvisY: 0.44,
  pelvisZ: -0.30,
  spineX: 68,
  chestX: 52,
  neckX: -22,
  shoulderRX: -135,
  shoulderRZ: -28,
  elbowRX: -72,
  shoulderLX: -135,
  shoulderLZ: 28,
  elbowLX: -72,
  hipRX: -120,
  kneeRX: 118,
  ankleRX: -45,
  hipLX: -120,
  kneeLX: 118,
  ankleLX: -45,
};

const POSE_JULUS: JointPose = {
  pelvisY: 0.24,
  pelvisZ: -0.32,
  spineX: 2,
  chestX: 2,
  neckX: 15,
  shoulderRX: -22,
  shoulderRZ: -8,
  elbowRX: -48,
  shoulderLX: -22,
  shoulderLZ: 8,
  elbowLX: -48,
  hipRX: -92,
  kneeRX: 152,
  ankleRX: -60,
  hipLX: -92,
  kneeLX: 152,
  ankleLX: -60,
};

export const PRAYER_STEPS: PrayerStepData[] = [
  {
    id: 'takbir',
    number: 1,
    title: {
      ar: 'تكبيرة الإحرام',
      en: 'Takbirat al-Ihram',
      fr: 'Takbirat al-Ihram',
    },
    shortTitle: {
      ar: 'التكبيرة',
      en: 'Opening Takbir',
      fr: 'Takbir',
    },
    transliteration: 'Takbīrat al-Iḥrām',
    dhikr: 'اللَّهُ أَكْبَرُ',
    dhikrTranslation: {
      ar: 'بها ينعقد الدخول في الصلاة ويستحضر المصلي عظمة ربه.',
      en: 'Allah is the Greatest — marks the sacred entry into prayer.',
      fr: 'Allah est le Plus Grand — marque l’entrée sacrée en prière.',
    },
    phases: [
      { ar: 'استقبال القبلة', en: 'Face Qibla', fr: 'Face à la Qibla' },
      { ar: 'رفع اليدين والتكبير', en: 'Raise & Takbir', fr: 'Élévation & Takbir' },
      { ar: 'القبض والسكينة', en: 'Settle Hands', fr: 'Pose des mains' },
    ],
    durationSeconds: 8,
    defaultCamera: 'front',
    poseEntry: POSE_STANDING_NEUTRAL,
    poseHold: POSE_TAKBIR,
    poseExit: POSE_QIYAM_FOLDED,
    annotations: [
      {
        id: 'takbir-hands',
        boneKey: 'hands',
        offset: [0.36, 0.08, 0.1],
        label: { ar: 'حذو المنكبين أو الأذنين', en: 'Shoulder or Ear Level', fr: 'Hauteur épaules / oreilles' },
        detail: {
          ar: 'تُرفع اليدان مبسوطتي الأصابع متجهتين نحو القبلة.',
          en: 'Palms open facing the Qibla with fingers relaxed.',
          fr: 'Paumes ouvertes vers la Qibla, doigts détendus.',
        },
        accent: true,
      },
      {
        id: 'takbir-head',
        boneKey: 'head',
        offset: [0, 0.25, 0],
        label: { ar: 'استحضار النية والنظر لموضع السجود', en: 'Focus Gaze on Sujud Spot', fr: 'Regard vers le lieu du Sujud' },
        detail: {
          ar: 'الطمأنينة في القيام مع استقامة الظهر.',
          en: 'Stand upright in calmness and humility.',
          fr: 'Se tenir droit avec calme et humilité.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «مِفْتَاحُ الصَّلَاةِ الطُّهُورُ، وَتَحْرِيمُهَا التَّكْبِيرُ، وَتَحْلِيلُهَا التَّسْلِيمُ».',
      source: {
        ar: 'رواه أبو داود والترمذي',
        en: 'Narrated by Abu Dawud & al-Tirmidhi',
        fr: 'Rapporté par Abu Dawud & al-Tirmidhi',
      },
      translation: {
        ar: 'التكبير ركن افتتاحي لا تنعقد الصلاة إلا به.',
        en: '“The key to prayer is purification; its consecration is the Takbir, and its conclusion is the Taslim.”',
        fr: '« La clé de la prière est la purification ; sa consécration est le Takbir, et sa clôture est le Taslim. »',
      },
    },
    audioScript: {
      ar: 'تكبيرة الإحرام هي الركن الأول من أركان الصلاة الفعلية والقولية. يستقبل المصلي القبلة مستوياً، ويرفع يديه حذو منكبيه أو فروع أذنيه، قائلاً بخشوع: الله أكبر.',
      en: 'Takbirat al-Ihram opens the prayer. Standing upright facing the Qibla, raise both palms to shoulder or ear level while saying Allahu Akbar with humility.',
      fr: 'Takbirat al-Ihram ouvre la prière. Debout face à la Qibla, levez les paumes à hauteur des épaules ou des oreilles en prononçant Allahu Akbar avec recueillement.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'تكبيرة الإحرام في المذهب الحنبلي:', en: 'Opening Takbir (Hanbali):', fr: 'Takbir d’ouverture (Hanbalite) :' },
        points: {
          ar: ['قول «الله أكبر» ركن مع القيام للقادر', 'رفع اليدين حذو المنكبين أو فروع الأذنين سُنّة', 'مباشرة الأصابع ممدودة نحو القبلة', 'النظر إلى موضع السجود بخشوع'],
          en: ['Saying “Allahu Akbar” while standing is a pillar', 'Raising hands to shoulders or earlobes is Sunnah', 'Fingers extended upright facing Qibla', 'Direct gaze toward the place of prostration'],
          fr: ['Dire « Allahu Akbar » debout est un pilier', 'Lever les mains aux épaules ou oreilles est Sunnah', 'Doigts tendus vers la Qibla', 'Regard fixé sur le lieu de prosternation'],
        },
        rulingBadge: { ar: 'الركن الأول • شرط الانعقاد', en: '1st Pillar • Essential', fr: '1er Pilier • Essentiel' },
        keyDifference: { ar: 'يُسنّ رفع اليدين حذو المنكبين أو الأذنين دون لمس الشحمتين.', en: 'Recommended to raise hands to shoulder or ear level.', fr: 'Recommandé aux épaules ou hauteur des oreilles.' },
      },
      maliki: {
        heading: { ar: 'تكبيرة الإحرام في المذهب المالكي:', en: 'Opening Takbir (Maliki):', fr: 'Takbir d’ouverture (Malékite) :' },
        points: {
          ar: ['تلفّظ المصلي بـ«الله أكبر» فرض لازم', 'رفع اليدين حذو المنكبين فقط هو المشهور', 'إرسال اليدين أو القبض في النفل والمعتمد السدل', 'النظر أمام المصلي لا لموضع السجود'],
          en: ['Pronouncing “Allahu Akbar” is obligatory', 'Raising hands to shoulder level only (well-known view)', 'Letting hands rest at the sides (sadl) in obligatory prayers', 'Gaze directed forward at chest level'],
          fr: ['Prononcer « Allahu Akbar » est obligatoire', 'Élévation aux épaules uniquement (avis répandu)', 'Bras le long du corps (sadl) selon l’avis retenu', 'Regard porté droit devant soi'],
        },
        rulingBadge: { ar: 'فرض • مع استقبال القبلة', en: 'Fard • Facing Qibla', fr: 'Fard • Face à la Qibla' },
        keyDifference: { ar: 'الاقتصار على رفع اليدين حذو المنكبين، والمشهور إرسال اليدين بعدها.', en: 'Shoulder level only; hands famously lowered to the sides afterwards.', fr: 'Hauteur des épaules ; bras relâchés sur les côtés ensuite.' },
      },
      shafii: {
        heading: { ar: 'تكبيرة الإحرام في المذهب الشافعي:', en: 'Opening Takbir (Shafi‘i):', fr: 'Takbir d’ouverture (Chaféite) :' },
        points: {
          ar: ['مقارنة النية للتكبير ركن أساسي', 'رفع اليدين بحيث تحاذي الإبهامان شحمتي الأذنين', 'تفريج يسير بين الأصابع باتجاه القبلة', 'النظر إلى موضع السجود'],
          en: ['Aligning intention simultaneously with Takbir is essential', 'Thumbs aligned near earlobes, palms near shoulders', 'Fingers naturally spaced facing Qibla', 'Gaze lowered toward the spot of Sujud'],
          fr: ['L’intention accompagne exactement le Takbir', 'Pouces face aux lobes des oreilles', 'Doigts légèrement écartés vers la Qibla', 'Regard vers le lieu du Sujud'],
        },
        rulingBadge: { ar: 'ركن مقارن للنية', en: 'Pillar • Paired with Niyyah', fr: 'Pilier • Lié à l’intention' },
        keyDifference: { ar: 'تُقارن النيةُ أولَ التكبير، ويستحب تفريج الأصابع تفريجاً وسطاً.', en: 'Intention must coincide with the opening Takbir.', fr: 'L’intention doit coïncider avec le début du Takbir.' },
      },
      hanafi: {
        heading: { ar: 'تكبيرة الإحرام في المذهب الحنفي:', en: 'Opening Takbir (Hanafi):', fr: 'Takbir d’ouverture (Hanafite) :' },
        points: {
          ar: ['الافتتاح بالتحريمة شرط انعقاد', 'رفع اليدين للرجال حتى تحاذي الإبهامان شحمتي الأذنين', 'للنساء حذو المنكبين رعاية للستر', 'المقارنة بين رفع اليدين والتكبير'],
          en: ['Opening Takbir is a precondition to enter prayer', 'Men raise hands so thumbs align with earlobes', 'Women raise hands to shoulder level', 'Raise hands while beginning the Takbir'],
          fr: ['Condition indispensable d’entrée en prière', 'Les hommes lèvent aux lobes des oreilles', 'Les femmes lèvent à hauteur des épaules', 'Élévation coordonnée au Takbir'],
        },
        rulingBadge: { ar: 'شرط تحريمة الصلاة', en: 'Precondition • Tahrimah', fr: 'Condition • Tahrimah' },
        keyDifference: { ar: 'يُميّز الحنفية بين الرجال (حذو الأذنين) والنساء (حذو المنكبين).', en: 'Distinguishes ear-level for men and shoulder-level for women.', fr: 'Distingue hauteur d’oreilles (hommes) et d’épaules (femmes).' },
      },
    },
  },
  {
    id: 'qiyam',
    number: 2,
    title: {
      ar: 'القيام وقراءة الفاتحة',
      en: 'Qiyam & Reciting al-Fatihah',
      fr: 'Qiyam et récitation d’al-Fatiha',
    },
    shortTitle: {
      ar: 'القيام',
      en: 'Qiyam',
      fr: 'Qiyam',
    },
    transliteration: 'Qiyām & Qirā’ah',
    dhikr: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    dhikrTranslation: {
      ar: 'مناجاة العبد لربه في أم الكتاب بسكون وخشوع.',
      en: 'All praise is due to Allah, Lord of the worlds — intimate dialogue in prayer.',
      fr: 'Louange à Allah, Seigneur des mondes — dialogue intime dans la prière.',
    },
    phases: [
      { ar: 'وضع اليمنى على اليسرى', en: 'Fold Hands', fr: 'Croiser les mains' },
      { ar: 'قراءة الفاتحة', en: 'Recite Fatihah', fr: 'Réciter al-Fatiha' },
      { ar: 'السكون قبل الركوع', en: 'Pause & Breathe', fr: 'Pause avant Ruku' },
    ],
    durationSeconds: 10,
    defaultCamera: 'front',
    poseEntry: POSE_TAKBIR,
    poseHold: POSE_QIYAM_FOLDED,
    poseExit: POSE_RUKU,
    annotations: [
      {
        id: 'qiyam-hands',
        boneKey: 'hands',
        offset: [0.34, 0.02, 0.14],
        label: { ar: 'وضع اليدين (تحت الصدر / السرة)', en: 'Hand Placement (Chest / Navel)', fr: 'Position des mains' },
        detail: {
          ar: 'تختلف المذاهب بين الصدر، وتحته، وتحت السرة، أو الإرسال.',
          en: 'Schools vary between above navel, below navel, chest, or sides.',
          fr: 'Les écoles varient entre poitrine, nombril ou bras relâchés.',
        },
        accent: true,
      },
      {
        id: 'qiyam-spine',
        boneKey: 'spine',
        offset: [-0.36, 0.15, 0],
        label: { ar: 'اعتدال القامة والسكينة', en: 'Upright Posture & Stillness', fr: 'Posture droite et sérénité' },
        detail: {
          ar: 'الوقوف باستقامة دون تمايل وتوزيع الوزن على القدمين.',
          en: 'Balanced weight evenly on both feet.',
          fr: 'Poids réparti uniformément sur les deux pieds.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ».',
      source: {
        ar: 'متفق عليه (البخاري ومسلم)',
        en: 'Agreed upon (al-Bukhari & Muslim)',
        fr: 'Authentique (al-Bukhari & Muslim)',
      },
      translation: {
        ar: 'تلاوة الفاتحة بتأنٍّ وخشوع هي روح القيام في كل ركعة.',
        en: '“There is no prayer for the one who does not recite the Opening of the Book (al-Fatihah).”',
        fr: '« Point de prière pour celui qui ne récite pas l’Ouverture du Livre (al-Fatiha). »',
      },
    },
    audioScript: {
      ar: 'في حال القيام يضع المصلي يده اليمنى على اليسرى بخشوع، ويعتدل في وقوفه، ويقرأ سورة الفاتحة آية آية متدبراً معناها، ثم ما تيسّر من القرآن في الركعتين الأوليين.',
      en: 'During Qiyam, stand balanced and still, place the right hand over the left according to your school, and recite Surah al-Fatihah calmly with reflection.',
      fr: 'Pendant le Qiyam, tenez-vous droit et serein, placez la main droite sur la gauche selon votre école, et récitez la sourate al-Fatiha posément avec méditation.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'القيام في المذهب الحنبلي:', en: 'Qiyam (Hanbali):', fr: 'Qiyam (Hanbalite) :' },
        points: {
          ar: ['وضع اليمنى على كوع اليسرى تحت السرة (أو الصدر في رواية)', 'قراءة دعاء الاستفتاح والاستعاذة سِرّاً', 'الفاتحة ركن على الإمام والمنفرد', 'التأمين بعد الفاتحة جَهراً في الجهرية'],
          en: ['Place right hand over left below the navel (or chest in another report)', 'Silent opening supplication (Istiftah) and refuge', 'Al-Fatihah is a pillar for Imam and solo worshipper', 'Saying Amin aloud in audible prayers'],
          fr: ['Main droite sur la gauche sous le nombril (ou poitrine)', 'Invocation d’ouverture silencieuse', 'Al-Fatiha est un pilier pour l’imam et le prieur seul', 'Dire Amin à voix haute dans les prières récitées'],
        },
        rulingBadge: { ar: 'الركن الثاني • مع الفاتحة', en: '2nd Pillar • With Fatihah', fr: '2e Pilier • Avec Fatiha' },
        keyDifference: { ar: 'المشهور في المذهب وضع اليدين تحت السرة.', en: 'Well-known Hanbali position is below the navel.', fr: 'Position connue sous le nombril.' },
      },
      maliki: {
        heading: { ar: 'القيام في المذهب المالكي:', en: 'Qiyam (Maliki):', fr: 'Qiyam (Malékite) :' },
        points: {
          ar: ['المشهور إرسال اليدين إلى الجانبين في الفريضة', 'القبض جائز في النوافل والفرض إن لم يخشَ المعتقد', 'لا يُسنّ الاستفتاح قبل الفاتحة', 'التأمين سِرّاً للمأموم والمنفرد'],
          en: ['Well-known practice: hands lowered naturally (sadl)', 'Folding hands is permissible especially in voluntary prayers', 'No Istiftah supplication before Fatihah', 'Saying Amin silently'],
          fr: ['Pratique retenue : bras relâchés (sadl)', 'Croiser les mains permis notamment en prières surérogatoires', 'Pas d’invocation d’ouverture avant Fatiha', 'Amin prononcé à voix basse'],
        },
        rulingBadge: { ar: 'فرض • مع الطمأنينة', en: 'Fard • Tranquil Standing', fr: 'Fard • Station debout calme' },
        keyDifference: { ar: 'ينفرد المالكية بالقول بسدل اليدين في المشهور وترك دعاء الاستفتاح.', en: 'Distinguished by sadl and omitting Istiftah.', fr: 'Se distingue par le sadl et l’absence d’Istiftah.' },
      },
      shafii: {
        heading: { ar: 'القيام في المذهب الشافعي:', en: 'Qiyam (Shafi‘i):', fr: 'Qiyam (Chaféite) :' },
        points: {
          ar: ['وضع اليمنى على اليسرى تحت الصدر وفوق السرة', 'الفاتحة ركن على كل مصلٍّ (إمام ومأموم ومنفرد)', 'البسملة آية من الفاتحة فيقرؤها المصلّي', 'التحريك اليسير للنظر موضع السجود'],
          en: ['Hands folded below the chest and above the navel', 'Al-Fatihah is mandatory for everyone, including followers', 'The Basmalah is counted as the first verse of al-Fatihah', 'Gaze remains calmly at the prostration point'],
          fr: ['Mains sous la poitrine et au-dessus du nombril', 'Al-Fatiha obligatoire même derrière l’imam', 'La Basmala est le premier verset d’al-Fatiha', 'Regard posé sur le lieu de prosternation'],
        },
        rulingBadge: { ar: 'ركن على كل مصلٍّ', en: 'Pillar for Every Worshipper', fr: 'Pilier pour chaque prieur' },
        keyDifference: { ar: 'تجب الفاتحة مع البسملة حتى على المأموم في المذهب الشافعي.', en: 'Fatihah including Basmalah required even behind an Imam.', fr: 'Fatiha avec Basmala requise même derrière l’imam.' },
      },
      hanafi: {
        heading: { ar: 'القيام في المذهب الحنفي:', en: 'Qiyam (Hanafi):', fr: 'Qiyam (Hanafite) :' },
        points: {
          ar: ['للرجل وضع اليدين تحت السرة وللمرأة على الصدر', 'دعاء الثناء «سبحانك اللهم وبحمدك» سِرّاً', 'الواجب قراءة الفاتحة في الأوليين للمنفرد والإمام', 'المأموم يُنصت ولا يقرأ خلف الإمام'],
          en: ['Men fold hands below the navel; women on the chest', 'Silent opening praise (Thana’)', 'Fatihah is Wajib in the first two rak‘ahs for Imam/solo', 'Follower listens quietly behind the Imam'],
          fr: ['Hommes sous le nombril ; femmes sur la poitrine', 'Louange d’ouverture silencieuse (Thana’)', 'Fatiha Wajib pour l’imam et le prieur seul', 'Le fidèle écoute en silence derrière l’imam'],
        },
        rulingBadge: { ar: 'القيام فرض • الفاتحة واجب', en: 'Standing Fard • Fatihah Wajib', fr: 'Debout Fard • Fatiha Wajib' },
        keyDifference: { ar: 'المأموم يكتفي بالإنصات لقراءة الإمام ولا يقرأ خلفه.', en: 'Follower listens silently without reciting behind the Imam.', fr: 'Le fidèle écoute en silence derrière l’imam.' },
      },
    },
  },
  {
    id: 'ruku',
    number: 3,
    title: {
      ar: 'الركوع',
      en: 'Ruku (Bowing)',
      fr: 'Ruku (Inclinaison)',
    },
    shortTitle: {
      ar: 'الركوع',
      en: 'Ruku',
      fr: 'Ruku',
    },
    transliteration: 'Rukū‘',
    dhikr: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    dhikrTranslation: {
      ar: 'ثلاثاً على الأقل في تمام استواء الظهر وخشوع القلب.',
      en: 'Glory be to my Lord, the Most Great (three times).',
      fr: 'Gloire à mon Seigneur, le Très Grand (trois fois).',
    },
    phases: [
      { ar: 'النزول بالتكبير', en: 'Descend', fr: 'Descente' },
      { ar: 'استواء الركوع (90°)', en: 'Hold 90° Ruku', fr: 'Maintien 90°' },
      { ar: 'الرفع والاعتدال', en: 'Rise Up', fr: 'Relèvement' },
    ],
    durationSeconds: 10,
    defaultCamera: 'side',
    poseEntry: POSE_QIYAM_FOLDED,
    poseHold: POSE_RUKU,
    poseExit: POSE_STANDING_NEUTRAL,
    angleArc: {
      degrees: 90,
      label: { ar: '90° استواء الظهر', en: '90° Flat Back', fr: '90° Dos plat' },
    },
    annotations: [
      {
        id: 'ruku-angle',
        boneKey: 'backAngle',
        offset: [-0.36, 0.28, -0.05],
        label: { ar: '90° استواء الظهر', en: '90° Flat Back', fr: '90° Dos parfaitement droit' },
        detail: {
          ar: 'يكون الظهر مستوياً موازياً للأرض كسطح واحد.',
          en: 'Back level and parallel to the floor.',
          fr: 'Le dos est plat et parallèle au sol.',
        },
        accent: true,
      },
      {
        id: 'ruku-head',
        boneKey: 'head',
        offset: [0.05, 0.24, 0.20],
        label: { ar: 'الرأس حذاء الظهر', en: 'Head Aligned with Spine', fr: 'Tête alignée au dos' },
        detail: {
          ar: 'مدّ العنق باعتدال دون خفض الرأس أو رفعه.',
          en: 'Keep neck neutral — neither raised nor drooping.',
          fr: 'Nuque neutre, tête ni relevée ni baissée.',
        },
      },
      {
        id: 'ruku-hands',
        boneKey: 'hands',
        offset: [0.22, -0.08, 0.22],
        label: { ar: 'تمكين الكفين', en: 'Firm Grip on Knees', fr: 'Mains fermes sur les genoux' },
        detail: {
          ar: 'تمكين الكفين على الركبتين مع تفريج الأصابع.',
          en: 'Grasp knees firmly with fingers spread apart.',
          fr: 'Saisir les genoux fermement, doigts écartés.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ ارْكَعْ حَتَّى تَطْمَئِنَّ رَاكِعاً».',
      source: {
        ar: 'متفق عليه — حديث المسيء صلاته',
        en: 'Agreed upon — Hadith of the One Who Prayed Incorrectly',
        fr: 'Authentique — Hadith de celui qui priait mal',
      },
      translation: {
        ar: 'الطمأنينة في الركوع ركن لا تصح الصلاة بغيره عند الجمهور.',
        en: '“Then bow until you are completely tranquil in your bowing.”',
        fr: '« Puis incline-toi jusqu’à être parfaitement apaisé dans ton inclinaison. »',
      },
    },
    audioScript: {
      ar: 'الركوع هو الركن الثالث؛ يحني المصلي ظهره حتى يصير مستوياً موازياً للأرض بزاوية تسعين درجة، ويجعل رأسه حذاء ظهره لا يصوّبه ولا يقنعه، ويمكّن كفيه من ركبتيه مفرج الأصابع، ويقول: سبحان ربي العظيم ثلاثاً.',
      en: 'In Ruku, bend at the hips until the back is level at ninety degrees. Keep your head aligned with your spine, grip your knees firmly with fingers spread, and say Subhana Rabbiyal-Azim calmly three times.',
      fr: 'Au Ruku, inclinez le buste jusqu’à former un angle de 90 degrés avec un dos parfaitement plat. Gardez la tête alignée, saisissez fermement vos genoux doigts écartés et dites Subhana Rabbiyal-Azim trois fois avec sérénité.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'الركوع المسنون في المذهب الحنبلي:', en: 'Bowing in Hanbali School:', fr: 'Le Ruku (École Hanbalite) :' },
        points: {
          ar: ['استواء الظهر موازياً للأرض (90°)', 'تمكين الكفين على الركبتين وتفريج الأصابع', 'مد العنق وعدم خفض الرأس أو رفعه', 'قول: سبحان ربي العظيم (ثلاثاً)'],
          en: ['Back straight and parallel to the floor (90°)', 'Firmly gripping the knees with spread fingers', 'Neutral neck without lowering or raising the head', 'Saying “Subhana Rabbiyal-Azim” (3×, 1× obligatory)'],
          fr: ['Dos plat parallèle au sol (90°)', 'Mains fermes sur les genoux, doigts écartés', 'Nuque alignée sans lever ni baisser la tête', 'Dire « Subhana Rabbiyal-Azim » (3×)'],
        },
        rulingBadge: { ar: 'الركن الثالث • الطمأنينة واجبة', en: '3rd Pillar • Tranquility Required', fr: '3e Pilier • Quiétude obligatoire' },
        keyDifference: { ar: 'تسبيحة الركوع الواحدة واجب، والثلاث سُنّة مؤكدة مع الطمأنينة.', en: 'One Tasbih is obligatory (Wajib); three are Sunnah.', fr: 'Un Tasbih est obligatoire (Wajib) ; trois sont Sunnah.' },
      },
      maliki: {
        heading: { ar: 'الركوع في المذهب المالكي:', en: 'Bowing in Maliki School:', fr: 'Le Ruku (École Malékite) :' },
        points: {
          ar: ['أقلّ الركوع انحناءً تقرب به الراحتان من الركبتين', 'الأكمل استواء الظهر ومجازاة الرأس له', 'تمكين اليدين على الركبتين مع مجافاة المرفقين', 'يُستحب التسبيح دون وجوب عدد معين'],
          en: ['Minimum bow reaches knees; optimal is a flat 90° back', 'Hands firmly on knees, elbows slightly away from ribs', 'Praise Allah freely (no fixed obligatory count)', 'Raising hands upon descending is not Sunnah here'],
          fr: ['Inclinaison minimale vers les genoux ; idéale à 90°', 'Mains sur les genoux, coudes légèrement écartés', 'Glorification recommandée sans nombre obligatoire', 'On ne lève pas les mains en descendant'],
        },
        rulingBadge: { ar: 'فرض • مع الطمأنينة', en: 'Fard • With Tranquility', fr: 'Fard • Avec quiétude' },
        keyDifference: { ar: 'لا يُسنّ رفع اليدين عند النزول للركوع، والتسبيح مندوب.', en: 'No raising hands before bowing; Tasbih is recommended.', fr: 'Pas d’élévation des mains ; le Tasbih est recommandé.' },
      },
      shafii: {
        heading: { ar: 'الركوع في المذهب الشافعي:', en: 'Bowing in Shafi‘i School:', fr: 'Le Ruku (École Chaféite) :' },
        points: {
          ar: ['رفع اليدين حذو المنكبين مع تكبيرة الهوي', 'استواء الظهر والعنق كاللوح الواحد', 'نصب الساقين وتمكين الكفين من الركبتين', 'أكمله ثلاث تسبيحات بطمأنينة'],
          en: ['Raise hands to shoulders with the bowing Takbir', 'Back and neck straight like a single board', 'Legs vertical, palms gripping knees with spread fingers', 'Tranquility (Tuma’ninah) is an independent pillar'],
          fr: ['Lever les mains aux épaules avec le Takbir', 'Dos et nuque droits comme une planche', 'Jambes droites, mains fermes sur les genoux', 'La quiétude est un pilier indépendant'],
        },
        rulingBadge: { ar: 'ركن • مع رفع اليدين', en: 'Pillar • Hands Raised', fr: 'Pilier • Mains levées' },
        keyDifference: { ar: 'يُسنّ رفع اليدين عند الهوي للركوع كتكبيرة الإحرام.', en: 'Sunnah to raise hands when entering Ruku.', fr: 'Sunnah de lever les mains avant de s’incliner.' },
      },
      hanafi: {
        heading: { ar: 'الركوع في المذهب الحنفي:', en: 'Bowing in Hanafi School:', fr: 'Le Ruku (École Hanafite) :' },
        points: {
          ar: ['الفرض أصل الانحناء والأكمل التربيع (90°)', 'مباعدة المرفقين عن الجنبين للرجل وضمهما للمرأة', 'مدّ الظهر وتسوية الرأس به', 'الطمأنينة واجب (تعديل الأركان)'],
          en: ['Fard is the bow itself; 90° flat back is Sunnah', 'Men keep elbows away from sides; women close to sides', 'Keep back level and head aligned', 'Tranquility is Wajib (amendment of pillars)'],
          fr: ['Fard : l’inclinaison ; 90° est Sunnah', 'Coudes écartés pour les hommes, rapprochés pour les femmes', 'Dos droit et tête alignée', 'La quiétude est Wajib'],
        },
        rulingBadge: { ar: 'فرض • الطمأنينة واجب', en: 'Fard • Tranquility Wajib', fr: 'Fard • Quiétude Wajib' },
        keyDifference: { ar: 'لا يُسنّ رفع اليدين إلا في تكبيرة الإحرام، مع تفريق يسير للهيئة.', en: 'Hands are raised only in the opening Takbir.', fr: 'Mains levées uniquement lors du Takbir initial.' },
      },
    },
  },
  {
    id: 'itidal',
    number: 4,
    title: {
      ar: 'الاعتدال والرفع',
      en: 'I‘tidal (Rising Upright)',
      fr: 'I‘tidal (Redressement)',
    },
    shortTitle: {
      ar: 'الاعتدال',
      en: 'I‘tidal',
      fr: 'I‘tidal',
    },
    transliteration: 'I‘tidāl',
    dhikr: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ • رَبَّنَا وَلَكَ الْحَمْدُ',
    dhikrTranslation: {
      ar: 'الرجوع إلى استقامة الظهر وعودة كل فقار إلى مكانه.',
      en: 'Allah hears those who praise Him • Our Lord, to You belongs all praise.',
      fr: 'Allah entend celui qui Le loue • Notre Seigneur, à Toi la louange.',
    },
    phases: [
      { ar: 'الرفع بالتسميع', en: 'Rise & Tasmi‘', fr: 'Relèvement' },
      { ar: 'الاطمئنان قائماً', en: 'Stand Straight', fr: 'Station droite' },
      { ar: 'التحميد والاستقرار', en: 'Praise & Pause', fr: 'Louange & pause' },
    ],
    durationSeconds: 8,
    defaultCamera: 'side',
    poseEntry: POSE_RUKU,
    poseHold: POSE_STANDING_NEUTRAL,
    poseExit: POSE_SUJUD,
    annotations: [
      {
        id: 'itidal-spine',
        boneKey: 'spine',
        offset: [-0.36, 0.14, 0],
        label: { ar: 'رجوع كل فقار لمكانه', en: 'Full Spinal Alignment', fr: 'Alignement complet du dos' },
        detail: {
          ar: 'الاعتدال التام وعدم التعجّل بالهوي للسجود.',
          en: 'Stand completely upright before descending to Sujud.',
          fr: 'Se redresser pleinement avant de se prosterner.',
        },
        accent: true,
      },
      {
        id: 'itidal-hands',
        boneKey: 'hands',
        offset: [0.34, 0.04, 0.08],
        label: { ar: 'استقرار اليدين والخشوع', en: 'Hands Relaxed or Folded', fr: 'Mains posées avec calme' },
        detail: {
          ar: 'سدل اليدين أو إرجاعهما للصدر على خلاف بين المذاهب.',
          en: 'Lower hands calmly or fold them briefly depending on school.',
          fr: 'Bras relâchés ou repliés selon l’école juridique.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ ارْفَعْ حَتَّى تَعْتَدِلَ قَائِماً».',
      source: {
        ar: 'متفق عليه (البخاري ومسلم)',
        en: 'Agreed upon (al-Bukhari & Muslim)',
        fr: 'Authentique (al-Bukhari & Muslim)',
      },
      translation: {
        ar: 'لا يصح السجود المباشر من الركوع دون استقرار كامل قائماً.',
        en: '“Then rise until you are standing completely straight.”',
        fr: '« Puis redresse-toi jusqu’à être parfaitement debout. »',
      },
    },
    audioScript: {
      ar: 'يرفع المصلي رأسه من الركوع قائلاً: سمع الله لمن حمده، ويطمئن حتى يعود كل فقار إلى مكانه، ثم يقول: ربنا ولك الحمد حمداً كثيراً طيباً مباركاً فيه.',
      en: 'Rise smoothly from Ruku saying Sami‘ Allahu liman hamidah until every joint settles upright, then say Rabbana wa lakal-hamd.',
      fr: 'Redressez-vous du Ruku en disant Sami‘ Allahu liman hamidah jusqu’à retrouver une verticalité parfaite, puis prononcez Rabbana wa lakal-hamd.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'الاعتدال في المذهب الحنبلي:', en: 'I‘tidal (Hanbali):', fr: 'I‘tidal (Hanbalite) :' },
        points: {
          ar: ['الرفع من الركوع والاعتدال ركن مستقل', 'رفع اليدين عند الرفع سُنّة مؤكدة', 'قول «ربنا ولك الحمد» واجب على كل مصلٍّ', 'الاطمئنان قائماً بقدر تسبيحة على الأقل'],
          en: ['Rising upright is an independent pillar', 'Raising hands while rising is Sunnah', 'Saying “Rabbana wa lakal-hamd” is Wajib', 'Pause briefly until every bone settles'],
          fr: ['Le redressement est un pilier indépendant', 'Lever les mains est Sunnah', 'Dire « Rabbana wa lakal-hamd » est Wajib', 'Marquer un temps d’arrêt complet'],
        },
        rulingBadge: { ar: 'الركن الرابع • التسميع واجب', en: '4th Pillar • Tasmi‘ Wajib', fr: '4e Pilier • Tasmi‘ Wajib' },
        keyDifference: { ar: 'يرى الحنابلة وجوب التسميع والتحميد مع رفع اليدين سُنّة.', en: 'Both Tasmi‘ and Tahmid are obligatory (Wajib) with hands raised.', fr: 'Tasmi‘ et Tahmid sont Wajib avec élévation des mains.' },
      },
      maliki: {
        heading: { ar: 'الاعتدال في المذهب المالكي:', en: 'I‘tidal (Maliki):', fr: 'I‘tidal (Malékite) :' },
        points: {
          ar: ['الرفع والاعتدال فرض مع الطمأنينة', 'المأموم يقول «اللهم ربنا لك الحمد» ولا يُسمّع', 'المنفرد يجمع بين التسميع والتحميد', 'إرسال اليدين إلى الجانبين دون رفعهما'],
          en: ['Rising and standing tranquil are Fard', 'Follower says Tahmid only; solo says both', 'Hands remain lowered naturally at the sides', 'No raising hands on rising'],
          fr: ['Redressement et quiétude sont Fard', 'Le fidèle dit le Tahmid uniquement', 'Bras naturellement relâchés', 'Pas d’élévation des mains'],
        },
        rulingBadge: { ar: 'فرض • مع الطمأنينة', en: 'Fard • Stillness Required', fr: 'Fard • Quiétude requise' },
        keyDifference: { ar: 'لا يُرفع اليدان عند الرفع من الركوع ولا يُقبضان بعدها.', en: 'Neither raised nor folded during I‘tidal.', fr: 'Mains ni levées ni croisées durant l’I‘tidal.' },
      },
      shafii: {
        heading: { ar: 'الاعتدال في المذهب الشافعي:', en: 'I‘tidal (Shafi‘i):', fr: 'I‘tidal (Chaféite) :' },
        points: {
          ar: ['رفع اليدين حذو المنكبين حال الرفع', 'الاعتدال ركن قصير لا يُطوَّل إلا لقنوت أو حمد', 'الإمام والمأموم والمنفرد يقولون التسميع والتحميد', 'إرسال اليدين بعد الرفع هو المعتمد'],
          en: ['Raise hands to shoulders when ascending', 'Short pillar — keep it brief except for Qunut or praise', 'Everyone says both Tasmi‘ and Tahmid', 'Hands rest down at sides afterwards'],
          fr: ['Mains levées aux épaules en se relevant', 'Pilier court (sauf Qunut)', 'Chacun prononce Tasmi‘ et Tahmid', 'Bras relâchés après le relèvement'],
        },
        rulingBadge: { ar: 'ركن • مع رفع اليدين', en: 'Pillar • Short & Still', fr: 'Pilier • Court et calme' },
        keyDifference: { ar: 'يُعدّ الاعتدال ركناً قصيراً لا يُطوَّل إلا بدعاء مأثور.', en: 'Considered a short pillar with raised hands.', fr: 'Considéré comme un pilier court.' },
      },
      hanafi: {
        heading: { ar: 'الاعتدال في المذهب الحنفي:', en: 'I‘tidal (Hanafi):', fr: 'I‘tidal (Hanafite) :' },
        points: {
          ar: ['القومة (الاعتدال) واجب عند أبي حنيفة ومحمد', 'إرسال اليدين وعدم رفعهما حال الاعتدال', 'الإمام يسمّع والمأموم يحمّد والمنفرد يجمع بينهما', 'استقامة الظهر تماماً قبل الهوي للسجود'],
          en: ['Qawmah (upright pause) is Wajib in the Hanafi school', 'Arms remain lowered at the sides', 'Imam says Tasmi‘, follower Tahmid, solo says both', 'Straighten spine fully before going down'],
          fr: ['La pause droite (Qawmah) est Wajib', 'Bras le long du corps', 'Imam : Tasmi‘, fidèle : Tahmid, seul : les deux', 'Dos parfaitement droit avant la descente'],
        },
        rulingBadge: { ar: 'واجب • استقرار القومة', en: 'Wajib • Upright Pause', fr: 'Wajib • Pause droite' },
        keyDifference: { ar: 'تعديل الأركان في القومة واجب وتركه سهواً يجبر بسجود السهو.', en: 'Upright pause is classified as Wajib (mended by Sujud al-Sahw).', fr: 'Classé Wajib (réparable par Sujud al-Sahw).' },
      },
    },
  },
  {
    id: 'sujud1',
    number: 5,
    title: {
      ar: 'السجود الأول',
      en: 'First Sujud (Prostration)',
      fr: 'Premier Sujud (Prosternation)',
    },
    shortTitle: {
      ar: 'السجود ١',
      en: 'Sujud I',
      fr: 'Sujud I',
    },
    transliteration: 'al-Sujūd al-Awwal',
    dhikr: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    dhikrTranslation: {
      ar: 'أقرب ما يكون العبد من ربه وهو ساجد، فأكثروا فيه من الدعاء.',
      en: 'Glory be to my Lord, the Most High — closest moment to Allah.',
      fr: 'Gloire à mon Seigneur, le Très-Haut — moment le plus proche d’Allah.',
    },
    phases: [
      { ar: 'الهوي بالتكبير', en: 'Descend', fr: 'Descente' },
      { ar: 'التمكين على الأعضاء السبعة', en: '7 Contact Points', fr: '7 points d’appui' },
      { ar: 'الرفع للجلوس', en: 'Rise to Sit', fr: 'Relèvement' },
    ],
    durationSeconds: 10,
    defaultCamera: 'side',
    poseEntry: POSE_STANDING_NEUTRAL,
    poseHold: POSE_SUJUD,
    poseExit: POSE_JULUS,
    annotations: [
      {
        id: 'sujud-head',
        boneKey: 'head',
        offset: [0.06, 0.24, 0.22],
        label: { ar: 'الجبهة والأنف على الأرض', en: 'Forehead & Nose Grounded', fr: 'Front et nez au sol' },
        detail: {
          ar: 'تمكين الجبهة مع الأنف مباشرة على الأرض دون حائل.',
          en: 'Press forehead and nose firmly onto the mat.',
          fr: 'Appuyer fermement le front et le nez sur le tapis.',
        },
        accent: true,
      },
      {
        id: 'sujud-hands',
        boneKey: 'hands',
        offset: [0.34, 0.14, 0.12],
        label: { ar: 'الكفان حذو المنكبين', en: 'Palms Beside Shoulders', fr: 'Paumes près des épaules' },
        detail: {
          ar: 'مضمومة الأصابع نحو القبلة مع رفع المرفقين عن الأرض.',
          en: 'Fingers together facing Qibla; elbows lifted off the floor.',
          fr: 'Doigts joints vers la Qibla ; coudes décollés du sol.',
        },
      },
      {
        id: 'sujud-feet',
        boneKey: 'feet',
        offset: [-0.28, 0.14, -0.18],
        label: { ar: 'أطراف القدمين منصوبة', en: 'Toes Tucked Toward Qibla', fr: 'Orteils pointés vers la Qibla' },
        detail: {
          ar: 'الأعضاء السبعة: الجبهة والأنف، الكفان، الركبتان، أطراف القدمين.',
          en: 'All seven limbs resting steadily on the prayer mat.',
          fr: 'Les sept membres en contact stable avec le sol.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ: عَلَى الْجَبْهَةِ — وَأَشَارَ بِيَدِهِ عَلَى أَنْفِهِ — وَالْيَدَيْنِ، وَالرُّكْبَتَيْنِ، وَأَطْرَافِ الْقَدَمَيْنِ».',
      source: {
        ar: 'متفق عليه (البخاري ومسلم)',
        en: 'Agreed upon (al-Bukhari & Muslim)',
        fr: 'Authentique (al-Bukhari & Muslim)',
      },
      translation: {
        ar: 'تمام التذلّل والخضوع على الأعضاء السبعة هو جوهر السجود.',
        en: '“I have been commanded to prostrate on seven bones: the forehead (pointing to the nose), the two hands, the two knees, and the tips of the feet.”',
        fr: '« Il m’a été ordonné de me prosterner sur sept os : le front (en montrant le nez), les deux mains, les deux genoux et les extrémités des pieds. »',
      },
    },
    audioScript: {
      ar: 'يهوي المصلي مكبّراً للسجود على الأعضاء السبعة: الجبهة مع الأنف، والكفين مضمومتي الأصابع حذو المنكبين، والركبتين، وأطراف القدمين، مجافياً عضديه عن جنبيه، ويقول: سبحان ربي الأعلى ثلاثاً.',
      en: 'Lower into prostration upon all seven points: forehead and nose, both palms, both knees, and both sets of toes. Keep elbows lifted from the mat and say Subhana Rabbiyal-A‘la three times.',
      fr: 'Descendez en prosternation sur les sept points d’appui : front et nez, paumes, genoux et orteils. Gardez les coudes levés et dites Subhana Rabbiyal-A‘la trois fois.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'السجود في المذهب الحنبلي:', en: 'Sujud (Hanbali):', fr: 'Sujud (Hanbalite) :' },
        points: {
          ar: ['الركبتان قبل اليدين عند الهوي للسجود', 'وجوب التمكين على الأعضاء السبعة ومنها الأنف', 'المجافاة بين العضدين والجنبين والفخذين', 'قول «سبحان ربي الأعلى» (ثلاثاً سُنّة وواحدة واجب)'],
          en: ['Knees touch the ground before hands', 'All 7 bones including the nose must rest on the mat', 'Lift forearms and keep elbows away from torso', 'Saying “Subhana Rabbiyal-A‘la” (1× Wajib, 3× Sunnah)'],
          fr: ['Genoux au sol avant les mains', 'Les 7 os dont le nez doivent toucher le sol', 'Avant-bras levés et coudes écartés', 'Dire « Subhana Rabbiyal-A‘la » (3×)'],
        },
        rulingBadge: { ar: 'الركن الخامس • سبعة أعظم', en: '5th Pillar • 7 Bones', fr: '5e Pilier • 7 membres' },
        keyDifference: { ar: 'يُعدّ تمكين الأنف مع الجبهة واجباً، والهبوط بالركبتين أولاً.', en: 'Nose contact is mandatory; knees descend first.', fr: 'Contact du nez requis ; genoux en premier.' },
      },
      maliki: {
        heading: { ar: 'السجود في المذهب المالكي:', en: 'Sujud (Maliki):', fr: 'Sujud (Malékite) :' },
        points: {
          ar: ['المشهور تقديم اليدين قبل الركبتين عند الهوي', 'تمكين الجبهة فرض، وتمكين الأنف سُنّة مؤكدة', 'تفريج الفخذين ورفع المرفقين عن الأرض', 'الدعاء في السجود مستحب مطلقاً'],
          en: ['Famous view: place hands before knees when descending', 'Forehead is Fard; touching the nose is emphasized Sunnah', 'Elbows lifted off the ground, posture dignified', 'Supplication is broadly encouraged in Sujud'],
          fr: ['Avis répandu : mains posées avant les genoux', 'Front Fard ; nez Sunnah appuyée', 'Coudes décollés du sol', 'Invocations fortement recommandées'],
        },
        rulingBadge: { ar: 'فرض • تقديم اليدين', en: 'Fard • Hands First', fr: 'Fard • Mains d’abord' },
        keyDifference: { ar: 'يُقدّم المصلي يديه على ركبتيه حال الهوي للسجود في المشهور.', en: 'Hands touch the mat before knees in the well-known Maliki view.', fr: 'Les mains descendent avant les genoux.' },
      },
      shafii: {
        heading: { ar: 'السجود في المذهب الشافعي:', en: 'Sujud (Shafi‘i):', fr: 'Sujud (Chaféite) :' },
        points: {
          ar: ['الركبتان أولاً ثم اليدان ثم الجبهة والأنف', 'كشف الجبهة ومباشرتها محل السجود واجب', 'نقل ثقل الرأس بحيث لو وضع قطن لانكبس', 'توجيه أصابع القدمين واليدين للقبلة'],
          en: ['Knees first, then hands, then forehead and nose', 'Forehead bare directly against the surface', 'Apply slight weight of the head to the mat', 'Fingers and toes pointed toward the Qibla'],
          fr: ['Genoux, puis mains, puis front et nez', 'Front découvert en contact direct', 'Léger appui du poids de la tête', 'Doigts et orteils vers la Qibla'],
        },
        rulingBadge: { ar: 'ركن • مباشرة الجبهة', en: 'Pillar • Bare Forehead', fr: 'Pilier • Front découvert' },
        keyDifference: { ar: 'يُشترط كشف الجبهة وتطبيق شيء من ثقل الرأس على الأرض.', en: 'Requires bare forehead and applying head weight.', fr: 'Exige le front découvert et un léger appui.' },
      },
      hanafi: {
        heading: { ar: 'السجود في المذهب الحنفي:', en: 'Sujud (Hanafi):', fr: 'Sujud (Hanafite) :' },
        points: {
          ar: ['الركبتان قبل اليدين، والجمع بين الجبهة والأنف واجب', 'يكفي استقرار إصبع واحدة من كل قدم كفرض، والكل سُنّة', 'للرجل التجافي، وللمرأة الانضمام في السجود', 'الطمأنينة واجب مع تسبيح السجود ثلاثاً'],
          en: ['Knees before hands; combining forehead and nose is Wajib', 'Minimum one toe per foot is Fard; all toes Sunnah', 'Men spread elbows; women keep limbs tucked', 'Calm pause with three Tasbihs'],
          fr: ['Genoux avant mains ; front + nez Wajib', 'Un orteil par pied Fard ; tous Sunnah', 'Hommes écartent les coudes ; femmes resserrent', 'Pause sereine avec trois Tasbihs'],
        },
        rulingBadge: { ar: 'فرض • الأنف واجب', en: 'Fard • Nose Wajib', fr: 'Fard • Nez Wajib' },
        keyDifference: { ar: 'يفرّق الحنفية بين هيئة الرجل والمرأة في التجافي والانضمام.', en: 'Differentiates limb spacing for men and women.', fr: 'Distingue l’écartement des coudes homme/femme.' },
      },
    },
  },
  {
    id: 'julus',
    number: 6,
    title: {
      ar: 'الجلوس بين السجدتين',
      en: 'Sitting Between Prostrations',
      fr: 'Assise entre les prosternations',
    },
    shortTitle: {
      ar: 'الجلوس',
      en: 'Julus',
      fr: 'Julus',
    },
    transliteration: 'al-Jalsa bayna al-Sajdatayn',
    dhikr: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
    dhikrTranslation: {
      ar: 'وقفة سكينة واستغفار بين السجدتين في تمام الاعتدال.',
      en: 'My Lord, forgive me; my Lord, forgive me.',
      fr: 'Seigneur, pardonne-moi ; Seigneur, pardonne-moi.',
    },
    phases: [
      { ar: 'الرفع من السجود', en: 'Rise to Sit', fr: 'Se redresser' },
      { ar: 'الافتراش والاستغفار', en: 'Pause & Seek Forgiveness', fr: 'Assise & pardon' },
      { ar: 'التكبير للثانية', en: 'Descend Again', fr: 'Seconde descente' },
    ],
    durationSeconds: 8,
    defaultCamera: 'orbit',
    poseEntry: POSE_SUJUD,
    poseHold: POSE_JULUS,
    poseExit: POSE_SUJUD,
    annotations: [
      {
        id: 'julus-spine',
        boneKey: 'spine',
        offset: [-0.36, 0.14, -0.05],
        label: { ar: 'استواء الظهر في الجلوس', en: 'Straight Upright Spine', fr: 'Dos droit assis' },
        detail: {
          ar: 'الاستقرار التام وعدم النقر السريع بين السجدتين.',
          en: 'Settle calmly before descending into the second Sujud.',
          fr: 'S’installer calmement avant la deuxième prosternation.',
        },
        accent: true,
      },
      {
        id: 'julus-hands',
        boneKey: 'hands',
        offset: [0.32, 0.08, 0.16],
        label: { ar: 'بسط الكفين على الفخذين', en: 'Palms Flat on Thighs', fr: 'Paumes posées sur les cuisses' },
        detail: {
          ar: 'توضع الكفان مبسوطتين قريباً من الركبتين باتجاه القبلة.',
          en: 'Rest palms calmly near the knees facing forward.',
          fr: 'Mains posées près des genoux, doigts vers la Qibla.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ ارْفَعْ حَتَّى تَطْمَئِنَّ جَالِساً».',
      source: {
        ar: 'متفق عليه (البخاري ومسلم)',
        en: 'Agreed upon (al-Bukhari & Muslim)',
        fr: 'Authentique (al-Bukhari & Muslim)',
      },
      translation: {
        ar: 'كان النبي ﷺ يجلس بين السجدتين قريباً من قدر سجوده خشوعاً.',
        en: '“Then rise until you sit with complete tranquility.”',
        fr: '« Puis lève-toi jusqu’à être assis en toute tranquillité. »',
      },
    },
    audioScript: {
      ar: 'بعد السجود الأول يرفع المصلي رأسه مكبّراً، ويجلس مفترشاً رجله اليسرى وناصباً اليمنى، واضعاً كفيه على فخذيه، ويستغفر قائلاً: رب اغفر لي، رب اغفر لي، بطمأنينة تامة.',
      en: 'Rise smoothly from the first prostration, sit calmly on the left foot with the right foot upright (Iftirash), palms resting on the thighs, and ask Allah: Rabbighfir li, Rabbighfir li.',
      fr: 'Relevez-vous de la première prosternation, asseyez-vous calmement en posture d’Iftirash, paumes sur les cuisses, et demandez pardon : Rabbighfir li, Rabbighfir li.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'الجلوس بين السجدتين (الحنبلي):', en: 'Sitting (Hanbali):', fr: 'Assise (Hanbalite) :' },
        points: {
          ar: ['الجلوس ركن، وقول «رب اغفر لي» مرة واحدة واجب', 'الصفة المسنونة: الافتراش (الجلوس على اليسرى ونصب اليمنى)', 'بسط اليدين على الفخذين مع ضم الأصابع', 'الاطمئنان حتى يسكن كل عضو'],
          en: ['Sitting is a pillar; saying “Rabbighfir li” once is Wajib', 'Sunnah posture: Iftirash (sit on left foot, right upright)', 'Hands flat on thighs pointing toward Qibla', 'Full stillness before the second Sujud'],
          fr: ['Assise : pilier ; « Rabbighfir li » une fois : Wajib', 'Posture Iftirash (pied gauche sous soi, droit dressé)', 'Mains posées à plat sur les cuisses', 'Pause complète avant le 2e Sujud'],
        },
        rulingBadge: { ar: 'الركن السادس • الاستغفار واجب', en: '6th Pillar • Istighfar Wajib', fr: '6e Pilier • Istighfar Wajib' },
        keyDifference: { ar: 'يوجب الحنابلة قول «رب اغفر لي» مرة واحدة على الأقل.', en: 'Saying “Rabbighfir li” once is obligatory (Wajib).', fr: '« Rabbighfir li » au moins une fois est Wajib.' },
      },
      maliki: {
        heading: { ar: 'الجلوس بين السجدتين (المالكي):', en: 'Sitting (Maliki):', fr: 'Assise (Malékite) :' },
        points: {
          ar: ['الجلوس بين السجدتين فرض مع الطمأنينة', 'المشهور في الجلوس التورك للرجل في جميع الجلسات', 'أطراف اليدين قريبة من الركبتين', 'يُندب الاستغفار بـ«اللهم اغفر لي وارحمني»'],
          en: ['Sitting is Fard with stillness', 'Famous view: Tawarruk across all sitting postures', 'Fingertips near the knees', 'Seeking forgiveness is recommended'],
          fr: ['Assise Fard avec quiétude', 'Avis répandu : Tawarruk à toutes les assises', 'Bout des doigts près des genoux', 'Demande de pardon recommandée'],
        },
        rulingBadge: { ar: 'فرض • التورك مشهور', en: 'Fard • Tawarruk Common', fr: 'Fard • Tawarruk courant' },
        keyDifference: { ar: 'المشهور عند المالكية التورك في سائر الجلسات لا الافتراش.', en: 'Malikis favor Tawarruk even between prostrations.', fr: 'Les malékites privilégient le Tawarruk.' },
      },
      shafii: {
        heading: { ar: 'الجلوس بين السجدتين (الشافعي):', en: 'Sitting (Shafi‘i):', fr: 'Assise (Chaféite) :' },
        points: {
          ar: ['الجلوس ركن قصير مع الطمأنينة', 'المسنون الافتراش، ويكره تطويله جداً', 'قراءة الدعاء الجامع «رب اغفر لي وارحمني واجبرني...»', 'تمكين الكفين مفرّجتين قليلاً قريباً من الركبتين'],
          en: ['Short independent pillar with tranquility', 'Iftirash posture; avoid excessive prolongation', 'Full Prophetic supplication of forgiveness and mercy', 'Palms relaxed near the knees'],
          fr: ['Pilier court avec quiétude', 'Posture Iftirash sans allongement excessif', 'Invocation prophétique complète du pardon', 'Paumes détendues près des genoux'],
        },
        rulingBadge: { ar: 'ركن قصير • دعاء جامع', en: 'Short Pillar • Full Dua', fr: 'Pilier court • Doua complète' },
        keyDifference: { ar: 'يُعدّ ركناً قصيراً لا يُطوَّل أكثر من قدر التشهد.', en: 'Classified as a short pillar not overly lengthened.', fr: 'Classé pilier court à ne pas trop prolonger.' },
      },
      hanafi: {
        heading: { ar: 'الجلوس بين السجدتين (الحنفي):', en: 'Sitting (Hanafi):', fr: 'Assise (Hanafite) :' },
        points: {
          ar: ['الجلسة واجب مع تعديل الأركان والاطمئنان', 'الافتراش للرجل، والتورك على اليسرى للمرأة', 'أطراف الأصابع محاذية لأطراف الركبتين', 'يستحب قول «اللهم اغفر لي»'],
          en: ['Sitting calmly is Wajib in Hanafi fiqh', 'Iftirash for men; left-side seating for women', 'Fingertips aligned with knee edges', 'Saying “Allahummaghfir li” is recommended'],
          fr: ['Assise calme classée Wajib', 'Iftirash pour hommes ; assise latérale pour femmes', 'Bout des doigts aligné aux genoux', 'Demande de pardon recommandée'],
        },
        rulingBadge: { ar: 'واجب • الاطمئنان', en: 'Wajib • Tranquility', fr: 'Wajib • Quiétude' },
        keyDifference: { ar: 'تُصنّف الجلسة بين السجدتين واجباً وليس ركناً في المشهور.', en: 'Categorized as Wajib rather than Fard pillar.', fr: 'Catégorisé Wajib plutôt que pilier Fard.' },
      },
    },
  },
  {
    id: 'sujud2',
    number: 7,
    title: {
      ar: 'السجود الثاني',
      en: 'Second Sujud (Prostration)',
      fr: 'Second Sujud (Prosternation)',
    },
    shortTitle: {
      ar: 'السجود ٢',
      en: 'Sujud II',
      fr: 'Sujud II',
    },
    transliteration: 'al-Sujūd al-Thānī',
    dhikr: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    dhikrTranslation: {
      ar: 'تمام السجدتين في كل ركعة بالطمأنينة والخشوع الكامل.',
      en: 'Completing the two prostrations of the rak‘ah in serene humility.',
      fr: 'Accomplir la seconde prosternation avec sérénité et humilité.',
    },
    phases: [
      { ar: 'النزول بالتكبير', en: 'Descend', fr: 'Descente' },
      { ar: 'طمأنينة السجود', en: 'Hold Sujud II', fr: 'Maintien Sujud II' },
      { ar: 'النهوض أو التشهد', en: 'Rise / Tashahhud', fr: 'Lever / Tashahhud' },
    ],
    durationSeconds: 10,
    defaultCamera: 'side',
    poseEntry: POSE_JULUS,
    poseHold: POSE_SUJUD,
    poseExit: POSE_STANDING_NEUTRAL,
    annotations: [
      {
        id: 'sujud2-head',
        boneKey: 'head',
        offset: [0.06, 0.24, 0.22],
        label: { ar: 'إعادة التمكين والخشوع', en: 'Equal Tranquility as Sujud I', fr: 'Même quiétude que Sujud I' },
        detail: {
          ar: 'تؤدى السجدة الثانية بنفس الهيبة والطمأنينة كالأولى.',
          en: 'Perform the second Sujud with the same calm devotion as the first.',
          fr: 'Effectuer le second Sujud avec la même sérénité que le premier.',
        },
        accent: true,
      },
      {
        id: 'sujud2-spine',
        boneKey: 'spine',
        offset: [-0.34, 0.18, -0.05],
        label: { ar: 'مجافاة البطن عن الفخذين', en: 'Open Torso & Lift Elbows', fr: 'Dégager buste et coudes' },
        detail: {
          ar: 'الاعتدال في توزيع الوزن بين الجبهة والركبتين والكفين.',
          en: 'Balance weight evenly across forehead, hands, and knees.',
          fr: 'Répartir le poids équitablement sur front, mains et genoux.',
        },
      },
    ],
    hadith: {
      arabic: 'قَالَ ﷺ: «ثُمَّ اسْجُدْ حَتَّى تَطْمَئِنَّ سَاجِداً، ثُمَّ افْعَلْ ذَلِكَ فِي صَلَاتِكَ كُلِّهَا».',
      source: {
        ar: 'متفق عليه (البخاري ومسلم)',
        en: 'Agreed upon (al-Bukhari & Muslim)',
        fr: 'Authentique (al-Bukhari & Muslim)',
      },
      translation: {
        ar: 'بهذه السجدة تكتمل الركعة الأولى لينتقل المصلي للركعة التالية أو التشهد.',
        en: '“Then prostrate until you are tranquil in your prostration; then do that throughout your entire prayer.”',
        fr: '« Puis prosterne-toi jusqu’à être apaisé ; et accomplis ainsi toute ta prière. »',
      },
    },
    audioScript: {
      ar: 'يهوي المصلي مكبّراً إلى السجود الثاني بنفس الصفة والطمأنينة كما في السجود الأول، قائلاً سبحان ربي الأعلى ثلاثاً، ثم ينهض للركعة التالية أو يجلس للتشهد.',
      en: 'Descend with Takbir into the second prostration with the exact same stillness and posture as the first, saying Subhana Rabbiyal-A‘la three times before rising for the next rak‘ah or sitting for Tashahhud.',
      fr: 'Descendez avec le Takbir pour le second Sujud avec la même sérénité que le premier, en disant Subhana Rabbiyal-A‘la trois fois avant de vous relever ou de passer au Tashahhud.',
    },
    madhhabs: {
      hanbali: {
        heading: { ar: 'السجود الثاني (الحنبلي):', en: 'Second Sujud (Hanbali):', fr: 'Second Sujud (Hanbalite) :' },
        points: {
          ar: ['ركن ثانٍ مطابق للأول في جميع شروط التمكين', 'يُسنّ الدعاء بعد التسبيح لمنفرد أو مأموم', 'يُستحب جلسة الاستراحة الخفيفة عند النهوض على قول', 'النهوض على صدور القدمين متكئاً على الركبتين'],
          en: ['Equal pillar matching Sujud I in all 7 points', 'Extra Dua encouraged after Tasbih', 'Rise smoothly on the balls of the feet', 'Option of a brief resting sit (Jalsat al-Istirahah)'],
          fr: ['Pilier identique au premier sur les 7 points', 'Invocations encouragées après le Tasbih', 'Se relever sur la plante des pieds', 'Assise brève de repos optionnelle'],
        },
        rulingBadge: { ar: 'الركن السابع • تمام الركعة', en: '7th Pillar • Completes Rak‘ah', fr: '7e Pilier • Clôt la Rak‘ah' },
        keyDifference: { ar: 'الاعتماد على الركبتين عند النهوض للركعة التالية.', en: 'Support weight on the knees when standing up.', fr: 'Prendre appui sur les genoux en se levant.' },
      },
      maliki: {
        heading: { ar: 'السجود الثاني (المالكي):', en: 'Second Sujud (Maliki):', fr: 'Second Sujud (Malékite) :' },
        points: {
          ar: ['فرض مماثل للأول في الأعضاء السبعة', 'لا يُسنّ جلسة الاستراحة قبل القيام', 'يبدأ القيام بتكبير ورفع اليدين بعد الاستقرار', 'يُراعى الخشوع واستحضار ختام الركعة'],
          en: ['Fard identical to Sujud I', 'No resting pause (Jalsat al-Istirahah) before rising', 'Rise smoothly into the next standing cycle', 'Maintain calm presence throughout'],
          fr: ['Fard identique au premier Sujud', 'Pas d’assise de repos avant de se relever', 'Transition fluide vers la rak‘ah suivante', 'Conserver la concentration jusqu’au bout'],
        },
        rulingBadge: { ar: 'فرض • دون جلسة استراحة', en: 'Fard • Direct Rise', fr: 'Fard • Lever direct' },
        keyDifference: { ar: 'النهوض مباشرة من السجود الثاني دون جلسة استراحة.', en: 'Rise directly without Jalsat al-Istirahah.', fr: 'Lever direct sans assise de repos.' },
      },
      shafii: {
        heading: { ar: 'السجود الثاني (الشافعي):', en: 'Second Sujud (Shafi‘i):', fr: 'Second Sujud (Chaféite) :' },
        points: {
          ar: ['تُسنّ جلسة الاستراحة الخفيفة بعده قبل القيام للوترية', 'مباشرة الجبهة والاطمئنان بنفس قدر الأولى', 'الاعتماد على اليدين عند النهوض (العجن)', 'التكبير حال البدء بالرفع حتى تمام القيام'],
          en: ['Brief Jalsat al-Istirahah is Sunnah before odd-to-even rise', 'Bare forehead and tranquil pause as in Sujud I', 'Push up gently with the palms on the mat', 'Stretch Takbir smoothly while rising'],
          fr: ['Assise de repos (Jalsat al-Istirahah) est Sunnah', 'Front nu et quiétude comme au 1er Sujud', 'Appui doux sur les paumes pour se lever', 'Takbir fluide durant la montée'],
        },
        rulingBadge: { ar: 'ركن • جلسة الاستراحة سُنّة', en: 'Pillar • Brief Rest Sunnah', fr: 'Pilier • Repos Sunnah' },
        keyDifference: { ar: 'يستحب الشافعية جلسة الاستراحة والاعتماد على اليدين عند النهوض.', en: 'Recommends brief rest sit and pushing up with palms.', fr: 'Recommande l’assise brève et l’appui sur les paumes.' },
      },
      hanafi: {
        heading: { ar: 'السجود الثاني (الحنفي):', en: 'Second Sujud (Hanafi):', fr: 'Second Sujud (Hanafite) :' },
        points: {
          ar: ['فرض مماثل للأول في الجبهة والأنف والكفين والقدمين', 'النهوض مباشرة من السجود إلى القيام دون جلوس', 'تأخر رفع اليدين والنهوض على صدور القدمين أولاً', 'الاطمئنان والتسبيح ثلاثاً'],
          en: ['Identical obligations as the first prostration', 'Rise directly to Qiyam without a resting sit', 'Rise off the mat head-first, then hands, then knees', 'Tranquil pause with three Tasbihs'],
          fr: ['Mêmes obligations que la première prosternation', 'Lever direct sans assise de repos', 'Monter tête puis mains puis genoux', 'Pause sereine avec trois Tasbihs'],
        },
        rulingBadge: { ar: 'فرض • تمام السجدتين', en: 'Fard • Pair Complete', fr: 'Fard • Paire complète' },
        keyDifference: { ar: 'عدم استحباب جلسة الاستراحة والنهوض مباشرة للركعة التالية.', en: 'Omits Jalsat al-Istirahah and rises straight up.', fr: 'Sans assise de repos, lever immédiat.' },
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
  }
> = {
  orbit: {
    label: { ar: 'عرض 360°', en: '360° View', fr: 'Vue 360°' },
    position: [2.25, 1.55, 2.05],
    target: [0, 0.72, -0.05],
  },
  side: {
    label: { ar: 'منظر جانبي', en: 'Side View', fr: 'Vue latérale' },
    position: [2.95, 1.05, -0.05],
    target: [0, 0.68, -0.05],
  },
  front: {
    label: { ar: 'منظر أمامي', en: 'Front View', fr: 'Vue de face' },
    position: [0.05, 1.12, 3.0],
    target: [0, 0.72, -0.05],
  },
  top: {
    label: { ar: 'منظر علوي', en: 'Top View', fr: 'Vue de dessus' },
    position: [0.05, 3.35, 0.75],
    target: [0, 0.25, -0.05],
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
    ar: 'استكشف أركان الصلاة وهيئاتها بالتفصيل ثلاثي الأبعاد مع مقارنة المذاهب الأربعة والأدلة الشرعية.',
    en: 'Explore every pillar and posture in interactive 3D with cross-madhhab rulings and authentic textual evidence.',
    fr: 'Explorez chaque pilier et posture en 3D interactive avec les avis des quatre écoles et les preuves authentiques.',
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
