"use client";

import { useEffect, useState } from "react";

export const dynamic = 'force-dynamic';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ShieldCheck,
  Store,
  Package,
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  Trash2,
  Clock,
  Tag,
  Car,
  Building2,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";
import {
  getAllUsersClient,
  getPendingSellersClient,
  approveSellerClient,
} from "@/lib/client-data-access";
import { getBackendMode, isAdminRole } from "@/lib/backend-config";
import { formatPrice, formatCondition } from "@/lib/format";

function extractRole(u: any): string {
  if (!u) return "BUYER";
  let raw: string = "";
  if (Array.isArray(u.roles) && u.roles.length) {
    raw = String(u.roles[u.roles.length - 1] ?? u.roles[0] ?? "");
  } else if (u.role) {
    raw = String(u.role);
  } else if (typeof u.authorities === 'string') {
    raw = u.authorities;
  } else if (Array.isArray(u.authorities) && u.authorities.length) {
    raw = String(u.authorities[0]?.authority ?? u.authorities[0] ?? "");
  }
  return raw.toUpperCase().replace(/^ROLE_/, '');
}

export default function AdminPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [tab, setTab] = useState<"sellers" | "parts" | "users" | "categories" | "brands" | "vehicles">("sellers");

  const [sellers, setSellers] = useState<any[]>([]);
  const [parts, setParts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const backendMode = getBackendMode();

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/admin");
    if (!loading && user && profile && !isAdminRole(profile.role)) {
      console.log("Role check failed:", profile.role);
      router.push("/");
    }
  }, [user, profile, loading, router]);

  useEffect(() => {
    if (!user || !isAdminRole(profile?.role)) return;
    (async () => {
      setLoadingData(true);
      setLoadError(null);
      try {
        if (backendMode === "springboot") {
          let pendingSellers: any[] = [];
          let allUsers: any[] = [];
          const errors: string[] = [];

          try {
            pendingSellers = await getPendingSellersClient();
            console.log("[ADMIN DEBUG] sellers/pending OK:", pendingSellers.length);
          } catch (err: any) {
            const msg = err?.message ?? String(err);
            console.warn("[ADMIN DEBUG] sellers/pending échoué:", msg);
            errors.push(`Vendeurs en attente: ${msg}`);
          }
          try {
            allUsers = await getAllUsersClient();
            console.log("[ADMIN DEBUG] users OK:", allUsers.length);
          } catch (err: any) {
            const msg = err?.message ?? String(err);
            console.warn("[ADMIN DEBUG] users échoué:", msg);
            errors.push(`Utilisateurs: ${msg}`);
          }

          if (errors.length) {
            setLoadError(`⚠️ Certaines données n'ont pas pu être chargées:\n• ${errors.join("\n• ")}\n\nLes données fonctionnelles sont affichées. Astuce: si l'erreur vient du proxy Next, le direct est automatiquement réessayé.`);
          }

          const cleanRole = (r: any) => String(r ?? "").toUpperCase().replace(/^ROLE_/, '');
          const isSellerRole = (u: any) => {
            const r = cleanRole(u?.role);
            return r === "SELLER" || r === "ADMIN" || r === "SUPER_ADMIN";
          };

          console.log("[ADMIN DEBUG] pending raw:", pendingSellers.length, "items");
          console.log("[ADMIN DEBUG] users raw:", allUsers.length, "items");

          const normSellers = (pendingSellers ?? []).map((s: any) => ({
            sellerId: s.id,
            userId: s.userId,
            nom_entreprise: s.nomBoutique || s.email || "Boutique",
            email: s.email || "",
            telephone: s.telephone || "",
            ville: s.ville || "",
            siret: s.siret || "",
            noteMoyenne: s.noteMoyenne,
            totalVentes: s.totalVentes || 0,
            statut: String(s.statut || "PENDING").toUpperCase(),
            createdAt: s.createdAt,
          }));

          const normUsers = (allUsers ?? []).map((u: any) => ({
            userId: u.id,
            nom: u.nom || "",
            email: u.email || "",
            role: cleanRole(u?.role),
            createdAt: u.createdAt,
          }));

          const byUserId = new Map<string, any>();
          normUsers.filter((u) => isSellerRole({ role: u.role })).forEach((u) => {
            byUserId.set(u.userId, {
              sellerId: null as string | null,
              userId: u.userId,
              nom_entreprise: u.nom || u.email || "Boutique",
              email: u.email || "",
              telephone: "",
              ville: "",
              siret: "",
              noteMoyenne: null,
              totalVentes: 0,
              statut: u.role === "SELLER" ? "APPROVED" : u.role,
              createdAt: u.createdAt,
              _role: u.role,
            });
          });
          normSellers.forEach((s) => {
            if (!s.userId) return;
            const existing = byUserId.get(s.userId);
            if (existing) {
              byUserId.set(s.userId, {
                ...existing,
                ...s,
                _role: existing._role,
                nom_entreprise: s.nom_entreprise || existing.nom_entreprise,
              });
            } else {
              byUserId.set(s.userId, { ...s, _role: (s as any)._role ?? "SELLER" });
            }
          });
          normSellers.filter((s) => !s.userId).forEach((s, idx) => {
            byUserId.set(`__no_userid_${s.sellerId ?? idx}`, { ...s, _role: (s as any)  ._role ?? "SELLER" });
          });

          const unique = Array.from(byUserId.values());
          console.log("[ADMIN DEBUG] vendeurs affichés:", unique);
          setSellers(unique);
          setUsers(normUsers.map((u) => ({
            id: u.userId,
            nom: u.nom,
            email: u.email,
            role: u.role,
            createdAt: u.createdAt,
          })));
          try {
            const partsData = await supabaseClient.from("parts").select("*, sellers(id, nom_entreprise)").order("created_at", { ascending: false }).limit(50);
            setParts((partsData as { data: any[] }).data ?? []);
          } catch { /* pièces optionnelles */ }
        } else {
          const [s, p, u] = await Promise.all([
            supabaseClient.from("sellers").select("*").order("created_at", { ascending: false }),
            supabaseClient.from("parts").select("*, sellers(id, nom_entreprise)").order("created_at", { ascending: false }).limit(50),
            supabaseClient.from("users").select("*").order("created_at", { ascending: false }).limit(50),
          ]);
          setSellers((s as { data: any[] }).data ?? []);
          setParts((p as { data: any[] }).data ?? []);
          setUsers((u as { data: any[] }).data ?? []);
        }
      } catch (e: any) {
        console.error("[ADMIN DEBUG] Erreur chargement →", e);
        const token = (typeof window !== 'undefined') ? window.localStorage.getItem('franky-auth-token') : null;
        const msg = e?.message ?? String(e);
        const hint =
          msg.includes("401") ? " Le token JWT est manquant ou invalide (déconnectez-vous puis reconnectez-vous)." :
          msg.includes("403") ? " Votre rôle n'autorise pas l'accès (vérifiez ADMIN/SUPER_ADMIN côté Spring)." :
          msg.includes("404") ? " L'endpoint n'existe pas sur le backend Spring." :
          msg.includes("500") ? " Erreur côté backend (consultez les logs Spring)." :
          ` Token présent: ${token ? "OUI" : "NON"} → ${token ? "vérifiez son expiration" : "déconnectez-vous puis reconnectez-vous"}`;
        setLoadError(`⚠️ Échec chargement données admin: ${msg}.${hint}`);
        toast.error("Échec chargement admin: " + (msg || "erreur inconnue"));
      } finally {
        setLoadingData(false);
      }
    })();
  }, [user, profile, backendMode]);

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

  async function updateSellerStatus(id: string, status: "approved" | "rejected") {
    console.log("[ADMIN DEBUG] Demande update:", { id, status });
    const seller = sellers.find((s) => String(s.id) === String(id) || String(s.sellerId) === String(id) || String(s.userId) === String(id));
    const sellerIdForApi = seller?.sellerId ?? seller?.id ?? id;
    console.log("[ADMIN DEBUG] sellerId final utilisé pour /approve:", sellerIdForApi);
    if (backendMode === "springboot") {
      if (status === "approved") {
        const result = await approveSellerClient(String(sellerIdForApi));
        console.log("[ADMIN DEBUG] Résultat approve:", result);
        if (result) {
          setSellers((prev) => prev.map((s) => {
            if (String(s.id) === String(id) || String(s.sellerId) === String(id) || String(s.userId) === String(id)) {
              return { ...s, statut: "approved", approuve: true, ...result };
            }
            return s;
          }));
          toast.success("Vendeur approuvé");
        } else {
          toast.error("Échec de l'approbation (vérifiez console)");
        }
      } else {
        toast.error("Le refus via API Spring Boot n'est pas encore implémenté dans le backend");
      }
    } else {
      const { error } = await supabaseClient.from("sellers").update({ statut: status }).eq("id", id);
      if (error) {
        toast.error("Échec de la mise à jour");
        return;
      }
      setSellers((prev) => prev.map((s) => (s.id === id ? { ...s, statut: status } : s)));
      toast.success(status === "approved" ? "Vendeur approuvé" : "Vendeur refusé");
    }
  }

  async function deletePart(id: string) {
    if (!confirm("Supprimer cette annonce ?")) return;
    await supabaseClient.from("parts").delete().eq("id", id);
    setParts((prev) => prev.filter((p) => p.id !== id));
    toast.success("Annonce supprimée");
  }

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Admin</span>
      </nav>

      <header className="mt-4">
        <h1 className="section-title">Panel d'administration</h1>
        <p className="mt-1 text-sm text-muted-foreground">Validez les vendeurs, modérez les annonces, gérez les utilisateurs.</p>
      </header>

      {loadError && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p className="font-semibold">{loadError}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.localStorage.removeItem('franky-auth-token');
                  window.localStorage.removeItem('franky-auth-user');
                  window.location.href = '/auth/connexion?next=/admin';
                }
              }}
              className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
            >
              🔄 Déconnexion / Reconnexion
            </button>
            <button
              onClick={() => {
              if (typeof window !== 'undefined') {
                console.log(
                  "[ADMIN DEBUG] Token actuel:",
                  window.localStorage.getItem('franky-auth-token'),
                  "\nUser local:",
                  window.localStorage.getItem('franky-auth-user'),
                  "\nProfile (auth provider):",
                  profile
                );
                alert("Token affichés dans la console (onglet Console F12)");
              }
            }}
              className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              🐛 Debug token (Console)
            </button>
            <button
              onClick={() => window.location.reload()}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Rafraîchir
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={Users} label="Utilisateurs" value={users.length} color="bg-blue-50 text-primary" />
        <Stat icon={Store} label="Vendeurs" value={sellers.length} color="bg-emerald-50 text-emerald-600" />
        <Stat icon={Clock} label="En attente" value={sellers.filter((s) => String(s.statut).toUpperCase() === "PENDING" || s.approuve === false).length} color="bg-amber-50 text-amber-600" />
        <Stat icon={Package} label="Annonces" value={parts.length} color="bg-rose-50 text-rose-600" />
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 border-b border-border overflow-x-auto">
        {([
          { id: "sellers", label: "Vendeurs", icon: Store },
          { id: "parts", label: "Annonces", icon: Package },
          { id: "users", label: "Utilisateurs", icon: Users },
          { id: "categories", label: "Catégories", icon: Tag },
          { id: "brands", label: "Marques", icon: Building2 },
          { id: "vehicles", label: "Véhicules", icon: Car },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "sellers" && (
          <div className="overflow-hidden rounded-xl border border-border bg-white">
            {loadingData ? (
              <div className="py-12 text-center text-sm text-muted-foreground"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>
            ) : sellers.length === 0 ? (
              <div className="p-6 text-center">
                <Store className="mx-auto h-10 w-10 text-muted-foreground/50" />
                <p className="mt-3 text-sm font-medium">Aucun vendeur détecté</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Vérifiez que vous avez bien <code className="rounded bg-slate-100 px-1.5 py-0.5">GET /api/sellers/pending</code> et que
                  l&apos;endpoint <code className="rounded bg-slate-100 px-1.5 py-0.5">GET /api/users</code> retourne des utilisateurs avec un rôle <code>SELLER</code>.
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="btn-ghost mt-4 inline-flex"
                >
                  Rafraîchir la page
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Boutique</th>
                    <th className="hidden px-4 py-3 font-semibold lg:table-cell">Note / Ventes</th>
                    <th className="hidden px-4 py-3 font-semibold sm:table-cell">Ville</th>
                    <th className="hidden px-4 py-3 font-semibold md:table-cell">SIRET</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sellers.map((s) => {
                    const statut = String(s.statut || "PENDING").toUpperCase();
                    const nom = String(s.nom_entreprise || s.nomBoutique || s.email || "Boutique").trim();
                    const email = String(s.email || "").trim();
                    const telephone = String(s.telephone || "").trim();
                    const ville = String(s.ville || "").trim() || "—";
                    const siret = String(s.siret || "").trim() || "—";
                    const displayKey = String(s.sellerId || s.userId || Math.random());
                    const apiApproveId = String(s.sellerId || s.userId || "");
                    const noteRaw = s.noteMoyenne != null ? Number(s.noteMoyenne) : NaN;
                    const hasNote = !Number.isNaN(noteRaw);
                    const ventes = Number(s.totalVentes || 0);
                    return (
                      <tr key={displayKey} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-semibold">{nom}</p>
                            {s.createdAt && (
                              <p className="text-xs text-muted-foreground">
                                📅 Créé le {(() => {
                                  try { return new Date(String(s.createdAt)).toLocaleDateString("fr-FR"); }
                                  catch { return "—"; }
                                })()}
                              </p>
                            )}
                            {email && <p className="text-xs text-muted-foreground truncate">✉️ {email}</p>}
                            {telephone && <p className="text-xs text-muted-foreground truncate">📞 {telephone}</p>}
                            {s._role && <p className="text-xs text-muted-foreground">🔑 {s._role}</p>}
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 lg:table-cell">
                          <div>
                            {hasNote ? (
                              <p className="font-semibold text-amber-600">⭐ {noteRaw.toFixed(1)} / 5</p>
                            ) : null}
                            {ventes > 0 ? (
                              <p className="text-xs text-muted-foreground">{ventes} vente{ventes > 1 ? "s" : ""}</p>
                            ) : !hasNote ? (
                              <p className="text-xs text-muted-foreground">—</p>
                            ) : null}
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">{ville}</td>
                        <td className="hidden px-4 py-3 md:table-cell font-mono text-xs">{siret}</td>
                        <td className="px-4 py-3">
                          <StatusPill status={statut} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            {statut === "PENDING" && (
                              <>
                                <button
                                  onClick={() => updateSellerStatus(apiApproveId, "approved")}
                                  className="flex h-8 items-center gap-1 rounded-md bg-emerald-100 px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-200"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Valider
                                </button>
                                <button
                                  onClick={() => updateSellerStatus(apiApproveId, "rejected")}
                                  className="flex h-8 items-center gap-1 rounded-md bg-rose-100 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-200"
                                >
                                  <XCircle className="h-3.5 w-3.5" /> Refuser
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "parts" && (
          <div className="rounded-xl border border-border bg-white p-8 text-center">
            <Package className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Gestion des pièces</h3>
            <p className="mt-2 text-sm text-muted-foreground">Modérez les annonces de pièces automobiles, changez les statuts et supprimez les annonces.</p>
            <Link href="/admin/parts" className="btn-primary mt-4 inline-flex">
              Gérer les pièces
            </Link>
          </div>
        )}

        {tab === "users" && (
          <div className="overflow-hidden rounded-xl border border-border bg-white">
            {loadingData ? (
              <div className="py-12 text-center text-sm text-muted-foreground"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>
            ) : users.length === 0 ? (
              <div className="p-6 text-center">
                <Users className="mx-auto h-10 w-10 text-muted-foreground/50" />
                <p className="mt-3 text-sm font-medium">Aucun utilisateur</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  L&apos;endpoint <code className="rounded bg-slate-100 px-1.5 py-0.5">GET /api/users</code> a retourné un tableau vide.
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="btn-ghost mt-4 inline-flex"
                >
                  Rafraîchir la page
                </button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {users.map((u) => {
                  const nom = String(u.nom || "").trim();
                  const email = String(u.email || "").trim();
                  const role = String(u.role || "BUYER").toUpperCase();
                  const initial = (nom[0] || email[0] || "U").toUpperCase();
                  const display = nom || email || `Utilisateur ${String(u.id).slice(0, 6)}`;
                  return (
                    <div key={String(u.id)} className="flex items-center gap-3 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{display}</p>
                        {email && <p className="truncate text-xs text-muted-foreground">✉️ {email}</p>}
                        {u.createdAt && (
                          <p className="text-xs text-muted-foreground">
                            📅 Inscrit le {(() => {
                              try { return new Date(String(u.createdAt)).toLocaleDateString("fr-FR"); }
                              catch { return "—"; }
                            })()}
                          </p>
                        )}
                      </div>
                      <span className="badge-state bg-slate-100 text-slate-700 border-transparent uppercase text-xs">{role}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "categories" && (
          <div className="rounded-xl border border-border bg-white p-8 text-center">
            <Tag className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Gestion des catégories</h3>
            <p className="mt-2 text-sm text-muted-foreground">Créez et gérez les catégories de pièces détachées.</p>
            <Link href="/admin/categories" className="btn-primary mt-4 inline-flex">
              Gérer les catégories
            </Link>
          </div>
        )}

        {tab === "brands" && (
          <div className="rounded-xl border border-border bg-white p-8 text-center">
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Gestion des marques</h3>
            <p className="mt-2 text-sm text-muted-foreground">Créez et gérez les marques de véhicules.</p>
            <Link href="/admin/brands" className="btn-primary mt-4 inline-flex">
              Gérer les marques
            </Link>
          </div>
        )}

        {tab === "vehicles" && (
          <div className="rounded-xl border border-border bg-white p-8 text-center">
            <Car className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Gestion des véhicules</h3>
            <p className="mt-2 text-sm text-muted-foreground">Créez et gérez les modèles de véhicules par marque.</p>
            <Link href="/admin/vehicles" className="btn-primary mt-4 inline-flex">
              Gérer les véhicules
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number; color: string }) {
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

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    pending: { label: "En attente", color: "bg-amber-100 text-amber-700" },
    PENDING: { label: "En attente", color: "bg-amber-100 text-amber-700" },
    approved: { label: "Validé", color: "bg-emerald-100 text-emerald-700" },
    APPROVED: { label: "Validé", color: "bg-emerald-100 text-emerald-700" },
    ACTIVE: { label: "Validé", color: "bg-emerald-100 text-emerald-700" },
    rejected: { label: "Refusé", color: "bg-rose-100 text-rose-700" },
    REJECTED: { label: "Refusé", color: "bg-rose-100 text-rose-700" },
  };
  const s = map[status] ?? { label: status, color: "bg-slate-100 text-slate-700" };
  return <span className={`badge-state ${s.color} border-transparent`}>{s.label}</span>;
}
