import React from 'react';
import { Server, Terminal, ShieldAlert, Cpu, CheckCircle2, PlayCircle, Code } from 'lucide-react';

export function VpsGuideTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="vps-guide-workspace">
      {/* Introduction Banner */}
      <div className="lg:col-span-12 bg-cyan-950/20 border border-cyan-800/30 p-5 rounded-sm flex items-start gap-4">
        <div className="bg-cyan-900/15 p-2 rounded border border-cyan-800/30 text-cyan-400">
          <Server className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-200 font-sans">
            InterServer.net Ubuntu VPS Deployment Suite
          </h4>
          <p className="text-xs text-cyan-300/80 leading-relaxed">
            This deployment workspace outlines the instructions to establish an "Always Awake" background process for Quantum Aegis on an InterServer low-cost Ubuntu VPS. Once configured, the platform's quantitative engines will execute trades continuously 24/7, even when your computer is fully powered down.
          </p>
        </div>
      </div>

      {/* Checklist Side Panel (4 Columns) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2 mb-2 font-sans flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-cyan-400" /> Pre-Flight Requirements
          </h3>

          <ul className="space-y-3.5 text-xs font-mono">
            <li className="flex gap-2.5 items-start">
              <span className="text-cyan-400 font-bold">✓</span>
              <div>
                <span className="text-slate-200 font-bold">Ubuntu Server VPS</span>
                <span className="text-slate-500 block text-[10px]">Version 20.04 LTS or 22.04 LTS (x64)</span>
              </div>
            </li>
            <li className="flex gap-2.5 items-start">
              <span className="text-cyan-400 font-bold">✓</span>
              <div>
                <span className="text-slate-200 font-bold">SSH Client Access</span>
                <span className="text-slate-500 block text-[10px]">Using PuTTY, Terminal, or Secure Shell</span>
              </div>
            </li>
            <li className="flex gap-2.5 items-start">
              <span className="text-cyan-400 font-bold">✓</span>
              <div>
                <span className="text-slate-200 font-bold">Active Gemini API Key</span>
                <span className="text-slate-500 block text-[10px]">Configured for Quantum Intelligence scans</span>
              </div>
            </li>
            <li className="flex gap-2.5 items-start">
              <span className="text-cyan-400 font-bold">✓</span>
              <div>
                <span className="text-slate-200 font-bold">Exchange API Keys</span>
                <span className="text-slate-500 block text-[10px]">Binance or Bybit keys with trade permissions</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="bg-rose-950/10 border border-rose-900/30 p-5 rounded-sm space-y-3">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4" /> Hardened VPS Safety Rule
          </div>
          <p className="text-[11px] text-rose-300/80 leading-relaxed leading-relaxed font-mono">
            Do NOT run Node.js processes as the 'root' superuser in production. Create a dedicated unprivileged user to secure your credentials and block server-level breaches.
          </p>
        </div>
      </div>

      {/* Main Walkthrough Desk (8 Columns) */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-sm space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200 border-b border-slate-800 pb-3 font-sans flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400" /> Server Installation Walkthrough
          </h3>

          {/* Step 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-cyan-500 text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center font-sans">1</span>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-sans">Access & Provision Ubuntu Server</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans pl-7">
              Log into your InterServer VPS command-line terminal using your root credentials provided by the control panel, then refresh the system package repositories:
            </p>
            <div className="pl-7">
              <pre className="bg-black/50 border border-slate-850 p-3 rounded text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {`ssh root@your_vps_ip_address\n\n# Update local package lists\napt update && apt upgrade -y`}
              </pre>
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-cyan-500 text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center font-sans">2</span>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-sans">Install Node.js Framework & Git Tools</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans pl-7">
              Install Git and the official stable Node.js runtime using NodeSource distribution repositories:
            </p>
            <div className="pl-7">
              <pre className="bg-black/50 border border-slate-850 p-3 rounded text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {`# Fetch Node.js setup script from nodesource\ncurl -fsSL https://deb.nodesource.com/setup_20.x | bash -\n\n# Install git and nodejs compiler\napt-get install -y nodejs git build-essential`}
              </pre>
            </div>
          </div>

          {/* Step 3 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-cyan-500 text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center font-sans">3</span>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-sans">Download & Install Quantum Aegis Core</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans pl-7">
              Clone your deployed workspace code, install production dependencies, and compile the bundles:
            </p>
            <div className="pl-7">
              <pre className="bg-black/50 border border-slate-850 p-3 rounded text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {`# Clone code repository\ngit clone <your_github_repo_url> /opt/quant-aegis\ncd /opt/quant-aegis\n\n# Install high-performance package dependencies\nnpm install\n\n# Compile the full-stack server and UI\nnpm run build`}
              </pre>
            </div>
          </div>

          {/* Step 4 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-cyan-500 text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center font-sans">4</span>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-sans">Establish the "Always Awake" background process daemon</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans pl-7">
              Install PM2 Process Manager globally to keep the server running continuously, handle unexpected reboots, and log transactions:
            </p>
            <div className="pl-7">
              <pre className="bg-black/50 border border-slate-850 p-3 rounded text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {`# Install process manager globally\nnpm install -g pm2\n\n# Configure environment secrets file\ncp .env.example .env\nnano .env   # Enter your GEMINI_API_KEY inside this editor\n\n# Launch Quantum Aegis background daemon\nPM2_PUBLIC_PORT=3000 NODE_ENV=production pm2 start dist/server.cjs --name "quantum-aegis"\n\n# Configure PM2 to start on server cold reboots\npm2 startup\npm2 save`}
              </pre>
            </div>
          </div>

          {/* Step 5 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-cyan-500 text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center font-sans">5</span>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-sans">Verify Operational Connectivity</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans pl-7">
              Confirm your server processes are successfully executing and tracking real-time crypto prices:
            </p>
            <div className="pl-7">
              <pre className="bg-black/50 border border-slate-850 p-3 rounded text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {`# Check process state\npm2 status\n\n# Monitor live market trading logs in real-time\npm2 logs quantum-aegis`}
              </pre>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
