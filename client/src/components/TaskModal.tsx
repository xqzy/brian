import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type {
  AfterUnit,
  CalendarFrequency,
  CreateTaskInput,
  Group,
  Language,
  Member,
  ScheduleType,
  Task,
} from '../../../shared/types';
import { t } from '../i18n/translations';
import { getLocalToday, previewQuarterlyDates } from '../utils/dateHelpers';

interface TaskModalProps {
  initialTask?: Task | null;
  defaultGroupId?: number | null;
  groups: Group[];
  members: Member[];
  lang: Language;
  onSave: (data: CreateTaskInput, existingId?: number) => Promise<void>;
  onClose: () => void;
}

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun

export function TaskModal({
  initialTask,
  defaultGroupId,
  groups,
  members,
  lang,
  onSave,
  onClose,
}: TaskModalProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const todayParts = today.split('-').map(Number);

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [notes, setNotes] = useState(initialTask?.notes ?? '');
  const [groupId, setGroupId] = useState<number | null>(
    initialTask ? initialTask.group_id : (defaultGroupId ?? groups[0]?.id ?? null)
  );
  const [assignedMemberId, setAssignedMemberId] = useState<number | null>(
    initialTask?.assigned_member_id ?? null
  );
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    initialTask?.schedule_type ?? 'calendar'
  );
  const [frequency, setFrequency] = useState<CalendarFrequency>(
    initialTask?.frequency ?? 'weekly'
  );
  const [intervalValue, setIntervalValue] = useState<number>(initialTask?.interval_value ?? 1);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    initialTask?.days_of_week?.length ? initialTask.days_of_week : [6]
  );
  const [dayOfMonth, setDayOfMonth] = useState<number>(
    initialTask?.day_of_month ?? todayParts[2]
  );
  const [quarterMonth, setQuarterMonth] = useState<number>(initialTask?.quarter_month ?? 1);
  const [monthOfYear, setMonthOfYear] = useState<number>(
    initialTask?.month_of_year ?? todayParts[1]
  );
  const [afterInterval, setAfterInterval] = useState<number>(initialTask?.after_interval ?? 7);
  const [afterUnit, setAfterUnit] = useState<AfterUnit>(initialTask?.after_unit ?? 'days');
  const [nextDueDate, setNextDueDate] = useState<string>(initialTask?.next_due_date ?? '');
  const [subtasks, setSubtasks] = useState<Array<{ id?: number; title: string; is_done?: boolean }>>(
    initialTask?.subtasks?.map((s) => ({ id: s.id, title: s.title, is_done: s.is_done })) ?? []
  );
  const [newSubtask, setNewSubtask] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleWeekday = (dow: number) => {
    setDaysOfWeek((prev) => {
      if (prev.includes(dow)) {
        return prev.length > 1 ? prev.filter((d) => d !== dow) : prev;
      }
      return [...prev, dow];
    });
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [...prev, { title: newSubtask.trim(), is_done: false }]);
    setNewSubtask('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      const payload: CreateTaskInput = {
        title: title.trim(),
        notes: notes.trim(),
        group_id: groupId,
        assigned_member_id: assignedMemberId,
        schedule_type: scheduleType,
        frequency: scheduleType === 'calendar' ? frequency : null,
        interval_value: scheduleType === 'calendar' ? Math.max(1, intervalValue) : 1,
        days_of_week: scheduleType === 'calendar' && frequency === 'weekly' ? daysOfWeek : [],
        day_of_month:
          scheduleType === 'calendar' &&
          (frequency === 'monthly' || frequency === 'quarterly' || frequency === 'yearly')
            ? dayOfMonth
            : null,
        quarter_month: scheduleType === 'calendar' && frequency === 'quarterly' ? quarterMonth : null,
        month_of_year: scheduleType === 'calendar' && frequency === 'yearly' ? monthOfYear : null,
        after_interval: scheduleType === 'after_completion' ? Math.max(1, afterInterval) : null,
        after_unit: scheduleType === 'after_completion' ? afterUnit : null,
        next_due_date: nextDueDate || undefined,
        subtasks,
      };
      await onSave(payload, initialTask?.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    background: 'var(--surface-soft)',
    borderColor: 'var(--border-soft)',
    color: 'var(--ink)',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border shadow-2xl p-5 sm:p-6"
        style={{
          background: 'var(--bg-page)',
          borderColor: 'var(--border-soft)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif-organic text-2xl font-semibold">
            {initialTask ? dict.editTaskTitle : dict.newTaskTitle}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Task title */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.taskNameLabel}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={dict.taskNamePlaceholder}
              className="w-full px-4 py-2.5 rounded-2xl border text-sm focus:outline-none"
              style={inputStyle}
            />
          </div>

          {/* Group & Assignee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                {dict.groupLabel}
              </label>
              <select
                value={groupId ?? ''}
                onChange={(e) => setGroupId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3.5 py-2.5 rounded-2xl border text-sm focus:outline-none"
                style={inputStyle}
              >
                <option value="">{dict.noGroup}</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                {dict.assigneeLabel}
              </label>
              <select
                value={assignedMemberId ?? ''}
                onChange={(e) =>
                  setAssignedMemberId(e.target.value ? Number(e.target.value) : null)
                }
                className="w-full px-3.5 py-2.5 rounded-2xl border text-sm focus:outline-none"
                style={inputStyle}
              >
                <option value="">{dict.unassigned}</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.avatar_emoji} {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Schedule Mode Selector */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.scheduleModeLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['calendar', dict.modeCalendar],
                  ['after_completion', dict.modeAfter],
                  ['one_off', dict.modeOneOff],
                ] as Array<[ScheduleType, string]>
              ).map(([mode, label]) => {
                const active = scheduleType === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setScheduleType(mode)}
                    className="py-2 px-3 rounded-2xl border text-xs font-semibold transition cursor-pointer"
                    style={
                      active
                        ? {
                            background: 'var(--accent)',
                            color: 'var(--accent-contrast)',
                            borderColor: 'var(--accent)',
                          }
                        : inputStyle
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calendar Recurrence Options */}
          {scheduleType === 'calendar' && (
            <div
              className="p-4 rounded-2xl border space-y-3"
              style={{
                background: 'var(--surface-soft)',
                borderColor: 'var(--border-soft)',
              }}
            >
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['daily', dict.freqDaily],
                    ['weekly', dict.freqWeekly],
                    ['monthly', dict.freqMonthly],
                    ['quarterly', dict.freqQuarterly],
                    ['yearly', dict.freqYearly],
                  ] as Array<[CalendarFrequency, string]>
                ).map(([f, label]) => {
                  const active = frequency === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFrequency(f)}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer"
                      style={
                        active
                          ? {
                              background: 'var(--accent)',
                              color: 'var(--accent-contrast)',
                              borderColor: 'var(--accent)',
                            }
                          : {
                              background: 'var(--surface)',
                              borderColor: 'var(--border-soft)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Weekly day picker */}
              {frequency === 'weekly' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                    {dict.daysOfWeekLabel}
                  </label>
                  <div className="grid grid-cols-7 gap-1.5">
                    {WEEKDAY_ORDER.map((dow) => {
                      const active = daysOfWeek.includes(dow);
                      return (
                        <button
                          key={dow}
                          type="button"
                          onClick={() => toggleWeekday(dow)}
                          className="py-2 rounded-xl text-xs font-semibold border transition cursor-pointer"
                          style={
                            active
                              ? {
                                  background: 'var(--accent)',
                                  color: 'var(--accent-contrast)',
                                  borderColor: 'var(--accent)',
                                }
                              : {
                                  background: 'var(--surface)',
                                  borderColor: 'var(--border-soft)',
                                  color: 'var(--ink)',
                                }
                          }
                        >
                          {dict.weekdaysShort[dow]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Monthly day picker */}
              {frequency === 'monthly' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--ink-muted)' }}>
                      {dict.dayOfMonthLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={dayOfMonth}
                      onChange={(e) => setDayOfMonth(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl border text-sm"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--ink-muted)' }}>
                      {dict.everyLabel} (months)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={intervalValue}
                      onChange={(e) => setIntervalValue(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 rounded-xl border text-sm"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                    />
                  </div>
                </div>
              )}

              {/* Daily interval */}
              {frequency === 'daily' && (
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                    {dict.everyLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={intervalValue}
                    onChange={(e) => setIntervalValue(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 px-3 py-1.5 rounded-xl border text-sm"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                  />
                  <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {dict.units.days}
                  </span>
                </div>
              )}

              {/* Weekly interval */}
              {frequency === 'weekly' && (
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                    {dict.everyLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={intervalValue}
                    onChange={(e) => setIntervalValue(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 px-3 py-1.5 rounded-xl border text-sm"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                  />
                  <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {dict.units.weeks}
                  </span>
                </div>
              )}

              {/* Quarterly picker */}
              {frequency === 'quarterly' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--ink-muted)' }}>
                        {dict.quarterMonthLabel}
                      </label>
                      <select
                        value={quarterMonth}
                        onChange={(e) => setQuarterMonth(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border text-sm"
                        style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                      >
                        {dict.quarterMonths.map((lbl, idx) => (
                          <option key={idx} value={idx + 1}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--ink-muted)' }}>
                        {dict.dayOfMonthLabel}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={dayOfMonth}
                        onChange={(e) => setDayOfMonth(Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border text-sm"
                        style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                      />
                    </div>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    <span className="font-semibold">{dict.previewNextDates}: </span>
                    {previewQuarterlyDates(quarterMonth, dayOfMonth, lang)}
                  </p>
                </div>
              )}

              {/* Yearly picker */}
              {frequency === 'yearly' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--ink-muted)' }}>
                      {dict.monthOfYearLabel}
                    </label>
                    <select
                      value={monthOfYear}
                      onChange={(e) => setMonthOfYear(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border text-sm"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                    >
                      {dict.months.map((m, idx) => (
                        <option key={m} value={idx + 1}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--ink-muted)' }}>
                      {dict.dayOfMonthLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={dayOfMonth}
                      onChange={(e) => setDayOfMonth(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl border text-sm"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* After Completion Options */}
          {scheduleType === 'after_completion' && (
            <div
              className="p-4 rounded-2xl border space-y-3"
              style={{
                background: 'var(--surface-soft)',
                borderColor: 'var(--border-soft)',
              }}
            >
              <label className="block text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                {dict.afterEveryLabel}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={afterInterval}
                  onChange={(e) => setAfterInterval(Math.max(1, Number(e.target.value) || 1))}
                  className="w-24 px-3 py-2 rounded-xl border text-sm"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                />
                <select
                  value={afterUnit}
                  onChange={(e) => setAfterUnit(e.target.value as AfterUnit)}
                  className="flex-1 px-3 py-2 rounded-xl border text-sm"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border-soft)' }}
                >
                  <option value="days">{dict.units.days}</option>
                  <option value="weeks">{dict.units.weeks}</option>
                  <option value="months">{dict.units.months}</option>
                </select>
              </div>
            </div>
          )}

          {/* Planned / Next Due Date */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              {scheduleType === 'one_off' ? dict.dueDateOptionalLabel : dict.nextDueDateLabel}
            </label>
            <input
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border text-sm focus:outline-none"
              style={inputStyle}
            />
          </div>

          {/* Subtasks */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.subtasksLabel}
            </label>
            {subtasks.length > 0 && (
              <ul className="space-y-1.5 mb-2">
                {subtasks.map((st, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border text-sm"
                    style={inputStyle}
                  >
                    <span className="truncate">{st.title}</span>
                    <button
                      type="button"
                      onClick={() => setSubtasks((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 rounded-full hover:bg-black/5 cursor-pointer"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubtask();
                  }
                }}
                placeholder={dict.addSubtaskPlaceholder}
                className="flex-1 px-3.5 py-2 rounded-2xl border text-sm focus:outline-none"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={addSubtask}
                className="px-3.5 py-2 rounded-2xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:opacity-85"
                style={{
                  background: 'var(--accent-soft)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--accent)',
                }}
              >
                <Plus className="w-4 h-4" />
                {dict.addStepBtn}
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              {dict.notesLabel}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={dict.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-2xl border text-sm focus:outline-none resize-none"
              style={inputStyle}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-sm font-semibold border cursor-pointer"
              style={inputStyle}
            >
              {dict.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="btn-organic px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {dict.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
