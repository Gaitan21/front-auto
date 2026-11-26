"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Car,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { getBrandsClient, getVehiclesByBrandClient, createVehicleClient, updateVehicleClient, deleteVehicleClient } from "@/lib/client-data-access";
import { slugify } from "@/lib/format";
import { isAdminRole } from "@/lib/backend-config";

export default function AdminVehiclesPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [brands, setBrands] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState({ brand_id: "", modele: "", motorisation: "", slug: "" });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/admin/vehicles");
    if (!loading && user && profile && !isAdminRole(profile.role)) router.push("/");
  }, [user, profile, loading, router]);

  useEffect(() => {
    if (!user || !isAdminRole(profile?.role)) return;
    loadBrands();
  }, [user, profile]);

  useEffect(() => {
    if (selectedBrand) {
      loadVehicles(selectedBrand);
    } else {
      setVehicles([]);
    }
  }, [selectedBrand]);

  async function loadBrands() {
    setLoadingData(true);
    const data = await getBrandsClient();
    setBrands(data);
    if (data.length > 0) {
      setSelectedBrand(data[0].id);
    }
    setLoadingData(false);
  }

  async function loadVehicles(brandId: string) {
    setLoadingData(true);
    const data = await getVehiclesByBrandClient(brandId);
    setVehicles(data);
    setLoadingData(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.brand_id || !formData.modele.trim() || !formData.motorisation.trim()) {
      toast.error("Tous les champs sont requis");
      return;
    }

    const slug = formData.slug.trim() || slugify(`${formData.modele}-${formData.motorisation}`);
    const payload = {
      brand_id: formData.brand_id,
      modele: formData.modele,
      motorisation: formData.motorisation,
      slug,
    };

    try {
      if (editing) {
        await updateVehicleClient(editing, payload);
        toast.success("Véhicule mis à jour");
        setEditing(null);
      } else {
        await createVehicleClient(payload);
        toast.success("Véhicule créé");
        setIsCreating(false);
      }
      setFormData({ brand_id: "", modele: "", motorisation: "", slug: "" });
      if (selectedBrand) loadVehicles(selectedBrand);
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer ce véhicule ?")) return;
    try {
      await deleteVehicleClient(id);
      toast.success("Véhicule supprimé");
      if (selectedBrand) loadVehicles(selectedBrand);
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  }

  function startEdit(vehicle: any) {
    setEditing(vehicle.id);
    setFormData({ 
      brand_id: vehicle.brand_id, 
      modele: vehicle.modele, 
      motorisation: vehicle.motorisation, 
      slug: vehicle.slug 
    });
    setIsCreating(false);
  }

  function startCreate() {
    setEditing(null);
    setFormData({ 
      brand_id: selectedBrand || "", 
      modele: "", 
      motorisation: "", 
      slug: "" 
    });
    setIsCreating(true);
  }

  function cancelEdit() {
    setEditing(null);
    setIsCreating(false);
    setFormData({ brand_id: "", modele: "", motorisation: "", slug: "" });
  }

  if (loading || !user) {
    return (
      <div className="container-app py-20">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement...
        </div>
      </div>
    );
  }

  if (!isAdminRole(profile?.role)) {
    return (
      <div className="container-app py-20">
        <div className="mx-auto max-w-md rounded-xl border border-border bg-white p-8 text-center">
          <p className="text-lg font-semibold">Accès restreint</p>
          <p className="mt-1 text-sm text-muted-foreground">Cette page est réservée aux administrateurs.</p>
        </div>
      </div>
    );
  }

  const selectedBrandData = brands.find(b => b.id === selectedBrand);

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/admin" className="hover:text-primary">Admin</Link>
        <span>/</span>
        <span className="text-foreground">Véhicules</span>
      </nav>

      <header className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="section-title">Gestion des véhicules</h1>
          <p className="mt-1 text-sm text-muted-foreground">Ajoutez, modifiez ou supprimez des modèles de véhicules.</p>
        </div>
        <button onClick={startCreate} className="btn-primary" disabled={!selectedBrand}>
          <Plus className="h-4 w-4" /> Nouveau véhicule
        </button>
      </header>

      {/* Sélecteur de marque */}
      <div className="mt-6">
        <label className="mb-2 block text-sm font-medium text-muted-foreground">Sélectionner une marque</label>
        <div className="flex flex-wrap gap-2">
          {brands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => setSelectedBrand(brand.id)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                selectedBrand === brand.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white hover:border-primary/40"
              }`}
            >
              {brand.nom}
            </button>
          ))}
        </div>
      </div>

      {/* Formulaire création/édition */}
      {(isCreating || editing) && (
        <div className="mt-6 rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold">
            {editing ? "Modifier le véhicule" : "Nouveau véhicule"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Marque</label>
              <select
                value={formData.brand_id}
                onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                className="input-base"
                required
              >
                <option value="">Sélectionner une marque</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>{brand.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Modèle</label>
              <input
                value={formData.modele}
                onChange={(e) => setFormData({ ...formData, modele: e.target.value })}
                placeholder="Ex: Clio"
                className="input-base"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Motorisation</label>
              <input
                value={formData.motorisation}
                onChange={(e) => setFormData({ ...formData, motorisation: e.target.value })}
                placeholder="Ex: 1.5 dCi"
                className="input-base"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Slug (URL)</label>
              <input
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
                placeholder="clio-15-dci"
                className="input-base"
              />
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" className="btn-primary">
                {editing ? "Mettre à jour" : "Créer"}
              </button>
              <button type="button" onClick={cancelEdit} className="rounded-lg border border-input px-4 py-2 text-sm font-medium hover:border-primary/40">
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des véhicules */}
      {selectedBrandData && (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white">
          <div className="border-b border-border bg-slate-50 px-4 py-3">
            <p className="text-sm font-semibold">Véhicules {selectedBrandData.nom} ({vehicles.length})</p>
          </div>
          {loadingData ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              <Loader2 className="mx-auto h-5 w-5 animate-spin" />
            </div>
          ) : vehicles.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Aucun véhicule pour cette marque.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-slate-50">
                <tr>
                  <th className="px-4 py-3 font-semibold">Modèle</th>
                  <th className="px-4 py-3 font-semibold">Motorisation</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Car className="h-4 w-4" />
                        </div>
                        <span className="font-medium">{vehicle.modele}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{vehicle.motorisation}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{vehicle.slug}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => startEdit(vehicle)}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-slate-100 hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(vehicle.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-rose-50 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
