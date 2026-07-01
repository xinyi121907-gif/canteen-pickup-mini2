import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import PickupNumber from '@/components/PickupNumber';
import OrderStatusBar from '@/components/OrderStatusBar';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';
import { useOrderPolling } from '@/hooks/useOrderPolling';
import { useOrderStore } from '@/store/useOrderStore';
import { fetchOrderById } from '@/api/orders';
import { formatTime, formatPrice, estimateWaitTime } from '@/utils/format';
import type { Order } from '@/types/order';

export default function PickupPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { currentOrder, updateStatus: updateStoreStatus } = useOrderStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Poll for status updates
  useOrderPolling(orderId ? Number(orderId) : null);

  useEffect(() => {
    if (!orderId) return;

    const loadOrder = async () => {
      try {
        const data = await fetchOrderById(Number(orderId));
        if (data) {
          setOrder(data);
          updateStoreStatus(data.status);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, updateStoreStatus]);

  const currentStatus = order?.status ?? currentOrder?.status ?? 'preparing';
  const waitTime = estimateWaitTime(3); // Mock wait time

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <NavBar title="下单成功" showBack={false} showCart={false} />

      <main className="flex flex-1 flex-col items-center px-4 pt-6">
        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary-500 border-t-transparent" />
          </div>
        ) : !order && !currentOrder ? (
          <EmptyState
            icon="🔍"
            title="订单未找到"
            description="无法找到该订单信息"
            actionLabel="返回首页"
            onAction={() => navigate('/')}
          />
        ) : (
          <>
            {/* Success icon */}
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <span className="text-3xl">✅</span>
            </div>
            <p className="mt-3 text-lg font-semibold text-gray-900">下单成功</p>

            {/* Pickup number */}
            <PickupNumber pickupNo={order?.pickupNo ?? currentOrder?.pickupNo ?? ''} />

            {/* Status bar */}
            <div className="card mt-2 w-full">
              <OrderStatusBar currentStatus={currentStatus} />
            </div>

            {/* Wait time & status */}
            <div className="card mt-3 w-full space-y-3 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">订单状态</span>
                <StatusBadge status={currentStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">预计等待</span>
                <span className="text-sm font-semibold text-primary-500">
                  约 {waitTime} 分钟
                </span>
              </div>
              {order && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">下单时间</span>
                    <span className="text-sm text-gray-700">
                      {formatTime(order.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">订单金额</span>
                    <span className="text-sm font-bold text-gray-900">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  {/* Items summary */}
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs text-gray-400 mb-2">菜品明细</p>
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between py-1"
                      >
                        <span className="text-sm text-gray-700">
                          {item.dishName} × {item.quantity}
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 mb-8 flex w-full gap-3">
              <button
                onClick={() => navigate('/orders')}
                className="btn-outline flex-1"
              >
                查看所有订单
              </button>
              <button
                onClick={() => navigate('/')}
                className="btn-primary flex-1"
              >
                继续点餐
              </button>
            </div>

            {/* Reminder */}
            <p className="mb-8 text-center text-xs text-gray-400">
              🔊 出餐后会通过消息提醒您，请留意取餐号
            </p>
          </>
        )}
      </main>
    </div>
  );
}
