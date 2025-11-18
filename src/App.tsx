import React, { useState, useEffect, useRef } from 'react';
import { IChartApi } from 'lightweight-charts';
import { toast } from 'react-toastify';

// Components
import Chart from './components/Chart';
import FileUpload from './components/FileUpload';
import AnnotationList from './components/AnnotationList';
import DatasetManager from './components/DatasetManager';
import ExportPanel from './components/ExportPanel';
import ThemeToggle from './components/ThemeToggle';
import StatisticsPanel from './components/StatisticsPanel';
import TemplateManager from './components/TemplateManager';
import TimeRangeFilter from './components/TimeRangeFilter';
import AnnotationPanel from './components/AnnotationPanel';
import SettingsPanel from './components/SettingsPanel';
import LoadingSpinner from './components/LoadingSpinner';

// Types
import { Dataset, AnnotationSet, Template } from './types';

// Hooks & Utils
import { useKeyboardShortcuts, createCommonShortcuts } from './hooks/useKeyboardShortcuts';
import { useUndoRedo } from './hooks/useUndoRedo';
import { copyAnnotation, pasteAnnotation, duplicateAnnotation } from './utils/clipboard';
import { validateAnnotation } from './utils/validation';
import { saveDatasets, loadDatasets } from './services/localStorage';
import { fetchDatasets, createDataset, deleteDataset as deleteDatasetAPI } from './services/api';

import './App.css';

function App() {
  // State management with undo/redo
  const [datasets, datasetActions] = useUndoRedo<Dataset[]>([]);
  const [currentDataset, setCurrentDataset] = useState<Dataset | null>(null);
  const [selectedAnnotation, setSelectedAnnotation] = useState<AnnotationSet | null>(null);

  // Templates
  const [templates, setTemplates] = useState<Template[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<Template | null>(null);

  // UI State
  const [showAnnotationPanel, setShowAnnotationPanel] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<{start: Date | null, end: Date | null}>({
    start: null,
    end: null
  });

  // Refs
  const chartRef = useRef<IChartApi | null>(null);

  // Load data on mount - DISABLED: Start with clean state
  // Users should upload CSV files to begin
  useEffect(() => {
    // Optional: You can enable auto-loading by uncommenting this code
    /*
    const loadData = async () => {
      setLoading(true);
      try {
        // Try to load from backend first
        const backendDatasets = await fetchDatasets();
        if (backendDatasets && backendDatasets.length > 0) {
          datasetActions.set(backendDatasets);
          toast.success('Data loaded from backend');
        } else {
          // Fallback to localStorage
          const localDatasets = loadDatasets();
          if (localDatasets && localDatasets.length > 0) {
            datasetActions.set(localDatasets);
            toast.info('Data loaded from local storage');
          }
        }
      } catch (error) {
        console.error('Failed to load from backend, using localStorage:', error);
        const localDatasets = loadDatasets();
        if (localDatasets && localDatasets.length > 0) {
          datasetActions.set(localDatasets);
          toast.warning('Backend unavailable, using local data');
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
    */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save to localStorage when datasets change
  useEffect(() => {
    if (datasets.length > 0) {
      saveDatasets(datasets);
    }
  }, [datasets]);

  // Sync currentDataset with datasets array when datasets change
  useEffect(() => {
    if (currentDataset) {
      const updatedDataset = datasets.find(ds => ds.id === currentDataset.id);
      if (updatedDataset && JSON.stringify(updatedDataset) !== JSON.stringify(currentDataset)) {
        setCurrentDataset(updatedDataset);
      } else if (!updatedDataset) {
        // Current dataset was deleted
        setCurrentDataset(datasets.length > 0 ? datasets[0] : null);
      }
    }
  }, [datasets, currentDataset]);

  // Keyboard shortcuts
  const shortcuts = createCommonShortcuts({
    undo: datasetActions.canUndo ? () => {
      datasetActions.undo();
      toast.info('Undo');
    } : undefined,
    redo: datasetActions.canRedo ? () => {
      datasetActions.redo();
      toast.info('Redo');
    } : undefined,
    delete: selectedAnnotation ? () => {
      handleDeleteAnnotation(selectedAnnotation.id);
      toast.success('Annotation deleted');
    } : undefined,
    copy: selectedAnnotation ? () => {
      copyAnnotation(selectedAnnotation);
      toast.success('Annotation copied');
    } : undefined,
    paste: () => {
      const pasted = pasteAnnotation();
      if (pasted && currentDataset) {
        handleAddAnnotation(pasted);
        toast.success('Annotation pasted');
      }
    },
    escape: () => {
      setSelectedAnnotation(null);
      setShowAnnotationPanel(false);
      setShowSettingsPanel(false);
    },
  });

  // Custom shortcuts for annotation mode
  const annotationShortcuts = [
    {
      key: 'l',
      callback: () => {
        // Switch to long mode - handled in Chart component
        toast.info('Long mode');
      },
      description: 'Switch to Long mode',
    },
    {
      key: 's',
      callback: () => {
        // Switch to short mode - handled in Chart component
        toast.info('Short mode');
      },
      description: 'Switch to Short mode',
    },
    {
      key: 'a',
      callback: () => {
        // Toggle annotation mode - handled in Chart component
        toast.info('Annotation mode toggled');
      },
      description: 'Toggle annotation mode',
    },
  ];

  useKeyboardShortcuts([...shortcuts, ...annotationShortcuts], true);

  // Dataset handlers
  const handleDatasetsLoaded = async (newDatasets: Dataset[]) => {
    const updatedDatasets = [...datasets, ...newDatasets];
    datasetActions.set(updatedDatasets);

    if (newDatasets.length > 0 && !currentDataset) {
      setCurrentDataset(newDatasets[0]);
    }

    // Try to sync with backend
    try {
      for (const dataset of newDatasets) {
        await createDataset(dataset);
      }
      toast.success(`${newDatasets.length} dataset(s) loaded and synced`);
    } catch (error) {
      console.error('Failed to sync with backend:', error);
      toast.warning(`${newDatasets.length} dataset(s) loaded locally`);
    }
  };

  const handleSelectDataset = (dataset: Dataset) => {
    setCurrentDataset(dataset);
    setSelectedAnnotation(null);
  };

  const handleRemoveDataset = async (id: string) => {
    const updatedDatasets = datasets.filter((ds) => ds.id !== id);
    datasetActions.set(updatedDatasets);

    if (currentDataset?.id === id) {
      const remaining = updatedDatasets;
      setCurrentDataset(remaining.length > 0 ? remaining[0] : null);
    }

    // Try to delete from backend
    try {
      await deleteDatasetAPI(id);
      toast.success('Dataset deleted');
    } catch (error) {
      console.error('Failed to delete from backend:', error);
      toast.warning('Dataset deleted locally');
    }
  };

  // Annotation handlers
  const handleAddAnnotation = (annotation: Partial<AnnotationSet>) => {
    if (!currentDataset) return;

    // Validate annotation
    const validation = validateAnnotation(annotation);
    if (!validation.valid) {
      toast.error(validation.errors.join(', '));
      return;
    }

    // Show warnings
    validation.warnings.forEach(warning => toast.warning(warning));

    const newAnnotation: AnnotationSet = {
      id: `annotation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      entryPrice: annotation.entryPrice!,
      entryTime: annotation.entryTime!,
      entryTimeEnd: annotation.entryTimeEnd,
      takeProfitPrice: annotation.takeProfitPrice!,
      stopLossPrice: annotation.stopLossPrice!,
      direction: annotation.direction!,
      notes: annotation.notes,
      tags: annotation.tags,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updatedDatasets = datasets.map((ds) =>
      ds.id === currentDataset.id
        ? { ...ds, annotations: [...ds.annotations, newAnnotation] }
        : ds
    );
    datasetActions.set(updatedDatasets);
    // currentDataset will be auto-synced by useEffect

    toast.success('Annotation created');
  };

  const handleUpdateAnnotation = (id: string, updated: AnnotationSet) => {
    if (!currentDataset) return;

    const updatedDatasets = datasets.map((ds) =>
      ds.id === currentDataset.id
        ? {
            ...ds,
            annotations: ds.annotations.map((ann) => (ann.id === id ? updated : ann)),
          }
        : ds
    );
    datasetActions.set(updatedDatasets);
    // currentDataset will be auto-synced by useEffect

    toast.success('Annotation updated');
  };

  const handleDeleteAnnotation = (id: string) => {
    if (!currentDataset) return;

    const updatedDatasets = datasets.map((ds) =>
      ds.id === currentDataset.id
        ? { ...ds, annotations: ds.annotations.filter((ann) => ann.id !== id) }
        : ds
    );
    datasetActions.set(updatedDatasets);
    // currentDataset will be auto-synced by useEffect

    if (selectedAnnotation?.id === id) {
      setSelectedAnnotation(null);
    }
  };

  const handleDuplicateAnnotation = () => {
    if (selectedAnnotation) {
      const duplicated = duplicateAnnotation(selectedAnnotation);
      handleAddAnnotation(duplicated);
      toast.success('Annotation duplicated');
    }
  };

  // Template handlers
  const handleApplyTemplate = (template: Template) => {
    setActiveTemplate(template);
    toast.success(`Template "${template.name}" applied - Use it when creating annotations`);
  };

  const handleCreateTemplate = (template: Partial<Template>) => {
    const newTemplate: Template = {
      id: template.id || `template_${Date.now()}`,
      name: template.name!,
      description: template.description,
      rrRatio: template.rrRatio!,
      tpOffsetPips: template.tpOffsetPips,
      slOffsetPips: template.slOffsetPips,
      tpOffsetPercent: template.tpOffsetPercent,
      slOffsetPercent: template.slOffsetPercent,
      createdAt: template.createdAt || Date.now(),
    };

    setTemplates([...templates, newTemplate]);
    toast.success('Template created');
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
    toast.success('Template deleted');
  };

  // Time range filter handler
  const handleTimeRangeChange = (start: Date | null, end: Date | null) => {
    setTimeRange({ start, end });
    if (start || end) {
      toast.info('Time range filter applied');
    }
  };

  // Filter data by time range
  const getFilteredData = () => {
    if (!currentDataset) return null;

    if (!timeRange.start && !timeRange.end) {
      return currentDataset;
    }

    const filteredData = currentDataset.data.filter(candle => {
      const candleTime = new Date(candle.time).getTime();
      const startTime = timeRange.start ? timeRange.start.getTime() : 0;
      const endTime = timeRange.end ? timeRange.end.getTime() : Date.now();
      return candleTime >= startTime && candleTime <= endTime;
    });

    return {
      ...currentDataset,
      data: filteredData
    };
  };

  const filteredDataset = getFilteredData();

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 3L21 21M3 10H21M3 17H21M10 3L17 10L10 17"
                stroke="#3179F5"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h1>Trading Annotation Tool</h1>
          </div>
          <div className="header-actions">
            <ThemeToggle />
            <button
              className="settings-btn"
              onClick={() => setShowSettingsPanel(true)}
              title="Settings"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 1v6m0 6v6M1 12h6m6 0h6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            <FileUpload onDatasetsLoaded={handleDatasetsLoaded} />
          </div>
        </div>
      </header>

      <main className="app-main">
        {datasets.length === 0 ? (
          <div className="welcome-screen">
            <div className="welcome-content">
              <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9"
                  stroke="#3179F5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M3 10H21M8 21V3M16 3V21"
                  stroke="#3179F5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.5"
                />
              </svg>
              <h2>Welcome to Trading Annotation Tool</h2>
              <p>Get started by uploading your CSV trading data files</p>
              <ul className="features-list">
                <li>📊 Visualize candlestick data with TradingView-like charts</li>
                <li>📍 Mark entry points, take profit, and stop loss levels</li>
                <li>✏️ Edit and manage annotations with notes and tags</li>
                <li>📁 Support for multiple timeframes and instruments</li>
                <li>💾 Export annotations to Excel, CSV, or JSON</li>
                <li>🎨 Light/Dark theme support</li>
                <li>⌨️ Keyboard shortcuts for efficiency</li>
                <li>↩️ Undo/Redo support</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="workspace">
            <div className="left-panel">
              <DatasetManager
                datasets={datasets}
                currentDataset={currentDataset}
                onSelectDataset={handleSelectDataset}
                onRemoveDataset={handleRemoveDataset}
              />

              <TemplateManager
                templates={templates}
                onApplyTemplate={handleApplyTemplate}
                onCreateTemplate={handleCreateTemplate}
                onDeleteTemplate={handleDeleteTemplate}
              />

              <TimeRangeFilter
                onFilterChange={handleTimeRangeChange}
                minDate={currentDataset && currentDataset.data.length > 0
                  ? new Date(currentDataset.data[0].time)
                  : undefined}
                maxDate={currentDataset && currentDataset.data.length > 0
                  ? new Date(currentDataset.data[currentDataset.data.length - 1].time)
                  : undefined}
              />

              <ExportPanel datasets={datasets} />
            </div>

            <div className="main-panel">
              {filteredDataset ? (
                <Chart
                  data={filteredDataset.data}
                  annotations={filteredDataset.annotations}
                  onAddAnnotation={handleAddAnnotation}
                  onUpdateAnnotation={handleUpdateAnnotation}
                  selectedAnnotation={selectedAnnotation}
                  onSelectAnnotation={setSelectedAnnotation}
                  activeTemplate={activeTemplate}
                />
              ) : (
                <div className="no-dataset-selected">
                  <p>Select a dataset to start annotating</p>
                </div>
              )}
            </div>

            <div className="right-panel">
              <StatisticsPanel datasets={datasets} />

              {currentDataset && (
                <AnnotationList
                  annotations={currentDataset.annotations}
                  onUpdate={handleUpdateAnnotation}
                  onDelete={handleDeleteAnnotation}
                  selectedAnnotation={selectedAnnotation}
                  onSelect={(ann) => {
                    setSelectedAnnotation(ann);
                    if (ann) {
                      setShowAnnotationPanel(true);
                    }
                  }}
                />
              )}

              {selectedAnnotation && (
                <div className="annotation-actions">
                  <button onClick={() => setShowAnnotationPanel(true)} className="edit-btn">
                    Edit Details
                  </button>
                  <button onClick={handleDuplicateAnnotation} className="duplicate-btn">
                    Duplicate
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {showAnnotationPanel && selectedAnnotation && (
        <AnnotationPanel
          annotation={selectedAnnotation}
          onUpdate={handleUpdateAnnotation}
          onClose={() => setShowAnnotationPanel(false)}
        />
      )}

      {showSettingsPanel && (
        <SettingsPanel onClose={() => setShowSettingsPanel(false)} />
      )}

      {loading && <LoadingSpinner fullScreen text="Loading data..." />}

      {/* Undo/Redo indicator */}
      {(datasetActions.canUndo || datasetActions.canRedo) && (
        <div className="undo-redo-indicator">
          <button
            onClick={() => datasetActions.undo()}
            disabled={!datasetActions.canUndo}
            title="Undo (Ctrl+Z)"
          >
            ↶
          </button>
          <button
            onClick={() => datasetActions.redo()}
            disabled={!datasetActions.canRedo}
            title="Redo (Ctrl+Y)"
          >
            ↷
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
