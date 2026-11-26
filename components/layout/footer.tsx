import Link from "next/link";
import {
  Instagram, Facebook, Twitter, Youtube,
  MessageCircle, Mail, Phone,
  ShieldCheck, Truck, RotateCcw, Headphones,
  Clock,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { getSiteSettings } from "@/lib/data-access";
import { SiteSettings, FooterColumn, FooterLink } from "@/lib/config/site-settings";

const STATIC_FALLBACK_SITE_NAME = "Autori-Cambi";
const STATIC_FALLBACK_TAGLINE =
  "La marketplace française de pièces auto d'occasion garanties. Pièces détachées contrôlées, vendues par des professionnels vérifiés.";

const STATIC_FALLBACK_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_CONTACT || "";
const STATIC_FALLBACK_PHONE = process.env.NEXT_PUBLIC_WHATSAPP_CONTACT || "";
const STATIC_FALLBACK_EMAIL = process.env.NEXT_PUBLIC_EMAIL_CONTACT || "";

const STATIC_FALLBACK_SOCIAL = {
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "#",
  facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || "#",
  twitter: process.env.NEXT_PUBLIC_SOCIAL_TWITTER || "#",
  youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "#",
};

const STATIC_FALLBACK_COLUMNS: FooterColumn[] = [
  {
    title: "Acheter",
    links: [
      { label: "Toutes les marques", href: "/marques" },
      { label: "Catégories de pièces", href: "/pieces" },
      { label: "Recherche avancée", href: "/recherche" },
      { label: "Mon panier", href: "/panier" },
    ],
  },
  {
    title: "Vendre",
    links: [
      { label: "Devenir vendeur", href: "/vendeur/dashboard" },
      { label: "Créer une annonce", href: "/vendeur/annonces/nouvelle" },
      { label: "Espace vendeur", href: "/vendeur/dashboard" },
    ],
  },
  {
    title: "Aide & Info",
    links: [
      { label: "Mon compte", href: "/compte" },
      { label: "Retours sous 14 jours", href: "/compte" },
      { label: "Garantie et confiance", href: "/" },
      { label: "Guide d'achat", href: "/" },
    ],
  },
];

const STATIC_FALLBACK_CONTACT_LINKS: FooterLink[] = [
  { label: "WhatsApp", href: "##WHATSAPP##", icon: "whatsapp" },
  { label: "Email: ##EMAIL##", href: "mailto:##EMAIL##", icon: "email" },
  { label: "Tél: ##PHONE##", href: "tel:##PHONE##", icon: "phone" },
];

const STATIC_FALLBACK_LEGAL: FooterLink[] = [
  { label: "Mentions légales", href: "/" },
  { label: "CGV", href: "/" },
  { label: "Confidentialité", href: "/" },
  { label: "Cookies", href: "/" },
];

const TRUST_BADGES = [
  { Icon: ShieldCheck,  title: "Paiement sécurisé",   text: "Stripe & CB 3D Secure",     color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
  { Icon: Truck,        title: "Livraison rapide",    text: "Expédition sous 48h",        color: "text-primary    bg-blue-50    border-blue-100" },
  { Icon: RotateCcw,    title: "Retour 14 jours",     text: "Retour gratuit sous 14j",     color: "text-amber-600  bg-amber-50   border-amber-100" },
  { Icon: Headphones,   title: "Support dédié",       text: "Lun-Ven par WhatsApp",       color: "text-rose-600   bg-rose-50    border-rose-100" },
];

const PAYMENT_METHODS = [
  { label: "Visa",       gradient: "from-blue-600 to-blue-800",   text: "VISA" },
  { label: "Mastercard", gradient: "from-red-500 to-orange-500",  text: "MC" },
  { label: "PayPal",     gradient: "from-blue-500 to-indigo-600", text: "PP" },
  { label: "Stripe",     gradient: "from-purple-500 to-indigo-500",text: "ST" },
  { label: "Apple Pay",  gradient: "from-slate-700 to-slate-900", text: "Pay" },
];

function buildSocialLinks(settings: SiteSettings): Array<{ Icon: any; href: string }> {
  const social = settings.social.instagram
    ? settings.social
    : STATIC_FALLBACK_SOCIAL;
  return [
    { Icon: Instagram, href: social.instagram },
    { Icon: Facebook,  href: social.facebook },
    { Icon: Twitter,   href: social.twitter },
    { Icon: Youtube,   href: social.youtube },
  ].filter((x) => x.href && x.href !== "" && x.href !== "#");
}

function resolvePlaceholders(
  columns: FooterLink[],
  whatsapp: string,
  phone: string,
  email: string,
  waUrl: string
): FooterLink[] {
  return columns.map((l) => {
    let label = (l.label || "")
      .replace(/##WHATSAPP##/g, whatsapp)
      .replace(/##PHONE##/g, phone)
      .replace(/##EMAIL##/g, email);
    let href = (l.href || "")
      .replace(/##WHATSAPP##/g, waUrl)
      .replace(/##PHONE##/g, phone)
      .replace(/##EMAIL##/g, email);
    if (l.href === "##WHATSAPP##") href = waUrl;
    return { ...l, label, href };
  });
}

export async function Footer() {
  const settings = await getSiteSettings();

  const whatsapp = settings.whatsapp || STATIC_FALLBACK_WHATSAPP;
  const phone = settings.phone || settings.whatsapp || STATIC_FALLBACK_PHONE;
  const email = settings.email || STATIC_FALLBACK_EMAIL;
  const siteName = settings.site_name || STATIC_FALLBACK_SITE_NAME;
  const tagline = settings.tagline || STATIC_FALLBACK_TAGLINE;

  let waUrl = settings.whatsapp_url;
  if (!waUrl && whatsapp) {
    const p = (whatsapp || "").replace(/\D/g, "");
    if (p) waUrl = `https://wa.me/${p}?text=${encodeURIComponent("Bonjour, j'ai une question...")}`;
  }

  const columns = settings.footer_columns && settings.footer_columns.length > 0
    ? settings.footer_columns
    : STATIC_FALLBACK_COLUMNS;

  const contactLinks = resolvePlaceholders(STATIC_FALLBACK_CONTACT_LINKS, whatsapp, phone, email, waUrl);

  const legal = settings.legal_links && settings.legal_links.length > 0
    ? settings.legal_links
    : STATIC_FALLBACK_LEGAL;

  const socials = buildSocialLinks(settings);

  return (
    <footer className="border-t border-border bg-white">
      {/* ===== TOP TRUST BADGES ===== */}
      <div className="border-b border-border/70 bg-gradient-to-b from-slate-50 to-white">
        <div className="container-app py-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {TRUST_BADGES.map(({ Icon, title, text, color }) => (
              <div
                key={title}
                className={`flex items-center gap-3 rounded-2xl border ${color} px-4 py-3`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color.split(" ").slice(0, 2).join(" ")}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">{title}</p>
                  <p className="text-xs text-muted-foreground truncate">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== NEWSLETTER / CONTACT CTA ===== */}
      <div className="bg-gradient-to-r from-primary via-blue-600 to-indigo-600 text-white">
        <div className="container-app py-8 lg:py-10">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur">
                <Clock className="h-3.5 w-3.5" /> Plus de 450 000 clients nous font confiance
              </div>
              <h3 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                Ne manquez plus aucune bonne affaire auto
              </h3>
              <p className="mt-2 text-blue-50/90 text-sm sm:text-base">
                Recevez en avant-première les nouvelles pièces et les promotions réservées aux abonnés.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary shadow-lg transition-transform hover:scale-[1.02]"
                >
                  <MessageCircle className="h-4.5 w-4.5 text-green-600" />
                  Contacter WhatsApp
                </a>
              ) : (
                <span className="inline-flex items-center justify-center gap-2 rounded-full bg-white/80 px-6 py-3 text-sm font-semibold text-primary/70 shadow-lg cursor-not-allowed">
                  <MessageCircle className="h-4.5 w-4.5 text-green-600/60" />
                  WhatsApp à venir
                </span>
              )}
              <a
                href={`mailto:${email || "contact@example.com"}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                <Mail className="h-4.5 w-4.5" />
                {email || "Nous écrire"}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MAIN FOOTER ===== */}
      <div className="bg-slate-50">
        <div className="container-app py-12 lg:py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5 lg:gap-8">
            {/* Col 1 : Brand + info + social (SANS COORDONNÉES, elles sont dans SERVICE CLIENT) */}
            <div className="md:col-span-2 lg:col-span-2">
              <Link href="/" className="flex items-center gap-2">
                <BrandLogo />
              </Link>
              <p className="mt-4 max-w-sm text-sm text-muted-foreground leading-relaxed">
                {tagline}
              </p>

              {/* Petits trust points rapides */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 max-w-sm">
                {[
                  { Icon: ShieldCheck,  label: "Pièces garanties",  color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
                  { Icon: Truck,        label: "Livraison 48h",      color: "text-primary    bg-blue-50    border-blue-100" },
                  { Icon: RotateCcw,    label: "Retour 14 jours",    color: "text-amber-600  bg-amber-50   border-amber-100" },
                  { Icon: Headphones,   label: "Support réactif",    color: "text-rose-600   bg-rose-50    border-rose-100" },
                ].map(({ Icon, label, color }) => (
                  <div key={label} className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${color}`}>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-semibold truncate">{label}</span>
                  </div>
                ))}
              </div>

              {/* Socials */}
              <div className="mt-6 flex items-center gap-3">
                {socials.length > 0 ? (
                  socials.map(({ Icon, href }) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-border text-muted-foreground transition-all hover:text-primary hover:border-primary/40 hover:-translate-y-0.5 shadow-sm"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))
                ) : (
                  [Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                    <span
                      key={i}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-border text-muted-foreground/40 shadow-sm"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Colonnes statiques + Contact séparé */}
            {columns.map((c: FooterColumn) => (
              <div key={c.title}>
                <h4 className="text-sm font-bold uppercase tracking-wide text-foreground">{c.title}</h4>
                <ul className="mt-5 space-y-3">
                  {c.links.map((l: any) => {
                    const isExternal =
                      /^https?:\/\//i.test(l.href) ||
                      l.href.startsWith("mailto:") ||
                      l.href.startsWith("tel:") ||
                      l.href.startsWith("wa.me");
                    const className =
                      "text-sm text-muted-foreground transition-colors hover:text-primary inline-flex items-center gap-2";
                    if (isExternal && l.href) {
                      return (
                        <li key={l.href + l.label}>
                          <a href={l.href} className={className} target={/^https?:\/\//i.test(l.href) ? "_blank" : undefined} rel={/^https?:\/\//i.test(l.href) ? "noreferrer noopener" : undefined}>
                            {l.label}
                          </a>
                        </li>
                      );
                    }
                    if (!l.href) {
                      return (
                        <li key={l.href + l.label}>
                          <span className={className.replace("hover:text-primary", "")}>{l.label}</span>
                        </li>
                      );
                    }
                    return (
                      <li key={l.href + l.label}>
                        <Link href={l.href} className={className}>{l.label}</Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {/* Dernière colonne : Service Client (avec liens contact clickables) */}
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wide text-foreground">Service Client</h4>
              <ul className="mt-5 space-y-3">
                {contactLinks.map((l) => {
                  const isExternal =
                    /^https?:\/\//i.test(l.href) ||
                    l.href.startsWith("mailto:") ||
                    l.href.startsWith("tel:") ||
                    l.href.startsWith("wa.me");
                  const className =
                    "text-sm text-muted-foreground transition-colors hover:text-primary inline-flex items-center gap-2";
                  if (isExternal && l.href) {
                    return (
                      <li key={l.href + l.label}>
                        <a
                          href={l.href}
                          className={className}
                          target={l.href.startsWith("http") ? "_blank" : undefined}
                          rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
                        >
                          {l.icon === "whatsapp" && <MessageCircle className="h-4 w-4 text-green-600" />}
                          {l.icon === "email" && <Mail className="h-4 w-4 text-blue-600" />}
                          {l.icon === "phone" && <Phone className="h-4 w-4 text-orange-600" />}
                          {l.label}
                        </a>
                      </li>
                    );
                  }
                  return (
                    <li key={l.href + l.label}>
                      <span className={className.replace("hover:text-primary", "")}>
                        {l.icon === "whatsapp" && <MessageCircle className="h-4 w-4 text-green-600" />}
                        {l.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* ===== PAIEMENT & LIVRAISON ===== */}
          <div className="mt-12 grid grid-cols-1 gap-6 rounded-2xl border border-border bg-white p-5 shadow-sm sm:grid-cols-2 sm:items-center sm:gap-8 sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Modes de paiement acceptés</p>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <div
                    key={m.label}
                    title={m.label}
                    className={`flex h-9 w-14 items-center justify-center rounded-lg bg-gradient-to-br ${m.gradient} text-[10px] font-black text-white shadow-sm tracking-tight`}
                  >
                    {m.text}
                  </div>
                ))}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground ml-2 self-center">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-medium">100% sécurisé</span>
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Transporteurs partenaires</p>
              <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-muted-foreground">
                <span className="rounded-lg bg-orange-50 text-orange-700 border border-orange-100 px-3 py-1.5 tracking-tight">COLISSIMO</span>
                <span className="rounded-lg bg-red-50 text-red-700 border border-red-100 px-3 py-1.5 tracking-tight">CHRONOPOST</span>
                <span className="rounded-lg bg-yellow-50 text-yellow-800 border border-yellow-100 px-3 py-1.5 tracking-tight">DHL</span>
                <span className="rounded-lg bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 tracking-tight">MONDIAL RELAY</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== BOTTOM BAR ===== */}
      <div className="border-t border-border bg-white">
        <div className="container-app flex flex-col items-start justify-between gap-4 py-5 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} <span className="font-semibold text-foreground">{siteName}</span>. Tous droits réservés.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {legal.map((l) => (
              <Link
                key={l.href + l.label}
                href={l.href}
                className="transition-colors hover:text-primary hover:underline underline-offset-2"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ===== ACCENT BAR ===== */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-blue-500 to-indigo-500" />
    </footer>
  );
}
