import React from 'react';
import { COMMON_TIMEZONES } from './utils';

interface TimezoneSelectProps {
  value: string;
  onChange: (timezone: string) => void;
  className?: string;
}

export const TimezoneSelect: React.FC<TimezoneSelectProps> = ({
  value,
  onChange,
  className,
}) => {
  return (
    <div className={className}>
      <label htmlFor="timezone-select" className="sr-only">Select Timezone</label>
      <select
        id="timezone-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
      >
        {COMMON_TIMEZONES.map((tz) => (
          <option key={tz} value={tz}>
            {tz}
          </option>
        ))}
      </select>
    </div>
  );
};
