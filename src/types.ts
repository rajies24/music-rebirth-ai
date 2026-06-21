export interface Track {
  id: string;
  name: string;
  artist: string;
  duration: string; // e.g. "3:45"
  fileSize: string; // e.g. "12.4 MB"
  uploadedAt: string;
  originalUrl: string;
  processedUrl?: string;
  coverUrl?: string;
  lyrics?: string;
  bpm: number;
  key: string;
  originalBpm: number;
  originalKey: string;
  stems?: {
    vocals: string; // audio source or node config
    drums: string;
    bass: string;
    melody: string;
  };
}

export interface ProcessingHistoryItem {
  id: string;
  trackId: string;
  trackName: string;
  type: 'restoration' | 'stem-isolation' | 'genre-transform' | 'remix' | 'mastering';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  timestamp: string;
  settings: string;
}

export interface UserProfile {
  name: string;
  email: string;
  tier: 'free' | 'pro';
  credits: number; // e.g. out of 3 daily, or unlimited
  downloadsCount: number;
  uploadsCount: number;
}

export interface SystemMetric {
  activeUsers: number;
  totalUploads: number;
  totalRemasters: number;
  processingServerStatus: 'online' | 'busy' | 'offline';
  pendingJobsCount: number;
  recentJobs: ProcessingHistoryItem[];
}

export interface StyleConversionPreset {
  id: string;
  name: string;
  color: string;
  description: string;
  tags: string[];
}
