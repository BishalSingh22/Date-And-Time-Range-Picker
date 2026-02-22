import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { DateRange, Time } from './types';
import { useDateRangePicker } from './useDateRangePicker';
import { CalendarGrid } from './CalendarGrid';
import { TimePicker } from './TimePicker';
import { TimezoneSelect } from './TimezoneSelect';
import { formatInTimezone } from './utils';

interface DateRangePickerProps {
  /**
   * Selected date range (controlled).
   */
  value?: DateRange;
  
  /**
   * Callback when selection changes.
   */
  onChange?: (range: DateRange | undefined) => void;
  
  /**
   * Timezone to use for display and selection.
   * Defaults to local.
   */
  timezone?: string;
  
  placeholder?: string;
  className?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  timezone: propTimezone,
  placeholder = "Select date range",
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // If timezone is not provided, default to browser's
  const [selectedTimezone, setSelectedTimezone] = useState(
    propTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone
  );

  // Sync prop timezone if it changes
  useEffect(() => {
    if (propTimezone) setSelectedTimezone(propTimezone);
  }, [propTimezone]);

  const {
    dateRange,
    selecting,
    hoverDate,
    setHoverDate,
    viewDate,
    navigateMonth,
    grid,
    handleDateSelect: onSelectDate,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    todayInTarget
  } = useDateRangePicker({
    initialDateRange: value,
    onDateRangeChange: onChange,
    timezone: selectedTimezone,
  });

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const formatDateRange = (range?: DateRange) => {
    if (!range?.from) return placeholder;
    
    const fromStr = formatInTimezone(range.from, selectedTimezone, { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
    
    if (!range.to) return `${fromStr} - ...`;
    
    const toStr = formatInTimezone(range.to, selectedTimezone, { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
    
    return `${fromStr} - ${toStr}`;
  };

  return (
    <div className={cn("relative inline-block text-left", className)} ref={containerRef}>
      <div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "inline-flex w-full justify-start items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
            isOpen && "ring-2 ring-blue-500"
          )}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        >
          <CalendarIcon className="h-4 w-4 text-gray-500" />
          <span>{formatDateRange(value || dateRange)}</span>
        </button>
      </div>

      {isOpen && (
        <div 
          className="absolute left-0 z-50 mt-2 w-auto origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none p-4 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-100"
          role="dialog"
          aria-label="Date Range Picker"
        >
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Calendar Section */}
            <div className="flex flex-col gap-4">
              <CalendarGrid
                viewDate={viewDate}
                grid={grid}
                selecting={selecting}
                selection={value || dateRange}
                hoverDate={hoverDate}
                onSelect={onSelectDate}
                onHover={setHoverDate}
                onNavigate={navigateMonth}
                timezone={selectedTimezone}
              />
              
              <div className="border-t pt-4">
                 <label className="text-sm font-medium text-gray-700 block mb-1">Timezone</label>
                 <TimezoneSelect 
                   value={selectedTimezone} 
                   onChange={setSelectedTimezone}
                   className="w-full"
                 />
              </div>
            </div>

            {/* Time Section */}
            <div className="flex flex-col gap-6 min-w-[120px] border-l pl-6 border-gray-100">
               <div className="flex flex-col gap-2">
                 <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                   <Clock className="h-4 w-4" />
                   Start Time
                 </div>
                 <TimePicker 
                   value={startTime} 
                   onChange={setStartTime} 
                   label="Start"
                 />
               </div>

               <div className="flex flex-col gap-2">
                 <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                   <Clock className="h-4 w-4" />
                   End Time
                 </div>
                 <TimePicker 
                   value={endTime} 
                   onChange={setEndTime} 
                   label="End"
                 />
               </div>
               
               <div className="mt-auto pt-4 text-xs text-gray-500">
                 <p>All times are in {selectedTimezone}</p>
               </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-2 pt-2 border-t">
            <button
              onClick={() => setIsOpen(false)}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
