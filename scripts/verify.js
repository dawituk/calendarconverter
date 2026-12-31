// Compare this package with independent libraries. Run: npm install && npm run verify
import { HDate } from '@hebcal/core';
import bikramSambat from 'bikram-sambat';
import lunar from 'lunar-javascript';
import { fromDayNumber, toDayNumber } from '../src/index.js';

const SPELLING = { "Sh'vat": 'Shevat', Iyyar: 'Iyar', Tamuz: 'Tammuz' };
const day = (year, month, dayOfMonth) => toDayNumber({ calendar: 'gregorian', year, month, day: dayOfMonth });
const pad = (n) => String(n).padStart(2, '0');

const ethiopic = new Intl.DateTimeFormat('en-u-ca-ethiopic', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });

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
  let differences = 0;
  for (let n = first; n <= last; n++) {
    const ours = fromDayNumber(calendar, n);
    const expected = theirs(fromDayNumber('gregorian', n));
    const month = typeof expected[1] === 'number' ? ours.month : ours.monthName;
    if (String([ours.year, month, ours.day]) !== String(expected)) differences++;
  }
  console.log(`${calendar}: ${last - first + 1} days, ${differences} differences`);
  if (differences) process.exitCode = 1;
}
