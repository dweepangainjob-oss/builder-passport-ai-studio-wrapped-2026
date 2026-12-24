import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import {
  WrappedData,
  DEFAULT_WRAPPED_DATA,
  DEFAULT_PORTRAIT_URL,
  SLIDE_TITLES,
  STORAGE_KEY_DATA,
  STORAGE_KEY_MUTE,
  STORAGE_KEY_CONTRAST,
} from './types/wrapped';
import { CuttingMat } from './components/CuttingMat';
import { TopBar } from './components/TopBar';
import { HeroPassport } from './components/HeroPassport';
import { VisaStampPage } from './components/VisaStampPage';
import { UvSecuritySlide } from './components/UvSecuritySlide';
import { BoardingPassSlide } from './components/BoardingPassSlide';
import { EducationSlide } from './components/EducationSlide';
import { SkillsSlide } from './components/SkillsSlide';
import { ProjectsSlide } from './components/ProjectsSlide';
import { StickerMatSlide } from './components/StickerMatSlide';
import { SummaryShareSlide } from './components/SummaryShareSlide';
import { UvSectionScanner } from './components/UvSectionScanner';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { exportPassportCardPng, exportStoryCardPng } from './utils/exportCard';
import { playPaperFlip, playStampThud, playCardSnap } from './utils/sounds';

const TOTAL_SLIDES = SLIDE_TITLES.length;

function loadInitialData(): WrappedData {
  try {
    const params = new URLSearchParams(window.location.search);
    const savedRaw = localStorage.getItem(STORAGE_KEY_DATA);
    const saved = savedRaw ? (JSON.parse(savedRaw) as Partial<WrappedData>) : {};
    const merged: WrappedData = { ...DEFAULT_WRAPPED_DATA, ...saved };
    if (!merged.photoDataUrl) {
      merged.photoDataUrl = DEFAULT_PORTRAIT_URL;
    }

    const pName = params.get('name');
    if (pName) merged.builderName = pName.slice(0, 28);
    const pHandle = params.get('handle');
    if (pHandle) merged.handle = pHandle.slice(0, 24);
    const pRepos = Number(params.get('repos'));
    if (pRepos > 0) merged.projectsCount = Math.round(pRepos);
    const pRoles = Number(params.get('roles'));
    if (pRoles >= 0 && params.has('roles')) merged.internshipsCount = Math.round(pRoles);
    const pAcc = Number(params.get('acc'));
    if (pAcc > 0 && pAcc <= 100) merged.bestAccuracyPct = Number(pAcc.toFixed(1));

    return merged;
  } catch {
    return DEFAULT_WRAPPED_DATA;
  }
}

export default function App() {
  const [data, setData] = useState<WrappedData>(loadInitialData);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isOpening, setIsOpening] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingStory, setExportingStory] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_MUTE) === 'true';
    } catch {
      return false;
    }
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_CONTRAST) === 'true';
    } catch {
      return false;
    }
  });
  // UV torch must stay off until user explicitly clicks "Reveal hidden UV ink"
  const [globalUv, setGlobalUv] = useState<boolean>(false);
  const [sectionUvLocked, setSectionUvLocked] = useState<boolean>(false);

  const openTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2200);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_MUTE, String(next));
      } catch {
        // ignore
      }
      if (!next) playCardSnap(false);
      return next;
    });
  }, []);

  const toggleContrast = useCallback(() => {
    setHighContrast((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_CONTRAST, String(next));
      } catch {
        // ignore
      }
      playCardSnap(muted);
      showToast(next ? 'High-contrast scan mode on' : 'Classic mat mode on');
      return next;
    });
  }, [muted, showToast]);

  const toggleGlobalUv = useCallback(() => {
    setGlobalUv((prev) => {
      const next = !prev;
      if (!next) setSectionUvLocked(false);
      playCardSnap(muted);
      showToast(next ? '365nm UV torch active — hover any section' : 'UV torch off');
      return next;
    });
  }, [muted, showToast]);

  const toggleSectionUvLock = useCallback(() => {
    setSectionUvLocked((prev) => !prev);
    playCardSnap(muted);
  }, [muted]);

  const handleSaveData = useCallback(
    (next: WrappedData) => {
      setData(next);
      try {
        localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(next));
      } catch {
        // ignore
      }
      showToast('Passport updated');
    },
    [showToast],
  );

  const handleUpdatePhoto = useCallback(
    (photoDataUrl: string | undefined) => {
      const resolvedUrl = photoDataUrl || DEFAULT_PORTRAIT_URL;
      setData((prev) => {
        const next = { ...prev, photoDataUrl: resolvedUrl };
        try {
          localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(next));
        } catch {
          showToast('Image too large to save locally');
        }
        return next;
      });
      showToast(
        photoDataUrl && photoDataUrl !== DEFAULT_PORTRAIT_URL
          ? 'Portrait updated'
          : 'Default portrait restored',
      );
    },
    [showToast],
  );

  const handleStampSound = useCallback(() => {
    playStampThud(muted);
  }, [muted]);

  const handleSnapSound = useCallback(() => {
    playCardSnap(muted);
  }, [muted]);

  const openFromCover = useCallback(() => {
    if (isOpening || currentSlide !== 0) return;
    playPaperFlip(muted);
    setIsOpening(true);
    setDirection(1);
    openTimerRef.current = window.setTimeout(() => {
      setCurrentSlide(1);
      setIsOpening(false);
    }, 640);
  }, [isOpening, currentSlide, muted]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const goToSlide = useCallback(
    (nextIdx: number) => {
      if (isOpening) return;
      const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIdx));
      if (clamped === currentSlide) return;
      if (currentSlide === 0 && clamped === 1) {
        openFromCover();
        return;
      }
      playPaperFlip(muted);
      setDirection(clamped > currentSlide ? 1 : -1);
      setCurrentSlide(clamped);
    },
    [currentSlide, isOpening, openFromCover, muted],
  );

  const handleNext = useCallback(() => {
    if (currentSlide === 0) {
      openFromCover();
    } else if (currentSlide < TOTAL_SLIDES - 1) {
      playPaperFlip(muted);
      setDirection(1);
      setCurrentSlide((s) => s + 1);
    } else {
      playPaperFlip(muted);
      setDirection(-1);
      setCurrentSlide(0);
    }
  }, [currentSlide, openFromCover, muted]);

  const handlePrev = useCallback(() => {
    if (isOpening) return;
    if (currentSlide > 0) {
      playPaperFlip(muted);
      setDirection(-1);
      setCurrentSlide((s) => s - 1);
    } else {
      setDrawerOpen(true);
    }
  }, [currentSlide, isOpening, muted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (currentSlide > 0) {
          e.preventDefault();
          handlePrev();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, handleNext, handlePrev, currentSlide]);

  const copyText = useCallback(async (text: string, successLabel: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      showToast(successLabel);
    } catch {
      showToast('Unable to copy');
    }
  }, [showToast]);

  const handleCopyLink = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('name', data.builderName);
    url.searchParams.set('handle', data.handle);
    url.searchParams.set('repos', String(data.projectsCount));
    url.searchParams.set('roles', String(data.internshipsCount));
    url.searchParams.set('acc', String(data.bestAccuracyPct));
    copyText(url.toString(), 'Share link copied');
  }, [data, copyText]);

  const handleCopyEmail = useCallback(() => {
    playCardSnap(muted);
    copyText(data.email, 'Email copied');
  }, [data.email, copyText, muted]);

  const handleExportPng = useCallback(async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportPassportCardPng(data);
      playCardSnap(muted);
      showToast('PNG card exported (16:10)');
    } catch {
      showToast('Export failed — try again');
    } finally {
      setExporting(false);
    }
  }, [data, exporting, showToast, muted]);

  const handleExportStory = useCallback(async () => {
    if (exportingStory) return;
    setExportingStory(true);
    try {
      await exportStoryCardPng(data);
      playCardSnap(muted);
      showToast('Story PNG exported (9:16)');
    } catch {
      showToast('Story export failed — try again');
    } finally {
      setExportingStory(false);
    }
  }, [data, exportingStory, showToast, muted]);

  // Disable horizontal swipe on UV Security (index 2) & Sticker Mat (index 7) so drag/sweep works smoothly
  const onTouchStart = (e: React.TouchEvent) => {
    if (currentSlide === 2 || currentSlide === 7 || drawerOpen) return;
    touchStartXRef.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (currentSlide === 2 || currentSlide === 7 || drawerOpen || touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (dx < -55) handleNext();
    else if (dx > 55 && currentSlide > 0) handlePrev();
  };

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? 44 : -44,
      scale: 0.985,
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -38 : 38,
      scale: 0.985,
    }),
  };

  return (
    <CuttingMat highContrast={highContrast} uvBackdrop={currentSlide === 2 && globalUv} globalUv={globalUv}>
      {/* Unified UV-365nm flashlight scanner across all standard passport slides */}
      <UvSectionScanner
        active={globalUv && currentSlide !== 2 && currentSlide !== 7}
        locked={sectionUvLocked}
        onToggleLock={toggleSectionUvLock}
        slideIndex={currentSlide}
        data={data}
      />

      <TopBar
        currentSlide={currentSlide}
        totalSlides={TOTAL_SLIDES}
        onBack={handlePrev}
        onSelectSlide={goToSlide}
        onCopyLink={handleCopyLink}
        onExportPng={handleExportPng}
        onExportStory={handleExportStory}
        onOpenCustomize={() => setDrawerOpen(true)}
        exporting={exporting}
        exportingStory={exportingStory}
        muted={muted}
        onToggleMute={toggleMute}
        highContrast={highContrast}
        onToggleContrast={toggleContrast}
        globalUv={globalUv}
        onToggleUv={toggleGlobalUv}
      />

      <main
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative flex-1 flex flex-col w-full min-h-[calc(100vh-110px)] justify-center pb-14 sm:pb-10"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full flex-1 flex flex-col justify-center"
          >
            {currentSlide === 0 && (
              <HeroPassport
                data={data}
                isOpening={isOpening}
                onOpen={openFromCover}
                onEditName={() => setDrawerOpen(true)}
                globalUv={globalUv}
              />
            )}
            {currentSlide === 1 && (
              <VisaStampPage
                data={data}
                onStampSound={handleStampSound}
                highContrast={highContrast}
                globalUv={globalUv}
              />
            )}
            {currentSlide === 2 && (
              <UvSecuritySlide
                data={data}
                onUpdatePhoto={handleUpdatePhoto}
                onSnapSound={handleSnapSound}
                highContrast={highContrast}
                globalUv={globalUv}
                onToggleUv={toggleGlobalUv}
              />
            )}
            {currentSlide === 3 && (
              <BoardingPassSlide
                data={data}
                onSnapSound={handleSnapSound}
                highContrast={highContrast}
                globalUv={globalUv}
              />
            )}
            {currentSlide === 4 && (
              <EducationSlide
                data={data}
                highContrast={highContrast}
                globalUv={globalUv}
              />
            )}
            {currentSlide === 5 && (
              <SkillsSlide data={data} highContrast={highContrast} globalUv={globalUv} />
            )}
            {currentSlide === 6 && (
              <ProjectsSlide data={data} highContrast={highContrast} globalUv={globalUv} />
            )}
            {currentSlide === 7 && (
              <StickerMatSlide
                data={data}
                onSnapSound={handleSnapSound}
                globalUv={globalUv}
                onToggleUv={toggleGlobalUv}
              />
            )}
            {currentSlide === 8 && (
              <SummaryShareSlide
                data={data}
                onExportPng={handleExportPng}
                onExportStory={handleExportStory}
                onCopyLink={handleCopyLink}
                onCopyEmail={handleCopyEmail}
                onOpenCustomize={() => setDrawerOpen(true)}
                exporting={exporting}
                exportingStory={exportingStory}
                highContrast={highContrast}
                globalUv={globalUv}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {currentSlide > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="hidden md:flex fixed left-5 lg:left-7 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full items-center justify-center bg-[#0d2d19]/60 hover:bg-[#ebe2cf] text-[#ebe2cf] hover:text-[#14213d] border border-[#e7f0e6]/24 backdrop-blur-sm shadow-[0_10px_28px_rgba(4,16,8,0.34)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleNext}
          aria-label={currentSlide === TOTAL_SLIDES - 1 ? 'Back to cover' : 'Next slide'}
          className="fixed right-3 sm:right-5 lg:right-7 bottom-5 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-[#ebe2cf]/95 hover:bg-white text-[#14213d] border border-white/40 shadow-[0_12px_30px_rgba(4,16,8,0.42)] transition-all duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </main>

      <CustomizeDrawer
        open={drawerOpen}
        data={data}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveData}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#f7f3e8] text-[#14213d] text-xs font-semibold shadow-[0_12px_32px_rgba(4,16,8,0.42)] whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </CuttingMat>
  );
}
