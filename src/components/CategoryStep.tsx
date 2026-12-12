import { ArrowLeft, HeartPulse, Percent, Trophy, Users } from 'lucide-react';
import { CategoryId } from '../types';

interface CategoryStepProps {
  selectedCategory: CategoryId | null;
  onSelectCategory: (category: CategoryId) => void;
  onBack: () => void;
}

const CATEGORIES: Array<{
  id: CategoryId;
  title: string;
  description: string;
  icon: typeof Users;
}> = [
  {
    id: 'club_works',
    title: 'Attendance Recovery for Club Works',
    description: 'For classes missed while organizing or participating in university club events.',
    icon: Users,
  },
  {
    id: 'sick_absent',
    title: 'Sick Absent Recovery',
    description: 'For absences caused by illness, medical rest, or sudden health issues.',
    icon: HeartPulse,
  },
  {
    id: 'below_50',
    title: 'Attendance Below 50%',
    description: 'For requesting consideration when overall course attendance drops below 50%.',
    icon: Percent,
  },
  {
    id: 'competition',
    title: 'Competition / Contest Participation',
    description: 'For requesting participation permission or attendance recovery for contests and competitions.',
    icon: Trophy,
  },
];

export function CategoryStep({
  selectedCategory,
  onSelectCategory,
  onBack,
}: CategoryStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] sm:text-2xl">
          Choose Application Category
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Select the purpose of your attendance application to load the matching format.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CATEGORIES.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedCategory === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              className={`liquid-glass-subtle group flex min-h-[176px] flex-col items-start justify-between rounded-[24px] p-6 text-left transition-all duration-150 hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                isSelected
                  ? 'ring-2 ring-[#4F46E5] bg-indigo-50/60 dark:bg-indigo-500/15'
                  : 'hover:bg-white/75 dark:hover:bg-white/10'
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                  isSelected
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-indigo-50 text-[#4F46E5] group-hover:bg-[#4F46E5] group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300'
                }`}
              >
                <Icon className="h-6 w-6" />
              </div>

              <div className="mt-5 space-y-1.5">
                <h3 className="text-base font-semibold leading-snug text-[#0F172A] dark:text-[#E2E8F0]">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-400 sm:text-sm">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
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
