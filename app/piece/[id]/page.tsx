import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  MapPin,
  Tag,
  Car,
  Calendar,
  Fuel,
  ShieldCheck,
  Package,
  ChevronRight,
  Store,
} from "lucide-react";
import { getPartById, formatPrice } from "@/lib/data-access";
import { PartGallery } from "@/components/parts/part-gallery";
import { PartActions } from "@/components/parts/part-actions";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const part = await getPartById(params.id);
  if (!part) return { title: "Pièce introuvable" };
  return {
    title: `${part.titre} — ${formatPrice(part.prix)}`,
    description: part.description?.slice(0, 160) ?? `Pièce auto d'occasion ${part.titre}`,
    openGraph: {
      title: part.titre,
      description: part.description?.slice(0, 160) ?? "",
      images: part.photos?.[0] ? [{ url: part.photos[0] }] : undefined,
    },
  };
}

export default async function PartPage({ params }: PageProps) {
  const part = await getPartById(params.id);
  if (!part) notFound();

  return (
    <div className="container-app py-6 lg:py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Accueil</Link>
        <ChevronRight className="h-3 w-3" />
        {part.categories && (
          <>
            <Link href={`/pieces/${part.categories.slug}`} className="hover:text-primary">
              {part.categories.nom}
            </Link>
            <ChevronRight className="h-3 w-3" />
          </>
        )}
        <span className="line-clamp-1 text-foreground">{part.titre}</span>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
        {/* Colonne gauche : galerie + infos */}
        <div className="space-y-6">
          <PartGallery photos={part.photos} alt={part.titre} />

          {/* Référence + infos clés */}
          <div className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-sm font-semibold text-foreground">Caractéristiques</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {part.reference_oem && (
                <Info icon={Tag} label="Référence OEM" value={part.reference_oem} />
              )}
              {part.categories && (
                <Info icon={Package} label="Catégorie" value={part.categories.nom} />
              )}
              {part.localisation && (
                <Info icon={MapPin} label="Localisation" value={part.localisation} />
              )}
              {part.ville && (
                <Info icon={MapPin} label="Ville" value={part.ville} />
              )}
              {part.garantie_mois > 0 && (
                <Info icon={ShieldCheck} label="Garantie" value={`${part.garantie_mois} mois`} />
              )}
              <Info icon={Tag} label="État" value={
                part.etat === "bon" ? "Bon état"
                : part.etat === "correct" ? "Correct"
                : "Pour pièces"
              } />
            </dl>
          </div>

          {/* Véhicules compatibles */}
          {part.vehicles && part.vehicles.length > 0 && (
            <div className="rounded-xl border border-border bg-white p-5">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Car className="h-4 w-4 text-primary" /> Compatibilité véhicule
              </h2>
              <div className="mt-3 space-y-2">
                {part.vehicles.map((v) => (
                  <div key={v.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <Car className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{v.modele}</span>
                    {v.motorisation && <span className="text-muted-foreground">· {v.motorisation}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-sm font-semibold text-foreground">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {part.description || "Aucune description fournie pour cette pièce."}
            </p>
          </div>
        </div>

        {/* Colonne droite : actions + vendeur */}
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">{part.titre}</h1>
          </div>

          <PartActions
            part={part}
            sellerId={part.seller_id}
            sellerName={part.sellers?.nom_entreprise ?? "Vendeur"}
            sellerUserId={part.sellers?.user_id ?? ""}
          />

          {part.sellers && (
            <div className="rounded-xl border border-border bg-white p-5">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Store className="h-4 w-4 text-primary" /> Vendeur
              </h3>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {part.sellers.nom_entreprise.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{part.sellers.nom_entreprise}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {part.sellers.ville ?? part.ville ?? "France"}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span className="font-medium text-emerald-700">Vendeur vérifié</span>
                </div>
                {part.sellers.nb_avis > 0 && (
                  <span className="text-muted-foreground">
                    {part.sellers.note_moyenne.toFixed(1)} / 5 ({part.sellers.nb_avis} avis)
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div>
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-medium text-foreground">{value}</dd>
      </div>
    </div>
  );
}
