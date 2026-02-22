import React, { useMemo } from 'react';
import { 
  addDaysZoned, 
  startOfMonthZoned, 
  toZonedParts, 
  getWeekdayZoned,
  isSameDayZoned
} from './utils/date-utils';

interface CalendarGridProps {
  viewDate: Date;
  timezone: string;
  selection: { start: Date | null; end: Date | null };
  onSelect: (date: Date) => void;
  onHover: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  blackoutDates?: (date: Date) => boolean;
  focusedDate?: Date;
  onFocusChange?: (date: Date) => void;
}

export function CalendarGrid({
  viewDate,
  timezone,
  selection,
  onSelect,
  onHover,
  minDate,
  maxDate,
  blackoutDates,
  focusedDate,
  onFocusChange
}: CalendarGridProps) {

  // Generate 42-day grid
  const days = useMemo(() => {
    const startOfMonth = startOfMonthZoned(viewDate, timezone);
    const startWeekday = getWeekdayZoned(startOfMonth, timezone);
    let current = addDaysZoned(startOfMonth, -startWeekday, timezone);

    const calendarDays = [];
    for (let i = 0; i < 42; i++) {
      calendarDays.push(current);
      current = addDaysZoned(current, 1, timezone);
    }
    return calendarDays;
  }, [viewDate, timezone]);

  const isSelected = (date: Date) => {
    if (selection.start && isSameDayZoned(date, selection.start, timezone)) return true;
    if (selection.end && isSameDayZoned(date, selection.end, timezone)) return true;
    return false;
  };

  const isInRange = (date: Date) => {
    if (selection.start && selection.end) {
      const time = date.getTime();
      return (
        time > selection.start.getTime() &&
        time < selection.end.getTime()
      );
    }
    return false;
  };

  const isCurrentMonth = (date: Date) => {
    const dParts = toZonedParts(date, timezone);
    const vParts = toZonedParts(viewDate, timezone);
    return dParts.month === vParts.month && dParts.year === vParts.year;
  };

  const isDisabled = (date: Date) => {
    const time = date.getTime();

    if (minDate && time < minDate.getTime()) return true;
    if (maxDate && time > maxDate.getTime()) return true;
    if (blackoutDates && blackoutDates(date)) return true;

    return false;
  };

  const handleKeyDown = (e: React.KeyboardEvent, date: Date) => {
    if (!onFocusChange) return;

    let daysToAdd = 0;
    switch (e.key) {
      case 'ArrowLeft': daysToAdd = -1; break;
      case 'ArrowRight': daysToAdd = 1; break;
      case 'ArrowUp': daysToAdd = -7; break;
      case 'ArrowDown': daysToAdd = 7; break;
      default: return;
    }

    e.preventDefault();
    const newDate = addDaysZoned(date, daysToAdd, timezone);
    onFocusChange(newDate);
  };

  const monthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: timezone
  }).format(viewDate);

  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="p-4 w-full max-w-[320px]" role="grid">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-semibold text-gray-900">
          {monthName}
        </h2>
      </div>

      {/* Week headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div
            key={day}
            className="text-xs text-gray-500 text-center font-medium h-8 flex items-center justify-center"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, idx) => {
          const selected = isSelected(date);
          const inRange = isInRange(date);
          const currentMonth = isCurrentMonth(date);
          const disabled = isDisabled(date);
          const dayNum = toZonedParts(date, timezone).day;

          let className =
            "h-9 w-9 text-sm flex items-center justify-center rounded-full transition-colors focus:outline-none";

          if (disabled) {
            className += " text-gray-300 cursor-not-allowed";
          } else if (selected) {
            className += " bg-blue-600 text-white font-semibold";
          } else if (inRange) {
            className += " bg-blue-100 text-blue-900 rounded-none";
            if (idx % 7 === 0) className += " rounded-l-full";
            if (idx % 7 === 6) className += " rounded-r-full";
          } else if (!currentMonth) {
            className += " text-gray-400 hover:bg-gray-100";
          } else {
            className += " text-gray-900 hover:bg-gray-100";
          }

          return (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => !disabled && onSelect(date)}
              onMouseEnter={() => !disabled && onHover(date)}
              onKeyDown={(e) => handleKeyDown(e, date)}
              disabled={disabled}
              className={className}
            >
              {dayNum}
            </button>
          );
        })}
      </div>
    </div>
  );
}