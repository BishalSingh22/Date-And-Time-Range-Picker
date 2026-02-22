import React, { useEffect, useState } from 'react';
import { toZonedParts, fromZonedParts } from './utils/date-utils';

interface TimeInputProps {
  value: Date | null;
  onChange: (date: Date) => void;
  timezone: string;
  label?: string;
  disabled?: boolean;
}

export function TimeInput({ value, onChange, timezone, label, disabled }: TimeInputProps) {
  // Local state to handle input string
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    if (value) {
      const parts = toZonedParts(value, timezone);
      // format HH:mm
      const h = parts.hour.toString().padStart(2, '0');
      const m = parts.minute.toString().padStart(2, '0');
      setTimeStr(`${h}:${m}`);
    } else {
      setTimeStr('');
    }
  }, [value, timezone]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setTimeStr(newTime);
    
    if (!value) return; // Can't set time on null date

    const [h, m] = newTime.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) return;

    const currentParts = toZonedParts(value, timezone);
    const newDate = fromZonedParts({
      ...currentParts,
      hour: h,
      minute: m,
      second: 0 // Reset seconds
    }, timezone);
    
    onChange(newDate);
  };

  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-medium text-gray-500">{label}</label>}
      <input
        type="time"
        value={timeStr}
        onChange={handleChange}
        disabled={disabled || !value}
        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border disabled:bg-gray-100 disabled:text-gray-400"
      />
    </div>
  );
}
