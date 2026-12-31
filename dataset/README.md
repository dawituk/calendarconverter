---
license: cc-by-4.0
language:
- en
pretty_name: Six-calendar daily concordance, 1924 to 2077
size_categories:
- 10K<n<100K
tags:
- calendar
- date-conversion
- hijri
- hebrew-calendar
- chinese-calendar
- bikram-sambat
configs:
- config_name: default
  data_files: six-calendar-concordance.csv
---

# Six-calendar daily concordance, 1924 to 2077

The same day in six calendars: Gregorian, Hijri (Umm al-Qura), Hebrew, Chinese lunar, Nepali (Bikram Sambat) and Julian. There are 55,991 rows, one for each day from 1 August 1924 to 16 November 2077.

**Useful for** testing date libraries, checking whether language models convert dates correctly, and matching dates in multilingual documents.

## Columns

| Column | Meaning |
|---|---|
| `gregorian_date` | Year, month and day, as 1990-05-15 |
| `weekday` | In English |
| `julian_day_number` | The running day count used in astronomy |
| `hijri_year`, `hijri_month`, `hijri_day` | Month 1 is Muharram |
| `hebrew_year`, `hebrew_month_name`, `hebrew_day` | Leap years have Adar I and Adar II |
| `chinese_year`, `chinese_month`, `chinese_day` | The year is the Gregorian year in which that lunar year began |
| `chinese_leap_month` | `true` in a leap month, which repeats the number of the month before |
| `nepali_year`, `nepali_month`, `nepali_day` | Month 1 is Baishakh. Blank before 13 April 1944 and after 13 April 2034 |
| `nepali_provisional` | `true` from 14 April 2027 |
| `julian_calendar_date` | The date in the Julian (Old Style) calendar |

## Checks

| Calendar | Compared with | Days | Differences |
|---|---|---|---|
| Hijri | hijridate (Python) | 55,991 | 0 |
| Hebrew | @hebcal/core | 55,991 | 0 |
| Chinese | lunar-javascript | 55,991 | 0 |
| Chinese | Hong Kong Observatory tables, 1924 to 2077 | 56,214 | 30 |
| Nepali | bikram-sambat | 32,873 | 0 |

## Limits

- Hijri dates follow the Saudi civil calendar. Local moon sighting may differ by a day.
- Nepal confirms each year when it publishes that year's calendar, so later dates are marked provisional. At least one other library gives different dates from June 2027.
- Chinese dates differ from the Hong Kong Observatory from 28 September to 27 October 2057.
- Hebrew and Islamic days begin at sunset. Each row describes the daytime date.

## Source and method

Made with the [calendarconverter](https://github.com/dawituk/calendarconverter) package. The method is explained at [CalendarConverter.net](https://www.calendarconverter.net/how-we-calculate).

## Author and related tools

Made by [Dawit](https://dawit.co.uk), a web developer in London.

- [CalendarConverter.net](https://www.calendarconverter.net/) converts dates in all six calendars.
- This dataset does not cover the Ethiopian calendar. For that, use this [Ethiopian calendar converter](https://www.ethiopiancalendar.net/converter).

## Cite

> CalendarConverter.net (2026). *Daily concordance of the Gregorian, Hijri (Umm al-Qura), Hebrew, Chinese, Bikram Sambat and Julian calendars, 1924 to 2077* (Version 1.0.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.25840261

Licence: CC BY 4.0.
