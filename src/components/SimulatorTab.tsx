import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Settings,
  TrendingUp,
  TrendingDown,
  PieChart,
  BookOpen,
  Calendar,
  Layers,
  Percent,
  Coins,
  FileText,
  AlertCircle,
  Play,
  Download,
} from 'lucide-react';
import { StrategyType } from '../types';

interface SimulatorTabProps {
  onBacktestSubmit: (params: any) => Promise<any>;
}

export function SimulatorTab({ onBacktestSubmit }: SimulatorTabProps) {
  const [symbol, setSymbol] = useState('BTC/USDT');
  const [strategy, setStrategy] = useState<StrategyType>('EMA_CROSS');
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '1h' | '4h' | '1d'>('1h');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-07-01');
  const [initialBalance, setInitialBalance] = useState(10000);
  const [tradingFees, setTradingFees] = useState(0.1); // in percentage
  const [slippage, setSlippage] = useState(0.05); // in percentage

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await onBacktestSubmit({
        symbol,
        strategy,
        timeframe,
        startDate,
        endDate,
        initialBalance,
        tradingFees: tradingFees / 100, // convert percentage
        slippage: slippage / 100, // convert percentage
      });
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReport = () => {
    window.open('/api/report/pdf?limit=100', '_blank');
  };

  return (
    <div className="space-y-6" id="simulator-tab">
      {/* Simulation Engine Parameters Form */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-sm p-5">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-4 font-sans flex items-center gap-2">
          <Settings className="h-3.5 w-3.5 text-cyan-400" /> Quantum Backtesting Settings
        </h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Trading Asset</label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="BTC/USDT">BTC/USDT (Bitcoin Index)</option>
              <option value="ETH/USDT">ETH/USDT (Ethereum Index)</option>
              <option value="SOL/USDT">SOL/USDT (Solana Index)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Quantitative Strategy</label>
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as StrategyType)}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="EMA_CROSS">EMA Cross (Golden Cross 9/21)</option>
              <option value="RSI_MOMENTUM">RSI Momentum Overbought/Oversold</option>
              <option value="MACD_TREND">MACD Trend Crossover Line</option>
              <option value="BOLLINGER_BANDS">Bollinger Bands Mean Reversion</option>
              <option value="VWAP_MEAN_REVERSION">VWAP Discount Reversion</option>
              <option value="ATR_BREAKOUT">ATR Breakout Stop-and-Reverse</option>
              <option value="SUPERTREND">Supertrend Filter Engine</option>
              <option value="VOLUME_SPIKE">Volume Spike Breakout Outflow</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Timeframe</label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="1m">1m (High Frequency)</option>
              <option value="5m">5m</option>
              <option value="15m">15m</option>
              <option value="1h">1h (Hourly swing)</option>
              <option value="4h">4h</option>
              <option value="1d">1d (Daily macro)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Initial Capital (USDT)</label>
            <input
              type="number"
              value={initialBalance}
              onChange={(e) => setInitialBalance(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Maker/Taker Fee (%)</label>
            <input
              type="number"
              step="0.01"
              value={tradingFees}
              onChange={(e) => setTradingFees(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Slippage Tolerance (%)</label>
            <input
              type="number"
              step="0.01"
              value={slippage}
              onChange={(e) => setSlippage(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-4 pt-2">
            <button
              id="run-backtest-btn"
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-850/40 text-black font-bold font-sans rounded-sm text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.4)]"
            >
              {loading ? 'Executing Backtest Calculations...' : 'Run Quantitative Simulation'}
            </button>
          </div>
        </form>
      </div>

      {/* Results Workspace */}
      {result && (
        <div className="space-y-6" id="backtest-results-wrapper">
          {/* Key Metrics Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider block">Final Capital Balance</span>
              <span className="text-xl font-mono font-bold text-white">${result.metrics.finalBalance.toLocaleString()}</span>
              <span className={`text-[10px] font-mono block mt-1 ${result.metrics.netProfit >= 0 ? 'text-green-400 font-bold' : 'text-rose-400 font-bold'}`}>
                {result.metrics.netProfit >= 0 ? '+' : ''}
                {result.metrics.roi}% Net Return
              </span>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider block">Win Rate (Total)</span>
              <span className="text-xl font-mono font-bold text-white">{result.metrics.winRate}%</span>
              <span className="text-[10px] font-mono text-slate-400 block mt-1">
                {result.metrics.winningTrades} Wins / {result.metrics.losingTrades} Losses
              </span>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider block">Maximum Drawdown</span>
              <span className="text-xl font-mono font-bold text-rose-400">{result.metrics.maxDrawdown}%</span>
              <span className="text-[10px] font-mono text-slate-400 block mt-1">Risk Protection Ratio</span>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider block">Profit Factor / Sharpe</span>
              <span className="text-xl font-mono font-bold text-cyan-400">{result.metrics.profitFactor}x</span>
              <span className="text-[10px] font-mono text-slate-400 block mt-1">Sharpe: {result.metrics.sharpeRatio}</span>
            </div>
          </div>

          {/* Equity growth chart */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-white font-sans">Simulated Capital Equity Curve</h4>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">Tracing growth trajectory from ${initialBalance.toLocaleString()} to ${result.metrics.finalBalance.toLocaleString()}</p>
              </div>
              <button
                id="export-pdf-btn"
                onClick={handlePrintReport}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-sans font-bold uppercase tracking-wider rounded-sm flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-cyan-400" /> Export PDF
              </button>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.equityCurve} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCurve" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#161822" />
                  <XAxis
                    dataKey="time"
                    tickFormatter={(val) => new Date(val).toLocaleDateString()}
                    stroke="#475569"
                    fontSize={10}
                    fontFamily="monospace"
                  />
                  <YAxis
                    stroke="#475569"
                    fontSize={10}
                    fontFamily="monospace"
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0b10', borderColor: '#334155', borderRadius: '4px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                    itemStyle={{ color: '#06b6d4', fontSize: '12px' }}
                    labelFormatter={(val) => `Time: ${new Date(val).toLocaleDateString()}`}
                  />
                  <Area type="monotone" dataKey="balance" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorCurve)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trade Output list */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
            <h4 className="text-[10px] text-slate-500 uppercase font-bold tracking-widest border-b border-slate-800 pb-2">Simulated Transaction Ledger</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                    <th className="pb-2">ID</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Entry Price</th>
                    <th className="pb-2">Exit Price</th>
                    <th className="pb-2">Profit / Loss</th>
                    <th className="pb-2">ROI</th>
                    <th className="pb-2">Duration</th>
                    <th className="pb-2 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-mono divide-y divide-slate-800/40">
                  {result.trades.map((t: any, index: number) => (
                    <tr key={index} className="text-slate-200 hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-500">#{index + 1}</td>
                      <td className="py-2.5 font-bold text-white">{t.type}</td>
                      <td className="py-2.5">${t.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-2.5">${t.exitPrice?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className={`py-2.5 font-bold ${t.profit >= 0 ? 'text-green-400' : 'text-rose-400'}`}>
                        {t.profit >= 0 ? '+$' : '-$'}
                        {Math.abs(t.profit).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className={`py-2.5 font-bold ${t.roi >= 0 ? 'text-green-400' : 'text-rose-400'}`}>
                        {t.roi >= 0 ? '+' : ''}
                        {t.roi}%
                      </td>
                      <td className="py-2.5 text-slate-400">{Math.round((t.duration || 0) / 60)}m</td>
                      <td className="py-2.5 text-right">
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[10px] border border-cyan-500/20">
                          {t.aiConfidence}% AI
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
