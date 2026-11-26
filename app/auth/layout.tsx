import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-2">
      {/* Form side */}
      <div className="flex items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 inline-flex items-center gap-2">
            <BrandLogo />
          </Link>
          {children}
        </div>
      </div>

      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary to-blue-700 lg:block">
        <div className="absolute inset-0">
          <div className="absolute -top-20 -right-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-10 -left-20 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-center p-12 text-white">
          <h2 className="text-3xl font-bold leading-tight">
            La marketplace de référence<br />des pièces auto d'occasion
          </h2>
          <p className="mt-4 max-w-md text-blue-100">
            Rejoignez des milliers d'acheteurs et de vendeurs sur Autori-Cambi. Pièces garanties,
            paiements sécurisés, livraison rapide partout en France.
          </p>

          <ul className="mt-10 space-y-4">
            {[
              { icon: ShieldCheck, title: "Pièces garanties jusqu'à 12 mois", text: "Toutes les pièces sont contrôlées par nos vendeurs vérifiés." },
              { icon: Truck, title: "Expédition sous 48h", text: "Colis livré rapidement partout en France métropolitaine." },
              { icon: RotateCcw, title: "Retour sous 14 jours", text: "Pas satisfait ? Vous disposez d'un droit de retour de 14 jours." },
            ].map((f) => (
              <li key={f.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <f.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{f.title}</p>
                  <p className="text-sm text-blue-100">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
