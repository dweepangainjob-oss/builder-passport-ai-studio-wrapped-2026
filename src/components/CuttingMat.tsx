import React from 'react';

const TOP_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const SIDE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const CuttingMat: React.FC<{
  children: React.ReactNode;
  highContrast?: boolean;
  uvBackdrop?: boolean;
  globalUv?: boolean;
}> = ({ children, highContrast = false, uvBackdrop = false, globalUv = false }) => {
  const isUv = uvBackdrop || globalUv;
  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden flex flex-col transition-colors duration-500 ${
        uvBackdrop
          ? 'bg-[radial-gradient(ellipse_at_50%_40%,#07166e_0%,#030842_55%,#010220_100%)]'
          : globalUv
            ? 'bg-[radial-gradient(ellipse_at_50%_35%,#10204f_0%,#0b1738_55%,#060d22_100%)]'
            : highContrast
              ? 'bg-[#0f2419]'
              : 'cutting-mat-bg'
      }`}
    >
      {/* Subtle architectural coordinate grid inside frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 select-none transition-opacity duration-500 ${
          isUv ? 'opacity-30' : highContrast ? 'opacity-25' : 'opacity-100'
        }`}
      >
        <div className="absolute inset-x-6 inset-y-8 sm:inset-x-10 sm:inset-y-10 border border-[#e7f0e6]/22">
          <div
            className="absolute inset-0 opacity-65"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(232, 242, 231, 0.14) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(232, 242, 231, 0.14) 1px, transparent 1px),
                linear-gradient(to right, rgba(232, 242, 231, 0.045) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(232, 242, 231, 0.045) 1px, transparent 1px)
              `,
              backgroundSize: '10% 11.111%, 10% 11.111%, 2% 2.222%, 2% 2.222%',
            }}
          />

          <div className="absolute -top-6 inset-x-0 flex justify-between items-center font-mono text-[10px] sm:text-xs text-[#e7f0e6]/48 tabular-nums">
            {TOP_NUMBERS.map((n) => (
              <span key={`t-${n}`} className="relative flex flex-col items-center w-0">
                <span className="leading-none">{n}</span>
                <span className="mt-1.5 h-1.5 w-px bg-[#e7f0e6]/35" />
              </span>
            ))}
          </div>

          <div className="absolute -bottom-6 inset-x-0 flex justify-between items-center font-mono text-[10px] sm:text-xs text-[#e7f0e6]/48 tabular-nums">
            {TOP_NUMBERS.map((n) => (
              <span key={`b-${n}`} className="relative flex flex-col items-center w-0">
                <span className="mb-1.5 h-1.5 w-px bg-[#e7f0e6]/35" />
                <span className="leading-none">{n}</span>
              </span>
            ))}
          </div>

          <div className="absolute -left-5 sm:-left-6 inset-y-0 flex flex-col justify-between items-center font-mono text-[10px] sm:text-xs text-[#e7f0e6]/48 tabular-nums">
            {SIDE_NUMBERS.map((n) => (
              <span key={`l-${n}`} className="relative flex items-center h-0">
                <span className="leading-none">{n}</span>
                <span className="ml-1.5 w-1.5 h-px bg-[#e7f0e6]/35" />
              </span>
            ))}
          </div>

          <div className="absolute -right-5 sm:-right-6 inset-y-0 flex flex-col justify-between items-center font-mono text-[10px] sm:text-xs text-[#e7f0e6]/48 tabular-nums">
            {SIDE_NUMBERS.map((n) => (
              <span key={`r-${n}`} className="relative flex items-center h-0">
                <span className="mr-1.5 w-1.5 h-px bg-[#e7f0e6]/35" />
                <span className="leading-none">{n}</span>
              </span>
            ))}
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 opacity-25">
            <div className="absolute top-1/2 inset-x-0 h-px bg-[#e7f0e6]" />
            <div className="absolute left-1/2 inset-y-0 w-px bg-[#e7f0e6]" />
          </div>
        </div>

        {!highContrast && (
          <>
            <div
              className="absolute -top-[18%] -left-[12%] w-[65vw] h-[65vw] max-w-[900px] max-h-[900px] rounded-full opacity-25 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(226, 240, 198, 0.42) 0%, rgba(164, 212, 160, 0.14) 48%, transparent 72%)',
              }}
            />
            <svg
              className="leaf-shadow-a absolute -top-16 -right-12 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] opacity-[0.18] blur-[10px]"
              viewBox="0 0 600 600"
              fill="#06180d"
            >
              <path d="M560,40 C480,10 380,45 340,120 C310,178 335,230 370,260 C410,200 475,155 565,120 Z" />
              <path d="M600,190 C505,170 405,215 370,295 C345,355 375,410 420,435 C460,365 520,310 605,275 Z" />
              <path d="M475,85 C420,105 330,175 265,245 C290,265 330,275 375,245 C420,210 465,145 495,95 Z" />
              <path d="M520,340 C450,355 385,405 360,468 C395,480 445,465 490,425 C530,390 565,360 580,335 Z" />
              <circle cx="295" cy="145" r="22" opacity="0.5" />
              <circle cx="240" cy="310" r="16" opacity="0.45" />
            </svg>
            <svg
              className="leaf-shadow-b absolute -bottom-24 -left-16 w-[460px] h-[460px] sm:w-[600px] sm:h-[600px] opacity-[0.16] blur-[12px]"
              viewBox="0 0 600 600"
              fill="#06180d"
            >
              <path d="M40,560 C120,585 225,540 270,465 C305,405 275,345 225,320 C175,390 110,450 20,495 Z" />
              <path d="M-10,360 C85,380 175,335 210,255 C235,195 205,145 155,120 C115,195 55,250 -20,290 Z" />
              <path d="M180,490 C235,470 320,415 370,355 C340,335 295,335 250,370 C205,405 170,450 155,485 Z" />
            </svg>
          </>
        )}
      </div>

      <div className="relative z-10 flex flex-col flex-1 w-full">{children}</div>
    </div>
  );
};
