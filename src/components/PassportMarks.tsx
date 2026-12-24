import React from 'react';

/**
 * Halftone / dot-matrix geometric compass-globe emblem embossed on the navy passport cover.
 */
export const HalftoneEmblem: React.FC<{ className?: string }> = ({ className = '' }) => {
  const dots: Array<{ cx: number; cy: number; r: number; o: number }> = [];
  const center = 100;
  const maxRadius = 76;
  const step = 9.2;

  for (let y = 16; y <= 184; y += step) {
    for (let x = 16; x <= 184; x += step) {
      const dx = x - center;
      const dy = y - center;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) continue;

      const angle = Math.atan2(dy, dx);
      // Four-point compass modulation + hollow inner orbital ring
      const cardinal = Math.pow(Math.abs(Math.cos(angle * 2)), 1.6);
      const inRing = dist > 38 && dist < 56;
      const inCenterCore = dist < 24;
      const onOuter = dist > 60 && dist <= maxRadius;

      let r = 0;
      let o = 0.85;

      if (inCenterCore) {
        r = 3.1 - (dist / 24) * 1.1;
        o = 0.95;
      } else if (inRing) {
        const wave = Math.cos(angle * 4) * 0.5 + 0.5;
        r = 1.45 + wave * 1.5;
        o = 0.62 + wave * 0.3;
      } else if (onOuter) {
        r = 1.05 + cardinal * 1.75;
        o = 0.38 + cardinal * 0.52;
      } else {
        // Inner carved channel with subtle cross-hairs
        if (Math.abs(dx) < 6 || Math.abs(dy) < 6) {
          r = 1.55;
          o = 0.65;
        }
      }

      if (r > 0.6) {
        dots.push({
          cx: Number(x.toFixed(1)),
          cy: Number(y.toFixed(1)),
          r: Number(r.toFixed(2)),
          o: Number(o.toFixed(2)),
        });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Crisp subtle outer ring & compass ticks */}
      <circle
        cx="100"
        cy="100"
        r="86"
        stroke="#ebe2cf"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeDasharray="2 5"
      />
      <circle
        cx="100"
        cy="100"
        r="92"
        stroke="#ebe2cf"
        strokeOpacity="0.14"
        strokeWidth="0.75"
      />
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="100"
          y1="4"
          x2="100"
          y2="13"
          stroke="#ebe2cf"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          transform={`rotate(${deg} 100 100)`}
        />
      ))}
      {/* Halftone dot matrix */}
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill="#ebe2cf"
          fillOpacity={d.o}
        />
      ))}
    </svg>
  );
};

/**
 * Deterministic vertical barcode rendered as crisp SVG bars.
 */
export const BarcodeSvg: React.FC<{ seed: string; className?: string }> = ({
  seed,
  className = '',
}) => {
  const bars: Array<{ x: number; w: number }> = [];
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 999983;
  }
  let cursor = 0;
  let i = 0;
  while (cursor < 216) {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    const w = 1.4 + (h % 4) * 1.15;
    if (i % 2 === 0 && cursor + w <= 220) {
      bars.push({ x: cursor, w });
    }
    cursor += w + (i % 2 === 0 ? 1.8 : 1.1);
    i++;
  }

  return (
    <svg
      viewBox="0 0 220 42"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      {bars.map((b, idx) => (
        <rect
          key={idx}
          x={b.x}
          y="0"
          width={b.w}
          height="42"
          fill="currentColor"
        />
      ))}
    </svg>
  );
};

/**
 * Reusable die-cut SVG collector badge stickers for the mat & sticker tray.
 */
export const ShippedBadgeSticker: React.FC<{ year: number; count?: number; className?: string }> = ({
  year,
  count = 7,
  className = '',
}) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <circle cx="60" cy="60" r="56" fill="#f7f3e8" />
    <circle cx="60" cy="60" r="49" fill="#c93b2b" />
    <circle
      cx="60"
      cy="60"
      r="43"
      fill="none"
      stroke="#f7f3e8"
      strokeWidth="1.5"
      strokeDasharray="3 3"
    />
    <text
      x="60"
      y="43"
      textAnchor="middle"
      fill="#f7f3e8"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="8.5"
      fontWeight="600"
      letterSpacing="1.8"
    >
      GITHUB {year}
    </text>
    <text
      x="60"
      y="69"
      textAnchor="middle"
      fill="#f7f3e8"
      fontFamily="Bricolage Grotesque, sans-serif"
      fontSize="26"
      fontWeight="800"
    >
      {count}
    </text>
    <text
      x="60"
      y="86"
      textAnchor="middle"
      fill="#f7f3e8"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="8.5"
      fontWeight="500"
      letterSpacing="1.8"
    >
      REPOS
    </text>
  </svg>
);

export const PromptPilotSticker: React.FC<{ handle?: string; className?: string }> = ({
  handle = 'Markes10',
  className = '',
}) => (
  <svg viewBox="0 0 190 76" className={className} aria-hidden="true">
    <rect x="3" y="3" width="184" height="70" rx="12" fill="#f7f3e8" />
    <rect x="8" y="8" width="174" height="60" rx="8" fill="#14213d" />
    <rect
      x="13"
      y="13"
      width="164"
      height="50"
      rx="5"
      fill="none"
      stroke="#ebe2cf"
      strokeOpacity="0.45"
      strokeWidth="1"
    />
    <text
      x="24"
      y="33"
      fill="#d9c8a9"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="8.5"
      fontWeight="600"
      letterSpacing="1.4"
    >
      AI/ML · FULL-STACK
    </text>
    <text
      x="24"
      y="54"
      fill="#f7f3e8"
      fontFamily="Bricolage Grotesque, sans-serif"
      fontSize="20"
      fontWeight="700"
    >
      {handle.replace(/^@/, '')}
    </text>
    <circle cx="156" cy="38" r="11" fill="#c93b2b" />
    <path d="M150 38h12M158 34l4 4-4 4" stroke="#f7f3e8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SecureChatSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <rect x="6" y="6" width="108" height="108" rx="22" fill="#f7f3e8" />
    <rect x="12" y="12" width="96" height="96" rx="17" fill="#0d2238" />
    {/* Chat bubble */}
    <path
      d="M28 32h64a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8H54l-14 12V80H28a8 8 0 0 1-8-8V40a8 8 0 0 1 8-8z"
      fill="#163554"
      stroke="#38e4ff"
      strokeWidth="2.4"
    />
    {/* Padlock inside bubble */}
    <path
      d="M50 53v-6a10 10 0 0 1 20 0v6"
      fill="none"
      stroke="#f7f3e8"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <rect x="44" y="53" width="32" height="20" rx="4" fill="#38e4ff" />
    <circle cx="60" cy="62" r="2.6" fill="#0d2238" />
    <path d="M60 64.5v3.5" stroke="#0d2238" strokeWidth="2.4" strokeLinecap="round" />
    <text
      x="60"
      y="99"
      textAnchor="middle"
      fill="#9beeff"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="9"
      fontWeight="700"
      letterSpacing="1.2"
    >
      AES + RSA
    </text>
  </svg>
);

export const MedicalOcrSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <circle cx="60" cy="60" r="56" fill="#f7f3e8" />
    <circle cx="60" cy="60" r="49" fill="#175243" />
    <circle cx="60" cy="60" r="42" fill="none" stroke="#a7f3d0" strokeWidth="1.2" strokeDasharray="3 3" />
    {/* Document frame */}
    <rect x="38" y="25" width="44" height="54" rx="5" fill="#f7f3e8" />
    {/* Medical cross */}
    <path d="M55 36h10v8h8v10h-8v8H55v-8h-8V44h8v-8z" fill="#c93b2b" />
    {/* OCR laser scan line */}
    <line x1="30" y1="63" x2="90" y2="63" stroke="#34d399" strokeWidth="3.2" strokeLinecap="round" />
    <text
      x="60"
      y="94"
      textAnchor="middle"
      fill="#f7f3e8"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="9"
      fontWeight="700"
      letterSpacing="1.4"
    >
      ICD-10 OCR
    </text>
  </svg>
);

export const ResumeAnalyzerSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 156 96" className={className} aria-hidden="true">
    <rect x="4" y="4" width="148" height="88" rx="14" fill="#f7f3e8" />
    <rect x="10" y="10" width="136" height="76" rx="10" fill="#2b2140" />
    {/* Document bars */}
    <rect x="22" y="23" width="38" height="5" rx="2.5" fill="#f7f3e8" />
    <rect x="22" y="34" width="50" height="4" rx="2" fill="#c4b5fd" />
    <rect x="22" y="43" width="42" height="4" rx="2" fill="#a78bfa" />
    <rect x="22" y="52" width="46" height="4" rx="2" fill="#c4b5fd" />
    <text
      x="22"
      y="74"
      fill="#fde68a"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="9"
      fontWeight="700"
      letterSpacing="1.2"
    >
      NLP MATCH
    </text>
    {/* Score ring gauge */}
    <circle cx="110" cy="48" r="21" fill="none" stroke="#4c3d6e" strokeWidth="6" />
    <circle
      cx="110"
      cy="48"
      r="21"
      fill="none"
      stroke="#34d399"
      strokeWidth="6"
      strokeDasharray="106 140"
      strokeLinecap="round"
      transform="rotate(-90 110 48)"
    />
    <path
      d="M102 48l5 5 11-11"
      fill="none"
      stroke="#f7f3e8"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const YaraClassifierSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <path
      d="M60 6L106 24v34c0 28-19 48-46 56C33 106 14 86 14 58V24L60 6z"
      fill="#f7f3e8"
    />
    <path
      d="M60 13L99 28.5V57c0 24-16 41-39 48.5C37 98 21 81 21 57V28.5L60 13z"
      fill="#1f1d2b"
    />
    {/* Radar rings */}
    <circle cx="60" cy="54" r="24" fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeOpacity="0.6" />
    <circle cx="60" cy="54" r="14" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeOpacity="0.85" />
    <line x1="60" y1="54" x2="77" y2="39" stroke="#f87171" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="60" cy="54" r="4" fill="#fbbf24" />
    <circle cx="71" cy="45" r="2.5" fill="#f87171" />
    <text
      x="60"
      y="93"
      textAnchor="middle"
      fill="#fef3c7"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="9.5"
      fontWeight="700"
      letterSpacing="1.6"
    >
      YARA
    </text>
  </svg>
);

export const AiCrmSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 156 96" className={className} aria-hidden="true">
    <rect x="4" y="4" width="148" height="88" rx="14" fill="#f7f3e8" />
    <rect x="10" y="10" width="136" height="76" rx="10" fill="#182a4a" />
    {/* Rising mini CRM bars */}
    <rect x="24" y="49" width="12" height="19" rx="2" fill="#38bdf8" />
    <rect x="41" y="41" width="12" height="27" rx="2" fill="#818cf8" />
    <rect x="58" y="31" width="12" height="37" rx="2" fill="#34d399" />
    {/* Trend line */}
    <path
      d="M28 43 L47 34 L64 25 L80 29"
      fill="none"
      stroke="#fde68a"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="80" cy="29" r="3" fill="#fde68a" />
    <text
      x="90"
      y="43"
      fill="#f7f3e8"
      fontFamily="Bricolage Grotesque, sans-serif"
      fontSize="14"
      fontWeight="800"
    >
      CRM
    </text>
    <text
      x="90"
      y="57"
      fill="#93c5fd"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="9.5"
      fontWeight="700"
      letterSpacing="0.8"
    >
      + PIM
    </text>
    <text
      x="90"
      y="70"
      fill="#a7f3d0"
      fontFamily="IBM Plex Mono, monospace"
      fontSize="7"
      fontWeight="600"
      letterSpacing="0.9"
    >
      AI AGENTS
    </text>
  </svg>
);
