"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ShoppingCart, Heart, MessageCircle, Minus, Plus, ShieldCheck, Check } from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";;
import { Part } from "@/lib/types/database";

interface Props {
  part: Part;
  sellerId: string;
  sellerName: string;
  sellerUserId: string;
}

export function PartActions({ part, sellerName, sellerUserId }: Props) {
  const router = useRouter();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  const outOfStock = part.stock <= 0;
  const maxQty = Math.max(1, part.stock);

  async function toggleFav() {
    if (!user) {
      toast.info("Connectez-vous pour ajouter aux favoris");
      router.push("/auth/connexion");
      return;
    }
    setFavLoading(true);
    if (fav) {
      await supabaseClient.from("wishlists").delete().eq("user_id", user.id).eq("part_id", part.id);
      setFav(false);
      toast.success("Retiré des favoris");
    } else {
      await supabaseClient.from("wishlists").insert({ user_id: user.id, part_id: part.id });
      setFav(true);
      toast.success("Ajouté aux favoris");
    }
    setFavLoading(false);
  }

  function addToCart() {
    addItem(part, sellerName, qty);
    toast.success(`${qty} × ${part.titre} ajouté${qty > 1 ? "s" : ""} au panier`, {
      action: { label: "Voir le panier", onClick: () => router.push("/panier") },
    });
  }

  function contactSeller() {
    if (!user) {
      toast.info("Connectez-vous pour contacter le vendeur");
      router.push("/auth/connexion");
      return;
    }
    if (user.id === sellerUserId) {
      toast.info("Vous ne pouvez pas contacter votre propre annonce");
      return;
    }
    router.push(`/messagerie?to=${sellerUserId}&part=${part.id}`);
  }

  return (
    <div className="space-y-4">
      {/* Bloc prix + actions sticky mobile */}
      <div className="rounded-xl border border-border bg-white p-5 shadow-sm lg:sticky lg:top-28">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-foreground">{formatPrice(part.prix)}</span>
          {part.prix_compare && Number(part.prix_compare) > Number(part.prix) && (
            <span className="text-sm text-muted-foreground line-through">{formatPrice(part.prix_compare)}</span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-3 text-xs">
          <span className={`badge-state ${
            part.etat === "bon" ? "bg-emerald-100 text-emerald-700 border-emerald-200"
            : part.etat === "correct" ? "bg-amber-100 text-amber-700 border-amber-200"
            : "bg-rose-100 text-rose-700 border-rose-200"
          }`}>
            {part.etat === "bon" ? "Bon état" : part.etat === "correct" ? "Correct" : "Pour pièces"}
          </span>
          <span className={outOfStock ? "text-destructive font-medium" : "text-emerald-600 font-medium"}>
            {outOfStock ? "Rupture de stock" : `${part.stock} en stock`}
          </span>
        </div>

        {part.garantie_mois > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-semibold">Garanti {part.garantie_mois} mois</span>
          </div>
        )}

        {/* Quantité + panier */}
        <div className="mt-4 flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-input">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={outOfStock}
              className="flex h-11 w-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
              aria-label="Diminuer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-semibold">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              disabled={outOfStock}
              className="flex h-11 w-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
              aria-label="Augmenter"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={addToCart}
            disabled={outOfStock}
            className="btn-primary flex-1 h-11 text-base"
          >
            <ShoppingCart className="h-5 w-5" />
            Ajouter au panier
          </button>
        </div>

        <div className="mt-2 flex gap-2">
          <button
            onClick={toggleFav}
            disabled={favLoading}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-white text-sm font-medium hover:border-primary/40 hover:text-primary"
          >
            {fav ? <Check className="h-4 w-4 text-emerald-600" /> : <Heart className="h-4 w-4" />}
            {fav ? "Favori" : "Favori"}
          </button>
          <button
            onClick={contactSeller}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-white text-sm font-medium hover:border-primary/40 hover:text-primary"
          >
            <MessageCircle className="h-4 w-4" />
            Contacter
          </button>
        </div>

        {/* Inférence vendeur + sécurités */}
        <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Paiement sécurisé via Stripe
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" />
            Retour possible sous 14 jours
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" />
            Expédition sous 48h ouvrées
          </div>
        </div>
      </div>
    </div>
  );
}
