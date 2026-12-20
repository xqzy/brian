import test from 'node:test';
import assert from 'node:assert/strict';
import { ANTHROPOSOPHIC_QUOTES, getQuoteForDate } from '../../shared/quotes.js';
import {
  computeAdventSundays,
  computeEasterSunday,
  getFestivalsForMonth,
  getFestivalsForYear,
} from '../../shared/festivals.js';
import { addDays } from '../src/recurrence.js';

test('53 unique bilingual anthroposophic quotes with zero repeats across an entire calendar year', () => {
  assert.equal(ANTHROPOSOPHIC_QUOTES.length, 53);

  const uniqueEn = new Set(ANTHROPOSOPHIC_QUOTES.map((q) => q.en.trim()));
  const uniqueNl = new Set(ANTHROPOSOPHIC_QUOTES.map((q) => q.nl.trim()));
  assert.equal(uniqueEn.size, 53);
  assert.equal(uniqueNl.size, 53);

  for (const year of [2026, 2028]) {
    const isLeap = year % 4 === 0;
    const totalDays = isLeap ? 366 : 365;
    let date = `${year}-01-01`;
    const seenQuoteIds = new Set<number>();
    let prevId: number | null = null;

    for (let i = 0; i < totalDays; i++) {
      const { quote } = getQuoteForDate(date);
      if (quote.id !== prevId) {
        assert.equal(
          seenQuoteIds.has(quote.id),
          false,
          `Quote ${quote.id} repeated on ${date} in ${year}`
        );
        seenQuoteIds.add(quote.id);
        prevId = quote.id;
      }
      date = addDays(date, 1);
    }

    // All 53 distinct weekly quotes appear once per year
    assert.equal(seenQuoteIds.size, 53);
  }
});

test('computes Gregorian Easter Sunday and movable festivals accurately', () => {
  assert.deepEqual(computeEasterSunday(2026), { y: 2026, m: 4, d: 5 });
  assert.deepEqual(computeEasterSunday(2027), { y: 2027, m: 3, d: 28 });
  assert.deepEqual(computeEasterSunday(2028), { y: 2028, m: 4, d: 16 });

  const f2026 = getFestivalsForYear(2026);
  const byId = new Map(f2026.map((f) => [f.id, f.date]));

  assert.equal(byId.get('epiphany'), '2026-01-06');
  assert.equal(byId.get('candlemas'), '2026-02-02');
  assert.equal(byId.get('palm-sunday'), '2026-03-29');
  assert.equal(byId.get('easter'), '2026-04-05');
  assert.equal(byId.get('ascension'), '2026-05-14');
  assert.equal(byId.get('whitsun'), '2026-05-24');
  assert.equal(byId.get('st-johns'), '2026-06-24');
  assert.equal(byId.get('michaelmas'), '2026-09-29');
  assert.equal(byId.get('martinmas'), '2026-11-11');
  assert.equal(byId.get('christmas'), '2026-12-25');
});

test('computes the 4 Sundays of Advent and December festivals accurately', () => {
  assert.deepEqual(computeAdventSundays(2026), [
    '2026-11-29',
    '2026-12-06',
    '2026-12-13',
    '2026-12-20',
  ]);

  const dec2026 = getFestivalsForMonth(2026, 12);
  const decIds = dec2026.map((f) => f.id);
  assert.ok(decIds.includes('st-nicholas'));
  assert.ok(decIds.includes('st-lucia'));
  assert.ok(decIds.includes('advent-4'));
  assert.ok(decIds.includes('winter-solstice'));
  assert.ok(decIds.includes('christmas'));
});
