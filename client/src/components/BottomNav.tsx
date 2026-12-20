import { CalendarDays, Clock, Home, LayoutGrid, Settings } from 'lucide-react';
import type { Language } from '../../../shared/types';
import { t } from '../i18n/translations';

export type NavTab = 'today' | 'groups' | 'calendar' | 'activity' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  waitingBadge: number;
  lang: Language;
}

export function BottomNav({ activeTab, onChange, waitingBadge, lang }: BottomNavProps) {
  const dict = t(lang);

  const items: Array<{ id: NavTab; label: string; Icon: typeof Home; badge?: number }> = [
    { id: 'today', label: dict.navToday, Icon: Home, badge: waitingBadge },
    { id: 'groups', label: dict.navGroups, Icon: LayoutGrid },
    { id: 'calendar', label: dict.navCalendar, Icon: CalendarDays },
    { id: 'activity', label: dict.navActivity, Icon: Clock },
    { id: 'settings', label: dict.navSettings, Icon: Settings },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t safe-bottom"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border-soft)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div className="max-w-2xl mx-auto px-2 pt-2 flex items-center justify-around">
        {items.map(({ id, label, Icon, badge }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className="relative flex flex-col items-center justify-center px-3 py-1.5 rounded-2xl transition-all cursor-pointer min-w-[60px]"
              style={{
                color: active ? 'var(--accent)' : 'var(--ink-muted)',
                background: active ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
                {badge !== undefined && badge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
                    style={{
                      background: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold mt-0.5">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
