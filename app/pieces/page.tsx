import Link from "next/link";
import type { Metadata } from "next";
import {
  Wrench, Zap, Car, Wind, GitFork, Snowflake,
  Disc3, Circle, Lightbulb, Filter, Package, Armchair,
  Gauge, Settings2,
} from "lucide-react";
import { getCategories } from "@/lib/data-access";

export const metadata: Metadata = {
  title: "Toutes les catégories de pièces auto",
  description: "Parcourez les pièces auto d'occasion par catégorie : moteur, freinage, carrosserie, suspension, électricité, direction et plus.",
};

const categoryConfig: Record<string, { icon: React.ElementType; color: string; bg: string; img: string }> = {
  "moteur":           { icon: Settings2,      color: "text-orange-600", bg: "bg-orange-100", img: "https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "boite-de-vitesses":{ icon: GitFork,        color: "text-blue-600",   bg: "bg-blue-100",   img: "https://images.pexels.com/photos/4116224/pexels-photo-4116224.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "suspension":       { icon: Gauge,          color: "text-purple-600", bg: "bg-purple-100", img: "https://images.pexels.com/photos/3806282/pexels-photo-3806282.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "freinage":         { icon: Disc3,          color: "text-red-600",    bg: "bg-red-100",    img: "https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "electricite":      { icon: Zap,            color: "text-yellow-600", bg: "bg-yellow-100", img: "https://images.pexels.com/photos/4489126/pexels-photo-4489126.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "carrosserie":      { icon: Car,            color: "text-sky-600",    bg: "bg-sky-100",    img: "https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "echappement":      { icon: Wind,           color: "text-slate-600",  bg: "bg-slate-100",  img: "https://images.pexels.com/photos/3807385/pexels-photo-3807385.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "direction":        { icon: Wrench,         color: "text-indigo-600", bg: "bg-indigo-100", img: "https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "roues-et-pneus":   { icon: Circle,         color: "text-stone-600",  bg: "bg-stone-100",  img: "https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "transmission":     { icon: Settings2,      color: "text-teal-600",   bg: "bg-teal-100",   img: "https://images.pexels.com/photos/4116224/pexels-photo-4116224.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "refroidissement":  { icon: Snowflake,color: "text-cyan-600",   bg: "bg-cyan-100",   img: "https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "interieur":        { icon: Armchair,       color: "text-amber-600",  bg: "bg-amber-100",  img: "https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "eclairage":        { icon: Lightbulb,      color: "text-lime-600",   bg: "bg-lime-100",   img: "https://images.pexels.com/photos/3806248/pexels-photo-3806248.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "filtres":          { icon: Filter,         color: "text-green-600",  bg: "bg-green-100",  img: "https://images.pexels.com/photos/3807385/pexels-photo-3807385.jpeg?auto=compress&cs=tinysrgb&w=600" },
  "accessoires":      { icon: Package,        color: "text-rose-600",   bg: "bg-rose-100",   img: "https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=600" },
};

export default async function CategoriesIndexPage() {
  const categories = await getCategories();

  return (
    <div className="container-app py-10">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Catégories</span>
      </nav>

      <header className="mt-4">
        <h1 className="section-title">Catégories de pièces auto</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {categories.length} catégories de pièces détachées d'occasion. Cliquez pour parcourir les annonces.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {categories.map((c) => {
          const cfg = categoryConfig[c.slug] ?? { icon: Wrench, color: "text-primary", bg: "bg-primary/10", img: "" };
          const Icon = cfg.icon;
          return (
            <Link
              key={c.id}
              href={`/pieces/${c.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-28 w-full overflow-hidden bg-slate-100">
                {cfg.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cfg.img}
                    alt={c.nom}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                <div className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg ${cfg.bg} ${cfg.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="p-3">
                <h2 className="text-sm font-semibold leading-tight">{c.nom}</h2>
                <p className="mt-0.5 text-xs text-primary">Voir les annonces →</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
