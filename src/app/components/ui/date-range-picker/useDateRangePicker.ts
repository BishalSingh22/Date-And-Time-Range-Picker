import { useState, useCallback, useMemo } from 'react';
import { DateRange } from './types';
import { addMonths, getDaysInMonth, getFirstDayOfMonth } from './utils';

// We need a robust way to create dates in specific timezones
// Since we don't have libraries, we rely on string parsing tricks or just use local dates for the GRID visual
// and then convert to the target timezone when saving.

// However, to correctly show "Today" in Tokyo while in NY, we need to know what "Today" is in Tokyo.
// const nowInTokyo = new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" });

export function useDateRangePicker({
  initialDateRange,
  onDateRangeChange,
  timezone = Intl.DateTimeFormat().resolvedOptions().timeZone,
}: {
  initialDateRange?: DateRange;
  onDateRangeChange?: (range: DateRange | undefined) => void;
  timezone?: string;
}) {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(initialDateRange);
  const [selecting, setSelecting] = useState<'from' | 'to'>('from');
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  
  // viewDate tracks the month being viewed. 
  // We store it as a local date (1st of month) just for the grid generation logic.
  // The grid generation logic (getDaysInMonth) uses local dates.
  // This is fine as long as we map the *result* correctly.
  const [viewDate, setViewDate] = useState<Date>(new Date());

  const grid = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfWeek = getFirstDayOfMonth(year, month);
    
    // Create the grid structure (6 weeks x 7 days)
    const days: (Date | null)[] = [];
    
    // Previous month padding
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    
    // Current month days
    // We create these as "Wall Time" dates (local 00:00:00)
    // When selected, we will combine these Y/M/D with the target timezone to get the real instant.
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    // Next month padding
    while (days.length % 7 !== 0) {
      days.push(null);
    }
    
    return days;
  }, [viewDate]);

  const navigateMonth = useCallback((direction: number) => {
    setViewDate(prev => addMonths(prev, direction));
  }, []);

  const handleDateSelect = useCallback((date: Date) => {
    // 'date' here is the "wall time" date from the grid (e.g. 2026-07-15 00:00:00 Local)
    // We need to convert this to the target timezone's start of day.
    
    // Mock implementation for now: just use the date as is, 
    // real implementation needs the timezone conversion logic from utils.
    // For now we assume the grid date represents the target date.
    
    setDateRange(prev => {
      let newRange = { ...prev };
      
      if (selecting === 'from') {
        newRange = { from: date, to: undefined };
        setSelecting('to');
      } else {
        if (prev?.from && date < prev.from) {
          newRange = { from: date, to: prev.from };
        } else {
          newRange = { ...prev, to: date };
        }
        setSelecting('from');
      }
      
      onDateRangeChange?.(newRange);
      return newRange;
    });
  }, [selecting, onDateRangeChange]);

  return {
    dateRange,
    selecting,
    hoverDate,
    setHoverDate,
    viewDate,
    navigateMonth,
    grid,
    handleDateSelect,
    timezone
  };
}
