'use client';

import Link from 'next/link';
import { AlertTriangle, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-app py-20">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-100">
          <AlertTriangle className="h-12 w-12 text-amber-600" />
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight">Catégorie introuvable</h1>
        <p className="mt-3 text-muted-foreground">
          Cette catégorie de pièces n'existe pas ou a été supprimée. Consultez nos catégories disponibles.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/pieces" className="btn-primary inline-flex items-center justify-center gap-2">
            <Search className="h-4 w-4" />
            Voir toutes les catégories
          </Link>
          <Link href="/" className="btn-secondary inline-flex items-center justify-center gap-2">
            <Home className="h-4 w-4" />
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
