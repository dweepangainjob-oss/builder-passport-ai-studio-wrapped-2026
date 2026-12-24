import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, ChevronDown } from 'lucide-react';
import { WrappedData } from '../types/wrapped';
import { BarcodeSvg } from './PassportMarks';
import { UvInkNote } from './UvInk';

interface BoardingPassSlideProps {
  data: WrappedData;
  onSnapSound?: () => void;
  highContrast?: boolean;
  globalUv?: boolean;
}

export const BoardingPassSlide: React.FC<BoardingPassSlideProps> = ({
  data,
  onSnapSound,
  highContrast = false,
  globalUv = false,
}) => {
  const [torn, setTorn] = useState(false);
  const [expandedIdx, setExpandedIdx] = useState<number>(0);

  const toggleStub = () => {
    setTorn((t) => !t);
    onSnapSound?.();
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-5">
      <div className="w-full max-w-[1000px] flex flex-col lg:flex-row items-stretch justify-center gap-6 lg:gap-7">
        {/* === LEFT / MAIN: Career Boarding Pass + Expandable Internship Timeline === */}
        <motion.div
          initial={{ opacity: 0, x: -32, rotate: -1.2 }}
          animate={{ opacity: 1, x: 0, rotate: highContrast ? 0 : -0.4 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col sm:flex-row flex-1 rounded-2xl shadow-[0_28px_60px_rgba(4,16,8,0.48)] overflow-visible"
        >
          {/* Main Ticket Body */}
          <div
            className={`flex-1 ${
              highContrast ? 'bg-white text-[#0f172a]' : 'bg-[#f8f5ee] text-[#14213d]'
            } rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none overflow-hidden flex flex-col`}
          >
            <div className="bg-[#c93b2b] text-[#f8f5ee] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
                  Career Pass
                </span>
                <span aria-hidden="true" className="text-[#f8f5ee]/45">
                  ·
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] opacity-95 truncate">
                  {data.handle.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <UvInkNote active={globalUv} tone="cyan" className="hidden sm:inline text-[9px]">
                  4-ROLE TRACK · VERIFIED
                </UvInkNote>
                <span className="font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0">
                  2022–{data.year}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1">
              {/* Route Header */}
              <div className="flex items-center justify-between gap-3 border-b border-dashed border-[#cbc3b2] pb-4">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                    ORIGIN
                  </span>
                  <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-none mt-1">
                    DIP
                  </p>
                  <p className="font-mono text-[10px] text-[#5e6574] mt-1">Panaji · 2021</p>
                </div>

                <div className="flex-1 flex flex-col items-center px-1 sm:px-2">
                  <div className="w-full flex items-center gap-1.5 sm:gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c93b2b]" />
                    <div className="flex-1 border-t border-dashed border-[#9da3ae]" />
                    <span className="font-mono text-[9.5px] sm:text-[10px] text-[#c93b2b] font-semibold whitespace-nowrap tabular-nums">
                      {data.internshipsCount} ROLES
                    </span>
                    <div className="flex-1 border-t border-dashed border-[#9da3ae]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#14213d]" />
                  </div>
                  <span className="font-mono text-[9.5px] sm:text-[10px] text-[#5e6574] mt-1 text-center">
                    {data.projectsCount} shipped GitHub builds
                  </span>
                </div>

                <div className="text-right">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                    DESTINATION
                  </span>
                  <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-none mt-1">
                    B.E.
                  </p>
                  <p className="font-mono text-[10px] text-[#5e6574] mt-1">Agnel · 2026</p>
                </div>
              </div>

              {/* Expandable Internship Timeline with full resume bullets */}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                    INTERNSHIP TIMELINE · TAP TO EXPAND
                  </span>
                  <span className="font-mono text-[10px] text-[#5e6574] tabular-nums">
                    {data.experiences.length} verified
                  </span>
                </div>

                <div className="divide-y divide-dashed divide-[#d4ccba] border-t border-b border-dashed border-[#d4ccba]">
                  {data.experiences.map((exp, idx) => {
                    const isOpen = expandedIdx === idx;
                    return (
                      <div key={`${exp.company}-${exp.period}`} className="py-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedIdx(isOpen ? -1 : idx);
                            onSnapSound?.();
                          }}
                          aria-expanded={isOpen}
                          className="w-full py-1.5 text-left flex items-center justify-between gap-2 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213d]/25 rounded-md px-1 -mx-1"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-[13px] font-bold text-[#14213d] leading-snug">
                              {exp.role}{' '}
                              <span className="font-normal text-[#555d6e]">· {exp.company}</span>
                            </p>
                            <p className="font-mono text-[10px] text-[#666d7c] tabular-nums mt-0.5">
                              {exp.period} · {exp.location}
                            </p>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#666d7c] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#c93b2b]' : 'group-hover:text-[#14213d]'
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.ul
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden pl-4 pr-1 space-y-1.5 pb-2 pt-1"
                            >
                              {exp.bullets.map((b, bIdx) => (
                                <li
                                  key={bIdx}
                                  className="text-[12px] text-[#3f4757] leading-relaxed list-disc marker:text-[#c93b2b]"
                                >
                                  {b}
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Perforated Divider Line */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col justify-between items-center relative w-0 z-20"
          >
            <div className="w-5 h-5 -mt-2.5 rounded-full bg-[#1a502e]" />
            <div className="flex-1 border-l-2 border-dashed border-[#c7bfae]" />
            <div className="w-5 h-5 -mb-2.5 rounded-full bg-[#1a502e]" />
          </div>

          {/* Detachable Right Stub */}
          <motion.button
            type="button"
            onClick={toggleStub}
            aria-label={torn ? 'Reattach boarding stub' : 'Tear off boarding stub'}
            animate={torn ? { x: 16, y: 10, rotate: 4 } : { x: 0, y: 0, rotate: 0 }}
            whileHover={torn ? { y: 6 } : { x: 4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={`sm:w-[186px] ${
              highContrast ? 'bg-slate-50 text-[#0f172a]' : 'bg-[#f4efe3] text-[#14213d]'
            } rounded-b-2xl sm:rounded-r-2xl sm:rounded-bl-none overflow-hidden flex flex-col text-left cursor-pointer shadow-[inset_1px_0_0_rgba(20,33,61,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ebe2cf]`}
          >
            <div className="bg-[#c93b2b] px-5 py-3.5 text-[#f8f5ee] flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.14em] font-semibold">
                STUB · {data.projectsCount}
              </span>
              <Scissors className="w-3.5 h-3.5 opacity-85" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#5e6574]">
                  SMART TIRE ML
                </span>
                <p className="font-display text-3xl font-bold tracking-tight tabular-nums leading-none mt-1">
                  {data.bestAccuracyPct}%
                </p>
                <span className="font-mono text-[10px] text-[#555d6e] block mt-1.5 tabular-nums">
                  {data.treadErrorMm} mm tread error
                </span>
              </div>

              <div className="space-y-2 border-t border-dashed border-[#c9c1b0] pt-3">
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-[#5e6574]">DATASET</span>
                  <span className="font-semibold tabular-nums">{data.datasetImages} IMG</span>
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-[#5e6574]">ROLES</span>
                  <span className="font-semibold tabular-nums">{data.internshipsCount}</span>
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-[#5e6574]">BASE</span>
                  <span className="font-semibold">{data.homeBase}</span>
                </div>
              </div>

              <div>
                <BarcodeSvg
                  seed={`${data.passportNo}-stub`}
                  className="w-full h-9 text-[#14213d]"
                />
                <span className="block mt-1 font-mono text-[9px] text-center text-[#5e6574] tracking-[0.12em]">
                  {torn ? 'Tap to reattach' : 'Tap to tear stub'}
                </span>
              </div>
            </div>
          </motion.button>
        </motion.div>

        {/* === RIGHT: Technical Stack Receipt === */}
        <motion.aside
          initial={{ opacity: 0, y: 28, rotate: 1.2 }}
          animate={{ opacity: 1, y: 0, rotate: highContrast ? 0 : 0.6 }}
          transition={{ duration: 0.52, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className={`relative lg:w-[278px] ${
            highContrast ? 'bg-white text-[#0f172a]' : 'bg-[#f7f3e8] text-[#14213d]'
          } rounded-t-xl shadow-[0_26px_54px_rgba(4,16,8,0.44)] flex flex-col overflow-visible`}
        >
          <div className="p-5 sm:p-6 flex flex-col flex-1">
            <div className="text-center border-b border-dashed border-[#b9b09f] pb-3.5">
              <p className="font-display text-lg font-bold tracking-tight">Tech Stack Receipt</p>
              <p className="font-mono text-[10px] text-[#5e6574] mt-0.5 tabular-nums">
                {data.handle} · {data.year}
              </p>
            </div>

            <div className="py-4 space-y-3 border-b border-dashed border-[#b9b09f]">
              <span className="block font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                COVERAGE ACROSS {data.projectsCount} REPOS
              </span>
              {data.stackUsage.map((item, i) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium truncate">{item.name}</span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#14213d]">
                      {item.count}/{data.projectsCount}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#e3dccb] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min(100, Math.round((item.count / Math.max(data.projectsCount, 1)) * 100))}%`,
                      }}
                      transition={{ duration: 0.5, delay: 0.25 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${i === 0 ? 'bg-[#c93b2b]' : 'bg-[#14213d]'}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="py-3.5 space-y-1.5 font-mono text-[10.5px] border-b border-dashed border-[#b9b09f]">
              <div className="flex justify-between gap-2">
                <span className="text-[#5e6574]">Diploma CSE</span>
                <span className="font-semibold tabular-nums">59.75%</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5e6574]">Class XII</span>
                <span className="font-semibold tabular-nums">67%</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5e6574]">Class X</span>
                <span className="font-semibold tabular-nums">76%</span>
              </div>
            </div>

            <div className="pt-3.5 mt-auto flex items-baseline justify-between">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                SKILLS LISTED
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-[#14213d]">
                {data.skillsCount}+
              </span>
            </div>
          </div>

          <div aria-hidden="true" className="h-[10px] w-full receipt-tooth rotate-180 translate-y-[9px]" />
        </motion.aside>
      </div>
    </div>
  );
};
