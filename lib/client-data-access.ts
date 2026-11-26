import { Category, Brand, Vehicle, Part } from '@/lib/types/database';
import { getSpringBootProxyBaseUrl, getSpringBootDirectBaseUrl, getStoredAuthToken, getBackendMode } from '@/lib/backend-config';
import {
  EMPTY_SITE_SETTINGS,
  SiteSettings,
  mergeSettingsWithFallback,
} from '@/lib/config/site-settings';

let _corsFailed = false;

async function springBootRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredAuthToken();
  const authHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init.headers ?? {}),
  };

  const directBase = getSpringBootDirectBaseUrl();
  const proxyBase = getSpringBootProxyBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  let lastError: unknown = null;

  if (directBase && !_corsFailed) {
    try {
      const response = await fetch(`${directBase}${cleanPath}`, {
        ...init,
        headers: authHeaders,
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Spring Boot DIRECT API error ${response.status} on ${cleanPath}:`, errorText);
        throw new Error(`Spring Boot API error ${response.status}: ${errorText}`);
      }
      return response.json() as Promise<T>;
    } catch (e) {
      lastError = e;
      const msg = String((e as any)?.message ?? e ?? '');
      if (msg.includes('CORS') || msg.includes('Failed to fetch') || msg.includes('NetworkError') || typeof window === 'undefined') {
        console.warn(`[springBootRequest] Direct failed (${msg}), trying proxy...`);
        _corsFailed = true;
      } else {
        throw e;
      }
    }
  }

  try {
    const finalPath = cleanPath.startsWith('/api/') ? cleanPath : cleanPath;
    const response = await fetch(`${proxyBase}${finalPath}`, {
      ...init,
      headers: authHeaders,
    });
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Spring Boot PROXY API error ${response.status} on ${finalPath}:`, errorText);
      throw new Error(`Spring Boot API error ${response.status}: ${errorText}`);
    }
    return response.json() as Promise<T>;
  } catch (e) {
    if (lastError) {
      console.warn('[springBootRequest] Direct attempt error was:', lastError);
    }
    throw e;
  }
}

// ---------- Categories ----------
export async function getCategoriesClient(): Promise<Category[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Category[]>('/api/categories');
    } catch (err) {
      console.warn('Erreur lors du chargement des catégories:', err);
      return [];
    }
  }
  return [];
}

export async function createCategoryClient(dto: { nom: string; slug: string; ordre?: number }): Promise<Category | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Category>('/api/categories', {
        method: 'POST',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la création de la catégorie:', err);
      return null;
    }
  }
  return null;
}

export async function updateCategoryClient(id: string, dto: { nom?: string; slug?: string; ordre?: number }): Promise<Category | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Category>(`/api/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la catégorie:', err);
      return null;
    }
  }
  return null;
}

export async function deleteCategoryClient(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/categories/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression de la catégorie:', err);
      throw err;
    }
  }
}

// ---------- Brands ----------
export async function getBrandsClient(): Promise<Brand[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Brand[]>('/api/brands');
    } catch (err) {
      console.warn('Erreur lors du chargement des marques:', err);
      return [];
    }
  }
  return [];
}

export async function createBrandClient(dto: { nom: string; slug: string; populaire?: boolean }): Promise<Brand | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Brand>('/api/brands', {
        method: 'POST',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la création de la marque:', err);
      return null;
    }
  }
  return null;
}

export async function updateBrandClient(id: string, dto: { nom?: string; slug?: string; populaire?: boolean }): Promise<Brand | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Brand>(`/api/brands/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la marque:', err);
      return null;
    }
  }
  return null;
}

export async function deleteBrandClient(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/brands/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression de la marque:', err);
      throw err;
    }
  }
}

// ---------- Vehicles ----------
export async function getVehiclesByBrandClient(brandId: string): Promise<Vehicle[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Vehicle[]>(`/api/vehicles?brandId=${brandId}`);
    } catch (err) {
      console.warn('Erreur lors du chargement des véhicules:', err);
      return [];
    }
  }
  return [];
}

export async function createVehicleClient(dto: { brand_id: string; modele: string; motorisation: string; slug?: string }): Promise<Vehicle | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Vehicle>('/api/vehicles', {
        method: 'POST',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la création du véhicule:', err);
      return null;
    }
  }
  return null;
}

export async function updateVehicleClient(id: string, dto: { brand_id?: string; modele?: string; motorisation?: string; slug?: string }): Promise<Vehicle | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Vehicle>(`/api/vehicles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la mise à jour du véhicule:', err);
      return null;
    }
  }
  return null;
}

export async function deleteVehicleClient(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/vehicles/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression du véhicule:', err);
      throw err;
    }
  }
}

// ---------- Parts (Admin) ----------
export async function getPartsAdminClient(): Promise<Part[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Part[]>('/api/parts/admin');
    } catch (err) {
      console.warn('Erreur lors du chargement des pièces admin:', err);
      return [];
    }
  }
  return [];
}

export async function createPartClient(dto: Partial<Part>): Promise<Part | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Part>('/api/parts', {
        method: 'POST',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la création de la pièce:', err);
      return null;
    }
  }
  return null;
}

export async function updatePartClient(id: string, dto: Partial<Part>): Promise<Part | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Part>(`/api/parts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dto),
      });
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la pièce:', err);
      return null;
    }
  }
  return null;
}

export async function updatePartStatusClient(id: string, statut: string): Promise<Part | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Part>(`/api/parts/${id}/statut`, {
        method: 'PATCH',
        body: JSON.stringify({ statut }),
      });
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut de la pièce:', err);
      return null;
    }
  }
  return null;
}

export async function deletePartClient(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/parts/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression de la pièce:', err);
      throw err;
    }
  }
}

// ---------- Users (Admin) ----------
export async function getAllUsersClient(): Promise<any[]> {
  if (getBackendMode() === 'springboot') {
    return await springBootRequest<any[]>('/api/users');
  }
  return [];
}

// ---------- Sellers ----------
export async function getSellersClient(): Promise<any[]> {
  if (getBackendMode() === 'springboot') {
    return await springBootRequest<any[]>('/api/sellers');
  }
  return [];
}

export async function getPendingSellersClient(): Promise<any[]> {
  if (getBackendMode() === 'springboot') {
    return await springBootRequest<any[]>('/api/sellers/pending');
  }
  return [];
}

export async function approveSellerClient(id: string): Promise<any | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<any>(`/api/sellers/${id}/approve`, {
        method: 'PUT',
      });
    } catch (err) {
      console.error('Erreur lors de l\'approbation du vendeur:', err);
      return null;
    }
  }
  return null;
}

export async function getSellerByUserIdClient(userId: string): Promise<any | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<any | null>(`/api/sellers/user/${userId}`);
    } catch (err) {
      console.warn(`[getSellerByUserIdClient] Vendeur Spring Boot pour user='${userId}' non trouvé:`, err);
      return null;
    }
  }
  return null;
}

export async function getSiteSettingsClient(): Promise<SiteSettings> {
  try {
    const supabaseModule = await import('@/lib/supabase/client');
    const sb = supabaseModule.supabaseClient;
    const { data, error } = await sb.from('site_settings').select('*');
    if (error || !data) return EMPTY_SITE_SETTINGS;
    return mergeSettingsWithFallback(data, EMPTY_SITE_SETTINGS);
  } catch (e) {
    return EMPTY_SITE_SETTINGS;
  }
}
