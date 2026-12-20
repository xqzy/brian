import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { initDb } from './db.js';
import { membersRouter } from './routes/members.js';
import { groupsRouter } from './routes/groups.js';
import { tasksRouter } from './routes/tasks.js';
import { historyRouter } from './routes/history.js';
import { settingsRouter } from './routes/settings.js';
import { getTodayDateString } from './recurrence.js';

export function createApp() {
  initDb();
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health & server info
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'Brian',
      today: getTodayDateString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  });

  app.use('/api/members', membersRouter);
  app.use('/api/groups', groupsRouter);
  app.use('/api/tasks', tasksRouter);
  app.use('/api/history', historyRouter);
  app.use('/api/settings', settingsRouter);

  // Serve built React frontend in production / Docker
  const candidateClientDirs = [
    path.resolve(process.cwd(), 'dist', 'client'),
    path.resolve(import.meta.dirname, '..', '..', '..', 'client'),
  ];
  const clientDir = candidateClientDirs.find((dir) => fs.existsSync(path.join(dir, 'index.html')));

  if (clientDir) {
    app.use(express.static(clientDir, { maxAge: '1h' }));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(clientDir, 'index.html'));
    });
  }

  return app;
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('index.ts') || process.argv[1].endsWith('index.js'));

if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Brian is gently listening on http://${host}:${port}`);
  });
}
