import { create } from 'zustand';
import { Track, ProcessingHistoryItem, UserProfile, SystemMetric } from '../types';

interface AppState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  tracks: Track[];
  history: ProcessingHistoryItem[];
  metrics: SystemMetric;
  activeTrackId: string;
  setUser: (user: UserProfile | null) => void;
  setIsAuthenticated: (auth: boolean) => void;
  setTracks: (tracks: Track[]) => void;
  setHistory: (history: ProcessingHistoryItem[]) => void;
  setMetrics: (metrics: SystemMetric) => void;
  setActiveTrackId: (id: string) => void;
  loadApplicationData: () => Promise<void>;
  updateTrackCover: (id: string, url: string) => void;
  updateTrackLyrics: (id: string, lyrics: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  isAuthenticated: false,
  tracks: [],
  history: [],
  metrics: {
    activeUsers: 84,
    totalUploads: 1420,
    totalRemasters: 3950,
    processingServerStatus: "online",
    pendingJobsCount: 0,
    recentJobs: []
  },
  activeTrackId: '',
  setUser: (user) => set({ user }),
  setIsAuthenticated: (auth) => set({ isAuthenticated: auth }),
  setTracks: (tracks) => set({ tracks }),
  setHistory: (history) => set({ history }),
  setMetrics: (metrics) => set({ metrics }),
  setActiveTrackId: (id) => set({ activeTrackId: id }),
  updateTrackCover: (id, url) => set(state => ({
    tracks: state.tracks.map(t => t.id === id ? { ...t, coverUrl: url } : t)
  })),
  updateTrackLyrics: (id, lyrics) => set(state => ({
    tracks: state.tracks.map(t => t.id === id ? { ...t, lyrics } : t)
  })),
  loadApplicationData: async () => {
    try {
      const authRes = await fetch('/api/auth/me');
      if (!authRes.ok) {
        set({ isAuthenticated: false, user: null });
        return;
      }
      const userData = await authRes.json();

      const [tracksRes, historyRes, metricsRes] = await Promise.all([
        fetch('/api/tracks'),
        fetch('/api/history'),
        fetch('/api/metrics')
      ]);

      const [tracksData, historyData, metricsData] = await Promise.all([
        tracksRes.json(),
        historyRes.json(),
        metricsRes.json()
      ]);

      set((state) => ({
        user: userData,
        isAuthenticated: true,
        tracks: tracksData,
        history: historyData,
        metrics: metricsData,
        activeTrackId: state.activeTrackId || (tracksData.length > 0 ? tracksData[0].id : '')
      }));
    } catch (e) {
      console.error("Failed to fetch SaaS records:", e);
      set({ isAuthenticated: false });
    }
  }
}));
