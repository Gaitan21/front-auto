"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  Store,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";
import { useCart, CartLine } from "@/lib/cart/cart-context";
import { formatPrice } from "@/lib/format";;

export default function CartPage() {
  const router = useRouter();
  const { items, totalItems, totalPrice, updateQty, removeItem, clear, groupBySeller } = useCart();
  const [checkout, setCheckout] = useState(false);

  const groups = groupBySeller();
  const grouped = Object.values(groups);
  const fraisLivraison = grouped.length > 0 ? grouped.length * 6.9 : 0;
  const total = totalPrice + fraisLivraison;

  function goCheckout() {
    setCheckout(true);
    router.push("/paiement");
  }

  if (items.length === 0) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
            <ShoppingCart className="h-9 w-9 text-muted-foreground" />
          </div>
          <h1 className="mt-5 text-2xl font-bold">Votre panier est vide</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Parcourez nos milliers de pièces auto d'occasion et ajoutez vos articles pour commencer.
          </p>
          <Link href="/recherche" className="btn-primary mt-6 inline-flex">
            <ArrowLeft className="h-4 w-4" /> Parcourir les pièces
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-10">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Panier</span>
      </nav>

      <header className="mt-4 flex items-end justify-between">
        <div>
          <h1 className="section-title">Mon panier</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalItems} article{totalItems > 1 ? "s" : ""} chez {grouped.length} vendeur{grouped.length > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => {
            clear();
            toast.success("Panier vidé");
          }}
          className="text-sm text-muted-foreground hover:text-destructive"
        >
          Vider le panier
        </button>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        {/* Détail groupes vendeur */}
        <div className="space-y-5">
          {grouped.map((g) => (
            <section
              key={g.sellerId}
              className="overflow-hidden rounded-xl border border-border bg-white"
            >
              {/* En-tête vendeur */}
              <div className="flex items-center justify-between border-b border-border bg-slate-50 px-4 py-3">
                <Link href={`/vendeur/${g.sellerId}`} className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {g.sellerName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{g.sellerName}</p>
                    <p className="text-xs text-muted-foreground">Vendeur vérifié</p>
                  </div>
                </Link>
                <span className="text-xs text-muted-foreground">
                  Sous-total : <span className="font-semibold text-foreground">{formatPrice(g.subtotal)}</span>
                </span>
              </div>

              {/* Lignes */}
              <ul className="divide-y divide-border">
                {g.lines.map((line) => (
                  <CartLineItem
                    key={line.partId}
                    line={line}
                    onUpdate={(q) => updateQty(line.partId, q)}
                    onRemove={() => removeItem(line.partId)}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Récapitulatif sticky */}
        <aside>
          <div className="rounded-xl border border-border bg-white p-5 shadow-sm lg:sticky lg:top-28">
            <h2 className="text-sm font-semibold text-foreground">Récapitulatif</h2>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Sous-total ({totalItems} articles)</dt>
                <dd className="font-medium">{formatPrice(totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Frais de livraison</dt>
                <dd className="font-medium">{formatPrice(fraisLivraison)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Frais de service</dt>
                <dd className="font-medium">Offerts</dd>
              </div>
              <div className="mt-3 flex justify-between border-t border-border pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="text-lg font-bold text-primary">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              onClick={goCheckout}
              className="btn-primary mt-4 w-full text-base"
            >
              Commander <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/recherche"
              className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-input py-2.5 text-sm font-medium hover:border-primary/40"
            >
              <ArrowLeft className="h-4 w-4" /> Continuer mes achats
            </Link>

            <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Paiement sécurisé via WhatsApp
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" /> Expédition inter-vendeurs groupée
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-amber-600" /> Retour sous 14 jours
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CartLineItem({
  line,
  onUpdate,
  onRemove,
}: {
  line: CartLine;
  onUpdate: (q: number) => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex gap-3 p-4">
      <Link href={`/piece/${line.partId}`} className="shrink-0">
        <div className="h-20 w-20 overflow-hidden rounded-lg border border-border bg-slate-100">
          {line.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={line.photo} alt={line.titre} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Store className="h-6 w-6 text-muted-foreground/40" />
            </div>
          )}
        </div>
      </Link>

      <div className="flex-1 min-w-0">
        <Link href={`/piece/${line.partId}`} className="text-sm font-semibold line-clamp-2 hover:text-primary">
          {line.titre}
        </Link>
        {line.ville && <p className="mt-0.5 text-xs text-muted-foreground">{line.ville}</p>}

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center rounded-md border border-input">
            <button
              onClick={() => onUpdate(line.quantite - 1)}
              disabled={line.quantite <= 1}
              className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{line.quantite}</span>
            <button
              onClick={() => onUpdate(line.quantite + 1)}
              disabled={line.quantite >= line.stock}
              className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={onRemove}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-rose-50 hover:text-destructive"
            aria-label="Supprimer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="text-right">
        <p className="text-sm font-bold text-foreground">{formatPrice(line.prix * line.quantite)}</p>
        <p className="text-xs text-muted-foreground">{formatPrice(line.prix)} / unité</p>
      </div>
    </li>
  );
}
