import { Palmtree } from 'lucide-react';
import type { AppSettings, Language, Member } from '../../../shared/types';
import type { SeasonTheme } from '../theme/seasons';
import { t } from '../i18n/translations';
import { formatLongDate, formatShortDate, getLocalToday } from '../utils/dateHelpers';

interface SeasonBannerProps {
  seasonTheme: SeasonTheme;
  activeMember: Member;
  members: Member[];
  settings: AppSettings;
  lang: Language;
  onSwitchMember: (member: Member) => void;
  onToggleLang: () => void;
  onOpenResumeVacation: () => void;
}

export function SeasonBanner({
  seasonTheme,
  activeMember,
  members,
  settings,
  lang,
  onSwitchMember,
  onToggleLang,
  onOpenResumeVacation,
}: SeasonBannerProps) {
  const dict = t(lang);
  const seasonInfo = dict.seasons[seasonTheme.id];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? dict.goodMorning : hour < 18 ? dict.goodAfternoon : dict.goodEvening;
  const todayLabel = formatLongDate(getLocalToday(), lang);

  const cycleMember = () => {
    if (members.length <= 1) return;
    const idx = members.findIndex((m) => m.id === activeMember.id);
    const next = members[(idx + 1) % members.length];
    onSwitchMember(next);
  };

  return (
    <header className="w-full max-w-2xl mx-auto px-4 pt-3">
      <div className="relative rounded-[28px] overflow-hidden shadow-md border" style={{ borderColor: 'var(--border-soft)' }}>
        <img
          src={seasonTheme.artwork}
          alt={seasonInfo.name}
          className="w-full h-40 sm:h-48 object-cover block"
        />
        <div
          className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5"
          style={{ background: seasonTheme.bannerOverlay }}
        >
          {/* Top utility row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img
                src="/art/icon-192.png"
                alt="Brian"
                className="w-7 h-7 rounded-xl shadow-sm border border-white/40 object-cover"
              />
              <span
                className="font-serif-organic text-lg font-semibold tracking-wide"
                style={{ color: seasonTheme.bannerText }}
              >
                {dict.appTitle}
              </span>
              <span
                className="text-[11px] uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full backdrop-blur-md"
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  color: seasonTheme.bannerText,
                }}
              >
                {seasonInfo.name}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language switcher */}
              <button
                onClick={onToggleLang}
                aria-label="Switch language"
                className="text-xs font-semibold px-2.5 py-1.5 rounded-full backdrop-blur-md transition hover:scale-105 cursor-pointer"
                style={{
                  background: 'rgba(255,255,255,0.22)',
                  color: seasonTheme.bannerText,
                }}
              >
                {lang.toUpperCase()}
              </button>

              {/* Quick 1-tap profile switcher */}
              <button
                onClick={cycleMember}
                title={dict.switchProfile}
                className="flex items-center gap-1.5 text-xs font-semibold pl-2 pr-3 py-1 rounded-full backdrop-blur-md transition hover:scale-105 cursor-pointer"
                style={{
                  background: 'rgba(255,255,255,0.25)',
                  color: seasonTheme.bannerText,
                }}
              >
                <span className="text-sm leading-none">{activeMember.avatar_emoji}</span>
                <span>{activeMember.name}</span>
              </button>
            </div>
          </div>

          {/* Greeting & date */}
          <div>
            <p
              className="text-xs uppercase tracking-[0.14em] opacity-90"
              style={{ color: seasonTheme.bannerSubtext }}
            >
              {todayLabel}
            </p>
            <h1
              className="font-serif-organic text-2xl sm:text-3xl font-semibold leading-tight mt-0.5"
              style={{ color: seasonTheme.bannerText }}
            >
              {greeting}, {activeMember.name}
            </h1>
            <p
              className="text-xs sm:text-sm italic mt-0.5 hidden sm:block"
              style={{ color: seasonTheme.bannerSubtext }}
            >
              {seasonInfo.quote}
            </p>
          </div>
        </div>
      </div>

      {/* Serene Vacation Mode Banner */}
      {settings.vacation_mode && (
        <div
          className="mt-3 px-4 py-3 rounded-[20px] border flex flex-wrap items-center justify-between gap-3"
          style={{
            background: 'var(--notice-bg)',
            borderColor: 'var(--notice-border)',
            color: 'var(--notice-text)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Palmtree className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">{dict.vacationActive}</p>
              <p className="text-xs opacity-85">
                {settings.vacation_started_at
                  ? `${dict.vacationSince} ${formatShortDate(settings.vacation_started_at, lang)}`
                  : ''}
                {settings.vacation_note ? ` · ${settings.vacation_note}` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onOpenResumeVacation}
            className="text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer transition hover:opacity-90"
            style={{
              background: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            {dict.vacationResume}
          </button>
        </div>
      )}
    </header>
  );
}
