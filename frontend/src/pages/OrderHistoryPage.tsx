import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import StatusBadge from '@/components/StatusBadge';
import OrderCard from '@/components/OrderCard';
import EmptyState from '@/components/EmptyState';
import { OrderCardSkeleton } from '@/components/Skeleton';
import { useOrders } from '@/hooks/useOrders';
import { useCartStore } from '@/store/useCartStore';
import { updateOrderStatus } from '@/api/admin';
import { formatTime, formatPrice } from '@/utils/format';
import type { OrderStatus } from '@/types/order';
import toast from 'react-hot-toast';

const STATUS_FILTERS: { key: string; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'preparing', label: '制作中' },
  { key: 'ready', label: '待取餐' },
  { key: 'picked', label: '已取餐' },
];

export default function OrderHistoryPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { orders, loading, refetch } = useOrders(
    statusFilter === 'all' ? undefined : statusFilter
  );
  const reorder = useCartStore((s) => s.reorder);

  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const handleReorder = (order: any) => {
    reorder(
      order.items.map((item: any) => ({
        dishId: item.dishId,
        dishName: item.dishName,
        price: item.price,
        image: '',
        imageUrl: item.imageUrl || '',
        quantity: item.quantity,
        stock: 99,
        localId: '',
      }))
    );
    toast.success('已加入购物车');
    navigate('/cart');
  };

  const handleMarkPicked = async (orderId: number) => {
    setActionLoading(orderId);
    try {
      await updateOrderStatus(orderId, { status: 'picked' });
      toast.success('已标记为取餐完成');
      refetch();
    } catch {
      // 401/error handled by apiClient interceptor
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <NavBar title="我的订单" showBack />

      {/* Status filter tabs */}
      <div className="sticky top-12 z-30 border-b border-gray-100 bg-white px-4 py-2">
        <div className="scrollbar-hide flex gap-2 overflow-x-auto">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`flex-shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                statusFilter === f.key
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 active:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Order list */}
      <main className="flex-1 px-4 pt-3 pb-6">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <OrderCardSkeleton key={i} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon="📋"
            title="暂无订单"
            description={
              statusFilter === 'all'
                ? '还没有点过餐，去点一份吧～'
                : '该状态下暂无订单'
            }
            actionLabel={statusFilter === 'all' ? '去点餐' : undefined}
            onAction={statusFilter === 'all' ? () => navigate('/') : undefined}
          />
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                pickupNo={order.pickupNo}
                createdAt={formatTime(order.createdAt)}
                totalAmount={order.totalAmount}
                itemsSummary={order.items.map((i) => i.dishName).join('、')}
                statusBadge={<StatusBadge status={order.status} />}
                highlight={order.status === 'ready'}
                actionButton={
                  order.status === 'preparing' ? (
                    <div className="w-full rounded-lg bg-blue-50 py-2.5 text-center text-sm text-blue-500 font-medium">
                      等待出餐…
                    </div>
                  ) : order.status === 'ready' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkPicked(order.id);
                      }}
                      disabled={actionLoading === order.id}
                      className="w-full rounded-lg bg-primary-500 py-2.5 text-sm font-semibold text-white transition-all active:scale-[0.98] active:bg-primary-600"
                    >
                      {actionLoading === order.id ? '处理中…' : '标记已取餐'}
                    </button>
                  ) : order.status === 'picked' ? (
                    <div className="space-y-2">
                      <div className="w-full rounded-lg bg-gray-50 py-2 text-center text-sm text-gray-400">
                        已完成
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReorder(order);
                        }}
                        className="w-full rounded-lg border border-primary-400 py-2 text-sm font-medium text-primary-500 active:bg-primary-50"
                      >
                        再来一单
                      </button>
                    </div>
                  ) : undefined
                }
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
