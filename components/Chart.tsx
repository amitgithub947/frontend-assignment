"use client";

import { useEffect, useRef, useState } from "react";
import * as klinecharts from "klinecharts";
import {
  OHLCVData,
  BollingerBandsData,
  BollingerBandsSettings,
} from "@/lib/types";

interface ChartProps {
  data: OHLCVData[];
  bollingerData: BollingerBandsData[];
  settings: BollingerBandsSettings;
  showBollinger: boolean;
}

export default function Chart({
  data,
  bollingerData,
  settings,
  showBollinger,
}: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<any>(null);
  const [isChartReady, setIsChartReady] = useState(false);

  // Initialize chart
  useEffect(() => {
    if (!chartRef.current) return;

    chartInstance.current = klinecharts.init(chartRef.current);

    setIsChartReady(true);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (!chartInstance.current || !isChartReady) return;

    // Convert data to KLineCharts format
    const chartData = data.map((d) => ({
      timestamp: d.timestamp,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
      volume: d.volume,
    }));

    chartInstance.current.applyNewData(chartData);
  }, [data, isChartReady]);

  // Update Bollinger Bands indicator
  useEffect(() => {
    if (!chartInstance.current || !isChartReady) return;

    // Remove existing Bollinger Bands indicator
    chartInstance.current.removeIndicator("bollinger_bands");

    if (!showBollinger) return;

    // Create custom Bollinger Bands indicator
    const bollingerIndicator = {
      name: "bollinger_bands",
      shortName: "BB",
      series: "price",
      calcParams: [],
      figures: [
        {
          key: "upper",
          title: "Upper",
          type: "line",
        },
        {
          key: "basis",
          title: "Basis",
          type: "line",
        },
        {
          key: "lower",
          title: "Lower",
          type: "line",
        },
      ],
      calc: () => {
        return bollingerData.map((d) => ({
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
          ctx.fillStyle = settings.style.upper.color + "20"; // Add transparency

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
        const drawLine = (key: "upper" | "basis" | "lower", style: any) => {
          if (!style.visible) return;

          ctx.save();
          ctx.strokeStyle = style.color;
          ctx.lineWidth = style.lineWidth;

          if (style.lineStyle === "dashed") {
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

        drawLine("upper", settings.style.upper);
        drawLine("basis", settings.style.basis);
        drawLine("lower", settings.style.lower);
      },
    };

    chartInstance.current.createIndicator(bollingerIndicator, true);
  }, [bollingerData, settings, showBollinger, isChartReady]);

  return (
    <div
      ref={chartRef}
      className="w-full h-[600px] border border-gray-200 rounded-lg bg-white"
      style={{ minHeight: "600px" }}
    />
  );
}
