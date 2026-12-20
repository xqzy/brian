import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type {
  AppSettings,
  CreateTaskInput,
  Group,
  Language,
  Member,
  Task,
} from '../../shared/types';
import { api } from './api/client';
import { fmt, t } from './i18n/translations';
import { applySeasonTheme, getCurrentSeason, SEASON_THEMES } from './theme/seasons';
import { formatShortDate, getLocalToday } from './utils/dateHelpers';
import { ProfilePicker } from './components/ProfilePicker';
import { SeasonBanner } from './components/SeasonBanner';
import { BottomNav, type NavTab } from './components/BottomNav';
import { TodayView } from './components/TodayView';
import { GroupsView } from './components/GroupsView';
import { CalendarView } from './components/CalendarView';
import { ActivityView } from './components/ActivityView';
import { SettingsView } from './components/SettingsView';
import { TaskModal } from './components/TaskModal';
import { VacationResumeModal } from './components/VacationResumeModal';

const STORAGE_MEMBER_KEY = 'brian_active_member_id';
const STORAGE_LANG_KEY = 'brian_language';

export function App() {
  const season = useMemo(() => getCurrentSeason(), []);
  const seasonTheme = SEASON_THEMES[season];

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'nl') return saved;
    return navigator.language.toLowerCase().startsWith('nl') ? 'nl' : 'en';
  });

  const [members, setMembers] = useState<Member[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    vacation_mode: false,
    vacation_started_at: null,
    vacation_note: '',
  });
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [activeMemberId, setActiveMemberId] = useState<number | null>(() => {
    const saved = localStorage.getItem(STORAGE_MEMBER_KEY);
    return saved ? Number(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultModalGroupId, setDefaultModalGroupId] = useState<number | null>(null);
  const [resumeVacationOpen, setResumeVacationOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const dict = t(lang);

  useEffect(() => {
    applySeasonTheme(seasonTheme);
  }, [seasonTheme]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const loadAll = useCallback(async () => {
    const [m, g, tk, st] = await Promise.all([
      api.getMembers(),
      api.getGroups(),
      api.getTasks(false),
      api.getSettings(),
    ]);
    setMembers(m);
    setGroups(g);
    setTasks(tk);
    setSettings(st);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    loadAll().finally(() => setLoading(false));
  }, [loadAll]);

  const changeLang = (next: Language) => {
    setLang(next);
    localStorage.setItem(STORAGE_LANG_KEY, next);
  };

  const toggleLang = () => changeLang(lang === 'en' ? 'nl' : 'en');

  const selectMember = (member: Member) => {
    setActiveMemberId(member.id);
    localStorage.setItem(STORAGE_MEMBER_KEY, String(member.id));
  };

  const activeMember = useMemo(
    () => members.find((m) => m.id === activeMemberId) ?? null,
    [members, activeMemberId]
  );

  const today = getLocalToday();
  const waitingBadge = useMemo(() => {
    if (settings.vacation_mode) return 0;
    return tasks.filter((tk) => tk.next_due_date && tk.next_due_date <= today).length;
  }, [tasks, today, settings.vacation_mode]);

  // Task handlers
  const handleComplete = async (task: Task, memberId: number) => {
    const person = members.find((m) => m.id === memberId);
    await api.completeTask(task.id, memberId);
    await loadAll();
    showToast(fmt(dict.completedToast, { name: person?.name ?? '' }));
  };

  const handleSkip = async (task: Task) => {
    await api.skipTask(task.id);
    await loadAll();
    showToast(dict.skippedToast);
  };

  const handleSnooze = async (task: Task, date: string) => {
    await api.snoozeTask(task.id, date);
    await loadAll();
    showToast(fmt(dict.snoozedToast, { date: formatShortDate(date, lang) }));
  };

  const handleToggleSubtask = async (taskId: number, subtaskId: number, isDone: boolean) => {
    setTasks((prev) =>
      prev.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              subtasks: tk.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, is_done: isDone } : s
              ),
            }
          : tk
      )
    );
    await api.toggleSubtask(taskId, subtaskId, isDone);
  };

  const handleSaveTask = async (data: CreateTaskInput, existingId?: number) => {
    if (existingId) {
      await api.updateTask(existingId, data);
    } else {
      await api.createTask(data);
    }
    await loadAll();
  };

  const handleDeleteTask = async (task: Task) => {
    await api.deleteTask(task.id);
    await loadAll();
  };

  const handleUndoCompletion = async (id: number) => {
    await api.undoCompletion(id);
    await loadAll();
    showToast(dict.undoneToast);
  };

  const openNewTask = (groupId: number | null = null) => {
    setEditingTask(null);
    setDefaultModalGroupId(groupId);
    setTaskModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setDefaultModalGroupId(task.group_id);
    setTaskModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <div className="text-center space-y-2">
          <img
            src="/art/icon-192.png"
            alt="Brian"
            className="w-16 h-16 rounded-2xl mx-auto shadow-md animate-pulse"
          />
          <p className="font-serif-organic text-2xl">{dict.appTitle}</p>
        </div>
      </div>
    );
  }

  if (!activeMember) {
    return (
      <ProfilePicker
        members={members}
        seasonTheme={seasonTheme}
        lang={lang}
        onSelect={selectMember}
        onToggleLang={toggleLang}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] pb-28">
      <SeasonBanner
        seasonTheme={seasonTheme}
        activeMember={activeMember}
        members={members}
        settings={settings}
        lang={lang}
        onSwitchMember={selectMember}
        onToggleLang={toggleLang}
        onOpenResumeVacation={() => setResumeVacationOpen(true)}
      />

      <main className="w-full max-w-2xl mx-auto px-4 pt-4">
        {activeTab === 'today' && (
          <TodayView
            tasks={tasks}
            groups={groups}
            members={members}
            activeMember={activeMember}
            vacationMode={settings.vacation_mode}
            lang={lang}
            onOpenCalendar={() => setActiveTab('calendar')}
            onComplete={handleComplete}
            onSkip={handleSkip}
            onSnooze={handleSnooze}
            onToggleSubtask={handleToggleSubtask}
            onEdit={openEditTask}
            onDelete={handleDeleteTask}
          />
        )}

        {activeTab === 'groups' && (
          <GroupsView
            tasks={tasks}
            groups={groups}
            members={members}
            activeMember={activeMember}
            vacationMode={settings.vacation_mode}
            lang={lang}
            onComplete={handleComplete}
            onSkip={handleSkip}
            onSnooze={handleSnooze}
            onToggleSubtask={handleToggleSubtask}
            onEdit={openEditTask}
            onDelete={handleDeleteTask}
            onAddInGroup={(gid) => openNewTask(gid)}
            onUpdateGroupColor={async (group, color) => {
              await api.updateGroup(group.id, { name: group.name, icon: group.icon, color });
              await loadAll();
            }}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            groups={groups}
            members={members}
            activeMember={activeMember}
            vacationMode={settings.vacation_mode}
            lang={lang}
            refreshKey={refreshKey}
            onComplete={handleComplete}
            onSkip={handleSkip}
            onSnooze={handleSnooze}
            onToggleSubtask={handleToggleSubtask}
            onEdit={openEditTask}
            onDelete={handleDeleteTask}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityView
            members={members}
            groups={groups}
            lang={lang}
            refreshKey={refreshKey}
            onUndo={handleUndoCompletion}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            members={members}
            groups={groups}
            settings={settings}
            lang={lang}
            onChangeLang={changeLang}
            onEnableVacation={async (note) => {
              await api.setVacation({ enabled: true, note });
              await loadAll();
            }}
            onOpenResumeVacation={() => setResumeVacationOpen(true)}
            onCreateMember={async (data) => {
              await api.createMember(data);
              await loadAll();
            }}
            onUpdateMember={async (id, data) => {
              await api.updateMember(id, data);
              await loadAll();
            }}
            onDeleteMember={async (id) => {
              await api.deleteMember(id);
              await loadAll();
            }}
            onCreateGroup={async (data) => {
              await api.createGroup(data);
              await loadAll();
            }}
            onUpdateGroup={async (id, data) => {
              await api.updateGroup(id, data);
              await loadAll();
            }}
            onDeleteGroup={async (id) => {
              await api.deleteGroup(id);
              await loadAll();
            }}
          />
        )}
      </main>

      {/* Floating organic Add Task button */}
      {activeTab !== 'settings' && (
        <button
          onClick={() => openNewTask(null)}
          aria-label={dict.addTask}
          className="btn-organic fixed right-5 bottom-24 z-20 flex items-center gap-2 px-4 py-3.5 text-sm font-semibold cursor-pointer shadow-lg"
        >
          <Plus className="w-5 h-5" strokeWidth={2.4} />
          <span className="hidden sm:inline">{dict.addTask}</span>
        </button>
      )}

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        waitingBadge={waitingBadge}
        lang={lang}
      />

      {taskModalOpen && (
        <TaskModal
          initialTask={editingTask}
          defaultGroupId={defaultModalGroupId}
          groups={groups}
          members={members}
          lang={lang}
          onSave={handleSaveTask}
          onClose={() => setTaskModalOpen(false)}
        />
      )}

      {resumeVacationOpen && (
        <VacationResumeModal
          settings={settings}
          lang={lang}
          onConfirm={async (shift) => {
            await api.setVacation({ enabled: false, shift_due_dates: shift });
            setResumeVacationOpen(false);
            await loadAll();
          }}
          onClose={() => setResumeVacationOpen(false)}
        />
      )}

      {/* Gentle Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold shadow-lg border whitespace-nowrap"
          style={{
            background: 'var(--ink)',
            color: 'var(--bg-page)',
            borderColor: 'var(--border-soft)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
