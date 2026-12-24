import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  Smartphone,
  Link2,
  SlidersHorizontal,
  ArrowUpRight,
  FileText,
  Mail,
  Copy,
  Check,
} from 'lucide-react';
import { APP_BASE_URL, WrappedData } from '../types/wrapped';
import { BarcodeSvg } from './PassportMarks';
import { QrCodeBadge } from './QrCodeBadge';
import { UvInkNote } from './UvInk';

interface SummaryShareSlideProps {
  data: WrappedData;
  onExportPng: () => void;
  onExportStory: () => void;
  onCopyLink: () => void;
  onCopyEmail: () => void;
  onOpenCustomize: () => void;
  exporting: boolean;
  exportingStory: boolean;
  highContrast?: boolean;
  globalUv?: boolean;
}

export const SummaryShareSlide: React.FC<SummaryShareSlideProps> = ({
  data,
  onExportPng,
  onExportStory,
  onCopyLink,
  onCopyEmail,
  onOpenCustomize,
  exporting,
  exportingStory,
  highContrast = false,
  globalUv = false,
}) => {
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = () => {
    onCopyEmail();
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 1600);
  };

  const highlights = [
    { label: 'GitHub Projects', value: String(data.projectsCount), note: 'AI/ML, Full-Stack & Security' },
    { label: 'Internships', value: String(data.internshipsCount), note: 'Labmentix · Demerg · JYESTA · 10/20' },
    { label: 'Smart Tire Acc.', value: `${data.bestAccuracyPct}%`, note: 'PyTorch CNN + RNN + ANN' },
    { label: 'Tread-Depth Error', value: `${data.treadErrorMm} mm`, note: `${data.datasetImages}-image PoC dataset` },
    { label: 'Technical Skills', value: `${data.skillsCount}+`, note: 'Python, RAG, React, Docker' },
    { label: 'Degree', value: 'B.E. CSE', note: 'Agnel Inst. (2023–2026 · In progress)' },
  ];

  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-5 gap-5">
      {/* Exportable Passport Spread Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full max-w-[990px] rounded-[20px] p-2 sm:p-3 ${
          highContrast ? 'bg-[#0f172a] border border-white/25' : 'leather-surface border border-[#ebe2cf]/16'
        } shadow-[0_32px_70px_rgba(4,16,8,0.52)]`}
      >
        <div
          className={`relative grid grid-cols-1 md:grid-cols-2 rounded-[13px] overflow-hidden ${
            highContrast ? 'bg-white text-[#0f172a]' : 'paper-surface text-[#14213d]'
          }`}
        >
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 z-10"
            style={{
              background: highContrast
                ? 'none'
                : 'linear-gradient(90deg, transparent 0%, rgba(28,24,18,0.06) 35%, rgba(16,13,10,0.16) 50%, rgba(28,24,18,0.05) 65%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className={`hidden md:block pointer-events-none absolute inset-y-0 left-1/2 w-px z-10 ${
              highContrast ? 'bg-slate-200' : 'bg-[#2c261c]/18'
            }`}
          />

          {/* LEFT PAGE: Identity + Direct Contact Stamp + Scannable QR Code */}
          <div
            className={`relative p-6 sm:p-8 flex flex-col justify-between gap-5 border-b md:border-b-0 ${
              highContrast ? 'border-slate-200' : 'border-[#d6cebc]'
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e6574]">
                  AI STUDIO · WRAPPED {data.year}
                </span>
                <UvInkNote active={globalUv} tone="green" className="text-[9px]">
                  · OPEN FOR ROLES
                </UvInkNote>
              </div>
              <h2 className="mt-1.5 font-display text-3xl sm:text-[42px] font-bold tracking-tight leading-[0.98] text-[#14213d]">
                Builder Passport.
              </h2>
              <p className="mt-2 text-xs sm:text-[13px] font-medium text-[#464e5f]">
                {data.builderName.toUpperCase()} · {data.roleTitle}
              </p>
            </div>

            {/* Direct Contact Stamp Block */}
            <div className="rounded-xl border-2 border-[#1f5c35]/75 p-3.5 sm:p-4 space-y-2.5 bg-[#1f5c35]/[0.03]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9.5px] font-semibold tracking-[0.16em] text-[#1f5c35]">
                  DIRECT CONTACT · OPEN FOR ROLES
                </span>
                <span className="font-mono text-[9.5px] text-[#5e6574]">{data.homeBase}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${data.email}`}
                  className="inline-flex items-center gap-1.5 font-mono text-[11.5px] sm:text-xs font-semibold text-[#14213d] hover:text-[#1f5c35] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#1f5c35]" />
                  <span>{data.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1f5c35] hover:bg-[#184b2a] text-[#f5f1e6] text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {emailCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{emailCopied ? 'Copied' : 'Copy email'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-dashed border-[#1f5c35]/25 text-[11px] font-mono">
                <a
                  href={data.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#14213d] hover:text-[#b9382c] transition-colors"
                >
                  <span>GitHub {data.handle}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href={`${APP_BASE_URL}assets/aistudio/Dweepan_Gain_ATS_Optimized_Resume__1__fe94616c.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#23478a] hover:text-[#14213d] transition-colors"
                >
                  <FileText className="w-3 h-3" />
                  <span>Resume PDF</span>
                </a>
              </div>
            </div>

            {/* Barcode + Real Scannable QR Code */}
            <div className="flex items-end justify-between gap-4 pt-1">
              <div className="flex-1 min-w-0 space-y-1.5">
                <span className="block font-mono text-[9.5px] text-[#5e6574] tabular-nums">
                  {data.passportNo} · {data.primaryStack}
                </span>
                <BarcodeSvg
                  seed={`${data.builderName}-${data.passportNo}`}
                  className="w-full max-w-[215px] h-9 text-[#14213d]"
                />
              </div>

              <div className="flex flex-col items-center gap-1 shrink-0">
                <QrCodeBadge value={data.githubUrl} size={86} />
                <span className="font-mono text-[8.5px] tracking-[0.12em] text-[#5e6574]">
                  SCAN GITHUB
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT PAGE: Resume & GitHub Highlights */}
          <div className="relative p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#5e6574]">
              <span>RESUME &amp; GITHUB SUMMARY</span>
              <span className="tabular-nums">FY {data.year}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-4">
              {highlights.map((item) => (
                <div key={item.label} className="border-b border-[#dad2c1] pb-2.5">
                  <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#5e6574]">
                    {item.label.toUpperCase()}
                  </span>
                  <p className="mt-1 font-display text-2xl sm:text-[26px] font-bold tracking-tight leading-none text-[#14213d] tabular-nums">
                    {item.value}
                  </p>
                  <span className="block mt-1 text-[11px] text-[#5c6475]">{item.note}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="inline-flex flex-col items-center justify-center px-3.5 py-2 rounded-lg border-2 border-[#b9382c] text-[#b9382c] -rotate-2">
                <span className="font-mono text-[8.5px] font-semibold tracking-[0.16em]">
                  VERIFIED {data.year}
                </span>
                <span className="font-display text-sm font-bold leading-tight">
                  {data.archetype}
                </span>
              </div>

              <div className="inline-flex flex-col items-center justify-center px-3.5 py-2 rounded-lg border-2 border-[#23478a] text-[#23478a] rotate-1">
                <span className="font-mono text-[8.5px] font-semibold tracking-[0.14em]">
                  PORTFOLIO
                </span>
                <span className="font-display text-sm font-bold leading-tight tabular-nums">
                  {data.projectsCount} Repos · {data.internshipsCount} Roles
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Action Bar: Landscape PNG + 9:16 Story PNG + Copy Link + Customize */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onExportPng}
          disabled={exporting}
          className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-full bg-[#ebe2cf] hover:bg-white text-[#14213d] text-xs sm:text-[13px] font-semibold shadow-[0_10px_28px_rgba(6,20,11,0.34)] transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? 'Exporting…' : 'Export PNG (16:10)'}</span>
        </button>

        <button
          type="button"
          onClick={onExportStory}
          disabled={exportingStory}
          className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-full bg-[#c93b2b] hover:bg-[#b23223] text-[#f8f5ee] text-xs sm:text-[13px] font-semibold shadow-[0_10px_28px_rgba(6,20,11,0.34)] transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4" />
          <span>{exportingStory ? 'Rendering…' : 'Story PNG (9:16)'}</span>
        </button>

        <button
          type="button"
          onClick={onCopyLink}
          className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-full bg-[#0d2d19]/60 hover:bg-[#0d2d19]/85 border border-[#e7f0e6]/22 text-[#f5f1e6] text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <Link2 className="w-4 h-4" />
          <span>Copy link</span>
        </button>

        <button
          type="button"
          onClick={onOpenCustomize}
          className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-full bg-[#0d2d19]/60 hover:bg-[#0d2d19]/85 border border-[#e7f0e6]/22 text-[#f5f1e6] text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Customize</span>
        </button>
      </div>
    </div>
  );
};
