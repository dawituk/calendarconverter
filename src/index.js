import { CHINESE_CODES, HIJRI_BITS, HIJRI_EXCEPTIONS, NEPALI_DIGITS } from './tables.js';

/**
 * Every date becomes a day number: whole days since 1 January 1970 (Gregorian).
 * A day number can then be read in any calendar, so all answers describe the same day.
 */

const MS_PER_DAY = 864e5;
const JDN_OF_1970 = 2440588;

const GREGORIAN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HIJRI_MONTHS = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qidah', 'Dhu al-Hijjah'];
const ETHIOPIAN_MONTHS = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
const NEPALI_MONTHS = ['Baishakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const gregorianDay = (year, month, day) => Date.UTC(year, month - 1, day) / MS_PER_DAY;
const makeMonths = (names, lengths) => names.map((name, i) => ({ number: i + 1, name, leap: false, days: lengths[i] }));
const totalDays = (months) => months.reduce((sum, month) => sum + month.days, 0);

function solarMonths(isLeapYear) {
  return makeMonths(GREGORIAN_MONTHS, [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
}

/** Twelve months of 30 days, then Pagume with 5 days, or 6 in the year before a year that divides by 4. */
function ethiopianMonths(year) {
  return makeMonths(ETHIOPIAN_MONTHS, ETHIOPIAN_MONTHS.map((_, i) => (i < 12 ? 30 : year % 4 === 3 ? 6 : 5)));
}

/** 1 Meskerem of year 1 was 29 August 8 AD in the Julian calendar, Julian Day Number 1724221. */
function ethiopianYearStart(year) {
  return 1724221 - JDN_OF_1970 + 365 * (year - 1) + Math.floor(year / 4);
}

function hijriMonths(year) {
  const start = (year - 1343) * 3;
  const bits = parseInt(HIJRI_BITS.slice(start, start + 3), 16);
  return makeMonths(HIJRI_MONTHS, HIJRI_MONTHS.map((_, i) => HIJRI_EXCEPTIONS[`${year}-${i + 1}`] ?? ((bits >> i) & 1 ? 30 : 29)));
}

function nepaliMonths(year) {
  const start = (year - 2001) * 12;
  return makeMonths(NEPALI_MONTHS, [...NEPALI_DIGITS.slice(start, start + 12)].map((digit) => Number(digit) + 29));
}

function chineseMonths(year) {
  const start = (year - 1924) * 5;
  const leapMonth = parseInt(CHINESE_CODES[start], 16);
  const bits = parseInt(CHINESE_CODES.slice(start + 1, start + 5), 16);
  const months = [];
  const add = (number, leap) => months.push({ number, name: leap ? `Leap month ${number}` : `Month ${number}`, leap, days: (bits >> months.length) & 1 ? 30 : 29 });
  for (let number = 1; number <= 12; number++) {
    add(number, false);
    if (number === leapMonth) add(number, true);
  }
  return months;
}

/** Days from the Hebrew epoch to the new year, before the last two postponement rules. */
function hebrewElapsedDays(year) {
  const monthsElapsed = Math.floor((235 * year - 234) / 19);
  const parts = 12084 + 13753 * monthsElapsed;
  const day = 29 * monthsElapsed + Math.floor(parts / 25920);
  return (3 * (day + 1)) % 7 < 3 ? day + 1 : day;
}

function hebrewYearStart(year) {
  const [before, current, after] = [year - 1, year, year + 1].map(hebrewElapsedDays);
  const postponement = after - current === 356 ? 2 : current - before === 382 ? 1 : 0;
  return current + postponement - 2092590;
}

function hebrewMonths(year) {
  const lastDigit = (hebrewYearStart(year + 1) - hebrewYearStart(year)) % 10; // 3 short, 4 regular, 5 complete
  const isLeapYear = (7 * year + 1) % 19 < 7;
  return makeMonths(
    ['Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', ...(isLeapYear ? ['Adar I', 'Adar II'] : ['Adar']), 'Nisan', 'Iyar', 'Sivan', 'Tammuz', 'Av', 'Elul'],
    [30, lastDigit === 5 ? 30 : 29, lastDigit === 3 ? 29 : 30, 29, 30, ...(isLeapYear ? [30, 29] : [29]), 30, 29, 30, 29, 30, 29],
  );
}

/** Year starts for a calendar whose month lengths come from a table. */
function tableStarts(first, last, firstDay, monthsOf) {
  const starts = new Map();
  let day = firstDay;
  for (let year = first; year <= last + 1; year++) {
    starts.set(year, day);
    if (year <= last) day += totalDays(monthsOf(year));
  }
  return (year) => starts.get(year);
}

const CALENDARS = {
  gregorian: {
    first: 1000, last: 2999,
    start: (year) => gregorianDay(year, 1, 1),
    months: (year) => solarMonths(year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)),
  },
  julian: {
    first: 1000, last: 2999,
    start: (year) => gregorianDay(year, 1, 1) + Math.floor((year - 1) / 100) - Math.floor((year - 1) / 400) - 2,
    months: (year) => solarMonths(year % 4 === 0),
  },
  hijri: { first: 1343, last: 1500, start: tableStarts(1343, 1500, gregorianDay(1924, 8, 1), hijriMonths), months: hijriMonths },
  hebrew: { first: 4762, last: 6758, start: hebrewYearStart, months: hebrewMonths },
  ethiopian: { first: 1000, last: 2991, start: ethiopianYearStart, months: ethiopianMonths },
  nepali: { first: 2001, last: 2090, start: tableStarts(2001, 2090, gregorianDay(1944, 4, 13), nepaliMonths), months: nepaliMonths },
  chinese: { first: 1924, last: 2077, start: tableStarts(1924, 2077, gregorianDay(1924, 2, 5), chineseMonths), months: chineseMonths },
};

/** The calendar names. */
export const calendars = Object.freeze(Object.keys(CALENDARS));

function getCalendar(name) {
  if (!Object.hasOwn(CALENDARS, name)) throw new RangeError(`Unknown calendar "${name}". Use one of: ${calendars.join(', ')}`);
  return CALENDARS[name];
}

/** First and last year supported. */
export function yearRange(calendar) {
  const { first, last } = getCalendar(calendar);
  return { first, last };
}

/** The months of a year, in order, with their lengths. */
export function monthsInYear(calendar, year) {
  const { first, last, months } = getCalendar(calendar);
  if (!Number.isInteger(year) || year < first || year > last) throw new RangeError(`${calendar} years run from ${first} to ${last}`);
  return months(year);
}

/** Turn a date into a day number. */
export function toDayNumber({ calendar, year, month, day, leapMonth = false }) {
  const months = monthsInYear(calendar, year);
  const index = months.findIndex((m) => (typeof month === 'string' ? m.name === month : m.number === month && m.leap === Boolean(leapMonth)));
  if (index < 0) throw new RangeError(`${calendar} year ${year} has no ${leapMonth ? 'leap ' : ''}month ${month}`);
  if (!Number.isInteger(day) || day < 1 || day > months[index].days) throw new RangeError(`${months[index].name} ${year} has ${months[index].days} days`);
  return CALENDARS[calendar].start(year) + totalDays(months.slice(0, index)) + day - 1;
}

/** Read a day number in a calendar. Returns null when the day is outside its range. */
export function fromDayNumber(calendar, dayNumber) {
  const { first, last, start, months } = getCalendar(calendar);
  if (!Number.isInteger(dayNumber)) throw new RangeError('A day number must be a whole number');
  if (dayNumber < start(first) || dayNumber >= start(last) + totalDays(months(last))) return null;
  let low = first;
  let high = last;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (start(middle) <= dayNumber) low = middle;
    else high = middle - 1;
  }
  let rest = dayNumber - start(low);
  for (const month of months(low)) {
    if (rest < month.days) return { calendar, year: low, month: month.number, monthName: month.name, day: rest + 1, leapMonth: month.leap };
    rest -= month.days;
  }
  return null;
}

/** Convert a date to another calendar. Returns null when that calendar does not cover the day. */
export function convert(date, to) {
  return fromDayNumber(to, toDayNumber(date));
}

/** Convert a date to every calendar at once. */
export function convertAll(date) {
  const dayNumber = toDayNumber(date);
  return Object.fromEntries(calendars.map((name) => [name, fromDayNumber(name, dayNumber)]));
}

/** The weekday of a day number, in English. */
export function weekday(dayNumber) {
  return WEEKDAYS[(((dayNumber + 4) % 7) + 7) % 7];
}

/** The Julian Day Number, the running count used in astronomy. */
export function julianDayNumber(dayNumber) {
  return dayNumber + JDN_OF_1970;
}
