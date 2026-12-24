import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Share2,
  Link2,
  Download,
  Smartphone,
  Check,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Contrast,
  Flashlight,
} from 'lucide-react';
import { SLIDE_TITLES } from '../types/wrapped';

interface TopBarProps {
  currentSlide: number;
  totalSlides: number;
  onBack: () => void;
  onSelectSlide: (index: number) => void;
  onCopyLink: () => void;
  onExportPng: () => void;
  onExportStory: () => void;
  onOpenCustomize: () => void;
  exporting: boolean;
  exportingStory: boolean;
  muted: boolean;
  onToggleMute: () => void;
  highContrast: boolean;
  onToggleContrast: () => void;
  globalUv: boolean;
  onToggleUv: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentSlide,
  totalSlides,
  onBack,
  onSelectSlide,
  onCopyLink,
  onExportPng,
  onExportStory,
  onOpenCustomize,
  exporting,
  exportingStory,
  muted,
  onToggleMute,
  highContrast,
  onToggleContrast,
  globalUv,
  onToggleUv,
}) => {
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShareOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleCopy = () => {
    onCopyLink();
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setShareOpen(false);
    }, 900);
  };

  return (
    <header className="relative z-40 w-full px-4 sm:px-10 pt-4 sm:pt-7 pb-2 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Minimal Back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label={currentSlide === 0 ? 'Customize passport' : 'Previous slide'}
        className="group inline-flex items-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-3.5 rounded-full bg-[#0d2d19]/65 hover:bg-[#0d2d19]/88 text-[#f5f1e6] border border-[#e7f0e6]/22 backdrop-blur-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ebe2cf] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
        <span className="hidden sm:inline text-[13px] font-medium tracking-tight">Back</span>
      </button>

      {/* Center: Floating progress indicator */}
      <nav
        aria-label="Passport slides"
        className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-[#0d2d19]/65 border border-[#e7f0e6]/22 backdrop-blur-sm"
      >
        {Array.from({ length: totalSlides }).map((_, idx) => {
          const isActive = idx === currentSlide;
          const isVisited = idx < currentSlide;
          return (
            <button
              key={SLIDE_TITLES[idx]}
              type="button"
              onClick={() => onSelectSlide(idx)}
              aria-label={`Go to ${SLIDE_TITLES[idx]}`}
              aria-current={isActive ? 'step' : undefined}
              title={SLIDE_TITLES[idx]}
              className="group py-1.5 px-0.5 flex items-center cursor-pointer focus-visible:outline-none"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-5 sm:w-8 bg-[#ebe2cf]'
                    : isVisited
                      ? 'w-2 sm:w-3 bg-[#ebe2cf]/60 group-hover:bg-[#ebe2cf]/90'
                      : 'w-1.5 sm:w-2 bg-[#e7f0e6]/28 group-hover:bg-[#e7f0e6]/55'
                }`}
              />
            </button>
          );
        })}
        <span className="hidden md:inline-block pl-2 pr-0.5 font-mono text-[11px] text-[#ebe2cf]/80 tabular-nums whitespace-nowrap">
          {String(currentSlide + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
        </span>
      </nav>

      {/* Right: Mute + High-Contrast + Share button */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute paper and stamp sounds' : 'Mute sounds'}
          title={muted ? 'Sound off' : 'Sound on'}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#0d2d19]/65 hover:bg-[#0d2d19]/90 text-[#f5f1e6] border border-[#e7f0e6]/22 backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ebe2cf] cursor-pointer shrink-0"
        >
          {muted ? <VolumeX className="w-4 h-4 opacity-75" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onToggleUv}
          aria-label={globalUv ? 'Turn off UV blacklight hints' : 'Turn on UV blacklight hints'}
          aria-pressed={globalUv}
          title={globalUv ? 'UV ink on' : 'Reveal hidden UV ink'}
          className={`w-10 h-10 rounded-full flex items-center justify-center border backdrop-blur-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38e4ff] cursor-pointer shrink-0 ${
            globalUv
              ? 'bg-[#07152e] text-[#38e4ff] border-[#38e4ff] shadow-[0_0_16px_rgba(56,228,255,0.45)]'
              : 'bg-[#0d2d19]/65 hover:bg-[#0d2d19]/90 text-[#f5f1e6] border-[#e7f0e6]/22'
          }`}
        >
          <Flashlight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleContrast}
          aria-label={highContrast ? 'Disable high-contrast scan mode' : 'Enable high-contrast scan mode'}
          aria-pressed={highContrast}
          title={highContrast ? 'High-contrast scan mode on' : 'High-contrast scan mode'}
          className={`w-10 h-10 rounded-full flex items-center justify-center border backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ebe2cf] cursor-pointer shrink-0 ${
            highContrast
              ? 'bg-[#ebe2cf] text-[#0f172a] border-white'
              : 'bg-[#0d2d19]/65 hover:bg-[#0d2d19]/90 text-[#f5f1e6] border-[#e7f0e6]/22'
          }`}
        >
          <Contrast className="w-4 h-4" />
        </button>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShareOpen((prev) => !prev)}
            aria-expanded={shareOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 sm:gap-2 h-10 px-3.5 sm:px-4 rounded-full bg-[#ebe2cf] hover:bg-white text-[#14213d] transition-all duration-150 shadow-[0_6px_20px_rgba(6,20,11,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[13px] font-semibold tracking-tight">Share</span>
          </button>

          {shareOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2.5 w-56 rounded-xl bg-[#f7f3e8] text-[#14213d] border border-[#14213d]/12 shadow-[0_18px_40px_rgba(6,20,11,0.42)] p-1.5 z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={handleCopy}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-medium hover:bg-[#14213d]/6 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#1f5c35]" />
                ) : (
                  <Link2 className="w-3.5 h-3.5 text-[#495163]" />
                )}
                <span>{copied ? 'Link copied' : 'Copy share link'}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onExportPng();
                }}
                disabled={exporting}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-medium hover:bg-[#14213d]/6 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#495163]" />
                <span>{exporting ? 'Rendering PNG…' : 'Export PNG (16:10)'}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onExportStory();
                }}
                disabled={exportingStory}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-medium hover:bg-[#14213d]/6 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#c93b2b]" />
                <span>{exportingStory ? 'Rendering Story…' : 'Export Story PNG (9:16)'}</span>
              </button>
              <div className="my-1 h-px bg-[#14213d]/10" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onOpenCustomize();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-medium hover:bg-[#14213d]/6 transition-colors cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#495163]" />
                <span>Customize passport</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
