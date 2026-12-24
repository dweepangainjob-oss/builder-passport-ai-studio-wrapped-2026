import React, { useRef, useEffect, useState } from 'react';
import { WrappedData, SLIDE_TITLES } from '../types/wrapped';

interface UvSectionScannerProps {
  active: boolean;
  locked: boolean;
  onToggleLock: () => void;
  slideIndex: number;
  data: WrappedData;
}

interface UvSectionMeta {
  seal: string;
  headline: string;
  lines: string[];
  mrz: string;
}

function getSectionMeta(slideIndex: number, data: WrappedData): UvSectionMeta {
  const year = data.year;
  switch (slideIndex) {
    case 0:
      return {
        seal: 'UV-365NM • PASSPORT COVER SEAL',
        headline: `${data.builderName.toUpperCase()} · ${data.handle.toUpperCase()}`,
        lines: [
          `15.3982° N, 73.8113° E · VASCO DA GAMA, GOA`,
          `DOC ${data.passportNo} · EDITION ${year} · AUTHENTICATED`,
          `${data.projectsCount} GITHUB REPOS · ${data.internshipsCount} INTERNSHIPS · ${data.skillsCount} SKILLS`,
        ],
        mrz: `P<IND${data.builderName.toUpperCase().replace(/\s+/g, '<<')}<<<<<<<<<<<<<${String(year).slice(-2)}`,
      };
    case 1:
      return {
        seal: 'UV-365NM • VISA ENDORSEMENT SCAN',
        headline: 'STAMPS AUTHENTICATED',
        lines: [
          `SMART TIRE ML: ${data.bestAccuracyPct}% ACC · ${data.treadErrorMm} MM ERROR`,
          `DATASET: ${data.datasetImages} IMAGES · SINGLE-TIRE POC`,
          `AI COUNCIL · MULTI-AGENT CHROMADB RAG VERIFIED`,
        ],
        mrz: `VISA<IND<MK10<STAMPS<VERIFIED<<<<<${year}<<<<`,
      };
    case 3:
      return {
        seal: 'UV-365NM • CAREER PASS VERIFICATION',
        headline: '4-ROLE EXPERIENCE TRACK',
        lines: [
          'LABMENTIX · AI/ML INTERN (OCT 2025 – APR 2026)',
          'DEMERG SYSTEMS · FULL STACK INTERN (JUL – SEP 2025)',
          'JYESTA · ML INTERN (JUL – SEP 2025) · TENTWENTY (2022)',
        ],
        mrz: `EXP<IND<4ROLES<2022<2026<VERIFIED<<<${year}`,
      };
    case 4:
      return {
        seal: 'UV-365NM • ACADEMIC TRANSCRIPT SEAL',
        headline: 'EDUCATION & HONORS AUTH',
        lines: [
          'B.E. CSE · AGNEL INSTITUTE (2023 – 2026 · IN PROGRESS)',
          'DIPLOMA CSE · GOVT. POLYTECHNIC, PANAJI · 59.75%',
          'CLASS XII: 67% (2020) · CLASS X: 76% (2017) · CBSE GOA',
        ],
        mrz: `EDU<IND<AITD2026<GPP5975<CBSE<<<<<<<${year}`,
      };
    case 5:
      return {
        seal: 'UV-365NM • TECHNICAL INVENTORY SCAN',
        headline: `${data.skillsCount} VERIFIED SKILLS`,
        lines: [
          'AI/ML: PYTORCH · TENSORFLOW · OPENCV · LANGCHAIN · RAG',
          'LANGS: PYTHON · TS · JS · JAVA · C · C++ · SQL',
          'INFRA: DOCKER · CI/CD · CHROMADB · AZURE · SNOWFLAKE',
        ],
        mrz: `SKL<IND<5DOMAINS<${data.skillsCount}SKILLS<AUTHENTIC<<<${year}`,
      };
    case 6:
      return {
        seal: 'UV-365NM • GITHUB ATLAS CHECKSUM',
        headline: `${data.projectsCount} PUBLIC REPOSITORIES`,
        lines: [
          'SMART-TIRE-ANALYZER · AI-PROJECT-COUNCIL · AI-CRM-PIM',
          'MEDICAL-REPORT-ANAL · AI-POWERED-RESUME-ANALYZER',
          'SECURE-CHAT-APP (AES+RSA) · YARA-THREAT-CLASSIFIER',
        ],
        mrz: `GIT<MARKES10<${data.projectsCount}REPOS<PUBLIC<VERIFIED<${year}`,
      };
    case 8:
    default:
      return {
        seal: 'UV-365NM • CONTACT & SHARE SEAL',
        headline: 'OPEN FOR AI/ML & FULL-STACK ROLES',
        lines: [
          `${data.email.toUpperCase()}`,
          `GITHUB.COM/${data.handle.replace(/^@/, '').toUpperCase()} · ${data.homeBase}`,
          `EXPORTABLE 16:10 CARD & 9:16 STORY WITH LIVE QR`,
        ],
        mrz: `CNT<IND<DWEEPAN<GAIN<GOA<AVAILABLE<<${year}`,
      };
  }
}

/**
 * Unified 365nm UV blacklight overlay for standard passport sections.
 * Matches the UV Security card aesthetic: radial flashlight mask, animated
 * guilloché canvas waves, corner '+' registration marks, and hidden UV ink.
 */
export const UvSectionScanner: React.FC<UvSectionScannerProps> = ({
  active,
  locked,
  onToggleLock,
  slideIndex,
  data,
}) => {
  const layerRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  const meta = getSectionMeta(slideIndex, data);
  const pageNum = String(slideIndex + 1).padStart(2, '0');
  const slideName = SLIDE_TITLES[slideIndex] ?? 'Passport';

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Animate guilloché waves while UV is active
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const lines = [
      { color: '#00ff88', offset: 0.66, amp: 16, freq: 0.008, speed: 0.017 },
      { color: '#00f0ff', offset: 0.72, amp: 20, freq: 0.007, speed: 0.013 },
      { color: '#00ff88', offset: 0.78, amp: 14, freq: 0.009, speed: 0.019 },
      { color: '#a855f7', offset: 0.84, amp: 18, freq: 0.0075, speed: 0.011 },
      { color: '#00f0ff', offset: 0.9, amp: 12, freq: 0.01, speed: 0.015 },
    ];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      lines.forEach((line) => {
        ctx.beginPath();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 1.25;
        for (let x = 0; x <= canvas.width; x += 8) {
          const y =
            canvas.height * line.offset +
            Math.sin(x * line.freq + t * line.speed) * line.amp +
            Math.cos(x * line.freq * 0.5 - t * line.speed * 0.7) * (line.amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      if (!reduceMotion) {
        t += 1;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, reduceMotion]);

  // Track mouse/touch across viewport to move the 365nm flashlight beam at 60fps
  useEffect(() => {
    if (!active || !layerRef.current) return;

    if (locked) {
      layerRef.current.style.webkitMaskImage = 'none';
      layerRef.current.style.maskImage = 'none';
      if (haloRef.current) haloRef.current.style.opacity = '0';
      return;
    }

    const applyPos = (x: number, y: number) => {
      if (layerRef.current) {
        const mask = `radial-gradient(circle clamp(135px, 22vw, 215px) at ${x}px ${y}px, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)`;
        layerRef.current.style.webkitMaskImage = mask;
        layerRef.current.style.maskImage = mask;
      }
      if (haloRef.current) {
        haloRef.current.style.opacity = '1';
        haloRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
    };

    // Start centered cleanly when first turned on so user immediately sees it work
    applyPos(window.innerWidth / 2, window.innerHeight / 2);

    const onMove = (e: PointerEvent) => applyPos(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) applyPos(touch.clientX, touch.clientY);
    };
    const onLeave = () => {
      if (layerRef.current) {
        const mask =
          'radial-gradient(circle clamp(135px, 22vw, 215px) at -400px -400px, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)';
        layerRef.current.style.webkitMaskImage = mask;
        layerRef.current.style.maskImage = mask;
      }
      if (haloRef.current) haloRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [active, locked]);

  if (!active) return null;

  return (
    <>
      {/* Masked 365nm UV Blacklight Layer */}
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[25] overflow-hidden flex flex-col justify-between p-5 sm:p-10"
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(0, 240, 255, 0.2), transparent 48%), radial-gradient(circle at 20% 80%, rgba(168, 85, 247, 0.24), transparent 52%), rgba(4, 7, 18, 0.86)',
          WebkitMaskImage: locked
            ? 'none'
            : 'radial-gradient(circle clamp(135px, 22vw, 215px) at 50% 50%, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)',
          maskImage: locked
            ? 'none'
            : 'radial-gradient(circle clamp(135px, 22vw, 215px) at 50% 50%, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)',
        }}
      >
        {/* Guilloché waves canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full opacity-50 mix-blend-screen"
        />

        {/* Neon red corner registration marks */}
        <span className="absolute top-3 left-4 font-mono text-base text-[#ff3366]" style={{ textShadow: '0 0 8px #ff3366' }}>+</span>
        <span className="absolute top-3 right-4 font-mono text-base text-[#ff3366]" style={{ textShadow: '0 0 8px #ff3366' }}>+</span>
        <span className="absolute bottom-3 left-4 font-mono text-base text-[#ff3366]" style={{ textShadow: '0 0 8px #ff3366' }}>+</span>
        <span className="absolute bottom-3 right-4 font-mono text-base text-[#ff3366]" style={{ textShadow: '0 0 8px #ff3366' }}>+</span>

        {/* Top UV Seal line (below header) */}
        <div className="relative pt-14 flex items-center justify-between gap-4 font-mono text-[10.5px] sm:text-xs tracking-[0.16em]">
          <span className="text-[#ff3366]" style={{ textShadow: '0 0 10px rgba(255,51,102,0.9)' }}>
            {meta.seal}
          </span>
          <span
            className="text-xl sm:text-2xl font-extrabold text-[#00ff88] tabular-nums"
            style={{ textShadow: '0 0 14px rgba(0,255,136,0.95)' }}
          >
            {pageNum}
          </span>
        </div>

        {/* Center glowing invisible-ink dossier block */}
        <div className="relative my-auto mx-auto w-full max-w-[680px] rounded-2xl border border-[#00f0ff]/45 bg-[#040814]/70 px-6 py-7 sm:px-8 sm:py-8 text-center shadow-[0_0_40px_rgba(0,240,255,0.22)]">
          <span
            className="font-mono text-[10px] tracking-[0.22em] text-[#ff3366]"
            style={{ textShadow: '0 0 8px rgba(255,51,102,0.8)' }}
          >
            {slideName.toUpperCase()} · HIDDEN LAYER
          </span>
          <h3
            className="mt-2 font-display text-xl sm:text-3xl font-extrabold tracking-wide text-white"
            style={{ textShadow: '0 0 16px rgba(0,240,255,0.85)' }}
          >
            {meta.headline}
          </h3>
          <div className="mt-4 space-y-1.5 font-mono text-[10.5px] sm:text-xs tracking-[0.1em] text-[#c7f6ff]">
            {meta.lines.map((line) => (
              <p key={line} style={{ textShadow: '0 0 8px rgba(0,240,255,0.55)' }}>
                {line}
              </p>
            ))}
          </div>
          <div
            className="mt-5 pt-3 border-t border-[#00ff88]/35 font-mono text-[10px] sm:text-[11px] tracking-[0.16em] text-[#00ff88] overflow-hidden whitespace-nowrap truncate"
            style={{ textShadow: '0 0 10px rgba(0,255,136,0.8)' }}
          >
            {meta.mrz}
          </div>
        </div>

        {/* Bottom glowing rainbow ticker */}
        <div
          className="relative mb-12 mx-auto max-w-[680px] w-full py-1.5 px-4 rounded-md font-mono text-[9.5px] sm:text-[10.5px] tracking-[0.16em] text-center text-white truncate"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,51,102,0.28), rgba(0,240,255,0.24), rgba(0,255,136,0.28))',
            border: '1px solid rgba(0,240,255,0.45)',
            textShadow: '0 0 8px rgba(0,240,255,0.85)',
          }}
        >
          {data.homeBase.replace(' · ', ', ')} • {data.handle.toUpperCase()} • {data.year} • UV-365NM VERIFIED
        </div>
      </div>

      {/* Subtle circular cyan torch rim ring following cursor */}
      {!locked && (
        <div
          ref={haloRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[26] w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] rounded-full opacity-0 transition-opacity duration-200"
          style={{
            border: '1px solid rgba(0, 240, 255, 0.34)',
            boxShadow: '0 0 40px rgba(0, 240, 255, 0.2), inset 0 0 36px rgba(0, 240, 255, 0.08)',
          }}
        />
      )}

      {/* Subtle floating Lock Full UV pill at bottom while UV is active */}
      <button
        type="button"
        onClick={onToggleLock}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full text-[11.5px] font-mono font-semibold text-[#00f0ff] bg-[#040712]/90 hover:bg-[#0b1630] border border-[#00f0ff]/60 shadow-[0_0_20px_rgba(0,240,255,0.3)] backdrop-blur-sm transition-all cursor-pointer whitespace-nowrap"
      >
        {locked ? 'Back to Flashlight Mode' : 'Lock Full UV Mode'}
      </button>
    </>
  );
};
