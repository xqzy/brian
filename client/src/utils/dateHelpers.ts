import type { Language, Task } from '../../../shared/types';
import { fmt, t } from '../i18n/translations';

export function getLocalToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDaysLocal(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export function diffDaysLocal(later: string, earlier: string): number {
  const [y1, m1, d1] = later.split('-').map(Number);
  const [y2, m2, d2] = earlier.split('-').map(Number);
  return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000);
}

export function formatShortDate(dateStr: string, lang: Language): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatLongDate(dateStr: string, lang: Language): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatDueBadge(dateStr: string | null, today: string, lang: Language): {
  label: string;
  isWaiting: boolean;
  isToday: boolean;
} {
  const dict = t(lang);
  if (!dateStr) {
    return { label: dict.noDate, isWaiting: false, isToday: false };
  }
  const diff = diffDaysLocal(dateStr, today);
  if (diff < 0) {
    return { label: fmt(dict.daysWaiting, { n: Math.abs(diff) }), isWaiting: true, isToday: false };
  }
  if (diff === 0) {
    return { label: dict.dueToday, isWaiting: false, isToday: true };
  }
  if (diff === 1) {
    return { label: dict.dueTomorrow, isWaiting: false, isToday: false };
  }
  if (diff <= 7) {
    return { label: fmt(dict.inDays, { n: diff }), isWaiting: false, isToday: false };
  }
  return { label: formatShortDate(dateStr, lang), isWaiting: false, isToday: false };
}

export function describeSchedule(task: Task, lang: Language): string {
  const dict = t(lang);
  if (task.schedule_type === 'one_off') {
    return dict.oneOffBadge;
  }
  if (task.schedule_type === 'after_completion') {
    const n = task.after_interval || 1;
    const unit = task.after_unit || 'days';
    const unitLabel =
      lang === 'nl'
        ? unit === 'days'
          ? n === 1 ? 'dag' : 'dagen'
          : unit === 'weeks'
            ? n === 1 ? 'week' : 'weken'
            : n === 1 ? 'maand' : 'maanden'
        : unit === 'days'
          ? n === 1 ? 'day' : 'days'
          : unit === 'weeks'
            ? n === 1 ? 'week' : 'weeks'
            : n === 1 ? 'month' : 'months';
    return fmt(dict.afterCompletionLabel, { n, unit: unitLabel });
  }

  const n = task.interval_value || 1;
  switch (task.frequency) {
    case 'daily':
      return n === 1 ? dict.everyDay : fmt(dict.everyNDays, { n });
    case 'weekly': {
      // Order Mon..Sun for display
      const order = [1, 2, 3, 4, 5, 6, 0];
      const sorted = [...(task.days_of_week || [])].sort(
        (a, b) => order.indexOf(a) - order.indexOf(b)
      );
      const dayLabels =
        sorted.length > 0
          ? sorted.map((d) => dict.weekdaysShort[d]).join(', ')
          : dict.weekdaysShort[1];
      return n === 1
        ? fmt(dict.everyWeekOn, { days: dayLabels })
        : fmt(dict.everyNWeeksOn, { n, days: dayLabels });
    }
    case 'monthly': {
      const d = task.day_of_month || 1;
      return n === 1 ? fmt(dict.everyMonthOn, { d }) : fmt(dict.everyNMonthsOn, { n, d });
    }
    case 'quarterly': {
      const qm = Math.max(1, Math.min(3, task.quarter_month || 1));
      const d = task.day_of_month || 1;
      return fmt(dict.everyQuarterOn, { m: dict.quarterMonthsShort[qm - 1], d });
    }
    case 'yearly': {
      const mIdx = Math.max(1, Math.min(12, task.month_of_year || 1)) - 1;
      const d = task.day_of_month || 1;
      return fmt(dict.everyYearOn, { month: dict.months[mIdx], d });
    }
    default:
      return dict.everyDay;
  }
}

export function previewQuarterlyDates(quarterMonth: number, dayOfMonth: number, lang: Language): string {
  const year = new Date().getFullYear();
  const qm = Math.max(1, Math.min(3, quarterMonth || 1));
  const labels: string[] = [];
  for (let q = 0; q < 4; q++) {
    const m = q * 3 + qm;
    const maxD = new Date(year, m, 0).getDate();
    const d = Math.min(dayOfMonth || 1, maxD);
    const dt = new Date(year, m - 1, d);
    labels.push(
      dt.toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB', {
        day: 'numeric',
        month: 'short',
      })
    );
  }
  return labels.join(' · ');
}
