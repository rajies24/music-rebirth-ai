import React, { useState } from 'react';
import { AlignLeft, Sparkles, RefreshCw, Languages, FileText, Check, Copy } from 'lucide-react';

interface LyricGeneratorViewProps {
  trackTitle: string;
  originalLyrics: string;
  onUpdateLyrics: (newLyrics: string) => void;
}

export default function LyricGeneratorView({
  trackTitle,
  originalLyrics,
  onUpdateLyrics
}: LyricGeneratorViewProps) {
  const [lyricsText, setLyricsText] = useState(originalLyrics || "No lyrics loaded yet.");
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState('English');
  const [targetVibe, setTargetVibe] = useState('chill lo-fi');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateAILyrics = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: trackTitle,
          prompt,
          targetGenre: targetVibe,
          language
        })
      });
      const data = await response.json();
      if (data.lyrics) {
        setLyricsText(data.lyrics);
        onUpdateLyrics(data.lyrics);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(lyricsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col gap-5 shadow-xl text-left">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-400">
            <AlignLeft className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide">AI LYRICS GENERATOR & TRANSLATOR</h2>
            <p className="text-[11px] text-zinc-500 font-mono">Powered by Gemini Smart Semantic writing</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left column: Parameters selection */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          <div>
            <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">Lyric Directive Pitch</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g. A melancholic song about returning to old memories, dusty roads, and finding peace again..."
              className="w-full mt-1.5 p-3 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none h-24"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full mt-1.5 bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish (Español)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="German">German (Deutsch)</option>
                <option value="Japanese">Japanese (日本語)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">Varp Rhythm Vibe</label>
              <select
                value={targetVibe}
                onChange={(e) => setTargetVibe(e.target.value)}
                className="w-full mt-1.5 bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="chill lo-fi">Chill Lo-Fi</option>
                <option value="energetic edm drops">EDM Anthem</option>
                <option value="hard distortion rock">Heavy Rock</option>
                <option value="melodious piano ballad">Classical Ballad</option>
                <option value="retro trap 808 beats">Synth / Hip Hop</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateAILyrics}
            disabled={isGenerating}
            className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Lyrics...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>WRITE NEW AI LYRICS</span>
              </>
            )}
          </button>
        </div>

        {/* Right column: Lyrics Text Area output workspace */}
        <div className="lg:col-span-7 flex flex-col bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden min-h-[250px]">
          <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-zinc-400" />
              LYRICS WORKSPACE (EDITABLE)
            </span>
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all cursor-pointer"
              title="Copy lyrics to clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 font-bold" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <textarea
            value={lyricsText}
            onChange={(e) => {
              setLyricsText(e.target.value);
              onUpdateLyrics(e.target.value);
            }}
            placeholder="Composer lyrics are shown here..."
            className="w-full h-full p-4 text-xs font-mono text-zinc-300 focus:outline-none bg-transparent resize-none leading-relaxed min-h-[220px]"
          />
        </div>

      </div>

    </div>
  );
}
