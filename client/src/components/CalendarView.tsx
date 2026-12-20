import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Group, Language, Member, Task } from '../../../shared/types';
import { api, type CalendarEvent } from '../api/client';
import { t } from '../i18n/translations';
import { formatLongDate, getLocalToday } from '../utils/dateHelpers';
import { TaskCard } from './TaskCard';

interface CalendarViewProps {
  groups: Group[];
  members: Member[];
  activeMember: Member;
  vacationMode: boolean;
  lang: Language;
  refreshKey: number;
  onComplete: (task: Task, memberId: number) => void;
  onSkip: (task: Task) => void;
  onSnooze: (task: Task, date: string) => void;
  onToggleSubtask: (taskId: number, subtaskId: number, isDone: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun

export function CalendarView({
  groups,
  members,
  activeMember,
  vacationMode,
  lang,
  refreshKey,
  onComplete,
  onSkip,
  onSnooze,
  onToggleSubtask,
  onEdit,
  onDelete,
}: CalendarViewProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const [todayY, todayM] = today.split('-').map(Number);

  const [year, setYear] = useState(todayY);
  const [month, setMonth] = useState(todayM); // 1..12
  const [selectedDate, setSelectedDate] = useState(today);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const { startStr, endStr, days } = useMemo(() => {
    const daysCount = new Date(year, month, 0).getDate();
    const firstDow = new Date(year, month - 1, 1).getDay();
    const leadingBlanks = (firstDow + 6) % 7; // Monday-first

    const cells: Array<{ date: string; dayNum: number } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= daysCount; d++) {
      cells.push({
        date: `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
      });
    }
    return {
      startStr: `${year}-${String(month).padStart(2, '0')}-01`,
      endStr: `${year}-${String(month).padStart(2, '0')}-${String(daysCount).padStart(2, '0')}`,
      days: cells,
    };
  }, [year, month]);

  useEffect(() => {
    api
      .getCalendar(startStr, endStr)
      .then(setEvents)
      .catch(() => setEvents([]));
  }, [startStr, endStr, refreshKey]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [events]);

  const shiftMonth = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 1) {
      m = 12;
      y--;
    } else if (m > 12) {
      m = 1;
      y++;
    }
    setYear(y);
    setMonth(m);
  };

  const selectedEvents = eventsByDate.get(selectedDate) ?? [];

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h2 className="font-serif-organic text-2xl font-semibold">{dict.calendarTitle}</h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
          {dict.calendarSubtitle}
        </p>
      </div>

      {/* Month grid card */}
      <div className="lazure-card p-4">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => shiftMonth(-1)}
            className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <h3 className="font-serif-organic text-xl font-semibold capitalize">
              {dict.months[month - 1]} {year}
            </h3>
            {(year !== todayY || month !== todayM) && (
              <button
                onClick={() => {
                  setYear(todayY);
                  setMonth(todayM);
                  setSelectedDate(today);
                }}
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full cursor-pointer"
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                {dict.todayBtn}
              </button>
            )}
          </div>

          <button
            onClick={() => shiftMonth(1)}
            className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {WEEKDAY_ORDER.map((dow) => (
            <div
              key={dow}
              className="text-[11px] font-semibold py-1"
              style={{ color: 'var(--ink-muted)' }}
            >
              {dict.weekdaysShort[dow]}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} />;
            const cellEvents = eventsByDate.get(cell.date) ?? [];
            const isSelected = cell.date === selectedDate;
            const isToday = cell.date === today;

            return (
              <button
                key={cell.date}
                onClick={() => setSelectedDate(cell.date)}
                className="flex flex-col items-center justify-start py-1.5 px-1 rounded-2xl min-h-[48px] transition cursor-pointer border"
                style={
                  isSelected
                    ? {
                        background: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                        borderColor: 'var(--accent)',
                      }
                    : isToday
                      ? {
                          background: 'var(--accent-soft)',
                          borderColor: 'var(--accent)',
                          color: 'var(--ink)',
                        }
                      : {
                          background: 'transparent',
                          borderColor: 'transparent',
                          color: 'var(--ink)',
                        }
                }
              >
                <span className="text-xs font-semibold">{cell.dayNum}</span>
                {cellEvents.length > 0 && (
                  <div className="flex items-center justify-center gap-0.5 mt-1 flex-wrap max-w-[28px]">
                    {cellEvents.slice(0, 4).map((ev, i) => {
                      const gColor = ev.task.group_id
                        ? groupMap.get(ev.task.group_id)?.color
                        : undefined;
                      return (
                        <span
                          key={`${ev.task.id}-${i}`}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--accent-contrast)'
                              : gColor || 'var(--accent)',
                          }}
                        />
                      );
                    })}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Tasks */}
      <div className="space-y-2.5">
        <h3 className="font-serif-organic text-xl font-semibold px-1 capitalize">
          {formatLongDate(selectedDate, lang)}
        </h3>

        {selectedEvents.length === 0 ? (
          <div className="lazure-card p-5 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
            {dict.nothingPlannedDay}
          </div>
        ) : (
          selectedEvents.map((ev) => (
            <TaskCard
              key={`${ev.date}-${ev.task.id}`}
              task={ev.task}
              group={ev.task.group_id ? groupMap.get(ev.task.group_id) : undefined}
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
          ))
        )}
      </div>
    </div>
  );
}
