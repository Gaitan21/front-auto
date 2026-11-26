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
  ArrowUp,
  ArrowDown,
  Tag,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { getCategoriesClient, createCategoryClient, updateCategoryClient, deleteCategoryClient } from "@/lib/client-data-access";
import { slugify } from "@/lib/format";
import { isAdminRole } from "@/lib/backend-config";

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nom: "", slug: "", ordre: 0 });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/admin/categories");
    if (!loading && user && profile && !isAdminRole(profile.role)) router.push("/");
  }, [user, profile, loading, router]);

  useEffect(() => {
    if (!user || !isAdminRole(profile?.role)) return;
    loadCategories();
  }, [user, profile]);

  async function loadCategories() {
    setLoadingData(true);
    const data = await getCategoriesClient();
    setCategories(data);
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
      ordre: formData.ordre || categories.length,
    };

    try {
      if (editing) {
        await updateCategoryClient(editing, payload);
        toast.success("Catégorie mise à jour");
        setEditing(null);
      } else {
        await createCategoryClient(payload);
        toast.success("Catégorie créée");
        setIsCreating(false);
      }
      setFormData({ nom: "", slug: "", ordre: 0 });
      loadCategories();
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette catégorie ?")) return;
    try {
      await deleteCategoryClient(id);
      toast.success("Catégorie supprimée");
      loadCategories();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  }

  function startEdit(cat: any) {
    setEditing(cat.id);
    setFormData({ nom: cat.nom, slug: cat.slug, ordre: cat.ordre || 0 });
    setIsCreating(false);
  }

  function startCreate() {
    setEditing(null);
    setFormData({ nom: "", slug: "", ordre: categories.length });
    setIsCreating(true);
  }

  function cancelEdit() {
    setEditing(null);
    setIsCreating(false);
    setFormData({ nom: "", slug: "", ordre: 0 });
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
        <span className="text-foreground">Catégories</span>
      </nav>

      <header className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="section-title">Gestion des catégories</h1>
          <p className="mt-1 text-sm text-muted-foreground">Ajoutez, modifiez ou supprimez des catégories de pièces.</p>
        </div>
        <button onClick={startCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Nouvelle catégorie
        </button>
      </header>

      {/* Formulaire création/édition */}
      {(isCreating || editing) && (
        <div className="mt-6 rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold">
            {editing ? "Modifier la catégorie" : "Nouvelle catégorie"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Nom</label>
              <input
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                placeholder="Ex: Moteur"
                className="input-base"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Slug (URL)</label>
              <input
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
                placeholder="moteur"
                className="input-base"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Ordre d'affichage</label>
              <input
                type="number"
                value={formData.ordre}
                onChange={(e) => setFormData({ ...formData, ordre: parseInt(e.target.value) || 0 })}
                className="input-base"
              />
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

      {/* Liste des catégories */}
      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white">
        {loadingData ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            <Loader2 className="mx-auto h-5 w-5 animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Aucune catégorie.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Slug</th>
                <th className="px-4 py-3 font-semibold">Ordre</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Tag className="h-4 w-4" />
                      </div>
                      <span className="font-medium">{cat.nom}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{cat.slug}</td>
                  <td className="px-4 py-3">{cat.ordre ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => startEdit(cat)}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-slate-100 hover:text-primary"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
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
