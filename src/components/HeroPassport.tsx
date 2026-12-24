import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { Pencil, ArrowRight } from 'lucide-react';
import { APP_BASE_URL, WrappedData } from '../types/wrapped';
import { HalftoneEmblem, BarcodeSvg } from './PassportMarks';
import { UvInkNote } from './UvInk';

interface HeroPassportProps {
  data: WrappedData;
  isOpening: boolean;
  onOpen: () => void;
  onEditName: () => void;
  globalUv?: boolean;
}

export const HeroPassport: React.FC<HeroPassportProps> = ({
  data,
  isOpening,
  onOpen,
  onEditName,
  globalUv = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const prefersReduced = useReducedMotion();

  // Normalized cursor coordinates (-1..1)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 190, damping: 22, mass: 0.55 };
  const mx = useSpring(rawX, springConfig);
  const my = useSpring(rawY, springConfig);

  // 3D book tilt
  const rotateY = useTransform(mx, [-1, 1], [-11, 11]);
  const rotateX = useTransform(my, [-1, 1], [9, -9]);

  // Parallax shifts for tucked stickers (different depth layers)
  const moonX = useTransform(mx, [-1, 1], [-18, 18]);
  const moonY = useTransform(my, [-1, 1], [-12, 12]);
  const lighthouseX = useTransform(mx, [-1, 1], [22, -22]);
  const lighthouseY = useTransform(my, [-1, 1], [-14, 14]);
  const alpineX = useTransform(mx, [-1, 1], [-24, 24]);
  const alpineY = useTransform(my, [-1, 1], [16, -16]);
  const leafX = useTransform(mx, [-1, 1], [16, -16]);
  const leafY = useTransform(my, [-1, 1], [10, -10]);
  const tagX = useTransform(mx, [-1, 1], [-28, 28]);
  const tagY = useTransform(my, [-1, 1], [-16, 16]);

  // Subtle foil glare sheen
  const sheenX = useTransform(mx, [-1, 1], ['15%', '85%']);
  const sheenY = useTransform(my, [-1, 1], ['15%', '85%']);
  const sheenBg = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x} ${y}, rgba(242, 232, 206, 0.14) 0%, transparent 56%)`,
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || isOpening || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawX.set(Math.max(-1, Math.min(1, nx)));
    rawY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center w-full flex-1 px-6 pt-4 pb-10 sm:py-6 select-none"
    >
      {/* Main interactive stage */}
      <div className="relative flex items-center justify-center w-full max-w-[660px] min-h-[430px] sm:min-h-[520px] perspective-1400">
        {/* === LAYERED STICKERS TUCKED BEHIND PASSPORT === */}

        {/* 1. Dark "Greetings from..." moon stamp peeking from top */}
        <motion.div
          style={prefersReduced ? undefined : { x: moonX, y: moonY }}
          initial={{ opacity: 0, y: 24, rotate: -14 }}
          animate={{
            opacity: isOpening ? 0.35 : 1,
            y: isOpening ? -26 : hovered ? -12 : 0,
            x: isOpening ? -18 : 0,
            rotate: hovered ? -11 : -8,
            scale: hovered ? 1.03 : 1,
          }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -top-2 sm:-top-5 left-[18%] sm:left-[23%] z-0 w-[124px] h-[124px] sm:w-[148px] sm:h-[148px] rounded-full p-1.5 bg-[#f4efe3] shadow-[0_18px_36px_rgba(5,18,10,0.46)]"
        >
          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#1e223d]">
            <img
              src={`${APP_BASE_URL}src/assets/images/decal_ai_council_1797916429692.jpg`}
              alt="AI Council multi-agent decal"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.12]"
            />
            {/* Curved "AI Council · Multi-Agent" arc caption */}
            <svg
              viewBox="0 0 140 140"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="moonTopArc"
                  d="M 18,70 A 52,52 0 1,1 122,70"
                />
              </defs>
              <text
                fill="#ebe2cf"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="8.5"
                fontWeight="600"
                letterSpacing="2.2"
              >
                <textPath href="#moonTopArc" startOffset="50%" textAnchor="middle">
                  AI COUNCIL · 2026
                </textPath>
              </text>
            </svg>
          </div>
        </motion.div>

        {/* 2. Botanical compass sticker peeking left */}
        <motion.div
          style={prefersReduced ? undefined : { x: leafX, y: leafY }}
          initial={{ opacity: 0, x: 24, rotate: -10 }}
          animate={{
            opacity: isOpening ? 0.25 : 1,
            x: isOpening ? -40 : hovered ? -14 : 0,
            rotate: hovered ? -14 : -10,
            scale: hovered ? 1.03 : 1,
          }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none hidden sm:block absolute bottom-[18%] left-[5%] md:left-[8%] z-0 w-[124px] h-[124px] rounded-2xl p-1.5 bg-[#f4efe3] shadow-[0_18px_36px_rgba(5,18,10,0.44)]"
        >
          <div className="w-full h-full rounded-[10px] overflow-hidden bg-[#f4efe3]">
            <img
              src={`${APP_BASE_URL}src/assets/images/decal_goa_cse_1797916430181.jpg`}
              alt="Goa B.E. CSE decal"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.42]"
            />
          </div>
        </motion.div>

        {/* 3. Coastal beacon postage sticker peeking upper-right */}
        <motion.div
          style={prefersReduced ? undefined : { x: lighthouseX, y: lighthouseY }}
          initial={{ opacity: 0, x: -24, rotate: 6 }}
          animate={{
            opacity: isOpening ? 0.3 : 1,
            x: isOpening ? 38 : hovered ? 16 : 0,
            y: hovered ? -8 : 0,
            rotate: hovered ? 14 : 10,
            scale: hovered ? 1.03 : 1,
          }}
          transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute top-[12%] right-[6%] sm:right-[11%] z-0 w-[108px] sm:w-[136px] aspect-[3/4] rounded-[6px] p-1 bg-[#f4efe3] shadow-[0_18px_36px_rgba(5,18,10,0.45)]"
        >
          <div className="w-full h-full overflow-hidden rounded-[3px] bg-[#ebe4d4]">
            <img
              src={`${APP_BASE_URL}src/assets/images/decal_smart_tire_1797916430497.jpg`}
              alt="Smart Tire Analyzer decal"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.06]"
            />
          </div>
        </motion.div>

        {/* 4. Alpine dusk travel decal peeking mid-right */}
        <motion.div
          style={prefersReduced ? undefined : { x: alpineX, y: alpineY }}
          initial={{ opacity: 0, x: -20, rotate: -4 }}
          animate={{
            opacity: isOpening ? 0.25 : 1,
            x: isOpening ? 44 : hovered ? 20 : 0,
            rotate: hovered ? -7 : -4,
            scale: hovered ? 1.03 : 1,
          }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none hidden sm:block absolute bottom-[28%] right-[3%] md:right-[5%] z-0 w-[144px] aspect-[4/3] rounded-[10px] p-1.5 bg-[#f4efe3] shadow-[0_18px_36px_rgba(5,18,10,0.44)]"
        >
          <div className="w-full h-full overflow-hidden rounded-[6px] bg-[#f4efe3]">
            <img
              src={`${APP_BASE_URL}src/assets/images/decal_career_internships_1797916429380.jpg`}
              alt="4 Internships career decal"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.04]"
            />
          </div>
        </motion.div>

        {/* 5. Red/white boarding-pass tag peeking bottom-right */}
        <motion.div
          style={prefersReduced ? undefined : { x: tagX, y: tagY }}
          initial={{ opacity: 0, y: 20, rotate: 4 }}
          animate={{
            opacity: isOpening ? 0.2 : 1,
            x: isOpening ? 36 : hovered ? 14 : 0,
            y: isOpening ? 22 : hovered ? 10 : 0,
            rotate: hovered ? 9 : 6,
          }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute bottom-1 sm:bottom-4 right-[4%] sm:right-[10%] z-0 w-[178px] sm:w-[214px] rounded-[10px] overflow-hidden bg-[#f8f5ee] text-[#14213d] shadow-[0_22px_40px_rgba(5,18,10,0.48)] border border-white/70"
        >
          <div className="bg-[#c93b2b] px-3 py-1.5 flex items-center justify-between text-[#f8f5ee]">
            <span className="font-mono text-[9px] font-semibold tracking-[0.14em]">
              BOARDING PASS
            </span>
            <span className="font-mono text-[9px] font-semibold tabular-nums">
              {data.year}
            </span>
          </div>
          <div className="px-3 py-2.5 flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-base font-bold tracking-tight text-[#14213d]">
                AIS
              </span>
              <span className="font-mono text-[9px] text-[#6d7484]">··· ✈ ···</span>
              <span className="font-display text-base font-bold tracking-tight text-[#14213d]">
                26X
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-[#c9c2b2] pt-1.5">
              <span className="font-mono text-[9px] text-[#5e6574] truncate max-w-[100px]">
                {data.handle}
              </span>
              <span className="font-mono text-[9px] font-semibold text-[#c93b2b] tabular-nums">
                {data.projectsCount} REPOS
              </span>
            </div>
            <BarcodeSvg
              seed={`${data.passportNo}-${data.builderName}`}
              className="w-full h-4 text-[#14213d]/85"
            />
          </div>
        </motion.div>

        {/* === SOFT DYNAMIC CONTACT SHADOW === */}
        <motion.div
          aria-hidden="true"
          animate={{
            scale: hovered && !isOpening ? 0.96 : 1,
            y: hovered && !isOpening ? 28 : 16,
            opacity: isOpening ? 0.28 : hovered ? 0.56 : 0.46,
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute w-[270px] sm:w-[325px] h-[380px] sm:h-[446px] rounded-[24px] bg-[#04140a] blur-2xl"
        />

        {/* === 3D INTERACTIVE PASSPORT BOOK === */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : {
                  rotateX: isOpening ? 0 : rotateX,
                  rotateY: isOpening ? -4 : rotateY,
                  transformStyle: 'preserve-3d',
                }
          }
          animate={{
            y: hovered && !isOpening ? -8 : 0,
            scale: isOpening ? 1.04 : 1,
            x: isOpening ? 56 : 0,
          }}
          transition={{ duration: isOpening ? 0.55 : 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-[268px] sm:w-[326px] h-[378px] sm:h-[448px] preserve-3d"
        >
          {/* Inner cream page block (visible along right edge & revealed when cover flips open) */}
          <div className="absolute inset-0 left-[4px] rounded-l-[4px] rounded-r-[16px] paper-surface border border-[#d6cebc] shadow-[6px_10px_28px_rgba(4,16,8,0.36)] overflow-hidden flex flex-col justify-between p-6 sm:p-7 text-[#14213d]">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  'linear-gradient(90deg, rgba(16,24,42,0.22) 0%, rgba(16,24,42,0.05) 45%, transparent 100%)',
              }}
            />
            {/* Stacked paper edge lines on right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 inset-y-2 w-[6px]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(120,108,86,0.24) 0px, rgba(120,108,86,0.24) 1px, transparent 1px, transparent 2px)',
              }}
            />

            <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#5c6475] tracking-[0.14em]">
              <span>P. 01</span>
              <span>AI STUDIO</span>
            </div>

            <div className="relative z-10 flex flex-col items-start gap-2 my-auto pl-2">
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#b9382c] font-semibold">
                EX LIBRIS · {data.year}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-[1.08] tracking-tight text-[#14213d]">
                This passport belongs to {data.builderName}.
              </h2>
              <p className="text-xs text-[#535b6c] leading-relaxed mt-1">
                {data.roleTitle}. {data.internshipsCount} internships, {data.projectsCount} GitHub projects, and {data.educationSummary}.
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-[#d7cfbe] pt-3 font-mono text-[10px] text-[#5c6475] tabular-nums">
              <span>{data.passportNo}</span>
              <span>{data.homeBase}</span>
            </div>
          </div>

          {/* Right-edge page thickness bevel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[6px] bottom-[6px] -right-[6px] w-[8px] rounded-r-[4px]"
            style={{
              background:
                'linear-gradient(180deg, #ede6d6 0%, #dcd3be 50%, #cfc5ae 100%)',
              boxShadow: 'inset -2px 0 3px rgba(0,0,0,0.16)',
            }}
          />

          {/* Hinged Front Pebbled-Leather Cover */}
          <motion.button
            type="button"
            onClick={onOpen}
            aria-label={`Open ${data.builderName}'s Builder Passport`}
            initial={false}
            animate={{
              rotateY: isOpening ? -140 : 0,
            }}
            transition={{
              duration: 0.72,
              ease: [0.28, 0.08, 0.22, 1],
            }}
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
            className="group relative z-20 w-full h-full rounded-l-[6px] rounded-r-[18px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ebe2cf] focus-visible:ring-offset-4 focus-visible:ring-offset-[#1b5330]"
          >
            {/* Front face */}
            <div className="backface-hidden absolute inset-0 rounded-l-[6px] rounded-r-[18px] leather-surface passport-stitch shadow-[0_24px_50px_rgba(4,16,8,0.52),inset_0_1px_0_rgba(255,255,255,0.14)] overflow-hidden flex flex-col justify-between p-6 sm:p-7 text-left">
              {/* Spine crease rib */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-7"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(4,9,20,0.6) 0%, rgba(255,255,255,0.08) 28%, rgba(4,9,20,0.34) 44%, transparent 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-[14px] w-px bg-black/45"
              />

              {/* Subtle inner blind-debossed frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[11px] left-[22px] rounded-r-[10px] rounded-l-[2px] border border-dashed border-[#ebe2cf]/16"
              />

              {/* Subtle light sheen tracking cursor */}
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: sheenBg }}
                />
              )}

              {/* Cover Top Row: AI STUDIO — 2026 */}
              <div className="relative z-10 flex items-center justify-between pl-2">
                <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] foil-text opacity-90">
                  AI STUDIO
                </span>
                <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] foil-text opacity-90 tabular-nums">
                  {data.year}
                </span>
              </div>

              {/* Cover Center: Halftone Geometric Emblem + Title */}
              <div className="relative z-10 flex flex-col items-center justify-center my-auto pl-2">
                <div className="w-[152px] h-[152px] sm:w-[186px] sm:h-[186px] transition-transform duration-300 group-hover:scale-[1.03]">
                  <HalftoneEmblem className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
                </div>
                <div className="mt-3 sm:mt-4 text-center">
                  <p className="font-display text-[20px] sm:text-[24px] font-bold tracking-[0.06em] foil-text leading-tight">
                    BUILDER
                  </p>
                  <p className="font-display text-[20px] sm:text-[24px] font-bold tracking-[0.06em] foil-text leading-tight">
                    PASSPORT
                  </p>
                </div>
              </div>

              {/* Cover Bottom: Builder Name */}
              <div className="relative z-10 pl-2 flex flex-col items-center text-center gap-2">
                <div className="w-12 h-px bg-[#ebe2cf]/30" />
                <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] foil-text truncate max-w-full">
                  {data.builderName.toUpperCase()}
                </span>
                <span className="font-mono text-[9px] tracking-[0.2em] text-[#ebe2cf]/45">
                  {data.homeBase}
                </span>
                <UvInkNote active={globalUv} tone="cyan" className="text-[8px]">
                  15.3982° N · 73.8113° E · UV AUTH
                </UvInkNote>
              </div>
            </div>

            {/* Back face of hinged front cover (inside navy endpaper) */}
            <div
              className="backface-hidden absolute inset-0 rounded-r-[6px] rounded-l-[18px] leather-surface border-l border-[#ebe2cf]/15"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <div className="absolute inset-5 rounded-md border border-[#ebe2cf]/15 flex items-end justify-start p-4">
                <span className="font-mono text-[9px] tracking-[0.18em] text-[#ebe2cf]/45">
                  EDITION {data.year}
                </span>
              </div>
            </div>
          </motion.button>
        </motion.div>
      </div>

      {/* Quiet below-mat interaction line */}
      <div className="relative z-20 mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-[#e7f0e6]/80">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-2 font-medium text-[#f5f1e6] hover:text-white transition-colors cursor-pointer whitespace-nowrap group"
        >
          <span>Open passport</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </button>

        <span aria-hidden="true" className="text-[#e7f0e6]/30">
          ·
        </span>

        <button
          type="button"
          onClick={onEditName}
          className="inline-flex items-center gap-1.5 text-[#e7f0e6]/75 hover:text-[#f5f1e6] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Pencil className="w-3 h-3" />
          <span>Edit name</span>
        </button>
      </div>
    </div>
  );
};
