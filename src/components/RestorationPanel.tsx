import React, { useState } from 'react';
import { Sparkles, Sliders, VolumeX, Radio, ShieldCheck, Cpu } from 'lucide-react';

interface RestorationPanelProps {
  onApplyRestoration: (settings: {
    deNoise: boolean;
    hissReduction: number;
    bassBoost: number;
    midPresence: number;
    sparkleTreble: number;
    masterLoudness: string;
  }) => void;
  isProcessing: boolean;
  hissVolume: number;
  onHissChange: (val: number) => void;
}

export default function RestorationPanel({
  onApplyRestoration,
  isProcessing,
  hissVolume,
  onHissChange
}: RestorationPanelProps) {
  const [deNoise, setDeNoise] = useState(true);
  const [bassBoost, setBassBoost] = useState(30);
  const [midPresence, setMidPresence] = useState(65);
  const [sparkleTreble, setSparkleTreble] = useState(50);
  const [masterLoudness, setMasterLoudness] = useState('club');

  const handleSubmit = () => {
    onApplyRestoration({
      deNoise,
      hissReduction: deNoise ? 90 : 0,
      bassBoost,
      midPresence,
      sparkleTreble,
      masterLoudness
    });
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col gap-6 shadow-xl relative overflow-hidden">
      
      {/* Visual Accent Corner */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800/85 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide">AI RESTORATION & CLEANUP</h2>
            <p className="text-[11px] text-zinc-500">De-noise, balance levels and boost audio presence</p>
          </div>
        </div>
        <span className="text-[10px] bg-indigo-900/30 text-indigo-400 border border-indigo-900/60 font-mono px-2 py-0.5 rounded-full flex items-center gap-1.5 font-bold">
          <Radio className="w-3 h-3 animate-pulse" />
          DSP REALTIME ENGINE
        </span>
      </div>

      {/* Noise Gate and Vinly Crackle Controls */}
      <div className="space-y-4">
        <div>
          <label className="flex items-center justify-between text-xs font-semibold text-zinc-300 pointer-events-none">
            <span>AI Noise Gate & Crackle Removal</span>
            <span className={deNoise ? "text-cyan-400 font-mono" : "text-zinc-500 font-mono"}>
              {deNoise ? "Active (95% Suppression)" : "Bypassed"}
            </span>
          </label>
          <p className="text-[10px] text-zinc-500 mt-0.5">Surgical elimination of vinyl scratches, microphone rustle, and room echo</p>
          
          <div className="mt-3 flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-lg p-3">
            <span className="text-xs text-zinc-400">Apply Multi-Band Spectral Gate</span>
            <button
              onClick={() => setDeNoise(!deNoise)}
              className={`w-12 h-6 rounded-full p-1 transition-all ${
                deNoise ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-all transform ${
                  deNoise ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Vintage Artifact Injector (Tape Hiss) */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-300 font-semibold">Vinyl Noise & Tape Hiss Overlay</span>
            <span className="text-xs text-zinc-400 font-mono">{(hissVolume * 100).toFixed(0)}% Volume</span>
          </div>
          <p className="text-[10px] text-zinc-500 mt-1">Inject authentic vintage atmospheric warmth into modernized songs</p>
          <input
            type="range"
            min="0"
            max="0.4"
            step="0.01"
            value={hissVolume}
            onChange={(e) => onHissChange(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 bg-zinc-800 rounded-lg h-1.5 cursor-pointer mt-3"
          />
        </div>

        <div className="border-t border-zinc-800/80 my-4" />

        {/* 3-Band Equalizer */}
        <div className="space-y-3.5">
          <h3 className="text-xs font-bold text-zinc-400 tracking-wider flex items-center gap-1.5 uppercase font-mono">
            <Sliders className="w-3.5 h-3.5" /> Spectral Equalizer Stacks
          </h3>

          <div>
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Bass & Sub-kick Presence</span>
              <span className="font-mono text-zinc-400">{bassBoost}% gain</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={bassBoost}
              onChange={(e) => setBassBoost(parseInt(e.target.value))}
              className="w-full accent-indigo-400 bg-zinc-800 rounded-lg h-1.5 cursor-pointer mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Vocals & Midrange Clarity</span>
              <span className="font-mono text-zinc-400">{midPresence}% gain</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={midPresence}
              onChange={(e) => setMidPresence(parseInt(e.target.value))}
              className="w-full accent-indigo-400 bg-zinc-800 rounded-lg h-1.5 cursor-pointer mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-zinc-300">
              <span>High-End Detail & Sparkle</span>
              <span className="font-mono text-zinc-400">{sparkleTreble}% gain</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={sparkleTreble}
              onChange={(e) => setSparkleTreble(parseInt(e.target.value))}
              className="w-full accent-indigo-400 bg-zinc-800 rounded-lg h-1.5 cursor-pointer mt-1"
            />
          </div>
        </div>

        <div className="border-t border-zinc-800/80 my-4" />

        {/* Mastering Loudness Mode */}
        <div>
          <label className="text-xs font-semibold text-zinc-300">Intelligent Loudness Auto-gain</label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {[
              { id: 'spotify', label: 'Spotify -14 LUFS', desc: 'Balanced limits' },
              { id: 'club', label: 'Club Extreme Boost', desc: 'Maximum loudness floor' },
            ].map((preset) => (
              <button
                key={preset.id}
                onClick={() => setMasterLoudness(preset.id)}
                className={`p-2.5 rounded-lg border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${
                  masterLoudness === preset.id
                    ? 'bg-indigo-950/40 border-indigo-500 text-indigo-300'
                    : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-700'
                }`}
              >
                <span className="text-xs font-medium">{preset.label}</span>
                <span className="text-[9px] text-zinc-500 leading-none">{preset.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Apply Button */}
      <button
        onClick={handleSubmit}
        disabled={isProcessing}
        className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {isProcessing ? 'Processing Remaster Job...' : 'QUEUE AI RESTORATION JOB'}
      </button>

      <div className="flex items-center gap-1.5 justify-center bg-zinc-900/50 p-2 border border-zinc-900 rounded-lg">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-[10px] text-zinc-400">Guaranteed lossless WAV/FLAC delivery metrics.</span>
      </div>

    </div>
  );
}
