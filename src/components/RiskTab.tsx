import React, { useState, useEffect } from 'react';
import { Shield, AlertOctagon, RefreshCw, AlertTriangle, ShieldAlert, CheckCircle } from 'lucide-react';

interface RiskTabProps {
  riskLimits: any;
  onUpdateRisk: (params: any) => Promise<any>;
  onControl: (action: 'START' | 'STOP' | 'RESTART' | 'EMERGENCY_STOP' | 'RESET_EMERGENCY') => void;
}

export function RiskTab({ riskLimits, onUpdateRisk, onControl }: RiskTabProps) {
  const [maxDailyLoss, setMaxDailyLoss] = useState(5.0);
  const [maxDrawdown, setMaxDrawdown] = useState(10.0);
  const [maxConsecutiveLosses, setMaxConsecutiveLosses] = useState(4);
  const [positionLimit, setPositionLimit] = useState(2);
  const [cooldownHours, setCooldownHours] = useState(4);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (riskLimits) {
      setMaxDailyLoss(riskLimits.maxDailyLoss);
      setMaxDrawdown(riskLimits.maxDrawdown);
      setMaxConsecutiveLosses(riskLimits.maxConsecutiveLosses);
      setPositionLimit(riskLimits.positionLimit);
      setCooldownHours(riskLimits.cooldownHours);
    }
  }, [riskLimits]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await onUpdateRisk({
        maxDailyLoss,
        maxDrawdown,
        maxConsecutiveLosses,
        positionLimit,
        cooldownHours,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="risk-tab">
      {/* Risk Level Warning Guard Card */}
      <div className="lg:col-span-12 bg-rose-500/10 border border-rose-500/30 p-5 rounded-sm flex items-start gap-4">
        <div className="bg-rose-500/15 p-2 rounded border border-rose-500/20 text-rose-400">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold uppercase tracking-wider text-rose-200 font-sans">Institutional Security Breaker Active</h4>
          <p className="text-xs text-rose-300 leading-relaxed">
            These parameters represent hardcoded circuit breakers configured at the server core level. If breached, the Quantum Aegis execution engines will immediately freeze, close all active spot positions, cancel pending limit orders, and require a manual administrator sign-off.
          </p>
        </div>
      </div>

      {/* Emergency Stop Module */}
      <div className="lg:col-span-4 bg-slate-900/40 border border-slate-800 p-5 rounded-sm flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-2 font-sans flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-rose-500" /> Active Circuit Breaker
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Immediately halts all platform scanning loops, terminates API spot channels, and triggers capital preservation safeguards.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          {riskLimits?.emergencyStopActive ? (
            <div className="space-y-3">
              <div className="p-3 bg-rose-950/40 border border-rose-500/30 rounded text-center">
                <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-widest block">EMERGENCY STOPPED</span>
              </div>
              <button
                id="reset-emergency-btn"
                onClick={() => onControl('RESET_EMERGENCY')}
                className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs font-sans rounded-sm flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.4)] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Clear Circuit Breaker
              </button>
            </div>
          ) : (
            <button
              id="risk-emergency-btn"
              onClick={() => onControl('EMERGENCY_STOP')}
              className="w-full py-3 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 text-red-400 font-bold text-xs font-sans rounded-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <AlertTriangle className="h-4 w-4" /> Trigger Emergency Circuit Breaker
            </button>
          )}
        </div>
      </div>

      {/* Threshold Parameter Form */}
      <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800 p-5 rounded-sm">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-4 font-sans flex items-center gap-2">
          <Shield className="h-4 w-4 text-cyan-400" /> Configurable Safeguard Thresholds
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Max Daily Loss Limit (%)</label>
              <input
                type="number"
                step="0.1"
                value={maxDailyLoss}
                onChange={(e) => setMaxDailyLoss(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Max allowed equity reduction per 24h</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Max Drawdown Ceiling (%)</label>
              <input
                type="number"
                step="0.1"
                value={maxDrawdown}
                onChange={(e) => setMaxDrawdown(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Maximum allowed drawdown from peak</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Max Consecutive Losses</label>
              <input
                type="number"
                value={maxConsecutiveLosses}
                onChange={(e) => setMaxConsecutiveLosses(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Consecutive loss trades before cooldown lock</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">Max Concurrent Positions</label>
              <input
                type="number"
                value={positionLimit}
                onChange={(e) => setPositionLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Maximum simultaneous open trades</span>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider font-bold tracking-wider">Post-Breach Cooldown Period (Hours)</label>
              <input
                type="number"
                value={cooldownHours}
                onChange={(e) => setCooldownHours(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-sm p-2 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-600 font-mono block">Lockout hours during active cooldown states</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-4">
            {saved && (
              <span className="text-xs font-sans text-cyan-400 flex items-center gap-1">
                <CheckCircle className="h-4 w-4" /> Safeguards saved and hot-reloaded!
              </span>
            )}
            <div className="flex-1 text-right">
              <button
                id="save-risk-btn"
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-850/40 text-black font-bold font-sans rounded-sm text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.4)]"
              >
                {saving ? 'Applying Breakers...' : 'Apply Institutional Rules'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
