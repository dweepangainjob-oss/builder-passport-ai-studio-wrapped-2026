import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, RotateCw, Flashlight, ArrowUpRight } from 'lucide-react';
import {
  STICKER_ASSETS,
  PlacedSticker,
  StickerAsset,
  STORAGE_KEY_STICKERS,
  WrappedData,
} from '../types/wrapped';
import {
  AiCrmSticker,
  SecureChatSticker,
  MedicalOcrSticker,
  ResumeAnalyzerSticker,
  YaraClassifierSticker,
} from './PassportMarks';

interface StickerMatSlideProps {
  data: WrappedData;
  onSnapSound?: () => void;
  globalUv?: boolean;
  onToggleUv?: () => void;
}

function getInitialStickers(): PlacedSticker[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_STICKERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        Array.isArray(parsed) &&
        parsed.length === STICKER_ASSETS.length &&
        parsed.every((p: PlacedSticker) => STICKER_ASSETS.some((a) => a.id === p.id))
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return STICKER_ASSETS.map((s, idx) => ({
    id: s.id,
    x: s.defaultX,
    y: s.defaultY,
    rotate: s.defaultRotate,
    z: idx + 1,
    placed: true,
  }));
}

function accentColors(accent: StickerAsset['uvAccent']) {
  if (accent === 'green') {
    return {
      text: '#00ff88',
      border: 'rgba(0, 255, 136, 0.78)',
      glow: '0 0 22px rgba(0, 255, 136, 0.36), inset 0 0 18px rgba(0, 255, 136, 0.14)',
    };
  }
  if (accent === 'violet') {
    return {
      text: '#c084fc',
      border: 'rgba(192, 132, 252, 0.78)',
      glow: '0 0 22px rgba(168, 85, 247, 0.4), inset 0 0 18px rgba(168, 85, 247, 0.15)',
    };
  }
  return {
    text: '#00f0ff',
    border: 'rgba(0, 240, 255, 0.8)',
    glow: '0 0 22px rgba(0, 240, 255, 0.4), inset 0 0 18px rgba(0, 240, 255, 0.15)',
  };
}

export const StickerMatSlide: React.FC<StickerMatSlideProps> = ({
  data,
  onSnapSound,
  globalUv = false,
  onToggleUv,
}) => {
  const matRef = useRef<HTMLDivElement>(null);
  const uvLayerRef = useRef<HTMLDivElement>(null);
  const uvHaloRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const uvTwinRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [stickers, setStickers] = useState<PlacedSticker[]>(getInitialStickers);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matScale, setMatScale] = useState(1);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [uvLocked, setUvLocked] = useState(false);
  const isDraggingRef = useRef(false);
  const topZRef = useRef<number>(stickers.reduce((m, s) => Math.max(m, s.z), 7));

  // Reset local full-UV lock whenever global UV is turned off
  useEffect(() => {
    if (!globalUv) setUvLocked(false);
  }, [globalUv]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const el = matRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const w = el.clientWidth;
      setMatScale(w < 540 ? 0.52 : w < 760 ? 0.76 : 1);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STICKERS, JSON.stringify(stickers));
    } catch {
      // ignore storage errors
    }
  }, [stickers]);

  // Procedural animated guilloché waves on the UV mat layer (matching UV Security card)
  useEffect(() => {
    const canvas = canvasRef.current;
    const mat = matRef.current;
    if (!canvas || !mat) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const lines = [
      { color: '#00ff88', offset: 0.25, amp: 12, freq: 0.01, speed: 0.016 },
      { color: '#00f0ff', offset: 0.45, amp: 16, freq: 0.0085, speed: 0.013 },
      { color: '#a855f7', offset: 0.62, amp: 14, freq: 0.0095, speed: 0.011 },
      { color: '#00ff88', offset: 0.78, amp: 13, freq: 0.011, speed: 0.017 },
      { color: '#00f0ff', offset: 0.88, amp: 10, freq: 0.013, speed: 0.015 },
    ];

    const resize = () => {
      canvas.width = mat.clientWidth || 960;
      canvas.height = mat.clientHeight || 405;
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      lines.forEach((line) => {
        ctx.beginPath();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 1.25;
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
    ro.observe(mat);

    return () => {
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  // Direct DOM flashlight mask updates for buttery 60fps cursor tracking (only when globalUv is active)
  const updateBeam = useCallback(
    (clientX: number, clientY: number) => {
      const mat = matRef.current;
      const uvLayer = uvLayerRef.current;
      if (!mat || !uvLayer || !globalUv || uvLocked) return;
      const rect = mat.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const mask = `radial-gradient(circle clamp(115px, 20vw, 175px) at ${x}px ${y}px, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)`;
      uvLayer.style.webkitMaskImage = mask;
      uvLayer.style.maskImage = mask;

      if (uvHaloRef.current) {
        uvHaloRef.current.style.opacity = '1';
        uvHaloRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
    },
    [globalUv, uvLocked],
  );

  const resetBeam = useCallback(() => {
    if (uvLocked) return;
    if (uvLayerRef.current) {
      const mask =
        'radial-gradient(circle clamp(115px, 20vw, 175px) at -400px -400px, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)';
      uvLayerRef.current.style.webkitMaskImage = mask;
      uvLayerRef.current.style.maskImage = mask;
    }
    if (uvHaloRef.current) {
      uvHaloRef.current.style.opacity = '0';
    }
  }, [uvLocked]);

  useEffect(() => {
    if (!uvLayerRef.current) return;
    if (!globalUv) {
      resetBeam();
    } else if (uvLocked) {
      uvLayerRef.current.style.webkitMaskImage = 'none';
      uvLayerRef.current.style.maskImage = 'none';
      if (uvHaloRef.current) uvHaloRef.current.style.opacity = '0';
    } else {
      resetBeam();
    }
  }, [globalUv, uvLocked, resetBeam]);

  const handleToggleLock = () => {
    if (!globalUv) {
      onToggleUv?.();
      return;
    }
    setUvLocked((prev) => !prev);
    onSnapSound?.();
  };

  const bringToFront = (id: string) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, z: nextZ } : s)));
    setSelectedId(id);
  };

  const togglePlaced = (asset: StickerAsset) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setStickers((prev) =>
      prev.map((s) =>
        s.id === asset.id
          ? {
              ...s,
              placed: !s.placed,
              x: !s.placed ? asset.defaultX * 0.4 : s.x,
              y: !s.placed ? asset.defaultY * 0.4 : s.y,
              z: nextZ,
            }
          : s,
      ),
    );
    setSelectedId(asset.id);
    onSnapSound?.();
  };

  const rotateSticker = (id: string, delta = 14) => {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, rotate: s.rotate + delta } : s)),
    );
    onSnapSound?.();
  };

  const updateOffset = (id: string, dx: number, dy: number) => {
    setStickers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, x: s.x + dx / matScale, y: s.y + dy / matScale }
          : s,
      ),
    );
    onSnapSound?.();
  };

  const resetLayout = () => {
    const fresh = STICKER_ASSETS.map((s, idx) => ({
      id: s.id,
      x: s.defaultX,
      y: s.defaultY,
      rotate: s.defaultRotate,
      z: idx + 1,
      placed: true,
    }));
    topZRef.current = fresh.length;
    setStickers(fresh);
    setSelectedId(null);
    onSnapSound?.();
  };

  const placedCount = stickers.filter((s) => s.placed).length;
  const selectedAsset = STICKER_ASSETS.find((a) => a.id === selectedId);
  const scaleFactor = matScale < 0.65 ? 0.72 : matScale < 0.85 ? 0.86 : 1;

  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-5 gap-3.5">
      {/* Header row above mat */}
      <div className="w-full max-w-[960px] flex flex-wrap items-end justify-between gap-3">
        <div>
          <span
            className="font-mono text-[10px] tracking-[0.18em] transition-colors duration-300"
            style={{ color: globalUv ? '#00f0ff' : 'rgba(235, 226, 207, 0.78)' }}
          >
            {!globalUv
              ? `PROJECT DECALS · ${placedCount} OF ${STICKER_ASSETS.length} ON MAT`
              : uvLocked
                ? `UV-365NM LOCKED · ${placedCount} OF ${STICKER_ASSETS.length} PROJECT DECALS`
                : `HOVER TO SCAN WITH 365NM UV · ${placedCount} OF ${STICKER_ASSETS.length} DECALS`}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f1e6] leading-tight">
            {uvLocked ? 'Full UV project specs revealed' : `Your ${data.projectsCount} GitHub project decals`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLock}
            aria-pressed={globalUv}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
              globalUv
                ? 'bg-[rgba(0,240,255,0.16)] text-[#00f0ff] border-[#00f0ff] shadow-[0_0_16px_rgba(0,240,255,0.4)]'
                : 'bg-[rgba(0,240,255,0.08)] hover:bg-[rgba(0,240,255,0.2)] text-[#00f0ff] border-[rgba(0,240,255,0.5)] hover:shadow-[0_0_14px_rgba(0,240,255,0.35)]'
            }`}
          >
            <Flashlight className="w-3.5 h-3.5" />
            <span>
              {!globalUv
                ? 'Reveal hidden UV ink'
                : uvLocked
                  ? 'Back to Flashlight Mode'
                  : 'Lock Full UV Mode'}
            </span>
          </button>

          {selectedAsset && (
            <a
              href={selectedAsset.uvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#f4efe3] text-[#14213d] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap"
            >
              <span>Open repo</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {selectedId && (
            <button
              type="button"
              onClick={() => rotateSticker(selectedId, 15)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ebe2cf] text-[#14213d] text-xs font-semibold hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate</span>
            </button>
          )}
          <button
            type="button"
            onClick={resetLayout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0d2d19]/55 hover:bg-[#0d2d19]/80 border border-[#e7f0e6]/18 text-xs font-medium text-[#f5f1e6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset mat</span>
          </button>
        </div>
      </div>

      {/* Interactive Dual-Layer UV Mat Board (Daylight Draggable + Masked UV Flashlight Twin Layer) */}
      <div
        ref={matRef}
        onMouseMove={(e) => updateBeam(e.clientX, e.clientY)}
        onMouseLeave={resetBeam}
        onTouchMove={(e) => {
          if (isDraggingRef.current) return;
          const touch = e.touches[0];
          if (touch) updateBeam(touch.clientX, touch.clientY);
        }}
        onTouchEnd={() => {
          if (!isDraggingRef.current) resetBeam();
        }}
        onClick={() => setSelectedId(null)}
        className="relative w-full max-w-[960px] h-[360px] sm:h-[405px] rounded-2xl border border-[#e7f0e6]/24 bg-[#103820]/45 shadow-[inset_0_2px_20px_rgba(4,16,8,0.35)] overflow-hidden flex items-center justify-center cursor-crosshair"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(235, 226, 207, 0.08) 0%, transparent 65%),
            linear-gradient(to right, rgba(232, 242, 231, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(232, 242, 231, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-xl border border-dashed border-[#ebe2cf]/16"
        />

        {placedCount === 0 && (
          <p className="font-mono text-xs text-[#ebe2cf]/60 pointer-events-none">
            Tap any project sticker in the tray below to place it on the mat
          </p>
        )}

        {/* === LAYER 1: Daylight Draggable Stickers === */}
        {stickers
          .filter((s) => s.placed)
          .map((placed) => {
            const asset = STICKER_ASSETS.find((a) => a.id === placed.id);
            if (!asset) return null;
            const isSelected = selectedId === placed.id;
            const baseScale = (isSelected ? 1.07 : 1) * scaleFactor;

            return (
              <motion.div
                key={asset.id}
                drag
                dragConstraints={matRef}
                dragElastic={0.1}
                dragMomentum={false}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  bringToFront(asset.id);
                }}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onDrag={(_, info) => {
                  const twin = uvTwinRefs.current[asset.id];
                  if (twin) {
                    const tx = placed.x * matScale + info.offset.x;
                    const ty = placed.y * matScale + info.offset.y;
                    twin.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${placed.rotate}deg) scale(${baseScale})`;
                  }
                  if (!uvLocked) updateBeam(info.point.x, info.point.y);
                }}
                onDragEnd={(_, info) => {
                  isDraggingRef.current = false;
                  updateOffset(asset.id, info.offset.x, info.offset.y);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  rotateSticker(asset.id, 15);
                }}
                animate={{
                  x: placed.x * matScale,
                  y: placed.y * matScale,
                  rotate: placed.rotate,
                  scale: baseScale,
                }}
                whileDrag={{ scale: matScale < 0.65 ? 0.78 : 1.08, cursor: 'grabbing' }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                style={{ zIndex: isSelected ? 40 : placed.z }}
                title="Hover for 365nm UV scan · Drag to move · Double-click to rotate"
                className={`absolute cursor-grab touch-none select-none rounded-xl ${
                  isSelected ? 'ring-2 ring-[#ebe2cf] ring-offset-2 ring-offset-[#154428]' : ''
                }`}
              >
                <ProjectStickerCard asset={asset} uvActive={false} size="mat" />
              </motion.div>
            );
          })}

        {/* === LAYER 2: UV-365nm Masked Blacklight Overlay (Matches UV Security Card) === */}
        <div
          ref={uvLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 82% 22%, rgba(0, 240, 255, 0.16), transparent 46%), radial-gradient(circle at 18% 82%, rgba(168, 85, 247, 0.2), transparent 52%), #040712',
            WebkitMaskImage: uvLocked
              ? 'none'
              : 'radial-gradient(circle clamp(115px, 20vw, 175px) at -400px -400px, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)',
            maskImage: uvLocked
              ? 'none'
              : 'radial-gradient(circle clamp(115px, 20vw, 175px) at -400px -400px, rgba(0, 0, 0, 1) 42%, rgba(0, 0, 0, 0) 100%)',
          }}
        >
          {/* Procedural animated guilloché waves */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full opacity-45 mix-blend-screen"
          />

          {/* Glowing red corner registration marks */}
          <span
            className="absolute top-2 left-2.5 font-mono text-[14px] text-[#ff3366]"
            style={{ textShadow: '0 0 8px #ff3366' }}
          >
            +
          </span>
          <span
            className="absolute top-2 right-2.5 font-mono text-[14px] text-[#ff3366]"
            style={{ textShadow: '0 0 8px #ff3366' }}
          >
            +
          </span>
          <span
            className="absolute bottom-2 left-2.5 font-mono text-[14px] text-[#ff3366]"
            style={{ textShadow: '0 0 8px #ff3366' }}
          >
            +
          </span>
          <span
            className="absolute bottom-2 right-2.5 font-mono text-[14px] text-[#ff3366]"
            style={{ textShadow: '0 0 8px #ff3366' }}
          >
            +
          </span>

          {/* Faint UV frame border + microprint label */}
          <div className="absolute inset-5 rounded-xl border border-dashed border-[#00f0ff]/28" />
          <span
            className="absolute top-3 left-1/2 -translate-x-1/2 font-mono text-[9.5px] tracking-[0.22em] text-[#ff3366]"
            style={{ textShadow: '0 0 8px rgba(255,51,102,0.85)' }}
          >
            UV-365NM • PROJECT SPEC LAYER
          </span>

          {/* Exact UV twin sticker cards revealing hidden specs under the beam */}
          {stickers
            .filter((s) => s.placed)
            .map((placed) => {
              const asset = STICKER_ASSETS.find((a) => a.id === placed.id);
              if (!asset) return null;
              const isSelected = selectedId === placed.id;
              const baseScale = (isSelected ? 1.07 : 1) * scaleFactor;

              return (
                <div
                  key={`uv-${asset.id}`}
                  ref={(el) => {
                    uvTwinRefs.current[asset.id] = el;
                  }}
                  style={{
                    zIndex: isSelected ? 40 : placed.z,
                    transform: `translate3d(${placed.x * matScale}px, ${placed.y * matScale}px, 0) rotate(${placed.rotate}deg) scale(${baseScale})`,
                  }}
                  className="absolute select-none"
                >
                  <ProjectStickerCard asset={asset} uvActive size="mat" />
                </div>
              );
            })}
        </div>

        {/* Subtle glowing rim halo following flashlight beam */}
        <div
          ref={uvHaloRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-[60] w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full opacity-0 transition-opacity duration-200"
          style={{
            border: '1px solid rgba(0, 240, 255, 0.32)',
            boxShadow: '0 0 36px rgba(0, 240, 255, 0.2), inset 0 0 32px rgba(0, 240, 255, 0.08)',
          }}
        />
      </div>

      {/* Bottom Sticker Tray (all 7 GitHub project stickers) */}
      <div
        className={`w-full max-w-[960px] rounded-2xl border backdrop-blur-sm p-3 sm:p-3.5 transition-colors duration-300 ${
          uvLocked
            ? 'bg-[#060d20]/82 border-[#00f0ff]/35'
            : 'bg-[#0d2d19]/65 border-[#e7f0e6]/16'
        }`}
      >
        <div className="flex items-center justify-between mb-2 px-1">
          <span
            className="font-mono text-[10px] tracking-[0.14em]"
            style={{ color: globalUv ? '#7eeeff' : 'rgba(235, 226, 207, 0.72)' }}
          >
            {!globalUv
              ? 'CLICK REVEAL HIDDEN UV INK TO ENABLE THE 365NM TORCH'
              : uvLocked
                ? 'FULL UV LOCKED · TAP STICKER TO SELECT OR RETURN'
                : 'MOVE CURSOR OR FINGER ACROSS MAT TO SCAN WITH 365NM UV LIGHT'}
          </span>
          <span className="hidden sm:inline font-mono text-[10px] text-[#ebe2cf]/55">
            Drag to arrange · Double-click to spin
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {STICKER_ASSETS.map((asset) => {
            const state = stickers.find((s) => s.id === asset.id);
            const isPlaced = !!state?.placed;
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => togglePlaced(asset)}
                className={`group flex flex-col items-center gap-1.5 rounded-xl p-2 border transition-all cursor-pointer ${
                  isPlaced
                    ? uvLocked
                      ? 'bg-[#00f0ff]/12 border-[#00f0ff]/45 text-[#e6faff]'
                      : 'bg-[#ebe2cf]/12 border-[#ebe2cf]/40 text-[#f5f1e6]'
                    : 'bg-[#f4efe3]/6 border-[#e7f0e6]/14 text-[#e7f0e6]/78 hover:bg-[#ebe2cf]/18 hover:border-[#ebe2cf]/40'
                }`}
              >
                <div className={`h-10 flex items-center justify-center ${isPlaced ? 'opacity-85' : 'opacity-100'}`}>
                  <ProjectStickerCard asset={asset} uvActive={false} size="tray" />
                </div>
                <span className="text-[10.5px] font-medium truncate max-w-full leading-none">
                  {asset.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ProjectStickerArtwork: React.FC<{
  asset: StickerAsset;
  isTray: boolean;
}> = ({ asset, isTray }) => {
  if (asset.id === 'revenue-crm') {
    return (
      <AiCrmSticker
        className={isTray ? 'w-[62px] h-9 drop-shadow-sm' : 'w-full h-auto'}
      />
    );
  }
  if (asset.id === 'secure-chat') {
    return (
      <SecureChatSticker
        className={isTray ? 'w-9 h-9 drop-shadow-sm' : 'w-full h-[98px] object-contain'}
      />
    );
  }
  if (asset.id === 'medical-ocr') {
    return (
      <MedicalOcrSticker
        className={isTray ? 'w-9 h-9 drop-shadow-sm' : 'w-full h-[98px] object-contain'}
      />
    );
  }
  if (asset.id === 'resume-analyzer') {
    return (
      <ResumeAnalyzerSticker
        className={isTray ? 'w-[62px] h-9 drop-shadow-sm' : 'w-full h-auto'}
      />
    );
  }
  if (asset.id === 'yara-classifier') {
    return (
      <YaraClassifierSticker
        className={isTray ? 'w-9 h-9 drop-shadow-sm' : 'w-full h-[96px] object-contain'}
      />
    );
  }

  return (
    <div
      className={
        isTray
          ? 'w-9 h-9 rounded-[5px] overflow-hidden bg-[#10203c]'
          : `w-full overflow-hidden rounded-lg bg-[#10203c] ${
              asset.aspect === 'portrait' ? 'h-[104px]' : 'h-[98px]'
            }`
      }
    >
      <img
        src={asset.src}
        alt={asset.label}
        referrerPolicy="no-referrer"
        draggable={false}
        className="w-full h-full object-cover scale-[1.06]"
      />
    </div>
  );
};

const ProjectStickerCard: React.FC<{
  asset: StickerAsset;
  uvActive: boolean;
  size: 'mat' | 'tray';
}> = ({ asset, uvActive, size }) => {
  if (size === 'tray') {
    return <ProjectStickerArtwork asset={asset} isTray />;
  }

  const uv = accentColors(asset.uvAccent);
  const widthClass =
    asset.aspect === 'landscape' ? 'w-[172px] sm:w-[186px]' : 'w-[154px] sm:w-[168px]';

  return (
    <div
      className={`relative rounded-xl p-1.5 ${widthClass} ${
        uvActive
          ? 'bg-[#040814] text-[#edf6ff]'
          : 'bg-[#f4efe3] text-[#14213d] shadow-[0_16px_28px_rgba(4,16,8,0.48)]'
      }`}
      style={
        uvActive
          ? {
              border: `1.5px solid ${uv.border}`,
              boxShadow: uv.glow,
            }
          : undefined
      }
    >
      {/* Sticker Illustration + UV overlay */}
      <div className="relative rounded-lg overflow-hidden">
        <div className={uvActive ? 'opacity-20 blur-[1px] saturate-50' : 'opacity-100'}>
          <ProjectStickerArtwork asset={asset} isTray={false} />
        </div>

        {uvActive && (
          <div
            className="absolute inset-0 p-2 flex flex-col justify-between"
            style={{
              background:
                'linear-gradient(160deg, rgba(4,9,22,0.88) 0%, rgba(2,6,18,0.96) 100%)',
            }}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className="font-mono text-[8px] font-bold tracking-[0.14em] uppercase"
                style={{ color: uv.text, textShadow: `0 0 8px ${uv.text}aa` }}
              >
                UV · {asset.uvCategory}
              </span>
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: uv.text, boxShadow: `0 0 6px ${uv.text}` }}
              />
            </div>

            <div className="space-y-1 my-auto">
              <p
                className="font-mono text-[8.5px] font-semibold leading-snug text-white"
                style={{ textShadow: `0 0 6px ${uv.text}66` }}
              >
                {asset.uvDetail}
              </p>
              <p className="font-mono text-[7.5px] leading-tight text-[#b7d3ea]">
                {asset.uvStack}
              </p>
            </div>

            <p
              className="font-mono text-[7px] truncate tracking-[0.06em]"
              style={{ color: uv.text }}
            >
              /{asset.uvSlug}
            </p>
          </div>
        )}
      </div>

      {/* Caption strip below decal */}
      <div className="pt-1.5 pb-0.5 px-1 text-center">
        <p
          className={`font-display text-xs font-bold leading-none tracking-tight truncate ${
            uvActive ? 'text-white' : 'text-[#14213d]'
          }`}
          style={uvActive ? { textShadow: `0 0 8px ${uv.text}88` } : undefined}
        >
          {asset.label}
        </p>
        <p
          className="font-mono text-[8.5px] mt-0.5 leading-none truncate"
          style={{ color: uvActive ? uv.text : '#5c6475' }}
        >
          {uvActive ? asset.uvCategory.toUpperCase() : asset.caption}
        </p>
      </div>
    </div>
  );
};
