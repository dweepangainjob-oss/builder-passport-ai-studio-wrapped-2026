import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { WrappedData, StampDetail } from '../types/wrapped';
import { UvInkNote } from './UvInk';

interface VisaStampPageProps {
  data: WrappedData;
  onStampSound?: () => void;
  highContrast?: boolean;
  globalUv?: boolean;
}

interface SplatterParticle {
  id: string;
  angle: number;
  distance: number;
  size: number;
  aspect: number;
  color: string;
  delay: number;
  duration: number;
}

interface PersistentSpeck {
  id: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  color: string;
}

function generateSplatterBurst(color: string, burstId: number): SplatterParticle[] {
  const count = 18;
  return Array.from({ length: count }).map((_, i) => {
    const baseAngle = (Math.PI * 2 * i) / count;
    const jitter = (Math.random() - 0.5) * 0.42;
    const angle = baseAngle + jitter;
    const isFine = i % 3 === 0;
    return {
      id: `${burstId}-${i}`,
      angle,
      distance: isFine ? 76 + Math.random() * 58 : 54 + Math.random() * 44,
      size: isFine ? 2.5 + Math.random() * 2.5 : 4 + Math.random() * 5.2,
      aspect: isFine ? 1 : 1.15 + Math.random() * 0.55,
      color,
      delay: Math.random() * 0.035,
      duration: 0.42 + Math.random() * 0.28,
    };
  });
}

function generatePersistentSpecks(color: string, burstId: number): PersistentSpeck[] {
  return Array.from({ length: 6 }).map((_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const r = 64 + Math.random() * 34;
    return {
      id: `sp-${burstId}-${i}`,
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r * 0.72,
      size: 2 + Math.random() * 3.5,
      opacity: 0.24 + Math.random() * 0.34,
      color,
    };
  });
}

export const VisaStampPage: React.FC<VisaStampPageProps> = ({
  data,
  onStampSound,
  highContrast = false,
  globalUv = false,
}) => {
  const prefersReduced = useReducedMotion();
  const [replayKey, setReplayKey] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('tire-ml');
  const [pressCounts, setPressCounts] = useState<Record<string, number>>({});
  const [splatters, setSplatters] = useState<Record<string, SplatterParticle[]>>({});
  const [specks, setSpecks] = useState<Record<string, PersistentSpeck[]>>({});
  const shakeTimerRef = useRef<number | null>(null);
  const burstIdRef = useRef(0);
  const cleanupTimersRef = useRef<number[]>([]);

  const stamps: StampDetail[] = useMemo(
    () => [
      {
        id: 'tire-ml',
        title: 'Smart Tire ML',
        value: `${data.bestAccuracyPct}%`,
        sublabel: 'CONDITION ACCURACY',
        detail: `PyTorch CNN + RNN + ANN ensemble achieved ${data.bestAccuracyPct}% condition accuracy and ${data.treadErrorMm} mm tread-depth error on a ${data.datasetImages}-image PoC dataset with Gemini reasoning.`,
        date: 'PYTORCH',
        cityCode: 'CV',
        inkColor: '#23478a',
        shape: 'rect',
        rotation: -6,
        delay: 0.14,
      },
      {
        id: 'repos',
        title: 'GitHub Portfolio',
        value: `${data.projectsCount} REPOS`,
        sublabel: data.handle.toUpperCase(),
        detail: `Shipped end-to-end projects spanning Smart Tire Analyzer, AI Council, AI CRM + PIM, Medical Report Analyzer, AI Resume Analyzer, Secure Chat App, and YARA Threat Classifier.`,
        date: `FY ${data.year}`,
        cityCode: 'GIT',
        inkColor: '#b9382c',
        shape: 'oval',
        rotation: 5,
        delay: 0.34,
      },
      {
        id: 'internships',
        title: 'Internships',
        value: `${data.internshipsCount} ROLES`,
        sublabel: '2022 – 2026 LOG',
        detail: `AI/ML Intern at Labmentix Pvt. Ltd. (Oct 2025 – Apr 2026), Full Stack Intern at Demerg Systems India, ML Intern at JYESTA, and Frontend Intern at Tentwenty Digital LLP.`,
        date: 'VERIFIED',
        cityCode: 'EXP',
        inkColor: '#1f5c35',
        shape: 'circle',
        rotation: -8,
        delay: 0.54,
      },
      {
        id: 'degree',
        title: 'Education Visa',
        value: 'B.E. CSE',
        sublabel: 'AGNEL INSTITUTE',
        detail: `Bachelor of Engineering in Computer Science at Agnel Institute of Technology and Design (2023–2026, In progress), following a CSE Diploma from Government Polytechnic, Panaji (59.75%).`,
        date: '2023–26',
        cityCode: 'EDU',
        inkColor: '#4b335c',
        shape: 'oct',
        rotation: 4,
        delay: 0.74,
      },
      {
        id: 'stack',
        title: 'Core Stack',
        value: 'PYTHON',
        sublabel: 'FASTAPI · RAG · LLM',
        detail: `Production stack combining Python, FastAPI, React, Next.js, TypeScript, LangChain, ChromaDB, Ollama, Hugging Face, Google Gemini API, Docker, and JWT security.`,
        date: 'FULL-STACK',
        cityCode: 'STK',
        inkColor: '#8f4722',
        shape: 'rect',
        rotation: -3,
        delay: 0.94,
      },
    ],
    [data],
  );

  const selectedStamp = stamps.find((s) => s.id === selectedId) ?? stamps[0];

  const triggerShake = useCallback(() => {
    if (prefersReduced) return;
    setShaking(false);
    // Double-frame reset ensures CSS shake animation reliably retriggers on rapid clicks
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    requestAnimationFrame(() => {
      setShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 240);
    });
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;
    const timers: number[] = [];
    stamps.forEach((st) => {
      timers.push(
        window.setTimeout(() => {
          triggerShake();
          onStampSound?.();
        }, st.delay * 1000 + 180),
      );
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [replayKey, prefersReduced, stamps, onStampSound, triggerShake]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      cleanupTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handlePressStamp = useCallback(
    (stamp: StampDetail) => {
      setSelectedId(stamp.id);
      onStampSound?.();

      const burstId = ++burstIdRef.current;
      setPressCounts((prev) => ({ ...prev, [stamp.id]: (prev[stamp.id] ?? 0) + 1 }));

      if (prefersReduced) return;

      // Sync passport shake with impact moment
      triggerShake();

      // Emit transient splatter droplet particles
      const burst = generateSplatterBurst(stamp.inkColor, burstId);
      setSplatters((prev) => ({ ...prev, [stamp.id]: burst }));

      // Add subtle persistent ink flecks around stamp edge (capped cleanly)
      const addedSpecks = generatePersistentSpecks(stamp.inkColor, burstId);
      setSpecks((prev) => ({
        ...prev,
        [stamp.id]: [...(prev[stamp.id] ?? []), ...addedSpecks].slice(-18),
      }));

      // Clear transient flying droplets after animation finishes
      const t = window.setTimeout(() => {
        setSplatters((prev) => {
          const cur = prev[stamp.id];
          if (!cur || !cur.length || !cur[0].id.startsWith(`${burstId}-`)) return prev;
          const next = { ...prev };
          delete next[stamp.id];
          return next;
        });
      }, 820);
      cleanupTimersRef.current.push(t);
    },
    [onStampSound, prefersReduced, triggerShake],
  );

  const handleReplay = () => {
    setPressCounts({});
    setSplatters({});
    setSpecks({});
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-5">
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="inkDistress" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="3"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <motion.div
        key={replayKey}
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={`relative w-full max-w-[960px] rounded-[20px] p-2 sm:p-3 ${
          highContrast ? 'bg-[#0f172a] border border-white/25' : 'leather-surface border border-[#ebe2cf]/14'
        } shadow-[0_32px_70px_rgba(4,16,8,0.52)] ${
          shaking ? 'stamp-impact-shake' : ''
        }`}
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
              background:
                'linear-gradient(90deg, transparent 0%, rgba(28,24,18,0.06) 35%, rgba(16,13,10,0.18) 50%, rgba(28,24,18,0.05) 65%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#2c261c]/18 z-10"
          />

          {/* LEFT PAGE */}
          <div className="relative p-6 sm:p-8 flex flex-col justify-between min-h-[300px] md:min-h-[450px] border-b md:border-b-0 border-[#d6cebc]">
            <svg
              aria-hidden="true"
              viewBox="0 0 260 260"
              className="pointer-events-none absolute bottom-4 right-4 w-44 h-44 opacity-[0.065]"
              fill="none"
            >
              {[35, 58, 81, 104, 125].map((r) => (
                <circle key={r} cx="130" cy="130" r={r} stroke="#14213d" strokeWidth="1" strokeDasharray="4 4" />
              ))}
            </svg>

            <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] text-[#666d7c]">
              <span>VISAS · PAGE 02</span>
              <UvInkNote active={globalUv} tone="green" className="text-[9px]">
                UV-AUTH · {data.year}
              </UvInkNote>
              <span>{data.homeBase}</span>
            </div>

            <div className="relative z-10 mt-4">
              <h2 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight leading-[1.08] text-[#14213d]">
                Engineering &amp; ML Stamps
              </h2>
              <p className="mt-1.5 text-xs sm:text-[13px] text-[#586070] max-w-[36ch]">
                Tap any stamp to press it into the page with ink splatter and inspect its verified details.
              </p>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center sm:justify-around gap-5 py-2">
              {stamps.slice(0, 2).map((stamp) => (
                <StampButton
                  key={stamp.id}
                  stamp={stamp}
                  active={selectedId === stamp.id}
                  pressCount={pressCounts[stamp.id] ?? 0}
                  splatter={splatters[stamp.id]}
                  persistentSpecks={specks[stamp.id]}
                  prefersReduced={!!prefersReduced}
                  onPress={() => handlePressStamp(stamp)}
                />
              ))}
            </div>

            <div className="relative z-10 mt-4 flex items-center justify-between border-t border-[#d7cfbe] pt-3 font-mono text-[10px] text-[#666d7c] tabular-nums">
              <span>{data.builderName.toUpperCase()}</span>
              <span>{data.passportNo}</span>
            </div>
          </div>

          {/* RIGHT PAGE */}
          <div className="relative p-6 sm:p-8 flex flex-col justify-between min-h-[300px] md:min-h-[450px]">
            <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#666d7c]">
              <span>STAMPS · PAGE 03</span>
              <span className="tabular-nums">2022–{data.year}</span>
            </div>

            <div className="relative z-10 my-auto py-5 grid grid-cols-2 gap-4 sm:gap-6 items-center justify-items-center">
              <div className="col-span-2 sm:col-span-1 flex justify-center">
                <StampButton
                  stamp={stamps[2]}
                  active={selectedId === stamps[2].id}
                  pressCount={pressCounts[stamps[2].id] ?? 0}
                  splatter={splatters[stamps[2].id]}
                  persistentSpecks={specks[stamps[2].id]}
                  prefersReduced={!!prefersReduced}
                  onPress={() => handlePressStamp(stamps[2])}
                />
              </div>
              <div className="col-span-2 sm:col-span-1 flex justify-center">
                <StampButton
                  stamp={stamps[3]}
                  active={selectedId === stamps[3].id}
                  pressCount={pressCounts[stamps[3].id] ?? 0}
                  splatter={splatters[stamps[3].id]}
                  persistentSpecks={specks[stamps[3].id]}
                  prefersReduced={!!prefersReduced}
                  onPress={() => handlePressStamp(stamps[3])}
                />
              </div>
              <div className="col-span-2 flex justify-center pt-1">
                <StampButton
                  stamp={stamps[4]}
                  active={selectedId === stamps[4].id}
                  pressCount={pressCounts[stamps[4].id] ?? 0}
                  splatter={splatters[stamps[4].id]}
                  persistentSpecks={specks[stamps[4].id]}
                  prefersReduced={!!prefersReduced}
                  onPress={() => handlePressStamp(stamps[4])}
                />
              </div>
            </div>

            <div className="relative z-10 mt-2 flex items-center justify-between border-t border-[#d7cfbe] pt-3 font-mono text-[10px] text-[#666d7c]">
              <span>PROFILE</span>
              <span className="font-medium text-[#14213d]">{data.archetype}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="mt-4 sm:mt-5 w-full max-w-[960px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-1">
        <div className="text-xs sm:text-[13px] text-[#edf3ec]/90 max-w-[70ch] leading-relaxed">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#ebe2cf] mr-2.5">
            {selectedStamp.title}:
          </span>
          <span className="text-[#e2ece1]/82">{selectedStamp.detail}</span>
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0d2d19]/55 hover:bg-[#0d2d19]/80 border border-[#e7f0e6]/18 text-xs font-medium text-[#f5f1e6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Re-stamp page</span>
        </button>
      </div>
    </div>
  );
};

interface StampButtonProps {
  stamp: StampDetail;
  active: boolean;
  pressCount: number;
  splatter?: SplatterParticle[];
  persistentSpecks?: PersistentSpeck[];
  prefersReduced: boolean;
  onPress: () => void;
}

const StampButton: React.FC<StampButtonProps> = ({
  stamp,
  active,
  pressCount,
  splatter,
  persistentSpecks,
  prefersReduced,
  onPress,
}) => {
  const shapeClass =
    stamp.shape === 'circle'
      ? 'w-[146px] h-[146px] rounded-full'
      : stamp.shape === 'oval'
        ? 'w-[186px] h-[112px] rounded-full'
        : stamp.shape === 'oct'
          ? 'w-[162px] h-[120px] rounded-2xl'
          : 'w-[182px] h-[106px] rounded-[10px]';

  // Micro random-ish twist per press so re-stamping feels genuinely hand-pressed
  const pressTilt = pressCount > 0 ? ((pressCount % 2 === 0 ? 1 : -1) * 1.4) : 0;

  return (
    <div className="relative flex items-center justify-center">
      {/* Subtle persistent ink specks accumulated around clicked stamp */}
      {!prefersReduced && persistentSpecks && persistentSpecks.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {persistentSpecks.map((sp) => (
            <span
              key={sp.id}
              style={{
                position: 'absolute',
                width: sp.size,
                height: sp.size,
                borderRadius: '999px',
                backgroundColor: sp.color,
                opacity: sp.opacity,
                transform: `translate3d(${sp.x}px, ${sp.y}px, 0)`,
                filter: 'url(#inkDistress)',
              }}
            />
          ))}
        </div>
      )}

      {/* Expanding ink-shockwave ring & wooden rubber-stamp ghost on click */}
      <AnimatePresence>
        {!prefersReduced && pressCount > 0 && (
          <motion.span
            key={`ring-${pressCount}`}
            aria-hidden="true"
            initial={{ opacity: 0.55, scale: 0.92 }}
            animate={{ opacity: 0, scale: 1.48 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            style={{ borderColor: stamp.inkColor }}
            className={`pointer-events-none absolute border-2 ${shapeClass}`}
          />
        )}
      </AnimatePresence>

      {/* Flying ink splatter droplets bursting radially outward */}
      <AnimatePresence>
        {!prefersReduced && splatter && splatter.length > 0 && (
          <div
            key={`burst-${splatter[0].id}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            {splatter.map((p) => {
              const tx = Math.cos(p.angle) * p.distance;
              const ty = Math.sin(p.angle) * p.distance;
              const deg = (p.angle * 180) / Math.PI;
              return (
                <motion.span
                  key={p.id}
                  initial={{
                    x: Math.cos(p.angle) * 26,
                    y: Math.sin(p.angle) * 18,
                    scale: 0.4,
                    opacity: 0.95,
                    rotate: deg,
                  }}
                  animate={{
                    x: tx,
                    y: ty,
                    scale: [1.15, 0.95, 0.65],
                    opacity: [0.95, 0.78, 0],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    position: 'absolute',
                    width: p.size * p.aspect,
                    height: p.size,
                    borderRadius: '999px',
                    backgroundColor: p.color,
                  }}
                />
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Main pressable rubber stamp impression */}
      <motion.button
        key={pressCount > 0 ? `pressed-${pressCount}` : 'initial'}
        type="button"
        onClick={onPress}
        initial={
          prefersReduced
            ? { opacity: 1, scale: 1, rotate: stamp.rotation }
            : pressCount > 0
              ? { opacity: 0.85, scale: 1.38, y: -14, rotate: stamp.rotation + pressTilt * 3 }
              : { opacity: 0, scale: 2.15, rotate: stamp.rotation + 14 }
        }
        animate={
          prefersReduced
            ? { opacity: active ? 0.96 : 0.84, scale: active ? 1.05 : 1, rotate: stamp.rotation }
            : pressCount > 0
              ? {
                  opacity: [0.95, 1, active ? 0.96 : 0.88],
                  scale: [1.38, 0.89, active ? 1.05 : 1],
                  y: [-14, 2, 0],
                  rotate: [stamp.rotation + pressTilt * 3, stamp.rotation - pressTilt, stamp.rotation + pressTilt],
                }
              : {
                  opacity: active ? 0.96 : 0.84,
                  scale: active ? 1.05 : 1,
                  rotate: stamp.rotation,
                }
        }
        whileHover={{ scale: 1.07, opacity: 1 }}
        whileTap={{ scale: 0.93, y: 2 }}
        transition={
          prefersReduced
            ? { duration: 0.15 }
            : pressCount > 0
              ? {
                  duration: 0.34,
                  times: [0, 0.42, 1],
                  ease: [0.2, 0.9, 0.3, 1],
                }
              : {
                  opacity: { duration: 0.18, delay: stamp.delay },
                  scale: {
                    type: 'spring',
                    stiffness: 420,
                    damping: 20,
                    delay: stamp.delay,
                  },
                  rotate: { duration: 0.28, delay: stamp.delay },
                }
        }
        style={{
          color: stamp.inkColor,
          borderColor: stamp.inkColor,
          filter: 'url(#inkDistress)',
        }}
        className={`relative z-10 flex flex-col items-center justify-center border-[3px] p-2.5 text-center cursor-pointer transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213d] ${shapeClass} ${
          active ? 'bg-current/[0.04]' : 'hover:bg-current/[0.03]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[5px] border border-current/70 ${
            stamp.shape === 'circle' || stamp.shape === 'oval'
              ? 'rounded-full'
              : stamp.shape === 'oct'
                ? 'rounded-xl'
                : 'rounded-[6px]'
          }`}
        />
        <span className="font-mono text-[9px] font-semibold tracking-[0.16em] opacity-90">
          {stamp.cityCode} · {stamp.date}
        </span>
        <span className="mt-1 font-display text-[22px] sm:text-[24px] font-extrabold leading-none tracking-tight tabular-nums">
          {stamp.value}
        </span>
        <span className="mt-1 font-mono text-[8.5px] font-medium tracking-[0.14em] opacity-85">
          {stamp.sublabel}
        </span>
      </motion.button>

      {/* Brief translucent stamp-block shadow pressing down & lifting off */}
      <AnimatePresence>
        {!prefersReduced && pressCount > 0 && (
          <motion.span
            key={`block-${pressCount}`}
            aria-hidden="true"
            initial={{ opacity: 0.34, scale: 1.45, y: -18 }}
            animate={{ opacity: [0.34, 0.22, 0], scale: [1.45, 0.96, 1.18], y: [-18, 2, -10] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: stamp.inkColor }}
            className={`pointer-events-none absolute z-20 ${shapeClass} blur-[2px]`}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

