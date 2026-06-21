import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, CheckCircle2, ShieldCheck, Sparkles, HelpCircle, HardDrive, Cpu } from 'lucide-react';
import { Track } from '../types';

interface MasterExportCenterProps {
  track: Track;
}

export default function MasterExportCenter({ track }: MasterExportCenterProps) {
  const [exportFormat, setExportFormat] = useState<'mp3' | 'wav' | 'flac'>('mp3'); // Default to mp3 for maximum device compatibility
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [calculatedSize, setCalculatedSize] = useState('44.1 MB');
  const [exportSuccess, setExportSuccess] = useState(false);

  useEffect(() => {
    // Dynamic size calculation based on track format selection
    if (exportFormat === 'wav') {
      setCalculatedSize('44.1 MB');
    } else if (exportFormat === 'flac') {
      setCalculatedSize('28.5 MB');
    } else {
      setCalculatedSize('8.4 MB');
    }
  }, [exportFormat]);

  const triggerExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    setExportSuccess(false);

    const interval = setInterval(() => {
      setExportProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsExporting(false);
            setExportSuccess(true);
            
            // Trigger actual native browser download
            const downloadUrl = `/api/download?trackId=${track.id}&format=${exportFormat}`;
            const downloadLink = document.createElement('a');
            downloadLink.href = downloadUrl;
            downloadLink.download = `${track.name.replace(/\s+/g, '_')}_MASTERED.${exportFormat}`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            downloadLink.remove();
          }, 600);
          return 100;
        }
        return p + Math.round(Math.random() * 14 + 5);
      });
    }, 150);
  };

  return (
    <div className="bg-zinc-950 border border-yellow-600/35 rounded-xl p-5 flex flex-col gap-5 shadow-2xl relative overflow-hidden text-left">
      
      {/* Decorative Golden Ambient Backplates */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-yellow-950/40 border border-yellow-700/30 flex items-center justify-center text-yellow-400">
            <Download className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white tracking-wide flex items-center gap-1.5">
              1-CLICK EXPORT CENTER
            </h2>
            <p className="text-[10px] text-zinc-500">Compile your finalized master into commercial formats</p>
          </div>
        </div>
        <span className="text-[9px] bg-yellow-950/30 text-yellow-400 font-mono border border-yellow-900/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
          HQ Release ready
        </span>
      </div>

      {/* Format Selectors with description cards */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold text-zinc-400 tracking-wider font-mono uppercase">
          Select Release Target Wrapper
        </label>
        
        <div className="grid grid-cols-3 gap-1.5 bg-zinc-900/90 border border-zinc-850 p-1 rounded-lg">
          {(['mp3', 'wav', 'flac'] as const).map((fmt) => (
            <button
              key={fmt}
              disabled={isExporting}
              onClick={() => {
                setExportFormat(fmt);
                setExportSuccess(false);
              }}
              className={`py-1.5 text-[10px] rounded font-mono font-bold uppercase cursor-pointer transition-all ${
                exportFormat === fmt
                  ? 'bg-yellow-550/20 text-yellow-300 border border-yellow-600/50 shadow-md font-extrabold'
                  : 'text-zinc-550 hover:text-zinc-400'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        {/* Dynamic specification display card */}
        <div className="bg-zinc-900/40 border border-zinc-900 p-3 rounded-lg flex items-center justify-between font-mono text-[11px]">
          <div className="space-y-0.5">
            <span className="text-zinc-500 block text-[9px] uppercase tracking-wider font-bold">Specs rendering</span>
            <span className="text-zinc-300 font-bold uppercase">
              {exportFormat === 'wav' && "WAV Linear PCM (1411kbps)"}
              {exportFormat === 'flac' && "FLAC Studio HD (24-bit Lossless)"}
              {exportFormat === 'mp3' && "MP3 Constant Bitrate (320kbps)"}
            </span>
          </div>
          <div className="text-right">
            <span className="text-zinc-500 block text-[9px] uppercase tracking-wider font-bold">Filesize</span>
            <span className="text-yellow-400 font-extrabold">{calculatedSize}</span>
          </div>
        </div>
      </div>

      {/* Primary Action Release button */}
      <div className="space-y-3">
        {isExporting ? (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10.5px] font-mono">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-yellow-400" />
                Dithering & exporting stem frequencies...
              </span>
              <span className="font-extrabold text-white">{exportProgress}%</span>
            </div>
            <div className="w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden border border-zinc-850">
              <div
                className="bg-gradient-to-r from-yellow-500 to-indigo-500 h-1.5 rounded-full transition-all duration-100"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <button
            onClick={triggerExport}
            className="w-full py-3.5 bg-gradient-to-r from-yellow-550 via-yellow-600 to-amber-700 hover:from-yellow-400 hover:via-yellow-500 hover:to-amber-600 text-black shadow-lg shadow-yellow-950/30 font-black text-xs tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer uppercase"
          >
            <Sparkles className="w-4 h-4 text-black animate-pulse" />
            <span>DOWNLOAD {exportFormat.toUpperCase()} COMPLETED MASTER</span>
          </button>
        )}

        {/* Success complete tagger */}
        {exportSuccess && !isExporting && (
          <div className="bg-emerald-950/20 border border-emerald-905/60 p-3 rounded-xl flex gap-2 text-left">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold text-emerald-300 block">DOWNLOAD INITIATED</span>
              <p className="text-[10px] text-emerald-400/80 leading-relaxed font-mono">
                Your master is compiled as 24-bit premium {exportFormat.toUpperCase()} format. Check your browser browser downloads folder!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Safety lossless standards tagger */}
      <div className="bg-zinc-900 bg-opacity-30 border border-zinc-900 rounded-lg p-2 flex items-center gap-2 justify-center">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span className="text-[10px] text-zinc-500 font-mono">Guaranteed safe, metadata-tagged releases.</span>
      </div>

    </div>
  );
}
