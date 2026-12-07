'use client';

import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  CalendarClock,
  Heart,
  Lock,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import { ConsultationBooking, Doctor } from '@/types/doctor';
import { triggerHaptic } from '@/lib/storage';

export type SavedTab = 'favorites' | 'consultations';

interface SavedDrawerProps {
  open: boolean;
  activeTab: SavedTab;
  onTabChange: (tab: SavedTab) => void;
  onClose: () => void;
  doctors: Doctor[];
  likedIds: string[];
  bookmarkedIds: string[];
  bookings: ConsultationBooking[];
  onSelectDoctorFromList: (doctorId: string) => void;
  onOpenDoctorChat: (doctor: Doctor) => void;
  onRemoveBookmark: (doctorId: string) => void;
  onRemoveLike: (doctorId: string) => void;
}

export default function SavedDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  doctors,
  likedIds,
  bookmarkedIds,
  bookings,
  onSelectDoctorFromList,
  onOpenDoctorChat,
  onRemoveBookmark,
  onRemoveLike,
}: SavedDrawerProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const favoriteDoctors = doctors.filter(
    (doc) => likedIds.includes(doc.id) || bookmarkedIds.includes(doc.id)
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="saved-drawer"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 340, damping: 34 }}
          onTouchStart={(e) => {
            touchStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            if (!touchStartRef.current) return;
            const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
            const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
            touchStartRef.current = null;
            if (dx > 64 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              triggerHaptic(8);
              onClose();
            }
          }}
          className="fixed inset-y-0 right-0 z-40 flex h-[100dvh] w-full justify-center bg-slate-900/15 backdrop-blur-sm"
          aria-label="Сохранённое"
        >
          <div className="flex h-full w-full max-w-[460px] flex-col bg-[#F8FAFC] pt-[max(16px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))] md:border-x md:border-sky-100">
            {/* Minimal Top Bar with Back Arrow + Segmented Tabs */}
            <div className="flex items-center gap-3 px-4 pb-4">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onClose();
                }}
                aria-label="Назад"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div
                role="tablist"
                aria-label="Разделы сохранённого"
                className="grid flex-1 grid-cols-2 gap-1 rounded-2xl border border-sky-100 bg-sky-50/70 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'favorites'}
                  onClick={() => {
                    triggerHaptic(8);
                    onTabChange('favorites');
                  }}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'favorites'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Избранное
                  {favoriteDoctors.length > 0 && (
                    <span
                      className={`text-[11px] tabular-nums ${
                        activeTab === 'favorites'
                          ? 'text-[#0284C7]'
                          : 'text-slate-400'
                      }`}
                    >
                      {favoriteDoctors.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'consultations'}
                  onClick={() => {
                    triggerHaptic(8);
                    onTabChange('consultations');
                  }}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'consultations'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Консультации
                  {bookings.length > 0 && (
                    <span
                      className={`text-[11px] tabular-nums ${
                        activeTab === 'consultations'
                          ? 'text-[#0284C7]'
                          : 'text-slate-400'
                      }`}
                    >
                      {bookings.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-1">
              {activeTab === 'favorites' ? (
                favoriteDoctors.length === 0 ? (
                  <div className="flex h-[62dvh] flex-col items-center justify-center px-6 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-sky-100 bg-white shadow-sm">
                      <Bookmark className="h-6 w-6 text-sky-400" />
                    </div>
                    <p className="text-[17px] font-semibold text-slate-900">
                      Пока никого нет
                    </p>
                    <p className="mt-1.5 max-w-[26ch] text-[14px] text-slate-500">
                      Ставьте лайки или сохраняйте врачей закладкой в галерее
                    </p>
                  </div>
                ) : (
                  <ul className="flex flex-col gap-3 pb-6">
                    {favoriteDoctors.map((doc) => {
                      const isLiked = likedIds.includes(doc.id);
                      const isBookmarked = bookmarkedIds.includes(doc.id);

                      return (
                        <li
                          key={doc.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-white p-3.5 shadow-sm shadow-slate-900/[0.03]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(8);
                              onSelectDoctorFromList(doc.id);
                            }}
                            className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                          >
                            <div
                              style={{ background: doc.gradient.base }}
                              className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-200"
                            >
                              <span className="relative text-[15px] font-bold text-slate-900">
                                {doc.initials}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[16px] font-semibold text-slate-900">
                                {doc.name}
                              </p>
                              <p className="truncate text-[13px] text-slate-500">
                                {doc.specialization} ·{' '}
                                {doc.availableNow
                                  ? 'Свободна сейчас'
                                  : `Слот ${doc.nearestSlot}`}
                              </p>
                              <div className="mt-1 flex items-center gap-2.5 text-[11px] text-slate-400">
                                {isLiked && (
                                  <span className="inline-flex items-center gap-1 text-[#0284C7]">
                                    <Heart className="h-3 w-3 fill-[#0EA5E9] text-[#0EA5E9]" />
                                    Лайк
                                  </span>
                                )}
                                {isBookmarked && (
                                  <span className="inline-flex items-center gap-1 text-slate-500">
                                    <Bookmark className="h-3 w-3 fill-slate-500" />
                                    В закладках
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(8);
                                if (isBookmarked) onRemoveBookmark(doc.id);
                                if (isLiked) onRemoveLike(doc.id);
                              }}
                              aria-label={`Удалить ${doc.name} из избранного`}
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400 transition-colors hover:text-slate-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(12);
                                onOpenDoctorChat(doc);
                              }}
                              aria-label={`Написать врачу ${doc.name}`}
                              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0EA5E9] text-white shadow-sm shadow-sky-500/25 transition-transform active:scale-95"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )
              ) : bookings.length === 0 ? (
                <div className="flex h-[62dvh] flex-col items-center justify-center px-6 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-sky-100 bg-white shadow-sm">
                    <CalendarClock className="h-6 w-6 text-sky-400" />
                  </div>
                  <p className="text-[17px] font-semibold text-slate-900">
                    Записей пока нет
                  </p>
                  <p className="mt-1.5 max-w-[26ch] text-[14px] text-slate-500">
                    Откройте чат с врачом и нажмите «Заказать консультацию»
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-3 pb-6">
                  {bookings.map((booking) => (
                    <li
                      key={booking.id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-slate-900/[0.03]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-[14px] font-bold text-[#0284C7]">
                            {booking.doctorInitials}
                          </div>
                          <div>
                            <p className="text-[16px] font-semibold text-slate-900">
                              {booking.doctorName}
                            </p>
                            <p className="text-[13px] text-slate-500">
                              {booking.doctorSpecialization}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-[13px] font-bold tabular-nums text-[#0284C7]">
                          {booking.timeLabel === 'Сейчас'
                            ? 'Сейчас'
                            : `Сегодня, ${booking.timeLabel}`}
                        </span>
                      </div>

                      {booking.concern && (
                        <p className="text-[13px] text-slate-700">
                          Запрос: {booking.concern}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0284C7]">
                          <Lock className="h-3.5 w-3.5" />
                          Встреча состоится · отмена недоступна
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Видео скоро
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
