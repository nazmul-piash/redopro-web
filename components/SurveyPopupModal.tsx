import React from 'react';
import { motion } from 'motion/react';
import { TreePine, ClipboardList, ArrowRight, X, Clock, ShieldCheck, FileText } from 'lucide-react';
import { SURVEY_PDF_PATH } from '../surveyData';

interface SurveyPopupModalProps {
  isOpen: boolean;
  onStartSurvey: () => void;
  onDismiss: () => void;
}

export const SurveyPopupModal: React.FC<SurveyPopupModalProps> = ({
  isOpen,
  onStartSurvey,
  onDismiss,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-zinc-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="survey-popup-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-zinc-100 overflow-hidden"
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close popup"
          className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-emerald-50/70 border-b border-emerald-100 px-6 sm:px-8 pt-7 pb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-200">
              <TreePine className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                Prototype in Development
              </p>
              <p className="text-sm font-black text-zinc-900 tracking-tight">Peace Tree</p>
            </div>
          </div>
          <h2
            id="survey-popup-title"
            className="text-2xl sm:text-[26px] font-black text-zinc-900 tracking-tight leading-tight"
          >
            Help us build a greener way to reuse electronics
          </h2>
        </div>

        <div className="px-6 sm:px-8 py-6 space-y-5">
          <p className="text-sm text-zinc-600 leading-relaxed">
            <strong>Peace Tree</strong> is an early prototype currently in development as part of
            Master&apos;s thesis research at{' '}
            <span className="text-zinc-900 font-semibold">
              Rhine-Waal University of Applied Sciences
            </span>
            . Before launching, we need your honest input to support the environment and design a
            more practical reuse and recycling platform.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-50 border border-zinc-100">
              <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold text-zinc-700">Takes 6–8 minutes</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-50 border border-zinc-100">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold text-zinc-700">100% Anonymous</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={onStartSurvey}
              className="w-full py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-200/70 transition-all active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <ClipboardList className="w-4 h-4" />
              Start Survey
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="w-full py-3 px-5 bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 rounded-xl font-semibold text-sm transition-colors"
            >
              Explore Prototype First
            </button>
          </div>

          <div className="flex items-center justify-center pt-1">
            <a
              href={SURVEY_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-emerald-700 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              View printable questionnaire PDF
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
