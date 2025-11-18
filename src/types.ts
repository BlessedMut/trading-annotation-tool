export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  tick_volume: number;
  spread: number;
  real_volume: number;
}

export interface Annotation {
  id: string;
  type: 'entry' | 'takeProfit' | 'stopLoss';
  price: number;
  time: string;
  color: string;
  label: string;
}

export interface AnnotationSet {
  id: string;
  entryPrice: number;
  entryTime: string;
  entryTimeEnd?: string; // End time for entry zone
  takeProfitPrice: number;
  takeProfitPriceEnd?: number; // For TP zone height
  takeProfitTimeEnd?: string; // For TP zone width
  stopLossPrice: number;
  stopLossPriceEnd?: number; // For SL zone height
  stopLossTimeEnd?: string; // For SL zone width
  direction: 'long' | 'short';
  notes?: string; // User notes/comments
  tags?: string[]; // Tags for categorization
  createdAt: number;
  updatedAt?: number;
}

export interface Dataset {
  id: string;
  name: string;
  instrument: string;
  timeframe: string;
  data: CandleData[];
  annotations: AnnotationSet[];
}

export interface ExportFormat {
  type: 'csv' | 'excel' | 'json';
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  rrRatio: number;
  tpOffsetPips?: number;
  slOffsetPips?: number;
  tpOffsetPercent?: number;
  slOffsetPercent?: number;
  createdAt: number;
}

export interface ChartIndicator {
  id: string;
  type: 'ma' | 'sr' | 'fibonacci';
  enabled: boolean;
  settings: any;
}

export interface TimeRange {
  start: Date;
  end: Date;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  defaultRRRatio: number;
  defaultDirection: 'long' | 'short';
  autoSave: boolean;
  syncWithBackend: boolean;
  chartIndicators: ChartIndicator[];
  exportSettings: {
    includeScreenshots: boolean;
    includeStatistics: boolean;
  };
}

export interface AnnotationStatistics {
  total: number;
  long: number;
  short: number;
  averageRR: number;
  totalPips: number;
  averagePips: number;
}
