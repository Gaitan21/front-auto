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
  Star,
  StarOff,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { getBrandsClient, createBrandClient, updateBrandClient, deleteBrandClient } from "@/lib/client-data-access";
import { slugify } from "@/lib/format";
import { isAdminRole } from "@/lib/backend-config";

export default function AdminBrandsPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [brands, setBrands] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nom: "", slug: "", populaire: false });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/admin/brands");
    if (!loading && user && profile && !isAdminRole(profile.role)) router.push("/");
  }, [user, profile, loading, router]);

  useEffect(() => {
    if (!user || (profile?.role !== "admin" && profile?.role !== "ADMIN" && profile?.role !== "superadmin" && profile?.role !== "SUPER_ADMIN")) return;
    loadBrands();
  }, [user, profile]);

  async function loadBrands() {
    setLoadingData(true);
    const data = await getBrandsClient();
    setBrands(data);
    setLoadingData(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.nom.trim()) {
      toast.error("Le nom est requis");
      return;
    }

    const slug = formData.slug.trim() || slugify(formData.nom);
    const payload = {
      nom: formData.nom,
      slug,
      populaire: formData.populaire,
    };

    try {
      if (editing) {
        await updateBrandClient(editing, payload);
        toast.success("Marque mise à jour");
        setEditing(null);
      } else {
        await createBrandClient(payload);
        toast.success("Marque créée");
        setIsCreating(false);
      }
      setFormData({ nom: "", slug: "", populaire: false });
      loadBrands();
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette marque ?")) return;
    try {
      await deleteBrandClient(id);
      toast.success("Marque supprimée");
      loadBrands();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  }

  async function togglePopular(id: string, current: boolean) {
    try {
      await updateBrandClient(id, { populaire: !current });
      toast.success(current ? "Marque retirée des populaires" : "Marque ajoutée aux populaires");
      loadBrands();
    } catch (err) {
      toast.error("Erreur lors de la mise à jour");
    }
  }

  function startEdit(brand: any) {
    setEditing(brand.id);
    setFormData({ nom: brand.nom, slug: brand.slug, populaire: brand.populaire || false });
    setIsCreating(false);
  }

  function startCreate() {
    setEditing(null);
    setFormData({ nom: "", slug: "", populaire: false });
    setIsCreating(true);
  }

  function cancelEdit() {
    setEditing(null);
    setIsCreating(false);
    setFormData({ nom: "", slug: "", populaire: false });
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

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/admin" className="hover:text-primary">Admin</Link>
        <span>/</span>
        <span className="text-foreground">Marques</span>
      </nav>

      <header className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="section-title">Gestion des marques</h1>
          <p className="mt-1 text-sm text-muted-foreground">Ajoutez, modifiez ou supprimez des marques de véhicules.</p>
        </div>
        <button onClick={startCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Nouvelle marque
        </button>
      </header>

      {/* Formulaire création/édition */}
      {(isCreating || editing) && (
        <div className="mt-6 rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold">
            {editing ? "Modifier la marque" : "Nouvelle marque"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Nom</label>
              <input
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                placeholder="Ex: Renault"
                className="input-base"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Slug (URL)</label>
              <input
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
                placeholder="renault"
                className="input-base"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Marque populaire</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, populaire: !formData.populaire })}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                    formData.populaire 
                      ? "border-amber-300 bg-amber-50 text-amber-600" 
                      : "border-border bg-white text-muted-foreground"
                  }`}
                >
                  {formData.populaire ? <Star className="h-5 w-5 fill-current" /> : <StarOff className="h-5 w-5" />}
                </button>
                <span className="text-xs text-muted-foreground">
                  {formData.populaire ? "Affichée en avant" : "Non affichée en avant"}
                </span>
              </div>
            </div>
            <div className="sm:col-span-3 flex gap-2">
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

      {/* Liste des marques */}
      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white">
        {loadingData ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            <Loader2 className="mx-auto h-5 w-5 animate-spin" />
          </div>
        ) : brands.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Aucune marque.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Slug</th>
                <th className="px-4 py-3 font-semibold">Populaire</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {brands.map((brand) => (
                <tr key={brand.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{brand.nom}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{brand.slug}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePopular(brand.id, brand.populaire)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        brand.populaire 
                          ? "text-amber-500" 
                          : "text-muted-foreground hover:text-amber-500"
                      }`}
                    >
                      <Star className={`h-4 w-4 ${brand.populaire ? "fill-current" : ""}`} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => startEdit(brand)}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-slate-100 hover:text-primary"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(brand.id)}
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
    </div>
  );
}
