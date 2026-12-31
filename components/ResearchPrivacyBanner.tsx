import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldCheck, X, FileLock2, Check } from 'lucide-react';

interface SurveyPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: 'site' | 'survey';
}

export const SurveyPrivacyModal: React.FC<SurveyPrivacyModalProps> = ({
  isOpen,
  onClose,
  context = 'survey',
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-zinc-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-zinc-200 flex flex-col max-h-[88vh] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 bg-zinc-50 border-b border-zinc-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <FileLock2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                Datenschutzhinweis • GDPR / DSGVO
              </p>
              <h2
                id="privacy-modal-title"
                className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight leading-snug"
              >
                {context === 'survey'
                  ? 'Survey Privacy Policy & Data Protection Notice'
                  : 'Privacy Policy & Academic Research Notice'}
              </h2>
              <p className="text-xs font-medium text-zinc-500 mt-0.5">
                Hochschule Rhein-Waal — Rhine-Waal University of Applied Sciences
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 sm:px-8 py-6 overflow-y-auto space-y-5 text-sm text-zinc-700 leading-relaxed">
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-emerald-950 text-[13px] leading-relaxed">
            <strong>Key Summary:</strong> This questionnaire is conducted exclusively for a
            student Master&apos;s thesis at{' '}
            <strong>Hochschule Rhein-Waal (Rhine-Waal University of Applied Sciences)</strong>. No
            personal identifying information (such as your name, email address, phone number, or
            home address) is requested, saved, or linked to your survey answers.
          </div>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              1. Purpose &amp; Academic Controller (Verantwortliche Stelle &amp; Zweck)
            </h3>
            <p>
              This survey is part of non-commercial academic Master&apos;s thesis research carried
              out at <strong>Hochschule Rhein-Waal (Rhine-Waal University of Applied Sciences)</strong>,
              North Rhine-Westphalia, Germany. It examines how adults in North Rhine-Westphalia
              manage unwanted household electronic items and what expectations they have toward a
              digital platform supporting non-cash reuse and responsible recycling.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              2. Strict Anonymity (Anonymität &amp; Keine personenbezogenen Daten)
            </h3>
            <p>
              No directly identifying personal data is collected in the survey. The questionnaire
              does <strong>not</strong> ask for your name, email address, street address, phone
              number, student ID, or account credentials. Only your anonymous answers to the
              research questions (including broad age in years and confirmation of NRW residence)
              are recorded for aggregate statistical evaluation. Responses cannot be traced back to
              individual participants.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              3. Legal Basis &amp; Voluntary Participation (Rechtsgrundlage &amp; Freiwilligkeit)
            </h3>
            <p>
              Participation is completely voluntary and based on your informed consent pursuant to{' '}
              <strong>Art. 6(1)(a) GDPR (DSGVO)</strong> and German academic research ethics
              standards. You may decline consent, skip optional questions, or close the survey at
              any time prior to submission without any negative consequences.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              4. Exclusive Use, Storage &amp; No Third-Party Sharing (Speicherung &amp; Weitergabe)
            </h3>
            <p>
              Submitted anonymous questionnaire responses are stored strictly for this Master&apos;s
              thesis evaluation (hosted on encrypted cloud infrastructure via Google Firebase
              Firestore) and are accessible solely to the conducting student researcher. The data is
              used exclusively for academic analysis and thesis reporting in aggregated form. It will{' '}
              <strong>never</strong> be sold, used for advertising, or disclosed to commercial third
              parties.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              5. Retention Period &amp; Deletion (Speicherdauer &amp; Löschung)
            </h3>
            <p>
              The anonymous survey dataset is retained only for as long as necessary to complete the
              Master&apos;s thesis analysis, academic review, and any applicable university
              good-scientific-practice documentation periods. Thereafter, raw records are permanently
              deleted.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              6. Rights Under GDPR / DSGVO (Betroffenenrechte)
            </h3>
            <p>
              Because survey submissions are collected anonymously without storing identifying
              contact details, individual submitted records cannot be retrospectively attributed,
              accessed, corrected, or erased after final submission. Prior to submission, you retain
              full control and may withdraw by closing the browser tab.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900">
              7. Prototype Website &amp; Local Browser Storage (Cookies / LocalStorage)
            </h3>
            <p>
              This prototype web page does <strong>not</strong> use advertising, profiling, or
              cross-site tracking cookies. Only minimal functional browser storage (
              <code className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-800 font-mono text-xs">
                localStorage
              </code>
              ) is used to remember whether you have dismissed this privacy notice or already
              completed the survey.
            </p>
            <p className="text-xs text-zinc-500 pt-1">
              Note: If you separately choose to submit your email in the optional prototype update
              form on the Peace Seeds homepage, that contact entry is stored separately from the
              anonymous survey and is never combined with or linked to your questionnaire answers.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 py-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">
            Academic Research Notice • Hochschule Rhein-Waal
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface ResearchPrivacyBannerProps {
  context: 'site' | 'survey';
  onOpenPolicy: () => void;
}

export const ResearchPrivacyBanner: React.FC<ResearchPrivacyBannerProps> = ({
  context,
  onOpenPolicy,
}) => {
  const storageKey =
    context === 'survey'
      ? 'peace_seeds_privacy_ack_survey'
      : 'peace_seeds_privacy_ack_site';

  const readAck = (key: string) => {
    try {
      return localStorage.getItem(key) === 'true';
    } catch {
      return false;
    }
  };

  const [acked, setAcked] = useState<{ site: boolean; survey: boolean }>(() => ({
    site: readAck('peace_seeds_privacy_ack_site'),
    survey: readAck('peace_seeds_privacy_ack_survey'),
  }));

  const visible = !acked[context];

  const handleAccept = () => {
    try {
      localStorage.setItem(storageKey, 'true');
    } catch {
      // Ignore storage errors
    }
    setAcked((prev) => ({ ...prev, [context]: true }));
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={context}
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-4 left-4 right-4 z-[60] print:hidden pointer-events-none flex justify-center"
          role="region"
          aria-label="Privacy notice"
        >
          <div className="pointer-events-auto w-full max-w-4xl bg-white/95 backdrop-blur-md border border-zinc-200 shadow-2xl shadow-zinc-900/10 rounded-2xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                {context === 'survey' ? (
                  <>
                    <strong className="text-zinc-900">Survey Privacy Notice (DSGVO):</strong>{' '}
                    No personal details (name, email, or contact info) are collected or linked to
                    your answers. Responses are anonymous and used exclusively for Master&apos;s
                    thesis research at{' '}
                    <strong className="text-zinc-900">Hochschule Rhein-Waal</strong>.
                  </>
                ) : (
                  <>
                    <strong className="text-zinc-900">Privacy &amp; Research Notice (DSGVO):</strong>{' '}
                    Peace Seeds uses no advertising or tracking cookies—only minimal functional
                    storage. Our voluntary survey is anonymous and strictly for Master&apos;s
                    research at <strong className="text-zinc-900">Hochschule Rhein-Waal</strong>.
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 justify-end">
              <button
                type="button"
                onClick={onOpenPolicy}
                className="px-3.5 py-2 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-700 transition-colors whitespace-nowrap"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={handleAccept}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                Understood
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
