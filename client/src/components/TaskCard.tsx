import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  MoreHorizontal,
  Pencil,
  Repeat,
  SkipForward,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { Group, Language, Member, Task } from '../../../shared/types';
import { fmt, t } from '../i18n/translations';
import {
  addDaysLocal,
  describeSchedule,
  formatDueBadge,
  formatShortDate,
  getLocalToday,
} from '../utils/dateHelpers';
import { GroupIcon } from './IconBadge';

interface TaskCardProps {
  task: Task;
  group?: Group;
  roomTintColor?: string;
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
}

export function TaskCard({
  task,
  group,
  roomTintColor,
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
}: TaskCardProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const badge = formatDueBadge(task.next_due_date, today, lang);
  const lastByMember = members.find((m) => m.id === task.last_completed_by);
  const assignedMember = members.find((m) => m.id === task.assigned_member_id);
  const otherMembers = members.filter((m) => m.id !== activeMember.id);

  const totalSubtasks = task.subtasks.length;
  const doneSubtasks = task.subtasks.filter((s) => s.is_done).length;
  const hasDetails = totalSubtasks > 0 || Boolean(task.notes);

  const lastDoneDateStr = task.last_completed_at ? task.last_completed_at.slice(0, 10) : null;

  const cardAccent = roomTintColor || 'var(--accent)';

  return (
    <div
      className="lazure-card p-4 transition-all relative"
      style={
        roomTintColor
          ? {
              background: `linear-gradient(145deg, color-mix(in srgb, ${roomTintColor} 20%, var(--surface)) 0%, color-mix(in srgb, ${roomTintColor} 10%, var(--surface)) 100%)`,
              borderColor: !vacationMode && badge.isWaiting ? 'var(--notice-border)' : `${roomTintColor}59`,
            }
          : {
              borderColor: !vacationMode && badge.isWaiting ? 'var(--notice-border)' : 'var(--border-soft)',
            }
      }
    >
      <div className="flex items-start gap-3">
        {/* Organic 1-tap completion button */}
        <button
          onClick={() => onComplete(task, activeMember.id)}
          title={fmt(dict.doneBy, { name: activeMember.name })}
          className="mt-0.5 w-10 h-10 shrink-0 rounded-full border-2 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer group"
          style={
            roomTintColor
              ? {
                  borderColor: roomTintColor,
                  background: `${roomTintColor}22`,
                  color: roomTintColor,
                }
              : {
                  borderColor: cardAccent,
                  background: 'var(--accent-soft)',
                  color: cardAccent,
                }
          }
        >
          <Check className="w-5 h-5 transition-transform group-hover:scale-110" strokeWidth={2.3} />
        </button>

        {/* Main task body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <button
              onClick={() => (hasDetails ? setExpanded((v) => !v) : onEdit(task))}
              className="text-left flex-1 min-w-0 cursor-pointer"
            >
              <h3 className="font-semibold text-[15px] leading-snug break-words">
                {task.title}
              </h3>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              {/* Due date pill */}
              <span
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap"
                style={
                  !vacationMode && badge.isWaiting
                    ? {
                        background: 'var(--notice-bg)',
                        color: 'var(--notice-text)',
                      }
                    : badge.isToday
                      ? {
                          background: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }
                      : {
                          background: 'var(--surface-soft)',
                          color: 'var(--ink-muted)',
                        }
                }
              >
                {badge.label}
              </span>

              {/* More actions menu */}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="More actions"
                  className="p-1.5 rounded-full hover:bg-black/5 transition cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div
                      className="absolute right-0 mt-1 w-52 rounded-2xl border shadow-xl z-30 py-1.5 text-sm overflow-hidden"
                      style={{
                        background: 'var(--bg-page)',
                        borderColor: 'var(--border-soft)',
                      }}
                    >
                      {otherMembers.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            setMenuOpen(false);
                            onComplete(task, m.id);
                          }}
                          className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-black/5 cursor-pointer"
                        >
                          <UserCheck className="w-4 h-4 shrink-0" style={{ color: m.color }} />
                          <span className="truncate">
                            {fmt(dict.doneBy, { name: `${m.avatar_emoji} ${m.name}` })}
                          </span>
                        </button>
                      ))}

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onSnooze(task, addDaysLocal(today, 1));
                        }}
                        className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-black/5 cursor-pointer"
                      >
                        <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                        <span>{dict.snoozeTomorrow}</span>
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onSnooze(task, addDaysLocal(today, 7));
                        }}
                        className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-black/5 cursor-pointer"
                      >
                        <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                        <span>{dict.snoozeNextWeek}</span>
                      </button>

                      {task.schedule_type !== 'one_off' && (
                        <button
                          onClick={() => {
                            setMenuOpen(false);
                            onSkip(task);
                          }}
                          className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-black/5 cursor-pointer"
                        >
                          <SkipForward className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                          <span>{dict.skipOccurrence}</span>
                        </button>
                      )}

                      <div className="my-1 border-t" style={{ borderColor: 'var(--border-soft)' }} />

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onEdit(task);
                        }}
                        className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-black/5 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                        <span>{dict.editTask}</span>
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          if (window.confirm(dict.confirmDeleteTask)) {
                            onDelete(task);
                          }
                        }}
                        className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-black/5 cursor-pointer"
                        style={{ color: '#A3483B' }}
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>{dict.deleteTask}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Metadata pills row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {group && (
              <span className="inline-flex items-center gap-1 font-medium">
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: group.color }}
                />
                <GroupIcon name={group.icon} className="w-3.5 h-3.5" />
                <span>{group.name}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1">
              {task.schedule_type === 'one_off' ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <Repeat className="w-3.5 h-3.5" />
              )}
              <span>{describeSchedule(task, lang)}</span>
            </span>

            {assignedMember && (
              <span className="inline-flex items-center gap-1">
                <span>{assignedMember.avatar_emoji}</span>
                <span>{fmt(dict.assignedTo, { name: assignedMember.name })}</span>
              </span>
            )}
          </div>

          {/* Subtasks toggle + last done info */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            <span>
              {lastDoneDateStr
                ? `${dict.lastDone}: ${formatShortDate(lastDoneDateStr, lang)}${
                    lastByMember ? ` ${dict.by} ${lastByMember.avatar_emoji} ${lastByMember.name}` : ''
                  }`
                : dict.neverDone}
            </span>

            {hasDetails && (
              <button
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full cursor-pointer transition hover:opacity-80"
                style={{
                  background: 'var(--surface-soft)',
                  color: 'var(--accent)',
                }}
              >
                {totalSubtasks > 0 && (
                  <span>{fmt(dict.subtasksProgress, { done: doneSubtasks, total: totalSubtasks })}</span>
                )}
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {/* Expanded notes & interactive subtasks */}
          {expanded && hasDetails && (
            <div
              className="mt-3 pt-3 border-t space-y-2.5"
              style={{ borderColor: 'var(--border-soft)' }}
            >
              {task.notes && (
                <p className="text-xs leading-relaxed italic" style={{ color: 'var(--ink-muted)' }}>
                  {task.notes}
                </p>
              )}

              {task.subtasks.length > 0 && (
                <ul className="space-y-1.5">
                  {task.subtasks.map((st) => (
                    <li key={st.id}>
                      <button
                        onClick={() => onToggleSubtask(task.id, st.id, !st.is_done)}
                        className="w-full flex items-center gap-2.5 text-left py-1 px-2 rounded-xl hover:bg-black/5 transition cursor-pointer"
                      >
                        <span
                          className="w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition"
                          style={
                            st.is_done
                              ? {
                                  background: 'var(--accent)',
                                  borderColor: 'var(--accent)',
                                  color: 'var(--accent-contrast)',
                                }
                              : { borderColor: 'var(--border-soft)' }
                          }
                        >
                          {st.is_done && <Check className="w-3 h-3" strokeWidth={3} />}
                        </span>
                        <span
                          className={`text-sm ${st.is_done ? 'line-through opacity-55' : ''}`}
                        >
                          {st.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
