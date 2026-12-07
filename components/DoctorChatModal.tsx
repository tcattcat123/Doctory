'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, CalendarCheck, SendHorizontal } from 'lucide-react';
import { Doctor } from '@/types/doctor';
import { triggerHaptic } from '@/lib/storage';

interface DoctorChatModalProps {
  doctor: Doctor | null;
  initialComplaint?: string;
  onClose: () => void;
  onOrderConsultation: (doctor: Doctor) => void;
}

interface DirectMessage {
  id: string;
  sender: 'doctor' | 'patient';
  text: string;
}

function DoctorChatContent({
  doctor,
  initialComplaint,
  onClose,
  onOrderConsultation,
}: {
  doctor: Doctor;
  initialComplaint?: string;
  onClose: () => void;
  onOrderConsultation: (doctor: Doctor) => void;
}) {
  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    const initial: DirectMessage[] = [
      {
        id: 'doc-hello',
        sender: 'doctor',
        text: `Здравствуйте! Я ${doctor.name}, ${doctor.specialization}. «${doctor.quote}». Напишите пару слов о вопросе или сразу нажмите «Заказать консультацию», чтобы забронировать 7 минут.`,
      },
    ];
    if (initialComplaint && initialComplaint.trim()) {
      initial.push({
        id: 'patient-ctx',
        sender: 'patient',
        text: initialComplaint.trim(),
      });
      initial.push({
        id: 'doc-ctx-reply',
        sender: 'doctor',
        text: 'Спасибо, понял(а) запрос. На 7-минутной встрече разберём детали, подскажу, на что обратить внимание и нужен ли очный осмотр. Если готовы — закажите удобное время ниже.',
      });
    }
    return initial;
  });

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const counterRef = useRef(1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;

    triggerHaptic(8);
    counterRef.current += 1;
    setMessages((prev) => [
      ...prev,
      { id: `p-${counterRef.current}`, sender: 'patient', text: trimmed },
    ]);
    setInputValue('');
    setIsTyping(true);

    timerRef.current = setTimeout(() => {
      counterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `d-${counterRef.current}`,
          sender: 'doctor',
          text: `Увидел(а) ваше сообщение. Чтобы спокойно всё обсудить голосом или по видео без спешки, нажмите «Заказать консультацию» — выделим 7 минут ${doctor.availableNow ? 'прямо сейчас' : `в ближайший слот ${doctor.nearestSlot}`}.`,
        },
      ]);
      setIsTyping(false);
      triggerHaptic(8);
    }, 450);
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 340, damping: 34 }}
      className="flex h-[100dvh] w-full max-w-[460px] flex-col bg-[#F8FAFC] md:border-x md:border-sky-100"
    >
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 pb-3 pt-[max(14px,env(safe-area-inset-top))] backdrop-blur-xl">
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

        <div
          style={{ background: doctor.gradient.base }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-200 text-[14px] font-bold text-slate-900"
        >
          {doctor.initials}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-bold text-slate-900">
            {doctor.name}
          </p>
          <p className="truncate text-[12px] text-slate-500">
            {doctor.specialization} ·{' '}
            {doctor.availableNow
              ? 'Свободна сейчас'
              : `Слот ${doctor.nearestSlot}`}
          </p>
        </div>
      </header>

      {/* Messages */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-3">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className={`flex ${
                msg.sender === 'patient' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-[14px] leading-[1.48] ${
                  msg.sender === 'patient'
                    ? 'rounded-br-md bg-[#0EA5E9] font-medium text-white shadow-sm shadow-sky-500/20'
                    : 'rounded-bl-md border border-sky-100 bg-white text-slate-800 shadow-sm shadow-slate-900/[0.03]'
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-sky-100 bg-white px-4 py-3.5 shadow-sm">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9] [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9] [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9]" />
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {/* Action Bar: "Заказать консультацию" + Chat Input */}
      <div className="border-t border-slate-200/80 bg-white/95 px-4 pb-[max(18px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            triggerHaptic(14);
            onOrderConsultation(doctor);
          }}
          className="mb-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0EA5E9] text-[15px] font-bold text-white shadow-md shadow-sky-500/25 transition-colors hover:bg-[#0284C7]"
        >
          <CalendarCheck className="h-[18px] w-[18px]" />
          Заказать консультацию
        </motion.button>

        <form onSubmit={handleSend} className="flex items-center gap-2">
          <label htmlFor="doctor-chat-input" className="sr-only">
            Сообщение врачу
          </label>
          <input
            id="doctor-chat-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Написать врачу..."
            className="h-11 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[14px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            aria-label="Отправить сообщение врачу"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${
              inputValue.trim() && !isTyping
                ? 'bg-sky-100 text-[#0284C7] hover:bg-sky-200'
                : 'bg-slate-100 text-slate-300'
            }`}
          >
            <SendHorizontal className="h-5 w-5" />
          </button>
        </form>
      </div>
    </motion.div>
  );
}

export default function DoctorChatModal({
  doctor,
  initialComplaint,
  onClose,
  onOrderConsultation,
}: DoctorChatModalProps) {
  return (
    <AnimatePresence>
      {doctor && (
        <div
          className="fixed inset-0 z-45 flex justify-center bg-slate-900/20 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Чат с врачом ${doctor.name}`}
        >
          <DoctorChatContent
            key={doctor.id}
            doctor={doctor}
            initialComplaint={initialComplaint}
            onClose={onClose}
            onOrderConsultation={onOrderConsultation}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
