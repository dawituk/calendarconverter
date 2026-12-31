// Write dataset/calendar-date-conversion.csv, one row for each day.
import { writeFileSync } from 'node:fs';
import { fromDayNumber, julianDayNumber, toDayNumber, weekday } from '../src/index.js';

const at = (year, month, day) => toDayNumber({ calendar: 'gregorian', year, month, day });
const FIRST = at(1924, 8, 1);
const LAST = at(2077, 11, 16);
const NEPALI_PROVISIONAL_FROM = toDayNumber({ calendar: 'nepali', year: 2084, month: 1, day: 1 });
const iso = ({ year, month, day }) => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const lines = ['gregorian_date,weekday,julian_day_number,hijri_year,hijri_month,hijri_day,hebrew_year,hebrew_month_name,hebrew_day,ethiopian_year,ethiopian_month,ethiopian_day,chinese_year,chinese_month,chinese_leap_month,chinese_day,nepali_year,nepali_month,nepali_day,nepali_provisional,julian_calendar_date'];
for (let n = FIRST; n <= LAST; n++) {
  const h = fromDayNumber('hijri', n);
  const b = fromDayNumber('hebrew', n);
  const e = fromDayNumber('ethiopian', n);
  const c = fromDayNumber('chinese', n);
  const p = fromDayNumber('nepali', n);
  lines.push([
    iso(fromDayNumber('gregorian', n)), weekday(n), julianDayNumber(n),
    h.year, h.month, h.day,
    b.year, b.monthName, b.day,
    e.year, e.month, e.day,
    c.year, c.month, c.leapMonth, c.day,
    ...(p ? [p.year, p.month, p.day, n >= NEPALI_PROVISIONAL_FROM] : ['', '', '', '']),
    iso(fromDayNumber('julian', n)),
  ].join(','));
}
writeFileSync(new URL('../dataset/calendar-date-conversion.csv', import.meta.url), `${lines.join('\n')}\n`);
console.log(`${lines.length - 1} rows`);
