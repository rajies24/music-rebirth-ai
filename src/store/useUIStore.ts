import { create } from 'zustand';

interface ToastOptions {
  message: string;
  type: 'success' | 'info' | 'error';
}

interface UIState {
  toast: ToastOptions | null;
  activeTab: 'enhance' | 'srt' | 'master' | 'lyrics' | 'art';
  isUploading: boolean;
  isProcessingAction: boolean;
  showAdmin: boolean;
  
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  hideToast: () => void;
  setActiveTab: (tab: 'enhance' | 'srt' | 'master' | 'lyrics' | 'art') => void;
  setIsUploading: (uploading: boolean) => void;
  setIsProcessingAction: (processing: boolean) => void;
  setShowAdmin: (show: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  toast: null,
  activeTab: 'enhance',
  isUploading: false,
  isProcessingAction: false,
  showAdmin: false,

  showToast: (message, type = 'info') => {
    set({ toast: { message, type } });
    setTimeout(() => {
      set(state => state.toast?.message === message ? { toast: null } : state);
    }, 4500);
  },
  hideToast: () => set({ toast: null }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setIsUploading: (isUploading) => set({ isUploading }),
  setIsProcessingAction: (isProcessingAction) => set({ isProcessingAction }),
  setShowAdmin: (showAdmin) => set({ showAdmin }),
}));
