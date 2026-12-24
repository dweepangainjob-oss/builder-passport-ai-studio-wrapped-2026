import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Award } from 'lucide-react';
import { WrappedData } from '../types/wrapped';
import { UvInkNote } from './UvInk';

interface EducationSlideProps {
  data: WrappedData;
  highContrast?: boolean;
  globalUv?: boolean;
}

const TRAINING_RECORDS = [
  {
    title: 'Certified Machine Learning Training',
    issuer: 'JYESTA Corporate Entity',
    period: 'Jul – Sep 2025',
    note: 'Completed certified training in data preprocessing, regression, classification, and standard Scikit-learn evaluation metrics.',
  },
  {
    title: '8-Week Full-Stack Development Program',
    issuer: 'Demerg Systems India',
    period: 'Jul – Sep 2025',
    note: 'Hands-on training using React, FastAPI, and JavaScript with industry delivery practices.',
  },
  {
    title: 'Management Recognition — Initiative & Problem-Solving',
    issuer: 'Tentwenty Digital LLP · Goa',
    period: 'Aug – Oct 2022',
    note: 'Recognized by management during frontend internship for initiative and practical problem-solving.',
  },
];

export const EducationSlide: React.FC<EducationSlideProps> = ({
  data,
  highContrast = false,
  globalUv = false,
}) => {
  return (
    <div className="relative flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-10 py-3 sm:py-6">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`relative w-full max-w-[940px] rounded-2xl overflow-hidden shadow-[0_28px_72px_rgba(4,16,8,0.5)] border ${
          highContrast
            ? 'bg-white text-[#0f172a] border-[#0f172a]'
            : 'paper-surface text-[#14213d] border-[#14213d]/12'
        }`}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-8 py-3 bg-[#1f5c35] text-[#f4efe3]">
          <span className="font-mono text-[10px] tracking-[0.18em]">
            ACADEMIC RECORD &amp; CREDENTIALS · {data.homeBase}
          </span>
          <UvInkNote active={globalUv} tone="green">
            AITD 2026 · GPP 59.75% VERIFIED
          </UvInkNote>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Column: Education Timeline */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-[#14213d]/12 pb-2.5">
              <GraduationCap className="w-4 h-4 text-[#1f5c35]" />
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#14213d]">
                Education
              </h2>
            </div>

            <ol className="relative pl-5 border-l border-[#14213d]/18 space-y-5">
              {data.education.map((edu, idx) => (
                <li key={edu.degree} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25.5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[#f4efe3] ${
                      idx === 0 ? 'bg-[#1f5c35]' : 'bg-[#14213d]/45'
                    }`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <h3 className="font-display text-base font-bold text-[#14213d]">
                      {edu.degree}
                    </h3>
                    <span className="font-mono text-[11px] font-medium text-[#5c6475] tabular-nums">
                      {edu.period}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#495163] mt-0.5">
                    {edu.institution}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-[#1f5c35] mt-1 tabular-nums">
                    {edu.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Right Column: Verified Training & Recognition */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-[#14213d]/12 pb-2.5">
              <Award className="w-4 h-4 text-[#c93b2b]" />
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#14213d]">
                Training &amp; Honors
              </h2>
            </div>

            <div className="space-y-4">
              {TRAINING_RECORDS.map((rec) => (
                <div
                  key={rec.title}
                  className="p-4 rounded-xl border border-[#14213d]/10 bg-[#ebe2cf]/35 flex flex-col gap-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#14213d] leading-snug">
                      {rec.title}
                    </h3>
                  </div>
                  <div className="font-mono text-[10px] tracking-[0.06em] text-[#5c6475]">
                    {rec.issuer} · {rec.period}
                  </div>
                  <p className="text-xs text-[#495163] leading-relaxed mt-1">
                    {rec.note}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-2 flex justify-end">
              <UvInkNote active={globalUv} tone="violet">
                ACADEMIC DOSSIER · {data.year}
              </UvInkNote>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
