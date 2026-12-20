import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getTodayDateString, addDays } from './recurrence.js';

let dbInstance: DatabaseSync | null = null;

export function getDbPath(): string {
  return process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'brian.db');
}

export function initDb(customPath?: string): DatabaseSync {
  const dbPath = customPath || getDbPath();
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#7C9473',
      avatar_emoji TEXT NOT NULL DEFAULT '🌿',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'home',
      color TEXT NOT NULL DEFAULT '#8BA682',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL,
      assigned_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
      schedule_type TEXT NOT NULL DEFAULT 'calendar',
      frequency TEXT,
      interval_value INTEGER NOT NULL DEFAULT 1,
      days_of_week TEXT NOT NULL DEFAULT '[]',
      day_of_month INTEGER,
      quarter_month INTEGER,
      month_of_year INTEGER,
      after_interval INTEGER,
      after_unit TEXT,
      next_due_date TEXT,
      last_completed_at TEXT,
      last_completed_by INTEGER REFERENCES members(id) ON DELETE SET NULL,
      is_completed INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subtasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      is_done INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
      member_name_snapshot TEXT NOT NULL DEFAULT '',
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_date TEXT NOT NULL,
      previous_due_date TEXT,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  seedInitialData(db);
  dbInstance = db;
  return db;
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    return initDb();
  }
  return dbInstance;
}

function seedInitialData(db: DatabaseSync): void {
  const memberCount = db.prepare('SELECT COUNT(*) as count FROM members').get() as { count: number };
  if (memberCount.count === 0) {
    const insertMember = db.prepare(
      'INSERT INTO members (name, color, avatar_emoji) VALUES (?, ?, ?)'
    );
    insertMember.run('Rob', '#6B8F71', '🌿');
    insertMember.run('Partner', '#C77D5E', '🌻');
  }

  const groupCount = db.prepare('SELECT COUNT(*) as count FROM groups').get() as { count: number };
  if (groupCount.count === 0) {
    const insertGroup = db.prepare(
      'INSERT INTO groups (name, icon, color, sort_order) VALUES (?, ?, ?, ?)'
    );
    insertGroup.run('Kitchen', 'utensils', '#C88A55', 0);
    insertGroup.run('Living Room', 'sofa', '#7A9678', 1);
    insertGroup.run('Bathroom', 'droplets', '#6F93A6', 2);
    insertGroup.run('Bedroom', 'bed', '#9D829E', 3);
    insertGroup.run('Garden', 'sprout', '#6E9162', 4);
    insertGroup.run('Home & Admin', 'home', '#B38867', 5);
  }

  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM settings').get() as { count: number };
  if (settingsCount.count === 0) {
    const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    insertSetting.run('vacation_mode', 'false');
    insertSetting.run('vacation_started_at', '');
    insertSetting.run('vacation_note', '');
  }

  const taskCount = db.prepare('SELECT COUNT(*) as count FROM tasks').get() as { count: number };
  if (taskCount.count === 0) {
    const today = getTodayDateString();
    const groups = db.prepare('SELECT id, name FROM groups').all() as Array<{ id: number; name: string }>;
    const groupByName = new Map(groups.map((g) => [g.name, g.id]));

    const insertTask = db.prepare(`
      INSERT INTO tasks (
        title, notes, group_id, assigned_member_id, schedule_type,
        frequency, interval_value, days_of_week, day_of_month, quarter_month, month_of_year,
        after_interval, after_unit, next_due_date
      ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertSubtask = db.prepare(
      'INSERT INTO subtasks (task_id, title, is_done, sort_order) VALUES (?, ?, 0, ?)'
    );

    // 1. Daily kitchen task
    insertTask.run(
      'Wipe kitchen counters & table',
      'Use warm water and natural soap after dinner.',
      groupByName.get('Kitchen') ?? null,
      'calendar',
      'daily',
      1,
      '[]',
      null,
      null,
      null,
      null,
      null,
      today
    );

    // 2. Weekly living room task
    const t2 = insertTask.run(
      'Vacuum living room & rugs',
      '',
      groupByName.get('Living Room') ?? null,
      'calendar',
      'weekly',
      1,
      '[6]',
      null,
      null,
      null,
      null,
      null,
      today
    );
    insertSubtask.run(t2.lastInsertRowid, 'Clear coffee table & cushions', 0);
    insertSubtask.run(t2.lastInsertRowid, 'Vacuum under sofa', 1);

    // 3. After-completion bathroom task
    insertTask.run(
      'Clean bathroom & mirrors',
      'Every 7 days after last done.',
      groupByName.get('Bathroom') ?? null,
      'after_completion',
      null,
      1,
      '[]',
      null,
      null,
      null,
      7,
      'days',
      addDays(today, 2)
    );

    // 4. Monthly bedroom task
    insertTask.run(
      'Refresh bed linens & air duvet',
      'Hang duvet outside when weather permits.',
      groupByName.get('Bedroom') ?? null,
      'after_completion',
      null,
      1,
      '[]',
      null,
      null,
      null,
      2,
      'weeks',
      addDays(today, 4)
    );

    // 5. Quarterly maintenance task with subtasks
    const t5 = insertTask.run(
      'Descale coffee maker & kettle',
      'Use organic citric acid solution.',
      groupByName.get('Kitchen') ?? null,
      'calendar',
      'quarterly',
      1,
      '[]',
      1,
      1,
      null,
      null,
      null,
      addDays(today, 10)
    );
    insertSubtask.run(t5.lastInsertRowid, 'Run descaling cycle on coffee maker', 0);
    insertSubtask.run(t5.lastInsertRowid, 'Boil & rinse kettle twice', 1);
    insertSubtask.run(t5.lastInsertRowid, 'Replace water filter if needed', 2);

    // 6. Yearly garden/home task
    insertTask.run(
      'Clean rain gutters & check drainage',
      'Best done after autumn leaves have fallen.',
      groupByName.get('Garden') ?? null,
      'calendar',
      'yearly',
      1,
      '[]',
      15,
      null,
      11,
      null,
      null,
      addDays(today, 25)
    );
  }
}
