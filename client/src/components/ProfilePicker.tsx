import type { Language, Member } from '../../../shared/types';
import type { SeasonTheme } from '../theme/seasons';
import { t } from '../i18n/translations';

interface ProfilePickerProps {
  members: Member[];
  seasonTheme: SeasonTheme;
  lang: Language;
  onSelect: (member: Member) => void;
  onToggleLang: () => void;
}

export function ProfilePicker({
  members,
  seasonTheme,
  lang,
  onSelect,
  onToggleLang,
}: ProfilePickerProps) {
  const dict = t(lang);
  const seasonInfo = dict.seasons[seasonTheme.id];

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-5 py-8">
      <div className="w-full max-w-md lazure-card overflow-hidden">
        {/* Seasonal Steiner watercolor artwork header */}
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={seasonTheme.artwork}
            alt={seasonInfo.name}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 flex flex-col justify-between p-5"
            style={{ background: seasonTheme.bannerOverlay }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs uppercase tracking-[0.18em] px-3 py-1 rounded-full backdrop-blur-md"
                style={{
                  background: 'rgba(255,255,255,0.22)',
                  color: seasonTheme.bannerText,
                }}
              >
                {seasonInfo.name}
              </span>
              <button
                onClick={onToggleLang}
                aria-label="Switch language"
                className="text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-md transition hover:scale-105 cursor-pointer"
                style={{
                  background: 'rgba(255,255,255,0.25)',
                  color: seasonTheme.bannerText,
                }}
              >
                {lang.toUpperCase()}
              </button>
            </div>
            <div>
              <h1
                className="font-serif-organic text-4xl font-semibold tracking-wide"
                style={{ color: seasonTheme.bannerText }}
              >
                {dict.appTitle}
              </h1>
              <p className="text-sm mt-0.5 italic" style={{ color: seasonTheme.bannerSubtext }}>
                {seasonInfo.quote}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h2 className="font-serif-organic text-2xl font-semibold text-center">
            {dict.whoIsHere}
          </h2>
          <p className="text-sm text-center mt-1.5" style={{ color: 'var(--ink-muted)' }}>
            {dict.chooseProfileHint}
          </p>

          <div className="grid grid-cols-2 gap-3.5 mt-6">
            {members.map((member) => (
              <button
                key={member.id}
                onClick={() => onSelect(member)}
                className="group flex flex-col items-center p-5 rounded-[22px] border transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                style={{
                  background: 'var(--surface-soft)',
                  borderColor: 'var(--border-soft)',
                }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-sm transition-transform group-hover:scale-105"
                  style={{
                    background: `${member.color}26`,
                    border: `2px solid ${member.color}88`,
                  }}
                >
                  {member.avatar_emoji}
                </div>
                <span className="mt-3 font-serif-organic text-xl font-semibold">
                  {member.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
