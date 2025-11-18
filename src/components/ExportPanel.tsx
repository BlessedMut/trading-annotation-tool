import React, { useState } from 'react';
import { Dataset } from '../types';
import { exportToCSV, exportToExcel, exportToJSON, captureChartScreenshot } from '../utils/export';
import './ExportPanel.css';

interface ExportPanelProps {
  datasets: Dataset[];
}

const ExportPanel: React.FC<ExportPanelProps> = ({ datasets }) => {
  const [selectedFormat, setSelectedFormat] = useState<'csv' | 'excel' | 'json'>('excel');
  const [includeStatistics, setIncludeStatistics] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const totalAnnotations = datasets.reduce((sum, ds) => sum + ds.annotations.length, 0);

  const handleExport = async () => {
    if (totalAnnotations === 0) {
      alert('No annotations to export');
      return;
    }

    setIsExporting(true);

    try {
      // Filter datasets that have annotations
      const datasetsWithAnnotations = datasets.filter((ds) => ds.annotations.length > 0);

      switch (selectedFormat) {
        case 'csv':
          exportToCSV(datasetsWithAnnotations);
          break;
        case 'excel':
          exportToExcel(datasetsWithAnnotations, includeStatistics);
          break;
        case 'json':
          exportToJSON(datasetsWithAnnotations, true);
          break;
      }
    } catch (error) {
      alert('Export failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsExporting(false);
    }
  };

  const handleScreenshotExport = async () => {
    try {
      await captureChartScreenshot('chart-container', `chart_${new Date().toISOString().split('T')[0]}.png`);
    } catch (error) {
      alert('Screenshot failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  return (
    <div className="export-panel">
      <h3>Export Annotations</h3>
      <div className="export-stats">
        <div className="stat">
          <span className="stat-value">{datasets.length}</span>
          <span className="stat-label">Datasets</span>
        </div>
        <div className="stat">
          <span className="stat-value">{totalAnnotations}</span>
          <span className="stat-label">Annotations</span>
        </div>
      </div>

      <div className="export-format">
        <label>Export Format</label>
        <div className="format-options">
          <button
            className={`format-btn ${selectedFormat === 'csv' ? 'active' : ''}`}
            onClick={() => setSelectedFormat('csv')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 2V8H20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            CSV
          </button>
          <button
            className={`format-btn ${selectedFormat === 'excel' ? 'active' : ''}`}
            onClick={() => setSelectedFormat('excel')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 2V8H20M12 18V12M9 15L12 12L15 15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Excel
          </button>
          <button
            className={`format-btn ${selectedFormat === 'json' ? 'active' : ''}`}
            onClick={() => setSelectedFormat('json')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 2V8H20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 13H14M10 17H14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            JSON
          </button>
        </div>
      </div>

      <div className="export-options">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={includeStatistics}
            onChange={(e) => setIncludeStatistics(e.target.checked)}
          />
          Include Statistics
        </label>
      </div>

      <button
        className="export-btn"
        onClick={handleExport}
        disabled={isExporting || totalAnnotations === 0}
      >
        {isExporting ? (
          <>
            <span className="spinner"></span>
            Exporting...
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M7 10L12 15L17 10M12 15V3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Export {selectedFormat.toUpperCase()}
          </>
        )}
      </button>

      <button
        className="screenshot-btn"
        onClick={handleScreenshotExport}
        title="Capture chart screenshot"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
        </svg>
        Capture Chart
      </button>

      <div className="export-note">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p>
          {selectedFormat === 'excel'
            ? 'Excel export will create separate sheets for each instrument/timeframe'
            : selectedFormat === 'csv'
            ? 'CSV export will create separate files for each instrument/timeframe'
            : 'JSON export will include all data in a structured format'}
        </p>
      </div>
    </div>
  );
};

export default ExportPanel;
