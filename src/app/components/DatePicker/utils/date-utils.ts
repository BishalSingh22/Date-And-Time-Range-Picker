
// Basic date parts interface
export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  second: number;
}

// Cache for Intl.DateTimeFormat to improve performance
const formatCache: Record<string, Intl.DateTimeFormat> = {};

function getFormatter(timeZone: string) {
  if (!formatCache[timeZone]) {
    formatCache[timeZone] = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    });
  }
  return formatCache[timeZone];
}

/**
 * Converts a Date object (timestamp) to its components in a specific timezone.
 */
export function toZonedParts(date: Date, timeZone: string): DateParts {
  const formatter = getFormatter(timeZone);
  const parts = formatter.formatToParts(date);
  
  const result: any = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      result[part.type] = parseInt(part.value, 10);
    }
  }
  
  // Intl returns 'hour' as 24 in some cases or 0.
  // With hour12: false, it usually returns 0-23.
  // But let's be safe.
  
  return {
    year: result.year,
    month: result.month,
    day: result.day,
    hour: result.hour === 24 ? 0 : result.hour,
    minute: result.minute,
    second: result.second,
  };
}

/**
 * Creates a Date object from components in a specific timezone.
 * Handles DST transitions.
 */
export function fromZonedParts(parts: DateParts, timeZone: string): Date {
  const { year, month, day, hour, minute, second } = parts;
  
  // 1. Create a UTC date with the same components as a starting guess
  // This represents the time if the timezone offset was 0
  let guess = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  
  // 2. Iterate to find the correct timestamp
  // We check what time our guess *actually* is in the target timezone
  // and adjust by the difference.
  for (let i = 0; i < 3; i++) {
    const zonedGuess = toZonedParts(guess, timeZone);
    
    // Calculate difference in milliseconds
    // We can't just subtract timestamps because the guess is in UTC context
    // Instead, compare the component values converted to a linear value (minutes)
    
    // Simpler approach:
    // Convert zonedGuess components back to a UTC timestamp to compare with our desired parts
    const guessInTargetAsUtc = Date.UTC(
      zonedGuess.year,
      zonedGuess.month - 1,
      zonedGuess.day,
      zonedGuess.hour,
      zonedGuess.minute,
      zonedGuess.second
    );
    
    const desiredInUtc = Date.UTC(year, month - 1, day, hour, minute, second);
    
    const diff = desiredInUtc - guessInTargetAsUtc;
    
    if (diff === 0) {
      return guess;
    }
    
    // Adjust guess
    guess = new Date(guess.getTime() + diff);
  }
  
  return guess;
}

/**
 * Adds days to a date in a timezone-aware way.
 * This ensures that adding 1 day to "Nov 5, 10:00 AM" results in "Nov 6, 10:00 AM"
 * regardless of DST changes in between.
 */
export function addDaysZoned(date: Date, days: number, timeZone: string): Date {
  const parts = toZonedParts(date, timeZone);
  
  // Use UTC date math to add days to the components
  const tempDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second));
  tempDate.setUTCDate(tempDate.getUTCDate() + days);
  
  // Extract the new components
  const newParts: DateParts = {
    year: tempDate.getUTCFullYear(),
    month: tempDate.getUTCMonth() + 1,
    day: tempDate.getUTCDate(),
    hour: parts.hour, // Preserve original time
    minute: parts.minute,
    second: parts.second,
  };
  
  return fromZonedParts(newParts, timeZone);
}

/**
 * Start of month in a timezone
 */
export function startOfMonthZoned(date: Date, timeZone: string): Date {
  const parts = toZonedParts(date, timeZone);
  return fromZonedParts({
    ...parts,
    day: 1,
    hour: 0,
    minute: 0,
    second: 0
  }, timeZone);
}

/**
 * End of month in a timezone
 */
export function endOfMonthZoned(date: Date, timeZone: string): Date {
  // Go to start of next month, subtract 1 ms (or second)
  const parts = toZonedParts(date, timeZone);
  // Add 1 month
  let nextMonth = parts.month + 1;
  let nextYear = parts.year;
  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear++;
  }
  
  const startOfNext = fromZonedParts({
    year: nextYear,
    month: nextMonth,
    day: 1,
    hour: 0,
    minute: 0,
    second: 0
  }, timeZone);
  
  return new Date(startOfNext.getTime() - 1);
}

/**
 * Get days in month for a specific year/month in timezone
 */
export function getDaysInMonthZoned(year: number, month: number, timeZone: string): number {
  // Date(year, month, 0).getDate() works in local time.
  // For timezone specific, we can find the last day of the month
  const date = fromZonedParts({ year, month, day: 1, hour: 12, minute: 0, second: 0 }, timeZone);
  const end = endOfMonthZoned(date, timeZone);
  return toZonedParts(end, timeZone).day;
}

/**
 * Checks if two dates are the same day in a timezone
 */
export function isSameDayZoned(d1: Date, d2: Date, timeZone: string): boolean {
  const p1 = toZonedParts(d1, timeZone);
  const p2 = toZonedParts(d2, timeZone);
  return p1.year === p2.year && p1.month === p2.month && p1.day === p2.day;
}

/**
 * Format a date for display
 */
export function formatDate(date: Date, timeZone: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone }).format(date);
}

/**
 * Get weekday (0-6) of a date in timezone
 */
export function getWeekdayZoned(date: Date, timeZone: string): number {
  // formatToParts has 'weekday' but it's a string.
  // easiest is to just use getUTCDay() on the "fake UTC" equivalent? 
  // No, easiest is date.toLocaleString('en-US', { weekday: 'short' }) but we need 0-6 index.
  // Actually, create a UTC date from the parts and use getUTCDay()
  const parts = toZonedParts(date, timeZone);
  const temp = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return temp.getUTCDay();
}
