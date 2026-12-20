export interface AnthroposophicQuote {
  id: number;
  en: string;
  nl: string;
  author: string;
  source?: string;
}

/**
 * 53 authentic quotes from Rudolf Steiner and respected anthroposophical authorities
 * (Bernard Lievegoed, Georg Kühlewind, Karl König, Owen Barfield, Ehrenfried Pfeiffer).
 *
 * Displayed on a weekly rhythm (1 unique quote per 7-day week of the calendar year:
 * days 1–7 -> index 0, ..., days 358–364 -> index 51, days 365–366 -> index 52).
 * Because there are 53 distinct quotes and weekIndex advances monotonically from 0 to 52,
 * no quote ever appears twice in the same calendar year.
 */
export const ANTHROPOSOPHIC_QUOTES: AnthroposophicQuote[] = [
  {
    id: 1,
    en: 'Study rhythm; rhythm carries life.',
    nl: 'Bestudeer het ritme; het ritme draagt het leven.',
    author: 'Rudolf Steiner',
    source: 'To Rudolf Hauschka',
  },
  {
    id: 2,
    en: 'One can develop love in the best possible way through gratitude.',
    nl: 'Liefde kan men het best ontwikkelen door dankbaarheid.',
    author: 'Rudolf Steiner',
  },
  {
    id: 3,
    en: 'We must recognize that every day of life has a special value. Each new day and each new year offers continual revelation.',
    nl: 'We mogen erkennen dat elke dag van het leven een bijzondere waarde heeft. Elke nieuwe dag en elk nieuw jaar biedt voortdurende openbaring.',
    author: 'Rudolf Steiner',
  },
  {
    id: 4,
    en: 'Seek the truly practical life, but seek it in such a way that it does not blind you to the spirit working in it.',
    nl: 'Zoek het werkelijk praktische leven, maar zoek het zo dat het je niet blind maakt voor de geest die erin werkzaam is.',
    author: 'Rudolf Steiner',
  },
  {
    id: 5,
    en: 'To truly know the world, look deeply within your own being; to truly know yourself, take real interest in the world.',
    nl: 'Wil je de wereld werkelijk kennen, kijk dan diep in je eigen wezen; wil je jezelf kennen, toon dan oprechte belangstelling voor de wereld.',
    author: 'Rudolf Steiner',
  },
  {
    id: 6,
    en: 'Love starts when we push aside our ego and make room for someone else.',
    nl: 'Liefde begint wanneer we ons ego opzijzetten en ruimte maken voor een ander.',
    author: 'Rudolf Steiner',
  },
  {
    id: 7,
    en: 'Feelings are for the soul what food is for the body.',
    nl: 'Gevoelens zijn voor de ziel wat voedsel is voor het lichaam.',
    author: 'Rudolf Steiner',
  },
  {
    id: 8,
    en: 'A healthy social life is found only when in the mirror of each soul the whole community finds its reflection, and when in the whole community the virtue of each one is living.',
    nl: 'Heilzaam is het slechts wanneer in de spiegel van de mensenziel zich de hele gemeenschap vormt, en in de gemeenschap de kracht van ieder afzonderlijk leeft.',
    author: 'Rudolf Steiner',
    source: 'The Social Ethic',
  },
  {
    id: 9,
    en: 'The fundamental maxim of free human beings is to live in love towards our actions, and to let live in the understanding of the other person’s will.',
    nl: 'De grondregel van vrije mensen is: leven in liefde voor het eigen handelen, en laten leven in begrip voor de wil van de ander.',
    author: 'Rudolf Steiner',
    source: 'The Philosophy of Freedom',
  },
  {
    id: 10,
    en: 'To wonder at beauty, stand guard over truth, look up to the noble, resolve on the good: this leads us to purpose in living, to right in our doing, to peace in our feeling, to light in our thinking.',
    nl: 'Het schone bewonderen, het ware behoeden, het edele vereren, het goede besluiten: zij voeren de mens in leven tot doelen, in daden tot juistheid, in voelen tot vrede, in denken tot licht.',
    author: 'Rudolf Steiner',
  },
  {
    id: 11,
    en: 'Without a feeling of first wonder and then reverence for the universe, our thinking cannot penetrate to reality.',
    nl: 'Zonder eerst een gevoel van verwondering en daarna eerbied voor de wereld kan ons denken niet tot de werkelijkheid doordringen.',
    author: 'Rudolf Steiner',
  },
  {
    id: 12,
    en: 'When out of farthest worlds the Sun communes with sense of Man, and joy from depths of soul becomes united with the light, then crowding outward from the self, the soul finds soul-existence.',
    nl: 'Wanneer uit wereldwijde ruimten de zon spreekt tot de mensenzin, en vreugde uit de zielengrond zich met het licht verenigt, dan vindt de ziel haar eigen wezen.',
    author: 'Rudolf Steiner',
    source: 'Calendar of the Soul, Verse 1',
  },
  {
    id: 13,
    en: 'The plant realm is the soul world of the Earth made visible.',
    nl: 'Het plantenrijk is de zichtbaar geworden zielenwereld van de aarde.',
    author: 'Rudolf Steiner',
  },
  {
    id: 14,
    en: 'Look at the plant; its form expresses the living memories of the entire process of evolution.',
    nl: 'Kijk naar de plant; haar vorm drukt de levende herinneringen van het hele ontwikkelingsproces uit.',
    author: 'Rudolf Steiner',
  },
  {
    id: 15,
    en: 'When we look at a tree, it is as if someone had taken the meadow, lifted it up, and rounded it into an arch.',
    nl: 'Wanneer we naar een boom kijken, is het alsof iemand de weide heeft opgetild en tot een gewelf heeft afgerond.',
    author: 'Rudolf Steiner',
  },
  {
    id: 16,
    en: 'Receive the children in reverence, educate them in love, and send them forth in freedom.',
    nl: 'Ontvang de kinderen in eerbied, voed ze op in liefde, en laat ze gaan in vrijheid.',
    author: 'Rudolf Steiner',
  },
  {
    id: 17,
    en: 'From thee stream light and strength; to thee rise love and thanks.',
    nl: 'Van u stromen licht en kracht; tot u stijgen liefde en dank.',
    author: 'Rudolf Steiner',
    source: 'Morning Verse',
  },
  {
    id: 18,
    en: 'Your biography is like a symphony of which you are the sole composer. Consciously or unconsciously, you are the designer of your own fate.',
    nl: 'Je biografie is als een symfonie waarvan jijzelf de componist bent. Bewust of onbewust ben je de vormgever van je eigen levensloop.',
    author: 'Bernard Lievegoed',
  },
  {
    id: 19,
    en: 'Knowing the right thing is different from doing good.',
    nl: 'Weten wat juist is, is iets anders dan het goede doen.',
    author: 'Bernard Lievegoed',
  },
  {
    id: 20,
    en: 'Wherever love and compassion are active in life, we can perceive the magic breath of the spirit blowing through the sense world.',
    nl: 'Overal waar liefde en mededogen in het leven werkzaam zijn, kunnen we de adem van de geest door de zintuiglijke wereld voelen waaien.',
    author: 'Rudolf Steiner',
  },
  {
    id: 21,
    en: 'Reverence awakens in the soul a sympathetic power through which we attract qualities in the beings around us which would otherwise remain concealed.',
    nl: 'Eerbied wekt in de ziel een meevoelende kracht waardoor wij eigenschappen in de wezens om ons heen aantrekken die anders verborgen zouden blijven.',
    author: 'Rudolf Steiner',
  },
  {
    id: 22,
    en: 'What in nature appears in the course of time as the alternation of summer and winter becomes in the human being the rhythm of outer and inner life.',
    nl: 'Wat in de natuur verschijnt als de afwisseling van zomer en winter, wordt in de mens het ritme van uiterlijk en innerlijk leven.',
    author: 'Rudolf Steiner',
  },
  {
    id: 23,
    en: 'Love is to the world what the Sun is for outer life. No soul could thrive if love departed from the world. Love is the moral Sun of the world.',
    nl: 'Liefde is voor de wereld wat de zon is voor het uiterlijke leven. Geen ziel zou kunnen bloeien zonder liefde. Liefde is de morele zon van de wereld.',
    author: 'Rudolf Steiner',
  },
  {
    id: 24,
    en: 'In every ray of sunlight there streams down to earth the power of love; the sun could never send down merely physical light.',
    nl: 'In elke zonnestraal stroomt de kracht van liefde naar de aarde; de zon zou nooit alleen maar fysiek licht kunnen zenden.',
    author: 'Rudolf Steiner',
  },
  {
    id: 25,
    en: 'I can see, in looking upwards, in the sun’s bright sphere the mighty cosmic heart. I can feel, looking inwards, in the heart’s warm life: the ensouled sun of human beings.',
    nl: 'Omhoogziend mag ik in het stralende licht van de zon het machtige kosmische hart zien; naar binnen voelend in het warme hart de bezielde zon van de mens.',
    author: 'Rudolf Steiner',
  },
  {
    id: 26,
    en: 'With all the knowledge that science can now provide, we must acknowledge that we are just at the beginning of our understanding of soil as a living dynamic system.',
    nl: 'Ondanks alle kennis die de wetenschap ons geeft, moeten we erkennen dat we pas aan het begin staan van het begrijpen van de bodem als een levend, dynamisch geheel.',
    author: 'Ehrenfried Pfeiffer',
  },
  {
    id: 27,
    en: 'The future needs more active farmers and gardeners who consciously create an attitude of responsibility within themselves so that they become guardians of the soil and true friends of nature.',
    nl: 'De toekomst vraagt om bewuste tuinierders en boeren die een houding van verantwoordelijkheid ontwikkelen, zodat zij hoeders van de aarde en ware vrienden van de natuur worden.',
    author: 'Rudolf Steiner',
  },
  {
    id: 28,
    en: 'The outer world, with all its phenomena, is filled with divine splendour, but we must have experienced the divine within ourselves before we can discover it in our environment.',
    nl: 'De buitenwereld is in al haar verschijnselen vervuld van goddelijke pracht, maar we moeten het goddelijke eerst in onszelf ervaren voordat we het om ons heen kunnen ontdekken.',
    author: 'Rudolf Steiner',
    source: 'Theosophy',
  },
  {
    id: 29,
    en: 'Thought must be permeated with feeling; otherwise it will not pass into the realm of soul and it will be stillborn thought.',
    nl: 'Het denken moet doordrongen zijn van gevoel; anders dringt het niet door in de ziel en blijft het een levenloze gedachte.',
    author: 'Rudolf Steiner',
  },
  {
    id: 30,
    en: 'Anthroposophy was given to thinking as an idea and, through thinking, to the heart as a luminous warmth.',
    nl: 'De antroposofie is aan het denken geschonken als een idee en, via het denken, aan het hart als een lichtende warmte.',
    author: 'Georg Kühlewind',
  },
  {
    id: 31,
    en: 'When the human being hears music, he has a sense of wellbeing, because these tones harmonize with what he has experienced in the world of his spiritual home.',
    nl: 'Wanneer de mens muziek hoort, ervaart hij een gevoel van welbehagen, omdat deze klanken harmoniëren met zijn geestelijke thuis.',
    author: 'Rudolf Steiner',
  },
  {
    id: 32,
    en: 'The task of art is to take hold of the shining, radiance, and manifestation of that which as spirit weaves and lives throughout the world. All genuine art seeks the spirit.',
    nl: 'De taak van de kunst is de glans en uitstraling te vatten van datgene wat als geest door de wereld weeft en leeft. Alle echte kunst zoekt de geest.',
    author: 'Rudolf Steiner',
  },
  {
    id: 33,
    en: 'There slumber in every human being faculties by means of which one can acquire a knowledge of higher worlds.',
    nl: 'In ieder mens sluimeren vermogens waardoor hij kennis van hogere werelden kan verwerven.',
    author: 'Rudolf Steiner',
    source: 'How to Know Higher Worlds',
  },
  {
    id: 34,
    en: 'The learner must be able each moment to make himself a perfectly empty vessel into which the new world flows.',
    nl: 'Wie wil leren moet op elk moment een open, leeg vat kunnen zijn waarin de nieuwe wereld kan binnenstromen.',
    author: 'Rudolf Steiner',
    source: 'How to Know Higher Worlds',
  },
  {
    id: 35,
    en: 'It will always be seen that those who truly know are the most humble of people.',
    nl: 'Het zal altijd blijken dat degenen die werkelijk weten, de meest nederige mensen zijn.',
    author: 'Rudolf Steiner',
  },
  {
    id: 36,
    en: 'The obvious is the hardest thing of all to point out to anyone who has genuinely lost sight of it.',
    nl: 'Het vanzelfsprekende is het allerlastigst om aan te wijzen voor iemand die het werkelijk uit het oog heeft verloren.',
    author: 'Owen Barfield',
  },
  {
    id: 37,
    en: 'When human beings meet together seeking the spirit with unity of purpose, then they will also find their way to each other.',
    nl: 'Wanneer mensen elkaar ontmoeten en eensgezind het geestelijke zoeken, dan zullen zij ook de weg naar elkaar vinden.',
    author: 'Rudolf Steiner',
  },
  {
    id: 38,
    en: 'We need to join together in communities governed by spiritual principles that incite us to strive together and work for each other.',
    nl: 'We mogen ons verbinden in gemeenschappen gedragen door geestelijke waarden, die ons aanmoedigen om samen te streven en voor elkaar te werken.',
    author: 'Karl König',
  },
  {
    id: 39,
    en: 'It is part of what we must learn in this age: to live out of pure trust—trust in the ever-present help of the spiritual world. Truly, nothing else will do, if our courage is not to fail us.',
    nl: 'Het behoort tot wat wij in deze tijd mogen leren: leven vanuit zuiver vertrouwen, opdat onze moed ons niet verlaat.',
    author: 'Rudolf Steiner',
  },
  {
    id: 40,
    en: 'We must eradicate root and branch any fear and dread in our soul concerning the future that is coming towards us, and anticipate with equanimity whatever may come.',
    nl: 'We mogen elke angst en zorg over de toekomst uit onze ziel wegnemen en met innerlijke rust tegemoet treden wat op ons afkomt.',
    author: 'Rudolf Steiner',
  },
  {
    id: 41,
    en: 'To be free is to be capable of thinking one’s own thoughts—not merely the thoughts of habit or society, but thoughts born from one’s deepest, truest self.',
    nl: 'Vrij zijn betekent in staat zijn je eigen gedachten te denken—niet slechts gedachten van gewoonte of omgeving, maar geboren uit je diepste zelf.',
    author: 'Rudolf Steiner',
    source: 'The Philosophy of Freedom',
  },
  {
    id: 42,
    en: 'Truth is a free creation of the human spirit, that never would exist at all if we did not generate it ourselves.',
    nl: 'Waarheid is een vrije schepping van de menselijke geest, die helemaal niet zou bestaan als wij haar niet zelf voortbrachten.',
    author: 'Rudolf Steiner',
    source: 'Truth and Knowledge',
  },
  {
    id: 43,
    en: 'Our highest endeavor must be to develop free human beings who are able of themselves to impart purpose and direction to their lives.',
    nl: 'Ons hoogste streven moet zijn om vrije mensen te ontwikkelen die vanuit zichzelf zin en richting aan hun leven kunnen geven.',
    author: 'Rudolf Steiner',
  },
  {
    id: 44,
    en: 'The need for imagination, a sense of truth, and a feeling of responsibility—these three forces are the very nerve of education.',
    nl: 'Verbeeldingskracht, waarheidszin en verantwoordelijkheidsgevoel—deze drie krachten vormen de levensader van opvoeding en vorming.',
    author: 'Rudolf Steiner',
  },
  {
    id: 45,
    en: 'In the future no human being is to find peace in the enjoyment of happiness if others beside him are unhappy.',
    nl: 'In de toekomst zal geen mens werkelijk vrede vinden in het genieten van geluk zolang anderen naast hem ongelukkig zijn.',
    author: 'Rudolf Steiner',
  },
  {
    id: 46,
    en: 'You will not be good guides if you focus only on what you do and not upon who you are.',
    nl: 'Je bent pas een goede gids wanneer je niet alleen let op wat je doet, maar vooral op wie je bent.',
    author: 'Rudolf Steiner',
  },
  {
    id: 47,
    en: 'Reverence, enthusiasm, and a sense of guardianship—these three are the healing remedy in the soul.',
    nl: 'Eerbied, geestdrift en een gevoel van hoederschap—deze drie vormen het helende middel in de ziel.',
    author: 'Rudolf Steiner',
  },
  {
    id: 48,
    en: 'The aim of studying anthroposophy is not knowledge considered merely as information, but an activity, a living event.',
    nl: 'Het doel van het bestuderen van de antroposofie is niet kennis als losse informatie, maar een innerlijke activiteit, een levende gebeurtenis.',
    author: 'Georg Kühlewind',
  },
  {
    id: 49,
    en: 'Control of thought, steadiness of will, calmness in joy and sorrow, positiveness in judging the world, and openness toward life.',
    nl: 'Beheersing van het denken, vastheid van de wil, gelijkmoedigheid in vreugde en verdriet, een open positieve blik en onbevangenheid jegens het leven.',
    author: 'Rudolf Steiner',
    source: 'The Six Basic Exercises',
  },
  {
    id: 50,
    en: 'A spiritual view of the world alone can produce something that gives rise to harmony, peace, and love.',
    nl: 'Een geestelijke levensbeschouwing brengt datgene voort waaruit harmonie, vrede en liefde ontstaan.',
    author: 'Rudolf Steiner',
  },
  {
    id: 51,
    en: 'The body is not merely a vesture; it is the living instrument of the Spirit.',
    nl: 'Het lichaam is niet slechts een omhulsel; het is het levende instrument van de geest.',
    author: 'Rudolf Steiner',
  },
  {
    id: 52,
    en: 'Anthroposophy is a path of knowledge, to guide the spiritual in the human being to the spiritual in the universe.',
    nl: 'Antroposofie is een kenweg die het geestelijke in de mens wil verbinden met het geestelijke in het universum.',
    author: 'Rudolf Steiner',
  },
  {
    id: 53,
    en: 'The stars once spoke to humanity. It is world destiny that they are silent now, but in their silence there grows and ripens what humanity speaks to the stars.',
    nl: 'De sterren spraken eens tot de mens. Het is wereldbestemming dat zij nu zwijgen, maar in hun zwijgen groeit en rijpt wat de mens tot de sterren spreekt.',
    author: 'Rudolf Steiner',
  },
];

/**
 * Computes day of year (1..366) from a local YYYY-MM-DD string.
 */
export function getDayOfYear(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = Date.UTC(y, 0, 1);
  const current = Date.UTC(y, m - 1, d);
  return Math.floor((current - start) / 86400000) + 1;
}

/**
 * Returns the quote for the given date (YYYY-MM-DD) on a weekly rhythm.
 * Week index runs 0..52 across days 1..366 (53 distinct slots), matching the 53 quotes
 * so a quote NEVER repeats within a single calendar year.
 */
export function getQuoteForDate(dateStr: string): {
  quote: AnthroposophicQuote;
  weekNumber: number;
  totalQuotes: number;
} {
  const doy = getDayOfYear(dateStr);
  const weekIndex = Math.min(ANTHROPOSOPHIC_QUOTES.length - 1, Math.floor((doy - 1) / 7));
  return {
    quote: ANTHROPOSOPHIC_QUOTES[weekIndex],
    weekNumber: weekIndex + 1,
    totalQuotes: ANTHROPOSOPHIC_QUOTES.length,
  };
}
