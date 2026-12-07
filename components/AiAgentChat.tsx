'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  MessageCircle,
  RotateCcw,
  SendHorizontal,
  Stethoscope,
} from 'lucide-react';
import { Doctor } from '@/types/doctor';
import {
  analyzeComplaint,
  ChatMessage,
  QUICK_COMPLAINTS,
} from '@/lib/triage-mock';
import { triggerHaptic } from '@/lib/storage';

interface AiAgentChatProps {
  onOpenDoctorInGallery: (doctorId: string) => void;
  onOpenGallery: () => void;
  onOpenDoctorChat: (doctor: Doctor, complaint?: string) => void;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome-1',
  role: 'assistant',
  text: 'Здравствуйте! На что жалуетесь? Расскажите коротко, что беспокоит — подскажу, врач какой категории вам нужен и с кем можно пообщаться в чате.',
  timestamp: 'Сейчас',
};

export default function AiAgentChat({
  onOpenDoctorInGallery,
  onOpenGallery,
  onOpenDoctorChat,
}: AiAgentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [lastComplaint, setLastComplaint] = useState('');

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const msgCounterRef = useRef<number>(1);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const submitComplaint = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    triggerHaptic(10);
    setLastComplaint(trimmed);
    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `user-${msgCounterRef.current}`,
      role: 'user',
      text: trimmed,
      timestamp: 'Сейчас',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    timerRef.current = setTimeout(() => {
      const recommendation = analyzeComplaint(trimmed);
      msgCounterRef.current += 1;
      const botMsg: ChatMessage = {
        id: `bot-${msgCounterRef.current}`,
        role: 'assistant',
        text: recommendation.replyText,
        recommendation,
        timestamp: 'Сейчас',
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      triggerHaptic(8);
    }, 420);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTyping(false);
    setLastComplaint('');
    setMessages([INITIAL_MESSAGE]);
    triggerHaptic(8);
  };

  const showQuickChips = messages.length === 1 && !isTyping;

  return (
    <section
      aria-label="ИИ-помощник подбора врача"
      className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#F0F9FF] via-[#F8FAFC] to-white"
    >
      {/* Ambient top breathing sky glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="animate-breathe-slow absolute left-1/2 top-[-70px] h-[280px] w-[360px] -translate-x-1/2 rounded-full blur-[100px]"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.24) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Clean White Top Header */}
      <header className="relative z-10 flex items-center justify-between border-b border-sky-100/90 bg-white/85 px-5 pb-3.5 pt-[max(18px,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
            <h1 className="text-[18px] font-bold tracking-tight text-slate-900">
              Medicall · Помощник
            </h1>
          </div>
          <p className="mt-0.5 text-[12px] text-slate-500">
            Подбор категории врача · без постановки диагноза
          </p>
        </div>

        {messages.length > 1 && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Начать заново"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </header>

      {/* Scrollable Chat History */}
      <div className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-4 pt-5 pb-4">
        <div className="flex flex-col gap-4">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              {/* Message Bubble */}
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-[1.45] ${
                  msg.role === 'user'
                    ? 'rounded-br-md bg-[#0EA5E9] font-medium text-white shadow-sm shadow-sky-500/20'
                    : 'rounded-bl-md border border-sky-100 bg-white text-slate-800 shadow-sm shadow-slate-900/[0.04]'
                }`}
              >
                {msg.text}
              </div>

              {/* Structured Doctor Category & Gallery Matches */}
              {msg.recommendation && (
                <div className="mt-3 flex w-full flex-col gap-3">
                  {/* Category Recommendation Card */}
                  <div className="rounded-2xl border border-sky-200/80 bg-white p-4 shadow-sm shadow-sky-900/[0.04]">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                        <Stethoscope className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-[#0284C7]">
                          Нужная категория врача
                        </p>
                        <h2 className="mt-0.5 text-[18px] font-bold tracking-tight text-slate-900">
                          {msg.recommendation.categoryTitle}
                        </h2>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                          {msg.recommendation.categoryReason}
                        </p>
                      </div>
                    </div>

                    {msg.recommendation.whatToAsk.length > 0 && (
                      <div className="mt-3.5 border-t border-slate-100 pt-3">
                        <p className="text-[12px] font-medium text-slate-400">
                          Что спросить на знакомстве:
                        </p>
                        <ul className="mt-1.5 flex flex-col gap-1 text-[13px] text-slate-700">
                          {msg.recommendation.whatToAsk.map((q, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-bold text-[#0EA5E9]">·</span>
                              <span>{q}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Matching Doctors from Gallery — opens Chat (NO phone icon!) */}
                  {msg.recommendation.recommendedDoctors.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[12px] font-medium text-slate-500">
                          Подходящие врачи — напишите в чат
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            onOpenGallery();
                          }}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0284C7] hover:underline"
                        >
                          Вся галерея
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {msg.recommendation.recommendedDoctors.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-white p-3 shadow-sm shadow-slate-900/[0.03]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(8);
                              onOpenDoctorInGallery(doc.id);
                            }}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <div
                              style={{ background: doc.gradient.base }}
                              className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-200"
                            >
                              <span className="relative text-[14px] font-bold text-slate-900">
                                {doc.initials}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[15px] font-semibold text-slate-900">
                                {doc.name}
                              </p>
                              <p className="truncate text-[12px] text-slate-500">
                                {doc.specialization} ·{' '}
                                {doc.availableNow
                                  ? 'Свободна сейчас'
                                  : `Слот ${doc.nearestSlot}`}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(10);
                              onOpenDoctorChat(doc, lastComplaint);
                            }}
                            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 text-[13px] font-semibold text-[#0284C7] transition-colors hover:bg-sky-100 active:scale-95"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Чат
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        onOpenGallery();
                      }}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white text-[13px] font-semibold text-[#0284C7] shadow-sm transition-colors hover:bg-sky-50"
                    >
                      Открыть галерею врачей
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          ))}

          {/* Quick Complaint Chips on Start */}
          {showQuickChips && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.3 }}
              className="flex flex-col gap-2 pt-1"
            >
              <span className="px-1 text-[12px] font-medium text-slate-400">
                Частые обращения:
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_COMPLAINTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => submitComplaint(item)}
                    className="min-h-[40px] rounded-2xl border border-sky-200/80 bg-white px-3.5 py-2 text-left text-[13px] font-medium text-slate-700 shadow-sm shadow-slate-900/[0.02] transition-colors hover:border-[#0EA5E9] hover:bg-sky-50 hover:text-[#0284C7] active:scale-[0.98]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-sky-100 bg-white px-4 py-3.5 shadow-sm">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9] [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9] [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9]" />
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Input Composer (above bottom tab bar) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitComplaint(inputValue);
        }}
        className="relative z-10 border-t border-slate-200/80 bg-white/95 px-4 pb-[calc(78px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2">
          <label htmlFor="ai-complaint-input" className="sr-only">
            На что жалуетесь
          </label>
          <input
            id="ai-complaint-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="На что жалуетесь? Например: сыпь на лице..."
            className="h-12 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[14px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
          <motion.button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            whileTap={{ scale: 0.92 }}
            aria-label="Отправить жалобу"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors ${
              inputValue.trim() && !isTyping
                ? 'bg-[#0EA5E9] text-white shadow-md shadow-sky-500/25'
                : 'border border-slate-200 bg-slate-100 text-slate-300'
            }`}
          >
            <SendHorizontal className="h-5 w-5" />
          </motion.button>
        </div>
      </form>
    </section>
  );
}
