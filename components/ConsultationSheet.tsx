'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CalendarCheck, Check, Lock, ShieldAlert } from 'lucide-react';
import { ConsultationBooking, Doctor } from '@/types/doctor';
import { triggerHaptic } from '@/lib/storage';

interface ConsultationSheetProps {
  doctor: Doctor | null;
  onClose: () => void;
  onConfirmBooking: (booking: ConsultationBooking) => void;
  onOpenConsultations: () => void;
}

const CIRCLE_RADIUS = 44;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

function ConsultationSheetContent({
  doctor,
  onClose,
  onConfirmBooking,
  onOpenConsultations,
}: {
  doctor: Doctor;
  onClose: () => void;
  onConfirmBooking: (booking: ConsultationBooking) => void;
  onOpenConsultations: () => void;
}) {
  const [selectedSlot, setSelectedSlot] = useState<string>(
    doctor.availableNow ? 'Сейчас' : doctor.slots[0]
  );
  const [concern, setConcern] = useState<string>('');
  const [commitmentAccepted, setCommitmentAccepted] = useState<boolean>(false);
  const [bookedRecord, setBookedRecord] =
    useState<ConsultationBooking | null>(null);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitmentAccepted) return;
    triggerHaptic([16, 30, 20]);

    const booking: ConsultationBooking = {
      id: `${doctor.id}-${Date.now()}`,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorSpecialization: doctor.specialization,
      doctorInitials: doctor.initials,
      timeLabel:
        selectedSlot || (doctor.availableNow ? 'Сейчас' : doctor.slots[0]),
      concern: concern.trim(),
      createdAt: new Date().toISOString(),
    };

    onConfirmBooking(booking);
    setBookedRecord(booking);
  };

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 360, damping: 34 }}
      drag="y"
      dragConstraints={{ top: 0 }}
      dragElastic={{ top: 0.04, bottom: 0.45 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 90 || info.velocity.y > 450) {
          triggerHaptic(8);
          onClose();
        }
      }}
      className="relative z-10 max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] border-t border-sky-100 bg-white/96 px-6 pb-[max(26px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-18px_50px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
    >
      {/* Swipe Down Handle */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Закрыть панель"
        className="mx-auto mb-4 flex h-6 w-20 items-center justify-center focus:outline-none"
      >
        <span className="h-1 w-10 rounded-full bg-slate-300" />
      </button>

      {bookedRecord ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center py-3 text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-sky-200 bg-sky-50 shadow-sm">
            <Check className="h-8 w-8 stroke-[2.5] text-[#0EA5E9]" />
          </div>

          <h3 className="text-[23px] font-bold tracking-tight text-slate-900">
            Консультация забронирована
          </h3>

          <div className="mt-2.5 flex flex-col items-center gap-1">
            <p className="text-[16px] font-bold tabular-nums text-[#0284C7]">
              {bookedRecord.timeLabel === 'Сейчас'
                ? 'Сейчас'
                : `Сегодня, ${bookedRecord.timeLabel}`}
            </p>
            <p className="text-[15px] text-slate-700">
              {bookedRecord.doctorName}, {bookedRecord.doctorSpecialization}
            </p>
          </div>

          <div className="mt-4 flex w-full items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-left">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
            <p className="text-[12.5px] leading-snug text-slate-700">
              Время закреплено за вами, отменить запись нельзя — встреча должна
              состояться. Пожалуйста, будьте на связи за 2 минуты до начала.
            </p>
          </div>

          <p className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13px] font-medium text-slate-500">
            Видеозвонок скоро появится
          </p>

          <div className="mt-5 flex w-full flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                onClose();
                onOpenConsultations();
              }}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#0EA5E9] text-[15px] font-bold text-white shadow-md shadow-sky-500/20 transition-colors hover:bg-[#0284C7] active:scale-[0.98]"
            >
              Мои консультации
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-12 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white text-[14px] font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              Вернуться
            </button>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleBook} className="flex flex-col">
          {/* Compact Doctor Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[17px] font-bold text-slate-900">
                {doctor.name}
              </p>
              <p className="truncate text-[13px] text-slate-500">
                {doctor.specialization} · {doctor.clinic}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[12px] font-semibold text-[#0284C7]">
              Бесплатно
            </span>
          </div>

          {/* Circular 7:00 Timer with Sky-Blue Ring */}
          <div className="my-4 flex flex-col items-center justify-center">
            <div className="relative flex h-[110px] w-[110px] items-center justify-center">
              <svg
                className="h-full w-full -rotate-90"
                viewBox="0 0 112 112"
                aria-hidden="true"
              >
                <circle
                  cx="56"
                  cy="56"
                  r={CIRCLE_RADIUS}
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="56"
                  cy="56"
                  r={CIRCLE_RADIUS}
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={CIRCLE_CIRCUMFERENCE}
                  initial={{ strokeDashoffset: CIRCLE_CIRCUMFERENCE }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[26px] font-bold tracking-tight tabular-nums text-slate-900">
                  7:00
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  знакомство
                </span>
              </div>
            </div>
          </div>

          {/* Time Selection: "Сейчас" or 3 nearest slots as chips */}
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-slate-600">
              Когда удобно поговорить
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                disabled={!doctor.availableNow}
                onClick={() => {
                  triggerHaptic(8);
                  setSelectedSlot('Сейчас');
                }}
                className={`flex min-h-[42px] items-center justify-center rounded-xl border px-2 text-[13px] font-semibold whitespace-nowrap transition-all ${
                  !doctor.availableNow
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                    : selectedSlot === 'Сейчас'
                      ? 'border-[#0EA5E9] bg-sky-50 text-[#0284C7]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Сейчас
              </button>

              {doctor.slots.map((slot) => {
                const active = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setSelectedSlot(slot);
                    }}
                    className={`flex min-h-[42px] items-center justify-center rounded-xl border px-2 text-[13px] font-semibold tabular-nums whitespace-nowrap transition-all ${
                      active
                        ? 'border-[#0EA5E9] bg-sky-50 text-[#0284C7]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional 1-line Input: "Что беспокоит" */}
          <div className="mt-3.5" onPointerDown={(e) => e.stopPropagation()}>
            <label htmlFor="concern-input" className="sr-only">
              Что беспокоит
            </label>
            <input
              id="concern-input"
              type="text"
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              maxLength={90}
              placeholder="Что беспокоит (необязательно)"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[14px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Commitment Warning + Mandatory Check to prevent no-shows */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="mt-3.5 rounded-2xl border border-sky-200 bg-sky-50/80 p-3.5"
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
              <div className="text-[12.5px] leading-snug text-slate-700">
                <p className="font-semibold text-slate-900">
                  Встреча должна состояться
                </p>
                <p className="mt-0.5 text-slate-600">
                  Врач выделяет время специально под вас. После подтверждения
                  отменить запись нельзя.
                </p>
              </div>
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2.5 border-t border-sky-200/70 pt-2.5 select-none">
              <input
                type="checkbox"
                checked={commitmentAccepted}
                onChange={(e) => {
                  triggerHaptic(8);
                  setCommitmentAccepted(e.target.checked);
                }}
                className="h-4 w-4 rounded border-sky-300 accent-[#0EA5E9]"
              />
              <span className="text-[12.5px] font-medium text-slate-800">
                Подтверждаю, что точно буду на связи в выбранное время
              </span>
            </label>
          </div>

          {/* Primary CTA */}
          <motion.button
            type="submit"
            disabled={!commitmentAccepted}
            whileTap={commitmentAccepted ? { scale: 0.98 } : undefined}
            className={`mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
              commitmentAccepted
                ? 'bg-[#0EA5E9] text-white shadow-md shadow-sky-500/25 hover:bg-[#0284C7]'
                : 'cursor-not-allowed bg-slate-100 text-slate-400'
            }`}
          >
            <CalendarCheck className="h-[18px] w-[18px]" />
            Забронировать бесплатно
          </motion.button>
        </form>
      )}
    </motion.div>
  );
}

export default function ConsultationSheet({
  doctor,
  onClose,
  onConfirmBooking,
  onOpenConsultations,
}: ConsultationSheetProps) {
  return (
    <AnimatePresence>
      {doctor && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`Консультация с врачом ${doctor.name}`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
          />

          <ConsultationSheetContent
            key={doctor.id}
            doctor={doctor}
            onClose={onClose}
            onConfirmBooking={onConfirmBooking}
            onOpenConsultations={onOpenConsultations}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
