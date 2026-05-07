'use client';
import { create } from 'zustand';
import { api, setAccessToken, getAccessToken } from './api';

export interface CurrentUser {
  id: string;
  email: string;
  fullName?: string | null;
  avatarUrl?: string | null;
  role: 'USER' | 'ADMIN';
  preferredLanguage?: string;
  emailVerifiedAt?: string | null;
}

interface AuthStore {
  user: CurrentUser | null;
  loading: boolean;
  hydrate: () => Promise<void>;
  setUser: (u: CurrentUser | null) => void;
  signIn: (identifier: string, password: string) => Promise<void>;
  signUp: (data: {
    email: string;
    phone?: string;
    password: string;
    passwordConfirm: string;
    fullName?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthStore>((set, get) => ({
  user: null,
  loading: true,

  async hydrate() {
    const token = getAccessToken();
    if (!token) {
      try {
        const refresh = await api.post('/auth/refresh', {});
        if (refresh.data?.accessToken) setAccessToken(refresh.data.accessToken);
      } catch {
        set({ user: null, loading: false });
        return;
      }
    }
    try {
      const me = await api.get('/users/me');
      set({ user: me.data, loading: false });
    } catch {
      setAccessToken(null);
      set({ user: null, loading: false });
    }
  },

  setUser(u) {
    set({ user: u });
  },

  async signIn(identifier, password) {
    const res = await api.post('/auth/login', { identifier, password });
    setAccessToken(res.data.accessToken);
    set({ user: res.data.user });
    await get().hydrate();
  },

  async signUp(data) {
    await api.post('/auth/register', data);
    await get().signIn(data.email, data.password);
  },

  async signOut() {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // ignore
    }
    setAccessToken(null);
    set({ user: null });
  },
}));
