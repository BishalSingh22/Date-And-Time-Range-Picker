import React, { useState } from 'react';
import { DateRangePicker } from './components/DatePicker';

export default function App() {
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({
    start: null,
    end: null,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8 font-sans relative">

      {/* Background Glow Effect */}
      <div className="absolute pointer-events-none w-[600px] h-[600px] bg-indigo-500 opacity-20 rounded-full blur-3xl -top-40 -left-40 animate-pulse"></div>
      <div className="absolute pointer-events-none w-[500px] h-[500px] bg-cyan-400 opacity-20 rounded-full blur-3xl bottom-0 right-0 animate-pulse"></div>

      {/* Header */}
      <div className="text-center mb-12 relative z-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">
          React Date & Time Range Picker
        </h1>
        <p className="text-slate-300 max-w-xl mx-auto text-lg">
          A production-grade, timezone-aware, DST-safe date range picker built from scratch without external date libraries.
        </p>
      </div>

      {/* Main Glass Card */}
      <div className="relative z-10 w-full max-w-5xl backdrop-blur-xl bg-white/10 border border-white/20 p-10 rounded-2xl shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:shadow-indigo-500/20">

        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Select Date Range
          </label>

          <div className="relative bg-white/5 p-4 rounded-xl border border-white/10 shadow-inner">
            <DateRangePicker
              value={range}
              onChange={setRange}
            />
          </div>
        </div>

        {/* Output Section */}
        <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Local */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-3">
              Selected Range (Local)
            </h3>
            <div className="bg-black/30 p-5 rounded-lg font-mono text-sm text-slate-200 shadow-inner backdrop-blur-md border border-white/10">
              <p>
                <span className="text-slate-400">Start:</span>{' '}
                {range.start ? range.start.toString() : 'None'}
              </p>
              <p className="mt-3">
                <span className="text-slate-400">End:</span>{' '}
                {range.end ? range.end.toString() : 'None'}
              </p>
            </div>
          </div>

          {/* ISO */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-3">
              Selected Range (ISO 8601)
            </h3>
            <div className="bg-black/30 p-5 rounded-lg font-mono text-sm text-cyan-300 shadow-inner backdrop-blur-md border border-white/10">
              <p>
                <span className="text-cyan-400">Start:</span>{' '}
                {range.start ? range.start.toISOString() : 'None'}
              </p>
              <p className="mt-3">
                <span className="text-cyan-400">End:</span>{' '}
                {range.end ? range.end.toISOString() : 'None'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-xs text-slate-400">
          * Try selecting a date, changing the time, and switching timezones.
        </div>
      </div>
    </div>
  );
}