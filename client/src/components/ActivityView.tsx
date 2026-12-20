import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { CompletionLog, Group, Language, Member } from '../../../shared/types';
import { api, type HistorySummary } from '../api/client';
import { fmt, t } from '../i18n/translations';
import { formatShortDate } from '../utils/dateHelpers';

interface ActivityViewProps {
  members: Member[];
  groups: Group[];
  lang: Language;
  refreshKey: number;
  onUndo: (id: number) => Promise<void>;
}

export function ActivityView({
  members,
  groups,
  lang,
  refreshKey,
  onUndo,
}: ActivityViewProps) {
  const dict = t(lang);
  const [daysWindow, setDaysWindow] = useState<30 | 90>(30);
  const [memberFilter, setMemberFilter] = useState<number | null>(null);
  const [groupFilter, setGroupFilter] = useState<number | null>(null);
  const [logs, setLogs] = useState<CompletionLog[]>([]);
  const [summary, setSummary] = useState<HistorySummary | null>(null);

  useEffect(() => {
    api
      .getHistory({ memberId: memberFilter, groupId: groupFilter, limit: 120 })
      .then(setLogs)
      .catch(() => setLogs([]));
  }, [memberFilter, groupFilter, refreshKey]);

  useEffect(() => {
    api
      .getHistorySummary(daysWindow)
      .then(setSummary)
      .catch(() => setSummary(null));
  }, [daysWindow, refreshKey]);

  const totalSummaryCount =
    summary?.byMember.reduce((sum, m) => sum + Number(m.count || 0), 0) ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-2 px-1">
        <div>
          <h2 className="font-serif-organic text-2xl font-semibold">{dict.historyTitle}</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            {dict.historySubtitle}
          </p>
        </div>

        <div className="flex rounded-full border p-0.5" style={{ borderColor: 'var(--border-soft)', background: 'var(--surface)' }}>
          {([30, 90] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDaysWindow(d)}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition"
              style={
                daysWindow === d
                  ? { background: 'var(--accent)', color: 'var(--accent-contrast)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              {d === 30 ? dict.last30Days : dict.last90Days}
            </button>
          ))}
        </div>
      </div>

      {/* Gentle partner contribution cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-3">
          {summary.byMember.map((m) => {
            const count = Number(m.count || 0);
            const pct = totalSummaryCount > 0 ? Math.round((count / totalSummaryCount) * 100) : 0;
            return (
              <div key={m.id} className="lazure-card p-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0"
                    style={{ background: `${m.color}26`, border: `1.5px solid ${m.color}88` }}
                  >
                    {m.avatar_emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif-organic text-lg font-semibold truncate">{m.name}</p>
                    <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                      {fmt(dict.completionsCount, { n: count })}
                    </p>
                  </div>
                </div>
                <div
                  className="mt-3 h-1.5 rounded-full overflow-hidden"
                  style={{ background: 'var(--surface-soft)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: m.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={memberFilter ?? ''}
          onChange={(e) => setMemberFilter(e.target.value ? Number(e.target.value) : null)}
          className="px-3.5 py-1.5 rounded-full border text-xs font-semibold"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border-soft)',
            color: 'var(--ink)',
          }}
        >
          <option value="">{dict.allPeople}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.avatar_emoji} {m.name}
            </option>
          ))}
        </select>

        <select
          value={groupFilter ?? ''}
          onChange={(e) => setGroupFilter(e.target.value ? Number(e.target.value) : null)}
          className="px-3.5 py-1.5 rounded-full border text-xs font-semibold"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border-soft)',
            color: 'var(--ink)',
          }}
        >
          <option value="">{dict.filterAll}</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {/* Completion Timeline */}
      {logs.length === 0 ? (
        <div className="lazure-card p-6 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
          {dict.noHistoryYet}
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((entry) => (
            <div
              key={entry.id}
              className="lazure-card px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0"
                  style={{
                    background: `${entry.member_color}24`,
                    border: `1.5px solid ${entry.member_color}80`,
                  }}
                >
                  {entry.member_emoji}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{entry.task_title}</p>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                      {entry.member_name}
                    </span>
                    {entry.group_name ? ` · ${entry.group_name}` : ''}
                    {' · '}
                    {formatShortDate(entry.completed_date, lang)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (window.confirm(dict.confirmUndo)) {
                    onUndo(entry.id);
                  }
                }}
                title={dict.undoBtn}
                className="p-2 rounded-full hover:bg-black/5 transition shrink-0 cursor-pointer"
                style={{ color: 'var(--ink-muted)' }}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
