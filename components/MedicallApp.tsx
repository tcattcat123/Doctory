'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Home, MessagesSquare, UserPlus } from 'lucide-react';
import { DOCTORS } from '@/data/doctors';
import { ConsultationBooking, Doctor } from '@/types/doctor';
import { triggerHaptic, useLocalStorageState } from '@/lib/storage';
import IntroOverlay from './IntroOverlay';
import DoctorCard from './DoctorCard';
import ConsultationSheet from './ConsultationSheet';
import SavedDrawer, { SavedTab } from './SavedDrawer';
import AiAgentChat from './AiAgentChat';
import DoctorChatModal from './DoctorChatModal';
import HomeDashboard from './HomeDashboard';
import MedCardModal from './MedCardModal';

const CYCLES = 3;
const MIDDLE_CYCLE_START = DOCTORS.length; // index 8

type MainView = 'home' | 'agent' | 'gallery';

export default function MedicallApp() {
  const [introSeen, setIntroSeen, introHydrated] =
    useLocalStorageState<boolean>('medicall_intro_seen', false);
  const [likedIds, setLikedIds] = useLocalStorageState<string[]>(
    'medicall_likes',
    []
  );
  const [bookmarkedIds, setBookmarkedIds] = useLocalStorageState<string[]>(
    'medicall_bookmarks',
    []
  );
  const [bookings, setBookings] = useLocalStorageState<ConsultationBooking[]>(
    'medicall_bookings',
    []
  );

  const [activeView, setActiveView] = useState<MainView>('home');
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(
    MIDDLE_CYCLE_START
  );
  const [likeBursts, setLikeBursts] = useState<Record<string, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [chatDoctor, setChatDoctor] = useState<{
    doctor: Doctor;
    complaint?: string;
  } | null>(null);
  const [consultationDoctor, setConsultationDoctor] = useState<Doctor | null>(
    null
  );
  const [savedOpen, setSavedOpen] = useState<boolean>(false);
  const [savedTab, setSavedTab] = useState<SavedTab>('favorites');
  const [medCardOpen, setMedCardOpen] = useState<boolean>(false);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const pendingSlideRef = useRef<number>(MIDDLE_CYCLE_START);
  const scrollSettleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const wheelCooldownRef = useRef<number>(0);

  const loopedDoctors = useMemo(() => {
    const list: { doctor: Doctor; slideKey: string }[] = [];
    for (let cycle = 0; cycle < CYCLES; cycle++) {
      for (let i = 0; i < DOCTORS.length; i++) {
        list.push({
          doctor: DOCTORS[i],
          slideKey: `${cycle}-${DOCTORS[i].id}`,
        });
      }
    }
    return list;
  }, []);

  const activeDoctorIndex =
    ((activeSlideIndex % DOCTORS.length) + DOCTORS.length) % DOCTORS.length;
  const activeDoctor = DOCTORS[activeDoctorIndex];

  useEffect(() => {
    if (activeView !== 'gallery') return;
    const el = feedRef.current;
    if (!el) return;
    const slideHeight = el.clientHeight;
    if (slideHeight > 0) {
      el.scrollTo({
        top: pendingSlideRef.current * slideHeight,
        behavior: 'instant' as ScrollBehavior,
      });
    }
  }, [activeView]);

  const recenterLoopIfNeeded = useCallback((slideIdx: number) => {
    const el = feedRef.current;
    if (!el) return;
    const slideHeight = el.clientHeight;
    if (!slideHeight) return;

    if (slideIdx < 3 || slideIdx >= DOCTORS.length * 2 + 3) {
      const normalized =
        ((slideIdx % DOCTORS.length) + DOCTORS.length) % DOCTORS.length;
      const targetIndex = MIDDLE_CYCLE_START + normalized;
      pendingSlideRef.current = targetIndex;
      el.scrollTo({
        top: targetIndex * slideHeight,
        behavior: 'instant' as ScrollBehavior,
      });
      setActiveSlideIndex(targetIndex);
    }
  }, []);

  const handleFeedScroll = () => {
    const el = feedRef.current;
    if (!el) return;
    const slideHeight = el.clientHeight;
    if (!slideHeight) return;

    const index = Math.round(el.scrollTop / slideHeight);
    pendingSlideRef.current = index;
    if (index !== activeSlideIndex) {
      setActiveSlideIndex(index);
    }

    if (scrollSettleTimer.current) {
      clearTimeout(scrollSettleTimer.current);
    }
    scrollSettleTimer.current = setTimeout(() => {
      recenterLoopIfNeeded(index);
    }, 140);
  };

  const scrollToDoctorIndex = useCallback(
    (doctorIndex: number, smooth = true) => {
      const targetIndex = MIDDLE_CYCLE_START + doctorIndex;
      pendingSlideRef.current = targetIndex;
      setActiveSlideIndex(targetIndex);

      if (activeView !== 'gallery') {
        setActiveView('gallery');
        return;
      }

      const el = feedRef.current;
      if (!el) return;
      const slideHeight = el.clientHeight;
      if (!slideHeight) return;
      el.scrollTo({
        top: targetIndex * slideHeight,
        behavior: smooth ? 'smooth' : ('instant' as ScrollBehavior),
      });
    },
    [activeView]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (!introSeen && introHydrated) {
        if (e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
          setIntroSeen(true);
        }
        return;
      }

      if (consultationDoctor) {
        if (e.key === 'Escape') setConsultationDoctor(null);
        return;
      }

      if (chatDoctor) {
        if (e.key === 'Escape') setChatDoctor(null);
        return;
      }

      if (medCardOpen) {
        if (e.key === 'Escape') setMedCardOpen(false);
        return;
      }

      if (savedOpen) {
        if (e.key === 'ArrowRight' || e.key === 'Escape') {
          setSavedOpen(false);
        }
        return;
      }

      if (activeView !== 'gallery') return;
      const el = feedRef.current;
      if (!el) return;
      const slideHeight = el.clientHeight;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        el.scrollTo({
          top: (activeSlideIndex + 1) * slideHeight,
          behavior: 'smooth',
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        el.scrollTo({
          top: Math.max(0, activeSlideIndex - 1) * slideHeight,
          behavior: 'smooth',
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSavedOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeSlideIndex,
    activeView,
    chatDoctor,
    consultationDoctor,
    introHydrated,
    introSeen,
    medCardOpen,
    savedOpen,
    setIntroSeen,
  ]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const triggerLikeBurst = useCallback((doctorId: string) => {
    setLikeBursts((prev) => ({
      ...prev,
      [doctorId]: (prev[doctorId] || 0) + 1,
    }));
  }, []);

  const handleToggleLike = useCallback(
    (doctorId: string) => {
      setLikedIds((prev) => {
        const exists = prev.includes(doctorId);
        if (!exists) {
          triggerLikeBurst(doctorId);
          return [...prev, doctorId];
        }
        return prev.filter((id) => id !== doctorId);
      });
    },
    [setLikedIds, triggerLikeBurst]
  );

  const handleDoubleTapLike = useCallback(
    (doctorId: string) => {
      triggerLikeBurst(doctorId);
      setLikedIds((prev) =>
        prev.includes(doctorId) ? prev : [...prev, doctorId]
      );
    },
    [setLikedIds, triggerLikeBurst]
  );

  const handleToggleBookmark = useCallback(
    (doctorId: string) => {
      setBookmarkedIds((prev) => {
        const exists = prev.includes(doctorId);
        if (!exists) {
          showToast('Сохранено');
          return [...prev, doctorId];
        }
        return prev.filter((id) => id !== doctorId);
      });
    },
    [setBookmarkedIds, showToast]
  );

  const handleConfirmBooking = useCallback(
    (booking: ConsultationBooking) => {
      setBookings((prev) => [booking, ...prev]);
    },
    [setBookings]
  );

  const favoritesCount = useMemo(() => {
    return new Set([...likedIds, ...bookmarkedIds]).size;
  }, [bookmarkedIds, likedIds]);

  return (
    <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#EEF5FA]">
      {/* Desktop soft sky-blue ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden transition-opacity duration-700 md:block"
      >
        <div
          className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-[130px] transition-all duration-700"
          style={{
            background:
              activeView === 'gallery'
                ? activeDoctor.gradient.primaryGlow
                : 'rgba(56, 189, 248, 0.24)',
          }}
        />
      </div>

      {/* Main Mobile App Frame */}
      <div className="relative h-[100dvh] w-full max-w-[460px] overflow-hidden bg-[#F5FAFD] shadow-xl shadow-sky-950/5 md:border-x md:border-sky-100">
        {activeView === 'home' ? (
          <HomeDashboard
            bookingsCount={bookings.length}
            favoritesCount={favoritesCount}
            onOpenChats={() => setActiveView('agent')}
            onOpenDoctors247={() => {
              const firstFreeIdx = DOCTORS.findIndex((d) => d.availableNow);
              scrollToDoctorIndex(firstFreeIdx >= 0 ? firstFreeIdx : 0, false);
            }}
            onOpenBookings={() => {
              setSavedTab('consultations');
              setSavedOpen(true);
            }}
            onOpenMyDoctors={() => {
              setSavedTab('favorites');
              setSavedOpen(true);
            }}
            onOpenMedCard={() => setMedCardOpen(true)}
            onOpenGallery={() => setActiveView('gallery')}
          />
        ) : activeView === 'agent' ? (
          <AiAgentChat
            onOpenGallery={() => setActiveView('gallery')}
            onOpenDoctorInGallery={(docId) => {
              const idx = DOCTORS.findIndex((d) => d.id === docId);
              if (idx !== -1) {
                scrollToDoctorIndex(idx, false);
              } else {
                setActiveView('gallery');
              }
            }}
            onOpenDoctorChat={(doc, complaint) =>
              setChatDoctor({ doctor: doc, complaint })
            }
          />
        ) : (
          <div
            className="relative h-[100dvh] w-full overflow-hidden"
            onTouchStart={(e) => {
              touchStartRef.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              if (
                !touchStartRef.current ||
                consultationDoctor ||
                chatDoctor ||
                savedOpen
              )
                return;
              const dx = touchStartRef.current.x - e.changedTouches[0].clientX;
              const dy = touchStartRef.current.y - e.changedTouches[0].clientY;
              touchStartRef.current = null;
              if (dx > 58 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                triggerHaptic(10);
                setSavedOpen(true);
              }
            }}
            onWheel={(e) => {
              if (consultationDoctor || chatDoctor || savedOpen) return;
              const now = Date.now();
              if (
                e.deltaX > 42 &&
                Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.6 &&
                now - wheelCooldownRef.current > 600
              ) {
                wheelCooldownRef.current = now;
                setSavedOpen(true);
              }
            }}
          >
            {/* Top Center Thin Feed Position Indicator (Dots only) */}
            <nav
              aria-label="Позиция в ленте врачей"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center pt-[max(14px,env(safe-area-inset-top))]"
            >
              <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1.5 backdrop-blur-md">
                {DOCTORS.map((doc, idx) => {
                  const isActive = idx === activeDoctorIndex;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(6);
                        scrollToDoctorIndex(idx);
                      }}
                      aria-label={`Перейти к врачу ${idx + 1}: ${doc.name}`}
                      aria-current={isActive ? 'true' : undefined}
                      className="flex h-4 items-center justify-center px-0.5 focus:outline-none"
                    >
                      <span
                        className={`block h-[4px] rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-5 bg-[#0EA5E9]'
                            : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Subtle Right-Edge Swipe Handle to open "Сохранённые" */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setSavedOpen(true);
              }}
              aria-label="Открыть сохранённые и консультации"
              className="group absolute right-0 top-[36%] z-30 flex h-20 w-5 items-center justify-end pr-1 opacity-55 transition-opacity hover:opacity-100 focus:outline-none"
            >
              <span className="flex h-10 w-1.5 items-center justify-center rounded-full bg-sky-300/70 transition-all group-hover:w-4 group-hover:bg-sky-200">
                <ChevronLeft className="hidden h-3.5 w-3.5 text-[#0284C7] group-hover:block" />
              </span>
            </button>

            {/* Vertical Scroll-Snap Infinite Feed */}
            <div
              ref={feedRef}
              onScroll={handleFeedScroll}
              className="no-scrollbar h-[100dvh] w-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain"
            >
              {loopedDoctors.map(({ doctor, slideKey }) => (
                <DoctorCard
                  key={slideKey}
                  doctor={doctor}
                  liked={likedIds.includes(doctor.id)}
                  bookmarked={bookmarkedIds.includes(doctor.id)}
                  likeBurstKey={likeBursts[doctor.id] || 0}
                  onToggleLike={handleToggleLike}
                  onDoubleTapLike={handleDoubleTapLike}
                  onToggleBookmark={handleToggleBookmark}
                  onOpenDoctorChat={(doc) => setChatDoctor({ doctor: doc })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Toast Notification ("Сохранено") */}
        <AnimatePresence>
          {toastMessage && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => {
                triggerHaptic(8);
                setToastMessage(null);
                setSavedTab('favorites');
                setSavedOpen(true);
              }}
              className="absolute left-1/2 top-[max(48px,calc(env(safe-area-inset-top)+36px))] z-40 -translate-x-1/2 rounded-full border border-sky-200 bg-white/95 px-4 py-1.5 text-[13px] font-semibold text-slate-800 shadow-lg shadow-sky-900/10 backdrop-blur-xl"
            >
              {toastMessage}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Bottom Navigation Bar matching reference: Главная | Чаты | Врачи */}
        <nav
          aria-label="Основная навигация"
          className="absolute inset-x-0 bottom-0 z-30 border-t border-white/80 bg-white/88 px-3 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_30px_rgba(15,23,42,0.05)] backdrop-blur-2xl"
        >
          <div className="grid grid-cols-3 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setSavedOpen(false);
                setChatDoctor(null);
                setMedCardOpen(false);
                setActiveView('home');
              }}
              aria-current={
                activeView === 'home' && !savedOpen ? 'page' : undefined
              }
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1 transition-all ${
                activeView === 'home' && !savedOpen
                  ? 'bg-[#DCEAF7] text-slate-900'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home
                className={`h-5 w-5 ${
                  activeView === 'home' && !savedOpen ? 'fill-slate-800' : ''
                }`}
              />
              <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                Главная
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setSavedOpen(false);
                setChatDoctor(null);
                setMedCardOpen(false);
                setActiveView('agent');
              }}
              aria-current={
                activeView === 'agent' && !savedOpen ? 'page' : undefined
              }
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1 transition-all ${
                activeView === 'agent' && !savedOpen
                  ? 'bg-[#DCEAF7] text-slate-900'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <MessagesSquare
                className={`h-5 w-5 ${
                  activeView === 'agent' && !savedOpen ? 'fill-slate-800' : ''
                }`}
              />
              <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                Чаты
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setSavedOpen(false);
                setChatDoctor(null);
                setMedCardOpen(false);
                setActiveView('gallery');
              }}
              aria-current={
                activeView === 'gallery' && !savedOpen ? 'page' : undefined
              }
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1 transition-all ${
                activeView === 'gallery' && !savedOpen
                  ? 'bg-[#DCEAF7] text-slate-900'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserPlus className="h-5 w-5" />
              <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                Врачи
              </span>
            </button>
          </div>
        </nav>
      </div>

      {/* First Launch Screen (shown once) */}
      <IntroOverlay
        visible={introHydrated && !introSeen}
        onDismiss={() => setIntroSeen(true)}
      />

      {/* 1-on-1 Doctor Chat Modal -> leads to Order Consultation */}
      <DoctorChatModal
        doctor={chatDoctor?.doctor ?? null}
        initialComplaint={chatDoctor?.complaint}
        onClose={() => setChatDoctor(null)}
        onOrderConsultation={(doc) => {
          setChatDoctor(null);
          setConsultationDoctor(doc);
        }}
      />

      {/* Consultation Bottom Sheet with No-Show Prevention */}
      <ConsultationSheet
        doctor={consultationDoctor}
        onClose={() => setConsultationDoctor(null)}
        onConfirmBooking={handleConfirmBooking}
        onOpenConsultations={() => {
          setSavedTab('consultations');
          setSavedOpen(true);
        }}
      />

      {/* Saved & Consultations Screen */}
      <SavedDrawer
        open={savedOpen}
        activeTab={savedTab}
        onTabChange={setSavedTab}
        onClose={() => setSavedOpen(false)}
        doctors={DOCTORS}
        likedIds={likedIds}
        bookmarkedIds={bookmarkedIds}
        bookings={bookings}
        onSelectDoctorFromList={(docId) => {
          const idx = DOCTORS.findIndex((d) => d.id === docId);
          setSavedOpen(false);
          if (idx !== -1) {
            scrollToDoctorIndex(idx, false);
          }
        }}
        onOpenDoctorChat={(doc) => {
          setSavedOpen(false);
          setChatDoctor({ doctor: doc });
        }}
        onRemoveBookmark={(docId) =>
          setBookmarkedIds((prev) => prev.filter((id) => id !== docId))
        }
        onRemoveLike={(docId) =>
          setLikedIds((prev) => prev.filter((id) => id !== docId))
        }
      />

      {/* MedCard Modal */}
      <MedCardModal
        open={medCardOpen}
        onClose={() => setMedCardOpen(false)}
        bookings={bookings}
      />
    </main>
  );
}
