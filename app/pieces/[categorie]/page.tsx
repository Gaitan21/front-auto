import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Wrench, Zap, Car, Wind, GitFork, Snowflake,
  Disc3, Circle, Lightbulb, Filter, Package, Armchair,
  Gauge, Navigation, Settings2,
} from "lucide-react";
import { getCategoryBySlug, getPartsByCategory, getCategories } from "@/lib/data-access";
import { Category } from "@/lib/types/database";
import { CategoryFilters } from "@/components/search/category-filters";
import { PartCard } from "@/components/parts/part-card";

interface PageProps {
  params: { categorie: string };
}

const categoryIcons: Record<string, React.ElementType> = {
  "moteur": Settings2,
  "boite-de-vitesses": GitFork,
  "suspension": Gauge,
  "freinage": Disc3,
  "electricite": Zap,
  "carrosserie": Car,
  "echappement": Wind,
  "direction": Navigation,
  "roues-et-pneus": Circle,
  "transmission": Settings2,
  "refroidissement": Snowflake,
  "interieur": Armchair,
  "eclairage": Lightbulb,
  "filtres": Filter,
  "accessoires": Package,
};

const categoryColors: Record<string, string> = {
  "moteur": "bg-orange-100 text-orange-600",
  "boite-de-vitesses": "bg-blue-100 text-blue-600",
  "suspension": "bg-purple-100 text-purple-600",
  "freinage": "bg-red-100 text-red-600",
  "electricite": "bg-yellow-100 text-yellow-600",
  "carrosserie": "bg-sky-100 text-sky-600",
  "echappement": "bg-slate-100 text-slate-600",
  "direction": "bg-indigo-100 text-indigo-600",
  "roues-et-pneus": "bg-stone-100 text-stone-600",
  "transmission": "bg-teal-100 text-teal-600",
  "refroidissement": "bg-cyan-100 text-cyan-600",
  "interieur": "bg-amber-100 text-amber-600",
  "eclairage": "bg-lime-100 text-lime-600",
  "filtres": "bg-green-100 text-green-600",
  "accessoires": "bg-rose-100 text-rose-600",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const cat = await getCategoryBySlug(params.categorie);
    if (!cat) return { title: "Catégorie introuvable" };
    return {
      title: `Pièces ${cat.nom} d'occasion`,
      description: `Achetez des pièces détachées ${cat.nom} d'occasion garanties pour tous véhicules. Large choix, vendeurs vérifiés.`,
    };
  } catch (err) {
    console.warn('Erreur generateMetadata:', err);
    return { title: "Catégorie introuvable" };
  }
}

export default async function CategoryPage({ params }: PageProps) {
  let category: Category | null = null;
  try {
    category = await getCategoryBySlug(params.categorie);
  } catch (err) {
    console.error('Erreur lors du chargement de la catégorie:', err);
    notFound();
  }
  if (!category) notFound();

  const [allCategories, parts] = await Promise.all([
    getCategories(),
    getPartsByCategory(category.id, 48),
  ]);

  const Icon = categoryIcons[category.slug] ?? Wrench;
  const colorClass = categoryColors[category.slug] ?? "bg-primary/10 text-primary";

  return (
    <div className="container-app py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/pieces" className="hover:text-primary">Catégories</Link>
        <span>/</span>
        <span className="text-foreground">{category.nom}</span>
      </nav>

      {/* Hero catégorie */}
      <header className="mt-5 flex items-center gap-5 rounded-2xl border border-border bg-gradient-to-br from-white to-slate-50 p-6">
        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${colorClass} sm:h-20 sm:w-20`}>
          <Icon className="h-8 w-8 sm:h-10 sm:w-10" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Pièces {category.nom}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {parts.length} annonce{parts.length > 1 ? "s" : ""} disponible{parts.length > 1 ? "s" : ""}
            {" · "} Vendeurs professionnels vérifiés
          </p>
        </div>
      </header>

      {/* Bannière promo catégorie */}
      <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 px-5 py-3">
        <p className="text-sm text-primary">
          <span className="font-semibold">Livraison offerte</span> dès 100€ d'achat dans cette catégorie.
          Paiement sécurisé · Retour 14 jours garanti.
        </p>
      </div>

      {/* Grille filtres + pièces */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <CategoryFilters
            categoryId={category.id}
            allCategories={allCategories}
            currentSlug={category.slug}
            count={parts.length}
          />
        </aside>

        <section>
          {parts.length > 0 ? (
            <>
              <p className="mb-3 text-xs text-muted-foreground">
                {parts.length} résultat{parts.length > 1 ? "s" : ""} — triés par date d'ajout
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4">
                {parts.map((p) => (
                  <PartCard key={p.id} part={p} />
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${colorClass}`}>
                <Icon className="h-8 w-8" />
              </div>
              <p className="mt-4 text-base font-semibold text-foreground">
                Aucune pièce {category.nom} en ligne pour le moment
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                De nouvelles annonces sont publiées chaque jour par nos vendeurs professionnels.
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link href="/recherche" className="btn-primary">
                  Lancer une recherche
                </Link>
                <Link
                  href="/pieces"
                  className="rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:border-primary/40"
                >
                  Voir toutes les catégories
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Autres catégories */}
      <section className="mt-12">
        <h2 className="text-lg font-semibold text-foreground">Autres catégories</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {allCategories
            .filter((c) => c.id !== category!.id)
            .slice(0, 10)
            .map((c) => {
              const CatIcon = categoryIcons[c.slug] ?? Wrench;
              const catColor = categoryColors[c.slug] ?? "bg-slate-100 text-slate-600";
              return (
                <Link
                  key={c.id}
                  href={`/pieces/${c.slug}`}
                  className="group flex items-center gap-2 rounded-xl border border-border bg-white p-3 transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${catColor} transition-colors group-hover:bg-primary group-hover:text-primary-foreground`}>
                    <CatIcon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium leading-tight">{c.nom}</span>
                </Link>
              );
            })}
        </div>
      </section>
    </div>
  );
}
