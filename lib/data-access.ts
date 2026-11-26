import { createServerClient } from '@/lib/supabase/server';
import { Part, Brand, Vehicle, Category, Seller } from '@/lib/types/database';
import { formatPrice, formatCondition, garantieBadge, slugify } from '@/lib/format';
import { getBackendMode, getSpringBootProxyBaseUrl, getStoredAuthToken } from '@/lib/backend-config';
import {
  EMPTY_SITE_SETTINGS,
  SiteSettings,
  mergeSettingsWithFallback,
} from '@/lib/config/site-settings';

export { formatPrice, formatCondition, garantieBadge, slugify };

export type PartWithSeller = Part & {
  sellers: Pick<Seller, 'id' | 'nom_entreprise' | 'ville' | 'note_moyenne' | 'nb_avis'> | null;
};

export type PartDetail = Part & {
  sellers: Seller | null;
  categories: Pick<Category, 'id' | 'nom' | 'slug'> | null;
  vehicles: Pick<Vehicle, 'id' | 'modele' | 'motorisation' | 'slug'>[];
};

async function springBootRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = getSpringBootProxyBaseUrl();
  const token = getStoredAuthToken();
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Spring Boot API error ${response.status} on ${path}`);
  }

  return response.json() as Promise<T>;
}

// ---------- Brands ----------
export async function getBrands(): Promise<Brand[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Brand[]>('/api/brands');
    } catch (err) {
      console.warn('Erreur lors du chargement des marques:', err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('brands').select('*').order('populaire', { ascending: false }).order('nom');
  return (data ?? []) as Brand[];
}

export async function getPopularBrands(limit = 12): Promise<Brand[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Brand[]>(`/api/brands/popular?limit=${limit}`);
    } catch (err) {
      console.warn('Erreur lors du chargement des marques populaires:', err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('brands').select('*').eq('populaire', true).order('nom').limit(limit);
  return (data ?? []) as Brand[];
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Brand | null>(`/api/brands/slug/${slug}`);
    } catch (err) {
      console.warn(`Marque '${slug}' non trouvée:`, err);
      return null;
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('brands').select('*').eq('slug', slug).maybeSingle();
  return (data ?? null) as Brand | null;
}

// ---------- Vehicles ----------
export async function getVehiclesByBrand(brandId: string): Promise<Vehicle[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Vehicle[]>(`/api/vehicles/brand/${brandId}`);
    } catch (err) {
      console.warn(`Véhicules pour la marque '${brandId}' non trouvés:`, err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('vehicles').select('*').eq('brand_id', brandId).order('modele').order('motorisation');
  return (data ?? []) as Vehicle[];
}

// ---------- Categories ----------
export async function getCategories(): Promise<Category[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Category[]>('/api/categories');
    } catch (err) {
      console.warn('Erreur lors du chargement des catégories:', err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('categories').select('*').order('ordre');
  return (data ?? []) as Category[];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Category | null>(`/api/categories/slug/${slug}`);
    } catch (err) {
      console.warn(`Catégorie '${slug}' non trouvée:`, err);
      return null;
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('categories').select('*').eq('slug', slug).maybeSingle();
  return (data ?? null) as Category | null;
}

// ---------- Parts ----------
export async function getRecentParts(limit = 12): Promise<PartWithSeller[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<PartWithSeller[]>(`/api/parts/recent?limit=${limit}`);
    } catch (err) {
      console.warn('Erreur lors du chargement des pièces récentes:', err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb
    .from('parts')
    .select('*, sellers(id, nom_entreprise, ville, note_moyenne, nb_avis)')
    .eq('statut', 'published')
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as PartWithSeller[];
}

export async function getPartsByCategory(categoryId: string, limit = 24): Promise<PartWithSeller[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<PartWithSeller[]>(`/api/parts/category/${categoryId}?limit=${limit}`);
    } catch (err) {
      console.warn(`Erreur lors du chargement des pièces de la catégorie '${categoryId}':`, err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb
    .from('parts')
    .select('*, sellers(id, nom_entreprise, ville, note_moyenne, nb_avis)')
    .eq('category_id', categoryId)
    .eq('statut', 'published')
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as PartWithSeller[];
}

export async function getPartById(id: string): Promise<PartDetail | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<PartDetail | null>(`/api/parts/${id}`);
    } catch (err) {
      console.warn(`Pièce '${id}' non trouvée:`, err);
      return null;
    }
  }

  const sb = createServerClient();
  const { data } = await sb
    .from('parts')
    .select('*, sellers(*), categories(id, nom, slug)')
    .eq('id', id)
    .maybeSingle();
  if (!data) return null;
  const part = data as PartDetail;
  if (part.vehicle_ids && part.vehicle_ids.length > 0) {
    const { data: vData } = await sb
      .from('vehicles')
      .select('id, modele, motorisation, slug')
      .in('id', part.vehicle_ids);
    part.vehicles = (vData ?? []) as PartDetail['vehicles'];
  } else {
    part.vehicles = [];
  }
  return part;
}

export interface SearchFilters {
  q?: string;
  categoryId?: string;
  vehicleId?: string;
  etat?: string;
  ville?: string;
  prixMin?: number;
  prixMax?: number;
  garantiSeulement?: boolean;
  tri?: 'recent' | 'prix_asc' | 'prix_desc' | 'populaire';
  limit?: number;
  offset?: number;
}

export async function searchParts(filters: SearchFilters = {}): Promise<{ items: PartWithSeller[]; total: number }> {
  if (getBackendMode() === 'springboot') {
    try {
      const params = new URLSearchParams();
      if (filters.q) params.set('q', filters.q);
      if (filters.categoryId) params.set('categoryId', filters.categoryId);
      if (filters.vehicleId) params.set('vehicleId', filters.vehicleId);
      if (filters.etat) params.set('etat', filters.etat);
      if (filters.ville) params.set('ville', filters.ville);
      if (filters.prixMin !== undefined) params.set('prixMin', String(filters.prixMin));
      if (filters.prixMax !== undefined) params.set('prixMax', String(filters.prixMax));
      if (filters.garantiSeulement) params.set('garantiSeulement', 'true');
      if (filters.tri) params.set('tri', filters.tri);
      if (filters.limit !== undefined) params.set('limit', String(filters.limit));
      if (filters.offset !== undefined) params.set('offset', String(filters.offset));

      return await springBootRequest<{ items: PartWithSeller[]; total: number }>(`/api/parts/search?${params.toString()}`);
    } catch (err) {
      console.warn('Erreur lors de la recherche de pièces:', err);
      return { items: [], total: 0 };
    }
  }

  const sb = createServerClient();
  const limit = filters.limit ?? 24;
  const offset = filters.offset ?? 0;

  let query = sb
    .from('parts')
    .select('*, sellers(id, nom_entreprise, ville, note_moyenne, nb_avis)', { count: 'exact' })
    .eq('statut', 'published');

  if (filters.q) {
    query = query.or(`titre.ilike.%${filters.q}%,description.ilike.%${filters.q}%,reference_oem.ilike.%${filters.q}%`);
  }
  if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
  if (filters.vehicleId) query = query.contains('vehicle_ids', [filters.vehicleId]);
  if (filters.etat) query = query.eq('etat', filters.etat);
  if (filters.ville) query = query.ilike('ville', `%${filters.ville}%`);
  if (filters.prixMin !== undefined) query = query.gte('prix', filters.prixMin);
  if (filters.prixMax !== undefined) query = query.lte('prix', filters.prixMax);
  if (filters.garantiSeulement) query = query.gt('garantie_mois', 0);

  switch (filters.tri) {
    case 'prix_asc':
      query = query.order('prix', { ascending: true });
      break;
    case 'prix_desc':
      query = query.order('prix', { ascending: false });
      break;
    case 'populaire':
      query = query.order('vues', { ascending: false });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  query = query.range(offset, offset + limit - 1);

  const { data, count } = await query;
  return { items: (data ?? []) as PartWithSeller[], total: count ?? 0 };
}

// ---------- Sellers ----------
export async function getSellerById(id: string): Promise<Seller | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Seller | null>(`/api/sellers/${id}`);
    } catch (err) {
      console.warn(`Vendeur '${id}' non trouvé:`, err);
      return null;
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('sellers').select('*').eq('id', id).maybeSingle();
  return (data ?? null) as Seller | null;
}

export async function getSellerByUserId(userId: string): Promise<Seller | null> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Seller | null>(`/api/sellers/user/${userId}`);
    } catch (err) {
      console.warn(`Vendeur pour l'utilisateur '${userId}' non trouvé:`, err);
      return null;
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('sellers').select('*').eq('user_id', userId).maybeSingle();
  return (data ?? null) as Seller | null;
}

export async function getPartsBySeller(sellerId: string, limit = 24): Promise<Part[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Part[]>(`/api/sellers/${sellerId}/parts?limit=${limit}`);
    } catch (err) {
      console.warn(`Erreur lors du chargement des pièces du vendeur '${sellerId}':`, err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('parts').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }).limit(limit);
  return (data ?? []) as Part[];
}

// ---------- Admin ----------
export async function getPendingSellers(): Promise<Seller[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<Seller[]>('/api/sellers/pending');
    } catch (err) {
      console.warn('Erreur lors du chargement des vendeurs en attente:', err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('sellers').select('*').eq('statut', 'pending').order('created_at');
  return (data ?? []) as Seller[];
}

export async function getAllParts(limit = 100): Promise<PartWithSeller[]> {
  if (getBackendMode() === 'springboot') {
    try {
      return await springBootRequest<PartWithSeller[]>(`/api/parts/admin?limit=${limit}`);
    } catch (err) {
      console.warn('Erreur lors du chargement de toutes les pièces:', err);
      return [];
    }
  }

  const sb = createServerClient();
  const { data } = await sb.from('parts').select('*, sellers(id, nom_entreprise, ville)').order('created_at', { ascending: false }).limit(limit);
  return (data ?? []) as PartWithSeller[];
}

// ---------- CRUD Categories (Admin) ----------
export async function createCategory(dto: { nom: string; slug: string; ordre?: number }): Promise<Category | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('categories').insert(dto).select().single();
  if (error) throw error;
  return data as Category;
}

export async function updateCategory(id: string, dto: { nom?: string; slug?: string; ordre?: number }): Promise<Category | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('categories').update(dto).eq('id', id).select().single();
  if (error) throw error;
  return data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/categories/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression de la catégorie:', err);
      throw err;
    }
  } else {
    const sb = createServerClient();
    const { error } = await sb.from('categories').delete().eq('id', id);
    if (error) throw error;
  }
}

// ---------- CRUD Brands (Admin) ----------
export async function createBrand(dto: { nom: string; slug: string; populaire?: boolean }): Promise<Brand | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('brands').insert(dto).select().single();
  if (error) throw error;
  return data as Brand;
}

export async function updateBrand(id: string, dto: { nom?: string; slug?: string; populaire?: boolean }): Promise<Brand | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('brands').update(dto).eq('id', id).select().single();
  if (error) throw error;
  return data as Brand;
}

export async function deleteBrand(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/brands/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression de la marque:', err);
      throw err;
    }
  } else {
    const sb = createServerClient();
    const { error } = await sb.from('brands').delete().eq('id', id);
    if (error) throw error;
  }
}

// ---------- CRUD Vehicles (Admin) ----------
export async function createVehicle(dto: { brand_id: string; modele: string; motorisation: string; slug?: string }): Promise<Vehicle | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('vehicles').insert(dto).select().single();
  if (error) throw error;
  return data as Vehicle;
}

export async function updateVehicle(id: string, dto: { brand_id?: string; modele?: string; motorisation?: string; slug?: string }): Promise<Vehicle | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('vehicles').update(dto).eq('id', id).select().single();
  if (error) throw error;
  return data as Vehicle;
}

export async function deleteVehicle(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/vehicles/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression du véhicule:', err);
      throw err;
    }
  } else {
    const sb = createServerClient();
    const { error } = await sb.from('vehicles').delete().eq('id', id);
    if (error) throw error;
  }
}

// ---------- CRUD Parts (Seller) ----------
export async function createPart(dto: any): Promise<Part | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('parts').insert(dto).select().single();
  if (error) throw error;
  return data as Part;
}

export async function updatePart(id: string, dto: any): Promise<Part | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('parts').update(dto).eq('id', id).select().single();
  if (error) throw error;
  return data as Part;
}

export async function deletePart(id: string): Promise<void> {
  if (getBackendMode() === 'springboot') {
    try {
      await springBootRequest<void>(`/api/parts/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Erreur lors de la suppression de la pièce:', err);
      throw err;
    }
  } else {
    const sb = createServerClient();
    const { error } = await sb.from('parts').delete().eq('id', id);
    if (error) throw error;
  }
}

export async function updatePartStatus(id: string, statut: string): Promise<Part | null> {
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

  const sb = createServerClient();
  const { data, error } = await sb.from('parts').update({ statut }).eq('id', id).select().single();
  if (error) throw error;
  return data as Part;
}

// ---------- Site Settings ----------
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const sb = createServerClient();
    const { data, error } = await sb.from('site_settings').select('*');
    if (error || !data) {
      return EMPTY_SITE_SETTINGS;
    }
    return mergeSettingsWithFallback(data, EMPTY_SITE_SETTINGS);
  } catch (e) {
    return EMPTY_SITE_SETTINGS;
  }
}
