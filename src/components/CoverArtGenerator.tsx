import React, { useState } from 'react';
import { Palette, Sparkles, RefreshCw, Image, Download, Info } from 'lucide-react';

interface CoverArtGeneratorProps {
  songTitle: string;
  initialCoverUrl?: string;
  onUpdateCover: (url: string) => void;
}

export default function CoverArtGenerator({
  songTitle,
  initialCoverUrl,
  onUpdateCover
}: CoverArtGeneratorProps) {
  const [styleTheme, setStyleTheme] = useState('Cyberpunk Neon Synthwave');
  const [isGenerating, setIsGenerating] = useState(false);
  const [coverUrl, setCoverUrl] = useState(initialCoverUrl || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&auto=format&fit=crop&q=80");
  const [promptUsed, setPromptUsed] = useState('');

  const themes = [
    { name: 'Cyberpunk Neon Synthwave', label: 'NEON WAVE' },
    { name: 'Vintage 1960s Vinyl Retro Cover', label: 'RETRO GROOVE' },
    { name: 'Abstract Music Spectrum Painting', label: 'ABSTRACT' },
    { name: 'Surrealist Dream watercolor collage', label: 'COLLAGE' },
    { name: 'Minimalist vector outline silhouette', label: 'MINIMALISM' }
  ];

  const generateCover = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/cover-art', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songTitle,
          styleTheme
        })
      });
      const data = await response.json();
      if (data.coverUrl) {
        setCoverUrl(data.coverUrl);
        onUpdateCover(data.coverUrl);
        if (data.promptUsed) {
          setPromptUsed(data.promptUsed);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col gap-5 shadow-xl text-left">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-400">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide">AI ALBUM ART GENERATOR</h2>
            <p className="text-[11px] text-zinc-500">Formulate high fidelity original cover illustrations</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left: Design Selection */}
        <div className="md:col-span-7 flex flex-col gap-4">
          <div>
            <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">SELECT GRAPHIC CANVAS STYLE</label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {themes.map((th) => (
                <button
                  key={th.name}
                  onClick={() => setStyleTheme(th.name)}
                  className={`p-2.5 rounded-lg border text-left flex flex-col transition-all cursor-pointer ${
                    styleTheme === th.name
                      ? 'bg-indigo-950/30 border-indigo-500 text-indigo-300 font-bold'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  <span className="text-xs">{th.label}</span>
                  <span className="text-[9px] text-zinc-500 leading-none mt-0.5 truncate">{th.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">SONG META TITLE</label>
            <input
              type="text"
              readOnly
              value={songTitle || "Rebirth Audio Track"}
              className="w-full mt-1.5 p-2.5 bg-zinc-900 border border-zinc-900 rounded-lg text-xs font-semibold text-zinc-400 pointer-events-none"
            />
          </div>

          <button
            onClick={generateCover}
            disabled={isGenerating}
            className="w-full mt-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Art Canvas...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>GENERATE CREATIVE ALBUM COVER</span>
              </>
            )}
          </button>

          {promptUsed && (
            <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-900 text-[10px] text-zinc-400 leading-relaxed font-mono">
              <Info className="w-3.5 h-3.5 text-cyan-400 inline mr-1 mb-0.5" />
              <span className="font-bold text-zinc-300">Prompt Model Used:</span> "{promptUsed}"
            </div>
          )}
        </div>

        {/* Right: Cover Art Preview Display */}
        <div className="md:col-span-5 flex flex-col items-center justify-center bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl min-h-[220px]">
          <div className="relative w-44 h-44 rounded-lg overflow-hidden group shadow-lg shadow-black/40">
            <img
              src={coverUrl}
              alt="Generated Cover Canvas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
            />
            {isGenerating && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
                <span className="text-[9px] text-indigo-300 font-mono animate-pulse uppercase">synthesis active</span>
              </div>
            )}
          </div>
          <span className="text-[10px] font-mono text-zinc-500 mt-3">PREVIEW: 1024x1024 HD FORMAT</span>
        </div>

      </div>

    </div>
  );
}
