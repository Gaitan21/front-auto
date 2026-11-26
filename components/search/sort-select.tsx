"use client";

import { SlidersHorizontal } from "lucide-react";

const options = [
  { value: "recent", label: "Plus récent" },
  { value: "prix_asc", label: "Prix croissant" },
  { value: "prix_desc", label: "Prix décroissant" },
  { value: "populaire", label: "Popularité" },
];

export function SortSelect({ current }: { current: string }) {
  return (
    <form className="inline-flex items-center gap-2">
      <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
      <select
        name="tri"
        defaultValue={current}
        onChange={(e) => {
          const url = new URL(window.location.href);
          if (e.target.value === "recent") url.searchParams.delete("tri");
          else url.searchParams.set("tri", e.target.value);
          url.searchParams.delete("page");
          window.location.href = url.toString();
        }}
        className="h-9 rounded-md border border-input bg-white px-3 text-sm focus:border-primary focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </form>
  );
}
