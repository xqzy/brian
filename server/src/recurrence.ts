import type { AfterUnit, CalendarFrequency, ScheduleType } from '../../shared/types.js';

export interface ScheduleSpec {
  schedule_type: ScheduleType;
  frequency: CalendarFrequency | null;
  interval_value: number;
  days_of_week: number[];
  day_of_month: number | null;
  quarter_month: number | null;
  month_of_year: number | null;
  after_interval: number | null;
  after_unit: AfterUnit | null;
  next_due_date: string | null;
}

export function getTodayDateString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDate(dateStr: string): { y: number; m: number; d: number } {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { y, m, d };
}

export function formatDate(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function clampedDate(year: number, month: number, day: number): string {
  // Handle month overflow/underflow cleanly
  const totalMonths = year * 12 + (month - 1);
  const normYear = Math.floor(totalMonths / 12);
  const normMonth = ((totalMonths % 12) + 12) % 12 + 1;
  const maxDay = daysInMonth(normYear, normMonth);
  const clamped = Math.max(1, Math.min(day, maxDay));
  return formatDate(normYear, normMonth, clamped);
}

export function addDays(dateStr: string, days: number): string {
  const { y, m, d } = parseDate(dateStr);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function diffDays(later: string, earlier: string): number {
  const a = parseDate(later);
  const b = parseDate(earlier);
  const msA = Date.UTC(a.y, a.m - 1, a.d);
  const msB = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((msA - msB) / 86400000);
}

export function getDayOfWeek(dateStr: string): number {
  const { y, m, d } = parseDate(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
}

export function addAfterInterval(dateStr: string, interval: number, unit: AfterUnit): string {
  const safeInterval = Math.max(1, Math.floor(interval || 1));
  if (unit === 'days') {
    return addDays(dateStr, safeInterval);
  }
  if (unit === 'weeks') {
    return addDays(dateStr, safeInterval * 7);
  }
  // months
  const { y, m, d } = parseDate(dateStr);
  return clampedDate(y, m + safeInterval, d);
}

// Convert JS weekday (0=Sun..6=Sat) to Monday-first index (0=Mon..6=Sun)
function mondayIndex(dow: number): number {
  return (dow + 6) % 7;
}

export function computeInitialDueDate(spec: ScheduleSpec, today: string): string | null {
  if (spec.schedule_type === 'one_off') {
    return spec.next_due_date || null;
  }

  if (spec.schedule_type === 'after_completion') {
    return spec.next_due_date || today;
  }

  // Calendar schedule
  if (spec.next_due_date) {
    return spec.next_due_date;
  }

  return findCalendarOccurrenceOnOrAfter(spec, today);
}

export function findCalendarOccurrenceOnOrAfter(spec: ScheduleSpec, fromDate: string): string {
  const freq = spec.frequency || 'weekly';
  const { y, m, d } = parseDate(fromDate);

  if (freq === 'daily') {
    return fromDate;
  }

  if (freq === 'weekly') {
    const validDays = spec.days_of_week && spec.days_of_week.length > 0
      ? [...new Set(spec.days_of_week)]
      : [getDayOfWeek(fromDate)];
    for (let offset = 0; offset < 7; offset++) {
      const cand = addDays(fromDate, offset);
      if (validDays.includes(getDayOfWeek(cand))) {
        return cand;
      }
    }
    return fromDate;
  }

  if (freq === 'monthly') {
    const targetDay = spec.day_of_month || d;
    const thisMonth = clampedDate(y, m, targetDay);
    if (thisMonth >= fromDate) {
      return thisMonth;
    }
    return clampedDate(y, m + 1, targetDay);
  }

  if (freq === 'quarterly') {
    const qm = Math.max(1, Math.min(3, spec.quarter_month || 1));
    const targetDay = spec.day_of_month || 1;
    for (let yearOffset = 0; yearOffset <= 1; yearOffset++) {
      for (let q = 0; q < 4; q++) {
        const month = q * 3 + qm;
        const cand = clampedDate(y + yearOffset, month, targetDay);
        if (cand >= fromDate) {
          return cand;
        }
      }
    }
    return fromDate;
  }

  // yearly
  const targetMonth = Math.max(1, Math.min(12, spec.month_of_year || m));
  const targetDay = spec.day_of_month || d;
  const thisYear = clampedDate(y, targetMonth, targetDay);
  if (thisYear >= fromDate) {
    return thisYear;
  }
  return clampedDate(y + 1, targetMonth, targetDay);
}

export function computeNextDueDate(
  spec: ScheduleSpec,
  referenceDate: string,
  previousDueDate: string | null = spec.next_due_date
): string | null {
  if (spec.schedule_type === 'one_off') {
    return null;
  }

  if (spec.schedule_type === 'after_completion') {
    const interval = Math.max(1, spec.after_interval || 1);
    const unit: AfterUnit = spec.after_unit || 'days';
    return addAfterInterval(referenceDate, interval, unit);
  }

  // Calendar schedule
  const freq = spec.frequency || 'weekly';
  const interval = Math.max(1, spec.interval_value || 1);
  // If completed early (referenceDate < previousDueDate), advance past previousDueDate.
  // If completed late (referenceDate >= previousDueDate), advance past referenceDate.
  const anchor = previousDueDate && previousDueDate > referenceDate
    ? previousDueDate
    : referenceDate;

  if (freq === 'daily') {
    return addDays(anchor, interval);
  }

  if (freq === 'weekly') {
    const validDays = spec.days_of_week && spec.days_of_week.length > 0
      ? [...new Set(spec.days_of_week)]
      : [getDayOfWeek(anchor)];

    if (interval === 1) {
      for (let offset = 1; offset <= 7; offset++) {
        const cand = addDays(anchor, offset);
        if (validDays.includes(getDayOfWeek(cand))) {
          return cand;
        }
      }
      return addDays(anchor, 7);
    }

    // Multi-week interval: check if another chosen day exists later in the same Mon-Sun week
    const anchorMonIdx = mondayIndex(getDayOfWeek(anchor));
    const sortedMonDays = [...validDays].sort((a, b) => mondayIndex(a) - mondayIndex(b));
    for (const dow of sortedMonDays) {
      const idx = mondayIndex(dow);
      if (idx > anchorMonIdx) {
        return addDays(anchor, idx - anchorMonIdx);
      }
    }
    // Otherwise jump to start of current week + interval weeks, then pick earliest chosen weekday
    const mondayOfAnchorWeek = addDays(anchor, -anchorMonIdx);
    const targetMonday = addDays(mondayOfAnchorWeek, interval * 7);
    return addDays(targetMonday, mondayIndex(sortedMonDays[0]));
  }

  if (freq === 'monthly') {
    const { y, m, d } = parseDate(anchor);
    const targetDay = spec.day_of_month || (previousDueDate ? parseDate(previousDueDate).d : d);
    if (interval === 1) {
      const thisMonth = clampedDate(y, m, targetDay);
      if (thisMonth > anchor) {
        return thisMonth;
      }
      return clampedDate(y, m + 1, targetDay);
    }

    const base = previousDueDate ? parseDate(previousDueDate) : { y, m, d };
    let step = 1;
    while (step < 120) {
      const cand = clampedDate(base.y, base.m + step * interval, targetDay);
      if (cand > anchor) return cand;
      step++;
    }
    return clampedDate(y, m + interval, targetDay);
  }

  if (freq === 'quarterly') {
    const { y, m } = parseDate(anchor);
    const qm = Math.max(1, Math.min(3, spec.quarter_month || 1));
    const targetDay = spec.day_of_month || 1;

    if (interval === 1) {
      for (let yearOffset = 0; yearOffset <= 1; yearOffset++) {
        for (let q = 0; q < 4; q++) {
          const month = q * 3 + qm;
          const cand = clampedDate(y + yearOffset, month, targetDay);
          if (cand > anchor) {
            return cand;
          }
        }
      }
    }

    const base = previousDueDate ? parseDate(previousDueDate) : { y, m, d: targetDay };
    let step = 1;
    while (step < 80) {
      const cand = clampedDate(base.y, base.m + step * interval * 3, targetDay);
      if (cand > anchor) return cand;
      step++;
    }
    return clampedDate(y, m + interval * 3, targetDay);
  }

  // yearly
  const { y, m, d } = parseDate(anchor);
  const targetMonth = Math.max(1, Math.min(12, spec.month_of_year || m));
  const targetDay = spec.day_of_month || d;
  if (interval === 1) {
    const thisYear = clampedDate(y, targetMonth, targetDay);
    if (thisYear > anchor) {
      return thisYear;
    }
    return clampedDate(y + 1, targetMonth, targetDay);
  }

  const baseYear = previousDueDate ? parseDate(previousDueDate).y : y;
  let step = 1;
  while (step < 50) {
    const cand = clampedDate(baseYear + step * interval, targetMonth, targetDay);
    if (cand > anchor) return cand;
    step++;
  }
  return clampedDate(y + interval, targetMonth, targetDay);
}

/**
 * Generates planned occurrence dates for a task inside [rangeStart, rangeEnd]
 * (for the monthly calendar view).
 */
export function getOccurrencesInRange(
  spec: ScheduleSpec,
  rangeStart: string,
  rangeEnd: string,
  maxOccurrences = 62
): string[] {
  if (!spec.next_due_date) return [];
  const results: string[] = [];

  if (spec.schedule_type === 'one_off') {
    if (spec.next_due_date >= rangeStart && spec.next_due_date <= rangeEnd) {
      results.push(spec.next_due_date);
    }
    return results;
  }

  let cursor: string | null = spec.next_due_date;
  let guard = 0;

  while (cursor && cursor <= rangeEnd && guard < 400 && results.length < maxOccurrences) {
    if (cursor >= rangeStart) {
      results.push(cursor);
    }
    const next = computeNextDueDate(spec, cursor, cursor);
    if (!next || next <= cursor) break;
    cursor = next;
    guard++;
  }

  return results;
}

/**
 * Computes the gently shifted due date when returning from vacation.
 */
export function shiftDueDateAfterVacation(
  spec: ScheduleSpec,
  today: string,
  daysAway: number
): string | null {
  if (!spec.next_due_date) return null;
  if (daysAway <= 0) return spec.next_due_date;

  if (spec.schedule_type === 'calendar') {
    // If the task became due while away (before today), gently bring it to the
    // next scheduled occurrence on or after today. If it's still in the future, keep it.
    if (spec.next_due_date < today) {
      return findCalendarOccurrenceOnOrAfter(spec, today);
    }
    return spec.next_due_date;
  }

  // For after_completion and one_off tasks, shift forward by daysAway
  return addDays(spec.next_due_date, daysAway);
}
