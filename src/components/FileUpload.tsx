import React, { useRef } from 'react';
import { Dataset } from '../types';
import { parseCSV, extractInstrumentAndTimeframe } from '../utils/csvParser';
import './FileUpload.css';

interface FileUploadProps {
  onDatasetsLoaded: (datasets: Dataset[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDatasetsLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);
    setError(null);

    try {
      const datasets: Dataset[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.name.endsWith('.csv')) {
          continue;
        }

        const data = await parseCSV(file);
        const { instrument, timeframe } = extractInstrumentAndTimeframe(file.name);

        datasets.push({
          id: `${instrument}_${timeframe}_${Date.now()}`,
          name: file.name,
          instrument,
          timeframe,
          data,
          annotations: [],
        });
      }

      if (datasets.length === 0) {
        throw new Error('No valid CSV files found');
      }

      onDatasetsLoaded(datasets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="file-upload">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        multiple
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <button onClick={handleClick} className="upload-btn" disabled={isLoading}>
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Loading...
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M10 3V13M10 3L6 7M10 3L14 7M3 13V15C3 15.5304 3.21071 16.0391 3.58579 16.4142C3.96086 16.7893 4.46957 17 5 17H15C15.5304 17 16.0391 16.7893 16.4142 16.4142C16.7893 16.0391 17 15.5304 17 15V13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Upload CSV Files
          </>
        )}
      </button>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default FileUpload;
