export type DateRange = {
  from: Date | undefined;
  to: Date | undefined;
};

export type Time = {
  hours: number;
  minutes: number;
  seconds: number;
};

export type DateRangePickerProps = {
  /**
   * The selected date range.
   */
  selected?: DateRange;
  
  /**
   * Callback when the selection changes.
   */
  onSelect?: (range: DateRange | undefined) => void;
  
  /**
   * The timezone to display and select dates in.
   * Defaults to browser local timezone.
   */
  timezone?: string;
  
  /**
   * Minimum selectable date.
   */
  minDate?: Date;
  
  /**
   * Maximum selectable date.
   */
  maxDate?: Date;
  
  /**
   * Array of dates that cannot be selected.
   */
  disabledDates?: Date[];
  
  /**
   * Placeholder text for inputs.
   */
  placeholder?: string;
  
  /**
   * Class name for styling.
   */
  className?: string;
};

export type CalendarState = {
  viewDate: Date;
  hoverDate: Date | null;
  selecting: 'from' | 'to';
};
