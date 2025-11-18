import React from 'react';
import { Dataset } from '../types';
import './DatasetManager.css';

interface DatasetManagerProps {
  datasets: Dataset[];
  currentDataset: Dataset | null;
  onSelectDataset: (dataset: Dataset) => void;
  onRemoveDataset: (id: string) => void;
}

const DatasetManager: React.FC<DatasetManagerProps> = ({
  datasets,
  currentDataset,
  onSelectDataset,
  onRemoveDataset,
}) => {
  // Group datasets by instrument
  const groupedDatasets = datasets.reduce((acc, dataset) => {
    if (!acc[dataset.instrument]) {
      acc[dataset.instrument] = [];
    }
    acc[dataset.instrument].push(dataset);
    return acc;
  }, {} as Record<string, Dataset[]>);

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Remove this dataset? All annotations will be lost.')) {
      onRemoveDataset(id);
    }
  };

  return (
    <div className="dataset-manager">
      <h3>Datasets</h3>
      {Object.keys(groupedDatasets).length === 0 ? (
        <div className="no-datasets">
          <p>No datasets loaded</p>
        </div>
      ) : (
        <div className="datasets-grid">
          {Object.entries(groupedDatasets).map(([instrument, instrumentDatasets]) => (
            <div key={instrument} className="instrument-group">
              <div className="instrument-header">
                <span className="instrument-icon">📊</span>
                <span className="instrument-name">{instrument}</span>
                <span className="instrument-count">
                  {instrumentDatasets.length} timeframe{instrumentDatasets.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="timeframe-list">
                {instrumentDatasets.map((dataset) => (
                  <div
                    key={dataset.id}
                    className={`timeframe-item ${currentDataset?.id === dataset.id ? 'active' : ''}`}
                    onClick={() => onSelectDataset(dataset)}
                  >
                    <div className="timeframe-info">
                      <span className="timeframe">{dataset.timeframe}</span>
                      <span className="candles-count">{dataset.data.length} candles</span>
                      <span className="annotations-count">
                        {dataset.annotations.length} annotation{dataset.annotations.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={(e) => handleRemove(e, dataset.id)}
                      title="Remove dataset"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M18 6L6 18M6 6L18 18"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DatasetManager;
