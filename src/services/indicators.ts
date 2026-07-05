import { MarketCandle } from '../types';

/**
 * Technical Indicators for Quantitative Strategies
 */

// Simple Moving Average
export function calculateSMA(prices: number[], period: number): number[] {
  const sma: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      sma.push(prices[i]); // Fallback
    } else {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      sma.push(sum / period);
    }
  }
  return sma;
}

// Exponential Moving Average
export function calculateEMA(prices: number[], period: number): number[] {
  const ema: number[] = [];
  if (prices.length === 0) return ema;
  
  const k = 2 / (period + 1);
  let currentEma = prices[0];
  ema.push(currentEma);
  
  for (let i = 1; i < prices.length; i++) {
    currentEma = prices[i] * k + currentEma * (1 - k);
    ema.push(currentEma);
  }
  return ema;
}

// Relative Strength Index
export function calculateRSI(prices: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  if (prices.length < 2) return Array(prices.length).fill(50);
  
  const gains: number[] = [];
  const losses: number[] = [];
  
  for (let i = 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }
  
  // Initial averages
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;
  
  for (let i = 0; i < prices.length; i++) {
    if (i < period) {
      rsi.push(50); // Neutral fallback for early periods
    } else {
      const idx = i - 1;
      if (idx >= period) {
        avgGain = (avgGain * (period - 1) + gains[idx]) / period;
        avgLoss = (avgLoss * (period - 1) + losses[idx]) / period;
      }
      
      if (avgLoss === 0) {
        rsi.push(100);
      } else {
        const rs = avgGain / avgLoss;
        rsi.push(100 - 100 / (1 + rs));
      }
    }
  }
  return rsi;
}

// MACD (Moving Average Convergence Divergence)
export interface MACDResult {
  macdLine: number[];
  signalLine: number[];
  histogram: number[];
}

export function calculateMACD(
  prices: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MACDResult {
  const fastEma = calculateEMA(prices, fastPeriod);
  const slowEma = calculateEMA(prices, slowPeriod);
  
  const macdLine: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    macdLine.push(fastEma[i] - slowEma[i]);
  }
  
  const signalLine = calculateEMA(macdLine, signalPeriod);
  const histogram: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    histogram.push(macdLine[i] - signalLine[i]);
  }
  
  return { macdLine, signalLine, histogram };
}

// Bollinger Bands
export interface BollingerBandsResult {
  upper: number[];
  middle: number[];
  lower: number[];
}

export function calculateBollingerBands(prices: number[], period = 20, multiplier = 2): BollingerBandsResult {
  const middle = calculateSMA(prices, period);
  const upper: number[] = [];
  const lower: number[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      upper.push(prices[i]);
      lower.push(prices[i]);
    } else {
      const slice = prices.slice(i - period + 1, i + 1);
      const avg = middle[i];
      const variance = slice.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / period;
      const stdDev = Math.sqrt(variance);
      upper.push(avg + multiplier * stdDev);
      lower.push(avg - multiplier * stdDev);
    }
  }
  
  return { upper, middle, lower };
}

// Volume Weighted Average Price (VWAP)
export function calculateVWAP(candles: MarketCandle[]): number[] {
  const vwap: number[] = [];
  let cumulativeTypicalPriceVolume = 0;
  let cumulativeVolume = 0;
  
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    // Typical Price
    const typicalPrice = (c.high + c.low + c.close) / 3;
    cumulativeTypicalPriceVolume += typicalPrice * c.volume;
    cumulativeVolume += c.volume;
    
    if (cumulativeVolume === 0) {
      vwap.push(c.close);
    } else {
      vwap.push(cumulativeTypicalPriceVolume / cumulativeVolume);
    }
  }
  return vwap;
}

// Average True Range (ATR)
export function calculateATR(candles: MarketCandle[], period = 14): number[] {
  const tr: number[] = [];
  if (candles.length === 0) return [];
  
  tr.push(candles[0].high - candles[0].low); // First TR is High - Low
  
  for (let i = 1; i < candles.length; i++) {
    const high = candles[i].high;
    const low = candles[i].low;
    const prevClose = candles[i - 1].close;
    
    const trVal = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    tr.push(trVal);
  }
  
  // Calculate EMA-style smoothed ATR
  const atr: number[] = [];
  let currentAtr = tr[0];
  atr.push(currentAtr);
  
  for (let i = 1; i < tr.length; i++) {
    currentAtr = (currentAtr * (period - 1) + tr[i]) / period;
    atr.push(currentAtr);
  }
  
  return atr;
}

// Supertrend
export interface SupertrendResult {
  trend: number[]; // 1 for long, -1 for short
  line: number[];  // Stop line price
}

export function calculateSupertrend(candles: MarketCandle[], period = 10, multiplier = 3): SupertrendResult {
  const atr = calculateATR(candles, period);
  const trend: number[] = Array(candles.length).fill(1);
  const line: number[] = Array(candles.length).fill(0);
  
  if (candles.length < period) return { trend, line };

  const upperBand: number[] = [];
  const lowerBand: number[] = [];
  
  for (let i = 0; i < candles.length; i++) {
    const hl2 = (candles[i].high + candles[i].low) / 2;
    const offset = multiplier * (atr[i] || 0);
    upperBand.push(hl2 + offset);
    lowerBand.push(hl2 - offset);
  }
  
  const finalUpper: number[] = Array(candles.length).fill(0);
  const finalLower: number[] = Array(candles.length).fill(0);
  
  finalUpper[0] = upperBand[0];
  finalLower[0] = lowerBand[0];
  line[0] = finalUpper[0];
  
  for (let i = 1; i < candles.length; i++) {
    const close = candles[i].close;
    const prevClose = candles[i - 1].close;
    
    // Final Upper Band
    if (upperBand[i] < finalUpper[i - 1] || prevClose > finalUpper[i - 1]) {
      finalUpper[i] = upperBand[i];
    } else {
      finalUpper[i] = finalUpper[i - 1];
    }
    
    // Final Lower Band
    if (lowerBand[i] > finalLower[i - 1] || prevClose < finalLower[i - 1]) {
      finalLower[i] = lowerBand[i];
    } else {
      finalLower[i] = finalLower[i - 1];
    }
    
    // Trend determination
    if (close > finalUpper[i - 1]) {
      trend[i] = 1;
    } else if (close < finalLower[i - 1]) {
      trend[i] = -1;
    } else {
      trend[i] = trend[i - 1];
    }
    
    // Supertrend Line
    line[i] = trend[i] === 1 ? finalLower[i] : finalUpper[i];
  }
  
  return { trend, line };
}
