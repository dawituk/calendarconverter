import test from 'node:test';
import assert from 'node:assert/strict';
import { calendars, convert, convertAll, fromDayNumber, julianDayNumber, monthsInYear, toDayNumber, weekday, yearRange } from '../src/index.js';

const g = (year, month, day) => ({ calendar: 'gregorian', year, month, day });
const text = (date) => date && `${date.day} ${date.monthName} ${date.year}`;

test('known dates in all calendars', () => {
  const rows = [
    [g(1968, 10, 6), '14 Rajab 1388', '14 Tishrei 5729', '21 Ashwin 2025', '15 Month 8 1968', '23 September 1968'],
    [g(1990, 5, 15), '20 Shawwal 1410', '20 Iyar 5750', '1 Jestha 2047', '21 Month 4 1990', '2 May 1990'],
    [g(1999, 4, 17), '1 Muharram 1420', '1 Iyar 5759', '4 Baishakh 2056', '2 Month 3 1999', '4 April 1999'],
    [g(2027, 2, 6), '29 Shaban 1448', '29 Shevat 5787', '23 Magh 2083', '1 Month 1 2027', '24 January 2027'],
  ];
  for (const [date, hijri, hebrew, nepali, chinese, julian] of rows) {
    const all = convertAll(date);
    assert.deepEqual([all.hijri, all.hebrew, all.nepali, all.chinese, all.julian].map(text), [hijri, hebrew, nepali, chinese, julian]);
  }
});

test('calendar changes in history', () => {
  assert.equal(text(convert({ calendar: 'julian', year: 1752, month: 9, day: 3 }, 'gregorian')), '14 September 1752');
  assert.equal(text(convert({ calendar: 'julian', year: 1917, month: 10, day: 25 }, 'gregorian')), '7 November 1917');
});

test('every month converts there and back', () => {
  for (const calendar of calendars) {
    const { first, last } = yearRange(calendar);
    for (let year = first; year <= last; year++) {
      for (const month of monthsInYear(calendar, year)) {
        for (const day of [1, month.days]) {
          const date = { calendar, year, month: month.number, monthName: month.name, day, leapMonth: month.leap };
          assert.deepEqual(fromDayNumber(calendar, toDayNumber(date)), date);
        }
      }
    }
  }
});

test('Ethiopian dates', () => {
  const rows = [
    [g(2026, 12, 31), '22 Tahsas 2019'],
    [g(2022, 3, 25), '16 Megabit 2014'],
    [g(2007, 9, 12), '1 Meskerem 2000'],
    [g(2023, 9, 11), '6 Pagume 2015'],
  ];
  for (const [date, expected] of rows) assert.equal(text(convert(date, 'ethiopian')), expected);
  assert.throws(() => toDayNumber({ calendar: 'ethiopian', year: 2016, month: 13, day: 6 }), RangeError);
});

// Weekdays as printed in Nepal Supreme Court law reports, https://nkp.gov.np/full_detail/2409 and others
test('Nepali dates in Baishakh, Jestha and Ashadh 2062', () => {
  const rows = [
    [g(2005, 5, 13), '30 Baishakh 2062', 'Friday'],
    [g(2005, 5, 14), '31 Baishakh 2062', 'Saturday'],
    [g(2005, 5, 15), '1 Jestha 2062', 'Sunday'],
    [g(2005, 5, 20), '6 Jestha 2062', 'Friday'],
    [g(2005, 6, 6), '23 Jestha 2062', 'Monday'],
    [g(2005, 6, 7), '24 Jestha 2062', 'Tuesday'],
    [g(2005, 6, 8), '25 Jestha 2062', 'Wednesday'],
    [g(2005, 6, 9), '26 Jestha 2062', 'Thursday'],
    [g(2005, 6, 10), '27 Jestha 2062', 'Friday'],
    [g(2005, 6, 14), '31 Jestha 2062', 'Tuesday'],
    [g(2005, 6, 15), '1 Ashadh 2062', 'Wednesday'],
  ];
  for (const [date, expected, dayName] of rows) {
    const nepali = convert(date, 'nepali');
    assert.equal(text(nepali), expected);
    assert.equal(toDayNumber(nepali), toDayNumber(date));
    assert.equal(weekday(toDayNumber(nepali)), dayName);
  }
  assert.throws(() => toDayNumber({ calendar: 'nepali', year: 2062, month: 2, day: 32 }), RangeError);
  assert.deepEqual(monthsInYear('nepali', 2062).map((month) => month.days), [31, 31, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31]);
});

test('month names and leap months', () => {
  assert.equal(text(convert({ calendar: 'hijri', year: 1448, month: 'Ramadan', day: 1 }, 'gregorian')), '8 February 2027');
  const regular = toDayNumber({ calendar: 'chinese', year: 2033, month: 11, day: 1 });
  const leap = toDayNumber({ calendar: 'chinese', year: 2033, month: 11, day: 1, leapMonth: true });
  assert.ok(leap - regular === 29 || leap - regular === 30);
  assert.equal(monthsInYear('hebrew', 5787).length, 13);
});

test('impossible dates throw, uncovered dates give null', () => {
  assert.throws(() => toDayNumber(g(2027, 2, 29)), RangeError);
  assert.throws(() => toDayNumber(g(2027, 13, 1)), RangeError);
  assert.throws(() => toDayNumber({ calendar: 'chinese', year: 2027, month: 1, day: 1, leapMonth: true }), RangeError);
  assert.throws(() => toDayNumber({ calendar: 'hijri', year: 1300, month: 1, day: 1 }), RangeError);
  assert.throws(() => convert(g(2027, 1, 1), 'mayan'), RangeError);
  assert.equal(convert(g(1900, 1, 1), 'hijri'), null);
});

test('weekdays and Julian Day Numbers', () => {
  const day = toDayNumber(g(2000, 1, 1));
  assert.equal(weekday(day), 'Saturday');
  assert.equal(julianDayNumber(day), 2451545);
  assert.equal(weekday(toDayNumber(g(1066, 10, 20))), 'Saturday');
});
