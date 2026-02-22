import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface TimePickerProps {
  value: { hours: number; minutes: number; seconds: number };
  onChange: (value: { hours: number; minutes: number; seconds: number }) => void;
  className?: string;
  id?: string;
  label?: string;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  className,
  id,
  label,
}) => {
  const [hours, setHours] = useState(value.hours.toString().padStart(2, '0'));
  const [minutes, setMinutes] = useState(value.minutes.toString().padStart(2, '0'));
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHours(value.hours.toString().padStart(2, '0'));
    setMinutes(value.minutes.toString().padStart(2, '0'));
  }, [value]);

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = parseInt(e.target.value, 10);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 23;
    if (val > 23) val = 0;
    onChange({ ...value, hours: val });
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = parseInt(e.target.value, 10);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 59;
    if (val > 59) val = 0;
    onChange({ ...value, minutes: val });
  };

  const incrementHours = () => {
    const newHours = (value.hours + 1) % 24;
    onChange({ ...value, hours: newHours });
  };

  const decrementHours = () => {
    const newHours = (value.hours - 1 + 24) % 24;
    onChange({ ...value, hours: newHours });
  };

  const incrementMinutes = () => {
    const newMinutes = (value.minutes + 1) % 60;
    onChange({ ...value, minutes: newMinutes });
  };

  const decrementMinutes = () => {
    const newMinutes = (value.minutes - 1 + 60) % 60;
    onChange({ ...value, minutes: newMinutes });
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && <label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</label>}
      <div className="flex items-center gap-2 border rounded-md p-1 bg-white focus-within:ring-2 focus-within:ring-blue-500">
        <div className="flex flex-col items-center">
          <button 
            type="button" 
            onClick={incrementHours}
            className="p-0.5 hover:bg-gray-100 rounded text-gray-500"
            aria-label="Increment hours"
            tabIndex={-1}
          >
            <ChevronUp size={12} />
          </button>
          <input
            ref={hourRef}
            id={id ? `${id}-hours` : undefined}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={hours}
            onChange={handleHourChange}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                incrementHours();
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                decrementHours();
              }
            }}
            onBlur={() => setHours(value.hours.toString().padStart(2, '0'))}
            className="w-8 text-center text-sm font-mono outline-none border-none p-0 focus:ring-0"
            maxLength={2}
          />
          <button 
            type="button" 
            onClick={decrementHours}
            className="p-0.5 hover:bg-gray-100 rounded text-gray-500"
            aria-label="Decrement hours"
            tabIndex={-1}
          >
            <ChevronDown size={12} />
          </button>
        </div>
        <span className="text-gray-400 font-mono">:</span>
        <div className="flex flex-col items-center">
          <button 
            type="button" 
            onClick={incrementMinutes}
            className="p-0.5 hover:bg-gray-100 rounded text-gray-500"
            aria-label="Increment minutes"
            tabIndex={-1}
          >
            <ChevronUp size={12} />
          </button>
          <input
            ref={minuteRef}
            id={id ? `${id}-minutes` : undefined}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={minutes}
            onChange={handleMinuteChange}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                incrementMinutes();
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                decrementMinutes();
              }
            }}
            onBlur={() => setMinutes(value.minutes.toString().padStart(2, '0'))}
            className="w-8 text-center text-sm font-mono outline-none border-none p-0 focus:ring-0"
            maxLength={2}
          />
          <button 
            type="button" 
            onClick={decrementMinutes}
            className="p-0.5 hover:bg-gray-100 rounded text-gray-500"
            aria-label="Decrement minutes"
            tabIndex={-1}
          >
            <ChevronDown size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};
