import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { WrappedData } from '../types/wrapped';
import { UvInkNote } from './UvInk';

interface SkillsSlideProps {
  data: WrappedData;
  highContrast?: boolean;
  globalUv?: boolean;
}

export const SkillsSlide: React.FC<SkillsSlideProps> = ({
  data,
  highContrast = false,
  globalUv = false,
}) => {
  const [query, setQuery] = useState('');
  const [activeDomain, setActiveDomain] = useState<string>('all');

  const totalSkills = useMemo(
    () => data.skillGroups.reduce((sum, g) => sum + g.skills.length, 0),
    [data.skillGroups],
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.skillGroups
      .filter((g) => activeDomain === 'all' || g.id === activeDomain)
      .map((g) => ({
        ...g,
        matchedSkills: q
          ? g.skills.filter(
              (s) => s.toLowerCase().includes(q) || g.domain.toLowerCase().includes(q),
            )
          : g.skills,
      }))
      .filter((g) => g.matchedSkills.length > 0);
  }, [data.skillGroups, activeDomain, query]);

  const leftGroups = filteredGroups.filter((_, i) => i % 2 === 0);
  const rightGroups = filteredGroups.filter((_, i) => i % 2 === 1);

  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-5">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full max-w-[990px] rounded-[20px] p-2 sm:p-3 ${
          highContrast ? 'bg-[#0f172a] border border-white/25' : 'leather-surface border border-[#ebe2cf]/14'
        } shadow-[0_32px_70px_rgba(4,16,8,0.52)]`}
      >
        <div
          className={`relative rounded-[13px] overflow-hidden ${
            highContrast ? 'bg-white text-[#0f172a]' : 'paper-surface text-[#14213d]'
          }`}
        >
          {/* Spine divider on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-20 z-10"
            style={{
              background: highContrast
                ? 'none'
                : 'linear-gradient(90deg, transparent 0%, rgba(28,24,18,0.05) 35%, rgba(16,13,10,0.14) 50%, rgba(28,24,18,0.04) 65%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className={`hidden md:block pointer-events-none absolute inset-y-0 left-1/2 w-px z-10 ${
              highContrast ? 'bg-slate-200' : 'bg-[#2c261c]/16'
            }`}
          />

          {/* Top Editorial Header + Inline Search */}
          <div
            className={`px-6 sm:px-8 pt-6 pb-5 border-b flex flex-col gap-4 ${
              highContrast ? 'border-slate-200' : 'border-[#d6cebc]'
            }`}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#5c6475]">
                    TECHNICAL INVENTORY · {totalSkills} VERIFIED SKILLS
                  </span>
                  <UvInkNote active={globalUv} tone="green" className="text-[9px]">
                    · 5 DOMAINS AUTHENTICATED
                  </UvInkNote>
                </div>
                <h2 className="mt-1 font-display text-2xl sm:text-[30px] font-bold tracking-tight leading-tight">
                  Skills &amp; Tooling Ledger
                </h2>
              </div>

              {/* Inline search input */}
              <div className="relative w-full sm:w-[240px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6b7280]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter skill (e.g. RAG, Docker)"
                  aria-label="Filter technical skills"
                  className={`w-full h-9 pl-8 pr-8 rounded-lg text-xs border transition-colors focus:outline-none focus:ring-2 focus:ring-[#14213d]/25 ${
                    highContrast
                      ? 'bg-slate-50 border-slate-300 text-[#0f172a]'
                      : 'bg-white/75 border-[#ccc3b0] text-[#14213d]'
                  }`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear skill filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#14213d] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Domain segmented filter tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#e6dfd0]/85 w-fit max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveDomain('all')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeDomain === 'all'
                    ? 'bg-[#f8f5ee] text-[#14213d] shadow-xs'
                    : 'text-[#5b6271] hover:text-[#14213d]'
                }`}
              >
                All Domains
              </button>
              {data.skillGroups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveDomain(g.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeDomain === g.id
                      ? 'bg-[#f8f5ee] text-[#14213d] shadow-xs'
                      : 'text-[#5b6271] hover:text-[#14213d]'
                  }`}
                >
                  {g.domain.replace('Programming ', '').replace(' & Analytics', '').replace(' & Machine Learning', ' / ML')}
                </button>
              ))}
            </div>
          </div>

          {/* Two-column editorial skill ledger */}
          {filteredGroups.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display text-base font-bold">No matching skills found</p>
              <p className="text-xs text-[#5e6574] mt-1">
                Try searching for Python, PyTorch, LangChain, React, or Docker.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveDomain('all');
                }}
                className="mt-4 px-4 py-1.5 rounded-full bg-[#14213d] text-[#f5f1e6] text-xs font-semibold cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-6 sm:p-8 space-y-6 border-b md:border-b-0 border-[#d6cebc]">
                {leftGroups.map((group) => (
                  <SkillDomainBlock key={group.id} group={group} />
                ))}
              </div>
              <div className="p-6 sm:p-8 space-y-6">
                {rightGroups.map((group) => (
                  <SkillDomainBlock key={group.id} group={group} />
                ))}
                {/* Quiet verification note at bottom of right page */}
                <div className="pt-4 border-t border-dashed border-[#c9c1b0] flex items-center justify-between font-mono text-[10px] text-[#5e6574]">
                  <span>{data.builderName.toUpperCase()}</span>
                  <span>{data.handle} · FY {data.year}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const SkillDomainBlock: React.FC<{
  group: { id: string; domain: string; note: string; matchedSkills: string[] };
}> = ({ group }) => (
  <section className="space-y-2.5">
    <div className="flex items-baseline justify-between gap-2 border-b border-[#d9d1c0] pb-1.5">
      <h3 className="font-display text-base sm:text-[17px] font-bold tracking-tight text-[#14213d]">
        {group.domain}
      </h3>
      <span className="font-mono text-[10px] text-[#666d7c] tabular-nums shrink-0">
        {group.matchedSkills.length} items
      </span>
    </div>
    <p className="text-[11.5px] text-[#586070]">{group.note}</p>
    {/* Clean unboxed typographic list separated by subtle middots — zero pill clutter */}
    <p className="text-[13.5px] sm:text-[14px] leading-[1.75] font-medium text-[#1b2740]">
      {group.matchedSkills.map((skill, idx) => (
        <React.Fragment key={skill}>
          <span>{skill}</span>
          {idx < group.matchedSkills.length - 1 && (
            <span aria-hidden="true" className="mx-2 text-[#a8a090]">
              ·
            </span>
          )}
        </React.Fragment>
      ))}
    </p>
  </section>
);
