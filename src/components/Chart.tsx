import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time } from 'lightweight-charts';
import { CandleData, AnnotationSet, Template } from '../types';
import './Chart.css';

interface ChartProps {
  data: CandleData[];
  annotations: AnnotationSet[];
  onAddAnnotation: (annotation: Partial<AnnotationSet>) => void;
  onUpdateAnnotation: (id: string, updated: AnnotationSet) => void;
  selectedAnnotation: AnnotationSet | null;
  onSelectAnnotation: (annotation: AnnotationSet | null) => void;
  activeTemplate?: Template | null;
}

interface DragState {
  annotationId: string;
  type: 'entry' | 'tp' | 'sl' | 'left-edge' | 'right-edge';
  startY: number;
  startX: number;
  startPrice: number;
  startTime: number;
}

const Chart: React.FC<ChartProps> = ({
  data,
  annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  selectedAnnotation,
  onSelectAnnotation,
  activeTemplate,
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<any> | null>(null);

  const [annotationMode, setAnnotationMode] = useState(false);
  const [annotationDirection, setAnnotationDirection] = useState<'long' | 'short'>('long');
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dragPreview, setDragPreview] = useState<AnnotationSet | null>(null);
  const [, forceUpdate] = useState({});

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 600,
      layout: {
        background: { color: '#1E222D' },
        textColor: '#D9D9D9',
      },
      grid: {
        vertLines: { color: '#2B2B43' },
        horzLines: { color: '#2B2B43' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#2B2B43',
      },
      timeScale: {
        borderColor: '#2B2B43',
        timeVisible: true,
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    // Subscribe to time scale changes to update annotation positions
    const handleVisibleRangeChange = () => {
      forceUpdate({});
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(handleVisibleRangeChange);

    window.addEventListener('resize', handleResize);

    return () => {
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(handleVisibleRangeChange);
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (!candlestickSeriesRef.current) return;

    const formattedData: CandlestickData[] = data.map((candle) => ({
      time: new Date(candle.time).getTime() / 1000 as Time,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
    }));

    candlestickSeriesRef.current.setData(formattedData);
  }, [data]);

  // Convert price to pixel
  const priceToPixel = useCallback((price: number): number | null => {
    if (!candlestickSeriesRef.current) return null;
    return candlestickSeriesRef.current.priceToCoordinate(price);
  }, []);

  // Convert pixel to price
  const pixelToPrice = useCallback((y: number): number | null => {
    if (!candlestickSeriesRef.current) return null;
    return candlestickSeriesRef.current.coordinateToPrice(y);
  }, []);

  // Convert time to pixel
  const timeToPixel = useCallback((time: number): number | null => {
    if (!chartRef.current) return null;
    return chartRef.current.timeScale().timeToCoordinate(time as Time);
  }, []);

  // Convert pixel to time
  const pixelToTime = useCallback((x: number): number | null => {
    if (!chartRef.current) return null;
    const time = chartRef.current.timeScale().coordinateToTime(x);
    return time ? (typeof time === 'number' ? time : (time as any)) : null;
  }, []);

  // Handle overlay click to create annotation
  const handleOverlayClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    console.log('Overlay clicked!', { annotationMode, hasOverlay: !!overlayRef.current });

    if (!annotationMode || !overlayRef.current || !chartRef.current || data.length === 0) {
      console.log('Click ignored - no annotation mode or no overlay ref or no data');
      return;
    }

    const rect = overlayRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const price = pixelToPrice(y);

    // Convert click X position to time using chart's coordinate system
    const timeScale = chartRef.current.timeScale();
    const clickTime = timeScale.coordinateToTime(x);

    if (!clickTime || !price) {
      console.log('No time or price calculated');
      return;
    }

    // Find the closest candle to the click time
    const clickTimeValue = typeof clickTime === 'number' ? clickTime : (clickTime as any);
    let closestIndex = 0;
    let minDiff = Infinity;

    for (let i = 0; i < data.length; i++) {
      const dataTime = new Date(data[i].time).getTime() / 1000;
      const diff = Math.abs(dataTime - clickTimeValue);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }

    const time = data[closestIndex].time;

    console.log('Click position:', { x, y, price, clickTime: clickTimeValue, closestIndex, time });

    // Calculate default TP/SL based on template or defaults
    let tpPercent = 0.005; // Default 0.5%
    let slPercent = 0.005; // Default 0.5%

    // Apply template if available
    if (activeTemplate) {
      if (activeTemplate.tpOffsetPercent !== undefined) {
        tpPercent = activeTemplate.tpOffsetPercent / 100; // Convert percent to decimal
      }
      if (activeTemplate.slOffsetPercent !== undefined) {
        slPercent = activeTemplate.slOffsetPercent / 100;
      }
      // If R:R ratio is specified but not explicit offsets, calculate from R:R
      if (activeTemplate.rrRatio && !activeTemplate.tpOffsetPercent) {
        tpPercent = slPercent * activeTemplate.rrRatio;
      }
    }

    const defaultTP = annotationDirection === 'long'
      ? price * (1 + tpPercent)  // % above for longs
      : price * (1 - tpPercent); // % below for shorts
    const defaultSL = annotationDirection === 'long'
      ? price * (1 - slPercent)  // % below for longs
      : price * (1 + slPercent); // % above for shorts

    // Calculate width in candles - default 50 candles
    const widthInCandles = 50;
    const endIndex = Math.min(data.length - 1, closestIndex + widthInCandles);
    const endTime = data[endIndex].time;

    console.log('Creating annotation:', {
      price, defaultTP, defaultSL,
      direction: annotationDirection,
      template: activeTemplate?.name,
      tpPercent,
      slPercent
    });

    onAddAnnotation({
      entryPrice: price,
      entryTime: time,
      entryTimeEnd: endTime,
      takeProfitPrice: defaultTP,
      stopLossPrice: defaultSL,
      direction: annotationDirection,
    });

    setAnnotationMode(false);
  }, [annotationMode, annotationDirection, pixelToPrice, data, onAddAnnotation, activeTemplate]);

  // Handle drag start
  const handleDragStart = useCallback((annotationId: string, type: 'entry' | 'tp' | 'sl' | 'left-edge' | 'right-edge', e: React.MouseEvent) => {
    e.stopPropagation();
    const annotation = annotations.find(a => a.id === annotationId);
    if (!annotation) return;

    let startPrice = annotation.entryPrice;
    if (type === 'tp') startPrice = annotation.takeProfitPrice;
    if (type === 'sl') startPrice = annotation.stopLossPrice;

    const startTime = new Date(annotation.entryTime).getTime() / 1000;

    setDragState({
      annotationId,
      type,
      startY: e.clientY,
      startX: e.clientX,
      startPrice,
      startTime,
    });
  }, [annotations]);

  // Handle mouse move while dragging
  useEffect(() => {
    if (!dragState) return;

    let currentUpdate: AnnotationSet | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      if (!overlayRef.current) return;

      const annotation = annotations.find(a => a.id === dragState.annotationId);
      if (!annotation) return;

      const rect = overlayRef.current.getBoundingClientRect();
      const updated = { ...annotation };

      // Handle vertical (price) dragging
      if (dragState.type === 'entry' || dragState.type === 'tp' || dragState.type === 'sl') {
        const y = e.clientY - rect.top;
        const newPrice = pixelToPrice(y);
        if (!newPrice) return;

        if (dragState.type === 'entry') {
          updated.entryPrice = newPrice;
        } else if (dragState.type === 'tp') {
          updated.takeProfitPrice = newPrice;
        } else if (dragState.type === 'sl') {
          updated.stopLossPrice = newPrice;
        }
      }
      // Handle horizontal (time) dragging
      else if (dragState.type === 'left-edge' || dragState.type === 'right-edge') {
        const x = e.clientX - rect.left;
        const newTime = pixelToTime(x);
        if (!newTime) return;

        const newTimeISO = new Date(newTime * 1000).toISOString();

        if (dragState.type === 'left-edge') {
          updated.entryTime = newTimeISO;
        } else if (dragState.type === 'right-edge') {
          updated.entryTimeEnd = newTimeISO;
        }
      }

      currentUpdate = updated;

      // Update preview immediately for visual feedback
      setDragPreview(updated);

      // Throttle actual updates - only update every 50ms
      if (!document.body.dataset.dragging) {
        document.body.dataset.dragging = 'true';
        onUpdateAnnotation(annotation.id, updated);
        setTimeout(() => {
          delete document.body.dataset.dragging;
        }, 50);
      }
    };

    const handleMouseUp = () => {
      // Final update on mouse up
      if (currentUpdate) {
        const annotation = annotations.find(a => a.id === dragState.annotationId);
        if (annotation) {
          onUpdateAnnotation(annotation.id, currentUpdate);
        }
      }
      setDragState(null);
      setDragPreview(null);
      currentUpdate = null;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, annotations, pixelToPrice, pixelToTime, onUpdateAnnotation]);

  // Render annotation boxes
  const renderBoxes = () => {
    if (!candlestickSeriesRef.current || !chartRef.current) return null;

    console.log('Rendering boxes for', annotations.length, 'annotations');

    return annotations.map((annotation, index) => {
      // Use drag preview if this annotation is being dragged
      const displayAnnotation = (dragPreview && dragPreview.id === annotation.id) ? dragPreview : annotation;

      const entryY = priceToPixel(displayAnnotation.entryPrice);
      const tpY = priceToPixel(displayAnnotation.takeProfitPrice);
      const slY = priceToPixel(displayAnnotation.stopLossPrice);

      if (entryY === null || tpY === null || slY === null) {
        console.log(`Annotation ${index} has null coordinates`, { entryY, tpY, slY });
        return null;
      }

      // Calculate horizontal positions using chart's time format
      const startTime = new Date(displayAnnotation.entryTime).getTime() / 1000;

      // Find the annotation's position in the data array
      const startDataIndex = data.findIndex(d => d.time === displayAnnotation.entryTime);
      let endTime: number;

      if (displayAnnotation.entryTimeEnd) {
        endTime = new Date(displayAnnotation.entryTimeEnd).getTime() / 1000;
      } else if (startDataIndex >= 0) {
        // Use 50 candles from the start position
        const endDataIndex = Math.min(data.length - 1, startDataIndex + 50);
        endTime = new Date(data[endDataIndex].time).getTime() / 1000;
      } else {
        // Fallback: use first data point and 50 candles from there
        const endDataIndex = Math.min(data.length - 1, 50);
        endTime = new Date(data[endDataIndex].time).getTime() / 1000;
      }

      console.log(`Annotation ${index} time conversion:`, {
        entryTime: displayAnnotation.entryTime,
        entryTimeEnd: displayAnnotation.entryTimeEnd,
        startDataIndex,
        startTime,
        endTime,
        firstDataTime: data[0]?.time,
        lastDataTime: data[data.length - 1]?.time
      });

      const leftX = timeToPixel(startTime);
      const rightX = timeToPixel(endTime);

      console.log(`Annotation ${index} pixel coords:`, { leftX, rightX });

      if (leftX === null || rightX === null) {
        console.log(`Annotation ${index} time out of range`, { startTime, endTime, leftX, rightX });
        return null;
      }

      const width = Math.abs(rightX - leftX);
      const left = Math.min(leftX, rightX);

      console.log(`Annotation ${index} position:`, {
        left,
        width,
        entryY,
        entryPrice: displayAnnotation.entryPrice,
        time: new Date(startTime * 1000).toISOString()
      });

      // Calculate metrics
      const risk = Math.abs(displayAnnotation.entryPrice - displayAnnotation.stopLossPrice);
      const reward = Math.abs(displayAnnotation.takeProfitPrice - displayAnnotation.entryPrice);
      const rrRatio = risk > 0 ? (reward / risk).toFixed(2) : '0.00';
      const tpPips = Math.abs(displayAnnotation.takeProfitPrice - displayAnnotation.entryPrice) * 10000;
      const slPips = Math.abs(displayAnnotation.entryPrice - displayAnnotation.stopLossPrice) * 10000;

      const isLong = displayAnnotation.direction === 'long';

      // Calculate zone dimensions
      const tpTop = Math.min(entryY, tpY);
      const tpHeight = Math.abs(tpY - entryY);
      const slTop = Math.min(entryY, slY);
      const slHeight = Math.abs(slY - entryY);

      return (
        <React.Fragment key={annotation.id}>
          {/* TP Zone */}
          <div
            className="annotation-zone"
            style={{
              position: 'absolute',
              left: `${left}px`,
              width: `${width}px`,
              top: `${tpTop}px`,
              height: `${tpHeight}px`,
              backgroundColor: 'rgba(38, 166, 154, 0.2)', // Always green for TP
              border: '2px solid #26a69a',
              cursor: 'ns-resize',
              pointerEvents: 'auto',
              zIndex: 10,
            }}
            onMouseDown={(e) => handleDragStart(annotation.id, 'tp', e)}
          >
            {/* Left Edge Handle */}
            <div
              className="edge-handle"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '12px',
                cursor: 'ew-resize',
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                pointerEvents: 'auto',
                zIndex: 20,
                opacity: 0.6,
                transition: 'opacity 0.2s',
              }}
              onMouseDown={(e) => handleDragStart(annotation.id, 'left-edge', e)}
            />
            {/* Right Edge Handle */}
            <div
              className="edge-handle"
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: '12px',
                cursor: 'ew-resize',
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                pointerEvents: 'auto',
                zIndex: 20,
                opacity: 0.6,
                transition: 'opacity 0.2s',
              }}
              onMouseDown={(e) => handleDragStart(annotation.id, 'right-edge', e)}
            />
          </div>

          {/* Entry Line */}
          <div
            className="annotation-zone"
            style={{
              position: 'absolute',
              left: `${left}px`,
              width: `${width}px`,
              top: `${entryY - 2}px`,
              height: '4px',
              backgroundColor: '#FFA500',
              border: '2px dashed #FFA500',
              cursor: 'ns-resize',
              pointerEvents: 'auto',
              zIndex: 10,
            }}
            onMouseDown={(e) => handleDragStart(annotation.id, 'entry', e)}
          >
          </div>

          {/* SL Zone */}
          <div
            className="annotation-zone"
            style={{
              position: 'absolute',
              left: `${left}px`,
              width: `${width}px`,
              top: `${slTop}px`,
              height: `${slHeight}px`,
              backgroundColor: 'rgba(239, 83, 80, 0.2)', // Always red for SL
              border: '2px solid #ef5350',
              cursor: 'ns-resize',
              pointerEvents: 'auto',
              zIndex: 10,
            }}
            onMouseDown={(e) => handleDragStart(annotation.id, 'sl', e)}
          >
            {/* Left Edge Handle */}
            <div
              className="edge-handle"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '12px',
                cursor: 'ew-resize',
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                pointerEvents: 'auto',
                zIndex: 20,
                opacity: 0.6,
                transition: 'opacity 0.2s',
              }}
              onMouseDown={(e) => handleDragStart(annotation.id, 'left-edge', e)}
            />
            {/* Right Edge Handle */}
            <div
              className="edge-handle"
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: '12px',
                cursor: 'ew-resize',
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                pointerEvents: 'auto',
                zIndex: 20,
                opacity: 0.6,
                transition: 'opacity 0.2s',
              }}
              onMouseDown={(e) => handleDragStart(annotation.id, 'right-edge', e)}
            />
          </div>

          {/* R/R Display */}
          <div style={{
            position: 'absolute',
            left: '50%',
            top: `${entryY}px`,
            transform: 'translate(-50%, -50%)',
            padding: '6px 12px',
            background: 'rgba(49, 121, 245, 0.95)',
            color: 'white',
            fontSize: '13px',
            fontWeight: 'bold',
            borderRadius: '6px',
            pointerEvents: 'none',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            zIndex: 15,
          }}>
            R:R 1:{rrRatio}
          </div>
        </React.Fragment>
      );
    });
  };

  return (
    <div className="chart-wrapper">
      <div className="chart-controls">
        <button
          className={`control-btn ${annotationMode ? 'active' : ''}`}
          onClick={() => setAnnotationMode(!annotationMode)}
        >
          {annotationMode ? 'Cancel' : 'Add Annotation'}
        </button>

        {/* Direction Toggle */}
        <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
          <button
            className={`control-btn ${annotationDirection === 'long' ? 'active' : ''}`}
            onClick={() => setAnnotationDirection('long')}
            style={{
              padding: '8px 16px',
              backgroundColor: annotationDirection === 'long' ? '#26a69a' : '#2B2B43',
              fontSize: '12px',
            }}
          >
            Long
          </button>
          <button
            className={`control-btn ${annotationDirection === 'short' ? 'active' : ''}`}
            onClick={() => setAnnotationDirection('short')}
            style={{
              padding: '8px 16px',
              backgroundColor: annotationDirection === 'short' ? '#ef5350' : '#2B2B43',
              fontSize: '12px',
            }}
          >
            Short
          </button>
        </div>

        {annotationMode && (
          <div className="annotation-instructions">
            Click anywhere on the chart to place {annotationDirection} annotation
          </div>
        )}
      </div>
      <div style={{ position: 'relative', height: '600px' }}>
        <div
          ref={chartContainerRef}
          className="chart-container"
        />
        <div
          ref={overlayRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          {/* Click catcher for annotation mode */}
          {annotationMode && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'auto',
                cursor: 'crosshair',
                zIndex: 1,
              }}
              onClick={handleOverlayClick}
            />
          )}
          {renderBoxes()}
        </div>
      </div>
    </div>
  );
};

export default Chart;
