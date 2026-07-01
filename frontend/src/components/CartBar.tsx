import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/utils/format';

export default function CartBar() {
  const navigate = useNavigate();
  const totalCount = useCartStore((state) => state.totalCount());
  const totalAmount = useCartStore((state) => state.totalAmount());

  if (totalCount === 0) {
    return (
      <div className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 bg-white px-4 py-3 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between opacity-50">
          <div className="flex items-center gap-3">
            <ShoppingCart size={22} className="text-gray-400" />
            <span className="text-sm text-gray-400">Cart is empty</span>
          </div>
          <button
            type="button"
            disabled
            className="rounded-xl bg-gray-200 px-6 py-2.5 text-sm font-semibold text-gray-400"
          >
            Checkout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 bg-white px-4 py-3 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="flex cursor-pointer items-center gap-3"
          onClick={() => navigate('/cart')}
        >
          <span className="relative">
            <ShoppingCart size={24} className="text-primary-500" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
              {totalCount > 99 ? '99+' : totalCount}
            </span>
          </span>
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(totalAmount)}
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="btn-primary px-8"
        >
          Checkout
        </button>
      </div>
    </div>
  );
}