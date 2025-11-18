import React from 'react';
import { IChartApi } from 'lightweight-charts';
import './ChartControls.css';

interface ChartControlsProps {
  chartRef: React.RefObject<IChartApi | null>;
}

const ChartControls: React.FC<ChartControlsProps> = ({ chartRef }) => {
  const handleZoomIn = () => {
    if (!chartRef.current) return;
    const timeScale = chartRef.current.timeScale();
    const range = timeScale.getVisibleLogicalRange();
    if (range) {
      const newRange = {
        from: range.from + (range.to - range.from) * 0.1,
        to: range.to - (range.to - range.from) * 0.1,
      };
      timeScale.setVisibleLogicalRange(newRange);
    }
  };

  const handleZoomOut = () => {
    if (!chartRef.current) return;
    const timeScale = chartRef.current.timeScale();
    const range = timeScale.getVisibleLogicalRange();
    if (range) {
      const newRange = {
        from: range.from - (range.to - range.from) * 0.1,
        to: range.to + (range.to - range.from) * 0.1,
      };
      timeScale.setVisibleLogicalRange(newRange);
    }
  };

  const handleResetZoom = () => {
    if (!chartRef.current) return;
    chartRef.current.timeScale().fitContent();
  };

  const handlePanLeft = () => {
    if (!chartRef.current) return;
    const timeScale = chartRef.current.timeScale();
    const range = timeScale.getVisibleLogicalRange();
    if (range) {
      const shift = (range.to - range.from) * 0.2;
      timeScale.setVisibleLogicalRange({
        from: range.from - shift,
        to: range.to - shift,
      });
    }
  };

  const handlePanRight = () => {
    if (!chartRef.current) return;
    const timeScale = chartRef.current.timeScale();
    const range = timeScale.getVisibleLogicalRange();
    if (range) {
      const shift = (range.to - range.from) * 0.2;
      timeScale.setVisibleLogicalRange({
        from: range.from + shift,
        to: range.to + shift,
      });
    }
  };

  return (
    <div className="chart-controls-panel">
      <div className="control-group">
        <button onClick={handleZoomIn} title="Zoom In" className="control-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 21L16.65 16.65M11 8V14M8 11H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
        <button onClick={handleZoomOut} title="Zoom Out" className="control-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 21L16.65 16.65M8 11H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
        <button onClick={handleResetZoom} title="Reset Zoom" className="control-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M1 4V10H7M23 20V14H17M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14L18.36 18.36A9 9 0 0 1 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="control-group">
        <button onClick={handlePanLeft} title="Pan Left" className="control-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button onClick={handlePanRight} title="Pan Right" className="control-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChartControls;
