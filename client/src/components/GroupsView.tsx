import { useMemo, useState } from 'react';
import { ArrowLeft, Palette, Plus } from 'lucide-react';
import type { Group, Language, Member, Task } from '../../../shared/types';
import { fmt, t } from '../i18n/translations';
import { getLocalToday } from '../utils/dateHelpers';
import { GroupIcon, ORGANIC_COLORS } from './IconBadge';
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
  onUpdateGroupColor: (group: Group, color: string) => Promise<void>;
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
  onUpdateGroupColor,
}: GroupsViewProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const [openGroupId, setOpenGroupId] = useState<number | 'ungrouped' | null>(null);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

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
            onClick={() => {
              setOpenGroupId(null);
              setColorPickerOpen(false);
            }}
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
          className="lazure-card p-4 space-y-3"
          style={
            group
              ? {
                  background: `linear-gradient(145deg, color-mix(in srgb, ${group.color} 26%, var(--surface)) 0%, color-mix(in srgb, ${group.color} 12%, var(--surface)) 100%)`,
                  borderColor: `${group.color}66`,
                }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-xs shrink-0"
                style={{
                  background: `${group?.color || '#7A9678'}33`,
                  color: group?.color || '#7A9678',
                  border: `1px solid ${group?.color || '#7A9678'}55`,
                }}
              >
                <GroupIcon name={group?.icon || 'home'} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif-organic text-2xl font-semibold truncate">
                  {group ? group.name : dict.ungrouped}
                </h2>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {fmt(dict.tasksCount, { n: items.length })}
                </p>
              </div>
            </div>

            {group && (
              <button
                type="button"
                onClick={() => setColorPickerOpen((v) => !v)}
                title={dict.changeRoomColor}
                aria-label={dict.changeRoomColor}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 hover:opacity-85"
                style={{
                  background: 'var(--surface)',
                  borderColor: `${group.color}66`,
                  color: 'var(--ink)',
                }}
              >
                <Palette className="w-3.5 h-3.5" style={{ color: group.color }} />
                <span className="hidden sm:inline">{dict.changeRoomColor}</span>
              </button>
            )}
          </div>

          {group && colorPickerOpen && (
            <div
              className="pt-3 border-t flex flex-wrap items-center gap-2"
              style={{ borderColor: `${group.color}44` }}
            >
              {ORGANIC_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onUpdateGroupColor(group, c)}
                  aria-label={c}
                  className="w-7 h-7 rounded-full cursor-pointer transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    outline: group.color.toLowerCase() === c.toLowerCase() ? '2.5px solid var(--ink)' : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}

              <label
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--ink-muted)',
                }}
              >
                <input
                  type="color"
                  value={group.color}
                  onChange={(e) => onUpdateGroupColor(group, e.target.value)}
                  className="w-4 h-4 rounded-full border-0 p-0 bg-transparent cursor-pointer"
                />
                <span>{dict.customColor}</span>
              </label>
            </div>
          )}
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
