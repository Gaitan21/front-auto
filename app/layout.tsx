import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/lib/supabase/auth-provider";
import { CartProvider } from "@/lib/cart/cart-context";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SonnerToaster } from "@/components/layout/sonner-toaster";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "Autori-Cambi — Marketplace de pièces auto d'occasion",
    template: "%s · Autori-Cambi",
  },
  description:
    "Achetez et vendez des pièces détachées d'occasion d'origine garanties. Moteurs, boîtes de vitesses, carrosserie, freinage pour Renault, Peugeot, Volkswagen, BMW et plus.",
  keywords: ["pièces auto occasion", "pièces détachées", "casse auto", "pièces véhicule", "Autori-Cambi"],
  openGraph: {
    title: "Autori-Cambi — Marketplace de pièces auto d'occasion",
    description: "Pièces détachées d'occasion garanties, vendues par des professionnels vérifiés.",
    type: "website",
    locale: "fr_FR",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="min-h-screen flex flex-col font-sans">
        <AuthProvider>
          <CartProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <SonnerToaster />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
