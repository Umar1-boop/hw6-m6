import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      login: (user) => set({
        token: user.token,
        user
      }),
      updateUser: (user) => set({
        token: user.token,
        user
      }),
      logout: () => set({
        token: null,
        user: null
      })
    }),
    {
      name: 'auth-storage'
    }
  )
)

export default useAuthStore
