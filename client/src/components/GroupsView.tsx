import { useMemo, useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import type { Group, Language, Member, Task } from '../../../shared/types';
import { fmt, t } from '../i18n/translations';
import { getLocalToday } from '../utils/dateHelpers';
import { GroupIcon } from './IconBadge';
import { TaskCard } from './TaskCard';

interface GroupsViewProps {
  tasks: Task[];
  groups: Group[];
  members: Member[];
  activeMember: Member;
  vacationMode: boolean;
  lang: Language;
  onComplete: (task: Task, memberId: number) => void;
  onSkip: (task: Task) => void;
  onSnooze: (task: Task, date: string) => void;
  onToggleSubtask: (taskId: number, subtaskId: number, isDone: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onAddInGroup: (groupId: number | null) => void;
}

export function GroupsView({
  tasks,
  groups,
  members,
  activeMember,
  vacationMode,
  lang,
  onComplete,
  onSkip,
  onSnooze,
  onToggleSubtask,
  onEdit,
  onDelete,
  onAddInGroup,
}: GroupsViewProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const [openGroupId, setOpenGroupId] = useState<number | 'ungrouped' | null>(null);

  const tasksByGroup = useMemo(() => {
    const map = new Map<number | 'ungrouped', Task[]>();
    for (const g of groups) map.set(g.id, []);
    map.set('ungrouped', []);
    for (const tk of tasks) {
      const key = tk.group_id && map.has(tk.group_id) ? tk.group_id : 'ungrouped';
      map.get(key)!.push(tk);
    }
    return map;
  }, [tasks, groups]);

  if (openGroupId !== null) {
    const group =
      openGroupId === 'ungrouped' ? undefined : groups.find((g) => g.id === openGroupId);
    const items = tasksByGroup.get(openGroupId) ?? [];

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setOpenGroupId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full border cursor-pointer"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border-soft)',
              color: 'var(--ink)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{dict.spacesTitle}</span>
          </button>

          <button
            onClick={() => onAddInGroup(group?.id ?? null)}
            className="btn-organic inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{dict.addTask}</span>
          </button>
        </div>

        <div
          className="lazure-card p-4 flex items-center gap-3"
          style={
            group
              ? {
                  background: `linear-gradient(145deg, color-mix(in srgb, ${group.color} 26%, var(--surface)) 0%, color-mix(in srgb, ${group.color} 12%, var(--surface)) 100%)`,
                  borderColor: `${group.color}66`,
                }
              : undefined
          }
        >
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-xs"
            style={{
              background: `${group?.color || '#7A9678'}33`,
              color: group?.color || '#7A9678',
              border: `1px solid ${group?.color || '#7A9678'}55`,
            }}
          >
            <GroupIcon name={group?.icon || 'home'} className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif-organic text-2xl font-semibold">
              {group ? group.name : dict.ungrouped}
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {fmt(dict.tasksCount, { n: items.length })}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {items.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              group={group}
              roomTintColor={group?.color}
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
      </div>
    );
  }

  const ungroupedTasks = tasksByGroup.get('ungrouped') ?? [];

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h2 className="font-serif-organic text-2xl font-semibold">{dict.spacesTitle}</h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
          {dict.spacesSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {groups.map((g) => {
          const items = tasksByGroup.get(g.id) ?? [];
          const waitingCount = items.filter(
            (tk) => tk.next_due_date && tk.next_due_date <= today
          ).length;
          const rhythmPercent =
            items.length === 0 ? 100 : Math.round(((items.length - waitingCount) / items.length) * 100);

          return (
            <button
              key={g.id}
              onClick={() => setOpenGroupId(g.id)}
              className="lazure-card p-4 text-left transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer flex flex-col justify-between min-h-[132px]"
              style={{
                background: `linear-gradient(145deg, color-mix(in srgb, ${g.color} 24%, var(--surface)) 0%, color-mix(in srgb, ${g.color} 11%, var(--surface)) 100%)`,
                borderColor: `${g.color}66`,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `${g.color}33`,
                    color: g.color,
                    border: `1px solid ${g.color}55`,
                  }}
                >
                  <GroupIcon name={g.icon} className="w-5 h-5" />
                </div>

                {!vacationMode && waitingCount > 0 ? (
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      background: 'var(--notice-bg)',
                      color: 'var(--notice-text)',
                    }}
                  >
                    {fmt(dict.waitingCount, { n: waitingCount })}
                  </span>
                ) : (
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      background: `${g.color}26`,
                      color: 'var(--ink)',
                    }}
                  >
                    {dict.calmStatus}
                  </span>
                )}
              </div>

              <div className="mt-3">
                <h3 className="font-serif-organic text-xl font-semibold leading-tight">
                  {g.name}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {fmt(dict.tasksCount, { n: items.length })}
                </p>

                {/* Gentle freshness rhythm bar */}
                <div
                  className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden"
                  style={{ background: 'rgba(255, 255, 255, 0.55)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${rhythmPercent}%`,
                      background: g.color,
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}

        {ungroupedTasks.length > 0 && (
          <button
            onClick={() => setOpenGroupId('ungrouped')}
            className="lazure-card p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between min-h-[132px]"
          >
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--surface-soft)', color: 'var(--ink-muted)' }}
            >
              <GroupIcon name="home" className="w-5 h-5" />
            </div>
            <div className="mt-3">
              <h3 className="font-serif-organic text-xl font-semibold leading-tight">
                {dict.ungrouped}
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {fmt(dict.tasksCount, { n: ungroupedTasks.length })}
              </p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
