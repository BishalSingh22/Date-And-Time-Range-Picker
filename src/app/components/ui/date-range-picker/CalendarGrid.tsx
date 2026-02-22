import React, { useRef, useEffect } from 'react';
import { cn } from '../../../../lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isSameDay, isDateInRange, isBeforeDay, isAfterDay } from './utils';
import { DateRange } from './types';

interface CalendarGridProps {
  viewDate: Date;
  grid: (Date | null)[][];
  selecting: 'from' | 'to';
  selection?: DateRange;
  hoverDate: Date | null;
  onSelect: (date: Date) => void;
  onHover: (date: Date | null) => void;
  onNavigate: (direction: number) => void;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  timezone?: string;
  className?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  viewDate,
  grid,
  selecting,
  selection,
  hoverDate,
  onSelect,
  onHover,
  onNavigate,
  minDate,
  maxDate,
  disabledDates,
  timezone,
  className,
}) => {
  const gridRef = useRef<HTMLDivElement>(null);

  // Focus management for keyboard navigation could go here
  // But for now we rely on tab index and simple key handlers on the grid or buttons.
  // Ideally, use a roving tabindex.

  const isSelected = (date: Date) => {
    if (!selection) return false;
    if (selection.from && isSameDay(selection.from, date)) return true;
    if (selection.to && isSameDay(selection.to, date)) return true;
    return false;
  };

  const isInRange = (date: Date) => {
    if (!selection?.from) return false;
    
    const end = selection.to || hoverDate;
    if (!end) return false;
    
    // Check if date is between start and end
    // We need to handle case where end < start (e.g. user selects later date first? usually range picker enforces start first, or swaps)
    // But for visual feedback, we just check bounds.
    
    let s = selection.from;
    let e = end;
    
    if (e < s) {
      [s, e] = [e, s];
    }
    
    return isDateInRange(date, s, e);
  };
  
  const isDisabled = (date: Date) => {
    if (minDate && isBeforeDay(date, minDate)) return true;
    if (maxDate && isAfterDay(date, maxDate)) return true;
    if (disabledDates?.some(d => isSameDay(d, date))) return true;
    return false;
  };

  return (
    <div className={cn("p-4 w-full max-w-sm", className)}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => onNavigate(-1)}
          className="p-1 hover:bg-gray-100 rounded-full"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="font-semibold text-lg" aria-live="polite">
          {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
        
        <button
          onClick={() => onNavigate(1)}
          className="p-1 hover:bg-gray-100 rounded-full"
          aria-label="Next month"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      
      <div 
        role="grid" 
        aria-label="Calendar"
        className="w-full"
        onMouseLeave={() => onHover(null)}
      >
        <div role="row" className="grid grid-cols-7 mb-2">
          {WEEKDAYS.map(day => (
            <div 
              key={day} 
              role="columnheader" 
              aria-label={day}
              className="text-center text-xs text-gray-500 font-medium"
            >
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-y-2">
          {grid.map((week, weekIndex) => (
            <React.Fragment key={weekIndex}>
              {week.map((date, dayIndex) => {
                if (!date) {
                  return <div key={`empty-${weekIndex}-${dayIndex}`} />;
                }
                
                const selected = isSelected(date);
                const inRange = isInRange(date);
                const disabled = isDisabled(date);
                const isStart = selection?.from && isSameDay(selection.from, date);
                const isEnd = selection?.to && isSameDay(selection.to, date);
                const isHovered = hoverDate && isSameDay(hoverDate, date);

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => !disabled && onSelect(date)}
                    onMouseEnter={() => !disabled && onHover(date)}
                    onFocus={() => !disabled && onHover(date)}
                    disabled={disabled}
                    aria-label={date.toDateString()}
                    aria-selected={selected}
                    tabIndex={selected || (isSameDay(date, new Date()) && !selection) ? 0 : -1}
                    className={cn(
                      "h-9 w-9 flex items-center justify-center text-sm rounded-full transition-colors relative z-10",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500",
                      selected ? "bg-blue-600 text-white hover:bg-blue-700" : "hover:bg-gray-100 text-gray-900",
                      inRange && !selected ? "bg-blue-50 text-blue-900 rounded-none" : "",
                      inRange && isStart ? "rounded-r-none pl-1" : "",
                      inRange && isEnd ? "rounded-l-none pr-1" : "",
                      disabled ? "text-gray-300 cursor-not-allowed hover:bg-transparent" : "",
                      // Today indicator if not selected
                      !selected && isSameDay(date, new Date()) ? "border border-blue-200 font-semibold" : ""
                    )}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
      {timezone && (
        <div className="mt-4 text-xs text-gray-500 text-center">
          Timezone: {timezone}
        </div>
      )}
    </div>
  );
};
