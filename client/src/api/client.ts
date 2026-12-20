import type {
  AppSettings,
  CompletionLog,
  CreateTaskInput,
  Group,
  Member,
  Subtask,
  Task,
} from '../../../shared/types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export interface CalendarEvent {
  date: string;
  task: Task;
  isNextDue: boolean;
}

export interface HistorySummary {
  days: number;
  byMember: Array<{ id: number; name: string; color: string; avatar_emoji: string; count: number }>;
  byGroup: Array<{ id: number; name: string; color: string; count: number }>;
}

export const api = {
  // Members
  getMembers: () => request<Member[]>('/api/members'),
  createMember: (data: { name: string; color: string; avatar_emoji: string }) =>
    request<Member>('/api/members', { method: 'POST', body: JSON.stringify(data) }),
  updateMember: (id: number, data: Partial<{ name: string; color: string; avatar_emoji: string }>) =>
    request<Member>(`/api/members/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMember: (id: number) =>
    request<{ deleted: boolean }>(`/api/members/${id}`, { method: 'DELETE' }),

  // Groups
  getGroups: () => request<Group[]>('/api/groups'),
  createGroup: (data: { name: string; icon: string; color: string }) =>
    request<Group>('/api/groups', { method: 'POST', body: JSON.stringify(data) }),
  updateGroup: (id: number, data: Partial<{ name: string; icon: string; color: string }>) =>
    request<Group>(`/api/groups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGroup: (id: number) =>
    request<{ deleted: boolean }>(`/api/groups/${id}`, { method: 'DELETE' }),

  // Tasks
  getTasks: (includeCompleted = false) =>
    request<Task[]>(`/api/tasks${includeCompleted ? '?includeCompleted=true' : ''}`),
  getCalendar: (start: string, end: string) =>
    request<CalendarEvent[]>(`/api/tasks/calendar?start=${start}&end=${end}`),
  createTask: (data: CreateTaskInput) =>
    request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: number, data: Partial<CreateTaskInput>) =>
    request<Task>(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (id: number) =>
    request<{ deleted: boolean }>(`/api/tasks/${id}`, { method: 'DELETE' }),
  completeTask: (id: number, memberId: number, notes?: string) =>
    request<Task>(`/api/tasks/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({ member_id: memberId, notes }),
    }),
  skipTask: (id: number) =>
    request<Task>(`/api/tasks/${id}/skip`, { method: 'POST' }),
  snoozeTask: (id: number, date: string) =>
    request<Task>(`/api/tasks/${id}/snooze`, {
      method: 'POST',
      body: JSON.stringify({ date }),
    }),
  toggleSubtask: (taskId: number, subtaskId: number, isDone: boolean) =>
    request<Subtask>(`/api/tasks/${taskId}/subtasks/${subtaskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_done: isDone }),
    }),

  // History
  getHistory: (params?: { memberId?: number | null; groupId?: number | null; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.memberId) q.set('memberId', String(params.memberId));
    if (params?.groupId) q.set('groupId', String(params.groupId));
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return request<CompletionLog[]>(`/api/history${qs ? `?${qs}` : ''}`);
  },
  getHistorySummary: (days = 30) =>
    request<HistorySummary>(`/api/history/summary?days=${days}`),
  undoCompletion: (id: number) =>
    request<{ undone: boolean }>(`/api/history/${id}`, { method: 'DELETE' }),

  // Settings / Vacation
  getSettings: () => request<AppSettings>('/api/settings'),
  setVacation: (data: { enabled: boolean; note?: string; shift_due_dates?: boolean }) =>
    request<{ settings: AppSettings; shiftedCount: number }>('/api/settings/vacation', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
