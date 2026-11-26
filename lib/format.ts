import { PartCondition } from "@/lib/types/database";

export function formatPrice(n: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(n) || 0);
}

export function formatCondition(c: string): { label: string; color: string } {
  switch (c as PartCondition) {
    case "bon":
      return { label: "Bon état", color: "bg-emerald-100 text-emerald-700 border-emerald-200" };
    case "correct":
      return { label: "Correct", color: "bg-amber-100 text-amber-700 border-amber-200" };
    case "pour_pieces":
      return { label: "Pour pièces", color: "bg-rose-100 text-rose-700 border-rose-200" };
    default:
      return { label: c, color: "bg-slate-100 text-slate-700 border-slate-200" };
  }
}

export function garantieBadge(months: number): { label: string; visible: boolean } {
  if (!months || months <= 0) return { label: "", visible: false };
  return { label: `Garanti ${months} mois`, visible: true };
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
