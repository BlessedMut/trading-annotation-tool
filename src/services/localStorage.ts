import { Dataset } from '../types';

const STORAGE_KEYS = {
  DATASETS: 'trading_annotation_datasets',
  SETTINGS: 'trading_annotation_settings',
  THEME: 'trading_annotation_theme',
  TEMPLATES: 'trading_annotation_templates',
};

// ==================== DATASETS ====================

export const saveDatasets = (datasets: Dataset[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.DATASETS, JSON.stringify(datasets));
  } catch (error) {
    console.error('Error saving datasets to localStorage:', error);
  }
};

export const loadDatasets = (): Dataset[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.DATASETS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading datasets from localStorage:', error);
    return [];
  }
};

// ==================== SETTINGS ====================

export const saveSetting = (key: string, value: any): void => {
  try {
    const settings = loadSettings();
    settings[key] = value;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving setting to localStorage:', error);
  }
};

export const loadSettings = (): Record<string, any> => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error loading settings from localStorage:', error);
    return {};
  }
};

// ==================== THEME ====================

export const saveTheme = (theme: 'light' | 'dark'): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (error) {
    console.error('Error saving theme to localStorage:', error);
  }
};

export const loadTheme = (): 'light' | 'dark' => {
  try {
    const theme = localStorage.getItem(STORAGE_KEYS.THEME);
    return (theme === 'light' || theme === 'dark') ? theme : 'dark';
  } catch (error) {
    console.error('Error loading theme from localStorage:', error);
    return 'dark';
  }
};

// ==================== TEMPLATES ====================

export const saveTemplates = (templates: any[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  } catch (error) {
    console.error('Error saving templates to localStorage:', error);
  }
};

export const loadTemplates = (): any[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading templates from localStorage:', error);
    return [];
  }
};

// ==================== UTILITIES ====================

export const clearAllData = (): void => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

export const exportAllData = (): string => {
  try {
    const allData: Record<string, any> = {};
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const data = localStorage.getItem(key);
      if (data) {
        allData[name] = JSON.parse(data);
      }
    });
    return JSON.stringify(allData, null, 2);
  } catch (error) {
    console.error('Error exporting data:', error);
    return '{}';
  }
};

export const importAllData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      if (data[name]) {
        localStorage.setItem(key, JSON.stringify(data[name]));
      }
    });
    return true;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
};
