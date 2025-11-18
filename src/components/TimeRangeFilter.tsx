import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './TimeRangeFilter.css';

interface TimeRangeFilterProps {
  onFilterChange: (start: Date | null, end: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
}

const TimeRangeFilter: React.FC<TimeRangeFilterProps> = ({ onFilterChange, minDate, maxDate }) => {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isActive, setIsActive] = useState(false);

  const handleStartChange = (date: Date | null) => {
    setStartDate(date);
    onFilterChange(date, endDate);
  };

  const handleEndChange = (date: Date | null) => {
    setEndDate(date);
    onFilterChange(startDate, date);
  };

  const handleReset = () => {
    setStartDate(null);
    setEndDate(null);
    setIsActive(false);
    onFilterChange(null, null);
  };

  const handleQuickFilter = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    setStartDate(start);
    setEndDate(end);
    setIsActive(true);
    onFilterChange(start, end);
  };

  return (
    <div className="time-range-filter">
      <div className="filter-header">
        <h4>Time Range Filter</h4>
        <button
          className="toggle-filter-btn"
          onClick={() => setIsActive(!isActive)}
        >
          {isActive ? 'Active' : 'Inactive'}
        </button>
      </div>

      {isActive && (
        <div className="filter-content">
          <div className="date-pickers">
            <div className="date-picker-wrapper">
              <label>From:</label>
              <DatePicker
                selected={startDate}
                onChange={handleStartChange}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                minDate={minDate}
                maxDate={endDate || maxDate}
                dateFormat="yyyy-MM-dd"
                placeholderText="Start date"
                className="date-input"
              />
            </div>
            <div className="date-picker-wrapper">
              <label>To:</label>
              <DatePicker
                selected={endDate}
                onChange={handleEndChange}
                selectsEnd
                startDate={startDate}
                endDate={endDate}
                minDate={startDate || minDate}
                maxDate={maxDate}
                dateFormat="yyyy-MM-dd"
                placeholderText="End date"
                className="date-input"
              />
            </div>
          </div>

          <div className="quick-filters">
            <span className="quick-label">Quick:</span>
            <button onClick={() => handleQuickFilter(7)}>Last 7 days</button>
            <button onClick={() => handleQuickFilter(30)}>Last 30 days</button>
            <button onClick={() => handleQuickFilter(90)}>Last 90 days</button>
          </div>

          <button className="reset-btn" onClick={handleReset}>
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
};

export default TimeRangeFilter;
