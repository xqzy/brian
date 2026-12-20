import { Router } from 'express';
import { getDb } from '../db.js';
import {
  computeInitialDueDate,
  computeNextDueDate,
  getOccurrencesInRange,
  getTodayDateString,
  type ScheduleSpec,
} from '../recurrence.js';
import type { CreateTaskInput, Subtask, Task } from '../../../shared/types.js';

export const tasksRouter = Router();

interface RawTaskRow {
  id: number;
  title: string;
  notes: string;
  group_id: number | null;
  assigned_member_id: number | null;
  schedule_type: Task['schedule_type'];
  frequency: Task['frequency'];
  interval_value: number;
  days_of_week: string;
  day_of_month: number | null;
  quarter_month: number | null;
  month_of_year: number | null;
  after_interval: number | null;
  after_unit: Task['after_unit'];
  next_due_date: string | null;
  last_completed_at: string | null;
  last_completed_by: number | null;
  is_completed: number;
  is_active: number;
  created_at: string;
}

interface RawSubtaskRow {
  id: number;
  task_id: number;
  title: string;
  is_done: number;
  sort_order: number;
}

export function hydrateTask(row: RawTaskRow, subtasks: RawSubtaskRow[]): Task {
  let days: number[] = [];
  try {
    const parsed = JSON.parse(row.days_of_week || '[]');
    if (Array.isArray(parsed)) days = parsed.map(Number).filter((n) => n >= 0 && n <= 6);
  } catch {
    days = [];
  }

  return {
    ...row,
    days_of_week: days,
    is_completed: Boolean(row.is_completed),
    is_active: Boolean(row.is_active),
    subtasks: subtasks.map((s) => ({
      id: s.id,
      task_id: s.task_id,
      title: s.title,
      is_done: Boolean(s.is_done),
      sort_order: s.sort_order,
    })),
  };
}

export function loadAllTasks(includeCompletedOneOff = false): Task[] {
  const db = getDb();
  const where = includeCompletedOneOff
    ? 'WHERE is_active = 1'
    : 'WHERE is_active = 1 AND is_completed = 0';

  const rows = db
    .prepare(`SELECT * FROM tasks ${where} ORDER BY CASE WHEN next_due_date IS NULL THEN 1 ELSE 0 END, next_due_date ASC, id ASC`)
    .all() as unknown as RawTaskRow[];

  const subRows = db
    .prepare('SELECT * FROM subtasks ORDER BY sort_order ASC, id ASC')
    .all() as unknown as RawSubtaskRow[];

  const subsByTask = new Map<number, RawSubtaskRow[]>();
  for (const s of subRows) {
    const list = subsByTask.get(s.task_id) ?? [];
    list.push(s);
    subsByTask.set(s.task_id, list);
  }

  return rows.map((r) => hydrateTask(r, subsByTask.get(r.id) ?? []));
}

export function loadTaskById(id: number): Task | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as unknown as RawTaskRow | undefined;
  if (!row) return null;
  const subs = db
    .prepare('SELECT * FROM subtasks WHERE task_id = ? ORDER BY sort_order ASC, id ASC')
    .all(id) as unknown as RawSubtaskRow[];
  return hydrateTask(row, subs);
}

tasksRouter.get('/', (req, res) => {
  const includeCompleted = req.query.includeCompleted === 'true';
  res.json(loadAllTasks(includeCompleted));
});

tasksRouter.get('/calendar', (req, res) => {
  const start = String(req.query.start || '');
  const end = String(req.query.end || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    res.status(400).json({ error: 'start and end query params (YYYY-MM-DD) are required' });
    return;
  }

  const tasks = loadAllTasks(false);
  const events: Array<{ date: string; task: Task; isNextDue: boolean }> = [];
  for (const task of tasks) {
    const dates = getOccurrencesInRange(task, start, end);
    for (const date of dates) {
      events.push({
        date,
        task,
        isNextDue: date === task.next_due_date,
      });
    }
  }
  res.json(events);
});

tasksRouter.post('/', (req, res) => {
  const input = (req.body ?? {}) as CreateTaskInput;
  if (!input.title || typeof input.title !== 'string' || !input.title.trim()) {
    res.status(400).json({ error: 'Task title is required' });
    return;
  }

  const today = getTodayDateString();
  const scheduleType = input.schedule_type || 'calendar';
  const daysOfWeek = Array.isArray(input.days_of_week)
    ? [...new Set(input.days_of_week.map(Number).filter((d) => d >= 0 && d <= 6))].sort()
    : [];

  const spec: ScheduleSpec = {
    schedule_type: scheduleType,
    frequency: scheduleType === 'calendar' ? input.frequency || 'weekly' : null,
    interval_value: Math.max(1, Number(input.interval_value) || 1),
    days_of_week: daysOfWeek,
    day_of_month: input.day_of_month ? Math.max(1, Math.min(31, Number(input.day_of_month))) : null,
    quarter_month: input.quarter_month ? Math.max(1, Math.min(3, Number(input.quarter_month))) : null,
    month_of_year: input.month_of_year ? Math.max(1, Math.min(12, Number(input.month_of_year))) : null,
    after_interval: scheduleType === 'after_completion' ? Math.max(1, Number(input.after_interval) || 7) : null,
    after_unit: scheduleType === 'after_completion' ? input.after_unit || 'days' : null,
    next_due_date: input.next_due_date || null,
  };

  const nextDue = computeInitialDueDate(spec, today);
  const db = getDb();

  const result = db
    .prepare(
      `INSERT INTO tasks (
        title, notes, group_id, assigned_member_id, schedule_type,
        frequency, interval_value, days_of_week, day_of_month, quarter_month, month_of_year,
        after_interval, after_unit, next_due_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.title.trim(),
      (input.notes || '').trim(),
      input.group_id ?? null,
      input.assigned_member_id ?? null,
      spec.schedule_type,
      spec.frequency,
      spec.interval_value,
      JSON.stringify(spec.days_of_week),
      spec.day_of_month,
      spec.quarter_month,
      spec.month_of_year,
      spec.after_interval,
      spec.after_unit,
      nextDue
    );

  const taskId = Number(result.lastInsertRowid);

  if (Array.isArray(input.subtasks) && input.subtasks.length > 0) {
    const insertSub = db.prepare(
      'INSERT INTO subtasks (task_id, title, is_done, sort_order) VALUES (?, ?, ?, ?)'
    );
    input.subtasks.forEach((st, idx) => {
      if (st.title && st.title.trim()) {
        insertSub.run(taskId, st.title.trim(), st.is_done ? 1 : 0, idx);
      }
    });
  }

  const created = loadTaskById(taskId);
  res.status(201).json(created);
});

tasksRouter.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = loadTaskById(id);
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const input = (req.body ?? {}) as Partial<CreateTaskInput> & { is_completed?: boolean };
  const today = getTodayDateString();
  const scheduleType = input.schedule_type ?? existing.schedule_type;
  const daysOfWeek =
    input.days_of_week !== undefined
      ? [...new Set(input.days_of_week.map(Number).filter((d) => d >= 0 && d <= 6))].sort()
      : existing.days_of_week;

  const spec: ScheduleSpec = {
    schedule_type: scheduleType,
    frequency: scheduleType === 'calendar' ? (input.frequency ?? existing.frequency ?? 'weekly') : null,
    interval_value: Math.max(1, Number(input.interval_value ?? existing.interval_value) || 1),
    days_of_week: daysOfWeek,
    day_of_month:
      input.day_of_month !== undefined
        ? input.day_of_month
          ? Math.max(1, Math.min(31, Number(input.day_of_month)))
          : null
        : existing.day_of_month,
    quarter_month:
      input.quarter_month !== undefined
        ? input.quarter_month
          ? Math.max(1, Math.min(3, Number(input.quarter_month)))
          : null
        : existing.quarter_month,
    month_of_year:
      input.month_of_year !== undefined
        ? input.month_of_year
          ? Math.max(1, Math.min(12, Number(input.month_of_year)))
          : null
        : existing.month_of_year,
    after_interval:
      scheduleType === 'after_completion'
        ? Math.max(1, Number(input.after_interval ?? existing.after_interval) || 7)
        : null,
    after_unit:
      scheduleType === 'after_completion'
        ? (input.after_unit ?? existing.after_unit ?? 'days')
        : null,
    next_due_date:
      input.next_due_date !== undefined ? input.next_due_date : existing.next_due_date,
  };

  // Recompute due date if schedule changed and caller didn't explicitly supply a due date
  const scheduleChanged =
    input.schedule_type !== undefined ||
    input.frequency !== undefined ||
    input.days_of_week !== undefined ||
    input.day_of_month !== undefined ||
    input.quarter_month !== undefined ||
    input.month_of_year !== undefined;

  const nextDue =
    input.next_due_date !== undefined
      ? input.next_due_date
      : scheduleChanged
        ? computeInitialDueDate({ ...spec, next_due_date: null }, today)
        : existing.next_due_date;

  const db = getDb();
  db.prepare(
    `UPDATE tasks SET
      title = ?,
      notes = ?,
      group_id = ?,
      assigned_member_id = ?,
      schedule_type = ?,
      frequency = ?,
      interval_value = ?,
      days_of_week = ?,
      day_of_month = ?,
      quarter_month = ?,
      month_of_year = ?,
      after_interval = ?,
      after_unit = ?,
      next_due_date = ?,
      is_completed = ?
    WHERE id = ?`
  ).run(
    typeof input.title === 'string' && input.title.trim() ? input.title.trim() : existing.title,
    typeof input.notes === 'string' ? input.notes.trim() : existing.notes,
    input.group_id !== undefined ? input.group_id : existing.group_id,
    input.assigned_member_id !== undefined ? input.assigned_member_id : existing.assigned_member_id,
    spec.schedule_type,
    spec.frequency,
    spec.interval_value,
    JSON.stringify(spec.days_of_week),
    spec.day_of_month,
    spec.quarter_month,
    spec.month_of_year,
    spec.after_interval,
    spec.after_unit,
    nextDue,
    input.is_completed !== undefined ? (input.is_completed ? 1 : 0) : existing.is_completed ? 1 : 0,
    id
  );

  if (Array.isArray(input.subtasks)) {
    db.prepare('DELETE FROM subtasks WHERE task_id = ?').run(id);
    const insertSub = db.prepare(
      'INSERT INTO subtasks (task_id, title, is_done, sort_order) VALUES (?, ?, ?, ?)'
    );
    input.subtasks.forEach((st, idx) => {
      if (st.title && st.title.trim()) {
        insertSub.run(id, st.title.trim(), st.is_done ? 1 : 0, idx);
      }
    });
  }

  res.json(loadTaskById(id));
});

tasksRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json({ deleted: true });
});

// Mark task as completed by a specific member
tasksRouter.post('/:id/complete', (req, res) => {
  const id = Number(req.params.id);
  const task = loadTaskById(id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const { member_id, completed_date, notes } = req.body ?? {};
  const db = getDb();

  const member = member_id
    ? (db.prepare('SELECT id, name FROM members WHERE id = ?').get(Number(member_id)) as
        | { id: number; name: string }
        | undefined)
    : undefined;

  const doneDate =
    typeof completed_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(completed_date)
      ? completed_date
      : getTodayDateString();
  const nowIso = new Date().toISOString();

  db.prepare(
    `INSERT INTO completions (task_id, member_id, member_name_snapshot, completed_at, completed_date, previous_due_date, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    member?.id ?? null,
    member?.name ?? 'Unknown',
    nowIso,
    doneDate,
    task.next_due_date,
    typeof notes === 'string' ? notes.trim() : ''
  );

  if (task.schedule_type === 'one_off') {
    db.prepare(
      'UPDATE tasks SET is_completed = 1, last_completed_at = ?, last_completed_by = ? WHERE id = ?'
    ).run(nowIso, member?.id ?? null, id);
  } else {
    const nextDue = computeNextDueDate(task, doneDate, task.next_due_date);
    db.prepare(
      'UPDATE tasks SET next_due_date = ?, last_completed_at = ?, last_completed_by = ? WHERE id = ?'
    ).run(nextDue, nowIso, member?.id ?? null, id);
    // Reset subtasks for next cycle
    db.prepare('UPDATE subtasks SET is_done = 0 WHERE task_id = ?').run(id);
  }

  res.json(loadTaskById(id));
});

// Skip current occurrence (periodic tasks only)
tasksRouter.post('/:id/skip', (req, res) => {
  const id = Number(req.params.id);
  const task = loadTaskById(id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  if (task.schedule_type === 'one_off') {
    res.status(400).json({ error: 'One-off tasks cannot be skipped' });
    return;
  }

  const today = getTodayDateString();
  const nextDue = computeNextDueDate(task, today, task.next_due_date);
  const db = getDb();
  db.prepare('UPDATE tasks SET next_due_date = ? WHERE id = ?').run(nextDue, id);
  db.prepare('UPDATE subtasks SET is_done = 0 WHERE task_id = ?').run(id);

  res.json(loadTaskById(id));
});

// Snooze / defer due date to a specific date
tasksRouter.post('/:id/snooze', (req, res) => {
  const id = Number(req.params.id);
  const { date } = req.body ?? {};
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required' });
    return;
  }
  const task = loadTaskById(id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  const db = getDb();
  db.prepare('UPDATE tasks SET next_due_date = ? WHERE id = ?').run(date, id);
  res.json(loadTaskById(id));
});

// Toggle a single subtask
tasksRouter.patch('/:taskId/subtasks/:subtaskId', (req, res) => {
  const taskId = Number(req.params.taskId);
  const subtaskId = Number(req.params.subtaskId);
  const { is_done, title } = req.body ?? {};
  const db = getDb();

  const sub = db
    .prepare('SELECT * FROM subtasks WHERE id = ? AND task_id = ?')
    .get(subtaskId, taskId) as unknown as RawSubtaskRow | undefined;

  if (!sub) {
    res.status(404).json({ error: 'Subtask not found' });
    return;
  }

  const nextDone = is_done !== undefined ? (is_done ? 1 : 0) : sub.is_done;
  const nextTitle = typeof title === 'string' && title.trim() ? title.trim() : sub.title;

  db.prepare('UPDATE subtasks SET is_done = ?, title = ? WHERE id = ?').run(
    nextDone,
    nextTitle,
    subtaskId
  );

  const updated: Subtask = {
    id: sub.id,
    task_id: sub.task_id,
    title: nextTitle,
    is_done: Boolean(nextDone),
    sort_order: sub.sort_order,
  };
  res.json(updated);
});
