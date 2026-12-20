import { Palmtree, X } from 'lucide-react';
import type { AppSettings, Language } from '../../../shared/types';
import { fmt, t } from '../i18n/translations';
import { diffDaysLocal, getLocalToday } from '../utils/dateHelpers';

interface VacationResumeModalProps {
  settings: AppSettings;
  lang: Language;
  onConfirm: (shiftDueDates: boolean) => Promise<void>;
  onClose: () => void;
}

export function VacationResumeModal({
  settings,
  lang,
  onConfirm,
  onClose,
}: VacationResumeModalProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const daysAway = settings.vacation_started_at
    ? Math.max(0, diffDaysLocal(today, settings.vacation_started_at))
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4">
      <div
        className="w-full max-w-sm rounded-[26px] border p-6 shadow-2xl space-y-4"
        style={{ background: 'var(--bg-page)', borderColor: 'var(--border-soft)' }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Palmtree className="w-5 h-5" />
            </div>
            <h3 className="font-serif-organic text-2xl font-semibold">
              {dict.vacationWelcomeHome}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-black/5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
          {fmt(dict.vacationShiftPrompt, { days: daysAway })}
        </p>

        <div className="space-y-2 pt-1">
          <button
            onClick={() => onConfirm(true)}
            className="btn-organic w-full py-2.5 text-sm font-semibold cursor-pointer"
          >
            {dict.vacationShiftYes}
          </button>
          <button
            onClick={() => onConfirm(false)}
            className="w-full py-2.5 rounded-2xl border text-sm font-semibold cursor-pointer"
            style={{
              background: 'var(--surface-soft)',
              borderColor: 'var(--border-soft)',
              color: 'var(--ink)',
            }}
          >
            {dict.vacationShiftNo}
          </button>
        </div>
      </div>
    </div>
  );
}
