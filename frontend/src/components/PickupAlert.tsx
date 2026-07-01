import { X, Bell } from 'lucide-react';
import { useOrderStore } from '@/store/useOrderStore';

export default function PickupAlert() {
  const { currentOrder, alertVisible, dismissAlert } = useOrderStore();

  if (!alertVisible || !currentOrder || currentOrder.status !== 'ready') {
    return null;
  }

  return (
    <div className="safe-top fixed left-0 right-0 top-0 z-50 animate-slide-down px-4 pt-2">
      <div className="flex items-center gap-3 rounded-xl bg-gray-900 px-4 py-3 text-white shadow-xl">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-500">
          <Bell size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">出餐提醒</p>
          <p className="truncate text-xs text-gray-300">
            取餐号 <span className="font-bold text-white">#{currentOrder.pickupNo}</span> 已可取餐，请前往取餐口领取！
          </p>
        </div>
        <button
          onClick={() => dismissAlert(currentOrder.orderId)}
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg active:bg-white/20"
          aria-label="关闭提醒"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
