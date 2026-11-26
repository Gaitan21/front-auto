import Link from "next/link";
import type { Metadata } from "next";
import { Search, X } from "lucide-react";
import { searchParts, getCategories } from "@/lib/data-access";
import { SearchFilters } from "@/components/search/search-filters";
import { SortSelect } from "@/components/search/sort-select";
import { PartCard } from "@/components/parts/part-card";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Recherche de pièces auto d'occasion",
  description: "Recherchez parmi toutes les pièces auto d'occasion : filtrez par prix, état, localisation, garantie et catégorie.",
};

interface PageProps {
  searchParams: {
    q?: string;
    category?: string;
    vehicle?: string;
    brand?: string;
    etat?: string;
    ville?: string;
    prixMin?: string;
    prixMax?: string;
    garanti?: string;
    tri?: string;
    page?: string;
  };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const categories = await getCategories();

  const prixMin = searchParams.prixMin ? Number(searchParams.prixMin) : undefined;
  const prixMax = searchParams.prixMax ? Number(searchParams.prixMax) : undefined;

  const page = searchParams.page ? Math.max(1, Number(searchParams.page)) : 1;
  const limit = 24;

  const { items, total } = await searchParts({
    q: searchParams.q,
    categoryId: searchParams.category,
    vehicleId: searchParams.vehicle,
    etat: searchParams.etat,
    ville: searchParams.ville,
    prixMin: Number.isFinite(prixMin) ? prixMin : undefined,
    prixMax: Number.isFinite(prixMax) ? prixMax : undefined,
    garantiSeulement: searchParams.garanti === "1",
    tri: (searchParams.tri as "recent" | "prix_asc" | "prix_desc" | "populaire") ?? "recent",
    limit,
    offset: (page - 1) * limit,
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasFilters = Boolean(
    searchParams.q || searchParams.category || searchParams.etat || searchParams.ville ||
    searchParams.prixMin || searchParams.prixMax || searchParams.garanti
  );

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Recherche</span>
      </nav>

      <header className="mt-4">
        <h1 className="section-title">
          {searchParams.q ? (
            <>Résultats pour « {searchParams.q} »</>
          ) : (
            "Toutes les pièces"
          )}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total} pièce{total > 1 ? "s" : ""} trouvée{total > 1 ? "s" : ""}
          {hasFilters && (
            <Link href="/recherche" className="ml-2 inline-flex items-center gap-1 text-primary hover:underline">
              <X className="h-3 w-3" /> Effacer les filtres
            </Link>
          )}
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside>
          <SearchFilters params={searchParams} categories={categories} />
        </aside>

        <section>
          {items.length > 0 ? (
            <>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Tri et pagination</p>
                <SortSelect current={searchParams.tri ?? "recent"} />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4">
                {items.map((p) => (
                  <PartCard key={p.id} part={p} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((n) => {
                      const params = new URLSearchParams(searchParams as Record<string, string>);
                      params.set("page", n.toString());
                      const active = n === page;
                      return (
                        <Link
                          key={n}
                          href={`/recherche?${params.toString()}`}
                          className={`flex h-9 min-w-9 items-center justify-center rounded-md px-3 text-sm font-medium ${
                            active
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-white text-foreground hover:border-primary/40"
                          }`}
                        >
                          {n}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <Search className="mx-auto h-10 w-10 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium">Aucune pièce ne correspond à votre recherche</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Essayez d'élargir vos critères ou changez de mots-clés.
              </p>
              <Link href="/recherche" className="mt-4 inline-block btn-primary">
                Réinitialiser la recherche
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}


