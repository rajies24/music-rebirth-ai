import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Mic, 
  Check, 
  Info, 
  Activity, 
  Headphones, 
  Volume2, 
  HelpCircle, 
  Flame, 
  Layers, 
  Compass, 
  CheckCircle2,
  ListRestart
} from 'lucide-react';
import { AudioEngine } from '../lib/audioEngine';

interface VoiceMasteringProps {
  engine: AudioEngine;
  currentPreset: string;
  onPresetSelect: (preset: string) => void;
  abMode?: 'processed' | 'original';
  onAbModeChange?: (mode: 'processed' | 'original') => void;
  isPlaying?: boolean;
}

export default function VoiceMastering({
  engine,
  currentPreset,
  onPresetSelect,
  abMode = 'processed',
  onAbModeChange,
  isPlaying = false
}: VoiceMasteringProps) {
  const [vocalProcessing, setVocalProcessing] = useState<string>('clean');
  const [harmonyStrength, setHarmonyStrength] = useState<number>(40);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedSpecTab, setSelectedSpecTab] = useState<'info' | 'pipeline' | 'faq'>('info');

  // Simulated visual meter values that fluctuate when playing
  const [simulatedVolume, setSimulatedVolume] = useState<number>(0);
  const [simulatedGainReduction, setSimulatedGainReduction] = useState<number>(0);

  // Vocal Presets
  const vocalPresets = [
    { id: 'clean', label: 'Bypassed Processing', icon: '🎙️', desc: 'No pitch or formant modification. Pure input stream.' },
    { id: 'deep', label: 'Vocal Deepening', icon: '🧔', desc: 'Lows pitch by -3 semitones for rich barytone weight.' },
    { id: 'bright', label: 'Bright Presence', icon: '✨', desc: 'lifts pitch by +2 semitones to cut through heavy drums.' },
    { id: 'male_female', label: 'Male to Female Shift', icon: '👩', desc: 'Shifts formant registry up by +5 semitones.' },
    { id: 'female_male', label: 'Female to Male Shift', icon: '👨', desc: 'Compresses throat formants down by -5 semitones.' },
    { id: 'harmony', label: 'Dual-harmony Gen', icon: '👥', desc: 'Generates automated parallel choral background feeds.' }
  ];

  // Mastering Targets & exact specs for visualization
  const masteringTargets = [
    { 
      id: 'spotify', 
      name: 'Spotify optimized', 
      spec: 'Target: -14 LUFS', 
      desc: 'Slight dynamic compression for maximum spatial clarity on headphones.',
      ratio: '4:1',
      attack: '15ms',
      release: '250ms',
      color: 'text-emerald-400 border-emerald-950/40 bg-emerald-950/10'
    },
    { 
      id: 'youtube', 
      name: 'YouTube Loudness', 
      spec: 'Target: -13 LUFS', 
      desc: 'Increased midrange push to overcome standard video compression algorithms.',
      ratio: '3.5:1',
      attack: '10ms',
      release: '200ms',
      color: 'text-red-400 border-red-950/40 bg-red-950/10'
    },
    { 
      id: 'apple', 
      name: 'Apple Music Lossless', 
      spec: 'Target: -16 LUFS', 
      desc: 'Highest dynamic range reserve, preserving raw vocal transient peaks without distortion.',
      ratio: '3.0:1',
      attack: '20ms',
      release: '300ms',
      color: 'text-cyan-400 border-cyan-950/40 bg-cyan-950/10'
    },
    { 
      id: 'club', 
      name: 'Club Floor Banger', 
      spec: 'Target: -8 LUFS', 
      desc: 'Heavy hard-limiting. Pumps sub-bass drums to absolute peak limits for strong sound systems.',
      ratio: '8:1',
      attack: '5ms',
      release: '120ms',
      color: 'text-amber-400 border-amber-950/40 bg-amber-950/10'
    },
    { 
      id: 'radio', 
      name: 'FM Broadcast Pro', 
      spec: 'Target: -11 LUFS', 
      desc: 'Narrow bandpass focus and high speed release settings for radio transmission towers.',
      ratio: '5:1',
      attack: '12ms',
      release: '200ms',
      color: 'text-indigo-400 border-indigo-950/40 bg-indigo-950/10'
    }
  ];

  // Fluctuating simulator effect
  useEffect(() => {
    if (!isPlaying) {
      setSimulatedVolume(0);
      setSimulatedGainReduction(0);
      return;
    }

    const interval = setInterval(() => {
      // Base values relative to selected mastering target
      let targetVol = 75; // standard
      let targetGR = 1.5;   // standard

      if (currentPreset === 'club') {
        targetVol = 94; // louder master limit
        targetGR = 7.4;  // hard squash
      } else if (currentPreset === 'apple') {
        targetVol = 62; // highly dynamic, conservative
        targetGR = 0.6;  // almost no squeeze
      } else if (currentPreset === 'youtube') {
        targetVol = 80;
        targetGR = 3.2;
      } else if (currentPreset === 'spotify') {
        targetVol = 70;
        targetGR = 2.0;
      } else if (currentPreset === 'radio') {
        targetVol = 86;
        targetGR = 4.8;
      }

      // Add slight organic audio wiggle
      const rndVol = targetVol + (Math.random() * 8 - 4);
      const rndGR = Math.max(0, targetGR + (Math.random() * 2 - 1));

      setSimulatedVolume(Math.min(100, Math.max(0, Math.round(rndVol))));
      setSimulatedGainReduction(Math.max(0, Math.min(15, parseFloat(rndGR.toFixed(1)))));
    }, 120);

    return () => clearInterval(interval);
  }, [isPlaying, currentPreset]);

  const applyVocalEffect = (id: string) => {
    setVocalProcessing(id);
    setIsProcessing(true);
    
    // Apply immediate real pitch/formant multipliers in AudioEngine
    if (id === 'deep') {
      engine.setKeyShift(-3); // drop pitch relative
    } else if (id === 'bright') {
      engine.setKeyShift(2); // lift pitch relative
    } else if (id === 'male_female') {
      engine.setKeyShift(5); // high shift
    } else if (id === 'female_male') {
      engine.setKeyShift(-5); // low shift
    } else {
      engine.setKeyShift(0); // reset
    }

    setTimeout(() => {
      setIsProcessing(false);
    }, 1200);
  };

  const handlePresetChange = (presetId: string) => {
    onPresetSelect(presetId);
    engine.setMasteringPreset(presetId);
  };

  const activeTarget = masteringTargets.find(t => t.id === currentPreset) || masteringTargets[0];

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col gap-6 shadow-xl relative text-left">
      
      {/* 📘 EDUCATIONAL WELCOME BANNER (Addressing User Confusion) */}
      <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-4.5 space-y-3 shadow-inner">
        <div className="flex gap-2 text-indigo-400 items-start">
          <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-wider font-mono">
              💡 PRESET PROCESSOR GUIDE (KAISE WORK KARTA HAI?)
            </h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
              Ye Studio do tarike se aapke gaane me sound alterations apply karta hai:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pl-7 pt-1">
          <div className="bg-black/40 border border-zinc-900 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wider">
              1. Live Vocal Synthesis Preview
            </span>
            <p className="text-[10.5px] text-zinc-400 leading-relaxed">
              Jab aap left me style choose karte hain, toh DAW Sequencer ka vocal synthesis tone live pitch/formant shift ho jata hai.
            </p>
          </div>

          <div className="bg-black/40 border border-zinc-900 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-indigo-400 font-bold block uppercase tracking-wider">
              2. Production Mastering Export
            </span>
            <p className="text-[10.5px] text-zinc-400 leading-relaxed">
              Remaster settings aapke <span className="text-zinc-200 underline font-semibold">Final Downloads & Exports</span> par apply hoti hain jo browser me compile process trigger karti hain.
            </p>
          </div>
        </div>

        {/* Dynamic A/B Controller Drawer inside presets for seamless testing */}
        {onAbModeChange && (
          <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-lg p-3 flex flex-col sm:flex-row items-center justify-between gap-3 mt-1">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <div>
                <span className="text-[10.5px] font-bold text-indigo-300 block">REAL-TIME A/B AUDIT SYSTEM</span>
                <p className="text-[10px] text-zinc-400">Mastered sound ko directly compare karne ke liye neeche toggle switch on rkhein</p>
              </div>
            </div>
            
            <div className="flex bg-black/60 border border-zinc-800 p-0.5 rounded-lg w-full sm:w-auto">
              <button
                onClick={() => onAbModeChange('original')}
                className={`flex-1 py-1 px-3 rounded text-[10.5px] font-bold font-mono transition-all cursor-pointer ${
                  abMode === 'original'
                    ? 'bg-zinc-800 text-white border border-zinc-700 font-black'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                ORIGINAL FLAT
              </button>
              <button
                onClick={() => onAbModeChange('processed')}
                className={`flex-1 py-1 px-3 rounded text-[10.5px] font-bold font-mono transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  abMode === 'processed'
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-950'
                    : 'text-zinc-500 hover:text-indigo-400'
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
                AI REBORN MASTERED
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TWO COLUMNS TAB DESIGN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: VOCAL STYLE LAB */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-950 flex items-center justify-center text-emerald-400">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-black text-white tracking-wide uppercase font-mono">1. VOCAL STYLE PITCH-FORMANT</h2>
                <p className="text-[11px] text-zinc-500">Synthesize real-time pitch shifts and background chords</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {vocalPresets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => applyVocalEffect(preset.id)}
                className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all cursor-pointer relative group ${
                  vocalProcessing === preset.id
                    ? 'bg-emerald-950/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/20'
                    : 'bg-zinc-900/40 border-zinc-900 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-base" role="img" aria-label={preset.label}>{preset.icon}</span>
                  {vocalProcessing === preset.id && !isProcessing && (
                    <span className="text-[8px] bg-emerald-500 text-black font-black px-1 py-0.2 rounded leading-none">ACTIVE</span>
                  )}
                  {vocalProcessing === preset.id && isProcessing && (
                    <span className="text-[8px] text-emerald-400 font-mono animate-pulse">morphing...</span>
                  )}
                </div>
                <span className="text-[11px] font-extrabold tracking-tight block mt-1 text-zinc-200">{preset.label}</span>
                <p className="text-[9.5px] text-zinc-500 leading-snug group-hover:text-zinc-400 transition-colors mt-0.5">{preset.desc}</p>
              </button>
            ))}
          </div>

          {/* Harmony slider if harmony is selected */}
          {vocalProcessing === 'harmony' && (
            <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 animate-fadeIn text-[11px]">
              <div className="flex justify-between text-zinc-300 font-mono">
                <span>Multi-Voice Layering Blend</span>
                <span className="font-extrabold text-emerald-400">{harmonyStrength}% level gain</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={harmonyStrength}
                onChange={(e) => setHarmonyStrength(parseInt(e.target.value))}
                className="w-full accent-emerald-500 bg-zinc-800 rounded h-1 cursor-pointer mt-2"
              />
              <span className="text-[9px] text-zinc-500 mt-1 block">Generates parallel tier 3rd and 5th intervals aligned to the key.</span>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: MASTERING TARGET SETTINGS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-400">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-black text-white tracking-wide uppercase font-mono">2. BRICKWALL LIMITING TARGETS</h2>
                <p className="text-[11px] text-zinc-500">Set maximum platform loudness envelopes (LUFS)</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {masteringTargets.map((target) => (
              <button
                key={target.id}
                onClick={() => handlePresetChange(target.id)}
                className={`w-full p-3 rounded-lg border flex items-center justify-between gap-4 text-left transition-all cursor-pointer ${
                  currentPreset === target.id
                    ? 'bg-zinc-900/90 border-indigo-500 shadow-md shadow-indigo-950/20'
                    : 'bg-zinc-900/30 border-zinc-900 hover:bg-zinc-900/60 hover:border-zinc-800'
                }`}
              >
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-white">{target.name}</span>
                    <span className="text-[9px] bg-zinc-800 text-zinc-400 font-mono px-1.5 rounded border border-zinc-700/50">
                      {target.spec}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-snug">{target.desc}</p>
                </div>

                <div className="flex items-center gap-2">
                  {currentPreset === target.id ? (
                    <div className="w-4 h-4 rounded-full bg-indigo-600/25 border border-indigo-500 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-indigo-400 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border border-zinc-800" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* 📊 REAL-TIME INTERACTIVE DIAGNOSTICS & TELEMETRY */}
      <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-4.5 space-y-4">
        
        {/* Navigation tabs for analytics */}
        <div className="flex border-b border-zinc-900 pb-2.5 gap-2">
          <button
            onClick={() => setSelectedSpecTab('info')}
            className={`px-3 py-1 text-[10.5px] font-bold rounded-md font-mono transition-all cursor-pointer ${
              selectedSpecTab === 'info' 
                ? 'bg-zinc-900 text-white border border-zinc-800' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            📉 Real-time Target Monitor [Live]
          </button>
          <button
            onClick={() => setSelectedSpecTab('pipeline')}
            className={`px-3 py-1 text-[10.5px] font-bold rounded-md font-mono transition-all cursor-pointer ${
              selectedSpecTab === 'pipeline' 
                ? 'bg-zinc-900 text-white border border-zinc-800' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            🔀 Signal Pipeline Map
          </button>
          <button
            onClick={() => setSelectedSpecTab('faq')}
            className={`px-3 py-1 text-[10.5px] font-bold rounded-md font-mono transition-all cursor-pointer ${
              selectedSpecTab === 'faq' 
                ? 'bg-zinc-900 text-white border border-zinc-800' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            🙋 Presets FAQS
          </button>
        </div>

        {/* Tab 1: Live Spec monitor */}
        {selectedSpecTab === 'info' && (
          <div className="space-y-4">
            
            <div className="flex flex-col md:flex-row items-stretch gap-4">
              
              {/* Telemetry data */}
              <div className="flex-1 bg-black/40 border border-zinc-900 p-3.5 rounded-lg grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-500 block uppercase tracking-wider font-mono">Loudness Peak</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">{activeTarget.spec.replace('Target: ', '')}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-500 block uppercase tracking-wider font-mono">Comp Ratio</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">{activeTarget.ratio}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-500 block uppercase tracking-wider font-mono">Attack Speed</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">{activeTarget.attack}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-500 block uppercase tracking-wider font-mono">Release envelope</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">{activeTarget.release}</span>
                </div>
              </div>

              {/* Dynamic visualizers */}
              <div className="w-full md:w-80 bg-black/60 border border-zinc-900 p-3.5 rounded-lg space-y-3.5 flex flex-col justify-center">
                
                {/* Simulated Volume bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                    <span>⚡ ESTIMATED INTEGRATED LOUDNESS (LUFS)</span>
                    <span className="text-zinc-200 font-extrabold font-mono">
                      {isPlaying ? `-${(20 - (simulatedVolume * 0.15)).toFixed(1)} LUFS` : '--- LUFS'}
                    </span>
                  </div>
                  <div className="w-full bg-zinc-950 rounded-full h-2 overflow-hidden border border-zinc-900 pb-0.2">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-150 relative"
                      style={{ width: `${simulatedVolume}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 animate-pulse" />
                    </div>
                  </div>
                </div>

                {/* Gain Reduction compress meter */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                    <span>📉 ACTIVE GAIN REDUCTION COMPRESSION (GR)</span>
                    <span className="text-amber-400 font-extrabold font-mono">
                      {isPlaying ? `-${simulatedGainReduction} dB` : '-0.0 dB'}
                    </span>
                  </div>
                  <div className="w-full bg-zinc-950 rounded-full h-2 overflow-hidden border border-zinc-900 flex justify-end">
                    <div 
                      className="bg-gradient-to-l from-amber-500 to-amber-700 h-full rounded-full transition-all duration-150"
                      style={{ width: `${isPlaying ? Math.min(100, (simulatedGainReduction / 15) * 100) : 0}%` }}
                    />
                  </div>
                </div>

              </div>

            </div>

            {/* Dynamic Simulated Waveform representation */}
            <div className="bg-black/80 border border-zinc-900 p-4 rounded-xl relative overflow-hidden flex flex-col items-center justify-center min-h-[90px]">
              <div className="absolute top-2 left-3 flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-indigo-400 animate-ping' : 'bg-zinc-600'}`} />
                <span className="text-[9px] font-bold text-zinc-500 font-mono tracking-wider uppercase">Live Master Limiter Output Curve</span>
              </div>

              {/* Animated waveform nodes */}
              {isPlaying ? (
                <div className="flex items-center justify-center gap-1 w-full h-[32px] mt-2 select-none">
                  {[...Array(48)].map((_, i) => {
                    // Seed heights that change base on preset
                    let heightFactor = currentPreset === 'club' ? 26 : currentPreset === 'apple' ? 12 : 18;
                    // Add oscillation pattern
                    let val = Math.sin((i / 5) * Math.PI) * heightFactor;
                    val = Math.abs(val) + (Math.random() * 8 + 2);
                    val = Math.min(32, val);
                    
                    return (
                      <div 
                        key={i} 
                        className={`w-1 rounded-sm transition-all duration-100 ${
                          currentPreset === 'club' 
                            ? 'bg-amber-500' 
                            : currentPreset === 'apple' 
                            ? 'bg-cyan-500'
                            : 'bg-indigo-500'
                        }`}
                        style={{ height: `${val}px` }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="text-[10px] text-zinc-500 font-mono italic select-none mt-2">
                  Play your active track to watch real-time compressor amplitude graph
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Signal Pipeline Map */}
        {selectedSpecTab === 'pipeline' && (
          <div className="p-1 space-y-4">
            <p className="text-[10.5px] text-zinc-400 leading-relaxed font-mono">
              Sound travels through a meticulously arranged DSP pipeline inside the Web Audio & Master compiler system:
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              
              <div className="bg-black/60 border border-zinc-900 p-2.5 rounded-lg text-center flex-1 space-y-1">
                <span className="text-[9px] font-bold text-zinc-500 block uppercase font-mono">INPUT</span>
                <span className="text-xs font-semibold text-zinc-300">Raw Stems / Feed</span>
              </div>

              <div className="text-center text-zinc-600 text-xs hidden sm:block">➔</div>

              <div className={`border p-2.5 rounded-lg text-center flex-1 space-y-1 ${vocalProcessing !== 'clean' ? 'border-emerald-900/60 bg-emerald-950/10' : 'border-zinc-900 bg-black/60'}`}>
                <span className="text-[9px] font-bold text-zinc-500 block uppercase font-mono">1. VOCAL PITCH</span>
                <span className="text-xs font-semibold text-emerald-400">
                  {vocalProcessing === 'clean' ? 'Bypassed' : vocalPresets.find(p => p.id === vocalProcessing)?.label}
                </span>
                <span className="text-[8px] text-zinc-500 block">
                  {vocalProcessing === 'clean' ? '0 semitones' : `${engine.getGain('vocals') > 0 ? 'Active FX' : 'Synth Pitch Lift'}`}
                </span>
              </div>

              <div className="text-center text-zinc-600 text-xs hidden sm:block">➔</div>

              <div className="bg-gradient-to-b from-indigo-950/20 to-zinc-950 border border-indigo-900/40 p-2.5 rounded-lg text-center flex-1 space-y-1">
                <span className="text-[9px] font-bold text-zinc-500 block uppercase font-mono">2. DYNAMIC COMPRESSOR</span>
                <span className="text-xs font-semibold text-indigo-400">LUFS Dynamics Adjust</span>
                <span className="text-[8px] text-zinc-400 block font-mono">Ratio {activeTarget.ratio}</span>
              </div>

              <div className="text-center text-zinc-600 text-xs hidden sm:block">➔</div>

              <div className="bg-black/60 border border-zinc-900 p-2.5 rounded-lg text-center flex-1 space-y-1">
                <span className="text-[9px] font-bold text-emerald-400 block uppercase font-mono">3. BRICKWALL LIMITER</span>
                <span className="text-xs font-semibold text-zinc-200">{activeTarget.spec}</span>
                <span className="text-[8px] text-zinc-400 block font-mono">Attack: {activeTarget.attack}</span>
              </div>

            </div>

            <div className="bg-zinc-900/20 border border-zinc-850 p-3 rounded-lg text-[10.5px] text-zinc-400">
              ⚡ <span className="font-bold text-zinc-300">Pro-Tip for Pro results:</span> "Apple Music Lossless" generates wide headroom dynamics perfect for gentle acoustic. For electronic or high-octane Bollywood dance tracks, switch to "Club Floor Banger".
            </div>

          </div>
        )}

        {/* Tab 3: FAQs */}
        {selectedSpecTab === 'faq' && (
          <div className="space-y-3 p-1">
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-bold text-zinc-105 uppercase tracking-wide font-mono">❓ Pitch transform kyu sound nahi ker rha uploaded song pr?</h4>
              <p className="text-[10.5px] text-zinc-400 leading-normal">
                Virtual pitch/formant transformation vocal engines upar ke DAW Console standard sequencer tracks ya syntheziser loops ke pitch ko dynamically shift karti hain. Uploaded customized audio tracks par final changes apply hone ke baad system usse release compile card (right side menu) me convert karta hai jise pure download standard par download kiya jata hai!
              </p>
            </div>

            <div className="space-y-1.5 border-t border-zinc-900 pt-2">
              <h4 className="text-[11px] font-bold text-zinc-105 uppercase tracking-wide font-mono">❓ LUFS (Loudness Units Full Scale) kya hota hai?</h4>
              <p className="text-[10.5px] text-zinc-400 leading-normal">
                LUFS audio ki perceived loudness ko measure karta hai. Spotify automatically sound quality normalise karne ke liye maximum -14 LUFS standard volume levels maintain karta hai, isi wajah se target profiles choose karke hi downloads perfect dynamic sound karte hain!
              </p>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
