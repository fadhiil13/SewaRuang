import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User) => void
  setToken: (token: string) => void
  logout: () => void
  updateProfile: (data: Partial<User>) => void
  setLoading: (status: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: true }),
      
      setToken: (token) => {
        set({ token })
        // Sinkronisasi manual ke localStorage tambahan sesuai permintaan
        if (typeof window !== 'undefined') {
          localStorage.setItem('ws_token', token)
        }
      },
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false })
        if (typeof window !== 'undefined') {
          localStorage.removeItem('ws_token')
          // Hapus cookie
          document.cookie = 'ws_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
        }
      },

      updateProfile: (data) => set((state) => ({
        user: state.user ? { ...state.user, ...data } : null
      })),

      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'ws_auth', // Key localStorage untuk state ini
    }
  )
)