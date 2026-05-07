import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
});

const ACCESS_TOKEN_KEY = 'mocco_access_token';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  else window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;

async function refreshToken(): Promise<string | null> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const res = await axios.post(
        `${API_URL}/auth/refresh`,
        {},
        { withCredentials: true },
      );
      const token = res.data?.accessToken as string | undefined;
      if (token) {
        setAccessToken(token);
        return token;
      }
      return null;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retried?: boolean };
    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      original.url &&
      !original.url.includes('/auth/')
    ) {
      original._retried = true;
      const token = await refreshToken();
      if (token) {
        original.headers?.set('Authorization', `Bearer ${token}`);
        return api.request(original);
      }
    }
    throw error;
  },
);

export type Title = {
  id: string;
  slug: string;
  title: string;
  description: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  trailerUrl?: string | null;
  hlsUrl?: string | null;
  releaseYear: number;
  country: string | null;
  rating: number;
  ageRating?: string | null;
  duration?: number | null;
  type: 'MOVIE' | 'SERIES';
  category: 'MOVIE' | 'SERIES' | 'ANIMATION' | 'ANIME' | 'DOCUMENTARY';
  isFeatured?: boolean;
  director?: string | null;
  cast?: string[];
  genres?: { genre: { id: string; slug: string; name: string } }[];
  seasons?: Season[];
  reviews?: Review[];
};

export type Season = {
  id: string;
  number: number;
  name: string | null;
  description: string | null;
  releaseYear: number | null;
  episodes: Episode[];
};

export type Episode = {
  id: string;
  number: number;
  name: string;
  description: string | null;
  duration: number | null;
  thumbnailUrl: string | null;
  introStart?: number | null;
  introEnd?: number | null;
};

export type Review = {
  id: string;
  rating: number;
  text: string;
  createdAt: string;
  user: { id: string; fullName: string | null; avatarUrl: string | null };
};

export type Plan = {
  id: string;
  code: 'MOVIES' | 'SERIES' | 'COMBO' | 'FAMILY';
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  features: string[];
  maxDevices: number;
  supports4k: boolean;
  supportsOffline: boolean;
  includesMovies: boolean;
  includesSeries: boolean;
  sortOrder: number;
};
