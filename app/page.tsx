import Link from "next/link";
import {
  ShieldCheck, Truck, RotateCcw, Headphones, Wrench,
  ArrowRight, ChevronRight, Zap, Car, Wind, GitFork,
  Snowflake, Disc3, Circle, Lightbulb, Filter,
  Package, Armchair, Gauge, Settings2, Shield, Share2,
} from "lucide-react";
import { HomeSearch } from "@/components/home/home-search";
import { PartCard } from "@/components/parts/part-card";
import { getPopularBrands, getCategories, getRecentParts, getSiteSettings } from "@/lib/data-access";

const ICON_MAP: Record<string, React.ElementType> = {
  wrench: Wrench, shield: ShieldCheck, rotate: RotateCcw, headphones: Headphones, truck: Truck,
  shieldcheck: ShieldCheck, shield_check: ShieldCheck, rotateccw: RotateCcw,
  settings: Settings2, settings2: Settings2,
  gauge: Gauge, gitfork: GitFork, disc3: Disc3,
  zap: Zap, car: Car, wind: Wind,
  snowflake: Snowflake, circle: Circle,
  lightbulb: Lightbulb, filter: Filter,
  package: Package, armchair: Armchair,
  share: Share2, share2: Share2,
};

function pickIcon(iconName?: string | null, fallback: React.ElementType = Wrench): React.ElementType {
  if (!iconName) return fallback;
  const k = String(iconName).toLowerCase().replace(/[^a-z0-9]/g, '');
  return ICON_MAP[k] ?? fallback;
}

export default async function HomePage() {
  const [settings, brands, categories, recentParts] = await Promise.all([
    getSiteSettings(),
    getPopularBrands(16),
    getCategories(),
    getRecentParts(12),
  ]);

  const featuredCategories = categories.slice(0, 8);

  return (
    <div className="flex flex-col">
      {/* ====== HERO ====== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/50">
        <div className="pointer-events-none absolute inset-0 opacity-60">
          <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute top-40 -left-32 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />
        </div>
        <div className="container-app relative py-12 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            {settings.hero_count_pieces && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                <Wrench className="h-3.5 w-3.5" /> {settings.hero_count_pieces}
              </span>
            )}
            {settings.hero_cta_title && (
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                {settings.hero_cta_title}
              </h1>
            )}
            {settings.hero_cta_subtitle && (
              <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                {settings.hero_cta_subtitle}
              </p>
            )}
          </div>

          <div className="mt-8">
            <HomeSearch brands={brands} categories={categories} />
          </div>

          {settings.trust_items && settings.trust_items.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {settings.trust_items.map((t) => {
                const Icon = pickIcon(t.icon, ShieldCheck);
                return (
                  <div key={t.title} className="flex items-start gap-3 rounded-xl border border-border/70 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${t.color || 'bg-primary/10 text-primary'}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{t.title}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{t.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ====== MARQUES ====== */}
      {brands.length > 0 && (
        <section className="border-y border-border bg-white">
          <div className="container-app py-12">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="section-title">Marques populaires</h2>
                <p className="mt-1 text-sm text-muted-foreground">Sélectionnez votre marque pour accéder à toutes les pièces.</p>
              </div>
              <Link href="/marques" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex">
                Toutes les marques <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10">
              {brands.map((b) => {
                return (
                  <Link
                    key={b.id}
                    href={`/marques/${b.slug}`}
                    className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    {b.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={b.logo_url}
                        alt={b.nom}
                        className="h-12 w-12 rounded-full object-contain bg-slate-50 p-1 transition-transform group-hover:scale-110"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600 text-xs font-bold transition-transform group-hover:scale-110">
                        {b.nom.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-center text-[11px] font-medium leading-tight text-foreground">{b.nom}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-5 text-center sm:hidden">
              <Link href="/marques" className="text-sm font-semibold text-primary">Voir toutes les marques →</Link>
            </div>
          </div>
        </section>
      )}

      {/* ====== CATÉGORIES AVEC PHOTOS ====== */}
      {featuredCategories.length > 0 && (
        <section className="bg-slate-50">
          <div className="container-app py-12">
            <h2 className="section-title">Catégories de pièces</h2>
            <p className="mt-1 text-sm text-muted-foreground">Parcourez les pièces détachées par composant automobile.</p>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {featuredCategories.map((c) => {
                const Icon = pickIcon(c.icon, Wrench);
                const photoUrl = (c as any).photo_url;
                return (
                  <Link
                    key={c.id}
                    href={`/pieces/${c.slug}`}
                    className="group relative overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                      {photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={photoUrl}
                          alt={c.nom}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                          <Icon className="h-10 w-10 text-slate-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="text-sm font-semibold leading-tight">{c.nom}</h3>
                      <p className="mt-0.5 text-xs text-primary">Voir les annonces →</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-6 text-center">
              <Link href="/pieces" className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-5 py-2.5 text-sm font-semibold hover:border-primary/40 hover:text-primary">
                Voir toutes les catégories <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ====== PIÈCES RÉCENTES ====== */}
      {recentParts.length > 0 && (
        <section className="bg-white">
          <div className="container-app py-12">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="section-title">Dernières annonces</h2>
                <p className="mt-1 text-sm text-muted-foreground">Pièces récemment mises en ligne par nos vendeurs vérifiés.</p>
              </div>
              <Link href="/recherche?tri=recent" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex">
                Tout voir <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
              {recentParts.map((p) => (
                <PartCard key={p.id} part={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ====== CTA VENDEUR ====== */}
      {(settings.seller_cta_title || settings.seller_cta_subtitle) && (
        <section className="bg-gradient-to-r from-primary to-blue-600 text-white">
          <div className="container-app py-12">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                {settings.seller_cta_title && (
                  <h2 className="text-2xl font-bold sm:text-3xl">{settings.seller_cta_title}</h2>
                )}
                {settings.seller_cta_subtitle && (
                  <p className="mt-3 text-blue-100">
                    {settings.seller_cta_subtitle}
                  </p>
                )}
              </div>
              <Link
                href="/vendeur/dashboard"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary transition-transform hover:scale-105"
              >
                Devenir vendeur <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
