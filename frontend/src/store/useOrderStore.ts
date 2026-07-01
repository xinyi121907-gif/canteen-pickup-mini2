import { create } from 'zustand';
import type { OrderStatus } from '@/types/order';

interface TrackedOrder {
  orderId: number;
  pickupNo: string;
  status: OrderStatus;
}

interface OrderState {
  currentOrder: TrackedOrder | null;
  alertVisible: boolean;
  dismissedOrders: Set<number>;
  setCurrentOrder: (order: TrackedOrder | null) => void;
  updateStatus: (status: OrderStatus) => void;
  showAlert: () => void;
  dismissAlert: (orderId: number) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  currentOrder: null,
  alertVisible: false,
  dismissedOrders: new Set(),

  setCurrentOrder: (order) => set({ currentOrder: order }),
  updateStatus: (status) =>
    set((state) => ({
      currentOrder: state.currentOrder ? { ...state.currentOrder, status } : null,
    })),
  showAlert: () => set({ alertVisible: true }),
  dismissAlert: (orderId) =>
    set((state) => {
      const next = new Set(state.dismissedOrders);
      next.add(orderId);
      return { alertVisible: false, dismissedOrders: next };
    }),
}));
