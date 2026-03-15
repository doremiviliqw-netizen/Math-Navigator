import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from './lib/i18n';

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  aiChatOpen: boolean;
  toggleAiChat: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'ru',
      setLanguage: (lang) => set({ language: lang }),
      aiChatOpen: false,
      toggleAiChat: () => set((state) => ({ aiChatOpen: !state.aiChatOpen })),
    }),
    {
      name: 'mathkz-storage',
      partialize: (state) => ({ language: state.language }), // only persist language
    }
  )
);
