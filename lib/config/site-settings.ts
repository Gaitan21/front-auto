export interface SiteSettings {
  whatsapp: string;
  whatsapp_url: string;
  phone: string;
  email: string;
  payment_email: string;
  site_name: string;
  tagline: string;
  hero_count_pieces: string;
  trust_items: TrustItem[];
  hero_cta_title: string;
  hero_cta_subtitle: string;
  seller_cta_title: string;
  seller_cta_subtitle: string;
  social: {
    instagram: string;
    facebook: string;
    twitter: string;
    youtube: string;
  };
  footer_columns: FooterColumn[];
  legal_links: FooterLink[];
}

export interface TrustItem {
  title: string;
  text: string;
  color: string;
  icon: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterLink {
  label: string;
  href: string;
  icon?: 'whatsapp' | 'email' | 'phone';
}

export const EMPTY_SITE_SETTINGS: SiteSettings = {
  whatsapp: '',
  whatsapp_url: '',
  phone: '',
  email: '',
  payment_email: '',
  site_name: '',
  tagline: '',
  hero_count_pieces: '',
  trust_items: [],
  hero_cta_title: '',
  hero_cta_subtitle: '',
  seller_cta_title: '',
  seller_cta_subtitle: '',
  social: {
    instagram: '',
    facebook: '',
    twitter: '',
    youtube: '',
  },
  footer_columns: [],
  legal_links: [],
};

function normalizePhone(p: string) {
  return (p || '').replace(/\D/g, '');
}

export function buildWhatsAppUrl(phone: string, message?: string) {
  const p = normalizePhone(phone);
  if (!p) return '';
  const text = message || 'Bonjour, j\'ai une question...';
  return `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
}

export function mergeSettingsWithFallback(rows: any[] | null | undefined, fallback: SiteSettings = EMPTY_SITE_SETTINGS): SiteSettings {
  const kv: Record<string, string> = {};
  (rows ?? []).forEach((r: any) => {
    if (r && r.key) kv[String(r.key)] = r.value == null ? '' : String(r.value);
  });

  const whatsapp = kv.whatsapp || fallback.whatsapp;
  const phone    = kv.phone || kv.whatsapp || fallback.phone;
  const email    = kv.email || fallback.email;
  const payment_email = kv.payment_email || fallback.payment_email;

  const wa = buildWhatsAppUrl(whatsapp);

  let trust_items = fallback.trust_items;
  if (kv.trust_items) {
    try { trust_items = JSON.parse(kv.trust_items); } catch {}
  }

  let footer_columns = fallback.footer_columns;
  if (kv.footer_columns) {
    try { footer_columns = JSON.parse(kv.footer_columns); } catch {}
  }

  let legal_links = fallback.legal_links;
  if (kv.legal_links) {
    try { legal_links = JSON.parse(kv.legal_links); } catch {}
  }

  let social = fallback.social;
  if (kv.social) {
    try { social = { ...fallback.social, ...JSON.parse(kv.social) }; } catch {}
  }

  footer_columns = (footer_columns || []).map((col) => ({
    ...col,
    links: (col.links || []).map((l) => {
      let label = (l.label || '')
        .replace(/##WHATSAPP##/g, whatsapp)
        .replace(/##PHONE##/g, phone)
        .replace(/##EMAIL##/g, email);
      let href = (l.href || '')
        .replace(/##WHATSAPP##/g, wa)
        .replace(/##PHONE##/g, phone)
        .replace(/##EMAIL##/g, email);
      if (l.href === '##WHATSAPP##') href = wa;
      return { ...l, label, href };
    }),
  }));

  return {
    whatsapp,
    whatsapp_url: wa,
    phone,
    email,
    payment_email,
    site_name:          kv.site_name          || fallback.site_name,
    tagline:            kv.tagline            || fallback.tagline,
    hero_count_pieces:  kv.hero_count_pieces  || fallback.hero_count_pieces,
    trust_items,
    hero_cta_title:     kv.hero_cta_title     || fallback.hero_cta_title,
    hero_cta_subtitle:  kv.hero_cta_subtitle  || fallback.hero_cta_subtitle,
    seller_cta_title:   kv.seller_cta_title   || fallback.seller_cta_title,
    seller_cta_subtitle: kv.seller_cta_subtitle || fallback.seller_cta_subtitle,
    social,
    footer_columns,
    legal_links,
  };
}
