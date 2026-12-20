import { Sparkles } from 'lucide-react';
import type { Language } from '../../../shared/types';
import { getQuoteForDate } from '../../../shared/quotes';
import { getFestivalsForDate } from '../../../shared/festivals';
import { fmt, t } from '../i18n/translations';
import { getLocalToday } from '../utils/dateHelpers';

interface WeeklyQuoteCardProps {
  lang: Language;
  onOpenCalendar?: () => void;
}

export function WeeklyQuoteCard({ lang, onOpenCalendar }: WeeklyQuoteCardProps) {
  const dict = t(lang);
  const today = getLocalToday();
  const { quote, weekNumber } = getQuoteForDate(today);
  const todaysFestivals = getFestivalsForDate(today);

  return (
    <div className="space-y-2.5">
      {/* Celebratory warm banner when today is an anthroposophic festival */}
      {todaysFestivals.map((fest) => (
        <button
          key={fest.id}
          type="button"
          onClick={onOpenCalendar}
          className="w-full text-left px-4 py-3 rounded-[22px] border flex items-start gap-3 transition hover:brightness-[0.99] cursor-pointer"
          style={{
            background: 'var(--notice-bg)',
            borderColor: 'var(--notice-border)',
          }}
        >
          <span className="text-xl leading-none mt-0.5 shrink-0">{fest.emoji}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[10px] uppercase tracking-[0.14em] font-bold"
                style={{ color: 'var(--notice-text)' }}
              >
                {dict.todayFestivalBadge}
              </span>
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
            <p className="font-serif-organic text-lg font-semibold leading-snug mt-0.5">
              {fest.name[lang]}
            </p>
            <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {fest.meaning[lang]}
            </p>
          </div>
        </button>
      ))}

      {/* Weekly Anthroposophic Quote Card */}
      <blockquote
        className="lazure-card px-5 py-4 m-0 relative overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, var(--surface) 0%, var(--surface-soft) 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] font-semibold"
            style={{ color: 'var(--accent)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{dict.weeklyQuoteLabel}</span>
          </span>
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {fmt(dict.weekOfYear, { w: weekNumber })}
          </span>
        </div>

        <p className="font-serif-organic text-lg sm:text-[19px] italic leading-snug">
          “{lang === 'nl' ? quote.nl : quote.en}”
        </p>

        <footer
          className="mt-2 text-xs font-semibold flex items-center justify-end gap-1.5"
          style={{ color: 'var(--ink-muted)' }}
        >
          <span>— {quote.author}</span>
          {quote.source && <span className="font-normal opacity-80">({quote.source})</span>}
        </footer>
      </blockquote>
    </div>
  );
}
