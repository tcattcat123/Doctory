'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  Contact,
  HeartPulse,
  MessageSquare,
  Sparkles,
  Stethoscope,
  User,
} from 'lucide-react';
import { triggerHaptic } from '@/lib/storage';

interface HomeDashboardProps {
  bookingsCount: number;
  favoritesCount: number;
  onOpenChats: () => void;
  onOpenDoctors247: () => void;
  onOpenBookings: () => void;
  onOpenMyDoctors: () => void;
  onOpenMedCard: () => void;
  onOpenGallery: () => void;
}

export default function HomeDashboard({
  bookingsCount,
  favoritesCount,
  onOpenChats,
  onOpenDoctors247,
  onOpenBookings,
  onOpenMyDoctors,
  onOpenMedCard,
  onOpenGallery,
}: HomeDashboardProps) {
  const [lang, setLang] = useState<'RU' | 'KZ'>('RU');

  const remainingFree = Math.max(0, 3 - bookingsCount);
  const freeSubtitle =
    remainingFree === 1
      ? 'У вас остался 1 бесплатный приём'
      : remainingFree === 0
        ? 'Все 3 бесплатных приёма использованы'
        : `У вас есть ${remainingFree} бесплатных приёма`;

  return (
    <section
      aria-label="Главная страница Medicall"
      className="no-scrollbar relative flex h-full w-full flex-col overflow-y-auto bg-gradient-to-b from-[#F4F9FC] via-[#EFF5FA] to-[#F6FAFD] px-4 pb-[calc(92px+env(safe-area-inset-bottom))] pt-[max(18px,env(safe-area-inset-top))]"
    >
      {/* Top User Header */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#BAE6FD] to-[#E0F2FE] shadow-sm">
            <User className="h-6 w-6 text-[#0284C7]" />
          </div>

          <div className="min-w-0">
            <p className="text-[13px] font-medium leading-tight text-slate-500">
              Привет,
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="truncate text-[18px] font-bold tracking-tight text-slate-900">
                Виктор
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[12px] font-semibold text-[#047857]">
                <BadgeCheck className="h-3.5 w-3.5 fill-[#10B981] text-white" />
                Бесплатно
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            setLang((prev) => (prev === 'RU' ? 'KZ' : 'RU'));
          }}
          aria-label="Выбрать регион"
          className="flex h-9 shrink-0 items-center gap-1 rounded-full border border-slate-200/90 bg-white/85 px-3 text-[13px] font-semibold text-slate-700 shadow-xs backdrop-blur-md transition-colors hover:bg-white"
        >
          <span>{lang}</span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
        </button>
      </header>

      {/* Main Consultations Hub Card */}
      <div className="mt-5 rounded-[28px] border border-white/90 bg-[#E4EDF4]/90 px-4 pb-5 pt-4 shadow-xs backdrop-blur-md">
        <h2 className="text-center text-[19px] font-bold tracking-tight text-slate-600">
          Консультации
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              triggerHaptic(10);
              onOpenChats();
            }}
            className="flex flex-col items-center gap-2 focus:outline-none"
          >
            <span className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-white text-[#64748B] shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition-transform hover:scale-[1.03]">
              <MessageSquare className="h-7 w-7 fill-[#64748B]/15 stroke-[2]" />
            </span>
            <span className="text-[14px] font-medium text-slate-800">
              Онлайн
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              triggerHaptic(10);
              onOpenDoctors247();
            }}
            className="flex flex-col items-center gap-2 focus:outline-none"
          >
            <span className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-white text-[#64748B] shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition-transform hover:scale-[1.03]">
              <HeartPulse className="h-7 w-7 stroke-[2]" />
            </span>
            <span className="text-[14px] font-medium text-slate-800">
              Врач 24/7
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              triggerHaptic(10);
              onOpenBookings();
            }}
            className="flex flex-col items-center gap-2 focus:outline-none"
          >
            <span className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full bg-white text-[#64748B] shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition-transform hover:scale-[1.03]">
              <CalendarClock className="h-7 w-7 stroke-[2]" />
              {bookingsCount > 0 && (
                <span className="absolute right-1 top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0EA5E9] px-1 text-[11px] font-bold tabular-nums text-white">
                  {bookingsCount}
                </span>
              )}
            </span>
            <span className="text-[14px] font-medium text-slate-800">
              Запись
            </span>
          </motion.button>
        </div>
      </div>

      {/* Section: Доступно бесплатно */}
      <div className="mt-6">
        <h2 className="px-0.5 text-[22px] font-bold tracking-tight text-slate-900">
          Доступно бесплатно
        </h2>

        {/* Horizontal Carousel with Central Sky-Blue Promo Banner */}
        <div className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
          {/* Primary Center-Style Free Consultations Card */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              triggerHaptic(12);
              onOpenChats();
            }}
            className="relative flex min-h-[126px] w-[82%] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br from-[#89CEFC] via-[#6DBDF6] to-[#59AEEB] p-5 text-left text-white shadow-[0_12px_28px_rgba(56,189,248,0.28)]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[18px] font-extrabold uppercase leading-[1.15] tracking-tight">
                3 БЕСПЛАТНЫЕ
                <br />
                КОНСУЛЬТАЦИИ
              </p>
              <Sparkles className="mt-0.5 h-8 w-8 shrink-0 fill-white/85 text-white/95" />
            </div>
            <p className="mt-2.5 text-[13px] font-medium text-white/90 tabular-nums">
              {freeSubtitle}
            </p>
          </motion.button>

          {/* Second Card: 7 min Gallery */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              triggerHaptic(12);
              onOpenGallery();
            }}
            className="flex min-h-[126px] w-[72%] shrink-0 snap-center flex-col justify-between rounded-[24px] border border-white bg-gradient-to-br from-[#F3E8FF] via-[#E9EEFF] to-[#E0F2FE] p-5 text-left shadow-sm"
          >
            <p className="text-[17px] font-extrabold uppercase leading-[1.15] tracking-tight text-slate-900">
              ЗНАКОМСТВО
              <br />
              ЗА 7 МИНУТ
            </p>
            <p className="mt-2.5 text-[13px] font-medium text-slate-600">
              Листайте врачей в ленте и общайтесь до записи
            </p>
          </motion.button>

          {/* Third Card: Triage Assistant */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              triggerHaptic(12);
              onOpenChats();
            }}
            className="flex min-h-[126px] w-[72%] shrink-0 snap-center flex-col justify-between rounded-[24px] border border-white bg-gradient-to-br from-[#FFF1EB] via-[#FDE8DF] to-[#E0F2FE] p-5 text-left shadow-sm"
          >
            <p className="text-[17px] font-extrabold uppercase leading-[1.15] tracking-tight text-slate-900">
              ПОДБОР
              <br />
              СПЕЦИАЛИСТА
            </p>
            <p className="mt-2.5 text-[13px] font-medium text-slate-600">
              Опишите симптомы — ИИ подскажет категорию врача
            </p>
          </motion.button>
        </div>
      </div>

      {/* Bottom 2-Column Feature Cards: Мои врачи + Медкарта */}
      <div className="mt-4 grid grid-cols-2 gap-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            triggerHaptic(10);
            onOpenMyDoctors();
          }}
          className="flex min-h-[158px] flex-col justify-between rounded-[24px] border border-white/80 bg-gradient-to-br from-[#C8F3EA] via-[#B4ECE0] to-[#9BE3D8] p-4 text-left shadow-[0_8px_22px_rgba(20,184,166,0.12)]"
        >
          <div className="flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/45 text-[#4B7770] backdrop-blur-sm">
              <Stethoscope className="h-5 w-5 stroke-[2.1]" />
            </span>
            {favoritesCount + bookingsCount > 0 && (
              <span className="rounded-full bg-white/65 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-800">
                {favoritesCount + bookingsCount}
              </span>
            )}
          </div>

          <div className="mt-4">
            <p className="text-[18px] font-bold leading-tight text-slate-900">
              Мои врачи
            </p>
            <p className="mt-1 text-[13px] font-medium text-slate-700/90">
              История & чаты
            </p>
          </div>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            triggerHaptic(10);
            onOpenMedCard();
          }}
          className="flex min-h-[158px] flex-col justify-between rounded-[24px] border border-white bg-[#E4EDF4] p-4 text-left shadow-[0_8px_22px_rgba(15,23,42,0.04)]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80 text-[#64748B]">
            <Contact className="h-5 w-5 stroke-[2.1]" />
          </span>

          <div className="mt-4">
            <p className="text-[18px] font-bold leading-tight text-slate-900">
              Медкарта
            </p>
            <p className="mt-1 text-[13px] font-medium text-slate-600">
              Все документы
            </p>
          </div>
        </motion.button>
      </div>
    </section>
  );
}
