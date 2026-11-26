export type BackendMode = 'supabase' | 'springboot';

export const AUTH_STORAGE_KEY = 'franky-auth-token';
export const AUTH_USER_STORAGE_KEY = 'franky-auth-user';

export function getBackendMode(): BackendMode {
  const configured = (process.env.NEXT_PUBLIC_BACKEND_TYPE ?? '').trim().toLowerCase();
  if (configured === 'springboot') return 'springboot';
  if (configured === 'supabase') return 'supabase';

  return process.env.NEXT_PUBLIC_SPRING_BOOT_API_URL ? 'springboot' : 'supabase';
}

export function normalizeRole(rawRole?: string | null): string {
  if (!rawRole) return 'buyer';
  const role = String(rawRole).trim();
  const clean = role.startsWith('ROLE_') ? role.slice(5) : role;
  return clean.toUpperCase();
}

export function isAdminRole(rawRole?: string | null): boolean {
  const r = normalizeRole(rawRole);
  return r === 'ADMIN' || r === 'SUPER_ADMIN';
}

export function isSellerRole(rawRole?: string | null): boolean {
  const r = normalizeRole(rawRole);
  return r === 'SELLER';
}

export function getSpringBootProxyBaseUrl(): string {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').trim();
  return baseUrl.replace(/\/$/, '') + '/api/proxy';
}

export function getSpringBootDirectBaseUrl(): string {
  const baseUrl = (process.env.NEXT_PUBLIC_SPRING_BOOT_API_URL ?? '').trim();
  return baseUrl.replace(/\/$/, '');
}

export function getStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(AUTH_STORAGE_KEY);
}

export function setStoredAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export function getStoredAuthUser(): unknown | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setStoredAuthUser(user: unknown): void {
  if (typeof window === 'undefined') return;
  if (user) {
    window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }
}

export function clearStoredAuthSession(): void {
  setStoredAuthToken(null);
  setStoredAuthUser(null);
}
