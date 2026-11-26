"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { Filter, X } from "lucide-react";
import { Category, PartCondition } from "@/lib/types/database";

interface Props {
  params: Record<string, string | undefined>;
  categories: Category[];
}

const conditions: { value: PartCondition; label: string; color: string }[] = [
  { value: "bon", label: "Bon état", color: "bg-emerald-500" },
  { value: "correct", label: "Correct", color: "bg-amber-500" },
  { value: "pour_pieces", label: "Pour pièces", color: "bg-rose-500" },
];

export function SearchFilters({ params, categories }: Props) {
  const router = useRouter();
  const sp = useSearchParams();

  const [form, setForm] = useState({
    q: params.q ?? "",
    category: params.category ?? "",
    etat: params.etat ?? "",
    ville: params.ville ?? "",
    prixMin: params.prixMin ?? "",
    prixMax: params.prixMax ?? "",
    garanti: params.garanti === "1",
    brand: params.brand ?? "",
    vehicle: params.vehicle ?? "",
  });

  // Remet à jour le form si l'URL change
  useEffect(() => {
    setForm({
      q: sp.get("q") ?? "",
      category: sp.get("category") ?? "",
      etat: sp.get("etat") ?? "",
      ville: sp.get("ville") ?? "",
      prixMin: sp.get("prixMin") ?? "",
      prixMax: sp.get("prixMax") ?? "",
      garanti: sp.get("garanti") === "1",
      brand: sp.get("brand") ?? "",
      vehicle: sp.get("vehicle") ?? "",
    });
  }, [sp]);

  function push(next: Record<string, string | undefined | boolean>) {
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v === true) usp.set(k, "1");
      else if (v) usp.set(k, String(v));
    }
    const tri = sp.get("tri");
    if (tri) usp.set("tri", tri);
    router.push(`/recherche?${usp.toString()}`);
  }

  function applyField(field: string, value: string) {
    push({ ...form, [field]: value });
  }

  function toggleEtat(value: string) {
    const next = form.etat === value ? "" : value;
    setForm((f) => ({ ...f, etat: next }));
    push({ ...form, etat: next });
  }

  function resetAll() {
    router.push("/recherche");
  }

  const hasFilters = useMemo(
    () => Boolean(form.q || form.category || form.etat || form.ville || form.prixMin || form.prixMax || form.garanti),
    [form],
  );

  return (
    <div className="space-y-5 rounded-xl border border-border bg-white p-4 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Filter className="h-4 w-4" /> Filtres
        </h3>
        {hasFilters && (
          <button onClick={resetAll} className="text-xs text-muted-foreground hover:text-primary">
            Tout effacer
          </button>
        )}
      </div>

      {/* Recherche texte */}
      <div>
        <input
          type="text"
          placeholder="Mots-clés, référence OEM..."
          value={form.q}
          onChange={(e) => setForm((f) => ({ ...f, q: e.target.value }))}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyField("q", form.q);
          }}
          className="h-10 w-full rounded-lg border border-input bg-slate-50 px-3 text-sm focus:border-primary focus:bg-white focus:outline-none"
        />
        <button
          onClick={() => applyField("q", form.q)}
          className="mt-1.5 w-full rounded-md bg-primary py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Rechercher
        </button>
      </div>

      {/* Catégorie */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">Catégorie</p>
        <select
          value={form.category}
          onChange={(e) => applyField("category", e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm focus:border-primary focus:outline-none"
        >
          <option value="">Toutes</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </select>
      </div>

      {/* État */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">État</p>
        <div className="flex flex-wrap gap-1.5">
          {conditions.map((c) => (
            <button
              key={c.value}
              onClick={() => toggleEtat(c.value)}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                form.etat === c.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-white text-muted-foreground hover:border-primary/30"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${c.color}`} />
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Prix */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">Prix (€)</p>
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder="Min"
            value={form.prixMin}
            onChange={(e) => setForm((f) => ({ ...f, prixMin: e.target.value }))}
            className="h-9 w-full rounded-md border border-input bg-slate-50 px-2 text-sm focus:border-primary focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            inputMode="numeric"
            placeholder="Max"
            value={form.prixMax}
            onChange={(e) => setForm((f) => ({ ...f, prixMax: e.target.value }))}
            className="h-9 w-full rounded-md border border-input bg-slate-50 px-2 text-sm focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
        <button
          onClick={() => {
            const next = { ...form };
            push(next);
          }}
          className="mt-1.5 w-full rounded-md bg-slate-100 py-1 text-xs font-medium hover:bg-slate-200"
        >
          Appliquer le prix
        </button>
      </div>

      {/* Localisation */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">Localisation</p>
        <input
          type="text"
          placeholder="Ville ou code postal"
          value={form.ville}
          onChange={(e) => setForm((f) => ({ ...f, ville: e.target.value }))}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyField("ville", form.ville);
          }}
          className="h-9 w-full rounded-md border border-input bg-slate-50 px-2 text-sm focus:border-primary focus:bg-white focus:outline-none"
        />
      </div>

      {/* Garanti */}
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.garanti}
          onChange={(e) => {
            setForm((f) => ({ ...f, garanti: e.target.checked }));
            push({ ...form, garanti: e.target.checked ? "1" : "" });
          }}
          className="h-4 w-4 accent-primary"
        />
        Pièces garanties seulement
      </label>

      {/* Filtres actifs */}
      {hasFilters && (
        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-semibold text-foreground">Filtres actifs</p>
          <div className="flex flex-wrap gap-1.5">
            {form.q && (
              <FilterChip label={`« ${form.q} »`} onClear={() => applyField("q", "")} />
            )}
            {form.category && (
              <FilterChip
                label={categories.find((c) => c.id === form.category)?.nom ?? "Catégorie"}
                onClear={() => applyField("category", "")}
              />
            )}
            {form.etat && (
              <FilterChip
                label={conditions.find((c) => c.value === form.etat)?.label ?? form.etat}
                onClear={() => toggleEtat(form.etat)}
              />
            )}
            {form.ville && (
              <FilterChip label={form.ville} onClear={() => applyField("ville", "")} />
            )}
            {(form.prixMin || form.prixMax) && (
              <FilterChip
                label={`${form.prixMin || "0"} € - ${form.prixMax || "∞"} €`}
                onClear={() => {
                  setForm((f) => ({ ...f, prixMin: "", prixMax: "" }));
                  push({ ...form, prixMin: "", prixMax: "" });
                }}
              />
            )}
            {form.garanti && (
              <FilterChip
                label="Garanti"
                onClear={() => {
                  setForm((f) => ({ ...f, garanti: false }));
                  push({ ...form, garanti: "" });
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
      {label}
      <button onClick={onClear} className="hover:text-destructive">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
