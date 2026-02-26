import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: bigint;
  quantity: bigint;
}

interface CartStore {
  items: CartItem[];
  addItem: (productId: bigint, quantity: bigint) => void;
  removeItem: (productId: bigint) => void;
  updateQuantity: (productId: bigint, quantity: bigint) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId, quantity) =>
        set((state) => {
          const existingItem = state.items.find((item) => item.productId === productId);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.productId === productId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          return { items: [...state.items, { productId, quantity }] };
        }),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        items: state.items.map((item) => ({
          productId: item.productId.toString(),
          quantity: item.quantity.toString(),
        })),
      }),
      merge: (persistedState: any, currentState) => ({
        ...currentState,
        items: (persistedState?.items || []).map((item: any) => ({
          productId: BigInt(item.productId),
          quantity: BigInt(item.quantity),
        })),
      }),
    }
  )
);
