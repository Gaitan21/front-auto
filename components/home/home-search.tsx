"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronDown, Loader2, Wrench } from "lucide-react";
import { supabaseClient } from "@/lib/supabase/client";
import { Brand, Category, Vehicle } from "@/lib/types/database";

interface Props {
  brands: Brand[];
  categories: Category[];
}

export function HomeSearch({ brands, categories }: Props) {
  const router = useRouter();
  const [brandId, setBrandId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);

  useEffect(() => {
    if (!brandId) {
      setVehicles([]);
      setVehicleId("");
      return;
    }
    let cancelled = false;

    async function loadVehicles() {
      setLoadingVehicles(true);
      const { data } = await supabaseClient
        .from("vehicles")
        .select("*")
        .eq("brand_id", brandId)
        .order("modele")
        .order("motorisation");

      if (!cancelled) {
        setVehicles((data ?? []) as Vehicle[]);
        setLoadingVehicles(false);
      }
    }

    void loadVehicles();

    return () => {
      cancelled = true;
    };
  }, [brandId]);

  function submit() {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (categoryId) params.set("category", categoryId);
    if (vehicleId) params.set("vehicle", vehicleId);
    if (brandId) params.set("brand", brandId);
    router.push(`/recherche?${params.toString()}`);
  }

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-white p-3 shadow-xl shadow-primary/5 sm:p-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {/* Marque */}
        <SelectField
          icon={<Wrench className="h-4 w-4" />}
          label="Marque"
          value={brandId}
          onChange={(v) => {
            setBrandId(v);
            setVehicleId("");
          }}
          options={brands.map((b) => ({ value: b.id, label: b.nom }))}
          placeholder="Toutes marques"
        />

        {/* Modèle */}
        <SelectField
          icon={<Search className="h-4 w-4" />}
          label="Modèle"
          value={vehicleId}
          onChange={setVehicleId}
          options={vehicles.map((v) => ({
            value: v.id,
            label: `${v.modele}${v.motorisation ? ` · ${v.motorisation}` : ""}${v.annee_debut ? ` (${v.annee_debut}${v.annee_fin ? `-${v.annee_fin}` : "+"})` : ""}`,
          }))}
          placeholder={loadingVehicles ? "Chargement..." : brandId ? "Tous modèles" : "Choisir d'abord une marque"}
          disabled={!brandId || loadingVehicles}
          loading={loadingVehicles}
        />

        {/* Catégorie */}
        <SelectField
          icon={<Wrench className="h-4 w-4" />}
          label="Catégorie"
          value={categoryId}
          onChange={setCategoryId}
          options={categories.map((c) => ({ value: c.id, label: c.nom }))}
          placeholder="Toutes catégories"
        />

        {/* Bouton */}
        <button
          onClick={submit}
          className="btn-primary h-[52px] w-full text-sm"
        >
          <Search className="h-4 w-4" />
          Rechercher
        </button>
      </div>

      {/* Champ texte libre */}
      <div className="mt-2 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Ou recherchez par mot-clé, référence OEM..."
            className="h-10 w-full rounded-lg border border-input bg-slate-50 pl-10 pr-3 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-white focus-visible:outline-none"
          />
        </div>
      </div>

      {/* Suggestions populaires */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">Suggestions :</span>
        {["Moteur 1.6 HDi", "Boîte automatique", "Phare avant gauche", "Turbo", "Embrayage"].map((s) => (
          <button
            key={s}
            onClick={() => {
              setKeyword(s);
              const params = new URLSearchParams();
              params.set("q", s);
              router.push(`/recherche?${params.toString()}`);
            }}
            className="rounded-full bg-slate-100 px-2.5 py-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function SelectField({
  icon,
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <label className="group relative block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
        </span>
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="h-[52px] w-full appearance-none rounded-lg border border-input bg-slate-50 pl-10 pr-9 text-sm font-medium text-foreground transition-colors focus:border-primary focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </label>
  );
}
