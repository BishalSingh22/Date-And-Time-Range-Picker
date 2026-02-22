import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { CalendarGrid } from './CalendarGrid';
import { TimeInput } from './TimeInput';
import { TimezoneSelect } from './TimezoneSelect';
import { addDaysZoned, startOfMonthZoned, toZonedParts, fromZonedParts, isSameDayZoned } from './utils/date-utils';

interface DateRange {
  start: Date | null;
  end: Date | null;
}

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
  blackoutDates?: (date: Date) => boolean;
  presets?: Array<{ label: string; getRange: () => DateRange }>;
}

export function DateRangePicker({
  value = { start: null, end: null },
  onChange,
  minDate,
  maxDate,
  blackoutDates,
  presets = [
    { label: 'Today', getRange: () => { const now = new Date(); return { start: now, end: now }; } },
    { label: 'Last 7 Days', getRange: () => { const now = new Date(); const start = new Date(now); start.setDate(now.getDate() - 7); return { start, end: now }; } },
    { label: 'Last 30 Days', getRange: () => { const now = new Date(); const start = new Date(now); start.setDate(now.getDate() - 30); return { start, end: now }; } },
  ]
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalRange, setInternalRange] = useState<DateRange>(value);
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [viewDate, setViewDate] = useState(new Date()); // Start of month for view
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [focusedDate, setFocusedDate] = useState<Date>(new Date());

  // Synchronize internal state with props
  useEffect(() => {
    setInternalRange(value);
    if (value.start) {
        setFocusedDate(value.start);
    }
  }, [value]);

  // Initialize viewDate to selection or current date
  useEffect(() => {
    if (internalRange.start) {
      setViewDate(startOfMonthZoned(internalRange.start, timezone));
    } else {
      setViewDate(startOfMonthZoned(new Date(), timezone));
    }
  }, [isOpen, timezone]); // Only reset view when opening or changing timezone

  // Ensure focused date is visible
  useEffect(() => {
    if (!isOpen) return;
    
    // Check if focusedDate is visible in either month
    const parts = toZonedParts(focusedDate, timezone);
    const viewParts = toZonedParts(viewDate, timezone);
    
    // Calculate difference in months
    const monthDiff = (parts.year - viewParts.year) * 12 + (parts.month - viewParts.month);
    
    if (monthDiff < 0 || monthDiff > 1) {
       // Not visible. Move view to focused date.
       // If focused date is ahead, make it the 2nd month? Or 1st?
       // Let's make it the 1st month for simplicity
       setViewDate(startOfMonthZoned(focusedDate, timezone));
    }
  }, [focusedDate, isOpen, timezone]);

  const handleDateSelect = (date: Date) => {
    setFocusedDate(date);
    let newRange = { ...internalRange };
    
    if (!newRange.start || (newRange.start && newRange.end)) {
      // Start new selection
      newRange = { start: date, end: null };
    } else {
      // Complete selection
      if (date < newRange.start) {
        newRange = { start: date, end: newRange.start };
      } else {
        newRange = { start: newRange.start, end: date };
      }
    }
    
    setInternalRange(newRange);
    if (newRange.start && newRange.end) {
      onChange?.(newRange);
    }
  };

  const handleTimeChange = (type: 'start' | 'end', newDate: Date) => {
    const newRange = { ...internalRange, [type]: newDate };
    
    // Validate order
    if (newRange.start && newRange.end && newRange.start > newRange.end) {
      // If start moves past end, push end
      if (type === 'start') {
        newRange.end = newDate;
      } else {
        newRange.start = newDate;
      }
    }
    
    setInternalRange(newRange);
    onChange?.(newRange);
  };

  const navigateMonth = (direction: number) => {
    const parts = toZonedParts(viewDate, timezone);
    // Add month
    let newMonth = parts.month + direction;
    let newYear = parts.year;
    
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    
    const newViewDate = fromZonedParts({
      ...parts,
      year: newYear,
      month: newMonth,
      day: 1
    }, timezone);
    
    setViewDate(newViewDate);
  };

  const formatDateDisplay = (date: Date | null) => {
    if (!date) return 'Select date';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      timeZone: timezone
    }).format(date);
  };

  return (
    <div className="relative inline-block text-left w-full max-w-4xl font-sans">
      {/* Trigger */}
      <div 
        className="flex items-center gap-2 p-2 border rounded-md shadow-sm bg-white cursor-pointer hover:bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500"
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                setIsOpen(!isOpen);
                e.preventDefault();
            }
        }}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <CalendarIcon className="w-5 h-5 text-gray-500" />
        <span className="text-sm text-gray-700 flex-grow">
          {internalRange.start ? formatDateDisplay(internalRange.start) : 'Start Date'} 
          {' - '}
          {internalRange.end ? formatDateDisplay(internalRange.end) : 'End Date'}
        </span>
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
          {timezone}
        </span>
      </div>

      {/* Popover */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 z-50 flex flex-col md:flex-row overflow-hidden w-full md:w-auto animate-in fade-in zoom-in-95 duration-200">
          
          {/* Sidebar - Presets */}
          <div className="w-full md:w-48 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 p-4 flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Presets</h3>
            {presets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  const range = preset.getRange();
                  setInternalRange(range);
                  onChange?.(range);
                  // Adjust view to start date
                  if (range.start) {
                    setViewDate(startOfMonthZoned(range.start, timezone));
                  }
                }}
                className="text-left text-sm py-2 px-3 rounded hover:bg-white hover:shadow-sm transition-all text-gray-700 hover:text-blue-600"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Main Content */}
          <div className="flex-1 p-4">
            
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
              <div className="flex items-center gap-2 bg-gray-100 rounded-md p-1">
                <button 
                  onClick={() => navigateMonth(-1)}
                  className="p-1 hover:bg-white rounded shadow-sm transition-all"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium w-32 text-center">
                  {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: timezone }).format(viewDate)}
                </span>
                <button 
                  onClick={() => navigateMonth(1)}
                  className="p-1 hover:bg-white rounded shadow-sm transition-all"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full sm:w-auto">
                <TimezoneSelect value={timezone} onChange={setTimezone} />
              </div>
            </div>

            {/* Calendar Grids */}
            <div className="flex flex-col md:flex-row gap-8 justify-center">
              <CalendarGrid 
                viewDate={viewDate}
                timezone={timezone}
                selection={internalRange}
                onSelect={handleDateSelect}
                onHover={setHoverDate}
                minDate={minDate}
                maxDate={maxDate}
                blackoutDates={blackoutDates}
                focusedDate={focusedDate}
                onFocusChange={setFocusedDate}
              />
              {/* Second Month */}
              <div className="hidden md:block">
                <CalendarGrid 
                  viewDate={(() => {
                    const parts = toZonedParts(viewDate, timezone);
                    let m = parts.month + 1;
                    let y = parts.year;
                    if (m > 12) { m = 1; y++; }
                    return fromZonedParts({ ...parts, month: m, year: y, day: 1 }, timezone);
                  })()}
                  timezone={timezone}
                  selection={internalRange}
                  onSelect={handleDateSelect}
                  onHover={setHoverDate}
                  minDate={minDate}
                  maxDate={maxDate}
                  blackoutDates={blackoutDates}
                  focusedDate={focusedDate}
                  onFocusChange={setFocusedDate}
                />
              </div>
            </div>

            {/* Time Inputs */}
            <div className="border-t border-gray-100 mt-4 pt-4 flex flex-col sm:flex-row gap-4 justify-between items-end">
               <div className="flex gap-4">
                 <TimeInput 
                    label="Start Time"
                    value={internalRange.start}
                    onChange={(d) => handleTimeChange('start', d)}
                    timezone={timezone}
                 />
                 <TimeInput 
                    label="End Time"
                    value={internalRange.end}
                    onChange={(d) => handleTimeChange('end', d)}
                    timezone={timezone}
                 />
               </div>
               
               <div className="flex gap-2">
                 <button 
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
                 >
                    Cancel
                 </button>
                 <button 
                    onClick={() => {
                        setIsOpen(false);
                        onChange?.(internalRange);
                    }}
                    className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 shadow-sm"
                 >
                    Apply
                 </button>
               </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
