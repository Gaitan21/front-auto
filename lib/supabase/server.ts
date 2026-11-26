import { createClient, SupabaseClient } from '@supabase/supabase-js';

function getEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

// Mock Supabase server client - Spring Boot is the primary backend
const createMockTable = () => ({
  select: () => ({} as any),
  insert: async () => ({ data: null, error: null }),
  update: async () => ({ data: null, error: null }),
  delete: async () => ({ data: null, error: null }),
  eq: () => ({} as any),
  order: () => ({} as any),
  limit: () => ({} as any),
  maybeSingle: async () => ({ data: null, error: null }),
});

const mockServerClient = {
  from: () => createMockTable(),
};

// Client serveur anonyme (lecture publique — RLS permet SELECT to anon/authenticated)
// Aucun appel à next/headers pour éviter l'erreur requestAsyncStorage
export function createServerClient(): SupabaseClient {
  return mockServerClient as any;
}

// Récupère l'utilisateur courant côté serveur via le token passé en header
// Si non disponible, retourne null (les pages protégées gèrent le redirect côté client)
export async function getCurrentUser() {
  return null;
}
