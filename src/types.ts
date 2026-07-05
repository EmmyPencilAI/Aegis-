/**
 * Quantum Aegis TypeScript Type Definitions
 */

export interface Trade {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number | null;
  amount: number;
  profit: number | null;
  fees: number;
  roi: number | null; // percentage
  duration: number | null; // in seconds
  balanceAfter: number;
  timestamp: number;
  exitTimestamp: number | null;
  status: 'OPEN' | 'CLOSED';
  strategy: string;
  reason: string;
  aiConfidence: number; // 0 - 100
}

export type StrategyType =
  | 'EMA_CROSS'
  | 'RSI_MOMENTUM'
  | 'MACD_TREND'
  | 'BOLLINGER_BANDS'
  | 'VWAP_MEAN_REVERSION'
  | 'ATR_BREAKOUT'
  | 'SUPERTREND'
  | 'VOLUME_SPIKE';

export interface StrategyConfig {
  id: StrategyType;
  name: string;
  description: string;
  enabled: boolean;
  params: Record<string, number>;
}

export interface BotSettings {
  apiKey: string;
  apiSecret: string;
  apiPassphrase?: string;
  activeExchange: string; // 'binance' | 'bybit' | 'okx' | 'bitget' | 'mexc'
  exchangeKeys: Record<string, { apiKey: string; apiSecret: string; passphrase?: string }>;
  tradingPair: string;
  positionSize: number; // default e.g. 0.05 BTC or similar
  takeProfit: number; // percentage (e.g. 2%)
  stopLoss: number; // percentage (e.g. 1%)
  trailingStop: boolean;
  activeStrategy: StrategyType;
  telegramToken: string;
  telegramChatId: string;
  paperTrading: boolean;
  // LSTM Parameters
  lstmLearningRate: number;
  lstmHiddenSize: number;
  lstmEpochs: number;
  lstmLookback: number;
  lstmActivation: 'tanh' | 'sigmoid' | 'relu';
}

export interface RiskLimits {
  maxDailyLoss: number; // percentage or USD
  maxDrawdown: number; // percentage
  maxConsecutiveLosses: number;
  positionLimit: number; // Max concurrent open positions
  emergencyStopActive: boolean;
  cooldownHours: number;
  cooldownUntil: number | null;
}

export interface PerformanceAnalytics {
  winRate: number; // e.g. 64.5
  sharpeRatio: number;
  sortinoRatio: number;
  profitFactor: number;
  avgWin: number;
  avgLoss: number;
  recoveryFactor: number;
  drawdown: number; // current drawdown percentage
  roi: number; // total return on investment percentage
  netProfit: number;
  grossProfit: number;
  grossLoss: number;
  totalFees: number;
  tradingFrequency: number; // trades per day
}

export interface MarketCandle {
  time: number; // timestamp
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface BacktestRequest {
  symbol: string;
  startDate: string;
  endDate: string;
  timeframe: '1m' | '5m' | '15m' | '1h' | '4h' | '1d';
  initialBalance: number;
  tradingFees: number; // e.g. 0.001 (0.1%)
  slippage: number; // e.g. 0.0005 (0.05%)
  strategy: StrategyType;
}

export interface BacktestResult {
  metrics: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    initialBalance: number;
    finalBalance: number;
    netProfit: number;
    roi: number;
    maxDrawdown: number;
    profitFactor: number;
    sharpeRatio: number;
    totalFees: number;
  };
  trades: Trade[];
  equityCurve: { time: number; balance: number }[];
}

export interface BotState {
  isRunning: boolean;
  status: 'IDLE' | 'RUNNING' | 'EMERGENCY_STOP' | 'COOLDOWN';
  balance: number;
  paperBalance: number;
  lastUpdate: number;
  vpsStatus: {
    cpuUsage: number;
    ramUsage: number;
    uptime: string;
    status: 'ONLINE' | 'OFFLINE';
  };
  aiAnalysis: {
    marketRegime: 'BULLISH' | 'BEARISH' | 'SIDEWAYS' | 'ACCUMULATION';
    confidence: number;
    trendStrength: number;
    volatility: 'LOW' | 'NORMAL' | 'HIGH';
    lastScan: number;
    recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
    reason: string;
  };
}
