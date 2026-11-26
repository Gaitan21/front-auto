// Configuration des contacts et informations de l'entreprise

export const CONTACTS = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_CONTACT || '+33774027413',
  email: process.env.NEXT_PUBLIC_EMAIL_CONTACT || 'autoricambi38@gmail.com',
  paymentEmail: process.env.NEXT_PUBLIC_PAYMENT_EMAIL || 'yolande1429@hotmail.com',
} as const;

export const WHATSAPP_URL = (message?: string) => {
  const phone = CONTACTS.whatsapp.replace(/\D/g, '');
  const text = message || 'Bonjour, j\'ai une question...';
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

export const EMAIL_SUPPORT = {
  general: CONTACTS.email,
  payment: CONTACTS.paymentEmail,
} as const;
