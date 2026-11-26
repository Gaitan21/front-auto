import Link from "next/link";
import type { Metadata } from "next";
import { Wrench, ArrowRight } from "lucide-react";
import { getBrands } from "@/lib/data-access";

export const metadata: Metadata = {
  title: "Toutes les marques automobiles",
  description: "Parcourez toutes les marques automobiles disponibles : Renault, Peugeot, Volkswagen, BMW, Mercedes, Audi et bien plus.",
};

export default async function BrandsPage() {
  const brands = await getBrands();

  // Grouper par lettre initiale
  const groups: Record<string, typeof brands> = {};
  for (const b of brands) {
    const letter = b.nom[0].toUpperCase();
    if (!groups[letter]) groups[letter] = [];
    groups[letter].push(b);
  }
  const letters = Object.keys(groups).sort();

  return (
    <div className="container-app py-10">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Marques</span>
      </nav>

      <header className="mt-4 flex items-end justify-between">
        <div>
          <h1 className="section-title">Toutes les marques</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {brands.length} marques automobiles disponibles. Cliquez pour voir les modèles et pièces associés.
          </p>
        </div>
      </header>

      {/* Index alphabétique */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {letters.map((l) => (
          <a
            key={l}
            href={`#${l}`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {l}
          </a>
        ))}
      </div>

      {/* Groupes */}
      <div className="mt-8 space-y-10">
        {letters.map((letter) => (
          <section key={letter} id={letter}>
            <h2 className="mb-3 text-lg font-bold text-foreground">{letter}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {groups[letter].map((b) => (
                <Link
                  key={b.id}
                  href={`/marques/${b.slug}`}
                  className="group flex items-center justify-between rounded-xl border border-border bg-white p-4 transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-50 text-base font-bold text-slate-700 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                      {b.nom.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{b.nom}</h3>
                      {b.pays && <p className="text-xs text-muted-foreground">{b.pays}</p>}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {brands.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-border p-12 text-center">
          <Wrench className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm text-muted-foreground">Aucune marque disponible pour le moment.</p>
        </div>
      )}
    </div>
  );
}
