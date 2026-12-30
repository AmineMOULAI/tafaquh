'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import {
  Search,
  Maximize2,
  Download,
  Volume2,
  Play,
  Pause,
  BookOpen,
  Scale,
  Bone,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SalatSplashScreen from '@/components/salat/SalatSplashScreen';
import { useApp } from '@/context/AppContext';
import { IslamicWatermark } from '@/components/Motifs';
import {
  CameraViewId,
  LangCode,
  MADHHABS,
  MadhhabId,
  PRAYER_STEPS,
  SALAT_UI_TEXT,
} from '@/data/salatData';

const PrayerViewer3D = dynamic(() => import('@/components/salat/PrayerViewer3D'), {
  ssr: false,
  loading: () => (
    <div className="min-h-[480px] lg:min-h-[580px] h-full rounded-3xl border-2 border-gold/40 bg-gradient-to-br from-[#14533C] to-[#051610] flex flex-col items-center justify-center gap-3 text-gold">
      <div className="w-10 h-10 rounded-full border-2 border-gold/30 border-t-gold animate-spin" />
      <span className="text-sm font-tajawal font-bold">Loading 3D Scene...</span>
    </div>
  ),
});

interface SalatClientViewProps {
  lng: string;
}

export default function SalatClientView({ lng }: SalatClientViewProps) {
  const lang: LangCode = lng === 'fr' ? 'fr' : lng === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const { theme, navLayout } = useApp();
  const isSidebar = navLayout === 'sidebar';

  // Default to step 3 (Ruku) as specified in Gemini.md
  const [activeStepIndex, setActiveStepIndex] = useState(2);
  const [activeMadhhab, setActiveMadhhab] = useState<MadhhabId>('hanbali');
  const [cameraView, setCameraView] = useState<CameraViewId>('side');
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTab, setMobileTab] = useState<'steps' | 'viewer' | 'rules'>('viewer');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const activeStep = PRAYER_STEPS[activeStepIndex];
  const activeRule = activeStep.madhhabs[activeMadhhab];

  // Stop speech when changing step, language, or unmounting
  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsAudioPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const selectStep = useCallback(
    (idx: number) => {
      stopAudio();
      setActiveStepIndex(idx);
      setCameraView(PRAYER_STEPS[idx].defaultCamera);
    },
    [stopAudio]
  );

  // Escape key exits fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const handleToggleAudio = () => {
    if (isAudioPlaying) {
      stopAudio();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      // Visual simulated fallback when speechSynthesis is unavailable
      setIsAudioPlaying(true);
      setTimeout(() => setIsAudioPlaying(false), 6000);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeStep.audioScript[lang]);
      utterance.lang = lang === 'ar' ? 'ar-SA' : lang === 'fr' ? 'fr-FR' : 'en-US';
      utterance.rate = 0.94;
      utterance.onend = () => setIsAudioPlaying(false);
      utterance.onerror = () => setIsAudioPlaying(false);
      setIsAudioPlaying(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsAudioPlaying(false);
    }
  };

  // Search matching steps
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRAYER_STEPS.map((step, index) => ({ step, index })).filter(({ step }) => {
      const hay = [
        step.title.ar,
        step.title.en,
        step.title.fr,
        step.dhikr,
        step.transliteration,
        step.hadith.arabic,
        ...MADHHABS.flatMap((m) => step.madhhabs[m.id].points[lang]),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, lang]);

  // Download crisp printable guide for the active movement & madhhab
  const handleDownloadGuide = () => {
    const dir = isAr ? 'rtl' : 'ltr';
    const madhhabName = MADHHABS.find((m) => m.id === activeMadhhab)?.label[lang] || activeMadhhab;
    const pointsHtml = activeRule.points[lang].map((pt) => `<li>${pt}</li>`).join('');
    const comparisonHtml = MADHHABS.map(
      (m) => `
      <div class="cmp">
        <h4>${m.label[lang]}</h4>
        <p>${activeStep.madhhabs[m.id].keyDifference[lang]}</p>
      </div>`
    ).join('');

    const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <title>${activeStep.title[lang]} — TAFAQQUH</title>
  <style>
    body { font-family: 'Tajawal', 'Noto Naskh Arabic', system-ui, sans-serif; background: #FAF8F5; color: #123326; margin: 0; padding: 32px; line-height: 1.8; }
    .card { max-width: 780px; margin: 0 auto; background: #fff; border: 2px solid #D4AF37; border-radius: 20px; padding: 32px; box-shadow: 0 12px 32px rgba(11,59,44,0.08); }
    .brand { color: #0B3B2C; font-weight: 800; font-size: 14px; letter-spacing: 0.14em; text-transform: uppercase; border-bottom: 1px solid #E8E5DC; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; }
    h1 { color: #0B3B2C; margin: 0 0 8px; font-size: 28px; }
    .badge { display: inline-block; background: #0B3B2C; color: #F9E498; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .dhikr { background: #F4F1E8; border-inline-start: 4px solid #D4AF37; padding: 14px 18px; border-radius: 10px; font-size: 20px; margin: 18px 0; color: #0B3B2C; }
    ul { padding-inline-start: 22px; }
    li { margin-bottom: 8px; }
    .hadith { background: rgba(212,175,55,0.09); border: 1px solid rgba(212,175,55,0.45); border-radius: 14px; padding: 18px; text-align: center; margin: 22px 0; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 16px; }
    .cmp { border: 1px solid #E8E5DC; border-radius: 10px; padding: 10px 14px; }
    .cmp h4 { margin: 0 0 4px; color: #0B3B2C; font-size: 13px; }
    .cmp p { margin: 0; font-size: 12px; color: #2D5A46; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <span>تفقه | TAFAQQUH</span>
      <span>${SALAT_UI_TEXT.badge[lang]}</span>
    </div>
    <span class="badge">${activeRule.rulingBadge[lang]}</span>
    <h1>${activeStep.number}. ${activeStep.title[lang]}</h1>
    <p style="color:#5C6B64;margin-top:0">${madhhabName}</p>
    <div class="dhikr">${activeStep.dhikr}</div>
    <h3>${activeRule.heading[lang]}</h3>
    <ul>${pointsHtml}</ul>
    <div class="hadith">
      <div style="font-size:20px;color:#0B3B2C;margin-bottom:6px">${activeStep.hadith.arabic}</div>
      <div style="font-size:12px;color:#B8860B">${activeStep.hadith.source[lang]}</div>
    </div>
    <h3>${SALAT_UI_TEXT.comparisonTitle[lang]}</h3>
    <div class="grid">${comparisonHtml}</div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tafaqquh-salat-${activeStep.id}-${activeMadhhab}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const cardSurface =
    theme === 'light'
      ? 'bg-white/95 border-[#E5DEC9] text-[#123326] shadow-[0_12px_35px_rgba(11,59,44,0.06)]'
      : 'bg-gradient-to-b from-[#0B2A1F]/90 to-[#081C15]/95 border-gold/25 text-[#FDFBF7] shadow-[0_14px_40px_rgba(0,0,0,0.35)]';

  const softText = theme === 'light' ? 'text-[#2D5A46]' : 'text-emerald-100/80';

  const goPrevStep = () => selectStep(activeStepIndex > 0 ? activeStepIndex - 1 : PRAYER_STEPS.length - 1);
  const goNextStep = () => selectStep(activeStepIndex < PRAYER_STEPS.length - 1 ? activeStepIndex + 1 : 0);

  return (
    <div
      className={`min-h-screen flex flex-col justify-between selection:bg-gold selection:text-primary transition-all duration-300 ${
        theme === 'light' ? 'bg-[#FAF8F5] text-[#123326]' : 'bg-[#071A12] text-[#FDFBF7]'
      } ${isSidebar ? (isAr ? 'lg:pr-72' : 'lg:pl-72') : ''}`}
    >
      <SalatSplashScreen lng={lang} theme={theme} />
      <Header lng={lng} />

      <main className="container mx-auto px-3 md:px-6 pt-28 md:pt-32 pb-20 max-w-[1460px] flex-1 space-y-6">
        {/* Top Breadcrumb, Title & Search Strip */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-gold/25">
          <div className="space-y-2">
            <nav className="flex items-center gap-2 text-xs md:text-sm text-gold font-tajawal font-bold">
              <Link href={`/${lng}`} className="hover:text-gold-muted transition-colors">
                {isAr ? 'الرئيسية' : lang === 'fr' ? 'Accueil' : 'Home'}
              </Link>
              <span>/</span>
              <span className={theme === 'light' ? 'text-[#123326]' : 'text-white'}>
                {SALAT_UI_TEXT.title[lang]}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 text-gold text-[11px] font-bold font-tajawal">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{SALAT_UI_TEXT.badge[lang]}</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-bold font-tajawal text-gold tracking-tight">
                {SALAT_UI_TEXT.title[lang]}
              </h1>
            </div>

            <p className={`text-sm md:text-base font-noto-naskh max-w-2xl ${softText}`}>
              {SALAT_UI_TEXT.subtitle[lang]}
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-80 flex-shrink-0">
            <Search className="w-4 h-4 text-gold absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={SALAT_UI_TEXT.searchPlaceholder[lang]}
              className={`w-full ps-10 pe-4 py-2.5 rounded-2xl border text-sm font-tajawal outline-none transition-all ${
                theme === 'light'
                  ? 'bg-white border-gold/40 text-[#123326] placeholder:text-[#5C6B64] focus:border-[#0B3B2C]'
                  : 'bg-[#0A2218]/90 border-gold/35 text-white placeholder:text-emerald-200/45 focus:border-gold'
              }`}
            />
            {searchResults.length > 0 && (
              <div
                className={`absolute top-full mt-2 start-0 end-0 z-40 rounded-2xl border border-gold/40 overflow-hidden shadow-2xl ${
                  theme === 'light' ? 'bg-white' : 'bg-[#0A2218]'
                }`}
              >
                {searchResults.slice(0, 5).map(({ step, index }) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      selectStep(index);
                      setSearchQuery('');
                      setMobileTab('viewer');
                    }}
                    className={`w-full px-4 py-2.5 text-start text-xs font-tajawal font-bold flex items-center justify-between gap-2 border-b last:border-b-0 border-gold/15 transition-colors cursor-pointer ${
                      theme === 'light' ? 'hover:bg-gold/15 text-[#123326]' : 'hover:bg-gold/15 text-white'
                    }`}
                  >
                    <span>
                      {step.number}. {step.title[lang]}
                    </span>
                    <span className="text-[10px] font-quran text-gold truncate max-w-[120px]">
                      {step.dhikr}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Mobile / Tablet Tabs */}
        <div className="grid grid-cols-3 gap-2 lg:hidden">
          {(['steps', 'viewer', 'rules'] as const).map((tab) => {
            const active = mobileTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setMobileTab(tab)}
                className={`py-2.5 px-2 rounded-2xl text-xs font-bold font-tajawal border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B3B2C] text-gold border-gold shadow-lg'
                    : theme === 'light'
                    ? 'bg-white border-gold/30 text-[#123326]'
                    : 'bg-[#0A2218] border-gold/25 text-emerald-100/80'
                }`}
              >
                {SALAT_UI_TEXT.mobileTabs[tab][lang]}
              </button>
            );
          })}
        </div>

        {/* 3-Column Interactive Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_310px] xl:grid-cols-[320px_minmax(0,1fr)_325px] gap-5 items-start">
          {/* START COLUMN (Right in RTL / Left in LTR): Stepper + Madhhab + Summary */}
          <aside
            className={`space-y-4 ${mobileTab === 'steps' ? 'block' : 'hidden lg:block'}`}
          >
            {/* Stepper Card */}
            <div className={`rounded-3xl border p-4 relative overflow-hidden ${cardSurface}`}>
              <IslamicWatermark className="opacity-[0.03]" />
              <div className="relative z-10 space-y-3">
                <h2 className="text-base font-bold font-tajawal text-gold flex items-center gap-2 pb-2 border-b border-gold/20">
                  <BookOpen className="w-4 h-4 text-gold" />
                  <span>{SALAT_UI_TEXT.guideTitle[lang]}</span>
                </h2>

                <ol className="space-y-1.5">
                  {PRAYER_STEPS.map((step, idx) => {
                    const isActive = idx === activeStepIndex;
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => {
                            selectStep(idx);
                            setMobileTab('viewer');
                          }}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-start transition-all border cursor-pointer ${
                            isActive
                              ? 'bg-[#0B3B2C] text-white border-gold shadow-[0_6px_18px_rgba(11,59,44,0.3)]'
                              : theme === 'light'
                              ? 'bg-[#FAF8F5] border-transparent hover:border-gold/45 text-[#123326]'
                              : 'bg-white/[0.03] border-transparent hover:border-gold/35 text-emerald-50/90'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-xl text-xs font-bold font-mono flex items-center justify-center flex-shrink-0 ${
                              isActive
                                ? 'bg-gold text-[#0B3B2C]'
                                : 'bg-gold/15 text-gold border border-gold/30'
                            }`}
                          >
                            {step.number}
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs md:text-sm font-bold font-tajawal truncate">
                              {step.title[lang]}
                            </span>
                            {isActive && (
                              <span className="text-[10px] text-gold-light font-tajawal font-medium">
                                {SALAT_UI_TEXT.currentStepBadge[lang]}
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Madhhab Selector Card */}
            <div className={`rounded-3xl border p-4 space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-tajawal text-gold flex items-center gap-2">
                  <Scale className="w-4 h-4 text-gold" />
                  <span>{SALAT_UI_TEXT.madhhabLabel[lang]}</span>
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {MADHHABS.map((m) => {
                  const active = m.id === activeMadhhab;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMadhhab(m.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold font-tajawal border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0B3B2C] text-gold border-gold shadow-md'
                          : theme === 'light'
                          ? 'bg-[#FAF8F5] border-[#E5DEC9] text-[#123326] hover:border-gold/60'
                          : 'bg-white/[0.03] border-gold/20 text-emerald-100/80 hover:border-gold/50'
                      }`}
                    >
                      {m.label[lang]}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Summary Card */}
              <motion.div
                key={`${activeStep.id}-${activeMadhhab}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`p-3.5 rounded-2xl border space-y-2.5 ${
                  theme === 'light'
                    ? 'bg-[#FAF8F5] border-gold/35'
                    : 'bg-[#061811]/85 border-gold/30'
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <span className="inline-flex self-start items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold font-tajawal bg-gold/20 text-gold border border-gold/40">
                    {activeRule.rulingBadge[lang]}
                  </span>
                  <h4 className="text-xs md:text-sm font-bold font-tajawal text-gold">
                    {activeRule.heading[lang]}
                  </h4>
                </div>

                <ul className="space-y-2">
                  {activeRule.points[lang].map((pt, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-2 text-xs font-noto-naskh leading-relaxed ${softText}`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-gold mt-1 flex-shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </aside>

          {/* CENTER COLUMN: Interactive 3D Prayer Viewer */}
          <div className={`space-y-3 ${mobileTab === 'viewer' ? 'block' : 'hidden lg:block'}`}>
            <PrayerViewer3D
              step={activeStep}
              madhhab={activeMadhhab}
              lng={lang}
              theme={theme}
              cameraView={cameraView}
              onCameraChange={setCameraView}
              showSkeleton={showSkeleton}
              onToggleSkeleton={() => setShowSkeleton((s) => !s)}
              isFullscreen={isFullscreen}
              onToggleFullscreen={() => setIsFullscreen((f) => !f)}
            />

            {/* Quick Prev / Next Navigation + Dhikr Strip */}
            <div
              className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-3 ${cardSurface}`}
            >
              <button
                type="button"
                onClick={goPrevStep}
                className="px-3.5 py-2 rounded-xl border border-gold/35 bg-gold/10 hover:bg-gold/20 text-gold text-xs font-bold font-tajawal flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>
                  {isAr ? 'السابق' : lang === 'fr' ? 'Précédent' : 'Previous'}
                </span>
              </button>

              <div className="text-center flex-1 min-w-[160px]">
                <div className="text-base md:text-lg font-quran text-gold leading-snug">
                  {activeStep.dhikr}
                </div>
                <div className={`text-[11px] font-noto-naskh ${softText}`}>
                  {activeStep.dhikrTranslation[lang]}
                </div>
              </div>

              <button
                type="button"
                onClick={goNextStep}
                className="px-3.5 py-2 rounded-xl border border-gold/45 bg-[#0B3B2C] hover:bg-[#0E4A36] text-gold-light text-xs font-bold font-tajawal flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>
                  {isAr ? 'التالي' : lang === 'fr' ? 'Suivant' : 'Next'}
                </span>
                {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* END COLUMN (Left in RTL / Right in LTR): Comparisons + Skeleton Toggle + Audio + Adilla + Actions */}
          <aside className={`space-y-4 ${mobileTab === 'rules' ? 'block' : 'hidden lg:block'}`}>
            {/* Skeleton & Balance Toggle Card */}
            <div className={`rounded-3xl border p-4 ${cardSurface}`}>
              <button
                type="button"
                onClick={() => setShowSkeleton((s) => !s)}
                className="w-full flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-start">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                      showSkeleton
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                        : 'bg-gold/15 border-gold/35 text-gold'
                    }`}
                  >
                    <Bone className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold font-tajawal text-gold">
                      {SALAT_UI_TEXT.skeletonToggle[lang]}
                    </span>
                    <span className={`text-[10px] font-noto-naskh ${softText}`}>
                      {isAr
                        ? 'شفافية الثوب 25% • العظام وزوايا 90°/180° ونقاط الارتكاز'
                        : lang === 'fr'
                        ? 'Tunique 25% • os, angles 90°/180° & appuis dorés'
                        : '25% tunic • bones, 90°/180° & contact auras'}
                    </span>
                  </div>
                </div>

                <span
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center flex-shrink-0 ${
                    showSkeleton ? 'bg-emerald-500 justify-end' : 'bg-gold/25 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow" />
                </span>
              </button>
            </div>

            {/* Audio Explanation Player */}
            <div className={`rounded-3xl border p-4 space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-gold" />
                  <h3 className="text-sm font-bold font-tajawal text-gold">
                    {SALAT_UI_TEXT.audioTitle[lang]}
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-gold/75 uppercase">{lang}</span>
              </div>

              <div
                className={`p-3 rounded-2xl border flex items-center gap-3 ${
                  theme === 'light' ? 'bg-[#FAF8F5] border-gold/25' : 'bg-[#061811]/85 border-gold/25'
                }`}
              >
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-amber-500 text-[#0B3B2C] flex items-center justify-center flex-shrink-0 shadow-md hover:scale-105 transition-transform cursor-pointer"
                  aria-label={isAudioPlaying ? 'Pause audio' : 'Play audio'}
                >
                  {isAudioPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>

                {/* Waveform Bars */}
                <div className="flex-1 flex items-center justify-between gap-[3px] h-8">
                  {[35, 65, 90, 50, 75, 100, 60, 40, 80, 55, 95, 45, 70, 38, 62, 85].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={
                        isAudioPlaying
                          ? { height: [`${Math.max(20, h * 0.35)}%`, `${h}%`, `${Math.max(25, h * 0.4)}%`] }
                          : { height: `${Math.max(22, h * 0.45)}%` }
                      }
                      transition={
                        isAudioPlaying
                          ? { duration: 0.55 + (i % 4) * 0.12, repeat: Infinity, ease: 'easeInOut' }
                          : { duration: 0.3 }
                      }
                      className={`w-[3px] rounded-full ${
                        isAudioPlaying ? 'bg-gold' : 'bg-gold/40'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className={`text-[11px] font-noto-naskh leading-relaxed ${softText}`}>
                {SALAT_UI_TEXT.audioSubtitle[lang]}
              </p>
            </div>

            {/* Cross-Madhhab Comparison Cards */}
            <div className={`rounded-3xl border p-4 space-y-3 ${cardSurface}`}>
              <h3 className="text-sm font-bold font-tajawal text-gold pb-2 border-b border-gold/20">
                {SALAT_UI_TEXT.comparisonTitle[lang]}
              </h3>

              <div className="space-y-2">
                {MADHHABS.map((m) => {
                  const selected = m.id === activeMadhhab;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMadhhab(m.id)}
                      className={`w-full text-start p-3 rounded-2xl border transition-all cursor-pointer ${
                        selected
                          ? theme === 'light'
                            ? 'bg-[#0B3B2C]/8 border-gold shadow-sm'
                            : 'bg-gold/12 border-gold shadow-sm'
                          : theme === 'light'
                          ? 'bg-[#FAF8F5] border-[#E5DEC9] hover:border-gold/40'
                          : 'bg-white/[0.02] border-gold/15 hover:border-gold/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold font-tajawal text-gold flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: m.color }}
                          />
                          {m.label[lang]}
                        </span>
                        <span className="text-[10px] font-tajawal text-gold/75">
                          {activeStep.madhhabs[m.id].rulingBadge[lang]}
                        </span>
                      </div>
                      <p className={`text-[11px] font-noto-naskh leading-relaxed ${softText}`}>
                        {activeStep.madhhabs[m.id].keyDifference[lang]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sacred Textual Evidence (Adilla) */}
            <div className="sacred-quote-box !p-5 space-y-2">
              <div className="text-[11px] font-tajawal font-bold text-gold uppercase tracking-widest">
                {SALAT_UI_TEXT.evidenceTitle[lang]}
              </div>
              <p className={`font-quran text-lg leading-[2.2] ${theme === 'light' ? 'text-[#0B3B2C]' : 'text-gold-light'}`}>
                {activeStep.hadith.arabic}
              </p>
              <div className="text-[11px] font-tajawal font-bold text-gold">
                {activeStep.hadith.source[lang]}
              </div>
              {!isAr && (
                <p className={`text-xs font-noto-naskh leading-relaxed pt-1 ${softText}`}>
                  {activeStep.hadith.translation[lang]}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen(true);
                  setMobileTab('viewer');
                }}
                className="w-full py-3 px-4 rounded-2xl bg-[#0B3B2C] hover:bg-[#0E4A36] border border-gold/60 text-gold-light font-bold text-sm font-tajawal shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.01] cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 text-gold" />
                <span>{SALAT_UI_TEXT.fullscreenBtn[lang]}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadGuide}
                className={`w-full py-3 px-4 rounded-2xl border font-bold text-sm font-tajawal flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'border-[#0B3B2C]/40 text-[#0B3B2C] hover:bg-[#0B3B2C]/8'
                    : 'border-gold/45 text-gold hover:bg-gold/15'
                }`}
              >
                <Download className="w-4 h-4" />
                <span>{SALAT_UI_TEXT.downloadBtn[lang]}</span>
              </button>
            </div>
          </aside>
        </section>
      </main>

      <Footer lng={lng} />
    </div>
  );
}
