"use client";

import { useEffect, useState } from "react";

export const dynamic = 'force-dynamic';
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Package,
  Plus,
  TrendingUp,
  Wallet,
  Store,
  Loader2,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Trash2,
  ArrowUpRight,
  Tag,
  Car,
  Building2,
  AlertTriangle,
  RefreshCw,
  X as XIcon,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";
import { getCategoriesClient, getBrandsClient, getVehiclesByBrandClient, getSellerByUserIdClient, getSellersClient } from "@/lib/client-data-access";
import { isSellerRole, getStoredAuthToken, getSpringBootDirectBaseUrl, getSpringBootProxyBaseUrl } from "@/lib/backend-config";
import { formatPrice } from "@/lib/format";;
import { OnboardingSellerForm } from "@/components/seller/onboarding-form";

const TAB_LABELS: Record<string, string> = {
  dashboard: "Tableau de bord",
  annonces: "Mes annonces",
  categories: "Catégories",
  brands: "Marques",
  vehicles: "Véhicules",
};

const ORDER_STATUSES: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente", color: "bg-amber-100 text-amber-700 border-amber-200" },
  paid: { label: "Payée", color: "bg-blue-100 text-blue-700 border-blue-200" },
  preparing: { label: "En préparation", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  shipped: { label: "Expédiée", color: "bg-purple-100 text-purple-700 border-purple-200" },
  delivered: { label: "Livrée", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Annulée", color: "bg-red-100 text-red-700 border-red-200" },
  refunded: { label: "Remboursée", color: "bg-slate-100 text-slate-700 border-slate-200" },
};

export default function SellerDashboardPage() {
  const router = useRouter();
  const params = useSearchParams();
  const onboarding = params.get("onboarding") === "1";
  const { user, profile, loading, refreshProfile } = useAuth();
  const [tab, setTab] = useState<"dashboard" | "annonces" | "categories" | "brands" | "vehicles">("dashboard");

  const [seller, setSeller] = useState<any | null>(null);
  const [parts, setParts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [debugInfo, setDebugInfo] = useState<string[]>([]);

  // Admin CRUD states
  const [editing, setEditing] = useState<any>(null);
  const [showNew, setShowNew] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [savingForm, setSavingForm] = useState(false);

  useEffect(() => {
    if (!user) return;
    const userId = user.id;
    const userEmail = user.email?.toLowerCase();
    const role = profile?.role;

    async function loadSellerData() {
      setLoadingData(true);
      const logs: string[] = [];
      logs.push(`user.id=${userId}  user.email=${userEmail ?? '—'}  profile.role=${role ?? '—'}`);

      const hasSellerRole = isSellerRole(role);
      logs.push(`isSellerRole(profile.role)=${hasSellerRole}`);

      let springSeller: any = null;
      if (hasSellerRole) {
        try {
          springSeller = await getSellerByUserIdClient(userId);
          logs.push(`Spring getSellerByUserIdClient(${userId}) => ${springSeller ? 'OK id=' + (springSeller.id ?? '?') : 'null'}`);
        } catch (e: any) {
          logs.push(`Spring getSellerByUserIdClient FAILED: ${e?.message ?? String(e)}`);
        }

        if (!springSeller && userEmail) {
          try {
            const allSellers = (await getSellersClient()) ?? [];
            logs.push(`Spring GET /api/sellers => ${allSellers.length} entrées`);

            springSeller = allSellers.find((s: any) => {
              const sEmail = String(s.email ?? s.contactEmail ?? s.contact_email ?? s.userEmail ?? s.user_email ?? '').toLowerCase();
              const sUserId = String(s.userId ?? s.user_id ?? '');
              return (sEmail && sEmail === userEmail) || (sUserId && sUserId === String(userId));
            }) ?? null;
            if (springSeller) {
              logs.push(`Spring matched via liste: id=${springSeller.id} nomBoutique=${springSeller.nomBoutique ?? '?'}`);
            }
          } catch (e: any) {
            logs.push(`Spring liste vendeurs FAILED: ${e?.message ?? String(e)}`);
          }
        }
      }

      let supabaseSeller: any = null;
      try {
        const { data: sbRow } = await supabaseClient
          .from("sellers")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle();
        supabaseSeller = sbRow ?? null;
        logs.push(`Supabase sellers by user_id => ${supabaseSeller ? `OK (id=${supabaseSeller.id})` : 'null'}`);
      } catch (e: any) {
        logs.push(`Supabase sellers by user_id FAILED: ${e?.message ?? String(e)}`);
      }

      // Source de vérité: Spring d'abord, puis Supabase seulement si Spring n'a rien
      const finalSeller = springSeller ?? supabaseSeller ?? null;
      logs.push(`finalSeller => ${finalSeller ? `${finalSeller.id} / ${finalSeller.nomBoutique ?? finalSeller.nom_entreprise ?? '?'}` : 'null (AUCUN vendeur)'}`);

      setDebugInfo(logs);
      console.log('[Dashboard SELLER DEBUG]:\n - ' + logs.join('\n - '));
      setSeller(finalSeller);

      if (finalSeller) {
        const sellerId = finalSeller.id;
        try {
          const [partsRes, ordersRes, catsRes, brsRes] = await Promise.all([
            supabaseClient.from("parts").select("*").eq("seller_id", sellerId).order("created_at", { ascending: false }).catch(() => ({ data: [] })),
            supabaseClient
              .from("order_items")
              .select("*, orders(*), parts(id, titre, photos)")
              .eq("seller_id", sellerId)
              .order("created_at", { ascending: false })
              .limit(10)
              .catch(() => ({ data: [] })),
            getCategoriesClient().catch(() => []),
            getBrandsClient().catch(() => []),
          ]);
          setParts((partsRes as any)?.data ?? []);
          setOrders((ordersRes as any)?.data ?? []);
          setCategories(catsRes as any[] ?? []);
          setBrands(brsRes as any[] ?? []);
          if ((brsRes as any[] ?? []).length > 0) {
            setSelectedBrand((brsRes as any[])[0].id);
          }
        } catch (e) {
          console.warn('[Dashboard] Erreur chargement pièces/commandes:', e);
        }
      }

      setLoadingData(false);
    }

    void loadSellerData();
  }, [user, profile?.role, profile?.nom]);

  const stats = {
    totalParts: parts.length,
    totalOrders: orders.length,
    totalEarnings: orders
      .filter((o) => o?.orders?.statut === "paid" || o?.orders?.statut === "shipped" || o?.orders?.statut === "delivered")
      .reduce((sum, o) => sum + (o.prix_unitaire ?? 0) * (o.quantite ?? 0), 0),
    pendingOrders: orders.filter((o) => o?.orders?.statut === "pending" || o?.orders?.statut === "paid").length,
  };

  if (loading || !user) {
    return (
      <div className="container-app py-20">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement...
        </div>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="container-app py-20">
        <div className="flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Chargement de votre espace vendeur…</p>
          <div className="mt-6 max-w-2xl w-full">
            <details className="rounded-lg border border-border bg-white p-4 text-xs text-muted-foreground">
              <summary className="cursor-pointer font-medium text-foreground">Diagnostic en cours…</summary>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
{debugInfo.length === 0 ? '…' : debugInfo.join('\n')}
              </pre>
            </details>
          </div>
        </div>
      </div>
    );
  }

  const hasSellerRole = isSellerRole(profile?.role);

  // Cas où le rôle est SELLER Spring Boot mais 0 profil vendeur n'a été retourné par l'API
  if (!seller && hasSellerRole) {
    return (
      <div className="container-app py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h1 className="text-lg font-bold text-amber-900">Votre compte a le rôle vendeur</h1>
                <p className="mt-1 text-sm text-amber-800">
                  Cependant, l&apos;API Spring Boot n&apos;a retourné aucun profil vendeur pour votre compte.
                  Contactez un administrateur pour créer votre profil vendeur.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      void refreshProfile();
                      router.refresh();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-amber-800"
                  >
                    <RefreshCw className="h-4 w-4" /> Rafraîchir
                  </button>
                </div>
              </div>
            </div>
          </div>

          <details className="rounded-xl border border-border bg-white p-4 text-xs" open>
            <summary className="cursor-pointer text-sm font-semibold">Informations de diagnostic</summary>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-muted-foreground">
{debugInfo.length === 0 ? '(pas de données)' : debugInfo.join('\n')}
            </pre>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-3">
              <InfoCell label="user.id" value={user.id} />
              <InfoCell label="user.email" value={user.email ?? '—'} />
              <InfoCell label="profile.role" value={profile?.role ?? '—'} />
              <InfoCell label="Direct API" value={getSpringBootDirectBaseUrl() || '(proxy seulement)'} />
              <InfoCell label="Token" value={getStoredAuthToken() ? 'OK' : 'ABSENT'} />
            </div>
          </details>
        </div>
      </div>
    );
  }

  // Cas: pas du tout vendeur => onboarding form
  if (!seller) {
    return <OnboardingSellerForm userId={user.id} email={user.email ?? ""} onCreated={() => router.push("/vendeur/dashboard")} />;
  }

  const sellerName = seller.nomBoutique ?? seller.nom_entreprise ?? seller.nom ?? seller.nomBoutique ?? 'Votre boutique';
  const sellerStatus = seller.statut ?? seller.approuve ?? (seller.approuved === true ? 'approved' : 'pending');

  // Rendu du dashboard complet (tab bar + stats + contents)
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header bar */}
      <div className="border-b border-border bg-white">
        <div className="container-app flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{sellerName}</h1>
              <div className="mt-0.5 flex items-center gap-2">
                {sellerStatus === 'approved' || sellerStatus === true ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Approuvé
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                    <Clock className="h-3 w-3" /> En attente de validation
                  </span>
                )}
                {typeof seller.note_moyenne === 'number' || typeof seller.noteMoyenne === 'number' ? (
                  <span className="text-xs text-muted-foreground">
                    ⭐ {seller.noteMoyenne ?? seller.note_moyenne ?? 0} ({seller.nbAvis ?? seller.nb_avis ?? 0} avis)
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <Link href="/vendeur/annonces/nouvelle" className="btn-primary inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> Créer une annonce
          </Link>
        </div>

        {/* Tabs */}
        <div className="container-app flex overflow-x-auto border-t border-border/70 text-sm scrollbar-hide">
          {(Object.keys(TAB_LABELS) as Array<keyof typeof TAB_LABELS>).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as any)}
              className={`relative whitespace-nowrap px-4 py-3 font-medium transition-colors ${
                tab === t ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {TAB_LABELS[t]}
              {tab === t && <span className="absolute inset-x-3 -bottom-px h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>
      </div>

      <div className="container-app py-6">
        {tab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatCard icon={Package} label="Annonces publiées" value={String(stats.totalParts)} color="bg-blue-50 text-blue-600" />
              <StatCard icon={Clock} label="Commandes à traiter" value={String(stats.pendingOrders)} color="bg-amber-50 text-amber-600" />
              <StatCard icon={TrendingUp} label="Commandes totales" value={String(stats.totalOrders)} color="bg-emerald-50 text-emerald-600" />
              <StatCard icon={Wallet} label="Chiffre d'affaires" value={formatPrice(stats.totalEarnings)} color="bg-primary/10 text-primary" />
            </div>

            {/* 2 col : orders + dernières pièces */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold flex items-center gap-2"><Clock className="h-4 w-4 text-primary"/> Dernières commandes</h2>
                  {orders.length > 0 && (
                    <span className="text-xs text-muted-foreground">10 dernières</span>
                  )}
                </div>

                {orders.length === 0 ? (
                  <EmptyState icon={Clock} title="Aucune commande pour le moment" desc="Les commandes passeront ici dès qu&apos;un client achète une de vos pièces." />
                ) : (
                  <ul className="mt-5 space-y-3">
                    {orders.map((o) => {
                      const st = ORDER_STATUSES[o?.orders?.statut ?? 'pending'] ?? ORDER_STATUSES.pending;
                      return (
                        <li key={o.id} className="flex items-center gap-3 rounded-xl border border-border/60 p-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-border/60">
                            {o.parts?.photos?.[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={o.parts.photos[0]} alt="" className="h-full w-full object-cover"/>
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-300"><Package className="h-5 w-5"/></div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{o.parts?.titre ?? `Pièce #${o.part_id}`}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Commande #{o.order_id?.slice(0, 8)} · Qty {o.quantite} · {formatPrice((o.prix_unitaire ?? 0) * (o.quantite ?? 0))}
                            </p>
                          </div>
                          <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium ${st.color}`}>{st.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold flex items-center gap-2"><Package className="h-4 w-4 text-primary"/> Mes annonces ({parts.length})</h2>
                  <Link href="/vendeur/annonces/nouvelle" className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
                    Nouvelle <ArrowUpRight className="h-3 w-3"/>
                  </Link>
                </div>
                {parts.length === 0 ? (
                  <EmptyState icon={Package} title="Aucune pièce pour le moment" desc="Publiez votre première pièce pour commencer à vendre."/>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {parts.slice(0, 6).map((p) => (
                      <li key={p.id} className="flex items-center gap-3 rounded-xl border border-border/60 p-2.5">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-border/60">
                          {p.photos?.[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.photos[0]} alt="" className="h-full w-full object-cover"/>
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-300"><Package className="h-5 w-5"/></div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{p.titre}</p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{formatPrice(p.prix)}</span>
                            <span className="text-slate-300">·</span>
                            <Eye className="h-3 w-3"/> {p.vues ?? 0}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "annonces" && (
          <div className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Gestion des annonces ({parts.length})</h2>
              <Link href="/vendeur/annonces/nouvelle" className="btn-primary inline-flex items-center gap-2">
                <Plus className="h-4 w-4"/> Nouvelle annonce
              </Link>
            </div>
            {parts.length === 0 ? (
              <EmptyState icon={Package} title="Aucune pièce publiée" desc="Cliquez sur Nouvelle annonce pour lister votre première pièce." />
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Pièce</th>
                      <th className="px-3 py-2 font-medium">Prix</th>
                      <th className="px-3 py-2 font-medium">Stock</th>
                      <th className="px-3 py-2 font-medium">Vues</th>
                      <th className="px-3 py-2 font-medium">Statut</th>
                      <th className="px-3 py-2 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parts.map((p) => (
                      <tr key={p.id} className="border-b border-border/60 align-middle last:border-0">
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-border/60">
                              {p.photos?.[0] ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={p.photos[0]} alt="" className="h-full w-full object-cover"/>
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{p.titre}</p>
                              <p className="text-xs text-muted-foreground truncate">{p.reference_oem ?? '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-semibold">{formatPrice(p.prix)}</td>
                        <td className="px-3 py-3 text-muted-foreground">{p.stock ?? 1}</td>
                        <td className="px-3 py-3 text-muted-foreground">{p.vues ?? 0}</td>
                        <td className="px-3 py-3">
                          {p.statut === 'published' || p.statut === 'disponible' ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"><CheckCircle2 className="h-3 w-3"/> Publiée</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">{p.statut ?? '—'}</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-slate-50"
                              onClick={() => toast.message("Édition à venir")}
                              title="Modifier"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-destructive hover:bg-red-50"
                              onClick={async () => {
                                try {
                                  const { error } = await supabaseClient.from("parts").delete().eq("id", p.id);
                                  if (error) throw error;
                                  setParts((arr) => arr.filter((x) => x.id !== p.id));
                                  toast.success("Annonce supprimée");
                                } catch (e: any) {
                                  toast.error(e?.message ?? "Erreur suppression");
                                }
                              }}
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "categories" && (
          <AdminPanel
            title="Gestion des catégories"
            subtitle="Liste des catégories de pièces retournées par l&apos;API."
            items={categories}
            icon={Tag}
            columns={[
              { key: "nom", label: "Nom" },
              { key: "slug", label: "Slug" },
              { key: "ordre", label: "Ordre" },
            ]}
            resourceKey="categories"
            editing={editing}
            setEditing={setEditing}
            showNew={showNew === "categories"}
            setShowNew={(v) => setShowNew(v ? "categories" : null)}
            form={form}
            setForm={setForm}
            savingForm={savingForm}
            setSavingForm={setSavingForm}
            apiCreate={async (dto) => {
              const { createCategoryClient } = await import("@/lib/client-data-access");
              return createCategoryClient(dto);
            }}
            apiUpdate={async (id, dto) => {
              const { updateCategoryClient } = await import("@/lib/client-data-access");
              return updateCategoryClient(id, dto);
            }}
            apiDelete={async (id) => {
              const { deleteCategoryClient } = await import("@/lib/client-data-access");
              await deleteCategoryClient(id);
            }}
            onRefresh={async () => setCategories((await getCategoriesClient()) ?? [])}
            defaults={{ nom: "", slug: "", ordre: (categories.length + 1) }}
          />
        )}

        {tab === "brands" && (
          <AdminPanel
            title="Gestion des marques"
            subtitle="Liste des marques automobiles."
            items={brands}
            icon={Building2}
            columns={[
              { key: "nom", label: "Nom" },
              { key: "slug", label: "Slug" },
              { key: "pays", label: "Pays" },
              { key: "populaire", label: "Populaire", render: (v: any) => v ? "Oui" : "Non" },
            ]}
            resourceKey="brands"
            editing={editing}
            setEditing={setEditing}
            showNew={showNew === "brands"}
            setShowNew={(v) => setShowNew(v ? "brands" : null)}
            form={form}
            setForm={setForm}
            savingForm={savingForm}
            setSavingForm={setSavingForm}
            apiCreate={async (dto) => {
              const { createBrandClient } = await import("@/lib/client-data-access");
              return createBrandClient(dto);
            }}
            apiUpdate={async (id, dto) => {
              const { updateBrandClient } = await import("@/lib/client-data-access");
              return updateBrandClient(id, dto);
            }}
            apiDelete={async (id) => {
              const { deleteBrandClient } = await import("@/lib/client-data-access");
              await deleteBrandClient(id);
            }}
            onRefresh={async () => setBrands((await getBrandsClient()) ?? [])}
            defaults={{ nom: "", slug: "", pays: "", populaire: false }}
          />
        )}

        {tab === "vehicles" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold inline-flex items-center gap-2"><Car className="h-4 w-4 text-primary"/> Véhicules compatibles</h2>
                  <p className="text-sm text-muted-foreground">Sélectionnez une marque pour voir les modèles associés.</p>
                </div>
                <div className="sm:w-64 w-full">
                  <select
                    value={selectedBrand ?? ''}
                    onChange={(e) => setSelectedBrand(e.target.value || null)}
                    className="w-full h-10 rounded-lg border border-input bg-white px-3 text-sm"
                  >
                    <option value="">— Choisissez une marque —</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.nom}</option>
                    ))}
                  </select>
                </div>
              </div>

              <VehiclesTable
                brandId={selectedBrand}
                key={selectedBrand ?? 'all'}
                onVehiclesChange={setVehicles}
                vehicles={vehicles}
                brands={brands}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --------- Admin Panel générique ---------
interface Column {
  key: string;
  label: string;
  render?: (value: any, row: any) => React.ReactNode;
}
interface AdminPanelProps {
  title: string;
  subtitle: string;
  items: any[];
  icon: React.ElementType;
  columns: Column[];
  resourceKey: string;
  editing: any;
  setEditing: (v: any) => void;
  showNew: boolean;
  setShowNew: (v: boolean) => void;
  form: Record<string, any>;
  setForm: (v: Record<string, any>) => void;
  savingForm: boolean;
  setSavingForm: (v: boolean) => void;
  apiCreate: (dto: any) => Promise<any | null>;
  apiUpdate: (id: string, dto: any) => Promise<any | null>;
  apiDelete: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  defaults: Record<string, any>;
}

function AdminPanel(props: AdminPanelProps) {
  const {
    title, subtitle, items, icon: Icon, columns,
    editing, setEditing, showNew, setShowNew,
    form, setForm, savingForm, setSavingForm,
    apiCreate, apiUpdate, apiDelete, onRefresh, defaults,
  } = props;

  const openNew = () => {
    setEditing(null);
    setForm({ ...defaults });
    setShowNew(true);
  };
  const openEdit = (row: any) => {
    setShowNew(false);
    const dto: Record<string, any> = {};
    columns.forEach((c) => (dto[c.key] = row[c.key] ?? defaults[c.key] ?? ""));
    setEditing({ id: row.id, data: dto });
    setForm(dto);
  };
  const closeForm = () => { setEditing(null); setShowNew(false); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingForm(true);
    try {
      if (editing) {
        const dto = editing.data ? { ...editing.data, ...form } : { ...form };
        const r = await apiUpdate(editing.id, dto);
        if (r) toast.success("Mis à jour");
        else toast.error("Échec mise à jour");
      } else {
        const r = await apiCreate(form);
        if (r) toast.success("Créé avec succès");
        else toast.error("Échec création");
      }
      closeForm();
      await onRefresh();
    } catch (err: any) {
      toast.error(err?.message ?? "Erreur");
    } finally {
      setSavingForm(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold inline-flex items-center gap-2"><Icon className="h-4 w-4 text-primary"/> {title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <button onClick={openNew} className="btn-primary inline-flex items-center gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Nouveau
        </button>
      </div>

      {(showNew || editing) && (
        <div className="mt-5 rounded-xl border border-border bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">{editing ? "Modifier" : "Créer"}</h3>
            <button onClick={closeForm} className="text-muted-foreground hover:text-foreground"><XIcon className="h-4 w-4"/></button>
          </div>
          <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
            {columns.filter((c) => c.key !== 'id').map((c) => (
              <div key={c.key}>
                <label className="text-xs font-medium text-muted-foreground">{c.label}</label>
                {typeof defaults[c.key] === 'boolean' ? (
                  <select
                    className="mt-1 w-full h-10 rounded-lg border border-input bg-white px-3 text-sm"
                    value={form[c.key] === true ? 'true' : 'false'}
                    onChange={(e) => setForm({ ...form, [c.key]: e.target.value === 'true' })}
                  >
                    <option value="false">Non</option>
                    <option value="true">Oui</option>
                  </select>
                ) : (
                  <input
                    className="mt-1 w-full h-10 rounded-lg border border-input bg-white px-3 text-sm"
                    value={form[c.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [c.key]: e.target.value })}
                    required
                  />
                )}
              </div>
            ))}
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={closeForm} className="btn-outline">Annuler</button>
              <button type="submit" disabled={savingForm} className="btn-primary inline-flex items-center gap-2">
                {savingForm && <Loader2 className="h-4 w-4 animate-spin"/>}
                {savingForm ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState icon={Icon} title={`Aucune donnée ${title.toLowerCase()}`} desc="Les données créées via l&apos;apparaitront ici automatiquement."/>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                {columns.map((c) => (
                  <th key={c.key} className="px-3 py-2 font-medium">{c.label}</th>
                ))}
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id} className="border-b border-border/60 align-middle last:border-0">
                  {columns.map((c) => (
                    <td key={c.key} className="px-3 py-3">
                      {c.render ? c.render(row[c.key], row) : (String(row[c.key] ?? "—"))}
                    </td>
                  ))}
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button onClick={() => openEdit(row)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-slate-50" title="Modifier">
                        <Pencil className="h-4 w-4"/>
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await apiDelete(row.id);
                            toast.success("Supprimé");
                            await onRefresh();
                          } catch (e: any) { toast.error(e?.message ?? "Erreur"); }
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-destructive hover:bg-red-50" title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4"/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// --------- Vehicles subtable ---------
function VehiclesTable({ brandId, onVehiclesChange, vehicles, brands }: any) {
  const [rows, setRows] = useState<any[]>(vehicles);
  const [loading, setLoading] = useState(false);
  const [editingV, setEditingV] = useState<any>(null);
  const [newV, setNewV] = useState<Record<string, any>>({ modele: "", motorisation: "", annee_debut: "", annee_fin: "", slug: "" });
  const [savingV, setSavingV] = useState(false);

  useEffect(() => {
    let active = true;
    if (!brandId) { setRows([]); return; }
    void (async () => {
      setLoading(true);
      try {
        const res = await getVehiclesByBrandClient(brandId);
        if (active) { setRows(res ?? []); onVehiclesChange(res ?? []); }
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId]);

  if (!brandId) {
    return <p className="mt-5 text-sm text-muted-foreground">Veuillez sélectionner une marque.</p>;
  }

  const submitV = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingV(true);
    try {
      const dto = { ...newV, brand_id: brandId, slug: newV.slug || (newV.modele ? (newV.modele).toLowerCase().replace(/\s+/g, '-') : '') };
      const { createVehicleClient, updateVehicleClient } = await import("@/lib/client-data-access");
      if (editingV) {
        const r = await updateVehicleClient(editingV.id, dto);
        if (r) toast.success("Modèle mis à jour"); else toast.error("Échec");
      } else {
        const r = await createVehicleClient(dto);
        if (r) toast.success("Modèle créé"); else toast.error("Échec");
      }
      setEditingV(null);
      setNewV({ modele: "", motorisation: "", annee_debut: "", annee_fin: "", slug: "" });
      const res = await getVehiclesByBrandClient(brandId);
      setRows(res ?? []);
      onVehiclesChange(res ?? []);
    } catch (e: any) { toast.error(e?.message ?? "Erreur");
    } finally { setSavingV(false); }
  };

  return (
    <div className="mt-5 space-y-4">
      <details className="rounded-xl border border-border bg-slate-50 p-4" open={!!editingV}>
        <summary className="cursor-pointer text-sm font-semibold">{editingV ? "Modifier un modèle" : "Ajouter un modèle"}</summary>
        <form onSubmit={submitV} className="mt-4 grid gap-3 sm:grid-cols-5">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Modèle *</label>
            <input className="mt-1 w-full h-10 rounded-lg border border-input bg-white px-3 text-sm" required
              value={newV.modele} onChange={(e) => setNewV({ ...newV, modele: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}/>
          </div>
          <div className="sm:col-span-1">
            <label className="text-xs font-medium text-muted-foreground">Motorisation</label>
            <input className="mt-1 w-full h-10 rounded-lg border border-input bg-white px-3 text-sm"
              value={newV.motorisation} onChange={(e) => setNewV({ ...newV, motorisation: e.target.value })}/>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Année début</label>
            <input type="number" className="mt-1 w-full h-10 rounded-lg border border-input bg-white px-3 text-sm"
              value={newV.annee_debut} onChange={(e) => setNewV({ ...newV, annee_debut: e.target.value ? Number(e.target.value) : null })}/>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Année fin</label>
            <input type="number" className="mt-1 w-full h-10 rounded-lg border border-input bg-white px-3 text-sm"
              value={newV.annee_fin} onChange={(e) => setNewV({ ...newV, annee_fin: e.target.value ? Number(e.target.value) : null })}/>
          </div>
          <div className="sm:col-span-5 flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => { setEditingV(null); setNewV({ modele: "", motorisation: "", annee_debut: "", annee_fin: "", slug: "" }); }} className="btn-outline">Annuler</button>
            <button type="submit" disabled={savingV} className="btn-primary inline-flex items-center gap-2">
              {savingV && <Loader2 className="h-4 w-4 animate-spin"/>}
              Enregistrer
            </button>
          </div>
        </form>
      </details>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin"/> Chargement…
        </div>
      ) : rows.length === 0 ? (
        <EmptyState icon={Car} title="Aucun modèle pour cette marque" desc="Ajoutez un modèle ci-dessus pour commencer."/>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                <th className="px-3 py-2 font-medium">Modèle</th>
                <th className="px-3 py-2 font-medium">Motorisation</th>
                <th className="px-3 py-2 font-medium">Années</th>
                <th className="px-3 py-2 font-medium">Marque</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v: any) => (
                <tr key={v.id} className="border-b border-border/60 align-middle last:border-0">
                  <td className="px-3 py-3 font-medium">{v.modele}</td>
                  <td className="px-3 py-3 text-muted-foreground">{v.motorisation ?? '—'}</td>
                  <td className="px-3 py-3 text-muted-foreground">
                    {v.annee_debut ?? '—'} → {v.annee_fin ?? '—'}
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">
                    {brands.find((b: any) => b.id === v.brand_id)?.nom ?? v.brand_id}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button onClick={() => {
                        setEditingV(v);
                        setNewV({
                          modele: v.modele ?? "",
                          motorisation: v.motorisation ?? "",
                          annee_debut: v.annee_debut ?? "",
                          annee_fin: v.annee_fin ?? "",
                          slug: v.slug ?? "",
                        });
                      }} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-slate-50">
                        <Pencil className="h-4 w-4"/>
                      </button>
                      <button onClick={async () => {
                        try {
                          const { deleteVehicleClient } = await import("@/lib/client-data-access");
                          await deleteVehicleClient(v.id);
                          toast.success("Supprimé");
                          const res = await getVehiclesByBrandClient(brandId);
                          setRows(res ?? []);
                        } catch (e: any) { toast.error(e?.message ?? "Erreur"); }
                      }} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-destructive hover:bg-red-50">
                        <Trash2 className="h-4 w-4"/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-white/40 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Icon className="h-6 w-6"/>
      </div>
      <p className="mt-4 text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground max-w-sm">{desc}</p>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-slate-50 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 break-all font-mono text-foreground">{value}</p>
    </div>
  );
}
