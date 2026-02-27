import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ThemeSettings {
  theme: 'light' | 'dark' | 'system'
  soundEnabled: boolean
  soundVolume: number
}

interface ThemeStore extends ThemeSettings {
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  toggleSound: () => void
  setVolume: (volume: number) => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: 'system',
      soundEnabled: true,
      soundVolume: 0.5,
      setTheme: (theme) => set({ theme }),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setVolume: (volume) => set({ soundVolume: volume })
    }),
    {
      name: 'forex-theme-storage'
    }
  )
)
