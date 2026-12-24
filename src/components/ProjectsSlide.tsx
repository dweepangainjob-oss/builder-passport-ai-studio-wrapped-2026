import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { WrappedData, ProjectEntry } from '../types/wrapped';
import { UvInkNote } from './UvInk';

interface ProjectsSlideProps {
  data: WrappedData;
  highContrast?: boolean;
  globalUv?: boolean;
}

const FILTERS = ['All', 'AI / ML', 'Multi-Agent', 'Full-Stack', 'Security'] as const;
type Filter = (typeof FILTERS)[number];

export const ProjectsSlide: React.FC<ProjectsSlideProps> = ({
  data,
  highContrast = false,
  globalUv = false,
}) => {
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(data.projects[0]?.id ?? '');

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.projects.filter((p) => {
      const catOk = filter === 'All' || p.category === filter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.repoSlug.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q)) ||
        p.architectureNotes.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [data.projects, filter, query]);

  const activeProject: ProjectEntry | undefined =
    visibleProjects.find((p) => p.id === selectedId) ?? visibleProjects[0];

  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-5">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full max-w-[1000px] rounded-[20px] p-2 sm:p-3 ${
          highContrast ? 'bg-[#0f172a] border border-white/25' : 'leather-surface border border-[#ebe2cf]/14'
        } shadow-[0_32px_70px_rgba(4,16,8,0.52)]`}
      >
        <div
          className={`relative grid grid-cols-1 lg:grid-cols-12 rounded-[13px] overflow-hidden ${
            highContrast ? 'bg-white text-[#0f172a]' : 'paper-surface text-[#14213d]'
          }`}
        >
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-y-0 left-[54%] -translate-x-1/2 w-16 z-10"
            style={{
              background: highContrast
                ? 'none'
                : 'linear-gradient(90deg, transparent 0%, rgba(28,24,18,0.05) 35%, rgba(16,13,10,0.14) 50%, rgba(28,24,18,0.04) 65%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className={`hidden lg:block pointer-events-none absolute inset-y-0 left-[54%] w-px z-10 ${
              highContrast ? 'bg-slate-200' : 'bg-[#2c261c]/16'
            }`}
          />

          {/* LEFT PAGE: Searchable Repository Index */}
          <div
            className={`lg:col-span-6 xl:col-span-7 p-5 sm:p-7 flex flex-col border-b lg:border-b-0 ${
              highContrast ? 'border-slate-200' : 'border-[#d6cebc]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] text-[#5e6574]">
              <div className="flex items-center gap-2">
                <span>FIELD LOG · GITHUB ATLAS</span>
                <UvInkNote active={globalUv} tone="violet" className="text-[9px]">
                  · {data.projectsCount} PUBLIC REPOS
                </UvInkNote>
              </div>
              <a
                href={data.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#14213d] transition-colors"
              >
                <span>github.com/{data.handle.replace(/^@/, '')}</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight leading-tight">
                GitHub Projects
              </h2>

              {/* Inline project search */}
              <div className="relative w-full sm:w-[215px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6b7280]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search repos or stack…"
                  aria-label="Search GitHub projects"
                  className={`w-full h-9 pl-8 pr-7 rounded-lg text-xs border transition-colors focus:outline-none focus:ring-2 focus:ring-[#14213d]/25 ${
                    highContrast
                      ? 'bg-slate-50 border-slate-300 text-[#0f172a]'
                      : 'bg-white/75 border-[#ccc3b0] text-[#14213d]'
                  }`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#14213d] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category filter segmented control */}
            <div className="mt-3 flex flex-wrap items-center gap-1 p-0.5 bg-[#e6dfd0] rounded-lg w-fit max-w-full overflow-x-auto">
              {FILTERS.map((f) => {
                const isActive = f === filter;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#f8f5ee] text-[#14213d] shadow-xs'
                        : 'text-[#5b6271] hover:text-[#14213d]'
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>

            {/* Project list */}
            <div className="mt-3.5 divide-y divide-[#d9d1c0] border-t border-b border-[#d9d1c0] max-h-[296px] overflow-y-auto pr-1">
              {visibleProjects.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#5e6574]">
                  No repositories match &ldquo;{query}&rdquo;.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setFilter('All');
                    }}
                    className="underline font-semibold text-[#14213d] cursor-pointer"
                  >
                    Clear filter
                  </button>
                </div>
              ) : (
                visibleProjects.map((proj, idx) => {
                  const isSelected = activeProject?.id === proj.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setSelectedId(proj.id)}
                      className={`w-full text-left py-2.5 px-2.5 -mx-2.5 rounded-lg transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                        isSelected ? 'bg-[#14213d]/[0.08]' : 'hover:bg-[#14213d]/[0.035]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-[10px] text-[#6d7484] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-sm sm:text-[15px] font-bold text-[#14213d] truncate">
                            {proj.name}
                          </span>
                        </div>
                        <p className="pl-6 mt-0.5 text-[11.5px] text-[#555d6e] truncate">
                          {proj.stack.slice(0, 4).join(' · ')}
                        </p>
                      </div>

                      <span className="font-mono text-[10px] text-[#5e6574] whitespace-nowrap shrink-0">
                        {proj.category}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-[#5e6574] tabular-nums">
              <span>{visibleProjects.length} shown · {data.projects.length} total</span>
              <span>Select row for architecture notes</span>
            </div>
          </div>

          {/* RIGHT PAGE: Rich Architecture Dossier */}
          <div className="lg:col-span-6 xl:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-4">
            {activeProject ? (
              <>
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#5e6574]">
                    <span>ARCHITECTURE DOSSIER</span>
                    <span>{activeProject.category.toUpperCase()}</span>
                  </div>

                  <div>
                    <p className="font-mono text-[10.5px] text-[#b9382c] font-semibold tracking-[0.08em] truncate">
                      {activeProject.repoSlug}
                    </p>
                    <h3 className="mt-0.5 font-display text-xl sm:text-[24px] font-bold tracking-tight leading-[1.1] text-[#14213d]">
                      {activeProject.name}
                    </h3>
                  </div>

                  <p className="text-[12.5px] text-[#3f4757] leading-relaxed">
                    {activeProject.summary}
                  </p>

                  {/* Architecture & Engineering Notes */}
                  <div className="pt-2.5 border-t border-dashed border-[#cdc5b4] space-y-1.5">
                    <span className="block font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                      ARCHITECTURE &amp; PIPELINE
                    </span>
                    <ul className="pl-4 space-y-1.5">
                      {activeProject.architectureNotes.map((note, idx) => (
                        <li
                          key={idx}
                          className="text-[12px] text-[#283247] leading-snug list-disc marker:text-[#b9382c]"
                        >
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2.5 border-t border-dashed border-[#cdc5b4] space-y-1">
                    <span className="block font-mono text-[10px] tracking-[0.14em] text-[#5e6574]">
                      KEY HIGHLIGHT
                    </span>
                    <p className="font-mono text-[11.5px] font-semibold text-[#14213d]">
                      {activeProject.highlight}
                    </p>
                  </div>

                  <p className="text-[11.5px] text-[#555d6e]">
                    {activeProject.stack.join(' · ')}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#d7cfbe]">
                  <a
                    href={activeProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#14213d] hover:bg-[#1f3159] text-[#f5f1e6] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Open repository</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>

                  <span className="font-mono text-[10px] text-[#5e6574]">
                    {data.handle}
                  </span>
                </div>
              </>
            ) : (
              <div className="my-auto text-center text-xs text-[#5e6574]">
                Select a repository on the left to view architecture notes.
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
