export interface AnthroposophicFestival {
  id: string;
  date: string; // YYYY-MM-DD
  emoji: string;
  isMajor: boolean; // Rudolf Steiner's Four Great Seasonal Festivals (Easter, St. John's, Michaelmas, Christmas)
  name: {
    en: string;
    nl: string;
  };
  meaning: {
    en: string;
    nl: string;
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function fmtYmd(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function addDaysUtc(y: number, m: number, d: number, delta: number): string {
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return fmtYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/**
 * Anonymous Gregorian Easter algorithm (Meeus/Jones/Butcher) — exact for any Gregorian year.
 */
export function computeEasterSunday(year: number): { y: number; m: number; d: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=Mar, 4=Apr
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { y: year, m: month, d: day };
}

/**
 * Computes the 4 Sundays of Advent for a given year (the 4 Sundays preceding Dec 25).
 */
export function computeAdventSundays(year: number): string[] {
  const christmasDow = new Date(Date.UTC(year, 11, 25)).getUTCDay(); // 0=Sun..6=Sat
  // 4th Sunday of Advent is the Sunday strictly before Dec 25 (if Dec 25 is Sun, Dec 18; else most recent Sunday)
  const daysBackToFourth = christmasDow === 0 ? 7 : christmasDow;
  const fourth = addDaysUtc(year, 12, 25, -daysBackToFourth);
  const [y4, m4, d4] = fourth.split('-').map(Number);
  return [
    addDaysUtc(y4, m4, d4, -21),
    addDaysUtc(y4, m4, d4, -14),
    addDaysUtc(y4, m4, d4, -7),
    fourth,
  ];
}

/**
 * Returns the full Anthroposophic / Waldorf festival year (Jaarfeesten) for any calendar year,
 * combining fixed seasonal festivals and dynamically calculated Easter & Advent dates.
 */
export function getFestivalsForYear(year: number): AnthroposophicFestival[] {
  const easter = computeEasterSunday(year);
  const easterDate = fmtYmd(easter.y, easter.m, easter.d);
  const [advent1, advent2, advent3, advent4] = computeAdventSundays(year);

  const festivals: AnthroposophicFestival[] = [
    {
      id: 'epiphany',
      date: fmtYmd(year, 1, 6),
      emoji: '⭐',
      isMajor: false,
      name: { en: 'Epiphany (Three Kings)', nl: 'Driekoningen' },
      meaning: {
        en: 'Closing of the Twelve Holy Nights; honoring wisdom and following the guiding star.',
        nl: 'Afsluiting van de Twaalf Heilige Nachten; de drie wijzen volgen de ster naar het licht.',
      },
    },
    {
      id: 'candlemas',
      date: fmtYmd(year, 2, 2),
      emoji: '🕯️',
      isMajor: false,
      name: { en: 'Candlemas', nl: 'Maria Lichtmis' },
      meaning: {
        en: 'Midpoint of winter; lighting beeswax candles as the first quiet signs of spring stir beneath the earth.',
        nl: 'De winter is op zijn helft; het prille licht keert terug en de aarde bereidt zich voor op de lente.',
      },
    },
    {
      id: 'shrove-tuesday',
      date: addDaysUtc(easter.y, easter.m, easter.d, -47),
      emoji: '🎭',
      isMajor: false,
      name: { en: 'Shrove Tuesday / Carnival', nl: 'Vastenavond / Carnaval' },
      meaning: {
        en: 'Joyful threshold before the quiet inward preparation of Lent.',
        nl: 'Vrolijke overgang aan het einde van de winter, voor het begin van de vastentijd.',
      },
    },
    {
      id: 'spring-equinox',
      date: fmtYmd(year, 3, 20),
      emoji: '🌱',
      isMajor: false,
      name: { en: 'Spring Equinox', nl: 'Lente-equinox' },
      meaning: {
        en: 'Day and night in harmony as lengthening daylight awakens the earth.',
        nl: 'Dag en nacht in evenwicht; het groeiende licht wekt de aarde.',
      },
    },
    {
      id: 'palm-sunday',
      date: addDaysUtc(easter.y, easter.m, easter.d, -7),
      emoji: '🌿',
      isMajor: false,
      name: { en: 'Palm Sunday', nl: 'Palmpasen' },
      meaning: {
        en: 'Welcoming renewal with greenery, woven branches, and the traditional Palmpasen staff.',
        nl: 'Intocht van de lente met de versierde Palmpasenstok, buxus en het broodhaantje.',
      },
    },
    {
      id: 'good-friday',
      date: addDaysUtc(easter.y, easter.m, easter.d, -2),
      emoji: '🕊️',
      isMajor: false,
      name: { en: 'Good Friday', nl: 'Goede Vrijdag' },
      meaning: {
        en: 'Quiet contemplation and stillness on the threshold of renewal.',
        nl: 'Verstilling en bezinning aan de vooravond van vernieuwing.',
      },
    },
    {
      id: 'easter',
      date: easterDate,
      emoji: '🐣',
      isMajor: true,
      name: { en: 'Easter', nl: 'Pasen' },
      meaning: {
        en: 'Great Seasonal Festival of rebirth, transformation, and life awakening in spring.',
        nl: 'Groot jaarfeest van opstanding, vernieuwing en het ontwakende leven in de lente.',
      },
    },
    {
      id: 'ascension',
      date: addDaysUtc(easter.y, easter.m, easter.d, 39),
      emoji: '☁️',
      isMajor: false,
      name: { en: 'Ascension Day', nl: 'Hemelvaart' },
      meaning: {
        en: 'Rising outward into open sky, light, and widening horizons.',
        nl: 'Het verheffen van de geest en het openen naar de ruimte van de hemel.',
      },
    },
    {
      id: 'whitsun',
      date: addDaysUtc(easter.y, easter.m, easter.d, 49),
      emoji: '🕊️',
      isMajor: false,
      name: { en: 'Whitsun (Pentecost)', nl: 'Pinksteren' },
      meaning: {
        en: 'Festival of community, inspiration, and understanding from heart to heart.',
        nl: 'Feest van verbondenheid, bezieling, vriendschap en de bloeiende natuur.',
      },
    },
    {
      id: 'summer-solstice',
      date: fmtYmd(year, 6, 21),
      emoji: '☀️',
      isMajor: false,
      name: { en: 'Summer Solstice', nl: 'Zomerzonnewende' },
      meaning: {
        en: 'Longest day of the year as the sun reaches its highest arc.',
        nl: 'De langste dag van het jaar, wanneer de zon op haar hoogste punt staat.',
      },
    },
    {
      id: 'st-johns',
      date: fmtYmd(year, 6, 24),
      emoji: '🔥',
      isMajor: true,
      name: { en: 'St. John’s Tide (Midsummer)', nl: 'Sint-Jan (Midzomer)' },
      meaning: {
        en: 'Great Seasonal Festival of summer fullness, flower crowns, and midsummer fire before the earth breathes inward.',
        nl: 'Groot jaarfeest van zomerse overvloed, bloemenkransen en het Sint-Jansvuur op het hoogtepunt van het licht.',
      },
    },
    {
      id: 'autumn-equinox',
      date: fmtYmd(year, 9, 22),
      emoji: '🌾',
      isMajor: false,
      name: { en: 'Autumn Equinox', nl: 'Herfst-equinox' },
      meaning: {
        en: 'Balance of light and shadow as the harvest matures and nature turns inward.',
        nl: 'Evenwicht tussen dag en nacht; de aarde ademt in richting de herfst.',
      },
    },
    {
      id: 'michaelmas',
      date: fmtYmd(year, 9, 29),
      emoji: '⚔️',
      isMajor: true,
      name: { en: 'Michaelmas (St. Michael’s)', nl: 'Michaëlsfeest' },
      meaning: {
        en: 'Great Seasonal Festival of courage, willpower, harvest gratitude, and facing our inner dragons.',
        nl: 'Groot jaarfeest van moed, wilskracht, oogstdankbaarheid en het overwinnen van innerlijke draken.',
      },
    },
    {
      id: 'all-souls',
      date: fmtYmd(year, 11, 2),
      emoji: '🍂',
      isMajor: false,
      name: { en: 'All Souls’ Day', nl: 'Allerzielen' },
      meaning: {
        en: 'Warmly remembering departed loved ones as autumn deepens into quiet.',
        nl: 'In stilte en dankbaarheid gedenken van overleden dierbaren in de diepe herfst.',
      },
    },
    {
      id: 'martinmas',
      date: fmtYmd(year, 11, 11),
      emoji: '🏮',
      isMajor: false,
      name: { en: 'Martinmas (St. Martin’s)', nl: 'Sint-Maarten' },
      meaning: {
        en: 'Festival of compassion, sharing, and carrying our inner lantern light into November darkness.',
        nl: 'Feest van mededogen, delen en het dragen van een eigen lichtje met lampionnen in het donker.',
      },
    },
    {
      id: 'advent-1',
      date: advent1,
      emoji: '🪨',
      isMajor: false,
      name: { en: '1st Sunday of Advent', nl: '1e Advent' },
      meaning: {
        en: 'First Advent candle — honoring the quiet strength of the mineral kingdom and stones.',
        nl: 'Eerste adventskaars — de rust en stevigheid van stenen en mineralen; begin van de adventstijd.',
      },
    },
    {
      id: 'st-nicholas',
      date: fmtYmd(year, 12, 5),
      emoji: '🎁',
      isMajor: false,
      name: { en: 'St. Nicholas Eve', nl: 'Sinterklaas' },
      meaning: {
        en: 'Generosity, warm-hearted giving, and kind reflection in early winter.',
        nl: 'Vrijgevigheid, warmte en liefdevol geven in het begin van de donkere winter.',
      },
    },
    {
      id: 'advent-2',
      date: advent2,
      emoji: '🌿',
      isMajor: false,
      name: { en: '2nd Sunday of Advent', nl: '2e Advent' },
      meaning: {
        en: 'Second Advent candle — honoring the plant world and evergreen boughs in winter.',
        nl: 'Tweede adventskaars — de plantenwereld en het altijd groene takje in de winter.',
      },
    },
    {
      id: 'st-lucia',
      date: fmtYmd(year, 12, 13),
      emoji: '✨',
      isMajor: false,
      name: { en: 'St. Lucia’s Day', nl: 'Sint-Lucia' },
      meaning: {
        en: 'Bearer of light and warmth in the deepest darkness of December.',
        nl: 'Lichtdraagster die warmte en hoop brengt in de donkerste dagen van december.',
      },
    },
    {
      id: 'advent-3',
      date: advent3,
      emoji: '🦌',
      isMajor: false,
      name: { en: '3rd Sunday of Advent', nl: '3e Advent' },
      meaning: {
        en: 'Third Advent candle — honoring the animal kingdom and gentle companionship.',
        nl: 'Derde adventskaars — de dierenwereld en verbondenheid met al wat leeft.',
      },
    },
    {
      id: 'advent-4',
      date: advent4,
      emoji: '🕯️',
      isMajor: false,
      name: { en: '4th Sunday of Advent', nl: '4e Advent' },
      meaning: {
        en: 'Fourth Advent candle — honoring the human being and the Advent Spiral of inner light.',
        nl: 'Vierde adventskaars — de mens en de adventsspiraal van innerlijk licht.',
      },
    },
    {
      id: 'winter-solstice',
      date: fmtYmd(year, 12, 21),
      emoji: '❄️',
      isMajor: false,
      name: { en: 'Winter Solstice', nl: 'Winterzonnewende' },
      meaning: {
        en: 'Longest night of the year; the silent turning point where sunlight begins its return.',
        nl: 'Langste nacht van het jaar; het stille keerpunt waarop het licht weer begint te groeien.',
      },
    },
    {
      id: 'christmas',
      date: fmtYmd(year, 12, 25),
      emoji: '🌟',
      isMajor: true,
      name: { en: 'Christmas & Twelve Holy Nights', nl: 'Kerstmis & Twaalf Heilige Nachten' },
      meaning: {
        en: 'Great Seasonal Festival of inner light born in winter stillness, opening the Twelve Holy Nights (Dec 25 – Jan 6).',
        nl: 'Groot jaarfeest van de geboorte van het innerlijke licht en begin van de Twaalf Heilige Nachten (25 dec – 6 jan).',
      },
    },
  ];

  return festivals.sort((a, b) => a.date.localeCompare(b.date));
}

export function getFestivalsForMonth(year: number, month: number): AnthroposophicFestival[] {
  const prefix = `${year}-${pad2(month)}-`;
  return getFestivalsForYear(year).filter((f) => f.date.startsWith(prefix));
}

export function getFestivalsForDate(dateStr: string): AnthroposophicFestival[] {
  const year = Number(dateStr.slice(0, 4));
  return getFestivalsForYear(year).filter((f) => f.date === dateStr);
}
