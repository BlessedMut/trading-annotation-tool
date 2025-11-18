import React from 'react';
import { Dataset } from '../types';
import { calculateStatistics } from '../utils/export';
import './StatisticsPanel.css';

interface StatisticsPanelProps {
  datasets: Dataset[];
}

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ datasets }) => {
  // Calculate overall statistics across all datasets
  const allAnnotations = datasets.flatMap((ds) => ds.annotations);
  const stats = calculateStatistics(allAnnotations);

  const longPercentage = stats.total > 0 ? ((stats.long / stats.total) * 100).toFixed(1) : '0.0';
  const shortPercentage = stats.total > 0 ? ((stats.short / stats.total) * 100).toFixed(1) : '0.0';

  return (
    <div className="statistics-panel">
      <div className="panel-header">
        <h3>Statistics Dashboard</h3>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-label">Total Annotations</div>
            <div className="stat-value">{stats.total}</div>
          </div>
        </div>

        <div className="stat-card long">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <div className="stat-label">Long Positions</div>
            <div className="stat-value">{stats.long}</div>
            <div className="stat-percentage">{longPercentage}%</div>
          </div>
        </div>

        <div className="stat-card short">
          <div className="stat-icon">📉</div>
          <div className="stat-content">
            <div className="stat-label">Short Positions</div>
            <div className="stat-value">{stats.short}</div>
            <div className="stat-percentage">{shortPercentage}%</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚖️</div>
          <div className="stat-content">
            <div className="stat-label">Average R:R</div>
            <div className="stat-value">1:{stats.averageRR.toFixed(2)}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📏</div>
          <div className="stat-content">
            <div className="stat-label">Total Pips</div>
            <div className="stat-value">{stats.totalPips.toFixed(1)}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📐</div>
          <div className="stat-content">
            <div className="stat-label">Average Pips</div>
            <div className="stat-value">{stats.averagePips.toFixed(1)}</div>
          </div>
        </div>
      </div>

      {datasets.length > 0 && (
        <div className="dataset-stats">
          <h4>Per Dataset</h4>
          {datasets.map((dataset) => {
            const dsStats = calculateStatistics(dataset.annotations);
            return (
              <div key={dataset.id} className="dataset-stat-row">
                <div className="dataset-name">{dataset.name}</div>
                <div className="dataset-stat-values">
                  <span className="stat-badge">{dsStats.total} total</span>
                  <span className="stat-badge long">{dsStats.long} long</span>
                  <span className="stat-badge short">{dsStats.short} short</span>
                  <span className="stat-badge">RR: 1:{dsStats.averageRR.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StatisticsPanel;
