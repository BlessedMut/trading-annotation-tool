import axios from 'axios';
import { Dataset, AnnotationSet } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==================== DATASETS ====================

export const fetchDatasets = async (): Promise<Dataset[]> => {
  const response = await api.get('/datasets');
  return response.data;
};

export const createDataset = async (dataset: Dataset): Promise<{ id: string; success: boolean }> => {
  const response = await api.post('/datasets', dataset);
  return response.data;
};

export const deleteDataset = async (id: string): Promise<{ success: boolean }> => {
  const response = await api.delete(`/datasets/${id}`);
  return response.data;
};

// ==================== ANNOTATIONS ====================

export const createAnnotation = async (datasetId: string, annotation: AnnotationSet): Promise<{ id: string; success: boolean }> => {
  const response = await api.post('/annotations', {
    id: annotation.id,
    datasetId,
    entryPrice: annotation.entryPrice,
    entryTime: annotation.entryTime,
    entryTimeEnd: annotation.entryTimeEnd,
    takeProfitPrice: annotation.takeProfitPrice,
    stopLossPrice: annotation.stopLossPrice,
    direction: annotation.direction,
    notes: (annotation as any).notes,
    tags: (annotation as any).tags,
  });
  return response.data;
};

export const updateAnnotation = async (annotation: AnnotationSet): Promise<{ success: boolean }> => {
  const response = await api.put(`/annotations/${annotation.id}`, {
    entryPrice: annotation.entryPrice,
    entryTime: annotation.entryTime,
    entryTimeEnd: annotation.entryTimeEnd,
    takeProfitPrice: annotation.takeProfitPrice,
    stopLossPrice: annotation.stopLossPrice,
    direction: annotation.direction,
    notes: (annotation as any).notes,
    tags: (annotation as any).tags,
  });
  return response.data;
};

export const deleteAnnotation = async (id: string): Promise<{ success: boolean }> => {
  const response = await api.delete(`/annotations/${id}`);
  return response.data;
};

// ==================== TEMPLATES ====================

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

export const fetchTemplates = async (): Promise<Template[]> => {
  const response = await api.get('/templates');
  return response.data;
};

export const createTemplate = async (template: Partial<Template>): Promise<{ id: string; success: boolean }> => {
  const response = await api.post('/templates', template);
  return response.data;
};

export const deleteTemplate = async (id: string): Promise<{ success: boolean }> => {
  const response = await api.delete(`/templates/${id}`);
  return response.data;
};

// ==================== SETTINGS ====================

export const fetchSettings = async (): Promise<Record<string, any>> => {
  const response = await api.get('/settings');
  return response.data;
};

export const updateSetting = async (key: string, value: any): Promise<{ success: boolean }> => {
  const response = await api.put(`/settings/${key}`, { value });
  return response.data;
};

// ==================== HISTORY (for undo/redo) ====================

export interface HistoryEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: string;
  beforeState: any;
  afterState: any;
  timestamp: number;
}

export const addHistoryEntry = async (
  action: string,
  entityType: string,
  entityId: string,
  beforeState: any,
  afterState: any
): Promise<{ success: boolean }> => {
  const response = await api.post('/history', {
    action,
    entityType,
    entityId,
    beforeState,
    afterState,
  });
  return response.data;
};

export const fetchHistory = async (limit?: number): Promise<HistoryEntry[]> => {
  const response = await api.get('/history', { params: { limit } });
  return response.data;
};

export const clearOldHistory = async (days?: number): Promise<{ success: boolean }> => {
  const response = await api.delete('/history', { params: { days } });
  return response.data;
};

// ==================== HEALTH ====================

export const checkHealth = async (): Promise<{ status: string; timestamp: number }> => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
