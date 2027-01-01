// Compare this package with independent libraries. Run: npm install && npm run verify
import { HDate } from '@hebcal/core';
import bikramSambat from 'bikram-sambat';
import lunar from 'lunar-javascript';
import { fromDayNumber, toDayNumber } from '../src/index.js';

const SPELLING = { "Sh'vat": 'Shevat', Iyyar: 'Iyar', Tamuz: 'Tammuz' };
const day = (year, month, dayOfMonth) => toDayNumber({ calendar: 'gregorian', year, month, day: dayOfMonth });
const pad = (n) => String(n).padStart(2, '0');

const ethiopic = new Intl.DateTimeFormat('en-u-ca-ethiopic', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });

// bikram-sambat gives Baishakh 2062 BS 30 days and Jestha 32. Nepal Supreme Court judgments print
// dates that need 31 and 31: https://nkp.gov.np/full_detail/2305 and https://nkp.gov.np/full_detail/2409
// Both dates are fixed for each of these days, so any other difference still fails.
const KNOWN = {
  nepali: {
    first: day(2005, 5, 14),
    last: day(2005, 6, 14),
    ours: (n) => (n === day(2005, 5, 14) ? [2062, 1, 31] : [2062, 2, n - day(2005, 5, 14)]),
    theirs: (n) => [2062, 2, n - day(2005, 5, 14) + 1],
    note: '14 May to 14 June 2005, where we follow dates printed in Nepal Supreme Court judgments',
  },
};

const checks = {
  hebrew: [day(1924, 8, 1), day(2077, 11, 16), ({ year, month, day }) => {
    const date = new HDate(new Date(year, month - 1, day));
    return [date.getFullYear(), SPELLING[date.getMonthName()] ?? date.getMonthName(), date.getDate()];
  }],
  chinese: [day(1924, 8, 1), day(2077, 11, 16), ({ year, month, day }) => {
    const date = lunar.Solar.fromYmd(year, month, day).getLunar();
    const number = date.getMonth(); // negative in a leap month
    return [date.getYear(), number < 0 ? `Leap month ${-number}` : `Month ${number}`, date.getDay()];
  }],
  ethiopian: [toDayNumber({ calendar: 'ethiopian', year: 1000, month: 1, day: 1 }), toDayNumber({ calendar: 'ethiopian', year: 2991, month: 13, day: 5 }), ({ year, month, day }) => {
    const parts = Object.fromEntries(ethiopic.formatToParts(Date.UTC(year, month - 1, day)).map(({ type, value }) => [type, Number(value)]));
    return [parts.year, parts.month, parts.day];
  }],
  nepali: [day(1944, 4, 13), day(2034, 4, 13), ({ year, month, day }) => {
    const date = bikramSambat.toBik(`${year}-${pad(month)}-${pad(day)}`);
    return [date.year, date.month, date.day];
  }],
};

for (const [calendar, [first, last, theirs]] of Object.entries(checks)) {
  const known = KNOWN[calendar];
  let differences = 0;
  let knownDifferences = 0;
  for (let n = first; n <= last; n++) {
    const ours = fromDayNumber(calendar, n);
    const expected = theirs(fromDayNumber('gregorian', n));
    const month = typeof expected[1] === 'number' ? ours.month : ours.monthName;
    const actual = String([ours.year, month, ours.day]);
    if (actual === String(expected)) continue;
    if (known && n >= known.first && n <= known.last && actual === String(known.ours(n)) && String(expected) === String(known.theirs(n))) knownDifferences++;
    else differences++;
  }
  console.log(`${calendar}: ${last - first + 1} days, ${differences} ${known ? 'unexpected ' : ''}differences`);
  if (known) {
    const days = known.last - known.first + 1;
    console.log(`  known exception: ${knownDifferences} of ${days} days differ, ${known.note}`);
    if (knownDifferences !== days) process.exitCode = 1;
  }
  if (differences) process.exitCode = 1;
}
