'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, FileText, Lock, Plus } from 'lucide-react';
import { ConsultationBooking } from '@/types/doctor';
import { triggerHaptic, useLocalStorageState } from '@/lib/storage';

interface MedCardModalProps {
  open: boolean;
  onClose: () => void;
  bookings: ConsultationBooking[];
}

export default function MedCardModal({
  open,
  onClose,
  bookings,
}: MedCardModalProps) {
  const [notes, setNotes] = useLocalStorageState<string[]>(
    'medicall_medcard_notes',
    ['Аллергии не отмечены']
  );
  const [newNote, setNewNote] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newNote.trim();
    if (!trimmed) return;
    triggerHaptic(8);
    setNotes((prev) => [trimmed, ...prev]);
    setNewNote('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="medcard-modal"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 340, damping: 34 }}
          className="fixed inset-0 z-45 flex justify-center bg-slate-900/15 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Медкарта пациента"
        >
          <div className="flex h-[100dvh] w-full max-w-[460px] flex-col bg-[#F8FAFC] pt-[max(16px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] md:border-x md:border-sky-100">
            <header className="flex items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 pb-3.5 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onClose();
                }}
                aria-label="Назад"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="text-[18px] font-bold text-slate-900">
                  Медкарта
                </h2>
                <p className="text-[12px] text-slate-500">
                  Ваши заметки и записи на приём
                </p>
              </div>
            </header>

            <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
              {/* Patient Profile Summary */}
              <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs">
                <p className="text-[12px] font-semibold text-[#0284C7]">
                  Профиль пациента
                </p>
                <p className="mt-1 text-[17px] font-bold text-slate-900">
                  Виктор
                </p>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  Хранится локально на вашем устройстве
                </p>
              </div>

              {/* Add Medical Note */}
              <div className="mt-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs">
                <p className="text-[14px] font-bold text-slate-900">
                  Личные заметки и документы
                </p>
                <form
                  onSubmit={handleAddNote}
                  className="mt-2.5 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Добавить заметку (например: группа крови)"
                    className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Добавить заметку"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0EA5E9] text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </form>

                <ul className="mt-3 flex flex-col gap-2">
                  {notes.map((note, idx) => (
                    <li
                      key={`${note}-${idx}`}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5 text-[13px] text-slate-700"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Active Consultations in MedCard */}
              <div className="mt-4">
                <p className="mb-2 px-1 text-[13px] font-semibold text-slate-500">
                  Подтверждённые консультации
                </p>
                {bookings.length === 0 ? (
                  <p className="rounded-2xl border border-slate-200/80 bg-white p-4 text-[13px] text-slate-500">
                    Запланированных встреч пока нет.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2.5">
                    {bookings.map((b) => (
                      <li
                        key={b.id}
                        className="rounded-2xl border border-sky-100 bg-white p-3.5 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-bold text-slate-900">
                            {b.doctorName}
                          </span>
                          <span className="text-[12px] font-semibold tabular-nums text-[#0284C7]">
                            {b.timeLabel === 'Сейчас'
                              ? 'Сейчас'
                              : `Сегодня, ${b.timeLabel}`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-slate-500">
                          {b.doctorSpecialization}
                          {b.concern ? ` · ${b.concern}` : ''}
                        </p>
                        <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#0284C7]">
                          <Lock className="h-3 w-3" />
                          Встреча состоится
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
