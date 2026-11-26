"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import { Search, ShoppingCart, Menu, X, Heart, MessageCircle, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { useCart } from "@/lib/cart/cart-context";
import { isAdminRole, isSellerRole } from "@/lib/backend-config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrandLogo } from "@/components/layout/brand-logo";

const STATIC_QUICK_CATEGORIES = [
  { label: "Moteur", slug: "moteur" },
  { label: "Boîte de vitesses", slug: "boite-de-vitesses" },
  { label: "Freinage", slug: "freinage" },
  { label: "Carrosserie", slug: "carrosserie" },
  { label: "Suspension", slug: "suspension" },
  { label: "Électricité", slug: "electricite" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState("");

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    router.push(`/recherche?${params.toString()}`);
  }

  const isAdmin = isAdminRole(profile?.role);
  const isSeller = isSellerRole(profile?.role);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-sm">
      <div className="container-app flex h-16 items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <BrandLogo />
        </Link>

        {/* Search */}
        <form onSubmit={onSearch} className="relative hidden flex-1 max-w-3xl md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher une pièce, une référence OEM, un véhicule..."
            className="h-11 w-full rounded-full border border-input bg-slate-50 pl-11 pr-28 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 shadow-sm"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 shadow"
          >
            Rechercher
          </button>
        </form>

        {/* Actions droite */}
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href="/recherche"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground md:hidden"
            aria-label="Rechercher"
          >
            <Search className="h-5 w-5" />
          </Link>

          {user && (
            <Link
              href="/compte?tab=messages"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground sm:flex"
              aria-label="Messages"
            >
              <MessageCircle className="h-[20px] w-[20px]" />
            </Link>
          )}

          {user && (
            <Link
              href="/compte?tab=favoris"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground sm:flex"
              aria-label="Favoris"
            >
              <Heart className="h-[20px] w-[20px]" />
            </Link>
          )}

          {/* Panier */}
          <Link
            href="/panier"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground"
            aria-label="Panier"
          >
            <ShoppingCart className="h-[20px] w-[20px]" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </Link>

          {/* Compte */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-slate-100">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {(profile?.nom?.[0] ?? profile?.prenom?.[0] ?? profile?.email?.[0] ?? "U").toUpperCase()}
                  </div>
                  <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">
                      {profile?.prenom ?? profile?.nom ?? profile?.email}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">{profile?.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/compte">Mon compte</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/compte?tab=commandes">Mes commandes</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/compte?tab=favoris">Mes favoris</Link>
                </DropdownMenuItem>
                {isSeller && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/vendeur/dashboard">Espace vendeur</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/vendeur/annonces/nouvelle">Créer une annonce</Link>
                    </DropdownMenuItem>
                  </>
                )}
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/admin">Panel admin</Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()} className="text-destructive focus:text-destructive">
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/auth/connexion" className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                Connexion
              </Link>
              <Link href="/auth/inscription" className="btn-primary">
                S'inscrire
              </Link>
            </div>
          )}

          {/* Burger mobile */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground lg:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sous-nav catégories desktop (STATIQUES) */}
      <div className="hidden border-t border-border/60 bg-white lg:block">
        <div className="container-app flex h-11 items-center gap-0 text-sm overflow-x-auto">
          <Link href="/pieces" className="px-3.5 py-1.5 font-medium text-foreground hover:text-primary whitespace-nowrap">
            Toutes les pièces
          </Link>
          <span className="text-border px-1 select-none">|</span>
          <Link href="/marques" className="px-3.5 py-1.5 font-medium text-foreground hover:text-primary whitespace-nowrap">
            Marques
          </Link>
          {STATIC_QUICK_CATEGORIES.map((c) => (
            <div key={`group-${c.slug}`} className="contents">
              <span className="text-border px-1 select-none">|</span>
              <Link
                href={`/pieces/${c.slug}`}
                className="px-3.5 py-1.5 text-muted-foreground transition-colors hover:text-primary whitespace-nowrap"
              >
                {c.label}
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="border-t border-border bg-white lg:hidden">
          <div className="container-app space-y-2 py-4">
            <form onSubmit={onSearch} className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher..."
                className="input-base pl-10 h-11"
              />
            </form>
            <Link href="/marques" className="block py-2 font-medium" onClick={() => setMobileOpen(false)}>
              Marques
            </Link>
            <Link href="/pieces" className="block py-2 font-medium" onClick={() => setMobileOpen(false)}>
              Toutes les pièces
            </Link>
            <div className="grid grid-cols-2 gap-1 pt-1">
              {STATIC_QUICK_CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/pieces/${c.slug}`}
                  className="block py-2 text-sm text-muted-foreground"
                  onClick={() => setMobileOpen(false)}
                >
                  {c.label}
                </Link>
              ))}
            </div>
            {!user && (
              <div className="flex gap-2 pt-3">
                <Link href="/auth/connexion" className="btn-primary flex-1 text-center" onClick={() => setMobileOpen(false)}>
                  Connexion
                </Link>
                <Link href="/auth/inscription" className="btn-primary flex-1 text-center" onClick={() => setMobileOpen(false)}>
                  Inscription
                </Link>
              </div>
            )}
            {user && (
              <div className="space-y-1 pt-3">
                <Link href="/compte" className="block py-2 font-medium" onClick={() => setMobileOpen(false)}>
                  Mon compte
                </Link>
                {isSeller && (
                  <Link href="/vendeur/dashboard" className="block py-2 font-medium" onClick={() => setMobileOpen(false)}>
                    Espace vendeur
                  </Link>
                )}
                {isAdmin && (
                  <Link href="/admin" className="block py-2 font-medium" onClick={() => setMobileOpen(false)}>
                    Panel admin
                  </Link>
                )}
                <button onClick={() => { signOut(); setMobileOpen(false); }} className="block py-2 text-left font-medium text-destructive">
                  Se déconnecter
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
