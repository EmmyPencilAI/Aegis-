import React, { useState, useEffect } from 'react';
import { Sliders, Send, Key, Save, ShieldCheck, ToggleLeft, ToggleRight, CheckCircle, BrainCircuit } from 'lucide-react';
import { BotSettings, StrategyType } from '../types';

interface SettingsTabProps {
  settings: BotSettings | null;
  onUpdateSettings: (params: any) => Promise<any>;
}

export function SettingsTab({ settings, onUpdateSettings }: SettingsTabProps) {
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [activeExchange, setActiveExchange] = useState('binance');
  const [tradingPair, setTradingPair] = useState('BTC/USDT');
  const [positionSize, setPositionSize] = useState(0.05);
  const [takeProfit, setTakeProfit] = useState(2.0);
  const [stopLoss, setStopLoss] = useState(1.0);
  const [trailingStop, setTrailingStop] = useState(true);
  const [activeStrategy, setActiveStrategy] = useState<StrategyType>('EMA_CROSS');
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [paperTrading, setPaperTrading] = useState(true);

  // LSTM Parameters
  const [lstmLearningRate, setLstmLearningRate] = useState(0.01);
  const [lstmHiddenSize, setLstmHiddenSize] = useState(8);
  const [lstmEpochs, setLstmEpochs] = useState(15);
  const [lstmLookback, setLstmLookback] = useState(10);
  const [lstmActivation, setLstmActivation] = useState<'tanh' | 'sigmoid' | 'relu'>('tanh');

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setApiKey(settings.apiKey || '');
      setApiSecret(settings.apiSecret || '');
      setActiveExchange(settings.activeExchange || 'binance');
      setTradingPair(settings.tradingPair || 'BTC/USDT');
      setPositionSize(settings.positionSize || 0.05);
      setTakeProfit(settings.takeProfit || 2.0);
      setStopLoss(settings.stopLoss || 1.0);
      setTrailingStop(settings.trailingStop !== undefined ? settings.trailingStop : true);
      setActiveStrategy(settings.activeStrategy || 'EMA_CROSS');
      setTelegramToken(settings.telegramToken || '');
      setTelegramChatId(settings.telegramChatId || '');
      setPaperTrading(settings.paperTrading !== undefined ? settings.paperTrading : true);

      setLstmLearningRate(settings.lstmLearningRate || 0.01);
      setLstmHiddenSize(settings.lstmHiddenSize || 8);
      setLstmEpochs(settings.lstmEpochs || 15);
      setLstmLookback(settings.lstmLookback || 10);
      setLstmActivation(settings.lstmActivation || 'tanh');
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await onUpdateSettings({
        apiKey,
        apiSecret,
        activeExchange,
        tradingPair,
        positionSize,
        takeProfit,
        stopLoss,
        trailingStop,
        activeStrategy,
        telegramToken,
        telegramChatId,
        paperTrading,
        lstmLearningRate,
        lstmHiddenSize,
        lstmEpochs,
        lstmLookback,
        lstmActivation,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const getExchangePlaceholder = () => {
    switch (activeExchange) {
      case 'binance': return { key: 'Binance API Key (Read & Trade)', secret: 'Binance API Secret' };
      case 'bybit': return { key: 'Bybit API Key (Spot Category)', secret: 'Bybit Private Secret Signature' };
      case 'okx': return { key: 'OKX Inst API Access Key', secret: 'OKX Passphrase & Signature Secret' };
      case 'bitget': return { key: 'Bitget Spot API Key', secret: 'Bitget Private Secret' };
      case 'mexc': return { key: 'MEXC Mainnet API Key', secret: 'MEXC Secret Access Key' };
      default: return { key: 'Exchange API Key', secret: 'Exchange API Secret' };
    }
  };

  const placeholders = getExchangePlaceholder();

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="settings-tab-form">
      {/* Parameter Control Desk (8 Columns) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Core Trading Parameters */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-4 font-sans flex items-center gap-2">
            <Sliders className="h-4 w-4 text-cyan-400" /> Core Trading Parameters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Trading Pair Index</label>
              <select
                value={tradingPair}
                onChange={(e) => setTradingPair(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              >
                <option value="BTC/USDT">BTC/USDT (Bitcoin Spot)</option>
                <option value="ETH/USDT">ETH/USDT (Ethereum Spot)</option>
                <option value="SOL/USDT">SOL/USDT (Solana Spot)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Active Quantitative Strategy</label>
              <select
                value={activeStrategy}
                onChange={(e) => setActiveStrategy(e.target.value as StrategyType)}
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
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Position Size Coefficient</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="1.0"
                value={positionSize}
                onChange={(e) => setPositionSize(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Fraction of balance allocated per position (e.g., 0.05 = 5% margin)</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Take Profit Trigger (%)</label>
              <input
                type="number"
                step="0.1"
                value={takeProfit}
                onChange={(e) => setTakeProfit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Percentage gain target before order execution</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Stop Loss Protection (%)</label>
              <input
                type="number"
                step="0.1"
                value={stopLoss}
                onChange={(e) => setStopLoss(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Max allowed reduction percentage before liquidation</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-sm mt-1">
              <div className="space-y-0.5">
                <span className="text-xs font-mono font-bold text-slate-200 block uppercase">Trailing Stop Loss</span>
                <span className="text-[10px] text-slate-500 block">Stops follow positive price progression</span>
              </div>
              <button
                type="button"
                id="toggle-trailing-btn"
                onClick={() => setTrailingStop(!trailingStop)}
                className="text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                {trailingStop ? (
                  <ToggleRight className="h-8 w-8 text-cyan-400" />
                ) : (
                  <ToggleLeft className="h-8 w-8 text-slate-600" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Neural Core RNN / LSTM Configurations */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 border-b border-slate-800 pb-2 mb-4 font-sans flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-cyan-400" /> LSTM Neural Model Hyperparameters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Learning Rate (α)</label>
              <select
                value={lstmLearningRate}
                onChange={(e) => setLstmLearningRate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              >
                <option value="0.001">0.001 (Conservative)</option>
                <option value="0.01">0.01 (Standard)</option>
                <option value="0.05">0.05 (Aggressive)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Hidden Size (Units)</label>
              <input
                type="number"
                min="4"
                max="32"
                value={lstmHiddenSize}
                onChange={(e) => setLstmHiddenSize(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Training Epochs</label>
              <input
                type="number"
                min="5"
                max="50"
                value={lstmEpochs}
                onChange={(e) => setLstmEpochs(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Lookback Sequence (Periods)</label>
              <input
                type="number"
                min="5"
                max="30"
                value={lstmLookback}
                onChange={(e) => setLstmLookback(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Recurrent Activation</label>
              <select
                value={lstmActivation}
                onChange={(e) => setLstmActivation(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              >
                <option value="tanh">Hyperbolic Tangent (tanh)</option>
                <option value="sigmoid">Sigmoidal Threshold</option>
                <option value="relu">Rectified Linear (ReLU)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Paper vs Live Toggle Selection Card */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 font-sans">Paper Trading Simulator Mode</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              If enabled, transactions are directed into the high-fidelity sandbox engine utilizing mock balances and spreads.
            </p>
          </div>
          <button
            id="paper-trading-toggle"
            type="button"
            onClick={() => setPaperTrading(!paperTrading)}
            className="cursor-pointer"
          >
            {paperTrading ? (
              <span className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs font-bold rounded-sm block shadow-[0_0_12px_rgba(6,182,212,0.15)]">
                SANDBOX ACTIVE
              </span>
            ) : (
              <span className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold rounded-sm block">
                LIVE SPOT API ACTIVE
              </span>
            )}
          </button>
        </div>
      </div>

      {/* API Integrations Sidebar (4 Columns) */}
      <div className="lg:col-span-4 space-y-6">
        {/* Exchange Auth Configuration */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-2 font-sans flex items-center gap-2">
            <Key className="h-4 w-4 text-cyan-400" /> Exchange Gateway Link
          </h3>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Active Gateway Exchange</label>
              <select
                value={activeExchange}
                onChange={(e) => setActiveExchange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              >
                <option value="binance">Binance Global</option>
                <option value="bybit">Bybit Spot Link</option>
                <option value="okx">OKX Spot Core</option>
                <option value="bitget">Bitget Unified Exchange</option>
                <option value="mexc">MEXC Global Spot</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Exchange API Key</label>
              <input
                type="password"
                placeholder={placeholders.key}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Exchange API Secret</label>
              <input
                type="password"
                placeholder={placeholders.secret}
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>
            <p className="text-[10px] text-slate-600 font-mono leading-relaxed">
              * Encrypted and bound at rest. Enable only Read/Trade permissions. Leave empty to run securely in Sandbox.
            </p>
          </div>
        </div>

        {/* Telegram Notifications Alerts */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-2 font-sans flex items-center gap-2">
            <Send className="h-4 w-4 text-cyan-400" /> Quantum Notify Bot Link
          </h3>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Telegram Bot Token</label>
              <input
                type="password"
                placeholder="e.g. 592813583:AAF9k..."
                value={telegramToken}
                onChange={(e) => setTelegramToken(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Telegram Chat ID</label>
              <input
                type="text"
                placeholder="e.g. -1004928153"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Form Submission Confirmation Button */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="h-4 w-4 text-cyan-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hot-Reload Matrix Core</span>
          </div>
          <button
            id="save-settings-btn"
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-850/40 text-black font-bold font-sans rounded-sm text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.4)]"
          >
            {saving ? 'Applying Settings...' : 'Apply & Save Config'}
          </button>
          {saved && (
            <p className="text-[11px] font-sans text-cyan-400 flex items-center justify-center gap-1 font-bold">
              <CheckCircle className="h-3 w-3" /> Core values saved successfully!
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
