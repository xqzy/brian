import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

test('end-to-end API flow: tasks, subtasks, completions, undo, vacation mode', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brian-test-'));
  process.env.DB_PATH = path.join(tmpDir, 'test.db');

  const { createApp } = await import('../src/index.js');
  const app = createApp();
  const server = app.listen(0, '127.0.0.1');

  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health check
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    assert.equal(health.status, 'ok');
    assert.equal(health.app, 'Brian');

    // 2. Seeded members & groups exist
    const members = await fetch(`${baseUrl}/api/members`).then((r) => r.json());
    assert.equal(members.length, 2);
    const groups = await fetch(`${baseUrl}/api/groups`).then((r) => r.json());
    assert.ok(groups.length >= 5);

    // 3. Create periodic task with subtasks
    const createdTask = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Clean espresso machine',
        group_id: groups[0].id,
        schedule_type: 'after_completion',
        after_interval: 14,
        after_unit: 'days',
        next_due_date: '2026-12-19',
        subtasks: [{ title: 'Backflush grouphead' }, { title: 'Clean steam wand' }],
      }),
    }).then((r) => r.json());

    assert.equal(createdTask.title, 'Clean espresso machine');
    assert.equal(createdTask.subtasks.length, 2);

    // 4. Toggle first subtask
    const toggledSub = await fetch(
      `${baseUrl}/api/tasks/${createdTask.id}/subtasks/${createdTask.subtasks[0].id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_done: true }),
      }
    ).then((r) => r.json());
    assert.equal(toggledSub.is_done, true);

    // 5. Complete task as member[0] -> next_due_date advances 14 days & subtasks reset
    const completedTask = await fetch(`${baseUrl}/api/tasks/${createdTask.id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member_id: members[0].id, completed_date: '2026-12-19' }),
    }).then((r) => r.json());

    assert.equal(completedTask.next_due_date, '2027-01-02');
    assert.equal(completedTask.last_completed_by, members[0].id);
    assert.equal(completedTask.subtasks[0].is_done, false);

    // 6. Verify completion history shows who did what
    const history = await fetch(`${baseUrl}/api/history`).then((r) => r.json());
    assert.equal(history.length, 1);
    assert.equal(history[0].task_title, 'Clean espresso machine');
    assert.equal(history[0].member_name, members[0].name);

    // 7. Undo completion restores previous due date
    const undoRes = await fetch(`${baseUrl}/api/history/${history[0].id}`, {
      method: 'DELETE',
    }).then((r) => r.json());
    assert.equal(undoRes.undone, true);

    const allTasks = await fetch(`${baseUrl}/api/tasks`).then((r) => r.json());
    const restored = allTasks.find((tk: { id: number }) => tk.id === createdTask.id);
    assert.equal(restored.next_due_date, '2026-12-19');

    // 8. Vacation mode toggle ON & OFF
    const vacOn = await fetch(`${baseUrl}/api/settings/vacation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, note: 'Ski trip' }),
    }).then((r) => r.json());
    assert.equal(vacOn.settings.vacation_mode, true);
    assert.equal(vacOn.settings.vacation_note, 'Ski trip');

    const vacOff = await fetch(`${baseUrl}/api/settings/vacation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: false, shift_due_dates: true }),
    }).then((r) => r.json());
    assert.equal(vacOff.settings.vacation_mode, false);
  } finally {
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
