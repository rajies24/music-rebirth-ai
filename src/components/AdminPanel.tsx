import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, HardDrive, RefreshCw, Radio, Settings, AlertCircle, Ban, TrendingUp } from 'lucide-react';
import { SystemMetric } from '../types';

interface AdminPanelProps {
  metrics: SystemMetric;
  onUpdateMetrics: (data: { activeUsers?: number; status?: 'online' | 'busy' | 'offline' }) => void;
  onBanUser: (email: string) => void;
}

export default function AdminPanel({
  metrics,
  onUpdateMetrics,
  onBanUser
}: AdminPanelProps) {
  const [activeUsersInput, setActiveUsersInput] = useState(metrics.activeUsers);
  const [serverStatus, setServerStatus] = useState<'online' | 'busy' | 'offline'>(metrics.processingServerStatus);
  const [banEmail, setBanEmail] = useState('');
  const [banFeedback, setBanFeedback] = useState('');

  useEffect(() => {
    setActiveUsersInput(metrics.activeUsers);
    setServerStatus(metrics.processingServerStatus);
  }, [metrics]);

  const handleUpdateStatus = (status: 'online' | 'busy' | 'offline') => {
    setServerStatus(status);
    onUpdateMetrics({ status });
  };

  const handleUsersSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMetrics({ activeUsers: activeUsersInput });
  };

  const handleBanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!banEmail) return;
    onBanUser(banEmail);
    setBanFeedback(`SaaS Action complete: Key credentials for '${banEmail}' have been blacklisted and deactivated.`);
    setBanEmail('');
    setTimeout(() => setBanFeedback(''), 5000);
  };

  return (
    <div className="bg-zinc-950 border border-red-900/60 rounded-xl p-5 flex flex-col gap-6 shadow-xl text-left relative overflow-hidden">
      
      {/* Red visual frame for admin distinction */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-red-500/5 rounded-full blur-3xl animate-pulse" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-red-900/30 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-950 flex items-center justify-center text-red-400">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-red-200 tracking-wider font-mono">REBIRTH SAAS CONTROL CENTER</h2>
            <p className="text-[11px] text-zinc-500 leading-none">Global admin telemetry and server state management</p>
          </div>
        </div>
        <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-900/50 font-mono px-2 py-0.5 rounded uppercase font-bold">
          SuperUser Session
        </span>
      </div>

      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-xl">
          <span className="text-[10px] font-mono text-zinc-500 uppercase block">Active Listeners</span>
          <span className="text-xl font-bold font-mono text-white mt-1 block">{metrics.activeUsers}</span>
          <span className="text-[9px] text-zinc-400 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" /> +15% from last hour
          </span>
        </div>

        <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-xl">
          <span className="text-[10px] font-mono text-zinc-500 uppercase block">Total Library Uploads</span>
          <span className="text-xl font-bold font-mono text-white mt-1 block">{metrics.totalUploads} files</span>
          <span className="text-[9px] text-zinc-500 block mt-1">Disk storage: 12.8 GB total</span>
        </div>

        <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-xl">
          <span className="text-[10px] font-mono text-zinc-500 uppercase block">Total Completed Conversions</span>
          <span className="text-xl font-bold font-mono text-white mt-1 block">{metrics.totalRemasters} jobs</span>
          <span className="text-[9px] text-cyan-400 block mt-1 font-mono">100% cloud delivery</span>
        </div>

        <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-xl">
          <span className="text-[10px] font-mono text-zinc-500 uppercase block">Queue Processor Node</span>
          <div className="flex items-center gap-1.5 mt-2">
            <span className={`w-2 h-2 rounded-full ${
              serverStatus === 'online' ? 'bg-emerald-500 animate-ping' : serverStatus === 'busy' ? 'bg-amber-500 animate-pulse' : 'bg-red-500'
            }`} />
            <span className="text-sm font-bold uppercase font-mono text-white leading-none">{serverStatus}</span>
          </div>
          <span className="text-[9px] text-zinc-500 block mt-1">AWS Deep Demucs server</span>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-zinc-900 pt-4">
        
        {/* Toggle Server Controls */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-bold text-zinc-300 font-mono tracking-wider flex items-center gap-1.5 uppercase">
            <Settings className="w-4 h-4 text-zinc-400" /> Tweak Worker Performance
          </h3>

          <div>
            <span className="text-[11px] text-zinc-400 block font-semibold">Mock Active Live Listeners</span>
            <form onSubmit={handleUsersSubmit} className="flex gap-2 mt-2">
              <input
                type="number"
                value={activeUsersInput}
                onChange={(e) => setActiveUsersInput(parseInt(e.target.value))}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 w-28 text-center"
              />
              <button
                type="submit"
                className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition-all border border-zinc-700"
              >
                Update Telemetry Count
              </button>
            </form>
          </div>

          <div>
            <span className="text-[11px] text-zinc-400 block font-semibold mb-2">Worker Node Power State</span>
            <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1 max-w-[280px]">
              {(['online', 'busy', 'offline'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => handleUpdateStatus(status)}
                  className={`flex-1 py-1 text-[10px] rounded font-bold font-mono transition-all text-center uppercase cursor-pointer ${
                    serverStatus === status
                      ? 'bg-red-950 text-red-500 border border-red-900/60 font-bold'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Blacklist / Ban User panel */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-bold text-zinc-300 font-mono tracking-wider flex items-center gap-1.5 uppercase">
            <Ban className="w-4 h-4 text-red-500" /> SaaS Blacklist Controls
          </h3>

          <div>
            <span className="text-[11px] text-zinc-400 block font-semibold">Suspend Account Credentials</span>
            <form onSubmit={handleBanSubmit} className="flex flex-col gap-2 mt-2">
              <input
                type="email"
                required
                placeholder="E.g. hacker_user@gmail.com"
                value={banEmail}
                onChange={(e) => setBanEmail(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 w-full"
              />
              <button
                type="submit"
                className="bg-red-650 hover:bg-red-600 font-bold text-xs text-white p-2.5 rounded-lg border border-red-800 cursor-pointer transition-all uppercase flex items-center justify-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5" /> Suspend Account Instantly
              </button>
            </form>
          </div>

          {banFeedback && (
            <div className="bg-red-950/20 border border-red-900/60 p-3 rounded-lg text-[10px] text-red-400 font-mono leading-relaxed flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <span>{banFeedback}</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
