'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { Part } from '@/lib/types/database';

export interface CartLine {
  partId: string;
  sellerId: string;
  sellerName: string;
  titre: string;
  prix: number;
  photo: string | null;
  ville: string | null;
  quantite: number;
  stock: number;
}

interface CartContextValue {
  items: CartLine[];
  totalItems: number;
  totalPrice: number;
  addItem: (part: Part, sellerName: string, qty?: number) => void;
  removeItem: (partId: string) => void;
  updateQty: (partId: string, qty: number) => void;
  clear: () => void;
  groupBySeller: () => Record<string, { sellerId: string; sellerName: string; lines: CartLine[]; subtotal: number }>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = 'pieces_auto_cart_v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, hydrated]);

  const addItem = useCallback((part: Part, sellerName: string, qty = 1) => {
    setItems(prev => {
      const existing = prev.find(l => l.partId === part.id);
      const photo = part.photos?.[0] ?? null;
      if (existing) {
        return prev.map(l => l.partId === part.id ? { ...l, quantite: Math.min(l.quantite + qty, part.stock) } : l);
      }
      return [
        ...prev,
        {
          partId: part.id,
          sellerId: part.seller_id,
          sellerName,
          titre: part.titre,
          prix: Number(part.prix),
          photo,
          ville: part.ville,
          quantite: Math.min(qty, part.stock),
          stock: part.stock,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((partId: string) => {
    setItems(prev => prev.filter(l => l.partId !== partId));
  }, []);

  const updateQty = useCallback((partId: string, qty: number) => {
    setItems(prev => prev.map(l => l.partId === partId ? { ...l, quantite: Math.max(1, Math.min(qty, l.stock)) } : l));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((n, l) => n + l.quantite, 0);
  const totalPrice = items.reduce((n, l) => n + l.prix * l.quantite, 0);

  const groupBySeller = useCallback(() => {
    const groups: Record<string, { sellerId: string; sellerName: string; lines: CartLine[]; subtotal: number }> = {};
    for (const l of items) {
      if (!groups[l.sellerId]) {
        groups[l.sellerId] = { sellerId: l.sellerId, sellerName: l.sellerName, lines: [], subtotal: 0 };
      }
      groups[l.sellerId].lines.push(l);
      groups[l.sellerId].subtotal += l.prix * l.quantite;
    }
    return groups;
  }, [items]);

  return (
    <CartContext.Provider value={{ items, totalItems, totalPrice, addItem, removeItem, updateQty, clear, groupBySeller }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
