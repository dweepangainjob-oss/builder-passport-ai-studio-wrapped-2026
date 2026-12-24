import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Upload, RotateCcw } from 'lucide-react';
import { WrappedData, DEFAULT_PORTRAIT_URL } from '../types/wrapped';

interface UvSecuritySlideProps {
  data: WrappedData;
  onUpdatePhoto: (dataUrl: string | undefined) => void;
  onSnapSound?: () => void;
  highContrast?: boolean;
  globalUv?: boolean;
  onToggleUv?: () => void;
}

const UV_SKILLS = [
  'Python & Data Science',
  'PyTorch & OpenCV',
  'Full-Stack Web Dev',
  'LangChain & RAG',
  'Computer Vision',
  'Git & DevOps',
];

function padMRZ(str: string, length = 42): string {
  return str
    .toUpperCase()
    .replace(/[^A-Z0-9<]/g, '<')
    .padEnd(length, '<')
    .slice(0, length);
}

function compressPortrait(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image load failed'));
      img.onload = () => {
        const maxDim = 520;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No canvas context'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const UvSecuritySlide: React.FC<UvSecuritySlideProps> = ({
  data,
  onUpdatePhoto,
  onSnapSound,
  globalUv = false,
  onToggleUv,
}) => {
  const passportRef = useRef<HTMLDivElement>(null);
  const uvLayerRef = useRef<HTMLDivElement>(null);
  const foilRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uvLocked, setUvLocked] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  const nameParts = useMemo(() => {
    const tokens = data.builderName.trim().split(/\s+/);
    const firstName = (tokens[0] || 'DWEEPAN').toUpperCase();
    const lastName = (tokens.slice(1).join(' ') || 'GAIN').toUpperCase();
    return { firstName, lastName };
  }, [data.builderName]);

  const yearShort = String(data.year).slice(-2);
  const locationLabel = data.homeBase.replace(' · ', ', ');
  const handleUpper = data.handle.toUpperCase();
  const handleClean = handleUpper.replace(/^@/, '');
  const addressValue = data.address || 'Vasco Da Gama, Goa, India';
  const phoneValue = data.phone || '+91 8624899433';
  const daySubtitle = `AI/ML & Full-Stack Engineer • ${locationLabel}`;
  const uvMetrics = `${data.bestAccuracyPct}% ML ACC • ${data.treadErrorMm} MM • ${data.projectsCount} REPOS • ${data.internshipsCount} ROLES`;

  const mrzLine1 = useMemo(
    () => padMRZ(`P<IND${nameParts.firstName}<<${nameParts.lastName}`),
    [nameParts],
  );
  const mrzLine2 = useMemo(() => {
    const accTag = String(Math.round(data.bestAccuracyPct * 10));
    const errTag = String(Math.round(data.treadErrorMm * 100));
    return padMRZ(
      `${handleClean}<${accTag}ML${errTag}MM<${data.projectsCount}REPOS<${data.internshipsCount}ROLES<<<<<<${yearShort}`,
    );
  }, [handleClean, data.bestAccuracyPct, data.treadErrorMm, data.projectsCount, data.internshipsCount, yearShort]);

  const portraitSrc = data.photoDataUrl || DEFAULT_PORTRAIT_URL;

  // Track prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Procedural animated guilloché waves on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const passport = passportRef.current;
    if (!canvas || !passport) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const lines = [
      { color: '#00ff88', offset: 0.68, amp: 14, freq: 0.011, speed: 0.018 },
      { color: '#00f0ff', offset: 0.72, amp: 18, freq: 0.009, speed: 0.014 },
      { color: '#00ff88', offset: 0.76, amp: 12, freq: 0.013, speed: 0.02 },
      { color: '#a855f7', offset: 0.8, amp: 16, freq: 0.01, speed: 0.012 },
      { color: '#00f0ff', offset: 0.84, amp: 10, freq: 0.014, speed: 0.016 },
    ];

    const resize = () => {
      canvas.width = passport.clientWidth || 740;
      canvas.height = passport.clientHeight || 462;
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      lines.forEach((line) => {
        ctx.beginPath();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 1.2;
        for (let x = 0; x <= canvas.width; x += 6) {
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

    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw();
    });
    ro.observe(passport);

    return () => {
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  // Reset local full-UV lock when global UV is turned off
  useEffect(() => {
    if (!globalUv) setUvLocked(false);
  }, [globalUv]);

  // Direct DOM variable updates keep flashlight + 3D tilt buttery at 60fps
  const updatePointer = useCallback(
    (clientX: number, clientY: number) => {
      const passport = passportRef.current;
      if (!passport) return;
      const rect = passport.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (uvLayerRef.current && globalUv && !uvLocked) {
        const mask = `radial-gradient(circle clamp(110px, 24vw, 190px) at ${x}px ${y}px, rgba(0, 0, 0, 1) 38%, rgba(0, 0, 0, 0) 100%)`;
        uvLayerRef.current.style.webkitMaskImage = mask;
        uvLayerRef.current.style.maskImage = mask;
      }

      if (!reduceMotion) {
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;
        passport.style.transform = `rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`;

        if (foilRef.current) {
          const fx = (1 - x / rect.width) * 100;
          const fy = (1 - y / rect.height) * 100;
          foilRef.current.style.background = `radial-gradient(circle at ${fx}% ${fy}%, rgba(0, 240, 255, 0.75) 0%, rgba(168, 85, 247, 0.55) 28%, rgba(0, 255, 136, 0.45) 52%, transparent 75%)`;
        }
      }
    },
    [globalUv, uvLocked, reduceMotion],
  );

  const resetPointer = useCallback(() => {
    if (passportRef.current && !reduceMotion) {
      passportRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (uvLayerRef.current && !uvLocked) {
      const mask =
        'radial-gradient(circle clamp(110px, 24vw, 190px) at -300px -300px, rgba(0, 0, 0, 1) 38%, rgba(0, 0, 0, 0) 100%)';
      uvLayerRef.current.style.webkitMaskImage = mask;
      uvLayerRef.current.style.maskImage = mask;
    }
  }, [uvLocked, reduceMotion]);

  // Keep mask synced immediately when toggling globalUv or Lock Full UV Mode
  useEffect(() => {
    if (!uvLayerRef.current) return;
    if (!globalUv) {
      const mask =
        'radial-gradient(circle clamp(110px, 24vw, 190px) at -300px -300px, rgba(0, 0, 0, 1) 38%, rgba(0, 0, 0, 0) 100%)';
      uvLayerRef.current.style.webkitMaskImage = mask;
      uvLayerRef.current.style.maskImage = mask;
    } else if (uvLocked) {
      uvLayerRef.current.style.webkitMaskImage = 'none';
      uvLayerRef.current.style.maskImage = 'none';
    } else {
      const mask =
        'radial-gradient(circle clamp(110px, 24vw, 190px) at -300px -300px, rgba(0, 0, 0, 1) 38%, rgba(0, 0, 0, 0) 100%)';
      uvLayerRef.current.style.webkitMaskImage = mask;
      uvLayerRef.current.style.maskImage = mask;
    }
  }, [globalUv, uvLocked]);

  const handleToggleUv = () => {
    if (!globalUv) {
      onToggleUv?.();
      return;
    }
    setUvLocked((prev) => !prev);
    onSnapSound?.();
  };

  const handleDownloadVCard = () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${nameParts.lastName};${nameParts.firstName};;;`,
      `FN:${nameParts.firstName} ${nameParts.lastName}`,
      `TITLE:${daySubtitle}`,
      `TEL;TYPE=CELL:${phoneValue}`,
      `ADR;TYPE=HOME:;;${addressValue};;;`,
      `EMAIL:${data.email}`,
      `URL:${data.githubUrl.replace(/\?.*$/, '')}`,
      'END:VCARD',
    ].join('\n');

    const blob = new Blob([vcard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nameParts.firstName}_${nameParts.lastName}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
    onSnapSound?.();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please pick an image file (JPG, PNG, or WebP).');
      return;
    }
    try {
      const compressed = await compressPortrait(file);
      onUpdatePhoto(compressed);
      onSnapSound?.();
    } catch {
      setUploadError('Could not load image — try another photo.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center gap-[22px] px-4 py-4">
      {/* 3D Perspective Stage */}
      <div className="w-full max-w-[740px] [perspective:1200px]">
        {/* Outer Passport Card */}
        <div
          ref={passportRef}
          onMouseMove={(e) => updatePointer(e.clientX, e.clientY)}
          onMouseLeave={resetPointer}
          onTouchMove={(e) => {
            const touch = e.touches[0];
            if (touch) updatePointer(touch.clientX, touch.clientY);
          }}
          onTouchEnd={resetPointer}
          onClick={() => {
            // Tap anywhere to reveal momentarily if on touch without moving
            if (uvLocked) return;
            const rect = passportRef.current?.getBoundingClientRect();
            if (rect) updatePointer(rect.left + rect.width / 2, rect.top + rect.height / 2);
          }}
          className="relative w-full min-h-[290px] sm:min-h-0 aspect-[16/10] rounded-[20px] overflow-hidden cursor-crosshair select-none touch-none"
          style={{
            transform: 'rotateX(0deg) rotateY(0deg)',
            transformStyle: 'preserve-3d',
            transition: reduceMotion ? 'none' : 'transform 0.12s ease-out',
            boxShadow: '0 30px 70px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.12)',
          }}
        >
          {/* Holographic Foil Overlay */}
          {!reduceMotion && (
            <div
              ref={foilRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5] opacity-[0.22] mix-blend-color-dodge transition-opacity duration-200"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(0, 240, 255, 0.75) 0%, rgba(168, 85, 247, 0.55) 28%, rgba(0, 255, 136, 0.45) 52%, transparent 75%)',
              }}
            />
          )}

          {/* 1. DAYLIGHT LAYER (Bottom — Only Name, Address, Phone Number) */}
          <div
            className="absolute inset-0 z-[1] flex flex-col justify-center bg-[#f8fafc] text-[#0f172a]"
            style={{ padding: 'clamp(18px, 3.6vw, 34px)' }}
          >
            <div
              className="grid items-center my-auto"
              style={{
                gridTemplateColumns: 'clamp(102px, 25%, 182px) 1fr',
                gap: 'clamp(16px, 3.5vw, 32px)',
              }}
            >
              <div className="relative aspect-[4/5] w-full rounded-[10px] overflow-hidden border-2 border-[#cbd5e1] bg-[#e2e8f0]">
                <img
                  src={portraitSrc}
                  alt={`${nameParts.firstName} ${nameParts.lastName}`}
                  className="w-full h-full object-cover object-top block"
                />
              </div>

              <div className="min-w-0 flex flex-col gap-3.5 sm:gap-5">
                <div>
                  <span
                    className="block font-mono uppercase tracking-[0.16em] text-[#64748b] mb-1"
                    style={{ fontSize: 'clamp(9px, 1.25vw, 10.5px)' }}
                  >
                    Name
                  </span>
                  <h2
                    className="font-extrabold tracking-[0.04em] leading-[1.1] text-[#0f172a]"
                    style={{ fontSize: 'clamp(18px, 3.4vw, 28px)' }}
                  >
                    {nameParts.firstName} {nameParts.lastName}
                  </h2>
                </div>

                <div>
                  <span
                    className="block font-mono uppercase tracking-[0.16em] text-[#64748b] mb-1"
                    style={{ fontSize: 'clamp(9px, 1.25vw, 10.5px)' }}
                  >
                    Address
                  </span>
                  <p
                    className="font-semibold text-[#1e293b] leading-snug"
                    style={{ fontSize: 'clamp(12px, 1.85vw, 15.5px)' }}
                  >
                    {addressValue}
                  </p>
                </div>

                <div>
                  <span
                    className="block font-mono uppercase tracking-[0.16em] text-[#64748b] mb-1"
                    style={{ fontSize: 'clamp(9px, 1.25vw, 10.5px)' }}
                  >
                    Phone Number
                  </span>
                  <p
                    className="font-mono font-semibold text-[#1e293b] tabular-nums"
                    style={{ fontSize: 'clamp(12px, 1.85vw, 15.5px)' }}
                  >
                    {phoneValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 2. UV LAYER (Top + Radial Flashlight Mask) */}
          <div
            ref={uvLayerRef}
            className="absolute inset-0 z-[2] flex flex-col justify-between pointer-events-none text-[#00f0ff]"
            style={{
              padding: 'clamp(14px, 3vw, 28px)',
              background:
                'radial-gradient(circle at 82% 22%, rgba(0, 240, 255, 0.14), transparent 46%), radial-gradient(circle at 18% 82%, rgba(168, 85, 247, 0.18), transparent 52%), #040712',
              WebkitMaskImage: uvLocked
                ? 'none'
                : 'radial-gradient(circle clamp(110px, 24vw, 190px) at -300px -300px, rgba(0, 0, 0, 1) 38%, rgba(0, 0, 0, 0) 100%)',
              maskImage: uvLocked
                ? 'none'
                : 'radial-gradient(circle clamp(110px, 24vw, 190px) at -300px -300px, rgba(0, 0, 0, 1) 38%, rgba(0, 0, 0, 0) 100%)',
            }}
          >
            {/* Procedural Animated Guilloché Waves Canvas */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-50 mix-blend-screen pointer-events-none"
            />

            {/* Corner Registration Marks */}
            <span
              aria-hidden="true"
              className="absolute top-[6px] left-[8px] font-mono text-[14px] text-[#ff3366] pointer-events-none"
              style={{ textShadow: '0 0 8px #ff3366' }}
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="absolute top-[6px] right-[8px] font-mono text-[14px] text-[#ff3366] pointer-events-none"
              style={{ textShadow: '0 0 8px #ff3366' }}
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-[6px] left-[8px] font-mono text-[14px] text-[#ff3366] pointer-events-none"
              style={{ textShadow: '0 0 8px #ff3366' }}
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-[6px] right-[8px] font-mono text-[14px] text-[#ff3366] pointer-events-none"
              style={{ textShadow: '0 0 8px #ff3366' }}
            >
              +
            </span>

            {/* UV Header */}
            <div
              className="relative flex justify-between items-center font-mono uppercase tracking-[0.14em] text-[#ff3366]"
              style={{
                fontSize: 'clamp(9.5px, 1.4vw, 12px)',
                textShadow: '0 0 8px rgba(255, 51, 102, 0.85)',
              }}
            >
              <span>UV-365NM • BIOMETRIC SEAL</span>
              <span
                className="font-extrabold text-[#00ff88]"
                style={{
                  fontSize: 'clamp(16px, 2.4vw, 22px)',
                  textShadow: '0 0 12px rgba(0, 255, 136, 0.9)',
                }}
              >
                01
              </span>
            </div>

            {/* UV Main Grid */}
            <div
              className="relative grid items-center"
              style={{
                gridTemplateColumns: 'clamp(96px, 23%, 170px) 1fr',
                gap: 'clamp(12px, 3vw, 26px)',
              }}
            >
              <div
                className="relative aspect-[4/5] w-full rounded-[10px] overflow-hidden border-2 border-[#00f0ff] bg-[#e2e8f0]"
                style={{ boxShadow: '0 0 22px rgba(0, 240, 255, 0.45)' }}
              >
                <img
                  src={portraitSrc}
                  alt={`${nameParts.firstName} ${nameParts.lastName} UV Scan`}
                  className="w-full h-full object-cover object-top block"
                  style={{
                    filter:
                      'grayscale(100%) brightness(1.08) contrast(1.25) sepia(100%) hue-rotate(140deg) saturate(3.6)',
                  }}
                />
              </div>

              <div className="relative min-w-0">
                <h2
                  className="font-extrabold tracking-[0.04em] leading-[1.1] text-white"
                  style={{
                    fontSize: 'clamp(16px, 3.2vw, 26px)',
                    textShadow: '0 0 14px rgba(0, 240, 255, 0.85)',
                  }}
                >
                  {nameParts.firstName} {nameParts.lastName}
                </h2>
                <div
                  className="font-medium text-[#00ff88] mt-1 mb-2.5 sm:mb-3"
                  style={{
                    fontSize: 'clamp(10px, 1.55vw, 13px)',
                    textShadow: '0 0 8px rgba(0, 255, 136, 0.65)',
                  }}
                >
                  {uvMetrics}
                </div>
                <div
                  className="grid grid-cols-2 gap-x-3 gap-y-1 sm:gap-y-1.5 text-[#e0f7ff]"
                  style={{
                    fontSize: 'clamp(9.5px, 1.45vw, 12.5px)',
                    textShadow: '0 0 6px rgba(0, 240, 255, 0.6)',
                  }}
                >
                  {UV_SKILLS.map((skill) => (
                    <div key={skill} className="truncate">
                      <span className="font-bold text-[#00ff88]">• </span>
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* UV Ticker */}
            <div
              className="relative py-1.5 px-2.5 rounded-[4px] font-mono tracking-[0.14em] text-center text-white whitespace-nowrap overflow-hidden text-ellipsis"
              style={{
                fontSize: 'clamp(8.5px, 1.25vw, 11px)',
                background:
                  'linear-gradient(90deg, rgba(255, 51, 102, 0.25), rgba(0, 240, 255, 0.22), rgba(0, 255, 136, 0.25))',
                border: '1px solid rgba(0, 240, 255, 0.45)',
                textShadow: '0 0 8px rgba(0, 240, 255, 0.8)',
              }}
            >
              {locationLabel} • {handleUpper} • {data.year} • AI/ML • FULL-STACK • VERIFIED
            </div>

            {/* UV MRZ */}
            <div
              className="relative border-t border-[rgba(0,255,136,0.35)] pt-2 text-[#00ff88] leading-[1.45] tracking-[0.13em] whitespace-pre overflow-hidden"
              style={{
                fontFamily: "'Courier New', ui-monospace, monospace",
                fontSize: 'clamp(8.5px, 1.5vw, 13px)',
                textShadow: '0 0 10px rgba(0, 255, 136, 0.75)',
              }}
            >
              {`${mrzLine1}\n${mrzLine2}`}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap justify-center items-center gap-[10px]">
        <div className="w-full text-center text-[12.5px] text-[#94a3b8] mb-1">
          {!globalUv
            ? 'Click Reveal hidden UV ink above (or below) to activate the 365nm UV torch'
            : uvLocked
              ? 'Full 365nm UV mode locked — tilt card for holographic foil shimmer'
              : 'Hover or drag across the card to scan with 365nm UV light'}
        </div>

        <button
          type="button"
          onClick={handleToggleUv}
          className="px-[18px] py-[9px] rounded-full text-[13px] font-medium text-[#00f0ff] bg-[rgba(0,240,255,0.08)] hover:bg-[rgba(0,240,255,0.2)] border border-[rgba(0,240,255,0.5)] hover:shadow-[0_0_14px_rgba(0,240,255,0.35)] transition-all cursor-pointer"
        >
          {!globalUv
            ? 'Reveal hidden UV ink'
            : uvLocked
              ? 'Back to Flashlight Mode'
              : 'Lock Full UV Mode'}
        </button>

        <button
          type="button"
          onClick={handleDownloadVCard}
          className="px-[18px] py-[9px] rounded-full text-[13px] font-medium text-[#e2e8f0] bg-white/[0.06] hover:bg-white/[0.14] border border-white/25 transition-colors cursor-pointer"
        >
          Download Contact (.vcf)
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-[16px] py-[9px] rounded-full text-[13px] font-medium text-[#e2e8f0] bg-white/[0.06] hover:bg-white/[0.14] border border-white/25 transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Change photo</span>
        </button>

        {data.photoDataUrl && data.photoDataUrl !== DEFAULT_PORTRAIT_URL && (
          <button
            type="button"
            onClick={() => {
              onUpdatePhoto(DEFAULT_PORTRAIT_URL);
              onSnapSound?.();
            }}
            aria-label="Reset to default portrait"
            title="Reset to default portrait"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#e2e8f0] bg-white/[0.06] hover:bg-[#b9382c] border border-white/25 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}

        {uploadError && (
          <p className="w-full text-center text-xs text-[#ff8da3]">{uploadError}</p>
        )}
      </div>
    </div>
  );
};
