import { Router } from 'express';
import { getDb } from '../db.js';
import { diffDays, getTodayDateString, shiftDueDateAfterVacation } from '../recurrence.js';
import { loadAllTasks } from './tasks.js';
import type { AppSettings } from '../../../shared/types.js';

export const settingsRouter = Router();

function readSettings(): AppSettings {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM settings').all() as Array<{
    key: string;
    value: string;
  }>;
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    vacation_mode: map.get('vacation_mode') === 'true',
    vacation_started_at: map.get('vacation_started_at') || null,
    vacation_note: map.get('vacation_note') || '',
  };
}

settingsRouter.get('/', (_req, res) => {
  res.json(readSettings());
});

settingsRouter.put('/vacation', (req, res) => {
  const { enabled, note, shift_due_dates } = req.body ?? {};
  const db = getDb();
  const current = readSettings();
  const today = getTodayDateString();
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );

  let shiftedCount = 0;

  if (enabled) {
    upsert.run('vacation_mode', 'true');
    if (!current.vacation_mode || !current.vacation_started_at) {
      upsert.run('vacation_started_at', today);
    }
    if (typeof note === 'string') {
      upsert.run('vacation_note', note.trim());
    }
  } else {
    const startedAt = current.vacation_started_at;
    const daysAway = startedAt ? Math.max(0, diffDays(today, startedAt)) : 0;

    if (shift_due_dates && daysAway > 0) {
      const tasks = loadAllTasks(false);
      const updateStmt = db.prepare('UPDATE tasks SET next_due_date = ? WHERE id = ?');
      for (const task of tasks) {
        const nextDue = shiftDueDateAfterVacation(task, today, daysAway);
        if (nextDue && nextDue !== task.next_due_date) {
          updateStmt.run(nextDue, task.id);
          shiftedCount++;
        }
      }
    }

    upsert.run('vacation_mode', 'false');
    upsert.run('vacation_started_at', '');
    upsert.run('vacation_note', '');
  }

  res.json({
    settings: readSettings(),
    shiftedCount,
  });
});
