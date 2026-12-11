import { Check } from 'lucide-react';
import { StepId } from '../types';

export interface StepItem {
  id: StepId;
  label: string;
}

export const STEPS: StepItem[] = [
  { id: 'dates', label: 'Dates' },
  { id: 'category', label: 'Category' },
  { id: 'language', label: 'Language' },
  { id: 'details', label: 'Details' },
  { id: 'application', label: 'Application' },
];

interface StepIndicatorProps {
  currentStep: StepId;
  maxReachedIndex: number;
  onSelectStep: (step: StepId) => void;
}

export function StepIndicator({
  currentStep,
  maxReachedIndex,
  onSelectStep,
}: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <nav
      aria-label="Application steps"
      className="no-print flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
    >
      {STEPS.map((step, index) => {
        const isCurrent = step.id === currentStep;
        const isCompleted = index < currentIndex;
        const isReachable = index <= maxReachedIndex;

        return (
          <div key={step.id} className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={!isReachable}
              onClick={() => isReachable && onSelectStep(step.id)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F1A] sm:text-sm ${
                isCurrent
                  ? 'bg-[#4F46E5] text-white shadow-sm'
                  : isCompleted
                    ? 'bg-indigo-50/90 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25'
                    : isReachable
                      ? 'bg-white/60 text-slate-700 hover:bg-white/85 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15'
                      : 'cursor-not-allowed bg-white/35 text-slate-400 dark:bg-white/5 dark:text-slate-500'
              }`}
            >
              {isCompleted ? (
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#14B8A6] text-white">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
              ) : (
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[11px] tabular-nums ${
                    isCurrent
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {index + 1}
                </span>
              )}
              <span>{step.label}</span>
            </button>

            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="hidden text-xs text-slate-400 dark:text-slate-600 sm:inline"
              >
                →
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
