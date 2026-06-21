import React, { useEffect, useRef } from 'react';
import { Music, Sliders, Mic, AlignLeft, Palette, Settings, Sparkles, RefreshCw, Layers, ShieldCheck, Play, Volume2, Languages } from 'lucide-react';
import { AudioEngine } from './lib/audioEngine';

// Import Stores
import { useAppStore } from './store/useAppStore';
import { usePlayerStore } from './store/usePlayerStore';
import { useUIStore } from './store/useUIStore';

// Import Components
import Header from './components/Header';
import UserDashboard from './components/UserDashboard';
import RestorationPanel from './components/RestorationPanel';
import AudioEnhancer from './components/AudioEnhancer';
import SrtGenerator from './components/SrtGenerator';
import VoiceMastering from './components/VoiceMastering';
import LyricGeneratorView from './components/LyricGeneratorView';
import CoverArtGenerator from './components/CoverArtGenerator';
import AdminPanel from './components/AdminPanel';
import MasterPlayer from './components/MasterPlayer';
import MasterExportCenter from './components/MasterExportCenter';
import LoginModal from './components/LoginModal';
import { ProcessingHistoryItem } from './types';

export default function App() {
  const engineRef = useRef<AudioEngine | null>(null);

  // Lazy instantiate the custom AudioEngine
  if (!engineRef.current) {
    engineRef.current = new AudioEngine();
  }
  const engine = engineRef.current;

  // App Store
  const user = useAppStore(s => s.user);
  const tracks = useAppStore(s => s.tracks);
  const history = useAppStore(s => s.history);
  const metrics = useAppStore(s => s.metrics);
  const activeTrackId = useAppStore(s => s.activeTrackId);
  const isAuthenticated = useAppStore(s => s.isAuthenticated);
  
  const setUser = useAppStore(s => s.setUser);
  const setTracks = useAppStore(s => s.setTracks);
  const setHistory = useAppStore(s => s.setHistory);
  const setMetrics = useAppStore(s => s.setMetrics);
  const setActiveTrackId = useAppStore(s => s.setActiveTrackId);
  const loadApplicationData = useAppStore(s => s.loadApplicationData);
  const updateTrackCover = useAppStore(s => s.updateTrackCover);
  const updateTrackLyrics = useAppStore(s => s.updateTrackLyrics);

  // Player Store
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlaying = usePlayerStore(s => s.isPlaying);
  const currentTime = usePlayerStore(s => s.currentTime);
  const duration = usePlayerStore(s => s.duration);
  const volume = usePlayerStore(s => s.volume);
  const isMuted = usePlayerStore(s => s.isMuted);
  const abMode = usePlayerStore(s => s.abMode);
  const audioError = usePlayerStore(s => s.audioError);
  const masteringPreset = usePlayerStore(s => s.masteringPreset);
  const bpm = usePlayerStore(s => s.bpm);
  const musicalKey = usePlayerStore(s => s.musicalKey);
  const hissVolume = usePlayerStore(s => s.hissVolume);

  const setIsPlaying = usePlayerStore(s => s.setIsPlaying);
  const setCurrentTime = usePlayerStore(s => s.setCurrentTime);
  const setDuration = usePlayerStore(s => s.setDuration);
  const setVolume = usePlayerStore(s => s.setVolume);
  const setIsMuted = usePlayerStore(s => s.setIsMuted);
  const setAbMode = usePlayerStore(s => s.setAbMode);
  const setAudioError = usePlayerStore(s => s.setAudioError);
  const setMasteringPreset = usePlayerStore(s => s.setMasteringPreset);
  const setBpm = usePlayerStore(s => s.setBpm);
  const setMusicalKey = usePlayerStore(s => s.setMusicalKey);
  const setKeyShift = usePlayerStore(s => s.setKeyShift);
  const setHissVolume = usePlayerStore(s => s.setHissVolume);

  // UI Store
  const toast = useUIStore(s => s.toast);
  const activeTab = useUIStore(s => s.activeTab);
  const isUploading = useUIStore(s => s.isUploading);
  const isProcessingAction = useUIStore(s => s.isProcessingAction);
  const showAdmin = useUIStore(s => s.showAdmin);

  const showToast = useUIStore(s => s.showToast);
  const hideToast = useUIStore(s => s.hideToast);
  const setActiveTab = useUIStore(s => s.setActiveTab);
  const setIsUploading = useUIStore(s => s.setIsUploading);
  const setIsProcessingAction = useUIStore(s => s.setIsProcessingAction);
  const setShowAdmin = useUIStore(s => s.setShowAdmin);

  useEffect(() => {
    loadApplicationData();
  }, [loadApplicationData]);

  // Poll progress state if active pending/processing jobs exist
  useEffect(() => {
    const activeJobs = history.some(h => h.status === 'pending' || h.status === 'processing');
    if (!activeJobs) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/history');
        const updatedHistory = await res.json();
        setHistory(updatedHistory);

        // Check if any job completed just now, then reload tracks if needed
        const prevActive = history.filter(h => h.status === 'pending' || h.status === 'processing');
        const currActive = updatedHistory.filter((h: ProcessingHistoryItem) => h.status === 'pending' || h.status === 'processing');
        if (prevActive.length > currActive.length) {
          const tracksRes = await fetch('/api/tracks');
          const tracksData = await tracksRes.json();
          setTracks(tracksData);
        }
      } catch (e) {
        console.error("Polling history failed", e);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [history, setHistory, setTracks]);

  // Sync state when active track changes
  const activeTrack = tracks.find(t => t.id === activeTrackId);
  useEffect(() => {
    if (activeTrack) {
      setBpm(activeTrack.bpm);
      setMusicalKey(activeTrack.key || 'Am');
      engine.setBpm(activeTrack.bpm);
      engine.setGenre('edm');
    }
  }, [activeTrackId, tracks, setBpm, setMusicalKey, engine]);

  // Handle media source changes when switching active projects or A/B mixes
  useEffect(() => {
    if (audioRef.current && activeTrack) {
      const activeSrc = abMode === 'original' 
        ? activeTrack.originalUrl 
        : (activeTrack.processedUrl || activeTrack.originalUrl);

      const wasPlaying = isPlaying;
      
      setAudioError(null);
      audioRef.current.src = activeSrc;
      audioRef.current.load();
      
      if (wasPlaying) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
          engine.play();
        }).catch(err => {
          if (err.name !== 'AbortError') {
            console.warn("Playback paused due to browser constraints:", err);
            setIsPlaying(false);
            engine.pause();
          }
        });
      }
    }
  }, [activeTrackId, abMode, activeTrack, isPlaying, setAudioError, setIsPlaying, engine]);

  const handleTogglePlay = () => {
    if (!audioRef.current || !activeTrack) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      engine.pause();
    } else {
      setAudioError(null);
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          engine.play();
        })
        .catch(err => {
          if (err.name !== 'AbortError') {
            console.error("Audio Playback Error:", err);
            setAudioError("Unable to play streaming codec in preview iframe. Open in custom tab or download directly.");
            setIsPlaying(false);
            engine.pause();
          }
        });
    }
  };

  const handleSeekChange = (val: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (audioRef.current) {
      audioRef.current.muted = nextMute;
    }
  };

  const handleUpdateTier = async (newTier: 'free' | 'pro') => {
    try {
      const res = await fetch('/api/profile/update-tier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: newTier })
      });
      const data = await res.json();
      setUser(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUploadSong = async (file: File) => {
    setIsUploading(true);
    try {
      const durationOptions = ["3:02", "2:46", "3:18", "4:11"];
      const durationStr = durationOptions[Math.floor(Math.random() * durationOptions.length)];
      const fileSize = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
      const songTitle = file.name.replace(/\.[^/.]+$/, ""); 

      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', songTitle);
      formData.append('artist', 'Uploaded Original Artifact');
      formData.append('duration', durationStr);
      formData.append('fileSize', fileSize);
      formData.append('bpm', '110');
      formData.append('key', 'Am');

      const postResponse = await fetch('/api/tracks', {
        method: 'POST',
        body: formData
      });

      const newTrack = await postResponse.json();

      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackName: songTitle,
          detectedInfo: { size: fileSize, type: file.type }
        })
      });
      const analysis = await analyzeResponse.json();

      setTracks(tracks.map(t => t.id === newTrack.id ? {
        ...t,
        bpm: analysis.bpm || 110,
        key: analysis.key || "Am",
        lyrics: analysis.analysisText
      } : t));

      setActiveTrackId(newTrack.id);
      setIsUploading(false);

      showToast(`AI Audio Analyzer success! Detected tempo: ${analysis.bpm || 110} BPM, scale: ${analysis.key || "Am"}. Ready for remaster processing.`, 'success');
      setActiveTab('mixer');
      await loadApplicationData();
    } catch (err) {
      console.error(err);
      setIsUploading(false);
    }
  };

  const handleApplyRestoration = async (settings: any) => {
    if (!activeTrack) return;
    setIsProcessingAction(true);
    try {
      const res = await fetch('/api/remasters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackId: activeTrack.id,
          type: 'restoration',
          settings: `Apply AI DeNoise, EQ settings [Bass: ${settings.bassBoost}%, Mid: ${settings.midPresence}%, Highs: ${settings.sparkleTreble}%], dynamic limits target [${settings.masterLoudness}]`
        })
      });
      const newJob = await res.json();
      setHistory([newJob, ...history]);
      showToast("AI Restoration job has been queued in our high performance server pipeline! Check processing queue in the history log below.", 'info');
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleUpdateMetrics = async (data: any) => {
    try {
      const res = await fetch('/api/admin/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const updatedMetrics = await res.json();
      setMetrics({ ...metrics, ...updatedMetrics });
    } catch (e) {
      console.error(e);
    }
  };

  const handleBanUser = async (email: string) => {
    try {
      await fetch('/api/admin/ban-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      useAppStore.getState().setIsAuthenticated(false);
      useAppStore.getState().setUser(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleHissChange = (val: number) => {
    setHissVolume(val);
    engine.setGain('hiss', val);
  };

  const handleBpmChange = (newBpm: number) => {
    setBpm(newBpm);
    engine.setBpm(newBpm);
  };

  const handleKeyShiftChange = (semitones: number) => {
    setKeyShift(semitones);
    engine.setKeyShift(semitones);
    const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const idx = keys.indexOf(activeTrack?.key?.replace(' Major', '').replace(' Minor', '').replace('m', '') || 'A');
    if (idx !== -1) {
      let targetIdx = (idx + semitones) % 12;
      if (targetIdx < 0) targetIdx += 12;
      let suffix = activeTrack?.key?.endsWith('m') || activeTrack?.key?.includes('Minor') ? 'm' : '';
      setMusicalKey(`${keys[targetIdx]}${suffix}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/35 selection:text-white antialiased">
      <Header
        user={user!}
        onUpdateTier={handleUpdateTier}
        onShowAdmin={() => setShowAdmin(!showAdmin)}
        showAdmin={showAdmin}
        onLogout={handleLogout}
      />

      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) setDuration(audioRef.current.duration);
        }}
        onEnded={() => {
          setIsPlaying(false);
          engine.pause();
        }}
        className="hidden"
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 flex flex-col gap-6">
        {showAdmin && (
          <AdminPanel
            metrics={metrics}
            onUpdateMetrics={handleUpdateMetrics}
            onBanUser={handleBanUser}
          />
        )}

        <UserDashboard
          tracks={tracks}
          history={history}
          user={user}
          activeTrackId={activeTrackId}
          onSelectTrack={setActiveTrackId}
          onUploadSong={handleUploadSong}
          isUploading={isUploading}
        />

        {activeTrack && (
          <div className="flex flex-col gap-6 mt-2">
            <MasterPlayer
              track={activeTrack}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              currentTime={currentTime}
              duration={duration}
              onSeekChange={handleSeekChange}
              volume={volume}
              onVolumeChange={handleVolumeChange}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
              abMode={abMode}
              onChangeAbMode={setAbMode}
              audioError={audioError}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="flex bg-zinc-950 border border-zinc-850 p-1.5 rounded-xl gap-1">
                  {[
                    { id: 'enhance' as const, label: 'AI Audio Enhancer', icon: Sparkles },
                    { id: 'srt' as const, label: 'SRT Subtitles Gen', icon: Languages },
                    { id: 'master' as const, label: 'Vocal/Mastering preset', icon: Mic },
                    { id: 'lyrics' as const, label: 'AI Lyrics Work', icon: AlignLeft },
                    { id: 'art' as const, label: 'Cover art gen', icon: Palette }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          engine.init();
                          setActiveTab(tab.id);
                        }}
                        className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          activeTab === tab.id
                            ? 'bg-zinc-900 border border-zinc-800 text-white shadow-inner font-extrabold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>



                {activeTab === 'enhance' && (
                  <AudioEnhancer
                    trackName={activeTrack.name}
                    isProcessing={isProcessingAction}
                    onApplyEnhancement={async (selectedIds, settings) => {
                      setIsProcessingAction(true);
                      try {
                        const prettyNames = selectedIds.map(id => id.replace(/_/g, ' ')).join(', ');
                        const res = await fetch('/api/remasters', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            trackId: activeTrack.id,
                            type: 'restoration',
                            settings: `${prettyNames} boost details with Limit target [${settings.loudnessTarget.toUpperCase()}]`
                          })
                        });
                        const newJob = await res.json();
                        setHistory([newJob, ...history]);
                        showToast("AI Enhancement filters successfully applied onto isolated tracks! Processing in background server, track will be ready in 15 seconds.", 'success');
                      } catch (e) {
                        console.error(e);
                      } finally {
                        setIsProcessingAction(false);
                      }
                    }}
                  />
                )}

                {activeTab === 'srt' && (
                  <SrtGenerator
                    trackId={activeTrack.id}
                    trackName={activeTrack.name}
                    artist={activeTrack.artist || ''}
                  />
                )}

                {activeTab === 'master' && (
                  <VoiceMastering
                    engine={engine}
                    currentPreset={masteringPreset}
                    onPresetSelect={setMasteringPreset}
                    abMode={abMode}
                    onAbModeChange={setAbMode}
                    isPlaying={isPlaying}
                  />
                )}

                {activeTab === 'lyrics' && (
                  <LyricGeneratorView
                    trackTitle={activeTrack.name}
                    originalLyrics={activeTrack.lyrics || ''}
                    onUpdateLyrics={(l) => updateTrackLyrics(activeTrack.id, l)}
                  />
                )}

                {activeTab === 'art' && (
                  <CoverArtGenerator
                    songTitle={activeTrack.name}
                    initialCoverUrl={activeTrack.coverUrl}
                    onUpdateCover={(url) => updateTrackCover(activeTrack.id, url)}
                  />
                )}
              </div>

              <div className="lg:col-span-4 flex flex-col gap-6">
                <MasterExportCenter track={activeTrack} />
                <RestorationPanel
                  onApplyRestoration={handleApplyRestoration}
                  isProcessing={isProcessingAction}
                  hissVolume={hissVolume}
                  onHissChange={handleHissChange}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-850/80 bg-zinc-950/60 py-6 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>© 2026 Music Rebirth AI SaaS Platform. All stems separation rendered at 32-bit lossless WAV.</span>
          </div>
          <div className="flex gap-4 font-mono">
            <a href="#terms" className="hover:text-zinc-300">Terms of Use</a>
            <a href="#api" className="hover:text-zinc-300">Developer API</a>
            <a href="#support" className="hover:text-zinc-300">Enterprise support</a>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-300">
          <div className={`p-4 rounded-xl border shadow-2xl flex items-center gap-3 backdrop-blur-md max-w-md ${
            toast.type === 'success' 
              ? 'bg-emerald-950/90 border-emerald-800 text-emerald-200 shadow-emerald-950/40' 
              : toast.type === 'error'
              ? 'bg-red-950/90 border-red-800 text-red-200 shadow-red-950/40'
              : 'bg-zinc-900/95 border-zinc-800 text-zinc-200'
          }`}>
            <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${
              toast.type === 'success' ? 'bg-emerald-400 animate-pulse' : toast.type === 'error' ? 'bg-red-400' : 'bg-cyan-400 animate-pulse'
            }`} />
            <p className="text-xs font-semibold leading-normal font-sans pr-2">{toast.message}</p>
            <button 
              onClick={() => hideToast()}
              className="ml-auto text-zinc-500 hover:text-white text-base font-bold select-none cursor-pointer p-0.5"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {!isAuthenticated && (
        <LoginModal onLoginSuccess={loadApplicationData} />
      )}
    </div>
  );
}
