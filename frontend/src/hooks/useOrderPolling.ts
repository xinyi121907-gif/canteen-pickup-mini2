import { useEffect, useRef } from 'react';
import { fetchOrderStatus } from '@/api/orders';
import { useOrderStore } from '@/store/useOrderStore';
import { POLLING_INTERVAL } from '@/utils/constants';

/**
 * Poll order status every N seconds.
 * Shows alert when status changes to "ready".
 */
export function useOrderPolling(orderId: number | null) {
  const { updateStatus, showAlert, dismissedOrders } = useOrderStore();
  const prevStatusRef = useRef<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const poll = async () => {
      try {
        const result = await fetchOrderStatus(orderId);
        if (!result) return;

        const newStatus = result.status;
        if (
          prevStatusRef.current &&
          prevStatusRef.current !== newStatus
        ) {
          updateStatus(newStatus as any);
          if (
            newStatus === 'ready' &&
            !dismissedOrders.has(orderId)
          ) {
            showAlert();
          }
        }
        prevStatusRef.current = newStatus;
      } catch {
        // Silently ignore polling errors
      }
    };

    // Initial poll
    poll();

    const interval = setInterval(poll, POLLING_INTERVAL);
    return () => clearInterval(interval);
  }, [orderId, updateStatus, showAlert, dismissedOrders]);
}
