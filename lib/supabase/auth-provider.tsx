'use client';

import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import {
  getBackendMode,
  getStoredAuthToken,
  setStoredAuthToken,
  setStoredAuthUser,
  clearStoredAuthSession,
  normalizeRole,
  getSpringBootDirectBaseUrl,
  getSpringBootProxyBaseUrl,
} from '@/lib/backend-config';

interface User {
  id: string;
  email: string;
}

interface UserProfile {
  id: string;
  email?: string;
  role?: string;
  prenom?: string;
  nom?: string;
  telephone?: string;
}

interface AuthContextValue {
  supabase: any;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, metadata?: Record<string, unknown>) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

interface SpringBootAuthResponse {
  token: string;
  email: string;
  role?: string;
  nom?: string;
  id?: string;
  prenom?: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function springBootFetchWithFallback(path: string, init: RequestInit = {}): Promise<Response> {
  const directBase = getSpringBootDirectBaseUrl();
  const proxyBase = getSpringBootProxyBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  if (directBase) {
    try {
      const directRes = await fetch(`${directBase}${cleanPath}`, init);
      if (directRes.ok || directRes.status === 401 || directRes.status === 403) {
        return directRes;
      }
    } catch {
      // Fall-through vers proxy
    }
  }

  const finalPath = cleanPath.startsWith('/api/') ? cleanPath : cleanPath;
  return await fetch(`${proxyBase}${finalPath}`, init);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      const token = getStoredAuthToken();

      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await springBootFetchWithFallback('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          clearStoredAuthSession();
          setUser(null);
          setProfile(null);
        } else if (response.ok) {
          const userData = (await response.json()) as SpringBootAuthResponse;
          if (active) {
            const normalizedRole = normalizeRole(userData.role);
            const id = userData.id || 'sb';
            setUser({ id, email: userData.email });
            setProfile({
              id,
              email: userData.email,
              role: normalizedRole,
              nom: userData.nom,
              prenom: userData.prenom,
            });
            setStoredAuthUser({
              id,
              email: userData.email,
              role: userData.role,
              nom: userData.nom,
              prenom: userData.prenom,
            });
          }
        }
        // Tout autre statut (500, 404, réseau…): on laisse user/profile=null, PAS de fallback
      } catch {
        // Erreur réseau: PAS de fallback. On reste déconnecté.
      }

      if (active) setLoading(false);
    }

    initAuth();
    return () => { active = false; };
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      supabase: null,
      user,
      profile,
      loading,
      signIn: async (email, password) => {
        try {
          const response = await springBootFetchWithFallback('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          let data: SpringBootAuthResponse | null = null;
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            data = (await response.json()) as SpringBootAuthResponse;
          }

          if (!response.ok || !data?.token) {
            return { error: new Error('Identifiants invalides') };
          }

          setStoredAuthToken(data.token);
          setStoredAuthUser({
            id: data.id,
            email: data.email,
            role: data.role,
            nom: data.nom,
            prenom: data.prenom,
          });
          const normalizedRole = normalizeRole(data.role);
          const id = data.id || 'sb';
          setUser({ id, email: data.email });
          setProfile({
            id,
            email: data.email,
            role: normalizedRole ?? 'BUYER',
            nom: data.nom,
            prenom: data.prenom,
          });
          return { error: null };
        } catch (err) {
          return { error: err as Error };
        }
      },
      signUp: async (email, password, metadata) => {
        try {
          const response = await springBootFetchWithFallback('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              password,
              nom: metadata?.nom ? String(metadata.nom) : undefined,
              prenom: metadata?.prenom ? String(metadata.prenom) : undefined,
            }),
          });

          const data = (await response.json()) as SpringBootAuthResponse;
          if (!response.ok || !data?.token) {
            return { error: new Error('Inscription impossible') };
          }

          setStoredAuthToken(data.token);
          setStoredAuthUser({
            id: data.id,
            email: data.email,
            role: data.role,
            nom: data.nom,
            prenom: data.prenom,
          });
          const normalizedRole = normalizeRole(data.role);
          const id = data.id || 'sb';
          setUser({ id, email: data.email });
          setProfile({
            id,
            email: data.email,
            role: normalizedRole ?? 'BUYER',
            nom: data.nom,
            prenom: data.prenom,
          });
          return { error: null };
        } catch (err) {
          return { error: err as Error };
        }
      },
      signOut: async () => {
        clearStoredAuthSession();
        setUser(null);
        setProfile(null);
        router.push('/');
      },
      refreshProfile: async () => {
        if (!user?.id) return;
        const token = getStoredAuthToken();
        if (token) {
          try {
            const response = await springBootFetchWithFallback('/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              const userData = (await response.json()) as SpringBootAuthResponse;
              const normalizedRole = normalizeRole(userData.role);
              const id = userData.id || user.id;
              setProfile({
                id,
                email: userData.email,
                role: normalizedRole,
                nom: userData.nom,
                prenom: userData.prenom,
              });
              setStoredAuthUser({
                id,
                email: userData.email,
                role: userData.role,
                nom: userData.nom,
                prenom: userData.prenom,
              });
            } else if (response.status === 401) {
              clearStoredAuthSession();
              setUser(null);
              setProfile(null);
            }
          } catch {
            // On ne crée pas de fallback
          }
        }
      },
    }),
    [user, profile, loading, router],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
