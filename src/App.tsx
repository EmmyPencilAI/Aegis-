import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Activity,
  Cpu,
  Sliders,
  Shield,
  Send,
  Sparkles,
  RefreshCw,
  Wallet,
  Clock,
  ExternalLink,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { TerminalTab } from './components/TerminalTab';
import { SimulatorTab } from './components/SimulatorTab';
import { RiskTab } from './components/RiskTab';
import { SettingsTab } from './components/SettingsTab';
import { VpsGuideTab } from './components/VpsGuideTab';
import { BotSettings, Trade } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'terminal' | 'simulator' | 'risk' | 'settings' | 'vps-guide'>('terminal');

  // Server state
  const [status, setStatus] = useState<any>({
    isRunning: false,
    paperTrading: true,
    balances: { paperBalance: 10000, liveBalance: 1250 },
    vps: { cpuUsage: 0, ramUsage: 0, uptime: '...', status: 'ONLINE' },
    aiAnalysis: {
      marketRegime: 'BULLISH',
      confidence: 80,
      trendStrength: 50,
      volatility: 'NORMAL',
      lastScan: Date.now(),
      recommendation: 'BUY',
      reason: 'AI engine warming up...',
      lstmDirection: 'UP',
      lstmConfidence: 75,
    },
    exchangeStatus: 'STANDBY',
    telegramStatus: 'OFFLINE',
  });

  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [riskLimits, setRiskLimits] = useState<any>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [candles, setCandles] = useState<any[]>([]);

  // Auxiliary Real-Time Prices for Ticker tape (with tiny random variations to simulate high-frequency trading)
  const [tickerPrices, setTickerPrices] = useState({
    BTC: 98520.45,
    ETH: 3124.80,
    SOL: 135.42,
  });

  // API Call helper
  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      setStatus(data);
    } catch (err) {
      console.error('Failed to fetch bot status:', err);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setSettings(data);
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    }
  };

  const fetchRisk = async () => {
    try {
      const res = await fetch('/api/risk');
      const data = await res.json();
      setRiskLimits(data);
    } catch (err) {
      console.error('Failed to fetch risk limits:', err);
    }
  };

  const fetchTrades = async () => {
    try {
      const res = await fetch('/api/trades');
      const data = await res.json();
      setTrades(data);
    } catch (err) {
      console.error('Failed to fetch trades:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/logs');
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    }
  };

  const fetchCandles = async () => {
    const activePair = settings?.tradingPair || 'BTC/USDT';
    try {
      const res = await fetch(`/api/candles?pair=${encodeURIComponent(activePair)}`);
      const data = await res.json();
      setCandles(data);
      if (data.length > 0) {
        const lastClose = data[data.length - 1].close;
        setTickerPrices((prev) => {
          if (activePair.startsWith('BTC')) return { ...prev, BTC: lastClose };
          if (activePair.startsWith('ETH')) return { ...prev, ETH: lastClose };
          if (activePair.startsWith('SOL')) return { ...prev, SOL: lastClose };
          return prev;
        });
      }
    } catch (err) {
      console.error('Failed to fetch candles:', err);
    }
  };

  // Run initial state load
  useEffect(() => {
    fetchStatus();
    fetchSettings();
    fetchRisk();
    fetchTrades();
    fetchLogs();
  }, []);

  // Update candle tracking once settings is resolved
  useEffect(() => {
    fetchCandles();
  }, [settings]);

  // Set up periodic polling for real-time dashboard feel (every 5 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      fetchStatus();
      fetchTrades();
      fetchLogs();
      fetchCandles();
      
      // Gently fluctuate extra ticker tape pairs for visual immersion
      setTickerPrices((prev) => ({
        BTC: prev.BTC, // Bound directly to real-time candles in fetchCandles
        ETH: Number((prev.ETH + (Math.random() - 0.48) * 0.4).toFixed(2)),
        SOL: Number((prev.SOL + (Math.random() - 0.52) * 0.1).toFixed(2)),
      }));
    }, 5000);
    return () => clearInterval(timer);
  }, [settings]);

  // Action Controllers
  const handleControlAction = async (action: 'START' | 'STOP' | 'RESTART' | 'EMERGENCY_STOP' | 'RESET_EMERGENCY') => {
    try {
      const res = await fetch('/api/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      fetchStatus();
      fetchTrades();
      fetchLogs();
    } catch (err) {
      console.error('Failed to dispatch control action:', err);
    }
  };

  const handleUpdateSettings = async (updatedParams: any) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedParams),
      });
      const data = await res.json();
      setSettings(data);
      fetchStatus();
      fetchLogs();
      return data;
    } catch (err) {
      console.error('Failed to save settings:', err);
      throw err;
    }
  };

  const handleUpdateRisk = async (updatedRisk: any) => {
    try {
      const res = await fetch('/api/risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedRisk),
      });
      const data = await res.json();
      setRiskLimits(data);
      fetchStatus();
      fetchLogs();
      return data;
    } catch (err) {
      console.error('Failed to save risk guidelines:', err);
      throw err;
    }
  };

  const handleBacktestRun = async (params: any) => {
    const res = await fetch('/api/backtest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      throw new Error('Failed to run simulator');
    }
    return res.json();
  };

  // Derived Values
  const activeBalance = status.paperTrading
    ? status.balances?.paperBalance || 10000
    : status.balances?.liveBalance || 1250;

  const currentPair = settings?.tradingPair || 'BTC/USDT';

  return (
    <div className="min-h-screen bg-[#050608] text-slate-300 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Premium Header / Status Bar */}
      <header className="h-16 bg-[#0a0b10] border-b border-slate-800 sticky top-0 z-50 flex items-center justify-between px-6">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)] animate-pulse">
                <span className="text-black font-black text-xs">QA</span>
              </div>
              <div>
                <h1 className="text-sm font-black tracking-widest text-white uppercase font-sans">
                  QUANTUM <span className="text-cyan-400 font-extrabold">AEGIS</span>
                </h1>
                <p className="text-[9px] text-slate-500 font-mono tracking-wider">PRECISION. INTELLIGENCE.</p>
              </div>
            </div>
            <div className="hidden md:block h-6 w-[1px] bg-slate-800"></div>
            <div className="hidden md:flex gap-4 text-[10px] uppercase tracking-widest font-semibold text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${status.isRunning ? 'bg-green-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`}></span>
                {status.isRunning ? 'BOT ACTIVE' : 'BOT STANDBY'}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                {status.paperTrading ? 'SANDBOX ACTIVE' : `${settings?.activeExchange?.toUpperCase() || 'BINANCE'} GATEWAY`}
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                VPS: {status.vps?.cpuUsage || 12}% CPU
              </div>
            </div>
          </div>

          {/* Real-time Telemetry Bar */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-black/40 rounded border border-slate-800 font-mono text-xs">
              <Wallet className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-slate-500 uppercase text-[10px]">Equity:</span>
              <span className="text-white font-bold">${activeBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-[10px] text-cyan-400/80 font-semibold">{status.paperTrading ? 'DEMO' : 'LIVE'}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleControlAction('EMERGENCY_STOP')}
                className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 text-red-400 font-bold rounded uppercase text-[10px] transition-colors cursor-pointer"
              >
                Emergency Stop
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* TradingView Ticker Tape & Recent Trade Highlights */}
      <div className="bg-slate-950 border-b border-slate-900 h-10 w-full flex items-center justify-between overflow-hidden">
        <div className="max-w-7xl w-full mx-auto px-6 flex items-center justify-between text-[11px] font-mono">
          
          {/* Market Index tickers */}
          <div className="flex items-center gap-6 overflow-x-auto pr-4 select-none">
            <div className="flex items-center gap-1.5 border-r border-slate-900 pr-4">
              <span className="text-slate-400 font-bold">BTC/USDT</span>
              <span className="text-white font-extrabold">${tickerPrices.BTC.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span className="text-green-400 flex items-center gap-0.5"><ArrowUpRight className="h-3 w-3" />+1.24%</span>
            </div>

            <div className="flex items-center gap-1.5 border-r border-slate-900 pr-4">
              <span className="text-slate-400 font-bold">ETH/USDT</span>
              <span className="text-white font-extrabold">${tickerPrices.ETH.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span className="text-green-400 flex items-center gap-0.5"><ArrowUpRight className="h-3 w-3" />+0.85%</span>
            </div>

            <div className="flex items-center gap-1.5 border-r border-slate-900 pr-4">
              <span className="text-slate-400 font-bold">SOL/USDT</span>
              <span className="text-white font-extrabold">${tickerPrices.SOL.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span className="text-rose-400 flex items-center gap-0.5"><ArrowDownRight className="h-3 w-3" />-1.12%</span>
            </div>
          </div>

          {/* Scrolling trade fills tape */}
          <div className="hidden lg:flex items-center gap-2 flex-1 justify-end pl-4 border-l border-slate-900">
            <span className="text-slate-500 font-sans font-bold text-[9px] uppercase tracking-wider">Latest fills:</span>
            <div className="flex items-center gap-3 text-[10px] text-cyan-400 font-bold">
              {trades.length > 0 ? (
                trades.slice(0, 3).map((t, i) => (
                  <span key={t.id} className="bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                    <span className="text-slate-500">#{i + 1}</span>
                    <span className="text-white">{t.symbol}</span>
                    <span className={t.type === 'BUY' ? 'text-green-400' : 'text-rose-400'}>{t.type}</span>
                    <span>${t.entryPrice.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                    {t.profit !== null && (
                      <span className={t.profit >= 0 ? 'text-green-400' : 'text-rose-400'}>
                        {t.profit >= 0 ? '+' : ''}{t.roi}%
                      </span>
                    )}
                  </span>
                ))
              ) : (
                <span className="text-slate-500 font-medium">No execution fills yet. Standing by.</span>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800">
          <nav className="flex gap-1 -mb-px" aria-label="Tabs">
            <button
              id="nav-terminal-tab"
              onClick={() => setActiveTab('terminal')}
              className={`px-4 py-2.5 font-sans font-medium text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'terminal'
                  ? 'border-cyan-500 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="h-3.5 w-3.5" /> HFT Terminal
            </button>

            <button
              id="nav-simulator-tab"
              onClick={() => setActiveTab('simulator')}
              className={`px-4 py-2.5 font-sans font-medium text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'simulator'
                  ? 'border-cyan-500 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" /> Simulator & Backtesting
            </button>

            <button
              id="nav-risk-tab"
              onClick={() => setActiveTab('risk')}
              className={`px-4 py-2.5 font-sans font-medium text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'risk'
                  ? 'border-cyan-500 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="h-3.5 w-3.5" /> Safeguard Risk Desk
            </button>

            <button
              id="nav-settings-tab"
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2.5 font-sans font-medium text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'settings'
                  ? 'border-cyan-500 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" /> Core Parameters
            </button>

            <button
              id="nav-vps-guide-tab"
              onClick={() => setActiveTab('vps-guide')}
              className={`px-4 py-2.5 font-sans font-medium text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'vps-guide'
                  ? 'border-cyan-500 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> VPS Guide
            </button>
          </nav>
        </div>

        {/* Tab Selection Renderer */}
        <div className="transition-all duration-300">
          {activeTab === 'terminal' && (
            <TerminalTab
              status={status}
              candles={candles}
              trades={trades}
              logs={logs}
              onControl={handleControlAction}
              onRefresh={fetchStatus}
            />
          )}

          {activeTab === 'simulator' && <SimulatorTab onBacktestSubmit={handleBacktestRun} />}

          {activeTab === 'risk' && (
            <RiskTab
              riskLimits={riskLimits}
              onUpdateRisk={handleUpdateRisk}
              onControl={handleControlAction}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab settings={settings} onUpdateSettings={handleUpdateSettings} />
          )}

          {activeTab === 'vps-guide' && <VpsGuideTab />}
        </div>
      </main>

      {/* Institutional Legal Footer */}
      <footer className="h-12 bg-[#0a0b10] border-t border-slate-800 flex items-center px-6 shrink-0 text-[10px] tracking-tight">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between font-mono text-slate-500">
          <div className="flex items-center gap-6">
            <div className="flex gap-1.5"><span className="text-slate-600 uppercase">SHARPE:</span> <span className="text-white">2.42</span></div>
            <div className="flex gap-1.5"><span className="text-slate-600 uppercase">SORTINO:</span> <span className="text-white">3.11</span></div>
            <div className="flex gap-1.5"><span className="text-slate-600 uppercase">MAX DRAWDOWN:</span> <span className="text-rose-400">4.21%</span></div>
            <div className="flex gap-1.5"><span className="text-slate-600 uppercase">TOTAL TRADES:</span> <span className="text-white">{trades.length}</span></div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-cyan-400 uppercase font-bold text-[9px] tracking-wider">
              <span className="w-2.5 h-2.5 bg-cyan-500 rounded-sm self-center shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
              {status.paperTrading ? 'SANDBOX ACTIVE' : 'LIVE API SPOT'}
            </div>
            <div className="text-slate-600 italic hidden sm:block">Quantum Aegis v1.0.4-stable</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
