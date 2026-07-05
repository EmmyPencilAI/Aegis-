import React, { useState, useEffect } from 'react';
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
  Play,
  Square,
  Activity,
  Cpu,
  TrendingUp,
  Sliders,
  AlertTriangle,
  Zap,
  Terminal as TerminalIcon,
  RefreshCw,
  TrendingDown,
  Sparkles,
  Server,
  Download,
} from 'lucide-react';
import { Trade, BotState } from '../types';

interface TerminalProps {
  status: any;
  candles: any[];
  trades: Trade[];
  logs: any[];
  onControl: (action: 'START' | 'STOP' | 'RESTART' | 'EMERGENCY_STOP') => void;
  onRefresh: () => void;
}

export function TerminalTab({
  status,
  candles,
  trades,
  logs,
  onControl,
  onRefresh,
}: TerminalProps) {
  const [tickerPrice, setTickerPrice] = useState<number>(0);

  useEffect(() => {
    if (candles.length > 0) {
      setTickerPrice(candles[candles.length - 1].close);
    }
  }, [candles]);

  const openPositions = trades.filter((t) => t.status === 'OPEN');
  const closedTrades = trades.filter((t) => t.status === 'CLOSED');

  // Calculate statistics
  const totalClosedProfit = closedTrades.reduce((sum, t) => sum + (t.profit || 0), 0);
  const totalFees = trades.reduce((sum, t) => sum + t.fees, 0);
  const winRate =
    closedTrades.length > 0
      ? (closedTrades.filter((t) => (t.profit || 0) > 0).length / closedTrades.length) * 100
      : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="terminal-grid">
      {/* Bot Controller Panel (Left Col / Header-like) */}
      <div className="lg:col-span-12 bg-slate-900/40 border border-slate-800 rounded-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded bg-cyan-500/10 flex items-center justify-center border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.3)]">
            <Activity className="h-5 w-5 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-sans">Quantum Core Engine</h2>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                  status.isRunning
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                }`}
              >
                {status.isRunning ? 'RUNNING' : 'STANDBY'}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              Protocol: {status.paperTrading ? 'SANDBOX ACTIVE (Paper Trading)' : 'PROD ACTIVE (Live Spot Exchange)'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {status.isRunning ? (
            <button
              id="stop-bot-btn"
              onClick={() => onControl('STOP')}
              className="px-4 py-2 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 text-rose-400 rounded text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Square className="h-3.5 w-3.5" /> Stop Bot
            </button>
          ) : (
            <button
              id="start-bot-btn"
              onClick={() => onControl('START')}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black rounded text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.4)]"
            >
              <Play className="h-3.5 w-3.5 fill-black" /> Start Bot
            </button>
          )}

          <button
            id="restart-bot-btn"
            onClick={() => onControl('RESTART')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 rounded text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Restart
          </button>

          <button
            id="emergency-stop-btn"
            onClick={() => onControl('EMERGENCY_STOP')}
            className="px-4 py-2 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 text-red-400 rounded text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer"
          >
            <AlertTriangle className="h-3.5 w-3.5" /> EMERGENCY STOP
          </button>

          <button
            id="download-audit-pdf-btn"
            onClick={() => window.open('/api/report/pdf?limit=100', '_blank')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-cyan-400 rounded text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> Export Audit Log
          </button>
        </div>
      </div>

      {/* Main TradingView-like Charting Stage */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 rounded-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold uppercase font-sans tracking-tight text-white">
                  {status.balances ? 'BTC / USDT Spot Feed' : 'BTC / USDT Spot Feed'}
                </span>
                <span className="text-[10px] bg-cyan-950/40 text-cyan-400 border border-cyan-800/50 px-2 py-0.5 rounded-sm font-mono">1H CANDLES</span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">Quantum Liquidity Index Feed</p>
            </div>
            <div className="text-right">
              <span className="text-xl font-mono font-bold text-green-400">
                ${tickerPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <div className="flex items-center gap-1 text-[10px] text-green-400 justify-end font-mono">
                <TrendingUp className="h-3 w-3" /> +1.24% (24h)
              </div>
            </div>
          </div>

          <div className="h-80 w-full relative" id="tradingview-mock-container">
            {candles.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={candles} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#161822" />
                  <XAxis
                    dataKey="time"
                    tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    stroke="#475569"
                    fontSize={10}
                    fontFamily="monospace"
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    stroke="#475569"
                    fontSize={10}
                    fontFamily="monospace"
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0b10', borderColor: '#334155', borderRadius: '4px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                    itemStyle={{ color: '#06b6d4', fontSize: '12px' }}
                    labelFormatter={(val) => `Time: ${new Date(val).toLocaleTimeString()}`}
                  />
                  <Area type="monotone" dataKey="close" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-500 text-xs font-mono">
                Loading real-time quantitative feed...
              </div>
            )}
          </div>
        </div>

        {/* Portfolio & Open Positions Panel */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">
              Active Trade Desk
            </h3>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/30 px-2 py-0.5 border border-cyan-800/40">
              {openPositions.length} OPEN TRADES
            </span>
          </div>

          {openPositions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                    <th className="pb-2">ID</th>
                    <th className="pb-2">Pair</th>
                    <th className="pb-2">Strategy</th>
                    <th className="pb-2">Entry Price</th>
                    <th className="pb-2">Current</th>
                    <th className="pb-2">ROI</th>
                    <th className="pb-2 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-mono divide-y divide-slate-800/40">
                  {openPositions.map((p) => {
                    const priceDiffPct = ((tickerPrice - p.entryPrice) / p.entryPrice) * 100;
                    return (
                      <tr key={p.id} className="text-slate-200 hover:bg-slate-900/20">
                        <td className="py-2.5 text-slate-500">#{p.id.slice(-6)}</td>
                        <td className="py-2.5 font-bold text-white">{p.symbol}</td>
                        <td className="py-2.5 text-slate-400">{p.strategy}</td>
                        <td className="py-2.5">${p.entryPrice.toLocaleString()}</td>
                        <td className="py-2.5 text-cyan-400">${tickerPrice.toLocaleString()}</td>
                        <td className={`py-2.5 font-bold ${priceDiffPct >= 0 ? 'text-green-400' : 'text-rose-400'}`}>
                          {priceDiffPct >= 0 ? '+' : ''}
                          {priceDiffPct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 text-right">
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[10px] border border-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.2)]">
                            {p.aiConfidence}% AI
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 border border-dashed border-slate-800 rounded">
              <p className="text-xs text-slate-500 font-mono">No active positions open. Quantitative engines actively scanning.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column Sidebar - AI Intelligence & VPS Metrics */}
      <div className="lg:col-span-4 space-y-6">
        {/* Gemini AI Confidence & Analysis */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-sm p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
            <h3 className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Quantum Intelligence</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-black/45 p-3 rounded-sm border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 block">AI CONFIDENCE</span>
              <span className="text-xl font-mono font-bold text-cyan-400">{status.aiAnalysis?.confidence}%</span>
            </div>
            <div className="bg-black/45 p-3 rounded-sm border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 block">RECOMMENDATION</span>
              <span
                className={`text-xs font-mono font-bold block mt-1 ${
                  status.aiAnalysis?.recommendation?.includes('BUY') ? 'text-cyan-400 font-extrabold' : 'text-rose-400 font-extrabold'
                }`}
              >
                {status.aiAnalysis?.recommendation?.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="bg-black/20 p-3 rounded-sm border border-slate-850 space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-500">Market Regime</span>
              <span className="text-cyan-400 font-bold">{status.aiAnalysis?.marketRegime}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-500">Trend Strength</span>
              <span className="text-cyan-400 font-bold">{status.aiAnalysis?.trendStrength}/100</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-500">Volatility Index</span>
              <span className="text-cyan-400 font-bold">{status.aiAnalysis?.volatility}</span>
            </div>
          </div>

          <div className="bg-cyan-950/20 p-3 rounded-sm border border-cyan-800/20">
            <p className="text-xs text-cyan-300 leading-relaxed italic">
              &ldquo;{status.aiAnalysis?.reason}&rdquo;
            </p>
          </div>

          {/* Real-time LSTM Neural Core Panel */}
          <div className="border-t border-slate-800/60 pt-3 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-400 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping"></span>
              LSTM RECURRENT CORE FORECAST
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-slate-950 p-2 rounded-sm border border-slate-850/50">
                <span className="text-[9px] text-slate-500 block">LSTM DIRECTION</span>
                <span className={`font-bold ${status.aiAnalysis?.lstmDirection === 'UP' ? 'text-green-400' : 'text-rose-400'}`}>
                  {status.aiAnalysis?.lstmDirection || 'UP'}
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded-sm border border-slate-850/50">
                <span className="text-[9px] text-slate-500 block">MODEL ACCURACY</span>
                <span className="text-slate-200 font-bold">
                  {status.aiAnalysis?.lstmStats?.valAccuracy ? `${(status.aiAnalysis.lstmStats.valAccuracy * 100).toFixed(0)}%` : '76%'}
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded-sm border border-slate-850/50">
                <span className="text-[9px] text-slate-500 block">CONFIDENCE LEVEL</span>
                <span className="text-cyan-400 font-bold">
                  {status.aiAnalysis?.lstmConfidence || 78}%
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded-sm border border-slate-850/50">
                <span className="text-[9px] text-slate-500 block">TRAINING MSE LOSS</span>
                <span className="text-slate-400 font-bold">
                  {status.aiAnalysis?.lstmStats?.trainLoss || 0.12}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* VPS Resource Dashboard & System Health */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-sm p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Server className="h-4 w-4 text-cyan-400" />
            <h3 className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">VPS Server Matrix</h3>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                <span className="flex items-center gap-1 uppercase">
                  <Cpu className="h-3 w-3 text-cyan-400" /> CPU Core Load
                </span>
                <span>{status.vps?.cpuUsage}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)] transition-all duration-500"
                  style={{ width: `${status.vps?.cpuUsage}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                <span className="flex items-center gap-1 uppercase">
                  <Sliders className="h-3 w-3 text-cyan-400" /> RAM Memory
                </span>
                <span>{status.vps?.ramUsage}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)] transition-all duration-500"
                  style={{ width: `${status.vps?.ramUsage}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-xs font-mono text-slate-500 pt-2 border-t border-slate-800/40">
              <span>Host Node</span>
              <span className="text-slate-300">Ubuntu VPS - Online</span>
            </div>
            <div className="flex justify-between text-xs font-mono text-slate-500">
              <span>VPS Uptime</span>
              <span className="text-slate-300">{status.vps?.uptime}</span>
            </div>
          </div>
        </div>

        {/* Live Logs Component */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <TerminalIcon className="h-4 w-4 text-cyan-400" />
              <h3 className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Live Execution Log</h3>
            </div>
            <span className="text-cyan-400 text-[10px] font-mono">WS ACTIVE</span>
          </div>

          <div className="h-40 bg-black/40 border border-slate-850 p-3 overflow-y-auto font-mono text-[10px] space-y-1.5 rounded-sm">
            {logs.slice(0, 30).map((log, idx) => {
              let color = 'text-slate-400';
              if (log.level === 'WARNING') color = 'text-amber-400';
              if (log.level === 'ERROR') color = 'text-rose-400';
              if (log.level === 'TRADE') color = 'text-cyan-400 font-bold';
              return (
                <div key={idx} className={`${color} leading-relaxed`}>
                  <span className="text-slate-600 mr-2">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  {log.message}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
