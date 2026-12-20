import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { Group, Language, Member, Task } from '../../../shared/types';
import { getFestivalsForMonth, type AnthroposophicFestival } from '../../../shared/festivals';
import { api, type CalendarEvent } from '../api/client';
import { t } from '../i18n/translations';
import { formatLongDate, formatShortDate, getLocalToday } from '../utils/dateHelpers';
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

  const monthFestivals = useMemo(() => getFestivalsForMonth(year, month), [year, month]);

  const festivalsByDate = useMemo(() => {
    const map = new Map<string, AnthroposophicFestival[]>();
    for (const f of monthFestivals) {
      const list = map.get(f.date) ?? [];
      list.push(f);
      map.set(f.date, list);
    }
    return map;
  }, [monthFestivals]);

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
  const selectedFestivals = festivalsByDate.get(selectedDate) ?? [];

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
            const cellFestivals = festivalsByDate.get(cell.date) ?? [];
            const isSelected = cell.date === selectedDate;
            const isToday = cell.date === today;
            const hasMajorFestival = cellFestivals.some((f) => f.isMajor);

            return (
              <button
                key={cell.date}
                onClick={() => setSelectedDate(cell.date)}
                title={cellFestivals.map((f) => f.name[lang]).join(', ') || undefined}
                className="relative flex flex-col items-center justify-start py-1.5 px-1 rounded-2xl min-h-[52px] transition cursor-pointer border"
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
                      : cellFestivals.length > 0
                        ? {
                            background: hasMajorFestival
                              ? 'var(--notice-bg)'
                              : 'var(--surface-soft)',
                            borderColor: hasMajorFestival
                              ? 'var(--notice-border)'
                              : 'var(--border-soft)',
                            color: 'var(--ink)',
                          }
                        : {
                            background: 'transparent',
                            borderColor: 'transparent',
                            color: 'var(--ink)',
                          }
                }
              >
                <span className="text-xs font-semibold leading-none">{cell.dayNum}</span>

                {/* Festival emoji marker */}
                {cellFestivals.length > 0 && (
                  <span className="text-[11px] leading-none mt-1">
                    {cellFestivals[0].emoji}
                  </span>
                )}

                {/* Task dots */}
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

        {/* Festivals this month strip */}
        {monthFestivals.length > 0 && (
          <div
            className="mt-4 pt-3 border-t space-y-2"
            style={{ borderColor: 'var(--border-soft)' }}
          >
            <p
              className="text-[11px] uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5"
              style={{ color: 'var(--accent)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{dict.festivalsThisMonth}</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {monthFestivals.map((fest) => {
                const active = selectedDate === fest.date;
                return (
                  <button
                    key={fest.id}
                    type="button"
                    onClick={() => setSelectedDate(fest.date)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition cursor-pointer"
                    style={
                      active
                        ? {
                            background: 'var(--accent)',
                            color: 'var(--accent-contrast)',
                            borderColor: 'var(--accent)',
                          }
                        : fest.isMajor
                          ? {
                              background: 'var(--notice-bg)',
                              color: 'var(--notice-text)',
                              borderColor: 'var(--notice-border)',
                            }
                          : {
                              background: 'var(--surface-soft)',
                              color: 'var(--ink)',
                              borderColor: 'var(--border-soft)',
                            }
                    }
                  >
                    <span>{fest.emoji}</span>
                    <span className="font-semibold">{fest.name[lang]}</span>
                    <span className="opacity-75 text-[11px]">
                      {formatShortDate(fest.date, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Selected Day Festivals & Tasks */}
      <div className="space-y-2.5">
        <h3 className="font-serif-organic text-xl font-semibold px-1 capitalize">
          {formatLongDate(selectedDate, lang)}
        </h3>

        {selectedFestivals.map((fest) => (
          <div
            key={fest.id}
            className="lazure-card p-4 flex items-start gap-3"
            style={{
              background: fest.isMajor ? 'var(--notice-bg)' : 'var(--surface)',
              borderColor: fest.isMajor ? 'var(--notice-border)' : 'var(--border-soft)',
            }}
          >
            <span className="text-2xl leading-none mt-0.5 shrink-0">{fest.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-serif-organic text-xl font-semibold leading-tight">
                  {fest.name[lang]}
                </h4>
                {fest.isMajor && (
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      background: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    {dict.greatFestivalBadge}
                  </span>
                )}
              </div>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {fest.meaning[lang]}
              </p>
            </div>
          </div>
        ))}

        {selectedEvents.length === 0 ? (
          selectedFestivals.length === 0 && (
            <div className="lazure-card p-5 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
              {dict.nothingPlannedDay}
            </div>
          )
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
