import { OHLCVData, BollingerBandsData, BollingerBandsInputs } from '../types';

/**
 * Calculate Simple Moving Average
 */
function calculateSMA(values: number[], period: number): number[] {
  const sma: number[] = [];
  
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      sma.push(NaN);
    } else {
      const sum = values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      sma.push(sum / period);
    }
  }
  
  return sma;
}

/**
 * Calculate Standard Deviation (Population)
 * Using population standard deviation for consistency with most trading platforms
 */
function calculateStandardDeviation(values: number[], period: number, meanValues: number[]): number[] {
  const stdDev: number[] = [];
  
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1 || isNaN(meanValues[i])) {
      stdDev.push(NaN);
    } else {
      const periodValues = values.slice(i - period + 1, i + 1);
      const mean = meanValues[i];
      
      const variance = periodValues.reduce((sum, value) => {
        return sum + Math.pow(value - mean, 2);
      }, 0) / period; // Population standard deviation
      
      stdDev.push(Math.sqrt(variance));
    }
  }
  
  return stdDev;
}

/**
 * Apply offset to shift the bands forward or backward
 */
function applyOffset(data: BollingerBandsData[], offset: number): BollingerBandsData[] {
  if (offset === 0) return data;
  
  const result: BollingerBandsData[] = [...data];
  
  if (offset > 0) {
    // Shift forward: move values to later timestamps
    for (let i = result.length - 1; i >= offset; i--) {
      result[i] = {
        timestamp: result[i].timestamp,
        basis: result[i - offset].basis,
        upper: result[i - offset].upper,
        lower: result[i - offset].lower,
      };
    }
    // Clear the first 'offset' values
    for (let i = 0; i < offset; i++) {
      result[i] = {
        timestamp: result[i].timestamp,
        basis: NaN,
        upper: NaN,
        lower: NaN,
      };
    }
  } else {
    // Shift backward: move values to earlier timestamps
    const absOffset = Math.abs(offset);
    for (let i = 0; i < result.length - absOffset; i++) {
      result[i] = {
        timestamp: result[i].timestamp,
        basis: result[i + absOffset].basis,
        upper: result[i + absOffset].upper,
        lower: result[i + absOffset].lower,
      };
    }
    // Clear the last 'absOffset' values
    for (let i = result.length - absOffset; i < result.length; i++) {
      result[i] = {
        timestamp: result[i].timestamp,
        basis: NaN,
        upper: NaN,
        lower: NaN,
      };
    }
  }
  
  return result;
}

/**
 * Compute Bollinger Bands
 * Formula:
 * - Basis = SMA(close, length)
 * - Upper = Basis + (stdDevMultiplier * StdDev)
 * - Lower = Basis - (stdDevMultiplier * StdDev)
 * 
 * Note: Using population standard deviation for consistency with trading platforms
 */
export function computeBollingerBands(
  data: OHLCVData[], 
  settings: BollingerBandsInputs
): BollingerBandsData[] {
  const { length, stdDevMultiplier, offset } = settings;
  
  // Extract close prices
  const closePrices = data.map(d => d.close);
  
  // Calculate SMA (basis)
  const smaValues = calculateSMA(closePrices, length);
  
  // Calculate Standard Deviation
  const stdDevValues = calculateStandardDeviation(closePrices, length, smaValues);
  
  // Calculate Bollinger Bands
  const bollingerData: BollingerBandsData[] = data.map((candle, index) => ({
    timestamp: candle.timestamp,
    basis: smaValues[index],
    upper: isNaN(smaValues[index]) || isNaN(stdDevValues[index]) 
      ? NaN 
      : smaValues[index] + (stdDevMultiplier * stdDevValues[index]),
    lower: isNaN(smaValues[index]) || isNaN(stdDevValues[index]) 
      ? NaN 
      : smaValues[index] - (stdDevMultiplier * stdDevValues[index]),
  }));
  
  // Apply offset if specified
  return applyOffset(bollingerData, offset);
}