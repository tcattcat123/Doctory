'use client';

import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronUp } from 'lucide-react';
import { triggerHaptic } from '@/lib/storage';

interface IntroOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

export default function IntroOverlay({ visible, onDismiss }: IntroOverlayProps) {
  const touchStartY = useRef<number | null>(null);

  const handleDismiss = () => {
    triggerHaptic(10);
    onDismiss();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-overlay"
          initial={{ opacity: 1, y: 0 }}
          exit={{
            y: '-100%',
            opacity: 0,
            transition: { type: 'spring', stiffness: 280, damping: 32 },
          }}
          onClick={handleDismiss}
          onWheel={(e) => {
            if (Math.abs(e.deltaY) > 12) {
              handleDismiss();
            }
          }}
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0].clientY;
          }}
          onTouchMove={(e) => {
            if (touchStartY.current !== null) {
              const delta = touchStartY.current - e.touches[0].clientY;
              if (delta > 32) {
                touchStartY.current = null;
                handleDismiss();
              }
            }
          }}
          className="fixed inset-0 z-50 flex h-[100dvh] w-full cursor-pointer flex-col items-center justify-between bg-gradient-to-b from-[#E0F2FE] via-[#F8FAFC] to-white px-7 pb-[max(44px,env(safe-area-inset-bottom))] pt-[max(44px,env(safe-area-inset-top))] select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Добро пожаловать в Medicall"
        >
          {/* Ambient breathing sky aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className="animate-breathe-slow absolute left-1/2 top-[42%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(14,165,233,0.22) 0%, rgba(56,189,248,0.06) 60%, transparent 100%)',
              }}
            />
          </div>

          <div aria-hidden="true" className="h-6" />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-w-[340px] flex-col items-center text-center"
          >
            <h1 className="text-[34px] font-bold leading-[1.12] tracking-tight text-slate-900 text-balance sm:text-[38px]">
              Страшно или нет? Узнай за 7 минут
            </h1>
          </motion.div>

          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleDismiss();
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.45 }}
            className="relative z-10 flex min-h-[48px] flex-col items-center gap-1.5 px-6 py-2 text-slate-600 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
          >
            <motion.div
              animate={{ y: [4, -6, 4] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sky-200 bg-white/90 shadow-sm backdrop-blur-xl"
            >
              <ChevronUp className="h-5 w-5 text-[#0EA5E9]" />
            </motion.div>
            <span className="text-[14px] font-medium tracking-tight text-slate-600">
              Листай вверх
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
