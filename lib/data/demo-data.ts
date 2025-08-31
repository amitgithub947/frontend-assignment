import { OHLCVData } from '../types';

/**
 * Generate realistic demo OHLCV data for testing
 * Creates 500 candles with realistic price movements and volatility
 * Uses a fixed seed for consistent data generation
 */
export function generateDemoData(seed: number = 12345): OHLCVData[] {
  const data: OHLCVData[] = [];
  let currentPrice = 100;
  
  // Use a fixed start time to prevent hydration mismatches
  const startTime = new Date('2024-01-01').getTime();
  
  // Simple seeded random number generator for consistent results
  let seedValue = seed;
  const seededRandom = () => {
    seedValue = (seedValue * 9301 + 49297) % 233280;
    return seedValue / 233280;
  };
  
  for (let i = 0; i < 500; i++) {
    const timestamp = startTime + (i * 24 * 60 * 60 * 1000); // Daily candles
    
    // Generate realistic price movement with trends and volatility
    const trend = Math.sin(i / 50) * 0.001; // Long-term trend
    const volatility = 0.02 + Math.abs(Math.sin(i / 20)) * 0.02; // Variable volatility
    const randomChange = (seededRandom() - 0.5) * volatility + trend;
    
    const open = currentPrice;
    const close = open * (1 + randomChange);
    
    // Calculate high and low with some randomness
    const highLowRange = Math.abs(close - open) + (Math.random() * volatility * open);
    const high = Math.max(open, close) + (seededRandom() * highLowRange * 0.5);
    const low = Math.min(open, close) - (seededRandom() * highLowRange * 0.5);
    
    // Generate volume
    const baseVolume = 1000000;
    const volumeVariation = seededRandom() * 0.5 + 0.5; // 0.5x to 1x variation
    const volume = Math.floor(baseVolume * volumeVariation);
    
    data.push({
      timestamp,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
    
    currentPrice = close;
  }
  
  return data;
}