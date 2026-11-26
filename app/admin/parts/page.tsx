"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  Pencil,
  Trash2,
  Loader2,
  Package,
  Eye,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { getPartsAdminClient, updatePartStatusClient, deletePartClient, createPartClient } from "@/lib/client-data-access";
import { getCategoriesClient, getBrandsClient, getVehiclesByBrandClient } from "@/lib/client-data-access";
import { formatPrice } from "@/lib/format";
import { isAdminRole } from "@/lib/backend-config";

export default function AdminPartsPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [parts, setParts] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [filter, setFilter] = useState<"all" | "disponible" | "réservé" | "vendu">("all");
  const [isCreating, setIsCreating] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [sellers, setSellers] = useState<any[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    prix: "",
    etat: "bon état",
    categorie_id: "",
    vehicle_id: "",
    seller_id: "",
    photos: [] as string[],
    garantie: false,
    localisation: "",
  });

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/admin/parts");
    if (!loading && user && profile && !isAdminRole(profile.role)) router.push("/");
  }, [user, profile, loading, router]);

  useEffect(() => {
    if (!user || !isAdminRole(profile?.role)) return;
    loadParts();
    loadCategories();
    loadBrands();
    loadSellers();
  }, [user, profile]);

  useEffect(() => {
    if (selectedBrand) {
      loadVehicles(selectedBrand);
    } else {
      setVehicles([]);
    }
  }, [selectedBrand]);

  async function loadParts() {
    setLoadingData(true);
    const data = await getPartsAdminClient();
    setParts(data);
    setLoadingData(false);
  }

  async function loadCategories() {
    const data = await getCategoriesClient();
    setCategories(data);
  }

  async function loadBrands() {
    const data = await getBrandsClient();
    setBrands(data);
  }

  async function loadVehicles(brandId: string) {
    const data = await getVehiclesByBrandClient(brandId);
    setVehicles(data);
  }

  async function loadSellers() {
    const data = await getPartsAdminClient();
    const uniqueSellers = Array.from(new Set(data.map((p: any) => p.seller_id)));
    setSellers(uniqueSellers.map((id: string) => ({ id })));
  }

  async function handleUpdateStatus(id: string, newStatus: string) {
    try {
      await updatePartStatusClient(id, newStatus);
      toast.success("Statut mis à jour");
      loadParts();
    } catch (err) {
      toast.error("Erreur lors de la mise à jour du statut");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette pièce ? Cette action est irréversible.")) return;
    try {
      await deletePartClient(id);
      toast.success("Pièce supprimée");
      loadParts();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.titre.trim() || !formData.prix || !formData.categorie_id || !formData.vehicle_id || !formData.seller_id) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      await createPartClient({
        titre: formData.titre,
        description: formData.description,
        prix: parseFloat(formData.prix),
        etat: formData.etat as any,
        category_id: formData.categorie_id, // Remplacé categorie_id par category_id
        vehicle_ids: [formData.vehicle_id],  // Attention : le type attend un tableau vehicle_ids (ex: [formData.vehicle_id])
        seller_id: formData.seller_id,
        photos: formData.photos,
        //garantie: formData.garantie,
        localisation: formData.localisation,
        statut: "disponible" as any,
      });
      toast.success("Pièce créée avec succès");
      setIsCreating(false);
      setFormData({
        titre: "",
        description: "",
        prix: "",
        etat: "bon état",
        categorie_id: "",
        vehicle_id: "",
        seller_id: "",
        photos: [] as string[],
        garantie: false,
        localisation: "",
      });
      loadParts();
    } catch (err) {
      toast.error("Erreur lors de la création de la pièce");
    }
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
          <ShieldCheck className="mx-auto h-10 w-10 text-muted-foreground" />
          <h1 className="mt-3 text-lg font-semibold">Accès restreint</h1>
          <p className="mt-1 text-sm text-muted-foreground">Cette page est réservée aux administrateurs.</p>
        </div>
      </div>
    );
  }

  const filteredParts = parts.filter(p => filter === "all" || p.statut === filter);

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/admin" className="hover:text-primary">Admin</Link>
        <span>/</span>
        <span className="text-foreground">Pièces</span>
      </nav>

      <header className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gestion des Pièces</h1>
          <p className="text-sm text-muted-foreground">Modérez les annonces de pièces automobiles</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 text-sm rounded-lg border ${
              filter === "all" ? "bg-primary text-primary-foreground border-primary" : "bg-white border-border hover:border-primary/40"
            }`}
          >
            Toutes
          </button>
          <button
            onClick={() => setFilter("disponible")}
            className={`px-3 py-1.5 text-sm rounded-lg border ${
              filter === "disponible" ? "bg-primary text-primary-foreground border-primary" : "bg-white border-border hover:border-primary/40"
            }`}
          >
            Disponibles
          </button>
          <button
            onClick={() => setFilter("réservé")}
            className={`px-3 py-1.5 text-sm rounded-lg border ${
              filter === "réservé" ? "bg-primary text-primary-foreground border-primary" : "bg-white border-border hover:border-primary/40"
            }`}
          >
            Réservées
          </button>
          <button
            onClick={() => setFilter("vendu")}
            className={`px-3 py-1.5 text-sm rounded-lg border ${
              filter === "vendu" ? "bg-primary text-primary-foreground border-primary" : "bg-white border-border hover:border-primary/40"
            }`}
          >
            Vendues
          </button>
        </div>
      </header>

      {loadingData ? (
        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement des pièces...
        </div>
      ) : filteredParts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-border bg-white p-12 text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Aucune pièce trouvée</h3>
          <p className="mt-1 text-sm text-muted-foreground">Il n'y a aucune pièce à afficher pour le moment.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {filteredParts.map((part) => (
            <div
              key={part.id}
              className="rounded-xl border border-border bg-white p-4 hover:border-primary/40 transition-colors"
            >
              <div className="flex gap-4">
                {part.photos && part.photos.length > 0 ? (
                  <div className="h-24 w-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={part.photos[0]}
                      alt={part.titre}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-24 w-24 flex-shrink-0 rounded-lg bg-muted flex items-center justify-center">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{part.titre}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{part.description}</p>
                      <div className="mt-2 flex items-center gap-2 text-sm">
                        <span className="font-semibold text-primary">{formatPrice(part.prix)}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">{part.etat}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">{part.localisation}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={part.statut}
                        onChange={(e) => handleUpdateStatus(part.id, e.target.value)}
                        className="px-2 py-1 text-sm rounded-lg border border-border bg-white"
                      >
                        <option value="disponible">Disponible</option>
                        <option value="réservé">Réservé</option>
                        <option value="vendu">Vendu</option>
                      </select>
                      <button
                        onClick={() => window.open(`/pieces/${part.id}`, '_blank')}
                        className="p-2 rounded-lg border border-border hover:border-primary/40"
                        title="Voir l'annonce"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(part.id)}
                        className="p-2 rounded-lg border border-border hover:border-red-500/40 hover:text-red-500"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Vendeur ID: {part.seller_id}</span>
                    <span>•</span>
                    <span>Catégorie ID: {part.categorie_id}</span>
                    <span>•</span>
                    <span>Véhicule ID: {part.vehicle_id}</span>
                    <span>•</span>
                    <span>Garantie: {part.garantie ? "Oui" : "Non"}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
