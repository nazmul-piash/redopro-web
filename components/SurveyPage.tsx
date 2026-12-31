import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Info,
  Lock,
  LogOut,
  Printer,
  Send,
  ShieldCheck,
  TreePine,
  AlertCircle,
  Loader2,
  LayoutList,
  BookOpen,
} from 'lucide-react';
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  db,
  auth,
  googleProvider,
  RESEARCHER_EMAIL,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import {
  INITIAL_SURVEY_STATE,
  Q3_OPTIONS,
  Q4_OPTIONS,
  Q5_OPTIONS,
  Q6_ROWS,
  Q6_SCALE,
  Q7_OPTIONS,
  Q8_OPTIONS,
  Q10_COLUMNS,
  Q10_ROWS,
  Q11_ROWS,
  Q11_SCALE,
  Q12_OPTIONS,
  Q13_OPTIONS,
  Q14A_OPTIONS,
  Q14B_OPTIONS,
  SURVEY_LIMITS,
  SURVEY_META,
  SURVEY_PDF_PATH,
  SurveyDocumentPayload,
  SurveyFormState,
} from '../surveyData';

interface SurveyPageProps {
  onBack: () => void;
  onComplete?: () => void;
}

type StoredSurveyRow = SurveyDocumentPayload & {
  id: string;
  createdAt?: { toDate?: () => Date } | null;
};

export const SurveyPage: React.FC<SurveyPageProps> = ({ onBack, onComplete }) => {
  const [form, setForm] = useState<SurveyFormState>(INITIAL_SURVEY_STATE);
  const [viewMode, setViewMode] = useState<'guided' | 'original'>('guided');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Subtle researcher export panel (verified researcher email only)
  const [showResearcherPanel, setShowResearcherPanel] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loadingResults, setLoadingResults] = useState(false);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [savedRows, setSavedRows] = useState<StoredSurveyRow[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
    });
    return unsub;
  }, []);

  const isResearcher =
    !!firebaseUser &&
    firebaseUser.emailVerified &&
    firebaseUser.email?.toLowerCase() === RESEARCHER_EMAIL.toLowerCase();

  const toggleMulti = (
    field:
      | 'q4UnusedItems'
      | 'q5PastActions'
      | 'q7Motivations'
      | 'q8Barriers'
      | 'q12AcquireInfo'
      | 'q13BusinessInfo'
      | 'q14aUsefulFeatures',
    otherCheckedField:
      | 'q4OtherChecked'
      | 'q5OtherChecked'
      | 'q7OtherChecked'
      | 'q8OtherChecked'
      | 'q12OtherChecked'
      | 'q13OtherChecked'
      | 'q14aOtherChecked',
    otherField:
      | 'q4Other'
      | 'q5Other'
      | 'q7Other'
      | 'q8Other'
      | 'q12Other'
      | 'q13Other'
      | 'q14aOther',
    option: string,
    maxSelections?: number,
    exclusiveOption?: string
  ) => {
    setForm((prev) => {
      const current = prev[field];
      const already = current.includes(option);

      if (already) {
        return { ...prev, [field]: current.filter((v) => v !== option) };
      }

      if (exclusiveOption && option === exclusiveOption) {
        return {
          ...prev,
          [field]: [exclusiveOption],
          [otherCheckedField]: false,
          [otherField]: '',
        };
      }

      const cleaned = exclusiveOption
        ? current.filter((v) => v !== exclusiveOption)
        : current;

      const totalCount = cleaned.length + (prev[otherCheckedField] ? 1 : 0);
      if (maxSelections && totalCount >= maxSelections) {
        return prev;
      }

      return { ...prev, [field]: [...cleaned, option] };
    });
  };

  const toggleOtherCheckbox = (
    field:
      | 'q4UnusedItems'
      | 'q5PastActions'
      | 'q7Motivations'
      | 'q8Barriers'
      | 'q12AcquireInfo'
      | 'q13BusinessInfo'
      | 'q14aUsefulFeatures',
    otherCheckedField:
      | 'q4OtherChecked'
      | 'q5OtherChecked'
      | 'q7OtherChecked'
      | 'q8OtherChecked'
      | 'q12OtherChecked'
      | 'q13OtherChecked'
      | 'q14aOtherChecked',
    otherField:
      | 'q4Other'
      | 'q5Other'
      | 'q7Other'
      | 'q8Other'
      | 'q12Other'
      | 'q13Other'
      | 'q14aOther',
    maxSelections?: number,
    exclusiveOption?: string
  ) => {
    setForm((prev) => {
      const nextChecked = !prev[otherCheckedField];
      if (!nextChecked) {
        return { ...prev, [otherCheckedField]: false, [otherField]: '' };
      }
      const cleaned = exclusiveOption
        ? prev[field].filter((v) => v !== exclusiveOption)
        : prev[field];
      if (maxSelections && cleaned.length >= maxSelections) {
        return prev;
      }
      return { ...prev, [field]: cleaned, [otherCheckedField]: true };
    });
  };

  const toggleQ10 = (rowKey: keyof SurveyFormState['q10Conditions'], colLabel: string) => {
    setForm((prev) => {
      const existing = prev.q10Conditions[rowKey];
      const next = existing.includes(colLabel)
        ? existing.filter((c) => c !== colLabel)
        : [...existing, colLabel];
      return {
        ...prev,
        q10Conditions: {
          ...prev.q10Conditions,
          [rowKey]: next,
        },
      };
    });
  };

  const completion = useMemo(() => {
    const checks = [
      form.consent === 'yes',
      Number.isInteger(Number(form.q1Age)) && Number(form.q1Age) >= 1 && Number(form.q1Age) <= 120,
      form.q2LivesInNRW === 'yes',
      !!form.q3MarketplaceUse,
      form.q4UnusedItems.length > 0 || (form.q4OtherChecked && !!form.q4Other.trim()),
      form.q5PastActions.length > 0 || (form.q5OtherChecked && !!form.q5Other.trim()),
      form.q6Familiarity.passingToIndividuals > 0 &&
        form.q6Familiarity.offeringToBusinesses > 0 &&
        form.q6Familiarity.usingRecyclingServices > 0,
      form.q7Motivations.length > 0 || (form.q7OtherChecked && !!form.q7Other.trim()),
      form.q8Barriers.length > 0 || (form.q8OtherChecked && !!form.q8Other.trim()),
      Object.values(form.q10Conditions).some((arr) => arr.length > 0),
      form.q11Likelihood.offerToIndividual > 0 &&
        form.q11Likelihood.acquireFromIndividual > 0 &&
        form.q11Likelihood.contactBusiness > 0 &&
        form.q11Likelihood.findRecyclingService > 0,
      form.q12AcquireInfo.length > 0 || (form.q12OtherChecked && !!form.q12Other.trim()),
      form.q13BusinessInfo.length > 0 || (form.q13OtherChecked && !!form.q13Other.trim()),
      form.q14aUsefulFeatures.length > 0 || (form.q14aOtherChecked && !!form.q14aOther.trim()),
      !!form.q14bPointsUseful,
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [form]);

  const validateBeforeSubmit = (): string | null => {
    if (form.consent !== 'yes') {
      return 'Please read the survey information and select "Yes" for consent to continue.';
    }
    const ageNum = Number(form.q1Age);
    if (!form.q1Age.trim() || !Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
      return 'Please enter a valid age in years (1–120) for Q1.';
    }
    if (form.q2LivesInNRW !== 'yes') {
      return 'Q2 confirms residence in North Rhine-Westphalia (NRW), Germany.';
    }
    if (!form.q3MarketplaceUse) {
      return 'Please select an answer for Q3.';
    }
    if (form.q4UnusedItems.length === 0 && !form.q4Other.trim()) {
      return 'Please select at least one option (or specify Other) for Q4.';
    }
    if (form.q5PastActions.length === 0 && !form.q5Other.trim()) {
      return 'Please select at least one option (or specify Other) for Q5.';
    }
    if (
      form.q6Familiarity.passingToIndividuals === 0 ||
      form.q6Familiarity.offeringToBusinesses === 0 ||
      form.q6Familiarity.usingRecyclingServices === 0
    ) {
      return 'Please rate all three rows in Q6.';
    }
    if (form.q7Motivations.length === 0 && !form.q7Other.trim()) {
      return 'Please select up to three options (or specify Other) for Q7.';
    }
    if (form.q8Barriers.length === 0 && !form.q8Other.trim()) {
      return 'Please select up to three options (or specify Other) for Q8.';
    }
    if (
      form.q11Likelihood.offerToIndividual === 0 ||
      form.q11Likelihood.acquireFromIndividual === 0 ||
      form.q11Likelihood.contactBusiness === 0 ||
      form.q11Likelihood.findRecyclingService === 0
    ) {
      return 'Please rate all four rows in Q11.';
    }
    if (form.q12AcquireInfo.length === 0 && !form.q12Other.trim()) {
      return 'Please select up to three options (or specify Other) for Q12.';
    }
    if (form.q13BusinessInfo.length === 0 && !form.q13Other.trim()) {
      return 'Please select up to three options (or specify Other) for Q13.';
    }
    if (form.q14aUsefulFeatures.length === 0 && !form.q14aOther.trim()) {
      return 'Please select up to four options (or specify Other) for Q14a.';
    }
    if (!form.q14bPointsUseful) {
      return 'Please select an answer for Q14b.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateBeforeSubmit();
    if (validationError) {
      setErrorMsg(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const q4Other = form.q4Other.trim().slice(0, SURVEY_LIMITS.otherMaxLength);
    const q5Other = form.q5Other.trim().slice(0, SURVEY_LIMITS.otherMaxLength);
    const q7Other = form.q7Other.trim().slice(0, SURVEY_LIMITS.otherMaxLength);
    const q8Other = form.q8Other.trim().slice(0, SURVEY_LIMITS.otherMaxLength);
    const q12Other = form.q12Other.trim().slice(0, SURVEY_LIMITS.otherMaxLength);
    const q13Other = form.q13Other.trim().slice(0, SURVEY_LIMITS.otherMaxLength);
    const q14aOther = form.q14aOther.trim().slice(0, SURVEY_LIMITS.otherMaxLength);

    const payload: SurveyDocumentPayload = {
      consent: 'yes',
      q1Age: Number(form.q1Age),
      q2LivesInNRW: 'yes',
      q3MarketplaceUse: form.q3MarketplaceUse,
      q4UnusedItems: form.q4UnusedItems.slice(0, SURVEY_LIMITS.q4Max),
      q4Other,
      q5PastActions: form.q5PastActions.slice(0, SURVEY_LIMITS.q5Max),
      q5Other,
      q6PassingToIndividuals: form.q6Familiarity.passingToIndividuals,
      q6OfferingToBusinesses: form.q6Familiarity.offeringToBusinesses,
      q6UsingRecyclingServices: form.q6Familiarity.usingRecyclingServices,
      q7Motivations: form.q7Motivations.slice(0, SURVEY_LIMITS.q7Max),
      q7Other,
      q8Barriers: form.q8Barriers.slice(0, SURVEY_LIMITS.q8Max),
      q8Other,
      q9OwnIdea: form.q9OwnIdea.trim().slice(0, SURVEY_LIMITS.textMaxLength),
      q10OfferToIndividual: form.q10Conditions.offerToIndividual.slice(0, SURVEY_LIMITS.q10RowMax),
      q10OfferToBusiness: form.q10Conditions.offerToBusiness.slice(0, SURVEY_LIMITS.q10RowMax),
      q10UseRecyclingService: form.q10Conditions.useRecyclingService.slice(0, SURVEY_LIMITS.q10RowMax),
      q10GiveOrDonate: form.q10Conditions.giveOrDonate.slice(0, SURVEY_LIMITS.q10RowMax),
      q10KeepAtHome: form.q10Conditions.keepAtHome.slice(0, SURVEY_LIMITS.q10RowMax),
      q10Unsure: form.q10Conditions.unsure.slice(0, SURVEY_LIMITS.q10RowMax),
      q11OfferToIndividual: form.q11Likelihood.offerToIndividual,
      q11AcquireFromIndividual: form.q11Likelihood.acquireFromIndividual,
      q11ContactBusiness: form.q11Likelihood.contactBusiness,
      q11FindRecyclingService: form.q11Likelihood.findRecyclingService,
      q12AcquireInfo: form.q12AcquireInfo.slice(0, SURVEY_LIMITS.q12Max),
      q12Other,
      q13BusinessInfo: form.q13BusinessInfo.slice(0, SURVEY_LIMITS.q13Max),
      q13Other,
      q14aUsefulFeatures: form.q14aUsefulFeatures.slice(0, SURVEY_LIMITS.q14aMax),
      q14aOther,
      q14bPointsUseful: form.q14bPointsUseful,
      q15Wish: form.q15Wish.trim().slice(0, SURVEY_LIMITS.textMaxLength),
      surveyVersion: '1.0',
      viewMode,
    };

    setIsSubmitting(true);
    try {
      const ref = await addDoc(collection(db, 'surveyResponses'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      setSubmittedRef(ref.id);
      onComplete?.();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(
        'Could not save your response right now. Please check your internet connection and try again.'
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, 'surveyResponses');
      } catch {
        // Error already logged with structured context
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResearcherSignIn = async () => {
    setResultsError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setResultsError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const loadResearcherResults = async () => {
    if (!isResearcher) return;
    setLoadingResults(true);
    setResultsError(null);
    try {
      const q = query(
        collection(db, 'surveyResponses'),
        orderBy('createdAt', 'desc'),
        limit(200)
      );
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as SurveyDocumentPayload & { createdAt?: { toDate?: () => Date } | null }),
      }));
      setSavedRows(rows);
    } catch (err) {
      setResultsError('Unable to load survey responses. Verify you are signed in as the researcher.');
      try {
        handleFirestoreError(err, OperationType.LIST, 'surveyResponses');
      } catch {
        // Logged
      }
    } finally {
      setLoadingResults(false);
    }
  };

  const exportCsv = () => {
    if (savedRows.length === 0) return;
    const headers = [
      'id',
      'createdAt',
      'q1Age',
      'q2LivesInNRW',
      'q3MarketplaceUse',
      'q4UnusedItems',
      'q4Other',
      'q5PastActions',
      'q5Other',
      'q6PassingToIndividuals',
      'q6OfferingToBusinesses',
      'q6UsingRecyclingServices',
      'q7Motivations',
      'q7Other',
      'q8Barriers',
      'q8Other',
      'q9OwnIdea',
      'q10OfferToIndividual',
      'q10OfferToBusiness',
      'q10UseRecyclingService',
      'q10GiveOrDonate',
      'q10KeepAtHome',
      'q10Unsure',
      'q11OfferToIndividual',
      'q11AcquireFromIndividual',
      'q11ContactBusiness',
      'q11FindRecyclingService',
      'q12AcquireInfo',
      'q12Other',
      'q13BusinessInfo',
      'q13Other',
      'q14aUsefulFeatures',
      'q14aOther',
      'q14bPointsUseful',
      'q15Wish',
      'viewMode',
    ];
    const escapeCell = (val: unknown) => {
      const str = Array.isArray(val) ? val.join(' | ') : String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const lines = [
      headers.join(','),
      ...savedRows.map((row) =>
        headers
          .map((h) => {
            if (h === 'createdAt') {
              return escapeCell(row.createdAt?.toDate ? row.createdAt.toDate().toISOString() : '');
            }
            return escapeCell((row as Record<string, unknown>)[h]);
          })
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `peace-tree-survey-responses-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const countUsed = (list: string[], otherChecked: boolean) =>
    list.length + (otherChecked ? 1 : 0);

  const isDisqualified = form.consent === 'no' || form.q2LivesInNRW === 'no';

  if (submittedRef) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans flex flex-col">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-zinc-200 px-4 sm:px-8 py-3.5">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <TreePine className="w-4 h-4" />
              </div>
              <span className="font-black text-lg tracking-tight">Peace Tree</span>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="text-sm font-semibold text-zinc-600 hover:text-emerald-700 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-zinc-200 shadow-sm p-8 sm:p-10 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-black tracking-tight text-zinc-900">
              Thank you for your participation.
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Your anonymous response has been securely recorded in the Peace Tree research
              database for the Master&apos;s thesis study at Rhine-Waal University of Applied
              Sciences.
            </p>
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs text-zinc-500">
              Submission Reference:{' '}
              <span className="font-mono font-semibold text-zinc-800">{submittedRef}</span>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={onBack}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-colors"
              >
                Explore Peace Tree Prototype
              </button>
              <a
                href={SURVEY_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                View Original PDF
              </a>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-zinc-200 px-4 sm:px-6 py-3 print:hidden">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-emerald-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Peace Tree</span>
              <span className="sm:hidden">Back</span>
            </button>
            <div className="h-5 w-px bg-zinc-200" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-emerald-600 text-white rounded-lg flex items-center justify-center">
                <TreePine className="w-4 h-4" />
              </div>
              <span className="font-black text-base tracking-tight">Peace Tree</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switch: Guided Peace Tree style vs Original PDF look */}
            <div className="inline-flex bg-zinc-100 p-1 rounded-xl border border-zinc-200">
              <button
                type="button"
                onClick={() => setViewMode('guided')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === 'guided'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" />
                Guided View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('original')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === 'original'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Original PDF Layout
              </button>
            </div>

            <a
              href={SURVEY_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              title="Open original questionnaire PDF"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF
            </a>

            <button
              type="button"
              onClick={() => {
                setShowResearcherPanel((prev) => !prev);
                if (!showResearcherPanel && isResearcher) {
                  void loadResearcherResults();
                }
              }}
              title="Researcher responses export"
              className="p-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-500 hover:text-emerald-700 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        {viewMode === 'guided' && !isDisqualified && (
          <div className="max-w-5xl mx-auto mt-2.5 flex items-center gap-3">
            <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${completion}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-zinc-500 tabular-nums">
              {completion}% completed
            </span>
          </div>
        )}
      </header>

      {/* Researcher Panel (Only shows data to verified researcher account) */}
      {showResearcherPanel && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 print:hidden">
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-zinc-900">Researcher Survey Data</h3>
              </div>
              {firebaseUser && (
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-red-600"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              )}
            </div>

            {!firebaseUser ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-zinc-600">
                  Survey responses are private. Sign in with the authorized researcher Google account
                  to view submission counts and download CSV exports.
                </p>
                <button
                  type="button"
                  onClick={() => void handleResearcherSignIn()}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-bold"
                >
                  Sign in with Google
                </button>
              </div>
            ) : !isResearcher ? (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                Signed in as <strong>{firebaseUser.email}</strong>. Access to raw responses is
                restricted to the study researcher account.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-zinc-600">
                    Loaded <strong>{savedRows.length}</strong> stored anonymous responses from
                    Firebase Firestore.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void loadResearcherResults()}
                      disabled={loadingResults}
                      className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 rounded-lg text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5"
                    >
                      {loadingResults && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={exportCsv}
                      disabled={savedRows.length === 0}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg text-xs font-bold text-white inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>
                </div>
              </div>
            )}

            {resultsError && (
              <p className="mt-2 text-xs text-red-600">{resultsError}</p>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-20">
        {errorMsg && (
          <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {viewMode === 'original' ? (
            /* ====================== ORIGINAL PDF LOOK ====================== */
            <div className="bg-white shadow-md border border-zinc-300 text-black font-[Arial,Helvetica,sans-serif] max-w-[820px] mx-auto px-6 sm:px-12 py-10 space-y-6">
              {/* Page 1 Header */}
              <div className="text-center space-y-1">
                <h1 className="text-xl sm:text-[22px] font-bold tracking-tight uppercase">
                  {SURVEY_META.title}
                </h1>
                <p className="text-sm text-zinc-800">{SURVEY_META.subtitle}</p>
              </div>

              <div className="border border-zinc-400 p-3.5 text-[13px] leading-snug">
                <strong>About this survey.</strong> {SURVEY_META.about}
              </div>

              {/* Consent */}
              <div className="space-y-2 text-[13px]">
                <p className="font-bold">Consent. {SURVEY_META.consentLabel}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="orig-consent"
                      checked={form.consent === 'yes'}
                      onChange={() => setForm((p) => ({ ...p, consent: 'yes' }))}
                      className="accent-zinc-900"
                    />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="orig-consent"
                      checked={form.consent === 'no'}
                      onChange={() => setForm((p) => ({ ...p, consent: 'no' }))}
                      className="accent-zinc-900"
                    />
                    <span>No - please do not continue</span>
                  </label>
                </div>
              </div>

              {/* Section A */}
              <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                A. About You
              </div>

              <div className="space-y-1 text-[13px]">
                <p className="font-bold">Q1. How old are you?</p>
                <label className="inline-flex items-center gap-2">
                  <span>Age:</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={form.q1Age}
                    onChange={(e) => setForm((p) => ({ ...p, q1Age: e.target.value }))}
                    className="w-20 border-b border-zinc-700 px-1 py-0.5 text-center outline-none focus:bg-emerald-50"
                  />
                  <span>years</span>
                </label>
              </div>

              <div className="space-y-2 text-[13px]">
                <p className="font-bold">Q2. Do you currently live in North Rhine-Westphalia (NRW), Germany?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="orig-q2"
                      checked={form.q2LivesInNRW === 'yes'}
                      onChange={() => setForm((p) => ({ ...p, q2LivesInNRW: 'yes' }))}
                      className="accent-zinc-900"
                    />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="orig-q2"
                      checked={form.q2LivesInNRW === 'no'}
                      onChange={() => setForm((p) => ({ ...p, q2LivesInNRW: 'no' }))}
                      className="accent-zinc-900"
                    />
                    <span>No - please do not continue</span>
                  </label>
                </div>
              </div>

              {isDisqualified && (
                <div className="border border-amber-400 bg-amber-50 p-4 text-[13px] text-amber-900 rounded">
                  Thank you for your interest. This survey only collects responses from consenting
                  adults living in North Rhine-Westphalia (NRW), Germany. You may change your
                  selection above or return to the Peace Tree website.
                </div>
              )}

              {!isDisqualified && (
                <>
                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q3. Have you used an online marketplace to buy or sell second-hand products?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select one.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q3_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="orig-q3"
                            checked={form.q3MarketplaceUse === opt}
                            onChange={() => setForm((p) => ({ ...p, q3MarketplaceUse: opt }))}
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Section B */}
                  <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                    B. Current Household Electronics Behaviour
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q4. Which electronic or electrical items do you currently have at home that are no longer regularly used?</p>
                    <p className="italic text-zinc-700 text-[12px]">Include both working and damaged items. Select all that apply.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q4_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q4UnusedItems.includes(opt)}
                            onChange={() =>
                              toggleMulti('q4UnusedItems', 'q4OtherChecked', 'q4Other', opt, undefined, 'None')
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q4OtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox('q4UnusedItems', 'q4OtherChecked', 'q4Other', undefined, 'None')
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other (optional):</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q4Other}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q4OtherChecked: !!e.target.value || p.q4OtherChecked,
                              q4UnusedItems: e.target.value
                                ? p.q4UnusedItems.filter((x) => x !== 'None')
                                : p.q4UnusedItems,
                              q4Other: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q5. During the past 12 months, what have you done with electronic items you no longer needed or that stopped working?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select all that apply.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q5_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q5PastActions.includes(opt)}
                            onChange={() =>
                              toggleMulti(
                                'q5PastActions',
                                'q5OtherChecked',
                                'q5Other',
                                opt,
                                undefined,
                                'I did not have such items during this period'
                              )
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q5OtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox(
                              'q5PastActions',
                              'q5OtherChecked',
                              'q5Other',
                              undefined,
                              'I did not have such items during this period'
                            )
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other:</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q5Other}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q5OtherChecked: !!e.target.value || p.q5OtherChecked,
                              q5PastActions: e.target.value
                                ? p.q5PastActions.filter(
                                    (x) => x !== 'I did not have such items during this period'
                                  )
                                : p.q5PastActions,
                              q5Other: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                    B. Current Behaviour (Continued)
                  </div>

                  <div className="space-y-2 text-[13px]">
                    <p className="font-bold">Q6. How familiar are you with the following options in your local area?</p>
                    <p className="italic text-zinc-700 text-[12px]">Tick one answer in each row.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-zinc-400 text-[12px]">
                        <thead>
                          <tr className="bg-[#dce6f2]">
                            <th className="border border-zinc-400 p-2 text-center font-bold w-[42%]">Option</th>
                            {Q6_SCALE.map((s) => (
                              <th key={s.value} className="border border-zinc-400 p-2 text-center font-bold">
                                <div>{s.value}</div>
                                <div className="font-bold">{s.label}</div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Q6_ROWS.map((row) => (
                            <tr key={row.key}>
                              <td className="border border-zinc-400 p-2.5">{row.label}</td>
                              {Q6_SCALE.map((s) => (
                                <td key={s.value} className="border border-zinc-400 p-2 text-center">
                                  <input
                                    type="radio"
                                    name={`orig-q6-${row.key}`}
                                    checked={form.q6Familiarity[row.key] === s.value}
                                    onChange={() =>
                                      setForm((p) => ({
                                        ...p,
                                        q6Familiarity: { ...p.q6Familiarity, [row.key]: s.value },
                                      }))
                                    }
                                    className="accent-zinc-900"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <p className="text-center text-xs text-zinc-600 pt-2">Page 1 of 3</p>
                  <hr className="border-dashed border-zinc-300 my-4" />

                  {/* Section C */}
                  <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                    C. Motivations and Barriers
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q7. Which factors would most encourage you to pass on unwanted electronic items instead of keeping them at home?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select up to three. ({countUsed(form.q7Motivations, form.q7OtherChecked)} / 3 selected)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q7_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q7Motivations.includes(opt)}
                            onChange={() =>
                              toggleMulti('q7Motivations', 'q7OtherChecked', 'q7Other', opt, 3, 'None of these')
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q7OtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox('q7Motivations', 'q7OtherChecked', 'q7Other', 3, 'None of these')
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other (optional):</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q7Other}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q7OtherChecked: !!e.target.value || p.q7OtherChecked,
                              q7Other: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q8. Which factors prevent or discourage you from passing on or recycling unwanted electronic items?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select up to three. ({countUsed(form.q8Barriers, form.q8OtherChecked)} / 3 selected)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q8_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q8Barriers.includes(opt)}
                            onChange={() =>
                              toggleMulti('q8Barriers', 'q8OtherChecked', 'q8Other', opt, 3, 'No significant difficulties')
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q8OtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox('q8Barriers', 'q8OtherChecked', 'q8Other', 3, 'No significant difficulties')
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other (optional):</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q8Other}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q8OtherChecked: !!e.target.value || p.q8OtherChecked,
                              q8Other: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Section D */}
                  <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                    D. Your Own Idea Before Seeing the Suggested Features
                  </div>

                  <div className="space-y-2 text-[13px]">
                    <p className="font-bold">Q9. Before looking at the suggested platform functions later in this questionnaire, what is one feature or service you would personally want from a digital platform for unwanted electronic items?</p>
                    <p className="italic text-zinc-700 text-[12px]">Optional. Please write one idea in your own words.</p>
                    <textarea
                      rows={3}
                      maxLength={SURVEY_LIMITS.textMaxLength}
                      value={form.q9OwnIdea}
                      onChange={(e) => setForm((p) => ({ ...p, q9OwnIdea: e.target.value }))}
                      className="w-full border border-zinc-400 p-2 text-[13px] outline-none focus:bg-emerald-50"
                    />
                  </div>

                  {/* Section E */}
                  <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                    E. Service and Transfer Preferences
                  </div>

                  <p className="text-[13px] leading-snug">
                    For the next questions, imagine a digital platform where people can offer or
                    acquire used electronic items, contact professional businesses, and find
                    recycling options. The platform uses a points system and does not process cash
                    payments.
                  </p>

                  <div className="space-y-2 text-[13px]">
                    <p className="font-bold">Q10. For which condition of an unwanted electronic item would you consider each of the following options?</p>
                    <p className="italic text-zinc-700 text-[12px]">Examples of items include smartphones, laptops, printers and monitors. You may tick more than one condition in each row.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-zinc-400 text-[12px]">
                        <thead>
                          <tr className="bg-[#dce6f2]">
                            <th className="border border-zinc-400 p-2 text-center font-bold w-[48%]">What would you consider doing?</th>
                            {Q10_COLUMNS.map((c) => (
                              <th key={c.key} className="border border-zinc-400 p-2 text-center font-bold">{c.label}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Q10_ROWS.map((row) => (
                            <tr key={row.key}>
                              <td className="border border-zinc-400 p-2.5">{row.label}</td>
                              {Q10_COLUMNS.map((c) => (
                                <td key={c.key} className="border border-zinc-400 p-2 text-center">
                                  <input
                                    type="checkbox"
                                    checked={form.q10Conditions[row.key].includes(c.label)}
                                    onChange={() => toggleQ10(row.key, c.label)}
                                    className="accent-zinc-900"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <p className="text-center text-xs text-zinc-600 pt-2">Page 2 of 3</p>
                  <hr className="border-dashed border-zinc-300 my-4" />

                  <div className="space-y-2 text-[13px]">
                    <p className="font-bold">Q11. How likely would you be to use the platform for the following activities?</p>
                    <p className="italic text-zinc-700 text-[12px]">Tick one answer in each row.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-zinc-400 text-[12px]">
                        <thead>
                          <tr className="bg-[#dce6f2]">
                            <th className="border border-zinc-400 p-2 text-center font-bold w-[42%]">Activity</th>
                            {Q11_SCALE.map((s) => (
                              <th key={s.value} className="border border-zinc-400 p-2 text-center font-bold">
                                <div>{s.value}</div>
                                <div>{s.label}</div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Q11_ROWS.map((row) => (
                            <tr key={row.key}>
                              <td className="border border-zinc-400 p-2.5">{row.label}</td>
                              {Q11_SCALE.map((s) => (
                                <td key={s.value} className="border border-zinc-400 p-2 text-center">
                                  <input
                                    type="radio"
                                    name={`orig-q11-${row.key}`}
                                    checked={form.q11Likelihood[row.key] === s.value}
                                    onChange={() =>
                                      setForm((p) => ({
                                        ...p,
                                        q11Likelihood: { ...p.q11Likelihood, [row.key]: s.value },
                                      }))
                                    }
                                    className="accent-zinc-900"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q12. If you wanted to acquire a used electronic item from another individual, which information would be most important to you?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select up to three. ({countUsed(form.q12AcquireInfo, form.q12OtherChecked)} / 3 selected)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q12_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q12AcquireInfo.includes(opt)}
                            onChange={() =>
                              toggleMulti(
                                'q12AcquireInfo',
                                'q12OtherChecked',
                                'q12Other',
                                opt,
                                3,
                                'I would not consider acquiring used electronics'
                              )
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q12OtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox(
                              'q12AcquireInfo',
                              'q12OtherChecked',
                              'q12Other',
                              3,
                              'I would not consider acquiring used electronics'
                            )
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other:</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q12Other}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q12OtherChecked: !!e.target.value || p.q12OtherChecked,
                              q12Other: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q13. If you were offering an unwanted electronic item to a professional business, which would be most important to you?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select up to three. ({countUsed(form.q13BusinessInfo, form.q13OtherChecked)} / 3 selected)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q13_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q13BusinessInfo.includes(opt)}
                            onChange={() =>
                              toggleMulti(
                                'q13BusinessInfo',
                                'q13OtherChecked',
                                'q13Other',
                                opt,
                                3,
                                'I would not consider offering items to businesses'
                              )
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q13OtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox(
                              'q13BusinessInfo',
                              'q13OtherChecked',
                              'q13Other',
                              3,
                              'I would not consider offering items to businesses'
                            )
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other:</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q13Other}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q13OtherChecked: !!e.target.value || p.q13OtherChecked,
                              q13Other: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Section F */}
                  <div className="bg-zinc-200 border border-zinc-400 px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide">
                    F. Platform Features and Final Comments
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q14a. Which of the following functions would be most useful to you on this platform?</p>
                    <p className="italic text-zinc-700 text-[12px]">Select up to four. ({countUsed(form.q14aUsefulFeatures, form.q14aOtherChecked)} / 4 selected)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q14A_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.q14aUsefulFeatures.includes(opt)}
                            onChange={() =>
                              toggleMulti('q14aUsefulFeatures', 'q14aOtherChecked', 'q14aOther', opt, 4, 'None of these')
                            }
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.q14aOtherChecked}
                          onChange={() =>
                            toggleOtherCheckbox('q14aUsefulFeatures', 'q14aOtherChecked', 'q14aOther', 4, 'None of these')
                          }
                          className="accent-zinc-900"
                        />
                        <span>Other:</span>
                        <input
                          type="text"
                          maxLength={SURVEY_LIMITS.otherMaxLength}
                          value={form.q14aOther}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              q14aOtherChecked: !!e.target.value || p.q14aOtherChecked,
                              q14aOther: e.target.value,
                            }))
                          }
                          className="flex-1 max-w-sm border-b border-zinc-600 px-1 py-0.5 outline-none focus:bg-emerald-50"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px]">
                    <p className="font-bold">Q14b. How useful would you find the points system on this platform?</p>
                    <p className="italic text-zinc-700 text-[12px]">The points system is intended as a non-cash reward mechanism. Select one.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {Q14B_OPTIONS.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="orig-q14b"
                            checked={form.q14bPointsUseful === opt}
                            onChange={() => setForm((p) => ({ ...p, q14bPointsUseful: opt }))}
                            className="accent-zinc-900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 text-[13px]">
                    <p className="font-bold">Q15. If you could make one wish regarding this platform, what would it be?</p>
                    <p className="italic text-zinc-700 text-[12px]">Optional. Please write your answer in your own words.</p>
                    <textarea
                      rows={3}
                      maxLength={SURVEY_LIMITS.textMaxLength}
                      value={form.q15Wish}
                      onChange={(e) => setForm((p) => ({ ...p, q15Wish: e.target.value }))}
                      className="w-full border border-zinc-400 p-2 text-[13px] outline-none focus:bg-emerald-50"
                    />
                  </div>

                  <p className="text-center font-bold text-sm pt-2">Thank you for your participation.</p>
                  <p className="text-center text-xs text-zinc-600">Page 3 of 3</p>

                  <div className="pt-4 flex justify-end print:hidden">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-7 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-emerald-200 transition-colors"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      {isSubmitting ? 'Submitting…' : 'Submit Survey'}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* ====================== GUIDED PEACE TREE VIEW ====================== */
            <div className="space-y-6">
              {/* Hero / Study Intro Card */}
              <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="bg-emerald-600 px-6 sm:px-8 py-6 text-white">
                  <div className="flex items-center gap-2 text-emerald-100 text-xs font-bold uppercase tracking-[0.18em] mb-2">
                    <ClipboardList className="w-4 h-4" />
                    Research Questionnaire
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                    {SURVEY_META.title}
                  </h1>
                  <p className="text-emerald-50 text-sm font-medium mt-1.5">
                    {SURVEY_META.subtitle}
                  </p>
                </div>
                <div className="px-6 sm:px-8 py-5 bg-white space-y-4">
                  <div className="flex items-start gap-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                    <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-zinc-700 leading-relaxed">
                      <strong className="text-zinc-900">About this survey.</strong>{' '}
                      {SURVEY_META.about}
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <p className="text-sm font-bold text-zinc-900">
                      Consent. <span className="font-semibold">{SURVEY_META.consentLabel}</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { val: 'yes' as const, label: 'Yes' },
                        { val: 'no' as const, label: 'No - please do not continue' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, consent: opt.val }))}
                          className={`px-4 py-3 rounded-xl border text-left text-sm font-semibold transition-all flex items-center gap-3 ${
                            form.consent === opt.val
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              form.consent === opt.val
                                ? 'border-emerald-600'
                                : 'border-zinc-300'
                            }`}
                          >
                            {form.consent === opt.val && (
                              <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            )}
                          </span>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section A */}
              <SectionCard letter="A" title="About You">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-zinc-900" htmlFor="q1-age">
                    Q1. How old are you?
                  </label>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm text-zinc-600">Age:</span>
                    <input
                      id="q1-age"
                      type="number"
                      min={1}
                      max={120}
                      placeholder="e.g. 26"
                      value={form.q1Age}
                      onChange={(e) => setForm((p) => ({ ...p, q1Age: e.target.value }))}
                      className="w-28 px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-semibold"
                    />
                    <span className="text-sm text-zinc-600">years</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-sm font-bold text-zinc-900">
                    Q2. Do you currently live in North Rhine-Westphalia (NRW), Germany?
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { val: 'yes' as const, label: 'Yes' },
                      { val: 'no' as const, label: 'No - please do not continue' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, q2LivesInNRW: opt.val }))}
                        className={`px-4 py-3 rounded-xl border text-left text-sm font-semibold transition-all flex items-center gap-3 ${
                          form.q2LivesInNRW === opt.val
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            form.q2LivesInNRW === opt.val ? 'border-emerald-600' : 'border-zinc-300'
                          }`}
                        >
                          {form.q2LivesInNRW === opt.val && (
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                          )}
                        </span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {isDisqualified ? (
                  <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                    <p className="font-bold text-sm">Thank you for your interest.</p>
                    <p className="text-sm leading-relaxed">
                      This study is limited to consenting adults currently living in North
                      Rhine-Westphalia (NRW), Germany. You can update your response above or return
                      to Peace Tree.
                    </p>
                    <button
                      type="button"
                      onClick={onBack}
                      className="mt-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-bold"
                    >
                      Return to Peace Tree
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div>
                      <p className="text-sm font-bold text-zinc-900">
                        Q3. Have you used an online marketplace to buy or sell second-hand products?
                      </p>
                      <p className="text-xs italic text-zinc-500 mt-0.5">Select one.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {Q3_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, q3MarketplaceUse: opt }))}
                          className={`px-4 py-3 rounded-xl border text-left text-sm font-medium transition-all flex items-center gap-3 ${
                            form.q3MarketplaceUse === opt
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              form.q3MarketplaceUse === opt ? 'border-emerald-600' : 'border-zinc-300'
                            }`}
                          >
                            {form.q3MarketplaceUse === opt && (
                              <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            )}
                          </span>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </SectionCard>

              {!isDisqualified && (
                <>
                  {/* Section B */}
                  <SectionCard letter="B" title="Current Household Electronics Behaviour">
                    <MultiSelectBlock
                      title="Q4. Which electronic or electrical items do you currently have at home that are no longer regularly used?"
                      subtitle="Include both working and damaged items. Select all that apply."
                      options={Q4_OPTIONS}
                      selected={form.q4UnusedItems}
                      onToggle={(opt) =>
                        toggleMulti('q4UnusedItems', 'q4OtherChecked', 'q4Other', opt, undefined, 'None')
                      }
                      otherLabel="Other (optional):"
                      otherChecked={form.q4OtherChecked}
                      otherValue={form.q4Other}
                      onToggleOther={() =>
                        toggleOtherCheckbox('q4UnusedItems', 'q4OtherChecked', 'q4Other', undefined, 'None')
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q4OtherChecked: !!val || p.q4OtherChecked,
                          q4UnusedItems: val ? p.q4UnusedItems.filter((x) => x !== 'None') : p.q4UnusedItems,
                          q4Other: val,
                        }))
                      }
                    />

                    <MultiSelectBlock
                      title="Q5. During the past 12 months, what have you done with electronic items you no longer needed or that stopped working?"
                      subtitle="Select all that apply."
                      options={Q5_OPTIONS}
                      selected={form.q5PastActions}
                      onToggle={(opt) =>
                        toggleMulti(
                          'q5PastActions',
                          'q5OtherChecked',
                          'q5Other',
                          opt,
                          undefined,
                          'I did not have such items during this period'
                        )
                      }
                      otherLabel="Other:"
                      otherChecked={form.q5OtherChecked}
                      otherValue={form.q5Other}
                      onToggleOther={() =>
                        toggleOtherCheckbox(
                          'q5PastActions',
                          'q5OtherChecked',
                          'q5Other',
                          undefined,
                          'I did not have such items during this period'
                        )
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q5OtherChecked: !!val || p.q5OtherChecked,
                          q5PastActions: val
                            ? p.q5PastActions.filter((x) => x !== 'I did not have such items during this period')
                            : p.q5PastActions,
                          q5Other: val,
                        }))
                      }
                    />

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-bold text-zinc-900">
                          Q6. How familiar are you with the following options in your local area?
                        </p>
                        <p className="text-xs italic text-zinc-500 mt-0.5">Tick one answer in each row.</p>
                      </div>
                      <div className="overflow-x-auto rounded-2xl border border-zinc-200">
                        <table className="w-full text-sm border-collapse min-w-[540px]">
                          <thead>
                            <tr className="bg-emerald-50/70 text-zinc-800">
                              <th className="p-3 text-left font-bold border-b border-zinc-200 w-[40%]">Option</th>
                              {Q6_SCALE.map((s) => (
                                <th key={s.value} className="p-2.5 text-center font-bold border-b border-l border-zinc-200 text-xs">
                                  <div className="text-emerald-700 font-black">{s.value}</div>
                                  <div className="text-zinc-600 font-semibold">{s.label}</div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {Q6_ROWS.map((row) => (
                              <tr key={row.key} className="border-t border-zinc-200">
                                <td className="p-3 text-zinc-800 font-medium">{row.label}</td>
                                {Q6_SCALE.map((s) => (
                                  <td
                                    key={s.value}
                                    className="p-2 text-center border-l border-zinc-200 cursor-pointer hover:bg-emerald-50/40"
                                    onClick={() =>
                                      setForm((p) => ({
                                        ...p,
                                        q6Familiarity: { ...p.q6Familiarity, [row.key]: s.value },
                                      }))
                                    }
                                  >
                                    <input
                                      type="radio"
                                      name={`q6-${row.key}`}
                                      checked={form.q6Familiarity[row.key] === s.value}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={() =>
                                        setForm((p) => ({
                                          ...p,
                                          q6Familiarity: { ...p.q6Familiarity, [row.key]: s.value },
                                        }))
                                      }
                                      className="accent-emerald-600 w-4 h-4 cursor-pointer"
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </SectionCard>

                  {/* Section C */}
                  <SectionCard letter="C" title="Motivations and Barriers">
                    <MultiSelectBlock
                      title="Q7. Which factors would most encourage you to pass on unwanted electronic items instead of keeping them at home?"
                      subtitle="Select up to three."
                      maxCount={3}
                      usedCount={countUsed(form.q7Motivations, form.q7OtherChecked)}
                      options={Q7_OPTIONS}
                      selected={form.q7Motivations}
                      onToggle={(opt) =>
                        toggleMulti('q7Motivations', 'q7OtherChecked', 'q7Other', opt, 3, 'None of these')
                      }
                      otherLabel="Other (optional):"
                      otherChecked={form.q7OtherChecked}
                      otherValue={form.q7Other}
                      onToggleOther={() =>
                        toggleOtherCheckbox('q7Motivations', 'q7OtherChecked', 'q7Other', 3, 'None of these')
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q7OtherChecked: !!val || p.q7OtherChecked,
                          q7Motivations: val
                            ? p.q7Motivations.filter((x) => x !== 'None of these')
                            : p.q7Motivations,
                          q7Other: val,
                        }))
                      }
                    />

                    <MultiSelectBlock
                      title="Q8. Which factors prevent or discourage you from passing on or recycling unwanted electronic items?"
                      subtitle="Select up to three."
                      maxCount={3}
                      usedCount={countUsed(form.q8Barriers, form.q8OtherChecked)}
                      options={Q8_OPTIONS}
                      selected={form.q8Barriers}
                      onToggle={(opt) =>
                        toggleMulti('q8Barriers', 'q8OtherChecked', 'q8Other', opt, 3, 'No significant difficulties')
                      }
                      otherLabel="Other (optional):"
                      otherChecked={form.q8OtherChecked}
                      otherValue={form.q8Other}
                      onToggleOther={() =>
                        toggleOtherCheckbox('q8Barriers', 'q8OtherChecked', 'q8Other', 3, 'No significant difficulties')
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q8OtherChecked: !!val || p.q8OtherChecked,
                          q8Barriers: val
                            ? p.q8Barriers.filter((x) => x !== 'No significant difficulties')
                            : p.q8Barriers,
                          q8Other: val,
                        }))
                      }
                    />
                  </SectionCard>

                  {/* Section D */}
                  <SectionCard letter="D" title="Your Own Idea Before Seeing the Suggested Features">
                    <div className="space-y-2">
                      <p className="text-sm font-bold text-zinc-900">
                        Q9. Before looking at the suggested platform functions later in this questionnaire, what is one feature or service you would personally want from a digital platform for unwanted electronic items?
                      </p>
                      <p className="text-xs italic text-zinc-500">
                        Optional. Please write one idea in your own words.
                      </p>
                      <textarea
                        rows={3}
                        maxLength={SURVEY_LIMITS.textMaxLength}
                        placeholder="Share one idea in your own words..."
                        value={form.q9OwnIdea}
                        onChange={(e) => setForm((p) => ({ ...p, q9OwnIdea: e.target.value }))}
                        className="w-full p-3.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-emerald-600 outline-none text-sm"
                      />
                    </div>
                  </SectionCard>

                  {/* Section E */}
                  <SectionCard letter="E" title="Service and Transfer Preferences">
                    <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-sm text-emerald-950 leading-relaxed">
                      For the next questions, imagine a digital platform where people can offer or
                      acquire used electronic items, contact professional businesses, and find
                      recycling options. The platform uses a points system and does not process cash
                      payments.
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-bold text-zinc-900">
                          Q10. For which condition of an unwanted electronic item would you consider each of the following options?
                        </p>
                        <p className="text-xs italic text-zinc-500 mt-0.5">
                          Examples of items include smartphones, laptops, printers and monitors. You may tick more than one condition in each row.
                        </p>
                      </div>
                      <div className="overflow-x-auto rounded-2xl border border-zinc-200">
                        <table className="w-full text-sm border-collapse min-w-[540px]">
                          <thead>
                            <tr className="bg-emerald-50/70 text-zinc-800">
                              <th className="p-3 text-left font-bold border-b border-zinc-200 w-[46%]">
                                What would you consider doing?
                              </th>
                              {Q10_COLUMNS.map((c) => (
                                <th key={c.key} className="p-2.5 text-center font-bold border-b border-l border-zinc-200 text-xs">
                                  {c.label}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {Q10_ROWS.map((row) => (
                              <tr key={row.key} className="border-t border-zinc-200">
                                <td className="p-3 text-zinc-800 font-medium">{row.label}</td>
                                {Q10_COLUMNS.map((c) => (
                                  <td
                                    key={c.key}
                                    className="p-2 text-center border-l border-zinc-200 cursor-pointer hover:bg-emerald-50/40"
                                    onClick={() => toggleQ10(row.key, c.label)}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={form.q10Conditions[row.key].includes(c.label)}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={() => toggleQ10(row.key, c.label)}
                                      className="accent-emerald-600 w-4 h-4 cursor-pointer"
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-bold text-zinc-900">
                          Q11. How likely would you be to use the platform for the following activities?
                        </p>
                        <p className="text-xs italic text-zinc-500 mt-0.5">Tick one answer in each row.</p>
                      </div>
                      <div className="overflow-x-auto rounded-2xl border border-zinc-200">
                        <table className="w-full text-sm border-collapse min-w-[540px]">
                          <thead>
                            <tr className="bg-emerald-50/70 text-zinc-800">
                              <th className="p-3 text-left font-bold border-b border-zinc-200 w-[40%]">Activity</th>
                              {Q11_SCALE.map((s) => (
                                <th key={s.value} className="p-2.5 text-center font-bold border-b border-l border-zinc-200 text-xs">
                                  <div className="text-emerald-700 font-black">{s.value}</div>
                                  <div className="text-zinc-600 font-semibold">{s.label}</div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {Q11_ROWS.map((row) => (
                              <tr key={row.key} className="border-t border-zinc-200">
                                <td className="p-3 text-zinc-800 font-medium">{row.label}</td>
                                {Q11_SCALE.map((s) => (
                                  <td
                                    key={s.value}
                                    className="p-2 text-center border-l border-zinc-200 cursor-pointer hover:bg-emerald-50/40"
                                    onClick={() =>
                                      setForm((p) => ({
                                        ...p,
                                        q11Likelihood: { ...p.q11Likelihood, [row.key]: s.value },
                                      }))
                                    }
                                  >
                                    <input
                                      type="radio"
                                      name={`q11-${row.key}`}
                                      checked={form.q11Likelihood[row.key] === s.value}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={() =>
                                        setForm((p) => ({
                                          ...p,
                                          q11Likelihood: { ...p.q11Likelihood, [row.key]: s.value },
                                        }))
                                      }
                                      className="accent-emerald-600 w-4 h-4 cursor-pointer"
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <MultiSelectBlock
                      title="Q12. If you wanted to acquire a used electronic item from another individual, which information would be most important to you?"
                      subtitle="Select up to three."
                      maxCount={3}
                      usedCount={countUsed(form.q12AcquireInfo, form.q12OtherChecked)}
                      options={Q12_OPTIONS}
                      selected={form.q12AcquireInfo}
                      onToggle={(opt) =>
                        toggleMulti(
                          'q12AcquireInfo',
                          'q12OtherChecked',
                          'q12Other',
                          opt,
                          3,
                          'I would not consider acquiring used electronics'
                        )
                      }
                      otherLabel="Other:"
                      otherChecked={form.q12OtherChecked}
                      otherValue={form.q12Other}
                      onToggleOther={() =>
                        toggleOtherCheckbox(
                          'q12AcquireInfo',
                          'q12OtherChecked',
                          'q12Other',
                          3,
                          'I would not consider acquiring used electronics'
                        )
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q12OtherChecked: !!val || p.q12OtherChecked,
                          q12Other: val,
                        }))
                      }
                    />

                    <MultiSelectBlock
                      title="Q13. If you were offering an unwanted electronic item to a professional business, which would be most important to you?"
                      subtitle="Select up to three."
                      maxCount={3}
                      usedCount={countUsed(form.q13BusinessInfo, form.q13OtherChecked)}
                      options={Q13_OPTIONS}
                      selected={form.q13BusinessInfo}
                      onToggle={(opt) =>
                        toggleMulti(
                          'q13BusinessInfo',
                          'q13OtherChecked',
                          'q13Other',
                          opt,
                          3,
                          'I would not consider offering items to businesses'
                        )
                      }
                      otherLabel="Other:"
                      otherChecked={form.q13OtherChecked}
                      otherValue={form.q13Other}
                      onToggleOther={() =>
                        toggleOtherCheckbox(
                          'q13BusinessInfo',
                          'q13OtherChecked',
                          'q13Other',
                          3,
                          'I would not consider offering items to businesses'
                        )
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q13OtherChecked: !!val || p.q13OtherChecked,
                          q13Other: val,
                        }))
                      }
                    />
                  </SectionCard>

                  {/* Section F */}
                  <SectionCard letter="F" title="Platform Features and Final Comments">
                    <MultiSelectBlock
                      title="Q14a. Which of the following functions would be most useful to you on this platform?"
                      subtitle="Select up to four."
                      maxCount={4}
                      usedCount={countUsed(form.q14aUsefulFeatures, form.q14aOtherChecked)}
                      options={Q14A_OPTIONS}
                      selected={form.q14aUsefulFeatures}
                      onToggle={(opt) =>
                        toggleMulti('q14aUsefulFeatures', 'q14aOtherChecked', 'q14aOther', opt, 4, 'None of these')
                      }
                      otherLabel="Other:"
                      otherChecked={form.q14aOtherChecked}
                      otherValue={form.q14aOther}
                      onToggleOther={() =>
                        toggleOtherCheckbox('q14aUsefulFeatures', 'q14aOtherChecked', 'q14aOther', 4, 'None of these')
                      }
                      onOtherChange={(val) =>
                        setForm((p) => ({
                          ...p,
                          q14aOtherChecked: !!val || p.q14aOtherChecked,
                          q14aOther: val,
                        }))
                      }
                    />

                    <div className="space-y-2.5">
                      <div>
                        <p className="text-sm font-bold text-zinc-900">
                          Q14b. How useful would you find the points system on this platform?
                        </p>
                        <p className="text-xs italic text-zinc-500 mt-0.5">
                          The points system is intended as a non-cash reward mechanism. Select one.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {Q14B_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, q14bPointsUseful: opt }))}
                            className={`px-4 py-3 rounded-xl border text-left text-sm font-medium transition-all flex items-center gap-3 ${
                              form.q14bPointsUseful === opt
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                form.q14bPointsUseful === opt ? 'border-emerald-600' : 'border-zinc-300'
                              }`}
                            >
                              {form.q14bPointsUseful === opt && (
                                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                              )}
                            </span>
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-bold text-zinc-900">
                        Q15. If you could make one wish regarding this platform, what would it be?
                      </p>
                      <p className="text-xs italic text-zinc-500">
                        Optional. Please write your answer in your own words.
                      </p>
                      <textarea
                        rows={3}
                        maxLength={SURVEY_LIMITS.textMaxLength}
                        placeholder="Write your wish or suggestion here..."
                        value={form.q15Wish}
                        onChange={(e) => setForm((p) => ({ ...p, q15Wish: e.target.value }))}
                        className="w-full p-3.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-emerald-600 outline-none text-sm"
                      />
                    </div>
                  </SectionCard>

                  {/* Submit Footer */}
                  <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                      <p className="text-sm font-bold text-zinc-900">Ready to submit?</p>
                      <p className="text-xs text-zinc-500">
                        No name or contact details are stored. Saved securely to Firebase for
                        academic research.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-200/80 transition-all active:scale-[0.99]"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      {isSubmitting ? 'Submitting…' : 'Submit Survey'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </form>
      </main>
    </div>
  );
};

const SectionCard: React.FC<{ letter: string; title: string; children: React.ReactNode }> = ({
  letter,
  title,
  children,
}) => (
  <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
    <div className="px-6 sm:px-8 py-4 bg-zinc-50 border-b border-zinc-200 flex items-center gap-3">
      <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0">
        {letter}
      </span>
      <h2 className="text-sm sm:text-base font-black uppercase tracking-wide text-zinc-900">
        {title}
      </h2>
    </div>
    <div className="p-6 sm:p-8 space-y-7">{children}</div>
  </section>
);

interface MultiSelectBlockProps {
  title: string;
  subtitle: string;
  options: readonly string[];
  selected: string[];
  onToggle: (opt: string) => void;
  otherLabel: string;
  otherChecked: boolean;
  otherValue: string;
  onToggleOther: () => void;
  onOtherChange: (val: string) => void;
  maxCount?: number;
  usedCount?: number;
}

const MultiSelectBlock: React.FC<MultiSelectBlockProps> = ({
  title,
  subtitle,
  options,
  selected,
  onToggle,
  otherLabel,
  otherChecked,
  otherValue,
  onToggleOther,
  onOtherChange,
  maxCount,
  usedCount = 0,
}) => {
  const limitReached = maxCount !== undefined && usedCount >= maxCount;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-zinc-900">{title}</p>
          <p className="text-xs italic text-zinc-500 mt-0.5">{subtitle}</p>
        </div>
        {maxCount !== undefined && (
          <span
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
              limitReached
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-zinc-100 text-zinc-600'
            }`}
          >
            {usedCount} / {maxCount} selected
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {options.map((opt) => {
          const isChecked = selected.includes(opt);
          const isDisabled = limitReached && !isChecked;
          return (
            <label
              key={opt}
              className={`px-3.5 py-2.5 rounded-xl border text-sm transition-all flex items-start gap-2.5 cursor-pointer ${
                isChecked
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium'
                  : isDisabled
                  ? 'border-zinc-100 bg-zinc-50 text-zinc-400 cursor-not-allowed'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                disabled={isDisabled}
                onChange={() => onToggle(opt)}
                className="accent-emerald-600 w-4 h-4 mt-0.5 shrink-0"
              />
              <span className="leading-snug">{opt}</span>
            </label>
          );
        })}
      </div>

      <div
        className={`px-3.5 py-2.5 rounded-xl border text-sm flex flex-wrap items-center gap-2.5 ${
          otherChecked
            ? 'border-emerald-600 bg-emerald-50'
            : 'border-zinc-200 bg-white'
        }`}
      >
        <input
          type="checkbox"
          checked={otherChecked}
          disabled={limitReached && !otherChecked}
          onChange={onToggleOther}
          className="accent-emerald-600 w-4 h-4 shrink-0"
        />
        <span className="font-medium text-zinc-700 shrink-0">{otherLabel}</span>
        <input
          type="text"
          maxLength={SURVEY_LIMITS.otherMaxLength}
          value={otherValue}
          disabled={limitReached && !otherChecked}
          placeholder="Please specify..."
          onChange={(e) => onOtherChange(e.target.value)}
          className="flex-1 min-w-[180px] bg-transparent border-b border-zinc-300 focus:border-emerald-600 px-1 py-0.5 outline-none text-sm"
        />
      </div>
    </div>
  );
};
