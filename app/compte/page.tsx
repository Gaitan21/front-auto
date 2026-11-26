"use client";

import { useEffect, useState } from "react";

export const dynamic = 'force-dynamic';
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Package,
  Heart,
  MessageCircle,
  RotateCcw,
  User,
  ChevronRight,
  MapPin,
  ShoppingBag,
  Trash2,
  Loader2,
  LogOut,
  Store,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";
import { isAdminRole, isSellerRole } from "@/lib/backend-config";
import { formatPrice } from "@/lib/format";
type Tab = "commandes" | "favoris" | "messages" | "retours" | "infos";

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "commandes", label: "Mes commandes", icon: Package },
  { id: "favoris", label: "Favoris", icon: Heart },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "retours", label: "Retours", icon: RotateCcw },
  { id: "infos", label: "Informations", icon: User },
];

export default function AccountPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, profile, loading, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) ?? "commandes");

  useEffect(() => {
    const t = params.get("tab") as Tab;
    if (t && tabs.some((x) => x.id === t)) setTab(t);
  }, [params]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/connexion?next=/compte");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="container-app py-20">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement...
        </div>
      </div>
    );
  }

  console.log('Profile role:', profile?.role);
  console.log('Profile:', profile);

  const isAdmin = isAdminRole(profile?.role);
  const isSeller = isSellerRole(profile?.role);

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Mon compte</span>
      </nav>

      <header className="mt-4 flex items-center gap-4 rounded-2xl border border-border bg-gradient-to-br from-white to-slate-50 p-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
          {(profile?.nom?.[0] ?? profile?.prenom?.[0] ?? user.email?.[0] ?? "U").toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight">
            Bonjour {profile?.prenom ?? profile?.nom ?? "à toi"}
          </h1>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {isSeller && (
            <Link href="/vendeur/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-white px-3.5 py-2 text-sm font-medium shadow-sm hover:border-primary/40 hover:bg-slate-50">
              <Store className="h-4 w-4 text-emerald-600" /> Espace vendeur
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-white px-3.5 py-2 text-sm font-medium shadow-sm hover:border-primary/40 hover:bg-slate-50">
              <ShieldCheck className="h-4 w-4 text-primary" /> Espace admin
            </Link>
          )}
        </div>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar tabs */}
        <aside>
          <nav className="space-y-1 rounded-xl border border-border bg-white p-2 lg:sticky lg:top-28">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
            <button
              onClick={() => signOut()}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-rose-50 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" /> Déconnexion
            </button>
          </nav>
        </aside>

        {/* Tab content */}
        <section>
          {tab === "commandes" && <OrdersTab userId={user.id} />}
          {tab === "favoris" && <FavoritesTab userId={user.id} />}
          {tab === "messages" && <MessagesTab userId={user.id} />}
          {tab === "retours" && <ReturnsTab userId={user.id} />}
          {tab === "infos" && <InfosTab />}
        </section>
      </div>
    </div>
  );
}

// ---------- Commandes ----------
function OrdersTab({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      const { data } = await supabaseClient
        .from("orders")
        .select("*, order_items(*, parts(id, titre, photos, prix))")
        .eq("buyer_id", userId)
        .order("created_at", { ascending: false });

      setOrders(data ?? []);
      setLoading(false);
    }

    void loadOrders();
  }, [userId]);

  if (loading) return <TabLoading />;
  if (orders.length === 0) return <EmptyState icon={ShoppingBag} title="Aucune commande" text="Vos futures commandes apparaîtront ici." />;

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <div key={o.id} className="rounded-xl border border-border bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <p className="text-xs text-muted-foreground">Commande</p>
              <p className="font-mono text-sm font-semibold">{o.id.slice(0, 8)}</p>
            </div>
            <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
            <StatusBadge status={o.statut} />
            <p className="text-sm font-bold">{formatPrice(o.total)}</p>
          </div>
          <ul className="mt-3 space-y-2">
            {o.order_items?.map((oi: any) => (
              <li key={oi.id} className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-lg bg-slate-100">
                  {oi.parts?.photos?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={oi.parts.photos[0]} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <Link href={`/piece/${oi.part_id}`} className="text-sm font-medium hover:text-primary line-clamp-1">
                    {oi.parts?.titre ?? "Pièce"}
                  </Link>
                  <p className="text-xs text-muted-foreground">Qté : {oi.quantite} · {formatPrice(oi.prix_unitaire)}</p>
                </div>
                <ItemShipBadge status={oi.statut_livraison} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// ---------- Favoris ----------
function FavoritesTab({ userId }: { userId: string }) {
  const [favs, setFavs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const { data } = await supabaseClient
      .from("wishlists")
      .select("*, parts(*, sellers(id, nom_entreprise, ville))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setFavs(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [userId]);

  async function remove(partId: string) {
    await supabaseClient.from("wishlists").delete().eq("user_id", userId).eq("part_id", partId);
    toast.success("Retiré des favoris");
    load();
  }

  if (loading) return <TabLoading />;
  if (favs.length === 0) return <EmptyState icon={Heart} title="Aucun favori" text="Ajoutez des pièces à vos favoris pour les retrouver ici." />;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {favs.map((f) => (
        <div key={f.part_id} className="card-product group">
          <Link href={`/piece/${f.part_id}`} className="block">
            <div className="card-product-img">
              {f.parts?.photos?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.parts.photos[0]} alt={f.parts.titre} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-100">
                  <ShoppingBag className="h-8 w-8 text-muted-foreground/40" />
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="line-clamp-2 text-sm font-semibold">{f.parts?.titre}</p>
              <p className="mt-1 text-base font-bold text-primary">{formatPrice(f.parts?.prix ?? 0)}</p>
            </div>
          </Link>
          <button
            onClick={() => remove(f.part_id)}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------- Messages ----------
function MessagesTab({ userId }: { userId: string }) {
  const [convos, setConvos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadConversations() {
      const { data } = await supabaseClient
        .from("messages")
        .select("*, from:users!messages_from_user_id_fkey(id, email, prenom, nom), to:users!messages_to_user_id_fkey(id, email, prenom, nom), parts(id, titre)")
        .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
        .order("created_at", { ascending: false })
        .limit(50);

      // Grouper par interlocuteur
      const groups: Record<string, any> = {};
      for (const m of data ?? []) {
        const otherId = m.from_user_id === userId ? m.to_user_id : m.from_user_id;
        if (!groups[otherId]) {
          groups[otherId] = {
            otherId,
            other: m.from_user_id === userId ? m.to : m.from,
            lastMessage: m,
            unread: 0,
          };
        }
        if (!m.lu && m.to_user_id === userId) groups[otherId].unread++;
      }
      setConvos(Object.values(groups));
      setLoading(false);
    }

    void loadConversations();
  }, [userId]);

  if (loading) return <TabLoading />;
  if (convos.length === 0) return <EmptyState icon={MessageCircle} title="Aucun message" text="Contactez un vendeur depuis une fiche pièce pour démarrer une conversation." />;

  return (
    <div className="space-y-2">
      {convos.map((c) => (
        <Link
          key={c.otherId}
          href={`/messagerie?to=${c.otherId}`}
          className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {c.other?.prenom?.[0] ?? c.other?.email?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{c.other?.prenom ?? c.other?.email}</p>
            <p className="truncate text-xs text-muted-foreground">{c.lastMessage.contenu}</p>
          </div>
          {c.unread > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">
              {c.unread}
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      ))}
    </div>
  );
}

// ---------- Retours ----------
function ReturnsTab({ userId }: { userId: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReturnableItems() {
      const { data: orderRows } = await supabaseClient
        .from("orders")
        .select("id")
        .eq("buyer_id", userId);

      const orderIds = (orderRows ?? []).map((o: any) => o.id);
      if (orderIds.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      const { data } = await supabaseClient
        .from("order_items")
        .select("*, orders(*), parts(id, titre, photos), sellers(id, nom_entreprise)")
        .in("order_id", orderIds)
        .order("created_at", { ascending: false });

      // ne garder que les commandes payées/livrées, sous 14 jours
      const now = Date.now();
      const valid = (data ?? []).filter((oi: any) => {
        const created = new Date(oi.created_at).getTime();
        const diffDays = (now - created) / (1000 * 60 * 60 * 24);
        return ["delivered", "shipped", "preparing"].includes(oi.statut_livraison) && diffDays <= 14;
      });
      setItems(valid);
      setLoading(false);
    }

    void loadReturnableItems();
  }, [userId]);

  if (loading) return <TabLoading />;
  if (items.length === 0) return <EmptyState icon={RotateCcw} title="Aucun retour possible" text="Vos commandes récentes (14 jours) éligibles au retour apparaîtront ici." />;

  async function requestReturn(itemId: string, orderId: string, buyerId: string) {
    const reason = window.prompt("Raison du retour ?");
    if (!reason) return;
    await supabaseClient.from("returns").insert({ order_id: orderId, buyer_id: buyerId, reason });
    toast.success("Demande de retour envoyée");
  }

  return (
    <div className="space-y-3">
      {items.map((oi) => (
        <div key={oi.id} className="rounded-xl border border-border bg-white p-4">
          <div className="flex gap-3">
            <div className="h-14 w-14 overflow-hidden rounded-lg bg-slate-100">
              {oi.parts?.photos?.[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={oi.parts.photos[0]} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <Link href={`/piece/${oi.part_id}`} className="text-sm font-semibold hover:text-primary">{oi.parts?.titre}</Link>
              <p className="text-xs text-muted-foreground">{oi.sellers?.nom_entreprise}</p>
              <p className="mt-1 text-xs text-muted-foreground">Acheté le {new Date(oi.created_at).toLocaleDateString("fr-FR")}</p>
            </div>
            <button
              onClick={() => requestReturn(oi.id, oi.order_id, userId)}
              className="rounded-lg border border-input px-3 py-1.5 text-xs font-medium hover:border-primary/40 hover:text-primary"
            >
              Demander un retour
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Infos ----------
function InfosTab() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    prenom: profile?.prenom ?? "",
    nom: profile?.nom ?? "",
    telephone: profile?.telephone ?? "",
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabaseClient.from("users").update({
      prenom: form.prenom,
      nom: form.nom,
      telephone: form.telephone,
    }).eq("id", user!.id);
    setSaving(false);
    if (error) toast.error("Échec de la mise à jour");
    else {
      toast.success("Profil mis à jour");
      refreshProfile();
    }
  }

  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <h2 className="text-base font-semibold">Mes informations</h2>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Prénom</span>
          <input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} className="input-base" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Nom</span>
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="input-base" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Email</span>
          <input value={user?.email ?? ""} disabled className="input-base opacity-60" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Téléphone</span>
          <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="input-base" />
        </label>
      </div>
      <button onClick={save} disabled={saving} className="btn-primary mt-4">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enregistrer"}
      </button>
    </div>
  );
}

// ---------- Helpers UI ----------
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    pending: { label: "En attente", color: "bg-amber-100 text-amber-700" },
    paid: { label: "Payée", color: "bg-blue-100 text-blue-700" },
    shipped: { label: "Expédiée", color: "bg-indigo-100 text-indigo-700" },
    delivered: { label: "Livrée", color: "bg-emerald-100 text-emerald-700" },
    cancelled: { label: "Annulée", color: "bg-rose-100 text-rose-700" },
    refunded: { label: "Remboursée", color: "bg-slate-100 text-slate-700" },
  };
  const s = map[status] ?? { label: status, color: "bg-slate-100 text-slate-700" };
  return <span className={`badge-state ${s.color} border-transparent`}>{s.label}</span>;
}

function ItemShipBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    pending: { label: "En attente", color: "text-amber-600" },
    preparing: { label: "Préparation", color: "text-blue-600" },
    shipped: { label: "Expédié", color: "text-indigo-600" },
    delivered: { label: "Livré", color: "text-emerald-600" },
    returned: { label: "Retourné", color: "text-rose-600" },
  };
  const s = map[status] ?? { label: status, color: "text-slate-600" };
  return <span className={`text-xs font-medium ${s.color}`}>{s.label}</span>;
}

function TabLoading() {
  return (
    <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Chargement...
    </div>
  );
}

function EmptyState({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-12 text-center">
      <Icon className="mx-auto h-10 w-10 text-muted-foreground/50" />
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <Link href="/recherche" className="btn-primary mt-4 inline-flex">Découvrir des pièces</Link>
    </div>
  );
}
