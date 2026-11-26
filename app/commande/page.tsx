"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import { toast } from "sonner";
import {
  ShieldCheck,
  Truck,
  Lock,
  CreditCard,
  Check,
  ArrowRight,
  Store,
  MapPin,
  Loader2,
} from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalItems, totalPrice, clear, groupBySeller } = useCart();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ orderId: string } | null>(null);

  const groups = Object.values(groupBySeller());
  const fraisLivraison = groups.length > 0 ? groups.length * 6.9 : 0;
  const total = totalPrice + fraisLivraison;

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    adresse: "",
    complement: "",
    code_postal: "",
    ville: "",
    telephone: "",
    email: user?.email ?? "",
    paiement: "card",
  });

  if (items.length === 0 && !done) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
            <CreditCard className="h-9 w-9 text-muted-foreground" />
          </div>
          <h1 className="mt-5 text-2xl font-bold">Aucun article à commander</h1>
          <p className="mt-2 text-sm text-muted-foreground">Votre panier est vide.</p>
          <Link href="/recherche" className="btn-primary mt-6 inline-flex">Parcourir les pièces</Link>
        </div>
      </div>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      toast.info("Connectez-vous pour finaliser votre commande");
      router.push("/auth/connexion?next=/commande");
      return;
    }
    if (!form.prenom || !form.nom || !form.adresse || !form.code_postal || !form.ville) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Créer la commande
      const { data: order, error: orderErr } = await supabaseClient
        .from("orders")
        .insert({
          buyer_id: user.id,
          statut: "paid",
          total: total,
          frais_livraison: fraisLivraison,
          // En attente de Stripe : on stocke un identifiant temporaire
          stripe_payment_intent_id: `sim_${Date.now()}`,
          adresse_livraison: {
            prenom: form.prenom,
            nom: form.nom,
            adresse: form.adresse,
            complement: form.complement,
            code_postal: form.code_postal,
            ville: form.ville,
            telephone: form.telephone,
            email: form.email,
          },
        })
        .select()
        .single();

      if (orderErr || !order) throw orderErr ?? new Error("Erreur création commande");

      // 2. Créer les order_items
      const itemsPayload = items.map((l) => ({
        order_id: order.id,
        part_id: l.partId,
        seller_id: l.sellerId,
        quantite: l.quantite,
        prix_unitaire: l.prix,
        statut_livraison: "preparing",
      }));
      const { error: itemsErr } = await supabaseClient.from("order_items").insert(itemsPayload);
      if (itemsErr) throw itemsErr;

      clear();
      setDone({ orderId: order.id });
      toast.success("Commande confirmée !");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors de la commande";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  // Confirmation
  if (done) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-lg text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <Check className="h-10 w-10 text-emerald-600" />
          </div>
          <h1 className="mt-5 text-3xl font-bold">Commande confirmée</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Merci pour votre achat. Votre commande <span className="font-mono font-semibold text-foreground">{done.orderId.slice(0, 8)}</span> a bien été enregistrée.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Un email de confirmation vous a été envoyé. Vous pouvez suivre l'état de vos articles depuis votre espace.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href="/compte?tab=commandes" className="btn-primary">
              Suivre ma commande <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/recherche" className="rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:border-primary/40">
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-10">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/panier" className="hover:text-primary">Panier</Link>
        <span>/</span>
        <span className="text-foreground">Commande</span>
      </nav>

      <h1 className="mt-4 section-title">Finaliser la commande</h1>

      <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        {/* Colonne gauche : formulaires */}
        <div className="space-y-6">
          {/* Adresse de livraison */}
          <section className="rounded-xl border border-border bg-white p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <h2 className="text-base font-semibold">Adresse de livraison</h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Prénom" name="prenom" value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
              <Field label="Nom" name="nom" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
              <div className="sm:col-span-2">
                <Field label="Adresse" name="adresse" value={form.adresse} onChange={(v) => setForm({ ...form, adresse: v })} required />
              </div>
              <div className="sm:col-span-2">
                <Field label="Complément (optionnel)" name="complement" value={form.complement} onChange={(v) => setForm({ ...form, complement: v })} />
              </div>
              <Field label="Code postal" name="code_postal" value={form.code_postal} onChange={(v) => setForm({ ...form, code_postal: v })} required />
              <Field label="Ville" name="ville" value={form.ville} onChange={(v) => setForm({ ...form, ville: v })} required />
              <Field label="Téléphone" name="telephone" value={form.telephone} onChange={(v) => setForm({ ...form, telephone: v })} />
              <Field label="Email" name="email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
            </div>
          </section>

          {/* Paiement */}
          <section className="rounded-xl border border-border bg-white p-5">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              <h2 className="text-base font-semibold">Mode de paiement</h2>
            </div>

            <div className="mt-4 space-y-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${form.paiement === "card" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                <input type="radio" name="paiement" value="card" checked={form.paiement === "card"} onChange={() => setForm({ ...form, paiement: "card" })} className="h-4 w-4 accent-primary" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">Carte bancaire (sécurisé Stripe)</p>
                  <p className="text-xs text-muted-foreground">Visa, Mastercard, American Express</p>
                </div>
                <Lock className="h-4 w-4 text-emerald-600" />
              </label>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
                <strong>Mode sandbox :</strong> Stripe n'est pas encore configuré sur ce projet. La commande sera enregistrée avec le statut "payée" mais aucun débit bancaire ne sera effectué. Configurez Stripe pour activer les paiements réels.
              </div>
            </div>
          </section>

          {/* Récap vendeurs */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Store className="h-5 w-5 text-primary" /> Détail par vendeur
            </h2>
            <ul className="mt-3 space-y-3">
              {groups.map((g) => (
                <li key={g.sellerId} className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{g.sellerName}</p>
                    <span className="text-sm font-medium">{formatPrice(g.subtotal)}</span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {g.lines.map((l) => (
                      <li key={l.partId} className="flex justify-between text-xs text-muted-foreground">
                        <span className="line-clamp-1">{l.quantite}× {l.titre}</span>
                        <span>{formatPrice(l.prix * l.quantite)}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Colonne droite : récap */}
        <aside>
          <div className="rounded-xl border border-border bg-white p-5 shadow-sm lg:sticky lg:top-28">
            <h2 className="text-sm font-semibold">Récapitulatif</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{totalItems} article{totalItems > 1 ? "s" : ""}</dt>
                <dd className="font-medium">{formatPrice(totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Livraison ({groups.length} expédition{groups.length > 1 ? "s" : ""})</dt>
                <dd className="font-medium">{formatPrice(fraisLivraison)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Frais de service</dt>
                <dd className="font-medium">Offerts</dd>
              </div>
              <div className="mt-3 flex justify-between border-t border-border pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="text-xl font-bold text-primary">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full text-base">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Traitement...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" /> Payer {formatPrice(total)}
                </>
              )}
            </button>

            <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Paiement 100% sécurisé
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" /> Expédition sous 48h
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" /> Vos données sont protégées
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}{required && <span className="text-destructive"> *</span>}
      </span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="input-base"
      />
    </label>
  );
}
