import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileDown,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  BanglaConvertedFields,
  CategoryId,
  GeneratedApplication,
  Language,
  StudentDetails,
  ToneOption,
} from '../types';
import { getTemplateCount } from '../data/templates';
import { sanitizeBanglaTextPreservingSection } from '../utils/banglaSafety';
import {
  buildPlainTextApplication,
  exportToDocx,
  exportToPdf,
} from '../utils/exportApplication';

interface ApplicationStepProps {
  application: GeneratedApplication;
  bodyText: string;
  onChangeBodyText: (text: string) => void;
  previousBodyText: string | null;
  onUndo: () => void;
  category: CategoryId;
  language: Language;
  details: StudentDetails;
  banglaFields: BanglaConvertedFields | null;
  onChangeBanglaFields: (updated: BanglaConvertedFields) => void;
  isConvertingBangla: boolean;
  isBanglaReviewOpen: boolean;
  onToggleBanglaReview: () => void;
  templateIndex: number;
  onCycleTemplate: () => void;
  onImproveWording: (tone: ToneOption) => Promise<void>;
  isImproving: boolean;
  onBack: () => void;
  onStartOver: () => void;
}

export function ApplicationStep({
  application,
  bodyText,
  onChangeBodyText,
  previousBodyText,
  onUndo,
  category,
  language,
  details,
  banglaFields,
  onChangeBanglaFields,
  isConvertingBangla,
  isBanglaReviewOpen,
  onToggleBanglaReview,
  templateIndex,
  onCycleTemplate,
  onImproveWording,
  isImproving,
  onBack,
  onStartOver,
}: ApplicationStepProps) {
  const [tone, setTone] = useState<ToneOption>('formal');
  const [copied, setCopied] = useState(false);
  const [exportingType, setExportingType] = useState<'pdf' | 'docx' | null>(null);

  const editableBodyRef = useRef<HTMLDivElement>(null);
  const lastDomTextRef = useRef<string>(bodyText);

  const isBusy = isImproving || (language === 'bn' && isConvertingBangla);

  // Sync contentEditable DOM whenever bodyText updates from state
  useEffect(() => {
    const el = editableBodyRef.current;
    if (!el) return;
    if (bodyText !== lastDomTextRef.current || el.innerText.replace(/\r\n/g, '\n') !== bodyText) {
      el.innerText = bodyText;
      lastDomTextRef.current = bodyText;
    }
  }, [bodyText]);

  const handleBodyInput = () => {
    const el = editableBodyRef.current;
    if (!el) return;
    const raw = el.innerText.replace(/\r\n/g, '\n');
    lastDomTextRef.current = raw;
    onChangeBodyText(raw);
  };

  const handleBodyBlur = () => {
    if (language !== 'bn') return;
    const sanitized = sanitizeBanglaTextPreservingSection(
      bodyText,
      details.section
    );
    if (sanitized !== bodyText) {
      onChangeBodyText(sanitized);
    }
  };

  const handleCopy = async () => {
    const fullText = buildPlainTextApplication(
      application,
      bodyText,
      language,
      details.section
    );
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePdfDownload = async () => {
    setExportingType('pdf');
    try {
      await exportToPdf({
        app: application,
        bodyText,
        language,
        studentId: details.studentId,
        category,
        sectionValue: details.section,
      });
    } finally {
      setExportingType(null);
    }
  };

  const handleDocxDownload = async () => {
    setExportingType('docx');
    try {
      await exportToDocx({
        app: application,
        bodyText,
        language,
        studentId: details.studentId,
        category,
        sectionValue: details.section,
      });
    } finally {
      setExportingType(null);
    }
  };

  const templateCount = getTemplateCount(category, language);

  const updateBanglaField = (key: keyof BanglaConvertedFields, value: string) => {
    if (!banglaFields) return;
    onChangeBanglaFields({
      ...banglaFields,
      [key]: value,
    });
  };

  const reviewFieldInputClass =
    'w-full min-h-[40px] rounded-xl bg-slate-100/90 px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:bg-slate-800/80 dark:text-[#E2E8F0] dark:focus:bg-slate-800 font-bangla';

  const reviewItems: Array<{
    key: keyof BanglaConvertedFields;
    label: string;
    show?: boolean;
  }> = [
    { key: 'studentName', label: 'নাম' },
    { key: 'studentId', label: 'শিক্ষার্থী আইডি' },
    { key: 'semester', label: 'সেমিস্টার' },
    { key: 'batch', label: 'ব্যাচ' },
    { key: 'department', label: 'বিভাগ' },
    { key: 'contactNumber', label: 'মোবাইল নম্বর' },
    { key: 'universityName', label: 'বিশ্ববিদ্যালয়ের নাম' },
    { key: 'recipientTo', label: 'প্রাপক (বরাবর)' },
    { key: 'clubName', label: 'ক্লাবের নাম', show: category === 'club_works' },
    { key: 'eventName', label: 'অনুষ্ঠানের নাম', show: category === 'club_works' },
    {
      key: 'sickReason',
      label: 'অসুস্থতার কারণ',
      show: category === 'sick_absent' && Boolean(details.sickReason.trim() || banglaFields?.sickReason.trim()),
    },
    {
      key: 'courseName',
      label: 'কোর্সের নাম',
      show: category === 'below_50' && Boolean(details.courseName.trim() || banglaFields?.courseName.trim()),
    },
    {
      key: 'below50Reason',
      label: 'অনুপস্থিতির কারণ',
      show: category === 'below_50' && Boolean(details.below50Reason.trim() || banglaFields?.below50Reason.trim()),
    },
    {
      key: 'competitionName',
      label: 'প্রতিযোগিতার নাম',
      show: category === 'competition',
    },
    {
      key: 'competitionType',
      label: 'প্রতিযোগিতার ধরন',
      show:
        category === 'competition' &&
        Boolean(
          details.competitionType.trim() ||
            details.competitionTypeOther.trim() ||
            banglaFields?.competitionType.trim()
        ),
    },
    {
      key: 'competitionOrganizer',
      label: 'আয়োজক',
      show:
        category === 'competition' &&
        Boolean(details.competitionOrganizer.trim() || banglaFields?.competitionOrganizer.trim()),
    },
    {
      key: 'competitionVenue',
      label: 'ভেন্যু / প্ল্যাটফর্ম',
      show:
        category === 'competition' &&
        Boolean(details.competitionVenue.trim() || banglaFields?.competitionVenue.trim()),
    },
    {
      key: 'competitionTeamName',
      label: 'দলের নাম',
      show:
        category === 'competition' &&
        Boolean(details.competitionTeamName.trim() || banglaFields?.competitionTeamName.trim()),
    },
    {
      key: 'competitionDateDuration',
      label: 'তারিখ / সময়কাল',
      show:
        category === 'competition' &&
        Boolean(
          details.competitionDateDuration.trim() ||
            banglaFields?.competitionDateDuration.trim()
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Toolbar */}
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] sm:text-2xl">
            Your Application Preview
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Click directly on the letter body to edit any text before exporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCycleTemplate}
            title={`Template ${(templateIndex % templateCount) + 1} of ${templateCount}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-indigo-50 px-4 py-2 text-xs font-semibold text-[#4F46E5] whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25 sm:text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Change wording</span>
          </button>

          <label className="sr-only" htmlFor="ai-tone-select">
            AI Wording Tone
          </label>
          <select
            id="ai-tone-select"
            value={tone}
            disabled={isBusy}
            onChange={(e) => setTone(e.target.value as ToneOption)}
            className="min-h-[44px] rounded-2xl bg-slate-100/90 px-3.5 py-2 text-xs font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:opacity-50 dark:bg-slate-800/80 dark:text-[#E2E8F0] sm:text-sm"
          >
            <option value="formal">Formal</option>
            <option value="polite">Polite &amp; Humble</option>
            <option value="concise">Short &amp; Direct</option>
          </select>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => onImproveWording(tone)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F1A] sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isImproving ? 'Improving...' : 'Improve wording'}</span>
          </button>

          {previousBodyText !== null && !isBusy && (
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-slate-100/90 px-3.5 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15 sm:text-sm"
            >
              <Undo2 className="h-4 w-4" />
              <span>Undo</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Bangla Review Panel (Bangla mode only) */}
      {language === 'bn' && banglaFields && (
        <div className="no-print liquid-glass-subtle rounded-[20px] px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onToggleBanglaReview}
            aria-expanded={isBanglaReviewOpen}
            className="font-bangla flex min-h-[40px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:text-[#E2E8F0]"
          >
            <span>বাংলা তথ্য পর্যালোচনা</span>
            {isBanglaReviewOpen ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-[#4F46E5]" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-[#4F46E5]" />
            )}
          </button>

          {isBanglaReviewOpen && (
            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-200/60 pt-3 dark:border-white/10 sm:grid-cols-2">
              {reviewItems
                .filter((item) => item.show !== false)
                .map((item) => (
                  <div key={item.key}>
                    <label
                      htmlFor={`bn-review-${item.key}`}
                      className="font-bangla mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-300"
                    >
                      {item.label}
                    </label>
                    <input
                      id={`bn-review-${item.key}`}
                      type="text"
                      value={banglaFields[item.key]}
                      disabled={isConvertingBangla}
                      onChange={(e) => updateBanglaField(item.key, e.target.value)}
                      className={reviewFieldInputClass}
                    />
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Realistic A4 White Paper Preview */}
      <div className="print-sheet-wrapper flex justify-center">
        <div
          className={`print-paper relative w-full max-w-[794px] rounded-[20px] border border-slate-200/80 bg-white px-6 py-8 text-[#0F172A] shadow-[0_14px_45px_rgba(15,23,42,0.10)] sm:px-14 sm:py-14 ${
            language === 'bn' ? 'font-bangla' : 'font-english'
          }`}
        >
          {language === 'bn' && isConvertingBangla && (
            <div
              aria-live="polite"
              aria-label="বাংলায় রূপান্তর করা হচ্ছে"
              className="no-print absolute inset-0 z-10 flex flex-col justify-center gap-4 rounded-[20px] bg-white/70 p-8 backdrop-blur-[4px] sm:p-14"
            >
              <div className="liquid-shimmer-bar h-4 w-40 rounded-full bg-indigo-100/85" />
              <div className="liquid-shimmer-bar h-4 w-64 rounded-full bg-indigo-100/85" />
              <div className="liquid-shimmer-bar h-4 w-56 rounded-full bg-indigo-100/85" />
              <div className="mt-4 liquid-shimmer-bar h-4 w-full rounded-full bg-indigo-100/85" />
              <div className="liquid-shimmer-bar h-4 w-11/12 rounded-full bg-indigo-100/85" />
              <div className="liquid-shimmer-bar h-4 w-full rounded-full bg-indigo-100/85" />
              <div className="liquid-shimmer-bar h-4 w-4/5 rounded-full bg-indigo-100/85" />
              <div className="mt-4 liquid-shimmer-bar h-4 w-48 rounded-full bg-indigo-100/85" />
            </div>
          )}

          <div className="space-y-5 text-[14px] leading-[1.75] sm:text-[15px]">
            {/* 1. Date */}
            <p className="font-medium text-slate-800">{application.dateLine}</p>

            {/* 2. To Block */}
            <div className="space-y-0.5 text-slate-800">
              {application.toLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>

            {/* 3. Subject */}
            <p className="font-semibold text-[#0F172A]">{application.subject}</p>

            {/* 4. Salutation */}
            <p className="text-slate-900">{application.salutation}</p>

            {/* 5. Editable Body with Liquid Shimmer Loading Overlay */}
            <div className="relative">
              <div
                ref={editableBodyRef}
                contentEditable={!isBusy}
                suppressContentEditableWarning
                onInput={handleBodyInput}
                onBlur={handleBodyBlur}
                role="textbox"
                aria-multiline="true"
                aria-label="Editable application body"
                spellCheck={true}
                className={`min-h-[180px] whitespace-pre-wrap rounded-xl px-2 py-1.5 -mx-2 transition-opacity duration-200 focus:bg-indigo-50/35 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/50 ${
                  isImproving ? 'opacity-50 select-none' : 'opacity-100'
                }`}
              />

              {isImproving && (
                <div
                  aria-live="polite"
                  aria-label="Improving application wording"
                  className="no-print absolute inset-0 flex flex-col justify-center gap-3 rounded-xl bg-white/55 p-3 backdrop-blur-[3px]"
                >
                  <div className="liquid-shimmer-bar h-3.5 w-11/12 rounded-full bg-indigo-100/80" />
                  <div className="liquid-shimmer-bar h-3.5 w-full rounded-full bg-indigo-100/80" />
                  <div className="liquid-shimmer-bar h-3.5 w-4/5 rounded-full bg-indigo-100/80" />
                  <div className="mt-2 liquid-shimmer-bar h-3.5 w-full rounded-full bg-indigo-100/80" />
                  <div className="liquid-shimmer-bar h-3.5 w-10/12 rounded-full bg-indigo-100/80" />
                  <div className="liquid-shimmer-bar h-3.5 w-3/4 rounded-full bg-indigo-100/80" />
                </div>
              )}
            </div>

            {/* 6. Closing & Student Details */}
            <div className="pt-4">
              <p className="mb-4 text-slate-800">{application.closingTitle}</p>
              <div className="space-y-0.5 text-slate-800">
                {application.closingLines.map((line, i) => (
                  <p key={i} className={i === 0 ? 'font-semibold text-[#0F172A]' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export & Action Bar */}
      <div className="no-print flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-[#4F46E5] whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onStartOver}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-slate-100/90 px-4 py-2.5 text-sm font-semibold text-slate-700 whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-rose-50 hover:text-[#F43F5E] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F5E] dark:bg-white/10 dark:text-slate-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Start over</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-slate-100/90 px-4 py-2.5 text-sm font-semibold text-[#0F172A] whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-white/10 dark:text-[#E2E8F0] dark:hover:bg-white/15"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#14B8A6]" />
                <span className="text-[#14B8A6]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy text</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-slate-100/90 px-4 py-2.5 text-sm font-semibold text-[#0F172A] whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-white/10 dark:text-[#E2E8F0] dark:hover:bg-white/15"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </button>

          <button
            type="button"
            disabled={exportingType !== null || isBusy}
            onClick={handleDocxDownload}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-[#4F46E5] whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
          >
            <FileText className="h-4 w-4" />
            <span>{exportingType === 'docx' ? 'Preparing...' : 'Download DOC'}</span>
          </button>

          <button
            type="button"
            disabled={exportingType !== null || isBusy}
            onClick={handlePdfDownload}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F1A]"
          >
            <FileDown className="h-4 w-4" />
            <span>{exportingType === 'pdf' ? 'Preparing...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
