import type { Meta, StoryObj } from '@storybook/react';
import { DateRangePicker } from './DateRangePicker';
import { useState } from 'react';

const meta: Meta<typeof DateRangePicker> = {
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DateRangePicker>;

// Wrapper for controlled state
const DatePickerWrapper = (args: any) => {
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  return <DateRangePicker {...args} value={range} onChange={setRange} />;
};

export const Default: Story = {
  render: (args) => <DatePickerWrapper {...args} />,
};

export const PreselectedRange: Story = {
  render: () => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 5);
    const [range, setRange] = useState({ start, end });
    return <DateRangePicker value={range} onChange={setRange} />;
  }
};

export const WithConstraints: Story = {
  render: () => {
    const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
    const minDate = new Date();
    minDate.setDate(minDate.getDate() - 5);
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    
    return (
      <DateRangePicker 
        value={range} 
        onChange={setRange}
        minDate={minDate}
        maxDate={maxDate}
      />
    );
  }
};

export const WithBlackoutDates: Story = {
  render: () => {
    const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
    
    // Disable weekends
    const isWeekend = (date: Date) => {
      const day = date.getDay();
      return day === 0 || day === 6;
    };
    
    return (
      <DateRangePicker 
        value={range} 
        onChange={setRange}
        blackoutDates={isWeekend}
      />
    );
  }
};

export const CustomPresets: Story = {
  render: () => {
    const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
    
    const presets = [
        { label: 'Next Week', getRange: () => {
            const start = new Date();
            start.setDate(start.getDate() + 7);
            const end = new Date(start);
            end.setDate(end.getDate() + 7);
            return { start, end };
        }},
        { label: 'This Year', getRange: () => {
            const now = new Date();
            const start = new Date(now.getFullYear(), 0, 1);
            const end = new Date(now.getFullYear(), 11, 31);
            return { start, end };
        }}
    ];

    return (
      <DateRangePicker 
        value={range} 
        onChange={setRange}
        presets={presets}
      />
    );
  }
};
