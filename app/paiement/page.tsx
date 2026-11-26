'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Phone, Mail, MessageCircle, AlertCircle } from 'lucide-react';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_CONTACT || '+33774027413';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}?text=Bonjour, je souhaite effectuer un paiement.`;

export default function PaymentMaintenancePage() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = WHATSAPP_URL;
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        {/* Icon */}
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="relative bg-gradient-to-br from-amber-100 to-orange-100 rounded-full p-6">
              <AlertCircle className="h-16 w-16 text-amber-600" />
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Paiement en Cours</h1>
        <p className="text-gray-600 mb-8">
          Notre système de paiement est actuellement en maintenance. Nous vous rediririgeons vers WhatsApp pour finaliser votre paiement en toute sécurité.
        </p>

        {/* Status */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <p className="text-blue-800 text-sm">
            <span className="inline-block animate-spin mr-2">⚙️</span>
            Redirection en cours vers WhatsApp...
          </p>
        </div>

        {/* Contact Methods */}
        <div className="space-y-4 mb-8">
          <a
            href={WHATSAPP_URL}
            className="flex items-center justify-center gap-3 w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
            Ouvrir WhatsApp
          </a>

          <a
            href={`tel:${WHATSAPP_NUMBER}`}
            className="flex items-center justify-center gap-3 w-full border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
          >
            <Phone className="h-5 w-5" />
            Appeler
          </a>

          <a
            href={`mailto:${process.env.NEXT_PUBLIC_PAYMENT_EMAIL || 'yolande1429@hotmail.com'}`}
            className="flex items-center justify-center gap-3 w-full border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
          >
            <Mail className="h-5 w-5" />
            Envoyer un Email
          </a>
        </div>

        {/* Info Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-left">
          <h3 className="font-semibold text-gray-900 mb-3">Comment finaliser votre paiement :</h3>
          <ol className="space-y-2 text-sm text-gray-700">
            <li>
              <span className="font-semibold">1.</span> Cliquez sur le bouton WhatsApp ci-dessus
            </li>
            <li>
              <span className="font-semibold">2.</span> Communiquez vos détails de commande à notre assistant
            </li>
            <li>
              <span className="font-semibold">3.</span> Choisissez votre méthode de paiement préférée
            </li>
            <li>
              <span className="font-semibold">4.</span> Confirmez votre transaction de manière sécurisée
            </li>
          </ol>
        </div>

        {/* Footer */}
        <div className="text-xs text-gray-500 space-y-1 border-t pt-6">
          <p>
            <span className="font-semibold">WhatsApp :</span> {WHATSAPP_NUMBER}
          </p>
          <p>
            <span className="font-semibold">Email :</span> {process.env.NEXT_PUBLIC_PAYMENT_EMAIL || 'yolande1429@hotmail.com'}
          </p>
          <p className="text-xs italic mt-4">
            Vous serez redirigé automatiquement dans quelques secondes...
          </p>
        </div>

        {/* Back Link */}
        <Link
          href="/panier"
          className="inline-block mt-6 text-sm text-gray-600 hover:text-gray-900 underline"
        >
          ← Retour au panier
        </Link>
      </div>
    </div>
  );
}
