"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Filter, X } from "lucide-react";
import { Category, PartCondition } from "@/lib/types/database";

interface Props {
  categoryId: string;
  allCategories: Category[];
  currentSlug: string;
  count: number;
}

const conditions: { value: PartCondition; label: string }[] = [
  { value: "bon", label: "Bon état" },
  { value: "correct", label: "Correct" },
  { value: "pour_pieces", label: "Pour pièces" },
];

export function CategoryFilters({ categoryId, allCategories, currentSlug, count }: Props) {
  const router = useRouter();
  const params = useSearchParams();

  const [etat, setEtat] = useState<string>(params.get("etat") ?? "");
  const [prixMin, setPrixMin] = useState<string>(params.get("prixMin") ?? "");
  const [prixMax, setPrixMax] = useState<string>(params.get("prixMax") ?? "");
  const [garanti, setGaranti] = useState<boolean>(params.get("garanti") === "1");
  const [ville, setVille] = useState<string>(params.get("ville") ?? "");

  function apply(p?: Record<string, string | undefined>) {
    const next = new URLSearchParams(params.toString());
    const setters = p ?? {
      etat,
      prixMin,
      prixMax,
      garanti: garanti ? "1" : "",
      ville,
    };
    for (const [k, v] of Object.entries(setters)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.push(`/pieces/${currentSlug}?${next.toString()}`);
  }

  function reset() {
    setEtat("");
    setPrixMin("");
    setPrixMax("");
    setGaranti(false);
    setVille("");
    router.push(`/pieces/${currentSlug}`);
  }

  return (
    <div className="space-y-5 rounded-xl border border-border bg-white p-4 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Filter className="h-4 w-4" /> Filtres
        </h3>
        <button onClick={reset} className="text-xs text-muted-foreground hover:text-primary">
          Réinitialiser
        </button>
      </div>

      <p className="text-xs text-muted-foreground">{count} résultat{count > 1 ? "s" : ""}</p>

      {/* État */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">État</p>
        <div className="space-y-1.5">
          {conditions.map((c) => (
            <label key={c.value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="etat"
                checked={etat === c.value}
                onChange={() => {
                  setEtat(c.value);
                  apply({ etat: c.value, prixMin, prixMax, garanti: garanti ? "1" : "", ville });
                }}
                className="h-4 w-4 accent-primary"
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>

      {/* Prix */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">Prix (€)</p>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={prixMin}
            onChange={(e) => setPrixMin(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-slate-50 px-2 text-sm focus:border-primary focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            placeholder="Max"
            value={prixMax}
            onChange={(e) => setPrixMax(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-slate-50 px-2 text-sm focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
        <button
          onClick={() => apply()}
          className="mt-2 w-full rounded-md bg-slate-100 py-1.5 text-xs font-medium hover:bg-slate-200"
        >
          Appliquer
        </button>
      </div>

      {/* Ville */}
      <div>
        <p className="mb-2 text-xs font-semibold text-foreground">Localisation</p>
        <input
          type="text"
          placeholder="Ville ou code postal"
          value={ville}
          onChange={(e) => setVille(e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-slate-50 px-2 text-sm focus:border-primary focus:bg-white focus:outline-none"
        />
      </div>

      {/* Garanti */}
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={garanti}
          onChange={(e) => {
            setGaranti(e.target.checked);
            apply({ etat, prixMin, prixMax, garanti: e.target.checked ? "1" : "", ville });
          }}
          className="h-4 w-4 accent-primary"
        />
        Pièces garanties seulement
      </label>

      <div className="border-t border-border pt-3">
        <p className="mb-2 text-xs font-semibold text-foreground">Autres catégories</p>
        <div className="space-y-1">
          {allCategories.filter((c) => c.id !== categoryId).slice(0, 6).map((c) => (
            <Link
              key={c.id}
              href={`/pieces/${c.slug}`}
              className="block rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-slate-100 hover:text-primary"
            >
              {c.nom}
            </Link>
          ))}
          <Link href="/pieces" className="block rounded-md px-2 py-1.5 text-xs font-medium text-primary hover:underline">
            Toutes les catégories →
          </Link>
        </div>
      </div>
    </div>
  );
}
