import { Router } from 'express';
import { getDb } from '../db.js';
import type { Group } from '../../../shared/types.js';

export const groupsRouter = Router();

groupsRouter.get('/', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM groups ORDER BY sort_order ASC, id ASC')
    .all() as unknown as Group[];
  res.json(rows);
});

groupsRouter.post('/', (req, res) => {
  const { name, icon, color } = req.body ?? {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Group name is required' });
    return;
  }
  const db = getDb();
  const maxOrder = (
    db.prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM groups').get() as { m: number }
  ).m;

  const result = db
    .prepare('INSERT INTO groups (name, icon, color, sort_order) VALUES (?, ?, ?, ?)')
    .run(name.trim(), icon || 'home', color || '#7A9678', maxOrder + 1);

  const created = db
    .prepare('SELECT * FROM groups WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as Group;
  res.status(201).json(created);
});

groupsRouter.put('/reorder', (req, res) => {
  const { orderedIds } = req.body ?? {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ error: 'orderedIds array is required' });
    return;
  }
  const db = getDb();
  const stmt = db.prepare('UPDATE groups SET sort_order = ? WHERE id = ?');
  orderedIds.forEach((id: number, idx: number) => {
    stmt.run(idx, Number(id));
  });
  const rows = db
    .prepare('SELECT * FROM groups ORDER BY sort_order ASC, id ASC')
    .all() as unknown as Group[];
  res.json(rows);
});

groupsRouter.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, icon, color, sort_order } = req.body ?? {};
  const db = getDb();
  const existing = db.prepare('SELECT * FROM groups WHERE id = ?').get(id) as unknown as Group | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Group not found' });
    return;
  }

  db.prepare('UPDATE groups SET name = ?, icon = ?, color = ?, sort_order = ? WHERE id = ?').run(
    typeof name === 'string' && name.trim() ? name.trim() : existing.name,
    typeof icon === 'string' && icon.trim() ? icon.trim() : existing.icon,
    typeof color === 'string' && color.trim() ? color.trim() : existing.color,
    typeof sort_order === 'number' ? sort_order : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM groups WHERE id = ?').get(id) as unknown as Group;
  res.json(updated);
});

groupsRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const result = db.prepare('DELETE FROM groups WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Group not found' });
    return;
  }
  res.json({ deleted: true });
});
