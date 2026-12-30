'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Box, CheckCircle2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useTranslation } from '@/i18n/client';
import { useApp } from '@/context/AppContext';
import { IslamicWatermark } from './Motifs';

export default function SalatSection({ lng }: { lng: string }) {
  const { t } = useTranslation(lng);
  const { theme } = useApp();
  const isAr = lng === 'ar';

  return (
    <section id="salat" className="py-24 px-4 relative overflow-hidden">
      <div className="container mx-auto max-w-6xl relative z-10 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className={`p-8 md:p-14 rounded-[36px] border-2 border-gold/40 shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10 ${
            theme === 'light'
              ? 'bg-gradient-to-br from-[#FFFDF9] via-[#FAF6ED] to-[#F3ECE0] text-[#123326]'
              : 'bg-gradient-to-br from-[#0B3B2C]/90 via-[#0A261A]/95 to-[#0A0D0B] text-white'
          }`}
        >
          <IslamicWatermark className="opacity-[0.04]" />

          {/* Text Column */}
          <div className="space-y-6 flex-1 text-center lg:text-start relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-bold uppercase tracking-widest font-tajawal">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>{t('salat.badge')}</span>
            </div>

            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-gold font-tajawal">
              {t('salat.title')}
            </h2>

            <p className="font-noto-naskh text-lg md:text-xl text-gold-muted font-medium">
              {t('salat.subtitle')}
            </p>

            <p
              className={`text-base font-noto-naskh leading-relaxed max-w-xl ${
                theme === 'light' ? 'text-[#2D5A46]' : 'text-emerald-100/80'
              }`}
            >
              {t('salat.description')}
            </p>

            {/* Quick Feature Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-start">
              {[
                t('salat.feature_1'),
                t('salat.feature_2'),
                t('salat.feature_3'),
                t('salat.feature_4'),
              ].map((label, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-tajawal font-bold text-gold">
                  <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            {/* Primary CTA */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                href={`/${lng}/salat`}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-gold via-gold-light to-amber-500 text-primary font-bold text-sm shadow-[0_0_25px_rgba(212,175,55,0.4)] hover:scale-105 transition-all flex items-center gap-2 font-tajawal"
              >
                <Box className="w-4 h-4 text-primary" />
                <span>{t('salat.cta')}</span>
                {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </Link>
            </div>
          </div>

          {/* Right Interactive Preview Card */}
          <Link
            href={`/${lng}/salat`}
            className="w-full max-w-xs relative z-10 flex-shrink-0 group"
          >
            <div className="p-5 rounded-3xl bg-gradient-to-b from-[#14533C] via-[#0B3B2C] to-[#061811] border-2 border-gold/50 shadow-2xl text-white space-y-3 transition-transform duration-300 group-hover:-translate-y-1 group-hover:border-gold">
              <div className="flex items-center justify-between pb-2 border-b border-gold/25">
                <span className="text-xs text-gold font-bold font-tajawal">
                  {t('salat.preview_header')}
                </span>
                <span className="text-[10px] text-emerald-300 font-mono bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  360° 3D
                </span>
              </div>

              {/* Clean schematic Ruku preview */}
              <div className="rounded-2xl bg-black/25 border border-gold/25 p-3 flex items-center justify-center relative">
                <svg viewBox="0 0 220 140" className="w-full h-32" fill="none">
                  {/* Prayer mat */}
                  <line x1="20" y1="124" x2="200" y2="124" stroke="#D4AF37" strokeWidth="2.5" strokeLinecap="round" />
                  {/* Legs */}
                  <line x1="76" y1="54" x2="76" y2="121" stroke="#E6E1D3" strokeWidth="8" strokeLinecap="round" />
                  {/* Flat back */}
                  <line x1="76" y1="54" x2="148" y2="54" stroke="#E6E1D3" strokeWidth="9" strokeLinecap="round" />
                  {/* Arm gripping knee */}
                  <line x1="138" y1="56" x2="88" y2="92" stroke="#D4AF37" strokeWidth="5" strokeLinecap="round" />
                  {/* Head aligned with back */}
                  <circle cx="168" cy="54" r="12" fill="#0F513A" stroke="#D4AF37" strokeWidth="2.5" />
                  {/* 90° Angle Arc */}
                  <path d="M76 80 A26 26 0 0 0 102 54" stroke="#34D399" strokeWidth="2.5" strokeDasharray="3 2" fill="none" />
                  <text x="106" y="79" fill="#F9E498" fontSize="12" fontWeight="bold" fontFamily="monospace">90°</text>
                </svg>
              </div>

              <div className="text-center font-quran text-base text-gold-light">
                «ثُمَّ ارْكَعْ حَتَّى تَطْمَئِنَّ رَاكِعاً»
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-tajawal font-bold text-center">
                <div className="py-1.5 rounded-xl bg-gold/15 border border-gold/30 text-gold">
                  {t('salat.preview_pill_1')}
                </div>
                <div className="py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                  {t('salat.preview_pill_2')}
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
