import { Router } from 'express';
import { getDb } from '../db.js';
import type { Member } from '../../../shared/types.js';

export const membersRouter = Router();

membersRouter.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM members ORDER BY id ASC').all() as unknown as Member[];
  res.json(rows);
});

membersRouter.post('/', (req, res) => {
  const { name, color, avatar_emoji } = req.body ?? {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Member name is required' });
    return;
  }
  const db = getDb();
  const result = db
    .prepare('INSERT INTO members (name, color, avatar_emoji) VALUES (?, ?, ?)')
    .run(name.trim(), color || '#7C9473', avatar_emoji || '🌿');

  const created = db
    .prepare('SELECT * FROM members WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as Member;
  res.status(201).json(created);
});

membersRouter.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, color, avatar_emoji } = req.body ?? {};
  const db = getDb();
  const existing = db.prepare('SELECT * FROM members WHERE id = ?').get(id) as unknown as Member | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }

  db.prepare('UPDATE members SET name = ?, color = ?, avatar_emoji = ? WHERE id = ?').run(
    typeof name === 'string' && name.trim() ? name.trim() : existing.name,
    typeof color === 'string' && color.trim() ? color.trim() : existing.color,
    typeof avatar_emoji === 'string' && avatar_emoji.trim() ? avatar_emoji.trim() : existing.avatar_emoji,
    id
  );

  const updated = db.prepare('SELECT * FROM members WHERE id = ?').get(id) as unknown as Member;
  res.json(updated);
});

membersRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const count = (db.prepare('SELECT COUNT(*) as c FROM members').get() as { c: number }).c;
  if (count <= 1) {
    res.status(400).json({ error: 'At least one household member must remain' });
    return;
  }
  const result = db.prepare('DELETE FROM members WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }
  res.json({ deleted: true });
});
