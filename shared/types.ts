export type ScheduleType = 'one_off' | 'calendar' | 'after_completion';
export type CalendarFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type AfterUnit = 'days' | 'weeks' | 'months';
export type Language = 'en' | 'nl';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface Member {
  id: number;
  name: string;
  color: string;
  avatar_emoji: string;
  created_at: string;
}

export interface Group {
  id: number;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: string;
}

export interface Subtask {
  id: number;
  task_id: number;
  title: string;
  is_done: boolean;
  sort_order: number;
}

export interface Task {
  id: number;
  title: string;
  notes: string;
  group_id: number | null;
  assigned_member_id: number | null;
  schedule_type: ScheduleType;
  // Calendar fields
  frequency: CalendarFrequency | null;
  interval_value: number;
  days_of_week: number[]; // 0=Sun..6=Sat
  day_of_month: number | null; // 1..31
  quarter_month: number | null; // 1..3 (month within quarter)
  month_of_year: number | null; // 1..12
  // After completion fields
  after_interval: number | null;
  after_unit: AfterUnit | null;
  // State
  next_due_date: string | null; // YYYY-MM-DD
  last_completed_at: string | null; // ISO timestamp
  last_completed_by: number | null;
  is_completed: boolean; // For one-off tasks
  is_active: boolean;
  created_at: string;
  subtasks: Subtask[];
}

export interface CompletionLog {
  id: number;
  task_id: number;
  task_title: string;
  group_id: number | null;
  group_name: string | null;
  member_id: number | null;
  member_name: string;
  member_color: string;
  member_emoji: string;
  completed_at: string; // ISO timestamp
  completed_date: string; // YYYY-MM-DD
  previous_due_date: string | null;
  notes: string;
}

export interface AppSettings {
  vacation_mode: boolean;
  vacation_started_at: string | null; // YYYY-MM-DD
  vacation_note: string;
}

export interface CreateTaskInput {
  title: string;
  notes?: string;
  group_id?: number | null;
  assigned_member_id?: number | null;
  schedule_type: ScheduleType;
  frequency?: CalendarFrequency | null;
  interval_value?: number;
  days_of_week?: number[];
  day_of_month?: number | null;
  quarter_month?: number | null;
  month_of_year?: number | null;
  after_interval?: number | null;
  after_unit?: AfterUnit | null;
  next_due_date?: string | null;
  subtasks?: Array<{ id?: number; title: string; is_done?: boolean }>;
}
