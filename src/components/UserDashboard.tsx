import React, { useState, useRef } from 'react';
import { Upload, Music, History, Play, CheckCircle2, AlertCircle, RefreshCw, Layers, ShieldCheck, Download, Sparkles } from 'lucide-react';
import { Track, ProcessingHistoryItem, UserProfile } from '../types';

interface UserDashboardProps {
  tracks: Track[];
  history: ProcessingHistoryItem[];
  user: UserProfile;
  activeTrackId: string;
  onSelectTrack: (trackId: string) => void;
  onUploadSong: (file: File) => void;
  isUploading: boolean;
}

export default function UserDashboard({
  tracks,
  history,
  user,
  activeTrackId,
  onSelectTrack,
  onUploadSong,
  isUploading
}: UserDashboardProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const validateAndProcessFile = (file: File) => {
    const validExtensions = ['.mp3', '.wav', '.flac', '.m4a'];
    const fileName = file.name.toLowerCase();
    const isValidType = validExtensions.some(ext => fileName.endsWith(ext)) || file.type.startsWith('audio/');

    setFileError(null);

    if (!isValidType) {
      setFileError("Invalid file format. Please upload MP3, WAV, FLAC, or M4A audio files.");
      return;
    }

    const fileSizeMb = file.size / (1024 * 1024);
    const maxSize = user.tier === 'pro' ? 500 : 50;

    if (fileSizeMb > maxSize) {
      setFileError(`File size exceeds your plan limit (${fileSizeMb.toFixed(1)}MB > ${maxSize}MB). Please upgrade to Pro for larger uploads.`);
      return;
    }

    onUploadSong(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
      
      {/* Dynamic Drag and Drop Uploader */}
      <div className="lg:col-span-12">
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer relative overflow-hidden ${
            dragActive
              ? 'border-indigo-400 bg-indigo-950/20 shadow-lg shadow-indigo-900/10'
              : 'border-zinc-800 bg-zinc-950 hover:bg-zinc-900/60 hover:border-zinc-700'
          }`}
        >
          {dragActive && (
            <div className="absolute inset-0 bg-indigo-950/30 backdrop-blur-xs flex items-center justify-center pointer-events-none">
              <span className="text-sm font-bold text-indigo-400 animate-pulse">DROP SONG TO COMMENCE REMASTER</span>
            </div>
          )}

          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            {isUploading ? (
              <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
            ) : (
              <Upload className="w-5 h-5 text-zinc-400" />
            )}
          </div>

          <div className="text-center">
            <h3 className="text-sm font-bold text-white uppercase tracking-tight">
              {isUploading ? 'analyzing musical structures...' : 'Upload Vintage audio song'}
            </h3>
            <p className="text-[11px] text-zinc-500 mt-1 font-mono">
              DRAG & DROP OR EXPLORE FILE DIRECTORIES (MP3, WAV, FLAC, M4A)
            </p>
          </div>

          {fileError && (
            <div className="flex items-center gap-2 text-xs text-red-500 bg-red-950/50 border border-red-900/40 px-3 py-2 rounded-lg max-w-sm text-center">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{fileError}</span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,.wav,.flac,.m4a,audio/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex gap-4 mt-1">
            <span className="text-[10px] text-zinc-500 bg-zinc-90 w-full px-2 py-0.5 rounded border border-zinc-900 font-mono">
              FREE LIMIT: 50MB
            </span>
            <span className="text-[10px] text-amber-400 bg-amber-950/20 px-2 py-0.5 rounded border border-amber-900/40 font-mono flex items-center gap-1">
              PRO LIMIT: 500MB
            </span>
          </div>
        </div>
      </div>

      {/* Uploaded Song List Catalog */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <h3 className="text-xs font-bold text-zinc-400 tracking-wider font-mono uppercase flex items-center gap-1.5 leading-none">
          <Music className="w-3.5 h-3.5 text-indigo-400" /> YOUR MUSIC CATALOG ({tracks.length})
        </h3>

        <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto">
          {tracks.map((track) => (
            <div
              key={track.id}
              onClick={() => onSelectTrack(track.id)}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                activeTrackId === track.id
                  ? 'bg-gradient-to-r from-zinc-900/60 to-zinc-900 border-indigo-500/80 shadow-md'
                  : 'bg-zinc-950 border-zinc-805 hover:bg-zinc-900/45'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-900 border border-zinc-800">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-600 font-bold">MP3</div>
                  )}
                  {activeTrackId === track.id && (
                    <div className="absolute inset-0 bg-indigo-950/60 flex items-center justify-center">
                      <div className="flex gap-0.5 items-end h-3">
                        <div className="w-0.5 bg-cyan-400 animate-bounce h-2" />
                        <div className="w-0.5 bg-cyan-400 animate-bounce h-3" style={{ animationDelay: '0.1s' }} />
                        <div className="w-0.5 bg-cyan-400 animate-bounce h-1.5" style={{ animationDelay: '0.2s' }} />
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{track.name}</h4>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                    {track.artist} • <span className="font-semibold text-zinc-400">{track.duration}</span> • {track.fileSize}
                  </p>
                  <div className="flex gap-1.5 mt-1">
                    <span className="text-[9px] bg-zinc-900 text-zinc-400 px-1 font-mono rounded">{track.key}</span>
                    <span className="text-[9px] bg-zinc-900 text-zinc-400 px-1 font-mono rounded">{track.bpm} BPM</span>
                  </div>
                </div>
              </div>

              {/* Status and Action downloads */}
              <div className="flex items-center gap-2">
                {track.processedUrl ? (
                  <span className="text-[9px] bg-cyan-950/45 text-cyan-400 font-mono font-bold px-2 py-0.5 rounded border border-cyan-900/60 uppercase flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-cyan-400" /> Remastered
                  </span>
                ) : (
                  <span className="text-[9px] bg-zinc-900 text-zinc-500 font-mono px-2 py-0.5 rounded">
                    Raw Upload
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RESTORATION PROCESSING HISTORY LIST */}
      <div className="lg:col-span-5 flex flex-col gap-4 bg-zinc-950 border border-zinc-800 rounded-xl p-4">
        
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
          <h3 className="text-xs font-bold text-zinc-400 tracking-wider font-mono uppercase flex items-center gap-1.5 leading-none">
            <History className="w-3.5 h-3.5 text-zinc-400" /> PROCESSING HISTORIES ({history.length})
          </h3>
          <span className="text-[9px] text-zinc-500">Auto-refreshing</span>
        </div>

        <div className="flex flex-col gap-2.5 max-h-[350px] overflow-y-auto">
          {history.length === 0 ? (
            <div className="p-8 text-center text-[11px] text-zinc-500 font-mono">
              SaaS job processing queues are empty. Start restoration above.
            </div>
          ) : (
            history.map((job) => (
              <div
                key={job.id}
                className="p-3 bg-zinc-900/50 border border-zinc-800 rounded-lg flex flex-col gap-2 hover:bg-zinc-900/80 transition-all cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-zinc-100 truncate max-w-[140px]">{job.trackName}</span>
                  
                  {/* Status pills mapped color */}
                  <span className={`text-[8px] font-mono font-extrabold uppercase px-1.5 py-0.3 rounded border ${
                    job.status === 'completed'
                      ? 'bg-emerald-950/40 border-emerald-900 text-emerald-400'
                      : job.status === 'processing'
                        ? 'bg-indigo-950/40 border-indigo-900 text-indigo-400'
                        : 'bg-zinc-950 border-zinc-850 text-zinc-400'
                  }`}>
                    {job.status}
                  </span>
                </div>

                {/* Settings parameters logs */}
                <p className="text-[9px] text-zinc-500 line-clamp-1">{job.settings}</p>

                {/* Progress bar loader */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-mono text-zinc-500">
                    <span>Task progress</span>
                    <span>{job.progress}%</span>
                  </div>
                  <div className="w-full bg-zinc-900 rounded-full h-1 overflow-hidden.">
                    <div
                      className="bg-indigo-600 h-1 rounded-full transition-all duration-300"
                      style={{ width: `${job.progress}%` }}
                    />
                  </div>
                </div>

                {/* Prompt instructions click feedback */}
                {job.status !== 'completed' && (
                  <span className="text-[8px] text-zinc-500 text-center font-mono animate-pulse block mt-0.5">
                    Processing in background...
                  </span>
                )}
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
