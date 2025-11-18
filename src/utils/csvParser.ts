import Papa from 'papaparse';
import { CandleData } from '../types';

export const parseCSV = (file: File): Promise<CandleData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = results.data.map((row: any) => {
            // Handle both formats:
            // Format 1: time,open,high,low,close,tick_volume,spread,real_volume
            // Format 2: <DATE>,<TIME>,<OPEN>,<HIGH>,<LOW>,<CLOSE>,<TICKVOL>,<VOL>,<SPREAD>

            const hasAngleBrackets = '<DATE>' in row || '<OPEN>' in row;

            if (hasAngleBrackets) {
              // Format 2: Combine <DATE> and <TIME> into a single timestamp
              const dateStr = row['<DATE>'];
              const timeStr = row['<TIME>'];
              const combinedTime = `${dateStr} ${timeStr}`.replace(/\./g, '-');

              return {
                time: combinedTime,
                open: parseFloat(row['<OPEN>']),
                high: parseFloat(row['<HIGH>']),
                low: parseFloat(row['<LOW>']),
                close: parseFloat(row['<CLOSE>']),
                tick_volume: parseInt(row['<TICKVOL>']),
                spread: parseInt(row['<SPREAD>']),
                real_volume: parseInt(row['<VOL>']),
              };
            } else {
              // Format 1: Standard format
              return {
                time: row.time,
                open: parseFloat(row.open),
                high: parseFloat(row.high),
                low: parseFloat(row.low),
                close: parseFloat(row.close),
                tick_volume: parseInt(row.tick_volume),
                spread: parseInt(row.spread),
                real_volume: parseInt(row.real_volume),
              };
            }
          });
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

export const extractInstrumentAndTimeframe = (filename: string): { instrument: string; timeframe: string } => {
  // Handle two formats:
  // Format 1: PainX_400_1M.csv (instrument_number_timeframe)
  // Format 2: PainX 400_M1_202509042308_202511131756.csv (instrument_timeframe_startdate_enddate)

  const nameWithoutExt = filename.replace('.csv', '');

  // Check if it's Format 2 (contains spaces and date timestamps)
  if (/\d{12}_\d{12}$/.test(nameWithoutExt)) {
    // Format 2: Extract instrument and timeframe before the timestamps
    const parts = nameWithoutExt.split('_');
    // Remove the last two parts (timestamps)
    const relevantParts = parts.slice(0, -2);
    const timeframe = relevantParts[relevantParts.length - 1]; // e.g., M1
    const instrument = relevantParts.slice(0, -1).join('_'); // e.g., PainX 400

    return {
      instrument: instrument,
      timeframe: timeframe,
    };
  } else {
    // Format 1: Standard format (instrument_timeframe)
    const parts = nameWithoutExt.split('_');
    return {
      instrument: parts.slice(0, -1).join('_'),
      timeframe: parts[parts.length - 1],
    };
  }
};
