import React from 'react';
import { Play, Pause, Disc, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { Track } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';

interface MasterPlayerProps {
  track: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTime: number;
  duration: number;
  onSeekChange: (val: number) => void;
  volume: number;
  onVolumeChange: (val: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  abMode: 'original' | 'processed';
  onChangeAbMode: (mode: 'original' | 'processed') => void;
  audioError: string | null;
}

const TrackCover = ({ track, isPlaying, onTogglePlay }: { track: Track, isPlaying: boolean, onTogglePlay: () => void }) => (
  <div className="flex items-center gap-4 text-left w-full lg:w-1/3">
    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 flex items-center justify-center relative group overflow-hidden shadow-lg shadow-black/40 flex-shrink-0">
      {track.coverUrl ? (
        <img 
          src={track.coverUrl} 
          alt="cover art" 
          className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'animate-spin' : ''}`}
          style={{ animationDuration: '6s' }}
          referrerPolicy="no-referrer"
        />
      ) : (
        <Disc className={`w-8 h-8 text-white ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
      )}
      <div 
        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer" 
        onClick={onTogglePlay}
      >
        {isPlaying ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white" />}
      </div>
    </div>
    <div className="min-w-0 flex-1">
      <span className="text-[9px] bg-indigo-900/40 text-indigo-300 font-mono border border-indigo-950 px-2 py-0.5 rounded-full uppercase font-bold tracking-widest leading-none">
        Live Monitor Deck
      </span>
      <h2 className="text-sm font-black text-white mt-1.5 leading-snug truncate" title={track.name}>
        {track.name}
      </h2>
      <p className="text-xs text-zinc-400 font-serif italic mt-0.5 truncate" title={track.artist}>
        {track.artist}
      </p>
    </div>
  </div>
);

const AbSwitcher = ({ abMode, onChangeAbMode }: { abMode: 'original' | 'processed', onChangeAbMode: (mode: 'original' | 'processed') => void }) => (
  <div className="w-full lg:w-auto flex flex-col items-center sm:items-end justify-center border-t lg:border-t-0 border-zinc-800 pt-4 lg:pt-0">
    <span className="text-[9px] text-zinc-400 font-bold font-mono uppercase tracking-widest mb-1.5 block">
      Original vs AI Remaster Compare
    </span>
    <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-xl shadow-inner gap-1">
      <button
        onClick={() => onChangeAbMode('original')}
        className={`cursor-pointer px-4 py-2 text-[10px] rounded-lg font-mono flex flex-col items-center gap-0.5 justify-center uppercase transition-all min-w-[95px] ${
          abMode === 'original'
            ? 'bg-amber-950/60 text-amber-400 border border-amber-900/50 font-black shadow shadow-amber-900/30'
            : 'text-zinc-500 hover:text-zinc-300 border border-transparent hover:bg-zinc-900'
        }`}
      >
        <span className="leading-none text-[10px]">🔴 Original</span>
        <span className="text-[8px] opacity-60 leading-none">Flat Raw Audio</span>
      </button>
      <button
        onClick={() => onChangeAbMode('processed')}
        className={`cursor-pointer px-4 py-2 text-[10px] rounded-lg font-mono flex flex-col items-center gap-0.5 justify-center uppercase transition-all min-w-[95px] ${
          abMode === 'processed'
            ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-900/50 font-black shadow shadow-cyan-900/30'
            : 'text-zinc-500 hover:text-zinc-300 border border-transparent hover:bg-zinc-900'
        }`}
      >
        <span className="leading-none text-[10px] flex items-center gap-0.5">
          <Sparkles className="w-3 h-3 text-cyan-300 animate-pulse" />
          AI Rebirth
        </span>
        <span className="text-[8px] opacity-60 leading-none">Studio Enhanced</span>
      </button>
    </div>
  </div>
);

export default function MasterPlayer({
  track, isPlaying, onTogglePlay, currentTime, duration, onSeekChange, volume, onToggleMute, isMuted, onVolumeChange, abMode, onChangeAbMode, audioError
}: MasterPlayerProps) {
  
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const currentDuration = duration || (parseFloat(track.duration.split(':')[0]) * 60 + parseFloat(track.duration.split(':')[1])) || 180;

  return (
    <div className="bg-gradient-to-b from-zinc-950 to-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-2xl relative overflow-hidden text-left">
      <div className="absolute top-0 right-0 w-64 h-24 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-24 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative">
        <TrackCover track={track} isPlaying={isPlaying} onTogglePlay={onTogglePlay} />

        <div className="flex-1 w-full flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <button
              onClick={onTogglePlay}
              className={`p-3 rounded-full cursor-pointer transition-all duration-200 active:scale-90 border flex-shrink-0 relative group ${
                isPlaying
                  ? 'bg-zinc-900 border-zinc-800 text-cyan-400 shadow-md shadow-cyan-950/20'
                  : 'bg-gradient-to-r from-cyan-500 via-indigo-600 to-indigo-700 border-transparent text-white shadow-lg shadow-indigo-950/40 hover:brightness-110'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>

            <div className="flex-1 flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-zinc-500 min-w-[34px] text-right">
                {formatTime(currentTime)}
              </span>

              <div className="flex-1 relative flex items-center">
                <div className="absolute inset-x-0 h-4 flex items-center justify-between gap-0.5 pointer-events-none opacity-20 px-1">
                  {[...Array(40)].map((_, i) => {
                    const progressRatio = currentTime / currentDuration;
                    const isActive = (i / 40) <= progressRatio;
                    const heightVal = (i % 5 === 0 || i % 7 === 0) ? (isPlaying ? 'h-4' : 'h-2.5') : (isPlaying ? 'h-1.5' : 'h-1');
                    return (
                      <div key={i} className={`w-[3px] rounded-full transition-all duration-300 ${heightVal} ${isActive ? 'bg-indigo-400' : 'bg-zinc-650'}`} />
                    );
                  })}
                </div>

                <input
                  type="range" min="0" max={currentDuration} step="0.05" value={currentTime}
                  onChange={(e) => onSeekChange(parseFloat(e.target.value))}
                  className="w-full h-8 accent-cyan-400 bg-transparent flex items-center cursor-pointer relative z-10 opacity-70 hover:opacity-100"
                />
              </div>

              <span className="text-[10px] font-mono font-bold text-zinc-500 min-w-[34px] opacity-80">
                {formatTime(currentDuration)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <button onClick={onToggleMute} className="p-1 px-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer">
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <div className="flex items-center gap-1">
                <input
                  type="range" min="0" max="1" step="0.02" value={volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  className="w-16 accent-zinc-300 bg-zinc-800 h-1 rounded cursor-pointer"
                />
                <span className="text-[9px] font-mono text-zinc-500 font-bold">{Math.round(volume * 100)}%</span>
              </div>
            </div>
            <span className="hidden sm:inline-block text-[9px] font-mono text-zinc-500 uppercase tracking-wider">
              Selected Track Remaster Level: 24-bit Lossless Engine
            </span>
          </div>
        </div>

        <AbSwitcher abMode={abMode} onChangeAbMode={onChangeAbMode} />
      </div>

      {audioError && (
        <div className="bg-amber-950/40 border border-amber-905 p-2.5 rounded-lg text-[10px] text-amber-400 font-mono mt-3.5 leading-relaxed">
          ⚠️ {audioError}
        </div>
      )}
    </div>
  );
}
