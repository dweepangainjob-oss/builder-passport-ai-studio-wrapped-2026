import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw } from 'lucide-react';
import { WrappedData, DEFAULT_WRAPPED_DATA } from '../types/wrapped';

interface CustomizeDrawerProps {
  open: boolean;
  data: WrappedData;
  onClose: () => void;
  onSave: (next: WrappedData) => void;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  open,
  data,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<WrappedData>(data);

  useEffect(() => {
    if (open) setDraft(data);
  }, [open, data]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = (draft.handle.trim() || DEFAULT_WRAPPED_DATA.handle).replace(/^@?/, '@');
    const ghSlug = cleanHandle.replace(/^@/, '');
    const cleaned: WrappedData = {
      ...draft,
      builderName: draft.builderName.trim() || DEFAULT_WRAPPED_DATA.builderName,
      roleTitle: draft.roleTitle.trim() || DEFAULT_WRAPPED_DATA.roleTitle,
      handle: cleanHandle,
      githubUrl:
        ghSlug === DEFAULT_WRAPPED_DATA.handle.replace(/^@/, '')
          ? DEFAULT_WRAPPED_DATA.githubUrl
          : `https://github.com/${ghSlug}?tab=repositories`,
      homeBase: draft.homeBase.trim() || DEFAULT_WRAPPED_DATA.homeBase,
      primaryStack: draft.primaryStack.trim() || DEFAULT_WRAPPED_DATA.primaryStack,
      archetype: draft.archetype.trim() || DEFAULT_WRAPPED_DATA.archetype,
      educationSummary: draft.educationSummary.trim() || DEFAULT_WRAPPED_DATA.educationSummary,
      highlightProject: draft.highlightProject.trim() || DEFAULT_WRAPPED_DATA.highlightProject,
      projectsCount: Math.max(1, Number(draft.projectsCount) || 1),
      internshipsCount: Math.max(0, Number(draft.internshipsCount) || 0),
      bestAccuracyPct: Math.max(1, Math.min(100, Number(draft.bestAccuracyPct) || 90.7)),
      treadErrorMm: Math.max(0.01, Number(draft.treadErrorMm) || 1.55),
      datasetImages: Math.max(1, Number(draft.datasetImages) || 767),
      skillsCount: Math.max(1, Number(draft.skillsCount) || 32),
    };
    onSave(cleaned);
    onClose();
  };

  const handleReset = () => {
    setDraft(DEFAULT_WRAPPED_DATA);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Customize passport"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#05140b]/60 backdrop-blur-[2px]"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-[420px] h-full paper-surface text-[#14213d] shadow-[-16px_0_48px_rgba(4,16,8,0.45)] flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[#d6cebc] flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] tracking-[0.16em] text-[#6a7282]">
                  PASSPORT EDITOR
                </span>
                <h2 className="font-display text-xl font-bold tracking-tight text-[#14213d]">
                  Customize profile &amp; stats
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close customize drawer"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#14213d]/8 text-[#14213d] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div className="space-y-4">
                <Field label="Builder Name">
                  <input
                    type="text"
                    value={draft.builderName}
                    onChange={(e) => setDraft({ ...draft, builderName: e.target.value })}
                    maxLength={28}
                    className={inputCls}
                    placeholder="DWEEPAN GAIN"
                  />
                </Field>

                <Field label="Role Title">
                  <input
                    type="text"
                    value={draft.roleTitle}
                    onChange={(e) => setDraft({ ...draft, roleTitle: e.target.value })}
                    maxLength={44}
                    className={inputCls}
                  />
                </Field>

                <Field label="Contact Email">
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    maxLength={60}
                    className={inputCls}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="GitHub Handle">
                    <input
                      type="text"
                      value={draft.handle}
                      onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
                      maxLength={24}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Home Base">
                    <input
                      type="text"
                      value={draft.homeBase}
                      onChange={(e) => setDraft({ ...draft, homeBase: e.target.value })}
                      maxLength={14}
                      className={inputCls}
                    />
                  </Field>
                </div>

                <Field label="Primary Stack">
                  <input
                    type="text"
                    value={draft.primaryStack}
                    onChange={(e) => setDraft({ ...draft, primaryStack: e.target.value })}
                    maxLength={36}
                    className={inputCls}
                  />
                </Field>

                <Field label="Education Summary">
                  <input
                    type="text"
                    value={draft.educationSummary}
                    onChange={(e) => setDraft({ ...draft, educationSummary: e.target.value })}
                    maxLength={40}
                    className={inputCls}
                  />
                </Field>

                <Field label="Archetype Stamp">
                  <input
                    type="text"
                    value={draft.archetype}
                    onChange={(e) => setDraft({ ...draft, archetype: e.target.value })}
                    maxLength={26}
                    className={inputCls}
                  />
                </Field>
              </div>

              <div className="pt-4 border-t border-[#d6cebc] space-y-4">
                <span className="block font-mono text-[10px] tracking-[0.16em] text-[#6a7282]">
                  PORTFOLIO METRICS
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="GitHub Projects">
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={draft.projectsCount}
                      onChange={(e) =>
                        setDraft({ ...draft, projectsCount: Number(e.target.value) })
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </Field>

                  <Field label="Internships">
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={draft.internshipsCount}
                      onChange={(e) =>
                        setDraft({ ...draft, internshipsCount: Number(e.target.value) })
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </Field>

                  <Field label="ML Accuracy (%)">
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={100}
                      value={draft.bestAccuracyPct}
                      onChange={(e) =>
                        setDraft({ ...draft, bestAccuracyPct: Number(e.target.value) })
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </Field>

                  <Field label="Tread Error (mm)">
                    <input
                      type="number"
                      step="0.01"
                      min={0.01}
                      max={99}
                      value={draft.treadErrorMm}
                      onChange={(e) =>
                        setDraft({ ...draft, treadErrorMm: Number(e.target.value) })
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </Field>

                  <Field label="Dataset Images">
                    <input
                      type="number"
                      min={1}
                      max={999999}
                      value={draft.datasetImages}
                      onChange={(e) =>
                        setDraft({ ...draft, datasetImages: Number(e.target.value) })
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </Field>

                  <Field label="Skills Count">
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={draft.skillsCount}
                      onChange={(e) =>
                        setDraft({ ...draft, skillsCount: Number(e.target.value) })
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#d6cebc] flex items-center justify-between gap-3 bg-[#efe9db]/70">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525a6b] hover:text-[#14213d] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset defaults</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full text-xs font-medium text-[#464e5f] hover:bg-[#14213d]/8 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#14213d] hover:bg-[#1f3159] text-[#f5f1e6] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Save changes
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
};

const inputCls =
  'w-full h-10 px-3 rounded-lg bg-white/80 border border-[#ccc3b0] text-sm text-[#14213d] focus:outline-none focus:ring-2 focus:ring-[#14213d]/25 focus:border-[#14213d] transition-colors';

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block space-y-1.5">
    <span className="block font-mono text-[10px] tracking-[0.12em] uppercase text-[#5e6574]">
      {label}
    </span>
    {children}
  </label>
);
