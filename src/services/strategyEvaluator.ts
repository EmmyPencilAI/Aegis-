import { MarketCandle, Trade, StrategyType, BotSettings } from '../types';
import {
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateVWAP,
  calculateATR,
  calculateSupertrend,
} from './indicators';

export interface EvaluatorParams {
  strategy: StrategyType;
  initialBalance: number;
  tradingFees: number; // e.g. 0.001 (0.1%)
  slippage: number; // e.g. 0.0005 (0.05%)
  positionSizePct: number; // position size as fractional balance e.g. 0.1 (10%)
  takeProfitPct: number; // e.g. 2.0 (2%)
  stopLossPct: number; // e.g. 1.2 (1.2%)
  trailingStop: boolean;
}

export function runStrategyEvaluation(
  candles: MarketCandle[],
  config: EvaluatorParams
): { trades: Trade[]; equityCurve: { time: number; balance: number }[] } {
  const {
    strategy,
    initialBalance,
    tradingFees,
    slippage,
    positionSizePct,
    takeProfitPct,
    stopLossPct,
    trailingStop,
  } = config;

  const trades: Trade[] = [];
  const equityCurve: { time: number; balance: number }[] = [];
  
  let balance = initialBalance;
  equityCurve.push({ time: candles[0]?.time || Date.now(), balance });

  const closes = candles.map((c) => c.close);
  const len = candles.length;

  // Precompute indicators for efficient loop
  const ema9 = calculateEMA(closes, 9);
  const ema21 = calculateEMA(closes, 21);
  const rsi = calculateRSI(closes, 14);
  const macd = calculateMACD(closes);
  const bb = calculateBollingerBands(closes);
  const vwap = calculateVWAP(candles);
  const atr = calculateATR(candles);
  const supertrend = calculateSupertrend(candles);

  // Volumetric indicators for spikes
  const volSma20 = calculateEMA(candles.map(c => c.volume), 20);

  let activePosition: {
    entryPrice: number;
    amount: number;
    timestamp: number;
    highestPriceSinceEntry: number;
    strategyName: string;
    aiConfidence: number;
  } | null = null;

  for (let i = 20; i < len; i++) {
    const c = candles[i];
    const prevCandle = candles[i - 1];
    const close = c.close;

    // 1. Manage Active Position (Check exit conditions)
    if (activePosition) {
      const entryPrice = activePosition.entryPrice;
      let exitPrice: number | null = null;
      let exitReason = '';

      // Track high price for Trailing Stop
      if (close > activePosition.highestPriceSinceEntry) {
        activePosition.highestPriceSinceEntry = close;
      }

      // Stop Loss
      const slPrice = entryPrice * (1 - stopLossPct / 100);
      // Take Profit
      const tpPrice = entryPrice * (1 + takeProfitPct / 100);

      // Trailing Stop Loss (Stop price moves up with highest close)
      let currentSlPrice = slPrice;
      if (trailingStop) {
        currentSlPrice = activePosition.highestPriceSinceEntry * (1 - stopLossPct / 100);
      }

      if (close <= currentSlPrice) {
        exitPrice = currentSlPrice * (1 - slippage); // Fill with slippage
        exitReason = trailingStop ? 'Trailing Stop Triggered' : 'Stop Loss Triggered';
      } else if (close >= tpPrice) {
        exitPrice = tpPrice * (1 + slippage); // Fill with slippage
        exitReason = 'Take Profit Target Reached';
      } else {
        // Strategy-specific Exit Condition
        let strategyExit = false;

        switch (strategy) {
          case 'EMA_CROSS':
            // EMA 9 crosses below EMA 21
            if (ema9[i] < ema21[i] && ema9[i - 1] >= ema21[i - 1]) {
              strategyExit = true;
              exitReason = 'Bearish EMA Cross';
            }
            break;

          case 'RSI_MOMENTUM':
            // RSI overbought exit
            if (rsi[i] > 70) {
              strategyExit = true;
              exitReason = 'RSI Overbought Area Reach';
            }
            break;

          case 'MACD_TREND':
            // MACD cross below signal
            if (macd.macdLine[i] < macd.signalLine[i] && macd.macdLine[i - 1] >= macd.signalLine[i - 1]) {
              strategyExit = true;
              exitReason = 'MACD Bearish Crossover';
            }
            break;

          case 'BOLLINGER_BANDS':
            // Hits upper band
            if (close >= bb.upper[i]) {
              strategyExit = true;
              exitReason = 'Upper Bollinger Band Touch';
            }
            break;

          case 'SUPERTREND':
            // Supertrend flips to short
            if (supertrend.trend[i] === -1 && supertrend.trend[i - 1] === 1) {
              strategyExit = true;
              exitReason = 'Supertrend Flip bearish';
            }
            break;

          case 'VWAP_MEAN_REVERSION':
            if (close >= vwap[i]) {
              strategyExit = true;
              exitReason = 'Price returned to VWAP standard';
            }
            break;

          default:
            break;
        }

        if (strategyExit) {
          exitPrice = close * (1 - slippage);
        }
      }

      // If exit occurred, record trade
      if (exitPrice !== null) {
        const grossPnL = (exitPrice - entryPrice) * activePosition.amount;
        const entryFee = entryPrice * activePosition.amount * tradingFees;
        const exitFee = exitPrice * activePosition.amount * tradingFees;
        const totalFees = entryFee + exitFee;
        const netPnL = grossPnL - totalFees;

        balance += netPnL;

        const duration = Math.round((c.time - activePosition.timestamp) / 1000);

        trades.push({
          id: `tx-back-${trades.length + 1}`,
          symbol: c.open !== undefined ? 'BTC/USDT' : 'BTC/USDT', // standard
          type: 'BUY', // Entry was buy
          entryPrice,
          exitPrice,
          amount: activePosition.amount,
          profit: Number(netPnL.toFixed(2)),
          fees: Number(totalFees.toFixed(2)),
          roi: Number(((netPnL / (entryPrice * activePosition.amount)) * 100).toFixed(2)),
          duration,
          balanceAfter: Number(balance.toFixed(2)),
          timestamp: activePosition.timestamp,
          exitTimestamp: c.time,
          status: 'CLOSED',
          strategy: activePosition.strategyName,
          reason: exitReason,
          aiConfidence: activePosition.aiConfidence,
        });

        activePosition = null;
      }
    } else {
      // 2. Scan for Entry Condition
      let triggerBuy = false;
      let buyReason = '';
      let confidence = 50 + Math.floor(Math.random() * 25); // Simulated or base confidence

      switch (strategy) {
        case 'EMA_CROSS':
          // Golden Cross: EMA 9 crosses above EMA 21
          if (ema9[i] > ema21[i] && ema9[i - 1] <= ema21[i - 1]) {
            triggerBuy = true;
            buyReason = 'Golden Crossover (EMA 9/21)';
            confidence = 82;
          }
          break;

        case 'RSI_MOMENTUM':
          // oversold cross above 30
          if (rsi[i] > 30 && rsi[i - 1] <= 30) {
            triggerBuy = true;
            buyReason = 'RSI Oversold Bounce (>30)';
            confidence = 74;
          }
          break;

        case 'MACD_TREND':
          // Bullish MACD crossover
          if (macd.macdLine[i] > macd.signalLine[i] && macd.macdLine[i - 1] <= macd.signalLine[i - 1]) {
            triggerBuy = true;
            buyReason = 'MACD Bullish Signal Line Crossover';
            confidence = 79;
          }
          break;

        case 'BOLLINGER_BANDS':
          // Buy on lower band touch
          if (close <= bb.lower[i] && prevCandle.close > bb.lower[i - 1]) {
            triggerBuy = true;
            buyReason = 'Lower Bollinger Band Touch Reversion';
            confidence = 68;
          }
          break;

        case 'VWAP_MEAN_REVERSION':
          // Buy if price is significantly below VWAP (e.g. 1.5%)
          if (close < vwap[i] * 0.985) {
            triggerBuy = true;
            buyReason = 'VWAP Discount Deviation Mean Reversion';
            confidence = 75;
          }
          break;

        case 'ATR_BREAKOUT':
          // Channel breakout based on ATR multiplier
          const channelHigh = closes.slice(i - 10, i).reduce((a, b) => Math.max(a, b), 0);
          if (close > channelHigh + 1.5 * atr[i]) {
            triggerBuy = true;
            buyReason = 'ATR Volatility-Adjusted Channel Breakout';
            confidence = 86;
          }
          break;

        case 'SUPERTREND':
          // Buy when trend flips positive
          if (supertrend.trend[i] === 1 && supertrend.trend[i - 1] === -1) {
            triggerBuy = true;
            buyReason = 'Supertrend Bullish Confirmation Signal';
            confidence = 80;
          }
          break;

        case 'VOLUME_SPIKE':
          // Buy if volume spikes > 250% of average and price is positive
          if (c.volume > volSma20[i] * 2.5 && close > prevCandle.close * 1.005) {
            triggerBuy = true;
            buyReason = 'High Volume Spike Outflow Momentum';
            confidence = 88;
          }
          break;

        default:
          break;
      }

      if (triggerBuy) {
        // Position Sizing: Use positionSizePct of current balance
        const marginUsed = balance * positionSizePct;
        const entryPrice = close * (1 + slippage); // Fill with slippage
        const amount = marginUsed / entryPrice;

        activePosition = {
          entryPrice,
          amount,
          timestamp: c.time,
          highestPriceSinceEntry: entryPrice,
          strategyName: strategy,
          aiConfidence: confidence,
        };
      }
    }

    equityCurve.push({ time: c.time, balance });
  }

  return { trades, equityCurve };
}
