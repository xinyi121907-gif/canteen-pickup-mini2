import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { adminLogin } from '@/api/admin';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  loginError: string | null;
  loading: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      isAuthenticated: false,
      loginError: null,
      loading: false,

      login: async (password: string) => {
        set({ loading: true, loginError: null });
        try {
          const data = await adminLogin(password);
          set({
            token: data.token,
            isAuthenticated: true,
            loading: false,
            loginError: null,
          });
          return true;
        } catch (err: any) {
          const msg =
            err?.response?.data?.message || err?.message || '登录失败，请重试';
          set({
            token: null,
            isAuthenticated: false,
            loading: false,
            loginError: msg,
          });
          return false;
        }
      },

      logout: () =>
        set({
          token: null,
          isAuthenticated: false,
          loginError: null,
          loading: false,
        }),

      clearError: () => set({ loginError: null }),
    }),
    {
      name: 'canteen-auth',
      partialize: (state) => ({
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
