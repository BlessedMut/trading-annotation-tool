import { Dataset, AnnotationSet, AnnotationStatistics } from '../types';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';

export const exportToExcel = (datasets: Dataset[], includeStatistics: boolean = true): void => {
  const wb = XLSX.utils.book_new();
  const usedSheetNames = new Set<string>();

  // Helper function to generate unique sheet name within 31 char limit
  const getUniqueSheetName = (baseName: string, maxLength: number = 31): string => {
    let name = baseName.substring(0, maxLength);
    let counter = 1;

    while (usedSheetNames.has(name)) {
      const suffix = `_${counter}`;
      name = baseName.substring(0, maxLength - suffix.length) + suffix;
      counter++;
    }

    usedSheetNames.add(name);
    return name;
  };

  datasets.forEach((dataset, index) => {
    // Create annotations sheet
    const annotations = dataset.annotations.map((ann) => {
      const risk = Math.abs(ann.entryPrice - ann.stopLossPrice);
      const reward = Math.abs(ann.takeProfitPrice - ann.entryPrice);
      const rrRatio = risk > 0 ? (reward / risk).toFixed(2) : '0.00';
      const tpPips = (Math.abs(ann.takeProfitPrice - ann.entryPrice) * 10000).toFixed(1);
      const slPips = (Math.abs(ann.entryPrice - ann.stopLossPrice) * 10000).toFixed(1);

      return {
        ID: ann.id,
        Direction: ann.direction.toUpperCase(),
        'Entry Price': ann.entryPrice.toFixed(5),
        'Entry Time': ann.entryTime,
        'Take Profit': ann.takeProfitPrice.toFixed(5),
        'Stop Loss': ann.stopLossPrice.toFixed(5),
        'TP Pips': tpPips,
        'SL Pips': slPips,
        'R:R Ratio': `1:${rrRatio}`,
        Notes: ann.notes || '',
        Tags: (ann.tags || []).join(', '),
        'Created At': new Date(ann.createdAt).toLocaleString(),
      };
    });

    const ws = XLSX.utils.json_to_sheet(annotations);

    // Set column widths
    ws['!cols'] = [
      { wch: 15 }, // ID
      { wch: 10 }, // Direction
      { wch: 12 }, // Entry Price
      { wch: 20 }, // Entry Time
      { wch: 12 }, // Take Profit
      { wch: 12 }, // Stop Loss
      { wch: 10 }, // TP Pips
      { wch: 10 }, // SL Pips
      { wch: 12 }, // R:R Ratio
      { wch: 30 }, // Notes
      { wch: 20 }, // Tags
      { wch: 20 }, // Created At
    ];

    const sheetName = getUniqueSheetName(dataset.name);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Add statistics sheet if requested
    if (includeStatistics) {
      const stats = calculateStatistics(dataset.annotations);
      const statsData = [
        { Metric: 'Total Annotations', Value: stats.total },
        { Metric: 'Long Positions', Value: stats.long },
        { Metric: 'Short Positions', Value: stats.short },
        { Metric: 'Average R:R Ratio', Value: `1:${stats.averageRR.toFixed(2)}` },
        { Metric: 'Total Pips', Value: stats.totalPips.toFixed(1) },
        { Metric: 'Average Pips', Value: stats.averagePips.toFixed(1) },
      ];

      const statsWs = XLSX.utils.json_to_sheet(statsData);
      statsWs['!cols'] = [{ wch: 25 }, { wch: 20 }];
      // Stats sheet name: base name (max 25 chars) + "_Stats" (6 chars) = 31 chars max
      const statsSheetName = getUniqueSheetName(`${dataset.name.substring(0, 25)}_Stats`);
      XLSX.utils.book_append_sheet(wb, statsWs, statsSheetName);
    }
  });

  // Write file
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });
  saveAs(blob, `trading_annotations_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToCSV = (datasets: Dataset[]): void => {
  let csvContent = '';

  datasets.forEach((dataset, index) => {
    if (index > 0) csvContent += '\n\n';
    csvContent += `Dataset: ${dataset.name}\n`;
    csvContent += `Instrument: ${dataset.instrument}\n`;
    csvContent += `Timeframe: ${dataset.timeframe}\n\n`;

    csvContent += 'ID,Direction,Entry Price,Entry Time,Take Profit,Stop Loss,TP Pips,SL Pips,R:R Ratio,Notes,Tags,Created At\n';

    dataset.annotations.forEach((ann) => {
      const risk = Math.abs(ann.entryPrice - ann.stopLossPrice);
      const reward = Math.abs(ann.takeProfitPrice - ann.entryPrice);
      const rrRatio = risk > 0 ? (reward / risk).toFixed(2) : '0.00';
      const tpPips = (Math.abs(ann.takeProfitPrice - ann.entryPrice) * 10000).toFixed(1);
      const slPips = (Math.abs(ann.entryPrice - ann.stopLossPrice) * 10000).toFixed(1);

      const row = [
        ann.id,
        ann.direction.toUpperCase(),
        ann.entryPrice.toFixed(5),
        ann.entryTime,
        ann.takeProfitPrice.toFixed(5),
        ann.stopLossPrice.toFixed(5),
        tpPips,
        slPips,
        `1:${rrRatio}`,
        `"${(ann.notes || '').replace(/"/g, '""')}"`,
        `"${(ann.tags || []).join(', ')}"`,
        new Date(ann.createdAt).toLocaleString(),
      ].join(',');

      csvContent += row + '\n';
    });
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `trading_annotations_${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportToJSON = (datasets: Dataset[], pretty: boolean = true): void => {
  const data = {
    exportDate: new Date().toISOString(),
    datasets: datasets.map((dataset) => ({
      ...dataset,
      statistics: calculateStatistics(dataset.annotations),
    })),
  };

  const jsonString = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  const blob = new Blob([jsonString], { type: 'application/json' });
  saveAs(blob, `trading_annotations_${new Date().toISOString().split('T')[0]}.json`);
};

export const captureChartScreenshot = async (elementId: string, fileName: string = 'chart.png'): Promise<void> => {
  const element = document.getElementById(elementId) || document.querySelector('.chart-container');

  if (!element) {
    console.error('Chart element not found');
    return;
  }

  try {
    const canvas = await html2canvas(element as HTMLElement, {
      backgroundColor: '#1E222D',
      scale: 2, // Higher quality
      logging: false,
    });

    canvas.toBlob((blob) => {
      if (blob) {
        saveAs(blob, fileName);
      }
    });
  } catch (error) {
    console.error('Error capturing screenshot:', error);
  }
};

export const calculateStatistics = (annotations: AnnotationSet[]): AnnotationStatistics => {
  if (annotations.length === 0) {
    return {
      total: 0,
      long: 0,
      short: 0,
      averageRR: 0,
      totalPips: 0,
      averagePips: 0,
    };
  }

  const long = annotations.filter((a) => a.direction === 'long').length;
  const short = annotations.filter((a) => a.direction === 'short').length;

  let totalRR = 0;
  let totalPips = 0;

  annotations.forEach((ann) => {
    const risk = Math.abs(ann.entryPrice - ann.stopLossPrice);
    const reward = Math.abs(ann.takeProfitPrice - ann.entryPrice);
    const rr = risk > 0 ? reward / risk : 0;
    totalRR += rr;

    const pips = Math.abs(ann.takeProfitPrice - ann.entryPrice) * 10000;
    totalPips += pips;
  });

  return {
    total: annotations.length,
    long,
    short,
    averageRR: totalRR / annotations.length,
    totalPips,
    averagePips: totalPips / annotations.length,
  };
};
