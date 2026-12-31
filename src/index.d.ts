export type Calendar = 'gregorian' | 'julian' | 'hijri' | 'hebrew' | 'ethiopian' | 'nepali' | 'chinese';

export interface DateInput {
  calendar: Calendar;
  year: number;
  /** Month number, or its English name as returned by this package. Hebrew months count from Tishrei. */
  month: number | string;
  day: number;
  /** Chinese calendar only: true for the leap month that follows the month of the same number. */
  leapMonth?: boolean;
}

export interface CalendarDate {
  calendar: Calendar;
  year: number;
  month: number;
  monthName: string;
  day: number;
  leapMonth: boolean;
}

export interface Month { number: number; name: string; leap: boolean; days: number }

export const calendars: readonly Calendar[];
export function yearRange(calendar: Calendar): { first: number; last: number };
export function monthsInYear(calendar: Calendar, year: number): Month[];
/** Whole days since 1 January 1970 (Gregorian). */
export function toDayNumber(date: DateInput): number;
export function fromDayNumber(calendar: Calendar, dayNumber: number): CalendarDate | null;
export function convert(date: DateInput, to: Calendar): CalendarDate | null;
export function convertAll(date: DateInput): Record<Calendar, CalendarDate | null>;
export function weekday(dayNumber: number): string;
export function julianDayNumber(dayNumber: number): number;
