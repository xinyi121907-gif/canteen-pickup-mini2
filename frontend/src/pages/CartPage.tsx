import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import NavBar from '@/components/NavBar';
import QuantityStepper from '@/components/QuantityStepper';
import EmptyState from '@/components/EmptyState';
import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/utils/format';
import { createOrder } from '@/api/orders';
import { useOrderStore } from '@/store/useOrderStore';
import { resolveDishImage } from '@/utils/dishImages';
import toast from 'react-hot-toast';

function CartItemImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  return (
    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
      {src && !error ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" onError={() => setError(true)} />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">无图</div>
      )}
    </div>
  );
}

export default function CartPage() {
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const totalCount = useCartStore((s) => s.totalCount());
  const totalAmount = useCartStore((s) => s.totalAmount());
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const { setCurrentOrder } = useOrderStore();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (submitting || items.length === 0) return;
    setSubmitting(true);
    try {
      const order = await createOrder({
        items: items.map((i) => ({ dishId: i.dishId, quantity: i.quantity })),
      });
      setCurrentOrder({ orderId: order.id, pickupNo: order.pickupNo, status: order.status });
      clearCart();
      toast.success('下单成功！');
      navigate(`/pickup/${order.id}`, { replace: true });
    } catch (err: any) {
      toast.error(err?.message || '下单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <NavBar title="购物车" showBack />
        <EmptyState icon="🛒" title="购物车空空如也" description="快去选点好吃的吧～" actionLabel="去点餐" onAction={() => navigate('/')} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <NavBar title="购物车" showBack rightAction={
        <button onClick={() => { clearCart(); toast.success('购物车已清空'); }} className="flex h-9 items-center gap-1 rounded-lg px-2 text-xs text-gray-400 active:bg-gray-100">
          <Trash2 size={16} />清空
        </button>
      } />
      <main className="flex-1 px-4 pt-3 pb-6">
        <div className="space-y-3">
          {items.map((item) => {
            const img = resolveDishImage({ imageUrl: item.imageUrl, name: item.dishName });
            return (
              <div key={item.localId} className="card flex items-center gap-3 p-3">
                <CartItemImage src={img} alt={item.dishName} />
                <div className="flex-1 min-w-0">
                  <h4 className="truncate text-sm font-semibold text-gray-900">{item.dishName}</h4>
                  <p className="mt-0.5 text-sm text-primary-500 font-medium">{formatPrice(item.price)}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button onClick={() => removeItem(item.localId)} className="text-xs text-gray-400 active:text-red-500">删除</button>
                  <QuantityStepper quantity={item.quantity} max={item.stock} onChange={(qty) => updateQuantity(item.localId, qty)} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4">
          <input type="text" placeholder="备注（可选）" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-400" />
        </div>
      </main>
      <div className="safe-bottom sticky bottom-0 border-t border-gray-100 bg-white px-4 py-3 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500">共 {totalCount} 件</span>
            <p className="text-xl font-bold text-gray-900">{formatPrice(totalAmount)}</p>
          </div>
          <button onClick={handleSubmit} disabled={submitting} className="btn-primary px-10 text-base">
            {submitting ? '提交中…' : '提交订单'}
          </button>
        </div>
      </div>
    </div>
  );
}
