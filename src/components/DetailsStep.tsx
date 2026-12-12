import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  AddressTo,
  CategoryId,
  CompetitionMode,
  CompetitionPurpose,
  StudentDetails,
} from '../types';

interface DetailsStepProps {
  category: CategoryId;
  hasSelectedDates: boolean;
  details: StudentDetails;
  onChangeDetails: (updated: StudentDetails) => void;
  onBack: () => void;
  onSubmit: () => void;
}

type FieldKey = keyof StudentDetails;

const ADDRESS_OPTIONS: Array<{ value: AddressTo; label: string }> = [
  { value: 'sir', label: 'Sir' },
  { value: 'maam', label: "Ma'am" },
  { value: 'both', label: "Sir/Ma'am" },
];

const COMPETITION_PURPOSE_OPTIONS: Array<{
  value: CompetitionPurpose;
  label: string;
}> = [
  { value: 'permission', label: 'Permission to participate' },
  { value: 'recovery', label: 'Attendance recovery for participation' },
];

const COMPETITION_TYPES = [
  'Programming / Problem Solving Contest',
  'Robotics Competition',
  'Hackathon',
  'Project / Poster Competition',
  'Quiz / Debate / Cultural',
  'Sports',
  'Other',
];

const COMPETITION_MODES: Array<{ value: CompetitionMode; label: string }> = [
  { value: 'in_person', label: 'In-person' },
  { value: 'online', label: 'Online' },
];

export function DetailsStep({
  category,
  hasSelectedDates,
  details,
  onChangeDetails,
  onBack,
  onSubmit,
}: DetailsStepProps) {
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});

  const updateField = <K extends FieldKey>(key: K, value: StudentDetails[K]) => {
    onChangeDetails({ ...details, [key]: value });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<FieldKey, string>> = {};

    const requiredTextFields: Array<{ key: FieldKey; label: string }> = [
      { key: 'studentName', label: 'Student Name' },
      { key: 'studentId', label: 'Student ID' },
      { key: 'semester', label: 'Semester' },
      { key: 'batch', label: 'Batch' },
      { key: 'section', label: 'Section' },
      { key: 'department', label: 'Department' },
      { key: 'contactNumber', label: 'Contact Number' },
      { key: 'universityName', label: 'University Name' },
      { key: 'recipientTo', label: 'Recipient ("To")' },
    ];

    if (category === 'club_works') {
      requiredTextFields.push(
        { key: 'clubName', label: 'Club Name' },
        { key: 'eventName', label: 'Event / Activity Name' }
      );
    }

    if (category === 'competition') {
      requiredTextFields.push({
        key: 'competitionName',
        label: 'Competition / Contest Name',
      });
      if (!details.competitionPurpose) {
        nextErrors.competitionPurpose = 'Please select an application purpose.';
      }
      if (
        details.competitionType === 'Other' &&
        !details.competitionTypeOther.trim()
      ) {
        nextErrors.competitionTypeOther = 'Please specify the competition type.';
      }
    }

    for (const field of requiredTextFields) {
      if (!String(details[field.key] ?? '').trim()) {
        nextErrors[field.key] = `Please enter your ${field.label.toLowerCase()}.`;
      }
    }

    if (!details.addressTo) {
      nextErrors.addressTo = "Please choose Sir, Ma'am, or Sir/Ma'am.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit();
    }
  };

  const inputBase =
    'w-full min-h-[46px] rounded-2xl bg-slate-100/85 px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-shadow focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:bg-slate-800/75 dark:text-[#E2E8F0] dark:placeholder:text-slate-500 dark:focus:bg-slate-800';

  const renderField = (
    key: FieldKey,
    label: string,
    placeholder: string,
    options?: { optional?: boolean; type?: string; fullWidth?: boolean }
  ) => {
    const err = errors[key];
    return (
      <div className={options?.fullWidth ? 'sm:col-span-2' : ''}>
        <label
          htmlFor={`field-${key}`}
          className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200 sm:text-sm"
        >
          {label}{' '}
          {options?.optional ? (
            <span className="font-normal text-[#64748B] dark:text-slate-400">
              (optional)
            </span>
          ) : (
            <span className="text-[#F43F5E]" aria-hidden="true">
              *
            </span>
          )}
        </label>
        <input
          id={`field-${key}`}
          type={options?.type ?? 'text'}
          value={details[key]}
          onChange={(e) => updateField(key, e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(err)}
          className={`${inputBase} ${err ? 'ring-2 ring-[#F43F5E]/80' : ''}`}
        />
        {err && (
          <p className="mt-1 text-xs font-medium text-[#F43F5E]">{err}</p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] sm:text-2xl">
          Student &amp; Recipient Details
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Your details are saved locally on this device so you do not have to re-type them next time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {renderField('studentName', 'Student Name', 'e.g. Md. Ratul Hassan Shuvo')}
        {renderField('studentId', 'Student ID', 'e.g. 252311**')}
        {renderField('semester', 'Semester', 'e.g. 3rd')}
        {renderField('batch', 'Batch', 'e.g. 37th')}
        {renderField('section', 'Section', 'e.g. C')}
        {renderField('department', 'Department', 'e.g. Computer Science and Engineering (CSE)')}
        {renderField('contactNumber', 'Contact Number', 'e.g. 017XXXXXXXX', {
          type: 'tel',
        })}
        {renderField(
          'universityName',
          'University Name',
          'e.g. Varendra University'
        )}
        {renderField(
          'recipientTo',
          'To (Recipient)',
          'e.g. Batch Coordinator, Department Head, or any other',
          { fullWidth: true }
        )}

        {/* Address To Selector */}
        <div className="sm:col-span-2">
          <span className="mb-2 block text-xs font-medium text-[#0F172A] dark:text-slate-200 sm:text-sm">
            Address To{' '}
            <span className="text-[#F43F5E]" aria-hidden="true">
              *
            </span>
          </span>
          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Address To">
            {ADDRESS_OPTIONS.map((opt) => {
              const active = details.addressTo === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updateField('addressTo', opt.value)}
                  className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm'
                      : 'bg-slate-100/90 text-[#0F172A] hover:bg-indigo-50 hover:text-[#4F46E5] dark:bg-slate-800/80 dark:text-[#E2E8F0] dark:hover:bg-indigo-500/20'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {errors.addressTo && (
            <p className="mt-1.5 text-xs font-medium text-[#F43F5E]">
              {errors.addressTo}
            </p>
          )}
        </div>

        {/* Category-specific fields */}
        {category === 'club_works' && (
          <>
            {renderField('clubName', 'Club Name', 'e.g. Robotic Society of Varendra University')}
            {renderField(
              'eventName',
              'Event / Activity Name',
              'Enter event or activity name'
            )}
          </>
        )}

        {category === 'sick_absent' &&
          renderField(
            'sickReason',
            'Reason / Illness',
            'Briefly state your reason or illness',
            { optional: true, fullWidth: true }
          )}

        {category === 'below_50' && (
          <>
            {renderField(
              'courseName',
              'Course Name / Code',
              'Enter course name or code',
              { optional: true }
            )}
            {renderField(
              'below50Reason',
              'Reason',
              'Briefly state your reason',
              { optional: true }
            )}
          </>
        )}

        {category === 'competition' && (
          <>
            {/* Application Purpose (required flat pills) */}
            <div className="sm:col-span-2">
              <span className="mb-2 block text-xs font-medium text-[#0F172A] dark:text-slate-200 sm:text-sm">
                Application Purpose{' '}
                <span className="text-[#F43F5E]" aria-hidden="true">
                  *
                </span>
              </span>
              <div
                className="flex flex-wrap gap-2.5"
                role="radiogroup"
                aria-label="Application Purpose"
              >
                {COMPETITION_PURPOSE_OPTIONS.map((opt) => {
                  const active = details.competitionPurpose === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => updateField('competitionPurpose', opt.value)}
                      className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                        active
                          ? 'bg-[#4F46E5] text-white shadow-sm'
                          : 'bg-slate-100/90 text-[#0F172A] hover:bg-indigo-50 hover:text-[#4F46E5] dark:bg-slate-800/80 dark:text-[#E2E8F0] dark:hover:bg-indigo-500/20'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {errors.competitionPurpose && (
                <p className="mt-1.5 text-xs font-medium text-[#F43F5E]">
                  {errors.competitionPurpose}
                </p>
              )}
            </div>

            {renderField(
              'competitionName',
              'Competition / Contest Name',
              'Enter competition or contest name'
            )}

            {/* Competition Type Dropdown */}
            <div>
              <label
                htmlFor="field-competitionType"
                className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200 sm:text-sm"
              >
                Competition Type
              </label>
              <select
                id="field-competitionType"
                value={details.competitionType}
                onChange={(e) => updateField('competitionType', e.target.value)}
                className={inputBase}
              >
                {COMPETITION_TYPES.map((typeOption) => (
                  <option key={typeOption} value={typeOption}>
                    {typeOption}
                  </option>
                ))}
              </select>
            </div>

            {details.competitionType === 'Other' &&
              renderField(
                'competitionTypeOther',
                'Specify Competition Type',
                'Enter competition type',
                { fullWidth: true }
              )}

            {renderField(
              'competitionOrganizer',
              'Organizer / Host',
              'Enter organizer or host name',
              { optional: true }
            )}

            {renderField(
              'competitionTeamName',
              'Team Name',
              'Enter team name',
              { optional: true }
            )}

            {/* Venue or Mode */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200 sm:text-sm">
                Participation Mode{' '}
                <span className="font-normal text-[#64748B] dark:text-slate-400">
                  (optional)
                </span>
              </span>
              <div className="flex flex-wrap gap-2">
                {COMPETITION_MODES.map((m) => {
                  const active = details.competitionMode === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        updateField('competitionMode', active ? '' : m.value)
                      }
                      className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                        active
                          ? 'bg-[#4F46E5] text-white shadow-sm'
                          : 'bg-slate-100/90 text-[#0F172A] hover:bg-indigo-50 hover:text-[#4F46E5] dark:bg-slate-800/80 dark:text-[#E2E8F0] dark:hover:bg-indigo-500/20'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {renderField(
              'competitionVenue',
              'Venue Name or Platform',
              'Enter venue name or online platform',
              { optional: true }
            )}

            {!hasSelectedDates &&
              renderField(
                'competitionDateDuration',
                'Date / Duration',
                'Enter date or duration',
                { optional: true, fullWidth: true }
              )}
          </>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-[#4F46E5] transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F1A]"
        >
          <span>Generate Application</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
