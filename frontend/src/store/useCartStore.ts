import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import type { CartItem } from '@/types/cart';
import { MAX_QUANTITY } from '@/utils/constants';

interface CartState {
  items: CartItem[];

  totalCount: () => number;
  totalAmount: () => number;

  addItem: (dish: Omit<CartItem, 'localId' | 'quantity'> & { quantity?: number }) => void;
  removeItem: (localId: string) => void;
  updateQuantity: (localId: string, quantity: number) => void;
  clearCart: () => void;
  syncStock: (dishId: number, newStock: number) => void;
  reorder: (items: CartItem[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      totalCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      totalAmount: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      addItem: (dish) => {
        set((state) => {
          const existing = state.items.find((i) => i.dishId === dish.dishId);
          if (existing) {
            const newQty = existing.quantity + (dish.quantity ?? 1);
            return {
              items: state.items.map((i) =>
                i.dishId === dish.dishId
                  ? { ...i, quantity: Math.min(newQty, i.stock) }
                  : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...dish, localId: nanoid(8), quantity: dish.quantity ?? 1 },
            ],
          };
        });
      },

      removeItem: (localId) =>
        set((state) => ({ items: state.items.filter((i) => i.localId !== localId) })),

      updateQuantity: (localId, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.localId === localId
                ? { ...i, quantity: Math.min(Math.max(quantity, 0), i.stock) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),

      clearCart: () => set({ items: [] }),

      syncStock: (dishId, newStock) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.dishId === dishId
              ? { ...i, stock: newStock, quantity: Math.min(i.quantity, newStock) }
              : i
          ),
        })),

      reorder: (items) => set({ items }),
    }),
    {
      name: 'canteen-cart',
      version: 1,
    }
  )
);
