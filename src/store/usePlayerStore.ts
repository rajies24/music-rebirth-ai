import { create } from 'zustand';

interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  abMode: 'processed' | 'original';
  audioError: string | null;
  masteringPreset: string;
  bpm: number;
  musicalKey: string;
  keyShift: number;
  hissVolume: number;
  
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setIsMuted: (muted: boolean) => void;
  setAbMode: (mode: 'processed' | 'original') => void;
  setAudioError: (error: string | null) => void;
  setMasteringPreset: (preset: string) => void;
  setBpm: (bpm: number) => void;
  setMusicalKey: (key: string) => void;
  setKeyShift: (shift: number) => void;
  setHissVolume: (volume: number) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.85,
  isMuted: false,
  abMode: 'processed',
  audioError: null,
  masteringPreset: 'spotify',
  bpm: 120,
  musicalKey: 'Am',
  keyShift: 0,
  hissVolume: 0.0,

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setIsMuted: (isMuted) => set({ isMuted }),
  setAbMode: (abMode) => set({ abMode }),
  setAudioError: (audioError) => set({ audioError }),
  setMasteringPreset: (masteringPreset) => set({ masteringPreset }),
  setBpm: (bpm) => set({ bpm }),
  setMusicalKey: (musicalKey) => set({ musicalKey }),
  setKeyShift: (keyShift) => set({ keyShift }),
  setHissVolume: (hissVolume) => set({ hissVolume }),
}));
