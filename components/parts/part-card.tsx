import Link from "next/link";
import Image from "next/image";
import { MapPin, ShieldCheck, Eye } from "lucide-react";
import { Part, Seller } from "@/lib/types/database";
import { formatPrice, formatCondition, garantieBadge } from "@/lib/data-access";

type PartWithSeller = Part & {
  sellers?: Pick<Seller, "id" | "nom_entreprise" | "ville" | "note_moyenne" | "nb_avis"> | null;
};

export function PartCard({ part }: { part: PartWithSeller }) {
  const cond = formatCondition(part.etat);
  const garant = garantieBadge(part.garantie_mois);
  const photo = part.photos?.[0];
  const reduction = part.prix_compare
    ? Math.round(((Number(part.prix_compare) - Number(part.prix)) / Number(part.prix_compare)) * 100)
    : 0;

  return (
    <Link href={`/piece/${part.id}`} className="card-product group block">
      <div className="card-product-img relative">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt={part.titre}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <Image src="/placeholder.svg" alt="" width={120} height={120} className="opacity-40" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1.5">
          <span className={`badge-state ${cond.color}`}>{cond.label}</span>
          {reduction > 0 && (
            <span className="badge-state bg-primary text-white border-primary">-{reduction}%</span>
          )}
        </div>

        {garant.visible && (
          <div className="absolute right-2 top-2">
            <span className="badge-state bg-emerald-50 text-emerald-700 border-emerald-200">
              <ShieldCheck className="h-3 w-3" /> {garant.label}
            </span>
          </div>
        )}

        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
          <Eye className="h-3 w-3" /> {part.vues ?? 0}
        </div>
      </div>

      <div className="p-3.5">
        <h3 className="line-clamp-2 text-sm font-semibold text-foreground leading-snug min-h-[2.5rem]">
          {part.titre}
        </h3>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="truncate">
            {part.sellers?.ville ?? part.ville ?? "France"}
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-foreground">{formatPrice(part.prix)}</span>
          {part.prix_compare && Number(part.prix_compare) > Number(part.prix) && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(part.prix_compare)}
            </span>
          )}
        </div>

        <div className="mt-2 border-t border-border/60 pt-2">
          <p className="truncate text-xs text-muted-foreground">
            {part.sellers?.nom_entreprise ?? "Vendeur pro"}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function PartCardSkeleton() {
  return (
    <div className="card-product animate-shimmer group relative">
      <div className="card-product-img bg-muted" />
      <div className="space-y-2 p-3.5">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
        <div className="h-5 w-1/3 rounded bg-muted" />
      </div>
    </div>
  );
}
