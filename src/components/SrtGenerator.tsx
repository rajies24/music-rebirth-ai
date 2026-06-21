import React, { useState } from 'react';
import { AlignLeft, Sparkles, RefreshCw, FileText, Download, Copy, Check, Languages, Play, Clock, HelpCircle } from 'lucide-react';

interface SrtGeneratorProps {
  trackName: string;
  artist: string;
  trackId: string;
}

export default function SrtGenerator({
  trackName,
  artist,
  trackId
}: SrtGeneratorProps) {
  const [srtFormat, setSrtFormat] = useState<'hindi' | 'hinglish'>('hindi');
  const [isGenerating, setIsGenerating] = useState(false);
  const [srtContent, setSrtContent] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [activePreviewLine, setActivePreviewLine] = useState<number | null>(null);

  // Calls server-side Gemini API endpoint
  const generateSrtSubtitles = async () => {
    setIsGenerating(true);
    setSrtContent('');
    setActivePreviewLine(null);
    try {
      const response = await fetch('/api/generate-srt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackId,
          trackName,
          artist,
          format: srtFormat
        })
      });

      const data = await response.json();
      if (data.success && data.srt) {
        setSrtContent(data.srt);
      } else if (data.error) {
        setSrtContent(`Error: ${data.error}`);
      } else {
        setSrtContent("Error generating SRT file. Please retry.");
      }
    } catch (err: any) {
      console.error(err);
      setSrtContent("Could not connect to the SRT Generator API server.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!srtContent) return;
    navigator.clipboard.writeText(srtContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!srtContent) return;
    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const suffix = srtFormat === 'hindi' ? 'HINDI_DEVNAGRI' : 'HINGLISH_ROMAN';
    link.href = url;
    link.download = `${trackName.replace(/\s+/g, '_')}_${suffix}.srt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // Helper parser to display a nice visual dynamic list of synced karaoke lines
  const parseSrtLines = (srtText: string) => {
    if (!srtText) return [];
    
    const blocks = srtText.split('\n\n');
    return blocks.map((block) => {
      const lines = block.split('\n');
      if (lines.length >= 3) {
        const id = lines[0];
        const time = lines[1];
        const text = lines.slice(2).join(' ');
        return { id: parseInt(id), time, text };
      }
      return null;
    }).filter(Boolean) as Array<{ id: number; time: string; text: string }>;
  };

  const parsedLines = parseSrtLines(srtContent);

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col gap-5 shadow-xl text-left relative">
      <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-400">
            <Languages className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide">AI SRT SUBTITLE GENERATOR</h2>
            <p className="text-[11px] text-zinc-500 font-mono">Create synchronized Devanagari Hindi and Hinglish SRT captions</p>
          </div>
        </div>
        <span className="text-[9px] bg-indigo-950 text-indigo-300 font-mono border border-indigo-900/60 px-2 py-0.5 rounded-full uppercase font-bold tracking-wide">
          Karaoke Synced
        </span>
      </div>

      {/* Inputs song banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left config column */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-3.5 space-y-2">
            <h3 className="text-[11px] font-mono font-bold text-zinc-400 uppercase tracking-widest block">Bollywood Target Audio</h3>
            <div>
              <p className="text-xs font-extrabold text-white leading-snug">{trackName}</p>
              <p className="text-[10px] text-zinc-400 font-serif italic mt-0.5">{artist}</p>
            </div>
            <div className="text-[9px] text-zinc-500 bg-zinc-950 px-2 py-1.5 rounded border border-zinc-850 font-mono leading-relaxed mt-1">
              Note: This feature automatically separates voice frequencies and translates Hindi sequences to timed lyric nodes in either script.
            </div>
          </div>

          {/* Subtitle language formats selection */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">
              Select Output Script format
            </label>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSrtFormat('hindi')}
                className={`py-3 px-3 rounded-lg border font-bold text-xs flex flex-col gap-1 text-left cursor-pointer transition-all ${
                  srtFormat === 'hindi'
                    ? 'bg-zinc-900 border-indigo-500 text-white shadow-indigo-950/20 shadow'
                    : 'bg-zinc-900/30 border-zinc-900 text-zinc-400 hover:border-zinc-850 hover:text-zinc-300'
                }`}
              >
                <span className="text-[11px]">हिन्दी (Devanagari)</span>
                <span className="text-[9px] font-mono text-zinc-500 font-normal leading-normal">
                  Standard Devnagri text characters (e.g., तुम ही हो)
                </span>
              </button>

              <button
                onClick={() => setSrtFormat('hinglish')}
                className={`py-3 px-3 rounded-lg border font-bold text-xs flex flex-col gap-1 text-left cursor-pointer transition-all ${
                  srtFormat === 'hinglish'
                    ? 'bg-zinc-900 border-indigo-500 text-white shadow-indigo-950/20 shadow'
                    : 'bg-zinc-900/30 border-zinc-900 text-zinc-400 hover:border-zinc-850 hover:text-zinc-300'
                }`}
              >
                <span>Hinglish (Roman alphabet)</span>
                <span className="text-[9px] font-mono text-zinc-500 font-normal leading-normal">
                  Phonetic English alphabet captions (e.g., Tum hi ho)
                </span>
              </button>
            </div>
          </div>

          <button
            onClick={generateSrtSubtitles}
            disabled={isGenerating}
            className="w-full mt-2.5 py-3.5 bg-indigo-600 hover:bg-indigo-505 disabled:bg-zinc-900 disabled:text-zinc-550 text-white font-extrabold text-xs tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer uppercase"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>TRANSCRIPTION & TIMELINE ALIGNMENT IN PROGRESS...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                <span>GENERATE {srtFormat.toUpperCase()} SRT SUBTITLES</span>
              </>
            )}
          </button>
        </div>

        {/* Right Preview Output Workspaces */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden min-h-[300px] flex flex-col justify-between">
            
            {/* Toolbar console */}
            <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-805 flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1.5 font-bold">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                SUBRIP CAPTION FORMAT OUTPUT (.SRT)
              </span>

              {srtContent && (
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-1 px-2.5 rounded text-[10px] font-mono font-bold hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-850 bg-zinc-950 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-300">COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>COPY SUBTITLES</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleDownload}
                    className="p-1 px-2.5 rounded text-[10px] font-mono font-bold hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-850 bg-zinc-950 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>DOWNLOAD .SRT</span>
                  </button>
                </div>
              )}
            </div>

            {/* Subtitles source text display */}
            <div className="flex-1 p-3 bg-zinc-950/20 max-h-[360px] overflow-y-auto font-mono text-xs">
              {isGenerating ? (
                <div className="h-full flex flex-col items-center justify-center gap-2 p-10 text-center text-zinc-500">
                  <RefreshCw className="w-7 h-7 animate-spin text-indigo-500/80 mb-1" />
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">De-mixing instruments & processing lyrics transcription...</span>
                  <p className="text-[9px] text-zinc-650 max-w-sm font-sans mt-0.5 leading-normal">
                    AI models are separating vocal phonemes and checking database syllables to align exact timeline offsets for {trackName}.
                  </p>
                </div>
              ) : srtContent ? (
                <pre className="text-zinc-300 whitespace-pre-wrap select-all font-mono leading-relaxed h-[280px] overflow-y-auto text-left pl-2">
                  {srtContent}
                </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-2.5 p-12 text-center text-zinc-550 font-sans">
                  <AlignLeft className="w-7 h-7 text-zinc-750 stroke-[1.5]" />
                  <div>
                    <span className="text-[11px] font-bold text-zinc-400 font-mono">NO SUBTITLES RENDERED</span>
                    <p className="text-[10px] text-zinc-500 max-w-xs mt-1 leading-normal">
                      Select {srtFormat === 'hindi' ? 'हिन्दी' : 'Hinglish'} format script on the left, then click "Generate".
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Interactive Karaoke simulation view */}
          {srtContent && !isGenerating && parsedLines.length > 0 && (
            <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
              <h4 className="text-[10px] font-bold font-mono tracking-wider text-indigo-400 uppercase mb-3 flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-500" />
                Live Subtitle Synchronizer Preview (Click row to seek)
              </h4>
              
              <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto">
                {parsedLines.map((line) => (
                  <button
                    key={line.id}
                    onClick={() => setActivePreviewLine(line.id)}
                    className={`flex items-center gap-3 p-2 rounded-lg text-left transition-all group border text-xs ${
                      activePreviewLine === line.id
                        ? 'bg-indigo-950/40 border-indigo-700/80'
                        : 'bg-zinc-900/30 border-transparent hover:bg-zinc-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-mono text-[9px] text-zinc-500 min-w-[120px] font-bold">
                      <Clock className="w-3.5 h-3.5 text-zinc-600" />
                      {line.time.split(' --> ')[0].substring(3, 8)}
                    </div>
                    
                    <span className={`flex-1 transition-colors ${
                      activePreviewLine === line.id
                        ? 'text-white font-extrabold text-[12px] text-cyan-300 scale-100'
                        : 'text-zinc-400 group-hover:text-zinc-200'
                    }`}>
                      {line.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
