# Calendar Converter

Convert dates between calendars used around the world in JavaScript, including Gregorian, Hijri (Umm al-Qura), Hebrew, Ethiopian, Chinese lunar, Nepali (Bikram Sambat) and Julian. No dependencies.

This is the date engine behind CalendarConverter.net, rewritten to be easy to read, with the Ethiopian calendar added.

## Install

```sh
npm install @dawituk/calendarconverter
```

It is an ES module and works in Node 18 or later and in modern browsers.

## Use

```js
import { convert, convertAll } from '@dawituk/calendarconverter';

convert({ calendar: 'gregorian', year: 1990, month: 5, day: 15 }, 'hijri');
// { calendar: 'hijri', year: 1410, month: 10, monthName: 'Shawwal', day: 20, leapMonth: false }

const all = convertAll({ calendar: 'hijri', year: 1448, month: 'Ramadan', day: 1 });
all.gregorian; // 8 February 2027
all.ethiopian; // 1 Yekatit 2019
all.chinese;   // day 3 of month 1, two days after Lunar New Year
```

| Function | What it does |
|---|---|
| `convert(date, to)` | Converts to one calendar |
| `convertAll(date)` | Converts to every calendar |
| `monthsInYear(calendar, year)` | Lists the months of a year and their lengths |
| `yearRange(calendar)` | Gives the first and last year supported |
| `toDayNumber(date)`, `fromDayNumber(calendar, n)` | Work with whole days since 1 January 1970 |
| `weekday(n)`, `julianDayNumber(n)` | Read a day number as a weekday or Julian Day Number |

An impossible date, such as 30 February, throws a `RangeError`. If the date is real but the target calendar does not cover it, the result is `null`.

**Month numbers.** You can pass a number or an English name. Hebrew months count from Tishrei, so in a leap year Adar I is 6 and Adar II is 7. For a Chinese leap month, add `leapMonth: true`.

## Ranges

| Calendar | Years | Method |
|---|---|---|
| Gregorian, Julian | 1000 to 2999 | Leap-year rules |
| Hijri | 1343 to 1500 AH (1924 to 2077) | Umm al-Qura month lengths |
| Hebrew | 4762 to 6758 | The fixed rules of the calendar |
| Ethiopian | 1000 to 2991 EC | Twelve 30-day months, then Pagume |
| Nepali | 2001 to 2090 BS (1944 to 2034) | Table of month lengths |
| Chinese lunar | 1924 to 2077 | Table of months and leap months |

## How it was checked

| Calendar | Compared with | Days | Differences |
|---|---|---|---|
| Hijri | hijridate (Python) | 55,991 | 0 |
| Hebrew | @hebcal/core | 55,991 | 0 |
| Ethiopian | ICU, through JavaScript's `Intl` | 727,577 | 0 |
| Chinese | lunar-javascript | 55,991 | 0 |
| Chinese | Hong Kong Observatory tables | 56,214 | 30 |
| Nepali | bikram-sambat | 32,873 | 32 |

The 32 Nepali differences are the days from 14 May to 14 June 2005. We follow the dates printed in Nepal Supreme Court judgments, such as [2305](https://nkp.gov.np/full_detail/2305) and [2409](https://nkp.gov.np/full_detail/2409).

`npm run verify` repeats the Hebrew, Ethiopian, Chinese and Nepali library checks.

## Dataset

The same day in every calendar, for 55,991 days from 1924 to 2077, is on [Zenodo](https://doi.org/10.5281/zenodo.25840260).

## Known limits

- **Hijri** dates follow the Saudi civil calendar. Where months begin with a local sighting of the moon, the date may differ by a day.
- **Nepali** dates are provisional from 14 April 2027 (1 Baishakh 2084). Nepal confirms each year when it publishes that year's calendar, and at least one other library already gives different dates from June 2027.
- **Chinese** dates differ from the Hong Kong Observatory from 28 September to 27 October 2057, when a new moon falls very close to midnight.
- **Sunset.** Hebrew and Islamic days begin in the evening. This package converts the daytime date, so add a day for an event after sunset.

Read more on [how each calendar is calculated and tested](https://www.calendarconverter.net/how-we-calculate).

Found a wrong date? Please open an issue with the date, the answer you expected and your source.

## Author and related tools

Made by [Dawit](https://dawit.co.uk), a web developer in London.

- CalendarConverter.net converts Gregorian, Hijri, Hebrew, Chinese, Nepali and Julian dates online.
- For reference, [EthiopianCalendar.net](https://www.ethiopiancalendar.net/) is an example of a site using the same dataset for [Ethiopian date conversions](https://www.ethiopiancalendar.net/converter).

## Licence

MIT
