import { ArrowLeft, Languages } from 'lucide-react';
import { Language } from '../types';

interface LanguageStepProps {
  selectedLanguage: Language | null;
  onSelectLanguage: (language: Language) => void;
  onBack: () => void;
}

export function LanguageStep({
  selectedLanguage,
  onSelectLanguage,
  onBack,
}: LanguageStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] sm:text-2xl">
          Select Application Language
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Choose whether to generate your formal application in English or Bangla.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelectLanguage('en')}
          className={`liquid-glass-subtle group flex min-h-[168px] flex-col items-start justify-between rounded-[24px] p-6 text-left transition-all duration-150 hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
            selectedLanguage === 'en'
              ? 'ring-2 ring-[#4F46E5] bg-indigo-50/60 dark:bg-indigo-500/15'
              : 'hover:bg-white/75 dark:hover:bg-white/10'
          }`}
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold transition-colors ${
              selectedLanguage === 'en'
                ? 'bg-[#4F46E5] text-white'
                : 'bg-indigo-50 text-[#4F46E5] group-hover:bg-[#4F46E5] group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300'
            }`}
          >
            EN
          </div>
          <div className="mt-5 space-y-1">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              English Application
            </h3>
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Standard formal university letter format in English.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectLanguage('bn')}
          className={`liquid-glass-subtle font-bangla group flex min-h-[168px] flex-col items-start justify-between rounded-[24px] p-6 text-left transition-all duration-150 hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
            selectedLanguage === 'bn'
              ? 'ring-2 ring-[#4F46E5] bg-indigo-50/60 dark:bg-indigo-500/15'
              : 'hover:bg-white/75 dark:hover:bg-white/10'
          }`}
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
              selectedLanguage === 'bn'
                ? 'bg-[#4F46E5] text-white'
                : 'bg-indigo-50 text-[#4F46E5] group-hover:bg-[#4F46E5] group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300'
            }`}
          >
            <Languages className="h-5 w-5" />
          </div>
          <div className="mt-5 space-y-1">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              বাংলা আবেদন
            </h3>
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              বাংলা একাডেমিক ফরম্যাটে আনুষ্ঠানিক উপস্থিতি আবেদনপত্র।
            </p>
          </div>
        </button>
      </div>

      <div className="flex items-center justify-start pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-[#4F46E5] transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>
    </div>
  );
}
