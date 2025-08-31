"use client";

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Settings, TrendingUp, Eye, EyeOff } from 'lucide-react';
import Chart from '@/components/Chart';
import BollingerSettings from '@/components/BollingerSettings';
import { generateDemoData } from '@/lib/data/demo-data';
import { computeBollingerBands } from '@/lib/indicators/bollinger';
import { BollingerBandsSettings, OHLCVData } from '@/lib/types';

const defaultSettings: BollingerBandsSettings = {
  inputs: {
    length: 20,
    maType: 'SMA',
    source: 'close',
    stdDevMultiplier: 2,
    offset: 0,
  },
  style: {
    basis: {
      visible: true,
      color: '#3B82F6',
      lineWidth: 2,
      lineStyle: 'solid',
    },
    upper: {
      visible: true,
      color: '#EF4444',
      lineWidth: 1,
      lineStyle: 'solid',
    },
    lower: {
      visible: true,
      color: '#EF4444',
      lineWidth: 1,
      lineStyle: 'solid',
    },
    backgroundFill: {
      visible: true,
      opacity: 10,
    },
  },
};

export default function Home() {
  const [data, setData] = useState<OHLCVData[]>([]);
  const [showBollinger, setShowBollinger] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<BollingerBandsSettings>(defaultSettings);

  // Generate demo data on client side only
  useEffect(() => {
    setData(generateDemoData());
  }, []);

  // Calculate Bollinger Bands data
  const bollingerData = useMemo(() => {
    if (!showBollinger || data.length === 0) return [];
    return computeBollingerBands(data, settings.inputs);
  }, [showBollinger, settings.inputs, data]);

  const handleAddIndicator = () => {
    setShowBollinger(true);
  };

  const handleRemoveIndicator = () => {
    setShowBollinger(false);
  };

  const handleSettingsChange = (newSettings: BollingerBandsSettings) => {
    setSettings(newSettings);
  };

  const currentPrice = data[data.length - 1]?.close || 0;
  const priceChange = data.length > 1 
    ? data[data.length - 1].close - data[data.length - 2].close 
    : 0;
  const priceChangePercent = data.length > 1 
    ? (priceChange / data[data.length - 2].close) * 100 
    : 0;

  // Don't render until data is loaded
  if (data.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <TrendingUp className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading chart data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <span>FindScan Trading Chart</span>
            </h1>
            <p className="text-gray-600 mt-1">Professional Bollinger Bands indicator powered by KLineCharts</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                ${currentPrice.toFixed(2)}
              </div>
              <div className={`text-sm flex items-center ${
                priceChange >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} 
                ({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </div>
            </div>
          </div>
        </div>

        {/* Chart Card */}
        <Card className="shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
              <CardTitle className="text-lg">Price Chart with Bollinger Bands</CardTitle>
              <div className="flex items-center space-x-2">
                {!showBollinger ? (
                  <Button onClick={handleAddIndicator} className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4" />
                    <span>Add Bollinger Bands</span>
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setShowBollinger(!showBollinger)}
                      className="flex items-center space-x-2"
                    >
                      {showBollinger ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span>{showBollinger ? 'Hide' : 'Show'} BB</span>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsSettingsOpen(true)}
                      className="flex items-center space-x-2"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleRemoveIndicator}
                      size="sm"
                    >
                      Remove
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <Chart
              data={data}
              bollingerData={bollingerData}
              settings={settings}
              showBollinger={showBollinger}
            />
          </CardContent>
        </Card>

        {/* Current Settings Summary */}
        {showBollinger && (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Current Bollinger Bands Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">Length</div>
                  <div className="text-gray-600">{settings.inputs.length}</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">MA Type</div>
                  <div className="text-gray-600">{settings.inputs.maType}</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">StdDev Multiplier</div>
                  <div className="text-gray-600">{settings.inputs.stdDevMultiplier}</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">Offset</div>
                  <div className="text-gray-600">{settings.inputs.offset}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">About This Implementation</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Chart Library:</strong> KLineCharts v9.x for professional financial charting
            </p>
            <p>
              <strong>Data:</strong> 500 daily candles with realistic price movements and volatility
            </p>
            <p>
              <strong>Calculations:</strong> Population standard deviation, SMA basis, configurable multiplier and offset
            </p>
            <p>
              <strong>Performance:</strong> Optimized for smooth interaction with 200-1000+ candles
            </p>
          </CardContent>
        </Card>
      </div>

      <BollingerSettings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
      />
    </div>
  );
}