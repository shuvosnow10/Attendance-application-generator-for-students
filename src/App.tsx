import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AlertCircle, Moon, Sun, X } from 'lucide-react';
import { LiquidBackground } from './components/LiquidBackground';
import { STEPS, StepIndicator } from './components/StepIndicator';
import { CalendarStep } from './components/CalendarStep';
import { CategoryStep } from './components/CategoryStep';
import { LanguageStep } from './components/LanguageStep';
import { DetailsStep } from './components/DetailsStep';
import { ApplicationStep } from './components/ApplicationStep';
import {
  buildApplicationContent,
  getTemplateCount,
  mergeBanglaDetails,
} from './data/templates';
import {
  buildLocalFallbackBanglaFields,
  replaceSectionPlaceholders,
  sanitizeBanglaTextPreservingSection,
  toBanglaBatch,
  toBanglaDigits,
} from './utils/banglaSafety';
import {
  buildBanglaCleanupRetryPayload,
  buildBanglaConversionRequestPayload,
  buildImproveWordingRequestPayload,
  cleanImprovedBody,
  hasDisallowedLatinLetters,
} from './utils/geminiPrompts';
import {
  AddressTo,
  BanglaConvertedFields,
  CategoryId,
  Language,
  StepId,
  StudentDetails,
  ToneOption,
} from './types';

const STORAGE_DATES_KEY = 'aag_selected_dates';
const STORAGE_DETAILS_KEY = 'aag_student_details';
const STORAGE_ADDRESS_TO_KEY = 'aag_address_to';
const STORAGE_THEME_KEY = 'aag_theme';

const EMPTY_DETAILS: StudentDetails = {
  studentName: '',
  studentId: '',
  semester: '',
  batch: '',
  section: '',
  department: '',
  contactNumber: '',
  universityName: '',
  recipientTo: '',
  addressTo: '',
  clubName: '',
  eventName: '',
  sickReason: '',
  courseName: '',
  below50Reason: '',
  competitionPurpose: '',
  competitionName: '',
  competitionType: 'Programming / Problem Solving Contest',
  competitionTypeOther: '',
  competitionOrganizer: '',
  competitionMode: '',
  competitionVenue: '',
  competitionTeamName: '',
  competitionDateDuration: '',
};

function loadSavedDates(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_DATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((d): d is string => typeof d === 'string')
      : [];
  } catch {
    return [];
  }
}

function loadSavedDetails(): StudentDetails {
  try {
    const rawDetails = localStorage.getItem(STORAGE_DETAILS_KEY);
    const savedAddressTo = localStorage.getItem(STORAGE_ADDRESS_TO_KEY);
    const parsed = rawDetails ? JSON.parse(rawDetails) : {};
    const validAddress: AddressTo | '' =
      savedAddressTo === 'sir' || savedAddressTo === 'maam' || savedAddressTo === 'both'
        ? savedAddressTo
        : '';

    return {
      ...EMPTY_DETAILS,
      ...(typeof parsed === 'object' && parsed !== null ? parsed : {}),
      addressTo: validAddress,
    };
  } catch {
    return EMPTY_DETAILS;
  }
}

function loadInitialDarkTheme(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

function getBanglaInputSignature(details: StudentDetails): string {
  return JSON.stringify({
    studentName: details.studentName.trim(),
    semester: details.semester.trim(),
    department: details.department.trim(),
    universityName: details.universityName.trim(),
    recipientTo: details.recipientTo.trim(),
    clubName: details.clubName.trim(),
    eventName: details.eventName.trim(),
    sickReason: details.sickReason.trim(),
    courseName: details.courseName.trim(),
    below50Reason: details.below50Reason.trim(),
    competitionName: details.competitionName.trim(),
    competitionType: details.competitionType.trim(),
    competitionTypeOther: details.competitionTypeOther.trim(),
    competitionOrganizer: details.competitionOrganizer.trim(),
    competitionVenue: details.competitionVenue.trim(),
    competitionTeamName: details.competitionTeamName.trim(),
    competitionDateDuration: details.competitionDateDuration.trim(),
  });
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(loadInitialDarkTheme);
  const [currentStep, setCurrentStep] = useState<StepId>('dates');
  const [maxReachedIndex, setMaxReachedIndex] = useState<number>(0);

  const [selectedDates, setSelectedDates] = useState<string[]>(loadSavedDates);
  const [useDates, setUseDates] = useState<boolean>(true);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [language, setLanguage] = useState<Language | null>(null);
  const [details, setDetails] = useState<StudentDetails>(loadSavedDetails);

  // Bangla conversion state + cache (never mutates original English details)
  const [banglaFields, setBanglaFields] = useState<BanglaConvertedFields | null>(null);
  const [isConvertingBangla, setIsConvertingBangla] = useState<boolean>(false);
  const [isBanglaReviewOpen, setIsBanglaReviewOpen] = useState<boolean>(false);
  const banglaCacheRef = useRef<{
    signature: string;
    converted: BanglaConvertedFields;
  } | null>(null);

  const [templateIndex, setTemplateIndex] = useState<number>(0);
  const [bodyText, setBodyText] = useState<string>('');
  const [previousBodyText, setPreviousBodyText] = useState<string | null>(null);
  const [isImproving, setIsImproving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const lastSignatureRef = useRef<string>('');

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Persist dates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DATES_KEY, JSON.stringify(selectedDates));
    } catch {
      // ignore storage errors
    }
  }, [selectedDates]);

  // Persist student details & addressTo separately
  useEffect(() => {
    try {
      const { addressTo, ...rest } = details;
      localStorage.setItem(STORAGE_DETAILS_KEY, JSON.stringify(rest));
      if (addressTo) {
        localStorage.setItem(STORAGE_ADDRESS_TO_KEY, addressTo);
      }
    } catch {
      // ignore storage errors
    }
  }, [details]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const navigateTo = (step: StepId) => {
    const idx = STEPS.findIndex((s) => s.id === step);
    setCurrentStep(step);
    setMaxReachedIndex((prev) => Math.max(prev, idx));
  };

  const activeCategory: CategoryId = category ?? 'club_works';
  const activeLanguage: Language = language ?? 'en';

  const banglaInputSignature = useMemo(
    () => getBanglaInputSignature(details),
    [details]
  );

  // Automatic Bangla field conversion when entering Application step in Bangla mode
  useEffect(() => {
    if (currentStep !== 'application' || activeLanguage !== 'bn') {
      return;
    }

    const cached = banglaCacheRef.current;
    if (cached && cached.signature === banglaInputSignature) {
      // Reuse cached AI text conversions while keeping local digit conversion fresh for ID, batch, contact
      setBanglaFields((prev) => {
        const base = prev ?? cached.converted;
        return {
          ...base,
          studentId: toBanglaDigits(details.studentId.trim()),
          contactNumber: toBanglaDigits(details.contactNumber.trim()),
          batch: toBanglaBatch(details.batch.trim()),
        };
      });
      return;
    }

    let cancelled = false;
    const localFallback = buildLocalFallbackBanglaFields(details);
    setBanglaFields(localFallback);
    setIsConvertingBangla(true);

    (async () => {
      try {
        const { inputPayload, requestBody } = buildBanglaConversionRequestPayload(details);

        const response = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        const data = (await response.json().catch(() => ({}))) as {
          text?: unknown;
          error?: string;
        };

        if (!response.ok || typeof data.text !== 'string' || !data.text.trim()) {
          throw new Error(data.error || 'Conversion failed');
        }

        const parsed = JSON.parse(data.text) as Record<string, unknown>;
        if (cancelled) return;

        const c = {
          studentName: typeof parsed.studentName === 'string' ? parsed.studentName.trim() : inputPayload.studentName,
          semester: typeof parsed.semester === 'string' ? parsed.semester.trim() : inputPayload.semester,
          department: typeof parsed.department === 'string' ? parsed.department.trim() : inputPayload.department,
          universityName: typeof parsed.universityName === 'string' ? parsed.universityName.trim() : inputPayload.universityName,
          recipientTo: typeof parsed.recipientTo === 'string' ? parsed.recipientTo.trim() : inputPayload.recipientTo,
          clubName: typeof parsed.clubName === 'string' ? parsed.clubName.trim() : inputPayload.clubName,
          eventName: typeof parsed.eventName === 'string' ? parsed.eventName.trim() : inputPayload.eventName,
          sickReason: typeof parsed.sickReason === 'string' ? parsed.sickReason.trim() : inputPayload.sickReason,
          courseName: typeof parsed.courseName === 'string' ? parsed.courseName.trim() : inputPayload.courseName,
          below50Reason: typeof parsed.below50Reason === 'string' ? parsed.below50Reason.trim() : inputPayload.below50Reason,
          competitionName: typeof parsed.competitionName === 'string' ? parsed.competitionName.trim() : inputPayload.competitionName,
          competitionType: typeof parsed.competitionType === 'string' ? parsed.competitionType.trim() : inputPayload.competitionType,
          competitionOrganizer: typeof parsed.competitionOrganizer === 'string' ? parsed.competitionOrganizer.trim() : inputPayload.competitionOrganizer,
          competitionVenue: typeof parsed.competitionVenue === 'string' ? parsed.competitionVenue.trim() : inputPayload.competitionVenue,
          competitionTeamName: typeof parsed.competitionTeamName === 'string' ? parsed.competitionTeamName.trim() : inputPayload.competitionTeamName,
          competitionDateDuration: typeof parsed.competitionDateDuration === 'string' ? parsed.competitionDateDuration.trim() : inputPayload.competitionDateDuration,
        };
        const merged: BanglaConvertedFields = {
          studentName: c.studentName || localFallback.studentName,
          studentId: localFallback.studentId, // local digit conversion
          semester: toBanglaDigits(c.semester || localFallback.semester),
          batch: localFallback.batch, // local digit/ordinal conversion
          department: c.department || localFallback.department,
          contactNumber: localFallback.contactNumber, // local digit conversion
          universityName: c.universityName || localFallback.universityName,
          recipientTo: c.recipientTo || localFallback.recipientTo,
          clubName: c.clubName || localFallback.clubName,
          eventName: c.eventName || localFallback.eventName,
          sickReason: c.sickReason || localFallback.sickReason,
          courseName: c.courseName || localFallback.courseName,
          below50Reason: c.below50Reason || localFallback.below50Reason,
          competitionName: c.competitionName || localFallback.competitionName,
          competitionType: c.competitionType || localFallback.competitionType,
          competitionOrganizer: c.competitionOrganizer || localFallback.competitionOrganizer,
          competitionVenue: c.competitionVenue || localFallback.competitionVenue,
          competitionTeamName: c.competitionTeamName || localFallback.competitionTeamName,
          competitionDateDuration: toBanglaDigits(
            c.competitionDateDuration || localFallback.competitionDateDuration
          ),
        };

        banglaCacheRef.current = {
          signature: banglaInputSignature,
          converted: merged,
        };
        setBanglaFields(merged);
      } catch (err) {
        console.error('Bangla field conversion failed:', err);
        if (cancelled) return;
        setBanglaFields(localFallback);
        setIsBanglaReviewOpen(true);
        showToast('রূপান্তর করা যায়নি, নিজে বাংলায় লিখে নিন');
      } finally {
        if (!cancelled) {
          setIsConvertingBangla(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentStep, activeLanguage, banglaInputSignature, details]);

  const effectiveDetails = useMemo(() => {
    if (activeLanguage !== 'bn') {
      return details;
    }
    return mergeBanglaDetails(details, banglaFields);
  }, [activeLanguage, details, banglaFields]);

  const handleChangeBanglaFields = (updated: BanglaConvertedFields) => {
    setBanglaFields(updated);
    banglaCacheRef.current = {
      signature: banglaInputSignature,
      converted: updated,
    };
  };

  const generatedApp = useMemo(() => {
    return buildApplicationContent({
      category: activeCategory,
      language: activeLanguage,
      details: effectiveDetails,
      selectedDates,
      useDates,
      templateIndex,
    });
  }, [
    activeCategory,
    activeLanguage,
    effectiveDetails,
    selectedDates,
    useDates,
    templateIndex,
  ]);

  const generationSignature = useMemo(() => {
    return JSON.stringify({
      category: activeCategory,
      language: activeLanguage,
      dates: useDates ? [...selectedDates].sort() : [],
      details: effectiveDetails,
      templateIndex,
    });
  }, [
    activeCategory,
    activeLanguage,
    useDates,
    selectedDates,
    effectiveDetails,
    templateIndex,
  ]);

  // Regenerate body automatically when inputs or templateIndex change
  useEffect(() => {
    if (generationSignature !== lastSignatureRef.current) {
      lastSignatureRef.current = generationSignature;
      setBodyText(generatedApp.body);
      setPreviousBodyText(null);
    }
  }, [generationSignature, generatedApp.body]);

  const handleToggleDate = (isoDate: string) => {
    setSelectedDates((prev) =>
      prev.includes(isoDate) ? prev.filter((d) => d !== isoDate) : [...prev, isoDate]
    );
  };

  const handleRemoveDate = (isoDate: string) => {
    setSelectedDates((prev) => prev.filter((d) => d !== isoDate));
  };

  const handleClearAllDates = () => {
    setSelectedDates([]);
  };

  const handleProcessWithDates = () => {
    setUseDates(true);
    navigateTo('category');
  };

  const handleGenerateWithoutDates = () => {
    setUseDates(false);
    navigateTo('category');
  };

  const handleSelectCategory = (cat: CategoryId) => {
    setCategory(cat);
    setTemplateIndex(0);
    navigateTo('language');
  };

  const handleSelectLanguage = (lang: Language) => {
    setLanguage(lang);
    setTemplateIndex(0);
    navigateTo('details');
  };

  const handleCycleTemplate = () => {
    const count = getTemplateCount(activeCategory, activeLanguage);
    setTemplateIndex((prev) => (prev + 1) % count);
  };

  const handleImproveWording = async (tone: ToneOption) => {
    if (isImproving) return;

    const currentBody = bodyText.trim();
    if (!currentBody) {
      showToast('Nothing to improve yet');
      return;
    }

    const priorUndoBody = previousBodyText;
    setPreviousBodyText(bodyText);
    setIsImproving(true);

    try {
      const requestBody = buildImproveWordingRequestPayload({
        bodyText: currentBody,
        language: activeLanguage,
        tone,
        addressTo: details.addressTo || 'sir',
        section: details.section,
      });

      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = (await response.json().catch(() => ({}))) as {
        text?: unknown;
        error?: string;
      };

      if (!response.ok) {
        console.error('Improve wording API error:', response.status, data);
        throw new Error(data.error || 'Request failed');
      }

      const rawText = typeof data.text === 'string' ? data.text.trim() : '';
      let cleaned = cleanImprovedBody(rawText);

      if (cleaned.length < 40) {
        console.error('Improve wording returned invalid or short text:', data);
        throw new Error('Empty or invalid response');
      }

      if (activeLanguage === 'bn' && hasDisallowedLatinLetters(cleaned, details.section)) {
        console.error('Bangla improve-wording output contained Latin letters, running one cleanup pass:', cleaned);
        const retryBody = buildBanglaCleanupRetryPayload(cleaned, details.section);
        const retryRes = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(retryBody),
        });
        const retryData = (await retryRes.json().catch(() => ({}))) as {
          text?: unknown;
          error?: string;
        };

        if (!retryRes.ok || typeof retryData.text !== 'string') {
          console.error('Bangla cleanup retry failed:', retryRes.status, retryData);
          throw new Error(retryData.error || 'Cleanup retry failed');
        }

        const retried = cleanImprovedBody(retryData.text);
        if (retried.length < 40 || hasDisallowedLatinLetters(retried, details.section)) {
          console.error('Bangla cleanup retry still contained Latin letters or was invalid:', retried);
          throw new Error('Bangla output contained English letters after cleanup.');
        }
        cleaned = retried;
      }

      if (activeLanguage === 'bn' && cleaned) {
        cleaned = sanitizeBanglaTextPreservingSection(cleaned, details.section);
      }

      setBodyText(cleaned);
    } catch (err) {
      console.error('Improve wording failed:', err);
      setPreviousBodyText(priorUndoBody);
      showToast('AI is unavailable right now, your original text is kept');
    } finally {
      setIsImproving(false);
    }
  };

  const handleUndo = () => {
    if (previousBodyText === null) return;
    setBodyText(previousBodyText);
    setPreviousBodyText(null);
  };

  const handleStartOver = () => {
    setCurrentStep('dates');
    setMaxReachedIndex(0);
    setCategory(null);
    setLanguage(null);
    setUseDates(true);
    setTemplateIndex(0);
    setPreviousBodyText(null);
    setIsBanglaReviewOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen px-4 py-6 sm:px-6 sm:py-10">
        <LiquidBackground />

        {/* Friendly Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
              className="no-print fixed right-4 top-4 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-rose-200/80 bg-white/90 px-4 py-3 text-sm font-medium text-[#0F172A] shadow-lg backdrop-blur-xl dark:border-rose-500/30 dark:bg-slate-900/90 dark:text-[#E2E8F0]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F43F5E]" />
              <span className="flex-1">{toastMessage}</span>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Centered Main Shell (max-w 960px) */}
        <div className="mx-auto w-full max-w-[960px] space-y-5">
          {/* Top Glass Header */}
          <header className="no-print liquid-glass flex items-center justify-between gap-4 rounded-[26px] px-5 py-3.5 sm:px-7">
            <h1 className="truncate text-base font-bold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] sm:text-lg">
              Attendance Application Generator
            </h1>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100/85 text-[#0F172A] transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-50 hover:text-[#4F46E5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-white/10 dark:text-[#E2E8F0] dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </header>

          {/* Pill Step Indicator */}
          <StepIndicator
            currentStep={currentStep}
            maxReachedIndex={maxReachedIndex}
            onSelectStep={(step) => setCurrentStep(step)}
          />

          {/* Main Liquid Glass Container */}
          <main className="liquid-glass print-sheet-wrapper rounded-[28px] p-5 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {currentStep === 'dates' && (
                  <CalendarStep
                    selectedDates={selectedDates}
                    onToggleDate={handleToggleDate}
                    onRemoveDate={handleRemoveDate}
                    onClearAll={handleClearAllDates}
                    onProcessWithDates={handleProcessWithDates}
                    onGenerateWithoutDates={handleGenerateWithoutDates}
                  />
                )}

                {currentStep === 'category' && (
                  <CategoryStep
                    selectedCategory={category}
                    onSelectCategory={handleSelectCategory}
                    onBack={() => setCurrentStep('dates')}
                  />
                )}

                {currentStep === 'language' && (
                  <LanguageStep
                    selectedLanguage={language}
                    onSelectLanguage={handleSelectLanguage}
                    onBack={() => setCurrentStep('category')}
                  />
                )}

                {currentStep === 'details' && (
                  <DetailsStep
                    category={activeCategory}
                    hasSelectedDates={useDates && selectedDates.length > 0}
                    details={details}
                    onChangeDetails={setDetails}
                    onBack={() => setCurrentStep('language')}
                    onSubmit={() => navigateTo('application')}
                  />
                )}

                {currentStep === 'application' && (
                  <ApplicationStep
                    application={generatedApp}
                    bodyText={
                      activeLanguage === 'bn'
                        ? replaceSectionPlaceholders(bodyText, details.section)
                        : bodyText
                    }
                    onChangeBodyText={setBodyText}
                    previousBodyText={previousBodyText}
                    onUndo={handleUndo}
                    category={activeCategory}
                    language={activeLanguage}
                    details={details}
                    banglaFields={banglaFields}
                    onChangeBanglaFields={handleChangeBanglaFields}
                    isConvertingBangla={isConvertingBangla}
                    isBanglaReviewOpen={isBanglaReviewOpen}
                    onToggleBanglaReview={() => setIsBanglaReviewOpen((o) => !o)}
                    templateIndex={templateIndex}
                    onCycleTemplate={handleCycleTemplate}
                    onImproveWording={handleImproveWording}
                    isImproving={isImproving}
                    onBack={() => setCurrentStep('details')}
                    onStartOver={handleStartOver}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
