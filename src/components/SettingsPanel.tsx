import React, { useState } from 'react';
import { exportAllData, importAllData, clearAllData } from '../services/localStorage';
import './SettingsPanel.css';

interface SettingsPanelProps {
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose }) => {
  const [importing, setImporting] = useState(false);

  const handleExportSettings = () => {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trading-annotations-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const success = importAllData(content);

        if (success) {
          alert('Settings imported successfully! Refreshing page...');
          window.location.reload();
        } else {
          alert('Failed to import settings. Please check the file format.');
        }
      } catch (error) {
        alert('Error importing settings: ' + (error instanceof Error ? error.message : 'Unknown error'));
      } finally {
        setImporting(false);
      }
    };

    reader.onerror = () => {
      alert('Error reading file');
      setImporting(false);
    };

    reader.readAsText(file);
  };

  const handleClearAllData = () => {
    if (window.confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
      if (window.confirm('This will delete all datasets, annotations, templates, and settings. Are you ABSOLUTELY sure?')) {
        clearAllData();
        alert('All data cleared. Refreshing page...');
        window.location.reload();
      }
    }
  };

  return (
    <div className="settings-panel-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h3>Settings & Data Management</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="panel-content">
          <div className="settings-section">
            <h4>Export Data</h4>
            <p className="section-description">
              Download all your datasets, annotations, templates, and settings as a backup.
            </p>
            <button onClick={handleExportSettings} className="action-btn primary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 10L12 15L17 10M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Export All Data
            </button>
          </div>

          <div className="settings-section">
            <h4>Import Data</h4>
            <p className="section-description">
              Restore data from a previously exported backup file.
            </p>
            <label className="action-btn secondary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M17 8L12 3L7 8M12 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {importing ? 'Importing...' : 'Import Data'}
              <input
                type="file"
                accept=".json"
                onChange={handleImportSettings}
                style={{ display: 'none' }}
                disabled={importing}
              />
            </label>
          </div>

          <div className="settings-section danger">
            <h4>Danger Zone</h4>
            <p className="section-description">
              Permanently delete all data from the application. This action cannot be undone.
            </p>
            <button onClick={handleClearAllData} className="action-btn danger">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Clear All Data
            </button>
          </div>

          <div className="settings-info">
            <p><strong>Note:</strong> Data is stored locally in your browser and synced with the backend database when available.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
