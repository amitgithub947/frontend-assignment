"use client";

import { useEffect, useRef, useState } from 'react';
import { init, dispose } from 'klinecharts';
import { OHLCVData, BollingerBandsData, BollingerBandsSettings } from '@/lib/types';

interface ChartProps {
  data: OHLCVData[];
  bollingerData: BollingerBandsData[];
  settings: BollingerBandsSettings;
  showBollinger: boolean;
}

export default function Chart({ data, bollingerData, settings, showBollinger }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<any>(null);
  const [isChartReady, setIsChartReady] = useState(false);

  // Initialize chart
  useEffect(() => {
    if (!chartRef.current) return;

    chartInstance.current = init(chartRef.current, {
      watermark: { show: false },
      grid: {
        show: true,
        horizontal: {
          show: true,
          size: 1,
          color: '#E5E7EB',
          style: 'solid'
        },
        vertical: {
          show: true,
          size: 1,
          color: '#E5E7EB',
          style: 'solid'
        }
      },
      candle: {
        margin: {
          bottom: 12,
          top: 12
        },
        type: 'candle_solid',
        bar: {
          upColor: '#10B981',
          downColor: '#EF4444',
          noChangeColor: '#6B7280'
        },
        area: {
          lineSize: 2,
          lineColor: '#3B82F6',
          value: 'close'
        },
        priceMark: {
          show: true,
          high: {
            show: true,
            color: '#F97316',
            textMargin: 5,
            textSize: 10
          },
          low: {
            show: true,
            color: '#F97316',
            textMargin: 5,
            textSize: 10
          }
        },
        tooltip: {
          showRule: 'always',
          showType: 'standard',
          custom: (data: any, indicator: any) => {
            const { prev, current } = data;
            if (!current) return [];

            const items = [
              { title: 'Time: ', value: new Date(current.timestamp).toLocaleString() },
              { title: 'Open: ', value: current.open?.toFixed(2) || '--' },
              { title: 'High: ', value: current.high?.toFixed(2) || '--' },
              { title: 'Low: ', value: current.low?.toFixed(2) || '--' },
              { title: 'Close: ', value: current.close?.toFixed(2) || '--' },
              { title: 'Volume: ', value: current.volume?.toLocaleString() || '--' }
            ];

            // Add Bollinger Bands values if available
            if (showBollinger && indicator?.result?.length > 0) {
              const bbData = indicator.result.find((r: any) => r.timestamp === current.timestamp);
              if (bbData) {
                items.push(
                  { title: 'BB Upper: ', value: !isNaN(bbData.upper) ? bbData.upper.toFixed(2) : '--' },
                  { title: 'BB Basis: ', value: !isNaN(bbData.basis) ? bbData.basis.toFixed(2) : '--' },
                  { title: 'BB Lower: ', value: !isNaN(bbData.lower) ? bbData.lower.toFixed(2) : '--' }
                );
              }
            }

            return items;
          }
        }
      },
      xAxis: {
        show: true,
        height: 60,
        axisLine: {
          show: true,
          color: '#D1D5DB',
          size: 1
        },
        tickText: {
          show: true,
          color: '#6B7280',
          size: 12,
          margin: 3
        },
        tickLine: {
          show: true,
          size: 1,
          length: 3,
          color: '#D1D5DB'
        }
      },
      yAxis: {
        show: true,
        width: 80,
        position: 'right',
        type: 'normal',
        inside: false,
        reverse: false,
        axisLine: {
          show: true,
          color: '#D1D5DB',
          size: 1
        },
        tickText: {
          show: true,
          color: '#6B7280',
          size: 12,
          margin: 3
        },
        tickLine: {
          show: true,
          size: 1,
          length: 3,
          color: '#D1D5DB'
        }
      },
      crosshair: {
        show: true,
        horizontal: {
          show: true,
          line: {
            show: true,
            style: 'dashed',
            dashValue: [4, 2],
            size: 1,
            color: '#6B7280'
          },
          text: {
            show: true,
            color: '#FFFFFF',
            size: 12,
            paddingLeft: 2,
            paddingRight: 2,
            paddingTop: 2,
            paddingBottom: 2,
            backgroundColor: '#6B7280'
          }
        },
        vertical: {
          show: true,
          line: {
            show: true,
            style: 'dashed',
            dashValue: [4, 2],
            size: 1,
            color: '#6B7280'
          },
          text: {
            show: true,
            color: '#FFFFFF',
            size: 12,
            paddingLeft: 2,
            paddingRight: 2,
            paddingTop: 2,
            paddingBottom: 2,
            backgroundColor: '#6B7280'
          }
        }
      }
    });

    setIsChartReady(true);

    return () => {
      if (chartInstance.current) {
        dispose(chartRef.current!);
        chartInstance.current = null;
      }
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (!chartInstance.current || !isChartReady) return;

    // Convert data to KLineCharts format
    const chartData = data.map(d => ({
      timestamp: d.timestamp,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
      volume: d.volume
    }));

    chartInstance.current.applyNewData(chartData);
  }, [data, isChartReady]);

  // Update Bollinger Bands indicator
  useEffect(() => {
    if (!chartInstance.current || !isChartReady) return;

    // Remove existing Bollinger Bands indicator
    chartInstance.current.removeIndicator('bollinger_bands');

    if (!showBollinger) return;

    // Create custom Bollinger Bands indicator
    const bollingerIndicator = {
      name: 'bollinger_bands',
      shortName: 'BB',
      series: 'price',
      calcParams: [],
      figures: [
        {
          key: 'upper',
          title: 'Upper',
          type: 'line'
        },
        {
          key: 'basis',
          title: 'Basis', 
          type: 'line'
        },
        {
          key: 'lower',
          title: 'Lower',
          type: 'line'
        }
      ],
      calc: () => {
        return bollingerData.map(d => ({
          upper: isNaN(d.upper) ? null : d.upper,
          basis: isNaN(d.basis) ? null : d.basis,
          lower: isNaN(d.lower) ? null : d.lower,
        }));
      },
      draw: ({ ctx, barSpace, visibleRange, indicator, xAxis, yAxis }: any) => {
        const { from, to } = visibleRange;
        const result = indicator.result;
        
        if (!result || result.length === 0) return;

        // Draw background fill if enabled
        if (settings.style.backgroundFill.visible) {
          ctx.save();
          ctx.globalAlpha = settings.style.backgroundFill.opacity / 100;
          ctx.fillStyle = settings.style.upper.color + '20'; // Add transparency
          
          ctx.beginPath();
          let firstPoint = true;
          
          // Draw upper line
          for (let i = from; i < to; i++) {
            const data = result[i];
            if (!data || data.upper === null || data.lower === null) continue;
            
            const x = xAxis.convertToPixel(i);
            const upperY = yAxis.convertToPixel(data.upper);
            
            if (firstPoint) {
              ctx.moveTo(x, upperY);
              firstPoint = false;
            } else {
              ctx.lineTo(x, upperY);
            }
          }
          
          // Draw lower line (reverse direction for fill)
          for (let i = to - 1; i >= from; i--) {
            const data = result[i];
            if (!data || data.upper === null || data.lower === null) continue;
            
            const x = xAxis.convertToPixel(i);
            const lowerY = yAxis.convertToPixel(data.lower);
            ctx.lineTo(x, lowerY);
          }
          
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Draw lines
        const drawLine = (key: 'upper' | 'basis' | 'lower', style: any) => {
          if (!style.visible) return;
          
          ctx.save();
          ctx.strokeStyle = style.color;
          ctx.lineWidth = style.lineWidth;
          
          if (style.lineStyle === 'dashed') {
            ctx.setLineDash([5, 5]);
          }
          
          ctx.beginPath();
          let firstPoint = true;
          
          for (let i = from; i < to; i++) {
            const data = result[i];
            if (!data || data[key] === null) continue;
            
            const x = xAxis.convertToPixel(i);
            const y = yAxis.convertToPixel(data[key]);
            
            if (firstPoint) {
              ctx.moveTo(x, y);
              firstPoint = false;
            } else {
              ctx.lineTo(x, y);
            }
          }
          
          ctx.stroke();
          ctx.restore();
        };

        drawLine('upper', settings.style.upper);
        drawLine('basis', settings.style.basis);
        drawLine('lower', settings.style.lower);
      }
    };

    chartInstance.current.createIndicator(bollingerIndicator, true);
  }, [bollingerData, settings, showBollinger, isChartReady]);

  return (
    <div 
      ref={chartRef} 
      className="w-full h-[600px] border border-gray-200 rounded-lg bg-white"
      style={{ minHeight: '600px' }}
    />
  );
}