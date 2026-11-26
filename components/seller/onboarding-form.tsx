"use client";

import { useState, FormEvent } from "react";
import { toast } from "sonner";
import { Loader2, Store, MapPin, FileText } from "lucide-react";
import { getStoredAuthToken } from "@/lib/backend-config";

interface Props {
  userId: string;
  email: string;
  onCreated: () => void;
}

export function OnboardingSellerForm({ email, onCreated }: Props) {
  const [form, setForm] = useState({
    nom_boutique: "",
    description: "",
    telephone: "",
    siret: "",
    adresse: "",
    ville: "",
    code_postal: "",
  });
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const token = getStoredAuthToken();

      // Crée le profil vendeur via l'API Spring Boot
      const response = await fetch(`${window.location.origin}/api/proxy/api/sellers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          nomBoutique: form.nom_boutique,
          description: form.description || null,
          telephone: form.telephone || null,
          ville: form.ville || null,
          siret: form.siret || null,
          adresse: form.adresse || null,
          codePostal: form.code_postal || null,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Erreur création vendeur:", response.status, errorText);
        toast.error("Impossible de créer le profil vendeur");
        return;
      }

      toast.success("Profil vendeur créé ! En attente de validation.");
      onCreated();
    } catch (err) {
      console.error("Erreur lors de la création du profil vendeur:", err);
      toast.error("Impossible de créer le profil vendeur");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-app py-10">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Devenir vendeur</h1>
              <p className="text-sm text-muted-foreground">Renseignez les informations de votre entreprise.</p>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
            Votre compte vendeur sera examiné par notre équipe (généralement sous 48h). Vous pourrez créer des annonces dès validation.
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Nom de la boutique" icon={Store} value={form.nom_boutique} onChange={(v) => setForm({ ...form, nom_boutique: v })} required />
              <Field label="SIRET (14 chiffres)" icon={FileText} value={form.siret} onChange={(v) => setForm({ ...form, siret: v })} />
              <div className="sm:col-span-2">
                <Field label="Adresse" icon={MapPin} value={form.adresse} onChange={(v) => setForm({ ...form, adresse: v })} />
              </div>
              <Field label="Ville" icon={MapPin} value={form.ville} onChange={(v) => setForm({ ...form, ville: v })} />
              <Field label="Code postal" icon={FileText} value={form.code_postal} onChange={(v) => setForm({ ...form, code_postal: v })} />
              <div className="sm:col-span-2">
                <Field label="Téléphone professionnel" icon={FileText} type="tel" value={form.telephone} onChange={(v) => setForm({ ...form, telephone: v })} />
              </div>
            </div>

            <button type="submit" disabled={loading || !form.nom_boutique} className="btn-primary w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Créer mon profil vendeur"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({
  label, icon: Icon, value, onChange, required, type = "text",
}: {
  label: string; icon: React.ElementType; value: string; onChange: (v: string) => void; required?: boolean; type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}{required && <span className="text-destructive"> *</span>}
      </span>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type={type}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-base pl-10"
        />
      </div>
    </label>
  );
}
