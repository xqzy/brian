import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeInitialDueDate,
  computeNextDueDate,
  getOccurrencesInRange,
  shiftDueDateAfterVacation,
  type ScheduleSpec,
} from '../src/recurrence.js';

function baseSpec(overrides: Partial<ScheduleSpec>): ScheduleSpec {
  return {
    schedule_type: 'calendar',
    frequency: 'weekly',
    interval_value: 1,
    days_of_week: [],
    day_of_month: null,
    quarter_month: null,
    month_of_year: null,
    after_interval: null,
    after_unit: null,
    next_due_date: null,
    ...overrides,
  };
}

test('daily calendar recurrence advances by interval', () => {
  const spec = baseSpec({ frequency: 'daily', interval_value: 2, next_due_date: '2026-12-19' });
  assert.equal(computeNextDueDate(spec, '2026-12-19', '2026-12-19'), '2026-12-21');
});

test('weekly calendar recurrence picks next selected weekday (including multi-day)', () => {
  // 2026-12-19 is Saturday (6). Days: Monday (1) and Thursday (4).
  const spec = baseSpec({ frequency: 'weekly', interval_value: 1, days_of_week: [1, 4] });
  assert.equal(computeInitialDueDate(spec, '2026-12-19'), '2026-12-21'); // Monday
  assert.equal(computeNextDueDate(spec, '2026-12-21', '2026-12-21'), '2026-12-24'); // Thursday
  assert.equal(computeNextDueDate(spec, '2026-12-24', '2026-12-24'), '2026-12-28'); // Next Monday
});

test('weekly bi-weekly recurrence jumps 2 weeks after last day in week', () => {
  // 2026-12-21 is Monday
  const spec = baseSpec({ frequency: 'weekly', interval_value: 2, days_of_week: [1] });
  assert.equal(computeNextDueDate(spec, '2026-12-21', '2026-12-21'), '2027-01-04');
});

test('monthly recurrence clamps day 31 safely for February and 30-day months', () => {
  const spec = baseSpec({ frequency: 'monthly', interval_value: 1, day_of_month: 31 });
  assert.equal(computeNextDueDate(spec, '2027-01-31', '2027-01-31'), '2027-02-28');
  assert.equal(computeNextDueDate(spec, '2027-02-28', '2027-02-28'), '2027-03-31');
  assert.equal(computeNextDueDate(spec, '2027-03-31', '2027-03-31'), '2027-04-30');
});

test('quarterly recurrence uses quarter_month (1..3) and day_of_month', () => {
  // 2nd month of each quarter, day 15 -> Feb 15, May 15, Aug 15, Nov 15
  const spec = baseSpec({
    frequency: 'quarterly',
    interval_value: 1,
    quarter_month: 2,
    day_of_month: 15,
  });
  assert.equal(computeInitialDueDate(spec, '2026-12-19'), '2027-02-15');
  assert.equal(computeNextDueDate(spec, '2027-02-15', '2027-02-15'), '2027-05-15');
  assert.equal(computeNextDueDate(spec, '2027-05-15', '2027-05-15'), '2027-08-15');
  assert.equal(computeNextDueDate(spec, '2027-08-15', '2027-08-15'), '2027-11-15');
  assert.equal(computeNextDueDate(spec, '2027-11-15', '2027-11-15'), '2028-02-15');
});

test('yearly recurrence advances properly across year boundary', () => {
  const spec = baseSpec({ frequency: 'yearly', month_of_year: 3, day_of_month: 21 });
  assert.equal(computeInitialDueDate(spec, '2026-12-19'), '2027-03-21');
  assert.equal(computeNextDueDate(spec, '2027-03-21', '2027-03-21'), '2028-03-21');
});

test('late completion of calendar task advances strictly past completion date', () => {
  // Due Monday Dec 14, completed late on Saturday Dec 19 -> next Monday Dec 21
  const spec = baseSpec({ frequency: 'weekly', days_of_week: [1], next_due_date: '2026-12-14' });
  assert.equal(computeNextDueDate(spec, '2026-12-19', '2026-12-14'), '2026-12-21');
});

test('early completion of calendar task advances strictly past scheduled due date', () => {
  // Due Monday Dec 21, completed early on Saturday Dec 19 -> next Monday Dec 28
  const spec = baseSpec({ frequency: 'weekly', days_of_week: [1], next_due_date: '2026-12-21' });
  assert.equal(computeNextDueDate(spec, '2026-12-19', '2026-12-21'), '2026-12-28');
});

test('after_completion recurrence calculates from actual completion date', () => {
  const spec = baseSpec({
    schedule_type: 'after_completion',
    after_interval: 10,
    after_unit: 'days',
    next_due_date: '2026-12-10',
  });
  assert.equal(computeNextDueDate(spec, '2026-12-19', '2026-12-10'), '2026-12-29');

  const weeksSpec = baseSpec({
    schedule_type: 'after_completion',
    after_interval: 2,
    after_unit: 'weeks',
  });
  assert.equal(computeNextDueDate(weeksSpec, '2026-12-19', null), '2027-01-02');
});

test('vacation mode shifts after_completion forward and gently rolls overdue calendar tasks', () => {
  const afterSpec = baseSpec({
    schedule_type: 'after_completion',
    after_interval: 7,
    after_unit: 'days',
    next_due_date: '2026-12-12',
  });
  assert.equal(shiftDueDateAfterVacation(afterSpec, '2026-12-19', 10), '2026-12-22');

  const calSpec = baseSpec({
    schedule_type: 'calendar',
    frequency: 'weekly',
    days_of_week: [1], // Monday
    next_due_date: '2026-12-14', // Overdue while away
  });
  assert.equal(shiftDueDateAfterVacation(calSpec, '2026-12-19', 7), '2026-12-21');
});

test('getOccurrencesInRange lists all weekly dates in a month', () => {
  const spec = baseSpec({
    frequency: 'weekly',
    days_of_week: [6], // Saturdays
    next_due_date: '2026-12-05',
  });
  assert.deepEqual(getOccurrencesInRange(spec, '2026-12-01', '2026-12-31'), [
    '2026-12-05',
    '2026-12-12',
    '2026-12-19',
    '2026-12-26',
  ]);
});
