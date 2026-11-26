"use client";

import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ImagePlus,
  X,
  Loader2,
  Save,
  Upload,
  Car,
  ChevronDown,
  Tag,
  Check,
  Info,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";
import { getBrandsClient, getCategoriesClient, getVehiclesByBrandClient, getSellerByUserIdClient, getSellersClient } from "@/lib/client-data-access";
import { isSellerRole } from "@/lib/backend-config";
import { slugify } from "@/lib/format";;
import { Brand, Category, Vehicle } from "@/lib/types/database";

const MAX_PHOTOS = 8;

const conditions = [
  { value: "bon", label: "Bon état", desc: "Pièce en parfait état de fonctionnement" },
  { value: "correct", label: "Correct", desc: "Fonctionne, traces d'usage visibles" },
  { value: "pour_pieces", label: "Pour pièces", desc: "Défaut majeur, à réparer" },
] as const;

export default function NewListingPage() {
  const router = useRouter();
  const { user, profile, loading, refreshProfile } = useAuth();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [seller, setSeller] = useState<any | null>(null);

  const [selectedBrand, setSelectedBrand] = useState("");
  const [vehicleOptions, setVehicleOptions] = useState<Vehicle[]>([]);
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);

  const [form, setForm] = useState({
    titre: "",
    category_id: "",
    description: "",
    etat: "bon" as "bon" | "correct" | "pour_pieces",
    reference_oem: "",
    prix: "",
    prix_compare: "",
    stock: "1",
    ville: "",
    localisation: "",
    garantie_mois: "0",
  });

  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingDeps, setLoadingDeps] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/vendeur/annonces/nouvelle");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const userId = user.id;
    const userEmail = user.email?.toLowerCase();
    const role = profile?.role;

    async function loadListingDependencies() {
      setLoadingDeps(true);

      let supabaseSeller: any = null;
      try {
        const { data: sbRow } = await supabaseClient
          .from("sellers")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle();
        supabaseSeller = sbRow ?? null;

        if (!supabaseSeller && userEmail) {
          const { data: sbScan } = await supabaseClient.from("sellers").select("*").limit(100);
          const byEmail = (sbScan ?? []).find((s: any) =>
            (s.email ?? '').toLowerCase() === userEmail ||
            (s.contact_email ?? '').toLowerCase() === userEmail ||
            (s.user_email ?? '').toLowerCase() === userEmail
          );
          if (byEmail) supabaseSeller = byEmail;
        }
      } catch {}

      let springSeller: any = null;
      const hasSellerRole = isSellerRole(role);
      if (hasSellerRole) {
        try {
          springSeller = await getSellerByUserIdClient(userId);
        } catch {}
        if (!springSeller && userEmail) {
          try {
            const allSellers = (await getSellersClient()) ?? [];
            springSeller = allSellers.find((s: any) => {
              const sEmail = String(s.email ?? s.contactEmail ?? s.contact_email ?? s.userEmail ?? s.user_email ?? '').toLowerCase();
              const sUserId = String(s.userId ?? s.user_id ?? '');
              const sNom = String(s.nom ?? s.userNom ?? '').toLowerCase();
              const pNom = String(profile?.nom ?? '').toLowerCase();
              return (sEmail && sEmail === userEmail) || (sUserId && sUserId === userId) || (pNom && sNom && sNom === pNom);
            }) ?? null;
          } catch {}
        }
      }

      const finalSeller = springSeller ?? supabaseSeller ?? null;

      let springVehicles: Vehicle[] = [];
      try {
        const brandsData = await getBrandsClient();
        for (const b of brandsData) {
          const v = await getVehiclesByBrandClient(b.id);
          springVehicles.push(...(v || []));
        }
      } catch {}

      const [b, c] = await Promise.all([
        getBrandsClient(),
        getCategoriesClient(),
      ]);

      setBrands(b as Brand[]);
      setCategories(c as Category[]);
      setVehicles(springVehicles.length > 0 ? springVehicles : []);
      setSeller(finalSeller);
      setLoadingDeps(false);
    }

    void loadListingDependencies();
  }, [user, profile?.role, profile?.nom]);

  useEffect(() => {
    if (!selectedBrand) {
      setVehicleOptions([]);
      return;
    }
    setVehicleOptions(vehicles.filter((v) => v.brand_id === selectedBrand));
  }, [selectedBrand, vehicles]);

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !seller) return;
    const remaining = MAX_PHOTOS - photos.length;
    const toUpload = Array.from(files).slice(0, remaining);
    if (toUpload.length === 0) {
      toast.info(`Maximum ${MAX_PHOTOS} photos`);
      return;
    }
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const f of toUpload) {
        if (!f.type.startsWith("image/")) continue;
        const ext = f.name.split(".").pop();
        const path = `${seller.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabaseClient.storage.from("parts-photos").upload(path, f, { upsert: false });
        if (error) {
          toast.error(`Upload échoué : ${error.message}`);
          continue;
        }
        const { data } = supabaseClient.storage.from("parts-photos").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      setPhotos((p) => [...p, ...uploaded].slice(0, MAX_PHOTOS));
      if (uploaded.length) toast.success(`${uploaded.length} photo(s) ajoutée(s)`);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removePhoto(idx: number) {
    setPhotos((p) => p.filter((_, i) => i !== idx));
  }

  function toggleVehicle(id: string) {
    setSelectedVehicles((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user || !seller) {
      toast.error("Profil vendeur introuvable");
      return;
    }
    if (seller.statut !== "approved") {
      toast.error("Votre compte vendeur doit être validé pour publier");
      return;
    }
    if (photos.length === 0) {
      toast.error("Ajoutez au moins une photo");
      return;
    }
    if (!form.titre || !form.prix || !form.category_id) {
      toast.error("Titre, catégorie et prix sont obligatoires");
      return;
    }

    setSaving(true);
    const slug = `${slugify(form.titre)}-${Date.now().toString(36)}`;
    const { data, error } = await supabaseClient
      .from("parts")
      .insert({
        seller_id: seller.id,
        vehicle_ids: selectedVehicles,
        category_id: form.category_id,
        titre: form.titre,
        description: form.description || null,
        etat: form.etat,
        reference_oem: form.reference_oem || null,
        prix: Number(form.prix),
        prix_compare: form.prix_compare ? Number(form.prix_compare) : null,
        stock: Number(form.stock) || 1,
        photos,
        ville: form.ville || seller.ville || null,
        localisation: form.localisation || null,
        garantie_mois: Number(form.garantie_mois) || 0,
        slug,
        statut: "published",
      })
      .select()
      .single();

    setSaving(false);
    if (error) {
      toast.error(`Erreur : ${error.message}`);
      return;
    }
    toast.success("Annonce publiée !");
    router.push(`/piece/${data.id}`);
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

  if (loadingDeps) {
    return (
      <div className="container-app py-20">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" /> Préparation de l'espace de création...
        </div>
      </div>
    );
  }

  const hasSellerRole = isSellerRole(profile?.role);

  if (!seller && hasSellerRole) {
    return (
      <div className="container-app py-10">
        <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h1 className="text-base font-bold text-amber-900">Profil vendeur en cours de configuration</h1>
              <p className="mt-1 text-sm text-amber-800">
                Votre compte vendeur est activé mais le profil local n'a pas encore été créé. Retournez au dashboard pour finaliser la configuration.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href="/vendeur/dashboard" className="btn-primary inline-flex">
                  Aller au dashboard vendeur
                </Link>
                <button
                  onClick={() => {
                    void refreshProfile();
                    router.refresh();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-white px-3.5 py-2 text-sm font-medium shadow-sm hover:bg-slate-50"
                >
                  <RefreshCw className="h-4 w-4" /> Rafraîchir
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="container-app py-10">
        <div className="mx-auto max-w-md rounded-xl border border-border bg-white p-8 text-center">
          <Info className="mx-auto h-10 w-10 text-muted-foreground" />
          <h1 className="mt-3 text-lg font-semibold">Profil vendeur requis</h1>
          <p className="mt-1 text-sm text-muted-foreground">Vous devez d'abord créer un profil vendeur.</p>
          <Link href="/vendeur/dashboard" className="btn-primary mt-4 inline-flex">Créer mon profil vendeur</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/vendeur/dashboard" className="hover:text-primary">Espace vendeur</Link>
        <span>/</span>
        <span className="text-foreground">Nouvelle annonce</span>
      </nav>

      <header className="mt-4">
        <h1 className="section-title">Créer une annonce</h1>
        <p className="mt-1 text-sm text-muted-foreground">Renseignez les détails de la pièce, ajoutez jusqu'à {MAX_PHOTOS} photos.</p>
      </header>

      <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Photos */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-primary" /> Photos ({photos.length}/{MAX_PHOTOS})
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((p, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p} alt="" className="h-full w-full object-cover" />
                  {i === 0 && (
                    <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                      Principale
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-muted-foreground hover:border-primary/40 hover:text-primary">
                  {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                  <span className="text-xs font-medium">Ajouter</span>
                  <input type="file" accept="image/*" multiple onChange={onUpload} className="hidden" />
                </label>
              )}
            </div>
          </section>

          {/* Infos générales */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold flex items-center gap-2"><Tag className="h-5 w-5 text-primary" /> Informations</h2>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Titre *</span>
                <input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} placeholder="Ex: Moteur complet 1.6 HDi 110cv" className="input-base" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Catégorie *</span>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-base">
                  <option value="">Sélectionner...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nom}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Description</span>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Décrivez la pièce, son kilométrage d'origine, ses défauts éventuels..." className="input-base resize-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Référence OEM</span>
                <input value={form.reference_oem} onChange={(e) => setForm({ ...form, reference_oem: e.target.value })} placeholder="Ex: 8200123456" className="input-base" />
              </label>
            </div>
          </section>

          {/* Compatibilité véhicules */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold flex items-center gap-2"><Car className="h-5 w-5 text-primary" /> Compatibilité véhicules</h2>
            <p className="mt-1 text-xs text-muted-foreground">Sélectionnez les modèles compatibles avec cette pièce.</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Marque</span>
                <div className="relative">
                  <select value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)} className="input-base appearance-none pr-9">
                    <option value="">Toutes marques</option>
                    {brands.map((b) => <option key={b.id} value={b.id}>{b.nom}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </label>
            </div>
            {selectedBrand && (
              <div className="mt-3 max-h-60 overflow-y-auto rounded-lg border border-border p-2">
                {vehicleOptions.length === 0 ? (
                  <p className="p-3 text-center text-xs text-muted-foreground">Aucun modèle pour cette marque.</p>
                ) : (
                  <ul className="space-y-1">
                    {vehicleOptions.map((v) => (
                      <li key={v.id}>
                        <button
                          type="button"
                          onClick={() => toggleVehicle(v.id)}
                          className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                            selectedVehicles.includes(v.id) ? "bg-primary/10 text-primary" : "hover:bg-slate-100"
                          }`}
                        >
                          <span>
                            {v.modele} {v.motorisation && <span className="text-muted-foreground">· {v.motorisation}</span>}
                          </span>
                          {selectedVehicles.includes(v.id) && <Check className="h-4 w-4" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {selectedVehicles.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">{selectedVehicles.length} véhicule(s) sélectionné(s)</p>
            )}
          </section>
        </div>

        {/* Colonne droite : prix + état + submit */}
        <aside>
          <div className="space-y-4 rounded-xl border border-border bg-white p-5 lg:sticky lg:top-28">
            <h2 className="text-base font-semibold">Tarif & état</h2>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Prix (€) *</span>
                <input type="number" step="0.01" value={form.prix} onChange={(e) => setForm({ ...form, prix: e.target.value })} className="input-base" required />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Prix barré</span>
                <input type="number" step="0.01" value={form.prix_compare} onChange={(e) => setForm({ ...form, prix_compare: e.target.value })} className="input-base" />
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">Stock</span>
              <input type="number" min="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-base" />
            </label>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">État</span>
              <div className="space-y-1.5">
                {conditions.map((c) => (
                  <label key={c.value} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition-colors ${form.etat === c.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
                    <input type="radio" name="etat" value={c.value} checked={form.etat === c.value} onChange={() => setForm({ ...form, etat: c.value })} className="mt-0.5 h-4 w-4 accent-primary" />
                    <div>
                      <p className="text-sm font-semibold">{c.label}</p>
                      <p className="text-xs text-muted-foreground">{c.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">Garantie (mois)</span>
              <input type="number" min="0" value={form.garantie_mois} onChange={(e) => setForm({ ...form, garantie_mois: e.target.value })} className="input-base" />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Ville</span>
                <input value={form.ville} onChange={(e) => setForm({ ...form, ville: e.target.value })} placeholder="Lyon" className="input-base" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted-foreground">Localisation</span>
                <input value={form.localisation} onChange={(e) => setForm({ ...form, localisation: e.target.value })} placeholder="69" className="input-base" />
              </label>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Publier l'annonce
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
