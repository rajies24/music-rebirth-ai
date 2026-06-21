import React, { useState } from 'react';
import { Sparkles, Sliders, Volume2, Shield, Activity, RefreshCw, CheckCircle2, Music, Check, Zap, HelpCircle } from 'lucide-react';

interface EnhancementOption {
  id: string;
  name: string;
  description: string;
  intensityLabel: string;
}

interface AudioEnhancerProps {
  trackName: string;
  isProcessing: boolean;
  onApplyEnhancement: (selectedIds: string[], settings: any) => void;
}

export default function AudioEnhancer({
  trackName,
  isProcessing,
  onApplyEnhancement
}: AudioEnhancerProps) {
  // Multiselect enhancement states
  const [selectedEnhancements, setSelectedEnhancements] = useState<string[]>([
    'voice_enhancement',
    'vocal_increase'
  ]);
  const [loudnessTarget, setLoudnessTarget] = useState<'streaming' | 'cd' | 'club'>('streaming');
  const [hifiQuality, setHifiQuality] = useState(true);
  const [enhancementSuccess, setEnhancementSuccess] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const enhancements: EnhancementOption[] = [
    {
      id: 'voice_enhancement',
      name: 'Voice Enhancement',
      description: 'Cleans, brightens, and shapes the vocal frequency curve for crisp and professional presence.',
      intensityLabel: 'Warm & Airy'
    },
    {
      id: 'bass_boost',
      name: 'Bass Boost (Sub Bump)',
      description: 'Amplifies low end frequencies with automatic brickwall limiting to prevent distortion.',
      intensityLabel: 'Deep Impact'
    },
    {
      id: 'treble_boost',
      name: 'Treble Boost (Airy Sparkle)',
      description: 'Brings high-frequency crispness, shimmering cymbals, and sparkling vocal highs.',
      intensityLabel: 'Hi-Fi Shimmer'
    },
    {
      id: 'vocal_increase',
      name: 'Vocal Volume Increase',
      description: 'Safely boosts the gain of the isolated singing tracks, moving them to the front of the mix.',
      intensityLabel: '+3.5 dB boost'
    },
    {
      id: 'stereo_widening',
      name: 'Stereo Widening & Spatializer',
      description: 'Expands the side signals to create a wider, immersive, modern Bollywood stereo image.',
      intensityLabel: '140% Wide'
    },
    {
      id: 'noise_reduction',
      name: 'Smart DeNoise & Crackle Cut',
      description: 'Filters out tape recordings hiss, vinyl crackle, and background ambient microphone noises.',
      intensityLabel: 'Dynamic Gate'
    }
  ];

  const toggleEnhancement = (id: string) => {
    setValidationError(null);
    setSelectedEnhancements(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleApply = () => {
    if (selectedEnhancements.length === 0) {
      setValidationError("Please select at least one enhancement filter!");
      return;
    }
    setValidationError(null);
    setEnhancementSuccess(false);
    onApplyEnhancement(selectedEnhancements, {
      loudnessTarget,
      hifiQuality
    });
    
    // Simulate minor visual success state
    setTimeout(() => {
      setEnhancementSuccess(true);
    }, 4000);
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col gap-5 shadow-xl relative overflow-hidden text-left">
      {/* Visual glowing mesh backdrop */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 flex items-center justify-center text-cyan-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide">AI AUDIO ENHANCER MODULE</h2>
            <p className="text-[11px] text-zinc-500">Select multi-track enhancements for your Bollywood audio</p>
          </div>
        </div>
        <span className="text-[9px] bg-cyan-900/40 text-cyan-300 font-mono border border-cyan-800/50 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
          Bollywood Studio Pure
        </span>
      </div>

      {/* Active Track Alert Banner */}
      <div className="bg-zinc-900/50 border border-zinc-850 px-3.5 py-2.5 rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-zinc-400" />
          <span className="text-xs font-medium text-zinc-300 truncate max-w-[200px] md:max-w-[400px]">
            Target: <span className="text-white font-bold">{trackName}</span>
          </span>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono font-semibold flex items-center gap-1.5 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900/30">
          <Shield className="w-3 h-3" /> STEMS LOADING
        </span>
      </div>

      {/* Checklist Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-zinc-400 tracking-wider font-mono uppercase">
            1. CHOOSE MULTI-SELECT ENHANCEMENT PLUGINS
          </label>
          <span className="text-[10px] text-zinc-500 font-mono">
            {selectedEnhancements.length} selected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {enhancements.map((plugin) => {
            const isSelected = selectedEnhancements.includes(plugin.id);
            return (
              <button
                key={plugin.id}
                onClick={() => toggleEnhancement(plugin.id)}
                className={`p-3.5 rounded-xl border text-left flex flex-col justify-between h-28 transition-all relative cursor-pointer group ${
                  isSelected
                    ? 'bg-zinc-900 border-cyan-500 shadow-md shadow-cyan-950/20 text-white'
                    : 'bg-zinc-900/30 border-zinc-900 hover:border-zinc-850 text-zinc-300'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className={`text-xs font-black transition-all ${isSelected ? 'text-cyan-400' : 'text-zinc-200'}`}>
                      {plugin.name}
                    </span>
                    <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
                      isSelected ? 'bg-cyan-500 border-cyan-400 text-black' : 'border-zinc-700 bg-zinc-950 group-hover:border-zinc-600'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">
                    {plugin.description}
                  </p>
                </div>
                
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded self-start mt-1 capitalize tracking-wider ${
                  isSelected ? 'bg-cyan-950 text-cyan-300 border border-cyan-900/65' : 'bg-zinc-950 text-zinc-500 border border-zinc-900'
                }`}>
                  {plugin.intensityLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Target dynamics config & options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-zinc-900 pt-4.5">
        
        <div>
          <label className="text-xs font-bold text-zinc-400 tracking-wider font-mono uppercase block">
            2. MASTER LOUDNESS GOAL
          </label>
          <p className="text-[10px] text-zinc-500 mt-0.5">Determine output gain limits matching global playback tiers</p>
          
          <div className="flex bg-zinc-900 border border-zinc-850 rounded-lg p-1 mt-2">
            {[
              { id: 'streaming', label: 'Streaming (-14 LUFS)' },
              { id: 'cd', label: 'CD Master (-9 LUFS)' },
              { id: 'club', label: 'Bollywood Club (-6 LUFS)' }
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setLoudnessTarget(opt.id as any)}
                className={`flex-1 py-1.5 text-[10px] rounded font-mono font-bold transition-all text-center uppercase cursor-pointer ${
                  loudnessTarget === opt.id
                    ? 'bg-zinc-800 text-cyan-400 shadow-inner'
                    : 'text-zinc-500 hover:text-zinc-400'
                }`}
                title={opt.label}
              >
                {opt.id}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-end">
          <div className="flex items-center justify-between p-3 bg-zinc-900/40 border border-zinc-900 rounded-lg">
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold text-zinc-300 font-mono">SUPREME 32-BIT ENHANCING</span>
              <span className="text-[9px] text-zinc-500">Renders high resolution psychoacoustic dynamics</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={hifiQuality} 
                onChange={(e) => setHifiQuality(e.target.checked)} 
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-300 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Execution Launcher trigger */}
      <div className="flex flex-col gap-3 mt-1.5">
        {validationError && (
          <div className="bg-red-950/40 border border-red-900/60 p-2.5 text-center rounded-lg text-[11px] font-mono text-red-400">
            {validationError}
          </div>
        )}

        {isProcessing ? (
          <button
            disabled
            className="w-full py-3 bg-zinc-900 border border-zinc-800 text-zinc-500 font-mono text-xs rounded-xl flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
            <span>EXERTING FREQUENCY MATRIX RECONSTRUCTION...</span>
          </button>
        ) : (
          <button
            onClick={handleApply}
            className="w-full py-3 bg-gradient-to-r from-cyan-600 via-indigo-600 to-indigo-700 hover:from-cyan-500 hover:via-indigo-500 hover:to-indigo-600 text-white font-extrabold text-xs tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/20 active:scale-95 cursor-pointer uppercase transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
            <span>PROCESS {selectedEnhancements.length} SELECTED ENHANCEMENTS</span>
          </button>
        )}

        {enhancementSuccess && !isProcessing && (
          <div className="bg-emerald-950/30 border border-emerald-900/60 p-3 rounded-xl flex gap-2.5 text-left items-start">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold text-emerald-300 block">ENHANCEMENT INTEGRITY COMPLETE</span>
              <p className="text-[10px] text-emerald-400/80 leading-normal font-mono">
                Successfully processed Bollywood audio stems with multi-stage mastering. Toggle "AI Rebirth Mix" in Daw Console to compare!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
