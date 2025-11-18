import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Dataset } from '../types';

export const exportToCSV = (datasets: Dataset[]): void => {
  datasets.forEach((dataset) => {
    const rows = dataset.annotations.map((annotation, index) => ({
      'Entry #': index + 1,
      'Entry Time': annotation.entryTime,
      'Entry Price': annotation.entryPrice,
      'Take Profit Price': annotation.takeProfitPrice,
      'Stop Loss Price': annotation.stopLossPrice,
      'Direction': annotation.direction,
      'Risk/Reward': ((Math.abs(annotation.takeProfitPrice - annotation.entryPrice)) /
                      (Math.abs(annotation.entryPrice - annotation.stopLossPrice))).toFixed(2),
    }));

    const csv = [
      Object.keys(rows[0] || {}).join(','),
      ...rows.map((row) => Object.values(row).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${dataset.instrument}_${dataset.timeframe}_annotations.csv`);
  });
};

export const exportToExcel = (datasets: Dataset[]): void => {
  const workbook = XLSX.utils.book_new();

  datasets.forEach((dataset) => {
    const rows = dataset.annotations.map((annotation, index) => ({
      'Entry #': index + 1,
      'Instrument': dataset.instrument,
      'Timeframe': dataset.timeframe,
      'Entry Time': annotation.entryTime,
      'Entry Price': annotation.entryPrice,
      'Take Profit Price': annotation.takeProfitPrice,
      'Stop Loss Price': annotation.stopLossPrice,
      'Direction': annotation.direction,
      'Pips Profit': Math.abs(annotation.takeProfitPrice - annotation.entryPrice).toFixed(2),
      'Pips Risk': Math.abs(annotation.entryPrice - annotation.stopLossPrice).toFixed(2),
      'Risk/Reward': ((Math.abs(annotation.takeProfitPrice - annotation.entryPrice)) /
                      (Math.abs(annotation.entryPrice - annotation.stopLossPrice))).toFixed(2),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);

    // Auto-size columns
    const maxWidth = rows.reduce((w, r) => Math.max(w, Object.keys(r).length), 10);
    worksheet['!cols'] = Array(maxWidth).fill({ wch: 15 });

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      `${dataset.instrument}_${dataset.timeframe}`.substring(0, 31) // Excel sheet name limit
    );
  });

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `trading_annotations_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToJSON = (datasets: Dataset[]): void => {
  const exportData = datasets.map((dataset) => ({
    instrument: dataset.instrument,
    timeframe: dataset.timeframe,
    annotations: dataset.annotations.map((annotation, index) => ({
      entryNumber: index + 1,
      entryTime: annotation.entryTime,
      entryPrice: annotation.entryPrice,
      takeProfitPrice: annotation.takeProfitPrice,
      stopLossPrice: annotation.stopLossPrice,
      direction: annotation.direction,
      riskReward: ((Math.abs(annotation.takeProfitPrice - annotation.entryPrice)) /
                   (Math.abs(annotation.entryPrice - annotation.stopLossPrice))).toFixed(2),
    })),
  }));

  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  saveAs(blob, `trading_annotations_${new Date().toISOString().split('T')[0]}.json`);
};
