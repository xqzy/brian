import { Router } from 'express';
import { getDb } from '../db.js';
import type { CompletionLog } from '../../../shared/types.js';

export const historyRouter = Router();

historyRouter.get('/', (req, res) => {
  const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 100));
  const memberId = req.query.memberId ? Number(req.query.memberId) : null;
  const groupId = req.query.groupId ? Number(req.query.groupId) : null;

  const conditions: string[] = [];
  const params: Array<number | string> = [];

  if (memberId) {
    conditions.push('c.member_id = ?');
    params.push(memberId);
  }
  if (groupId) {
    conditions.push('t.group_id = ?');
    params.push(groupId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit);

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        c.id,
        c.task_id,
        t.title AS task_title,
        t.group_id,
        g.name AS group_name,
        c.member_id,
        COALESCE(m.name, c.member_name_snapshot, 'Unknown') AS member_name,
        COALESCE(m.color, '#7C9473') AS member_color,
        COALESCE(m.avatar_emoji, '🌿') AS member_emoji,
        c.completed_at,
        c.completed_date,
        c.previous_due_date,
        c.notes
      FROM completions c
      JOIN tasks t ON t.id = c.task_id
      LEFT JOIN groups g ON g.id = t.group_id
      LEFT JOIN members m ON m.id = c.member_id
      ${whereClause}
      ORDER BY c.completed_at DESC, c.id DESC
      LIMIT ?`
    )
    .all(...params) as unknown as CompletionLog[];

  res.json(rows);
});

historyRouter.get('/summary', (req, res) => {
  const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
  const db = getDb();

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;

  const byMember = db
    .prepare(
      `SELECT
        m.id,
        m.name,
        m.color,
        m.avatar_emoji,
        COUNT(c.id) AS count
      FROM members m
      LEFT JOIN completions c ON c.member_id = m.id AND c.completed_date >= ?
      GROUP BY m.id
      ORDER BY count DESC, m.id ASC`
    )
    .all(cutoffStr);

  const byGroup = db
    .prepare(
      `SELECT
        g.id,
        g.name,
        g.color,
        COUNT(c.id) AS count
      FROM groups g
      LEFT JOIN tasks t ON t.group_id = g.id
      LEFT JOIN completions c ON c.task_id = t.id AND c.completed_date >= ?
      GROUP BY g.id
      ORDER BY count DESC, g.sort_order ASC`
    )
    .all(cutoffStr);

  res.json({ days, byMember, byGroup });
});

// Undo a completion entry (restores previous_due_date or uncompletes one-off task if it was the latest completion)
historyRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();

  const row = db
    .prepare('SELECT * FROM completions WHERE id = ?')
    .get(id) as
    | {
        id: number;
        task_id: number;
        previous_due_date: string | null;
      }
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Completion record not found' });
    return;
  }

  const latestForTask = db
    .prepare('SELECT id FROM completions WHERE task_id = ? ORDER BY id DESC LIMIT 1')
    .get(row.task_id) as { id: number } | undefined;

  db.prepare('DELETE FROM completions WHERE id = ?').run(id);

  if (latestForTask && latestForTask.id === id) {
    const prevLatest = db
      .prepare('SELECT completed_at, member_id FROM completions WHERE task_id = ? ORDER BY id DESC LIMIT 1')
      .get(row.task_id) as { completed_at: string; member_id: number | null } | undefined;

    db.prepare(
      `UPDATE tasks
       SET next_due_date = COALESCE(?, next_due_date),
           is_completed = 0,
           last_completed_at = ?,
           last_completed_by = ?
       WHERE id = ?`
    ).run(
      row.previous_due_date,
      prevLatest?.completed_at ?? null,
      prevLatest?.member_id ?? null,
      row.task_id
    );
  }

  res.json({ undone: true });
});
