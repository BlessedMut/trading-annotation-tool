# Trading Annotation Tool

A professional React-based application for annotating trading data with entry points, take profit, and stop loss levels. Built with TypeScript and Lightweight Charts for a TradingView-like experience.

## Features

- 📊 **TradingView-Style Charts**: Beautiful candlestick charts powered by Lightweight Charts
- 📍 **Interactive Annotations**: Mark entry points, take profit, and stop loss levels with ease
- ✏️ **Full CRUD Operations**: Create, edit, delete, and manage annotations
- 💡 **Hover Information**: Real-time price and time information on hover
- 📁 **Multi-Timeframe Support**: Upload and manage multiple datasets across different timeframes
- 🎯 **Risk/Reward Calculation**: Automatic calculation of risk-reward ratios
- 💾 **Flexible Export**: Export annotations to Excel (with multiple sheets), CSV, or JSON
- 🎨 **Clean UI/UX**: Intuitive interface inspired by professional trading platforms

## Installation

Dependencies are already installed. To start the application:

```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## Usage

### 1. Upload CSV Files

Click the "Upload CSV Files" button and select one or more CSV files. The expected format is:

```csv
time,open,high,low,close,tick_volume,spread,real_volume
2025-08-07 00:00:00,92396.95,92423.59,92181.61,92192.95,14400,78,0
```

File naming convention: `InstrumentName_Timeframe.csv` (e.g., `PainX_400_4H.csv`)

### 2. Select a Dataset

Once uploaded, datasets will appear in the left panel grouped by instrument. Click on a timeframe to view its chart.

### 3. Create Annotations

1. Click the "Add Annotation" button
2. Click on the chart to set the **Entry** price
3. Click again to set the **Take Profit** price
4. Click once more to set the **Stop Loss** price
5. The annotation will be created automatically

The direction (Long/Short) is automatically determined based on the take profit placement relative to entry.

### 4. Edit Annotations

In the right panel:
- Click the "Edit" button on any annotation
- Modify the entry, take profit, or stop loss values
- Change the direction if needed
- Click "Save" to apply changes

### 5. Delete Annotations

Click the "Delete" button on any annotation in the right panel to remove it.

### 6. Export Annotations

In the left panel, under "Export Annotations":
1. Select your preferred format (CSV, Excel, or JSON)
2. Click the export button

**Export Details:**
- **Excel**: Creates separate sheets for each instrument/timeframe
- **CSV**: Creates separate files for each instrument/timeframe
- **JSON**: Single file with all data in structured format

## Project Structure

```
trading-annotation-tool/
├── src/
│   ├── components/
│   │   ├── Chart.tsx              # Main chart component
│   │   ├── Chart.css
│   │   ├── FileUpload.tsx         # File upload component
│   │   ├── FileUpload.css
│   │   ├── AnnotationList.tsx     # Annotation management
│   │   ├── AnnotationList.css
│   │   ├── DatasetManager.tsx     # Dataset selection
│   │   ├── DatasetManager.css
│   │   ├── ExportPanel.tsx        # Export functionality
│   │   └── ExportPanel.css
│   ├── utils/
│   │   ├── csvParser.ts           # CSV parsing utilities
│   │   └── exportData.ts          # Export utilities
│   ├── types.ts                   # TypeScript interfaces
│   ├── App.tsx                    # Main application
│   └── App.css                    # Global styles
└── package.json
```

## Technologies Used

- **React** (with TypeScript): UI framework
- **Lightweight Charts**: TradingView-like charting library
- **PapaParse**: CSV parsing
- **XLSX**: Excel export functionality
- **File-Saver**: File download functionality

## Features in Detail

### Annotation Management

Each annotation includes:
- Entry price and time
- Take profit price
- Stop loss price
- Direction (Long/Short)
- Calculated risk/reward ratio
- Profit and risk in pips

### Chart Interactions

- **Crosshair**: Shows current price and time on hover
- **Price Lines**: Visual indicators for entry, TP, and SL
  - Orange dashed line: Entry
  - Green solid line: Take Profit
  - Red solid line: Stop Loss
- **Zoom & Pan**: Standard chart navigation

### Export Format

Excel export includes:
- Entry #
- Instrument
- Timeframe
- Entry Time
- Entry Price
- Take Profit Price
- Stop Loss Price
- Direction
- Pips Profit
- Pips Risk
- Risk/Reward Ratio

## Tips

1. **Multiple Annotations**: You can create as many annotations as needed on a single chart
2. **Multi-Timeframe Analysis**: Load multiple timeframes for the same instrument to analyze different perspectives
3. **Editing**: Double-click values in edit mode for precise adjustments
4. **Keyboard**: Use Tab to navigate between edit fields quickly

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

## Troubleshooting

**Charts not displaying?**
- Ensure your CSV files are in the correct format
- Check browser console for errors

**Export not working?**
- Make sure you have at least one annotation
- Check if pop-up blockers are disabled

**Performance issues?**
- Try loading fewer datasets at once
- Use smaller CSV files for testing

## License

MIT License - Feel free to use and modify as needed.
