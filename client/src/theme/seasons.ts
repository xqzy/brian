import type { Season } from '../../../shared/types';

export interface SeasonTheme {
  id: Season;
  artwork: string;
  // Goethean / Lazure color palette tokens
  pageBg: string;
  washA: string;
  washB: string;
  washC: string;
  surface: string;
  surfaceSoft: string;
  border: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  accentContrast: string;
  warmNoticeBg: string;
  warmNoticeBorder: string;
  warmNoticeText: string;
  bannerOverlay: string;
  bannerText: string;
  bannerSubtext: string;
}

/**
 * Automatically determines the current season based on Northern Hemisphere
 * astronomical equinoxes & solstices.
 */
export function getCurrentSeason(date: Date = new Date()): Season {
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate();
  const md = month * 100 + day;

  if (md >= 320 && md <= 620) return 'spring';
  if (md >= 621 && md <= 921) return 'summer';
  if (md >= 922 && md <= 1220) return 'autumn';
  return 'winter';
}

export const SEASON_THEMES: Record<Season, SeasonTheme> = {
  spring: {
    id: 'spring',
    artwork: '/art/spring.jpg',
    pageBg: '#FBF8F1',
    washA: 'rgba(186, 217, 174, 0.34)', // tender birch green
    washB: 'rgba(244, 198, 189, 0.30)', // apple blossom peach-rose
    washC: 'rgba(247, 232, 172, 0.32)', // soft morning lemon
    surface: 'rgba(255, 253, 248, 0.88)',
    surfaceSoft: 'rgba(245, 248, 240, 0.80)',
    border: 'rgba(126, 154, 114, 0.24)',
    ink: '#353C31',
    inkMuted: '#687362',
    accent: '#5E8658',
    accentSoft: 'rgba(94, 134, 88, 0.14)',
    accentContrast: '#FFFDF8',
    warmNoticeBg: 'rgba(242, 205, 188, 0.34)',
    warmNoticeBorder: 'rgba(199, 126, 102, 0.35)',
    warmNoticeText: '#8E4B38',
    bannerOverlay: 'linear-gradient(180deg, rgba(255,252,245,0.12) 0%, rgba(44,58,41,0.52) 100%)',
    bannerText: '#FFFDF7',
    bannerSubtext: 'rgba(255, 252, 244, 0.90)',
  },
  summer: {
    id: 'summer',
    artwork: '/art/summer.jpg',
    pageBg: '#FCF9F0',
    washA: 'rgba(248, 215, 138, 0.36)', // sun-drenched gold
    washB: 'rgba(164, 199, 224, 0.28)', // cerulean sky
    washC: 'rgba(242, 186, 146, 0.28)', // warm honey apricot
    surface: 'rgba(255, 253, 247, 0.89)',
    surfaceSoft: 'rgba(252, 246, 230, 0.82)',
    border: 'rgba(176, 143, 86, 0.24)',
    ink: '#3E3629',
    inkMuted: '#756852',
    accent: '#B77B2B',
    accentSoft: 'rgba(183, 123, 43, 0.14)',
    accentContrast: '#FFFDF8',
    warmNoticeBg: 'rgba(245, 202, 152, 0.36)',
    warmNoticeBorder: 'rgba(196, 122, 62, 0.36)',
    warmNoticeText: '#8C4E1F',
    bannerOverlay: 'linear-gradient(180deg, rgba(255,250,240,0.08) 0%, rgba(56,44,24,0.56) 100%)',
    bannerText: '#FFFDF7',
    bannerSubtext: 'rgba(255, 251, 242, 0.92)',
  },
  autumn: {
    id: 'autumn',
    artwork: '/art/autumn.jpg',
    pageBg: '#FAF5EE',
    washA: 'rgba(227, 168, 114, 0.34)', // glowing ochre & amber
    washB: 'rgba(189, 136, 147, 0.25)', // twilight plum-rose
    washC: 'rgba(214, 138, 102, 0.26)', // russet terracotta
    surface: 'rgba(255, 251, 245, 0.89)',
    surfaceSoft: 'rgba(248, 239, 229, 0.82)',
    border: 'rgba(163, 107, 76, 0.24)',
    ink: '#3D2E27',
    inkMuted: '#755D52',
    accent: '#A65836',
    accentSoft: 'rgba(166, 88, 54, 0.14)',
    accentContrast: '#FFFBF5',
    warmNoticeBg: 'rgba(235, 185, 148, 0.36)',
    warmNoticeBorder: 'rgba(178, 94, 56, 0.36)',
    warmNoticeText: '#853D21',
    bannerOverlay: 'linear-gradient(180deg, rgba(60,36,28,0.12) 0%, rgba(54,32,24,0.62) 100%)',
    bannerText: '#FFFBF5',
    bannerSubtext: 'rgba(255, 246, 236, 0.90)',
  },
  winter: {
    id: 'winter',
    artwork: '/art/winter.jpg',
    pageBg: '#F6F7FA',
    washA: 'rgba(148, 173, 209, 0.32)', // serene Prussian frost blue
    washB: 'rgba(187, 173, 206, 0.26)', // twilight frost lavender
    washC: 'rgba(242, 204, 138, 0.28)', // warm beeswax candlelight gold
    surface: 'rgba(253, 253, 255, 0.89)',
    surfaceSoft: 'rgba(240, 243, 249, 0.84)',
    border: 'rgba(98, 120, 156, 0.24)',
    ink: '#2A3342',
    inkMuted: '#5D6B80',
    accent: '#46648C',
    accentSoft: 'rgba(70, 100, 140, 0.14)',
    accentContrast: '#FDFEFF',
    warmNoticeBg: 'rgba(245, 214, 156, 0.36)',
    warmNoticeBorder: 'rgba(184, 136, 62, 0.38)',
    warmNoticeText: '#7A5419',
    bannerOverlay: 'linear-gradient(180deg, rgba(25,38,62,0.14) 0%, rgba(24,35,56,0.62) 100%)',
    bannerText: '#FDFBF5',
    bannerSubtext: 'rgba(244, 247, 255, 0.90)',
  },
};

export function applySeasonTheme(theme: SeasonTheme): void {
  const root = document.documentElement;
  root.style.setProperty('--bg-page', theme.pageBg);
  root.style.setProperty('--wash-a', theme.washA);
  root.style.setProperty('--wash-b', theme.washB);
  root.style.setProperty('--wash-c', theme.washC);
  root.style.setProperty('--surface', theme.surface);
  root.style.setProperty('--surface-soft', theme.surfaceSoft);
  root.style.setProperty('--border-soft', theme.border);
  root.style.setProperty('--ink', theme.ink);
  root.style.setProperty('--ink-muted', theme.inkMuted);
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--accent-soft', theme.accentSoft);
  root.style.setProperty('--accent-contrast', theme.accentContrast);
  root.style.setProperty('--notice-bg', theme.warmNoticeBg);
  root.style.setProperty('--notice-border', theme.warmNoticeBorder);
  root.style.setProperty('--notice-text', theme.warmNoticeText);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme.pageBg);
  }
}
