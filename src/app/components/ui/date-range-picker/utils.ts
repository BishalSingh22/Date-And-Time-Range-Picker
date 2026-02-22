/**
 * Date Utility Functions for Custom Date Range Picker
 * Implements core calendar logic without external libraries.
 */

// Basic types
export type DateParts = {
  year: number;
  month: number; // 0-11
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type Timezone = string;

/**
 * Returns the number of days in a given month of a year.
 * Handles leap years correctly.
 */
export function getDaysInMonth(year: number, month: number): number {
  // Day 0 of the next month is the last day of the current month
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Returns the day of the week (0-6, Sunday is 0) for the first day of the month.
 */
export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/**
 * Adds months to a date, handling year rollovers.
 * Returns a new Date object.
 */
export function addMonths(date: Date, months: number): Date {
  const newDate = new Date(date);
  newDate.setMonth(date.getMonth() + months);
  return newDate;
}

/**
 * Checks if two dates are the same calendar day (ignoring time).
 */
export function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

/**
 * Checks if a date is within a range (inclusive).
 */
export function isDateInRange(date: Date, start: Date, end: Date): boolean {
  // Normalize to start of day for accurate comparison
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return d >= s && d <= e;
}

/**
 * Checks if a date is before another date (ignoring time).
 */
export function isBeforeDay(d1: Date, d2: Date): boolean {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime();
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime();
  return t1 < t2;
}

/**
 * Checks if a date is after another date (ignoring time).
 */
export function isAfterDay(d1: Date, d2: Date): boolean {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime();
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime();
  return t1 > t2;
}

/**
 * Format a date to a specific timezone using Intl.DateTimeFormat
 */
export function formatInTimezone(date: Date, timezone: string, options: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      ...options,
    }).format(date);
  } catch (e) {
    console.error(`Invalid timezone: ${timezone}`, e);
    return date.toLocaleString();
  }
}

/**
 * Get the parts of a date in a specific timezone
 */
export function getDatePartsInTimezone(date: Date, timezone: string): DateParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const result: any = {};
  
  parts.forEach(p => {
    if (p.type !== 'literal') {
      result[p.type] = parseInt(p.value, 10);
    }
  });

  return {
    year: result.year,
    month: result.month - 1, // Intl returns 1-12, Date uses 0-11
    day: result.day,
    hours: result.hour % 24, // Fix potential 24h cycle issues
    minutes: result.minute,
    seconds: result.second,
  };
}

/**
 * Create a Date object from parts in a specific timezone.
 * This is complex without libraries because the Date constructor uses local time.
 * We must find the UTC timestamp that corresponds to these parts in the target timezone.
 */
export function createDateFromParts(parts: DateParts, timezone: string): Date {
  // Start with a rough guess (treat parts as UTC)
  const utcGuess = Date.UTC(parts.year, parts.month, parts.day, parts.hours, parts.minutes, parts.seconds);
  let date = new Date(utcGuess);

  // Iterate to converge on the correct timestamp
  // This is a simplified version of what libraries do.
  // We check what the time is in the target timezone for our guess, calculate the offset, and adjust.
  // Usually converges in 1-2 steps.
  
  for (let i = 0; i < 3; i++) {
    const currentParts = getDatePartsInTimezone(date, timezone);
    const partTime = Date.UTC(currentParts.year, currentParts.month, currentParts.day, currentParts.hours, currentParts.minutes, currentParts.seconds);
    const targetTime = Date.UTC(parts.year, parts.month, parts.day, parts.hours, parts.minutes, parts.seconds);
    
    const diff = targetTime - partTime;
    if (diff === 0) return date;
    
    date = new Date(date.getTime() + diff);
  }
  
  return date;
}

/**
 * Get list of common IANA timezones
 */
export const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "America/Chicago",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
  "Pacific/Auckland",
];

/**
 * Generate a grid of days for the calendar view
 */
export function generateMonthGrid(year: number, month: number, startOfWeek: number = 0): (Date | null)[][] {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  
  const grid: (Date | null)[][] = [];
  let currentWeek: (Date | null)[] = [];
  
  // Fill initial empty days
  // Calculate offset based on startOfWeek
  let emptyDays = (firstDay - startOfWeek + 7) % 7;
  
  for (let i = 0; i < emptyDays; i++) {
    currentWeek.push(null);
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    if (currentWeek.length === 7) {
      grid.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(new Date(year, month, day));
  }
  
  // Fill remaining days
  while (currentWeek.length < 7) {
    currentWeek.push(null);
  }
  grid.push(currentWeek);
  
  return grid;
}
