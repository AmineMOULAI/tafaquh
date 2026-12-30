'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LangCode, SALAT_UI_TEXT } from '@/data/salatData';

interface SalatSplashScreenProps {
  lng: LangCode;
  theme: 'dark' | 'light';
}

export default function SalatSplashScreen({ lng, theme }: SalatSplashScreenProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let shouldShow = true;
    try {
      const seen = sessionStorage.getItem('tafaqquh_salat_splash_seen');
      if (seen) {
        shouldShow = false;
      } else {
        sessionStorage.setItem('tafaqquh_salat_splash_seen', '1');
      }
    } catch {
      // ignore storage errors
    }

    if (!shouldShow) return;

    const showTimer = setTimeout(() => setVisible(true), 0);
    const hideTimer = setTimeout(() => setVisible(false), 2650);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const strokeColor = theme === 'light' ? '#0B3B2C' : '#F9E498';
  const dotColor = '#D4AF37';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
          onClick={() => setVisible(false)}
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center p-6 cursor-pointer overflow-hidden ${
            theme === 'light'
              ? 'bg-[#FAF8F5] text-[#123326]'
              : 'bg-[#071A12] text-[#FDFBF7]'
          }`}
          role="dialog"
          aria-label="TAFAQQUH 3D Prayer Intro"
        >
          {/* Subtle Islamic Geometric Watermark */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='72' height='72' viewBox='0 0 72 72' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M36 0l8 28 28 8-28 8-8 28-8-28-28-8 28-8z' fill='%23D4AF37'/%3E%3C/svg%3E")`,
              backgroundSize: '72px 72px',
            }}
          />

          {/* Radial glow */}
          <div className="absolute w-96 h-96 rounded-full bg-gold/15 blur-[100px] pointer-events-none" />

          {/* Calligraphic SVG logo "تفقه" with stroke-dashoffset animation */}
          <div className="relative z-10 flex flex-col items-center gap-5 max-w-md w-full">
            <svg
              viewBox="0 0 360 150"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-72 md:w-96 drop-shadow-[0_4px_24px_rgba(212,175,55,0.28)]"
            >
              {/* Stylized connected Arabic calligraphy for تفقه (right to left) */}
              {/* ت (Ta stroke) */}
              <motion.path
                d="M312 68 C312 96 290 108 260 106 C234 104 220 90 218 68"
                stroke={strokeColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
              />
              {/* ف (Fa loop & connector) */}
              <motion.path
                d="M218 68 C210 52 184 52 178 72 C174 90 198 106 218 104 L148 104"
                stroke={strokeColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.35, ease: 'easeInOut' }}
              />
              {/* ق (Qaf loop) */}
              <motion.path
                d="M148 104 C150 64 118 52 108 78 C100 102 128 112 146 102 L94 102"
                stroke={strokeColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.65, ease: 'easeInOut' }}
              />
              {/* ه (Ha end flourish) */}
              <motion.path
                d="M94 102 C68 104 52 92 52 72 C52 50 76 46 84 68 C88 80 74 92 60 88"
                stroke={strokeColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.95, ease: 'easeInOut' }}
              />

              {/* Subtle golden ornamental underline */}
              <motion.path
                d="M44 128 C116 116 244 116 316 128"
                stroke={dotColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.8, delay: 1.0, ease: 'easeOut' }}
              />

              {/* Sequential Golden Diacritic Dots (#D4AF37) */}
              {[
                { cx: 280, cy: 52, delay: 1.45 }, // Ta dot 1
                { cx: 262, cy: 52, delay: 1.55 }, // Ta dot 2
                { cx: 196, cy: 40, delay: 1.65 }, // Fa dot
                { cx: 132, cy: 42, delay: 1.75 }, // Qaf dot 1
                { cx: 114, cy: 42, delay: 1.85 }, // Qaf dot 2
              ].map((dot, idx) => (
                <motion.circle
                  key={idx}
                  cx={dot.cx}
                  cy={dot.cy}
                  r="6"
                  fill={dotColor}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: dot.delay, type: 'spring', stiffness: 260 }}
                />
              ))}
            </svg>

            {/* Brand Title Slide-Up */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.85, ease: 'easeOut' }}
              className="text-center space-y-2"
            >
              <div className="text-3xl md:text-4xl font-bold tracking-[0.28em] text-gold font-tajawal">
                TAFAQQUH
              </div>
              <p
                className={`text-sm md:text-base font-tajawal font-bold ${
                  theme === 'light' ? 'text-[#0B3B2C]/85' : 'text-emerald-100/85'
                }`}
              >
                {SALAT_UI_TEXT.splashSubtitle[lng]}
              </p>
              <p className="text-[11px] font-mono text-gold/70 uppercase tracking-[0.22em]">
                Islamic Research &amp; Interactive Fiqh
              </p>
            </motion.div>

            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.6 }}
              className="mt-6 text-[11px] font-tajawal text-gold/80 border border-gold/30 px-3 py-1 rounded-full"
            >
              {SALAT_UI_TEXT.splashSkip[lng]}
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
