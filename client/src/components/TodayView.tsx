import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Group, Language, Member, Task } from '../../../shared/types';
import { t } from '../i18n/translations';
import { addDaysLocal, getLocalToday } from '../utils/dateHelpers';
import { GroupIcon } from './IconBadge';
import { TaskCard } from './TaskCard';
import { WeeklyQuoteCard } from './WeeklyQuoteCard';

interface TodayViewProps {
  tasks: Task[];
  groups: Group[];
  members: Member[];
  activeMember: Member;
  vacationMode: boolean;
  lang: Language;
  onOpenCalendar: () => void;
  onComplete: (task: Task, memberId: number) => void;
  onSkip: (task: Task) => void;
  onSnooze: (task: Task, date: string) => void;
  onToggleSubtask: (taskId: number, subtaskId: number, isDone: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TodayView({
  tasks,
  groups,
  members,
  activeMember,
  vacationMode,
  lang,
  onOpenCalendar,
  onComplete,
  onSkip,
  onSnooze,
  onToggleSubtask,
  onEdit,
  onDelete,
}: TodayViewProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const nextWeekEnd = addDaysLocal(today, 7);
  const [selectedGroupId, setSelectedGroupId] = useState<number | 'all'>('all');

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const filtered = useMemo(() => {
    if (selectedGroupId === 'all') return tasks;
    return tasks.filter((tk) => tk.group_id === selectedGroupId);
  }, [tasks, selectedGroupId]);

  const { waiting, dueToday, upcoming, later } = useMemo(() => {
    const w: Task[] = [];
    const dt: Task[] = [];
    const up: Task[] = [];
    const lat: Task[] = [];

    for (const tk of filtered) {
      if (!tk.next_due_date) {
        lat.push(tk);
      } else if (tk.next_due_date < today) {
        w.push(tk);
      } else if (tk.next_due_date === today) {
        dt.push(tk);
      } else if (tk.next_due_date <= nextWeekEnd) {
        up.push(tk);
      } else {
        lat.push(tk);
      }
    }
    return { waiting: w, dueToday: dt, upcoming: up, later: lat };
  }, [filtered, today, nextWeekEnd]);

  const renderSection = (title: string, items: Task[], highlight = false) => {
    if (items.length === 0) return null;
    return (
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2
            className="font-serif-organic text-xl font-semibold flex items-center gap-2"
            style={{ color: highlight && !vacationMode ? 'var(--notice-text)' : 'var(--ink)' }}
          >
            <span>{title}</span>
            <span
              className="text-xs font-sans font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: highlight && !vacationMode ? 'var(--notice-bg)' : 'var(--surface-soft)',
                color: highlight && !vacationMode ? 'var(--notice-text)' : 'var(--ink-muted)',
              }}
            >
              {items.length}
            </span>
          </h2>
        </div>

        <div className="space-y-2.5">
          {items.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              group={task.group_id ? groupMap.get(task.group_id) : undefined}
              members={members}
              activeMember={activeMember}
              vacationMode={vacationMode}
              lang={lang}
              onComplete={onComplete}
              onSkip={onSkip}
              onSnooze={onSnooze}
              onToggleSubtask={onToggleSubtask}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-5">
      {/* Weekly anthroposophic quote & festival notice */}
      <WeeklyQuoteCard lang={lang} onOpenCalendar={onOpenCalendar} />

      {/* Horizontal group filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        <button
          onClick={() => setSelectedGroupId('all')}
          className="px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition cursor-pointer"
          style={
            selectedGroupId === 'all'
              ? {
                  background: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                  borderColor: 'var(--accent)',
                }
              : {
                  background: 'var(--surface)',
                  color: 'var(--ink-muted)',
                  borderColor: 'var(--border-soft)',
                }
          }
        >
          {dict.filterAll}
        </button>

        {groups.map((g) => {
          const active = selectedGroupId === g.id;
          return (
            <button
              key={g.id}
              onClick={() => setSelectedGroupId(g.id)}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap inline-flex items-center gap-1.5 transition cursor-pointer"
              style={
                active
                  ? {
                      background: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                      borderColor: 'var(--accent)',
                    }
                  : {
                      background: 'var(--surface)',
                      color: 'var(--ink)',
                      borderColor: 'var(--border-soft)',
                    }
              }
            >
              <GroupIcon name={g.icon} className="w-3.5 h-3.5" />
              <span>{g.name}</span>
            </button>
          );
        })}
      </div>

      {/* Empty state if nothing waiting or due today */}
      {waiting.length === 0 && dueToday.length === 0 && (
        <div className="lazure-card p-6 text-center">
          <div
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-2.5"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-serif-organic text-2xl font-semibold">{dict.allClearTitle}</h3>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
            {dict.allClearSubtitle}
          </p>
        </div>
      )}

      {renderSection(dict.waitingSection, waiting, true)}
      {renderSection(dict.todaySection, dueToday)}
      {renderSection(dict.thisWeekSection, upcoming)}
      {renderSection(dict.laterSection, later)}
    </div>
  );
}
