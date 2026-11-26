"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import { toast } from "sonner";
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader2, Check } from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    password: "",
    confirm: "",
    vendeur: false,
    accept: false,
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    number: /[0-9]/.test(form.password),
  };
  const passwordScore = Object.values(passwordChecks).filter(Boolean).length;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    if (passwordScore < 3) {
      toast.error("Mot de passe trop faible");
      return;
    }
    if (!form.accept) {
      toast.error("Veuillez accepter les conditions générales");
      return;
    }

    setLoading(true);
    const { error } = await signUp(form.email.trim(), form.password, {
      prenom: form.prenom,
      nom: form.nom,
      telephone: form.telephone,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || "Inscription échouée");
      return;
    }
    toast.success("Compte créé avec succès");
    router.push(form.vendeur ? "/vendeur/dashboard?onboarding=1" : "/compte");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Créer un compte</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Achetez et vendez des pièces auto d'occasion en toute confiance.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom" icon={User} value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
          <Field label="Nom" icon={User} value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
        </div>

        <Field label="Email" icon={Mail} type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />

        <Field label="Téléphone (optionnel)" icon={Phone} type="tel" value={form.telephone} onChange={(v) => setForm({ ...form, telephone: v })} />

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Mot de passe</span>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type={showPass ? "text" : "password"}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="input-base pl-10 pr-10"
            />
            <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {/* Indicateur robustesse */}
          {form.password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full ${
                      i < passwordScore
                        ? passwordScore === 1 ? "bg-rose-500" : passwordScore === 2 ? "bg-amber-500" : "bg-emerald-500"
                        : "bg-border"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                {passwordScore <= 1 ? "Faible" : passwordScore === 2 ? "Moyen" : "Fort"}
              </span>
            </div>
          )}
        </label>

        <Field label="Confirmer le mot de passe" icon={Lock} type={showPass ? "text" : "password"} value={form.confirm} onChange={(v) => setForm({ ...form, confirm: v })} required />

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-slate-50 p-3 text-sm">
          <input
            type="checkbox"
            checked={form.vendeur}
            onChange={(e) => setForm({ ...form, vendeur: e.target.checked })}
            className="h-4 w-4 accent-primary"
          />
          <span>
            <span className="font-medium">Je souhaite aussi devenir vendeur</span>
            <span className="block text-xs text-muted-foreground">Casse auto, garage, négociant.</span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={form.accept}
            onChange={(e) => setForm({ ...form, accept: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-primary"
            required
          />
          <span>J'accepte les <Link href="/" className="text-primary hover:underline">conditions générales</Link> et la <Link href="/" className="text-primary hover:underline">politique de confidentialité</Link>.</span>
        </label>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Créer mon compte"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà inscrit ?{" "}
        <Link href="/auth/connexion" className="font-semibold text-primary hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  icon: Icon,
  value,
  onChange,
  required,
  type = "text",
}: {
  label: string;
  icon: React.ElementType;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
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
