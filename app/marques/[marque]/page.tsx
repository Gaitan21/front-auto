import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Car, ArrowRight, Wrench } from "lucide-react";
import { getBrandBySlug, getVehiclesByBrand, getRecentParts } from "@/lib/data-access";
import { PartCard } from "@/components/parts/part-card";

interface PageProps {
  params: { marque: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const brand = await getBrandBySlug(params.marque);
  if (!brand) return { title: "Marque introuvable" };
  return {
    title: `Pièces d'occasion ${brand.nom}`,
    description: `Toutes les pièces détachées d'occasion pour ${brand.nom}. Moteurs, boîtes, carrosserie, freinage... Pièces garanties pour votre ${brand.nom}.`,
  };
}

export default async function BrandPage({ params }: PageProps) {
  const brand = await getBrandBySlug(params.marque);
  if (!brand) notFound();

  const [vehicles, recentParts] = await Promise.all([
    getVehiclesByBrand(brand.id),
    getRecentParts(8),
  ]);

  // Grouper les véhicules par modèle (plusieurs motorisations possibles)
  const grouped: Record<string, typeof vehicles> = {};
  for (const v of vehicles) {
    if (!grouped[v.modele]) grouped[v.modele] = [];
    grouped[v.modele].push(v);
  }

  const partsForBrand = recentParts.filter((p) =>
    p.vehicle_ids?.some((vid) => vehicles.find((v) => v.id === vid))
  );

  return (
    <div className="container-app py-10">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/marques" className="hover:text-primary">Marques</Link>
        <span>/</span>
        <span className="text-foreground">{brand.nom}</span>
      </nav>

      {/* Hero brand */}
      <header className="mt-5 flex items-center gap-4 rounded-2xl border border-border bg-gradient-to-br from-white to-slate-50 p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary sm:h-20 sm:w-20 sm:text-3xl">
          {brand.nom.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{brand.nom}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {vehicles.length} modèles · {brand.pays ?? "Constructeur automobile"}
          </p>
        </div>
      </header>

      {/* Modèles */}
      <section className="mt-8">
        <h2 className="section-title">Modèles {brand.nom}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Sélectionnez un modèle pour voir les pièces détachées correspondantes.
        </p>

        {Object.keys(grouped).length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border p-12 text-center">
            <Car className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm text-muted-foreground">Aucun modèle répertorié pour {brand.nom}.</p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(grouped).map(([modele, variants]) => {
              const first = variants[0];
              const yearRange = first.annee_debut
                ? `${first.annee_debut}${first.annee_fin ? `-${first.annee_fin}` : "+"}`
                : "";
              return (
                <Link
                  key={modele}
                  href={`/marques/${brand.slug}/${first.slug}`}
                  className="group flex items-center justify-between rounded-xl border border-border bg-white p-4 transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    <h3 className="text-sm font-semibold">{modele}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {variants.length} motorisation{variants.length > 1 ? "s" : ""} · {yearRange}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Pièces pour cette marque */}
      {partsForBrand.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title">Pièces récentes pour {brand.nom}</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
            {partsForBrand.map((p) => (
              <PartCard key={p.id} part={p} />
            ))}
          </div>
        </section>
      )}

      {/* Aucune pièce */}
      {partsForBrand.length === 0 && (
        <section className="mt-10 rounded-xl border border-dashed border-border p-10 text-center">
          <Wrench className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm text-muted-foreground">
            Aucune pièce en ligne pour {brand.nom} pour le moment.{" "}
            <Link href="/recherche" className="font-medium text-primary hover:underline">
              Lancer une recherche →
            </Link>
          </p>
        </section>
      )}
    </div>
  );
}
