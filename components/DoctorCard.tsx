'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bookmark, Heart, MessageCircle } from 'lucide-react';
import { Doctor } from '@/types/doctor';
import { formatConsultationsWord, triggerHaptic } from '@/lib/storage';
import ParticleHeartButton from './ParticleHeartButton';

interface DoctorCardProps {
  doctor: Doctor;
  liked: boolean;
  bookmarked: boolean;
  likeBurstKey: number;
  onToggleLike: (doctorId: string) => void;
  onDoubleTapLike: (doctorId: string) => void;
  onToggleBookmark: (doctorId: string) => void;
  onOpenDoctorChat: (doctor: Doctor) => void;
}

interface FloatingBurst {
  id: number;
  x: number;
  y: number;
}

const DOUBLE_TAP_PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const distance = 44 + (i % 3) * 14;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: i % 2 === 0 ? 6 : 4,
    color: i % 3 === 0 ? '#38BDF8' : '#0EA5E9',
  };
});

export default function DoctorCard({
  doctor,
  liked,
  bookmarked,
  likeBurstKey,
  onToggleLike,
  onDoubleTapLike,
  onToggleBookmark,
  onOpenDoctorChat,
}: DoctorCardProps) {
  const lastTapRef = useRef<number>(0);
  const tapOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [floatingBursts, setFloatingBursts] = useState<FloatingBurst[]>([]);

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;

    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (
      now - lastTapRef.current < 300 &&
      tapOriginRef.current &&
      Math.hypot(x - tapOriginRef.current.x, y - tapOriginRef.current.y) < 60
    ) {
      lastTapRef.current = 0;
      tapOriginRef.current = null;
      triggerHaptic([14, 24, 18]);
      onDoubleTapLike(doctor.id);

      const burstId = now;
      setFloatingBursts((prev) => [...prev.slice(-2), { id: burstId, x, y }]);
      setTimeout(() => {
        setFloatingBursts((prev) => prev.filter((item) => item.id !== burstId));
      }, 750);
    } else {
      lastTapRef.current = now;
      tapOriginRef.current = { x, y };
    }
  };

  const displayLikes = doctor.baseLikes + (liked ? 1 : 0);

  return (
    <article
      onPointerUp={handleCardPointerUp}
      style={{ background: doctor.gradient.base }}
      className="relative flex h-[100dvh] w-full shrink-0 snap-start snap-always flex-col justify-end overflow-hidden select-none"
    >
      {/* Breathing Light Gradient & Glow Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="animate-breathe-slow absolute left-1/2 top-[34%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[88px] sm:h-[440px] sm:w-[440px]"
          style={{
            background: `radial-gradient(circle, ${doctor.gradient.primaryGlow} 0%, transparent 72%)`,
          }}
        />
        <div
          className="animate-breathe-drift absolute left-[35%] top-[48%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[95px]"
          style={{
            background: `radial-gradient(circle, ${doctor.gradient.secondaryGlow} 0%, transparent 70%)`,
          }}
        />

        {/* Centered Abstract Breathing Form + Large Initials */}
        <div className="absolute left-1/2 top-[35%] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
          <div className="animate-breathe-drift relative flex h-[210px] w-[210px] items-center justify-center sm:h-[248px] sm:w-[248px]">
            <div
              className="absolute inset-0 rounded-full border transition-transform"
              style={{
                borderColor: doctor.gradient.ringColor,
                borderRadius:
                  doctor.shapeVariant % 2 === 0
                    ? '46% 54% 52% 48% / 48% 45% 55% 52%'
                    : '54% 46% 45% 55% / 52% 54% 46% 48%',
                background:
                  'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.75), rgba(255,255,255,0.2) 65%, transparent)',
              }}
            />
            <div
              className="animate-breathe-slow absolute inset-4 rounded-full border border-white/80 bg-white/55 shadow-sm backdrop-blur-md"
              style={{
                borderRadius:
                  doctor.shapeVariant % 3 === 0
                    ? '50%'
                    : '52% 48% 50% 50% / 48% 52% 48% 52%',
              }}
            />
            <span className="relative z-10 text-[70px] font-extrabold tracking-tight text-slate-800 sm:text-[82px]">
              {doctor.initials}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Light Scrim for High Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-white/95 via-white/75 to-transparent"
      />

      {/* Double-tap floating heart burst */}
      <AnimatePresence>
        {floatingBursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
          >
            {DOUBLE_TAP_PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                animate={{ x: p.x, y: p.y, scale: 1, opacity: 0 }}
                transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              />
            ))}
            <motion.div
              initial={{ scale: 0.3, opacity: 0, rotate: -12 }}
              animate={{ scale: [0.3, 1.25, 1], opacity: [0, 1, 0], rotate: 0 }}
              transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            >
              <Heart className="h-20 w-20 fill-[#0EA5E9] text-[#0EA5E9] drop-shadow-[0_6px_20px_rgba(14,165,233,0.4)]" />
            </motion.div>
          </div>
        ))}
      </AnimatePresence>

      {/* Main Content Row (Bottom Left Info + Bottom Right Action Rail) */}
      <div className="relative z-20 flex w-full items-end justify-between gap-4 px-5 pb-[calc(84px+env(safe-area-inset-bottom))]">
        {/* Bottom-Left Doctor Profile */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 pr-1">
          {/* Availability Tag */}
          <div className="flex items-center">
            {doctor.availableNow ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1 text-[12px] font-semibold text-[#0284C7] backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0EA5E9] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0EA5E9]" />
                </span>
                Свободна сейчас
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white/85 px-3 py-1 text-[12px] font-medium text-slate-600 shadow-sm backdrop-blur-md tabular-nums">
                Ближайший слот {doctor.nearestSlot}
              </span>
            )}
          </div>

          {/* Name & Specialization */}
          <h2 className="text-[32px] font-bold leading-[1.08] tracking-tight text-slate-900 text-balance sm:text-[36px]">
            {doctor.name},{' '}
            <span className="font-semibold text-slate-600">
              {doctor.specialization}
            </span>
          </h2>

          {/* Experience, Clinic, City */}
          <p className="text-[13px] font-medium text-slate-500 sm:text-[14px]">
            {doctor.experienceLabel} · {doctor.clinic} · {doctor.city}
          </p>

          {/* Approach Quote */}
          <p className="max-w-[32ch] text-[15px] font-normal leading-snug text-slate-700 sm:text-[16px]">
            «{doctor.quote}»
          </p>

          {/* Rating & Consultations Count */}
          <p className="text-[13px] font-medium tabular-nums text-slate-500">
            ★ {doctor.rating.toFixed(1)} ·{' '}
            {formatConsultationsWord(doctor.consultationsCount)}
          </p>
        </div>

        {/* Right Vertical Reels Action Panel */}
        <div className="flex shrink-0 flex-col items-center gap-4 pb-0.5">
          <ParticleHeartButton
            liked={liked}
            count={displayLikes}
            burstKey={likeBurstKey}
            onToggle={() => onToggleLike(doctor.id)}
          />

          {/* Bookmark Button */}
          <div className="flex flex-col items-center gap-1">
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic(12);
                onToggleBookmark(doctor.id);
              }}
              whileTap={{ scale: 0.84 }}
              animate={bookmarked ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              aria-label={
                bookmarked ? 'Удалить из сохранённых' : 'Сохранить врача'
              }
              aria-pressed={bookmarked}
              className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-sm backdrop-blur-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
                bookmarked
                  ? 'border-[#0EA5E9]/45 bg-sky-50/95'
                  : 'border-sky-100 bg-white/85 hover:bg-white'
              }`}
            >
              <Bookmark
                className={`h-[21px] w-[21px] transition-colors ${
                  bookmarked
                    ? 'fill-[#0EA5E9] text-[#0EA5E9]'
                    : 'text-slate-700'
                }`}
              />
            </motion.button>
          </div>

          {/* Primary Chat CTA -> leads to Order Consultation */}
          <div className="flex flex-col items-center gap-1.5 pt-1">
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic(16);
                onOpenDoctorChat(doctor);
              }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              aria-label={`Написать врачу ${doctor.name}`}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0EA5E9] text-white shadow-[0_8px_24px_rgba(14,165,233,0.38)] transition-colors hover:bg-[#0284C7] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <MessageCircle className="h-6 w-6 stroke-[2.2]" />
            </motion.button>
            <span className="text-[12px] font-semibold tracking-tight text-slate-800">
              Чат · 7 мин
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
