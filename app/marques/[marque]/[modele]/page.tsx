import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Calendar, Fuel, Car, Gauge } from "lucide-react";
import { getBrandBySlug } from "@/lib/data-access";
import { createServerClient } from "@/lib/supabase/server";
import { PartCard } from "@/components/parts/part-card";

interface PageProps {
  params: { marque: string; modele: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const sb = createServerClient();
  const brand = await getBrandBySlug(params.marque);
  if (!brand) return { title: "Modèle introuvable" };
  const { data: vehicle } = await sb
    .from("vehicles")
    .select("*")
    .eq("brand_id", brand.id)
    .eq("slug", params.modele)
    .maybeSingle();
  if (!vehicle) return { title: "Modèle introuvable" };
  return {
    title: `Pièces ${brand.nom} ${vehicle.modele} ${vehicle.motorisation ?? ""}`.trim(),
    description: `Pièces détachées d'occasion pour ${brand.nom} ${vehicle.modele} ${vehicle.motorisation ?? ""}. Garanties et vérifiées.`,
  };
}

export default async function ModelPage({ params }: PageProps) {
  const sb = createServerClient();
  const brand = await getBrandBySlug(params.marque);
  if (!brand) notFound();

  const { data: vehicles } = await sb
    .from("vehicles")
    .select("*")
    .eq("brand_id", brand.id)
    .eq("slug", params.modele)
    .order("motorisation");

  if (!vehicles || vehicles.length === 0) notFound();
  const mainVehicle = vehicles[0];
  const vehicleIds = vehicles.map((v) => v.id);

  // Pièces liées à au moins une motorisation de ce modèle
  const { data: parts } = await sb
    .from("parts")
    .select("*, sellers(id, nom_entreprise, ville, note_moyenne, nb_avis)")
    .eq("statut", "published")
    .overlaps("vehicle_ids", vehicleIds)
    .order("created_at", { ascending: false })
    .limit(48);

  return (
    <div className="container-app py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <span>/</span>
        <Link href="/marques" className="hover:text-primary">Marques</Link>
        <span>/</span>
        <Link href={`/marques/${brand.slug}`} className="hover:text-primary">{brand.nom}</Link>
        <span>/</span>
        <span className="text-foreground">{mainVehicle.modele}</span>
      </nav>

      {/* Hero véhicule */}
      <header className="mt-5 rounded-2xl border border-border bg-gradient-to-br from-white to-slate-50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-primary">{brand.nom}</span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {brand.nom} {mainVehicle.modele}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{mainVehicle.motorisation ?? ""}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:text-right">
            <Spec icon={Calendar} label="Années" value={`${mainVehicle.annee_debut ?? "?"}${mainVehicle.annee_fin ? ` - ${mainVehicle.annee_fin}` : "+"}`} />
            <Spec icon={Fuel} label="Énergie" value={mainVehicle.energie ?? "—"} />
            <Spec icon={Car} label="Carrosserie" value={(mainVehicle.type_carrosserie ?? "—").replace("_", " ")} />
            <Spec icon={Gauge} label="Motorisations" value={vehicles.length.toString()} />
          </div>
        </div>
      </header>

      {/* Variantes motorisations */}
      {vehicles.length > 1 && (
        <section className="mt-6">
          <h2 className="text-sm font-semibold text-foreground">Motorisations disponibles</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {vehicles.map((v) => (
              <span key={v.id} className="rounded-full border border-border bg-white px-3 py-1 text-xs text-muted-foreground">
                {v.motorisation ?? v.modele}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Pièces */}
      <section className="mt-8">
        <h2 className="section-title">Pièces détachées pour {brand.nom} {mainVehicle.modele}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{parts?.length ?? 0} pièce(s) disponible(s)</p>

        {parts && parts.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
            {parts.map((p) => (
              <PartCard key={p.id} part={p} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-border p-12 text-center">
            <Car className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm text-muted-foreground">
              Aucune pièce en ligne pour ce modèle pour le moment.
            </p>
            <Link href="/recherche" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Lancer une recherche →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

function Spec({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/70 px-3 py-1.5">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-xs font-semibold capitalize">{value}</p>
      </div>
    </div>
  );
}
