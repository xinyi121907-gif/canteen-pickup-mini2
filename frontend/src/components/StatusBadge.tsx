import type { OrderStatus } from '@/types/order';
import { ORDER_STATUS_MAP } from '@/utils/constants';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = ORDER_STATUS_MAP[status] || {
    label: '未知',
    color: '#9CA3AF',
    bgColor: '#F3F4F6',
  };

  const sizeClasses = size === 'sm'
    ? 'px-2 py-0.5 text-xs'
    : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClasses}`}
      style={{ color: config.color, backgroundColor: config.bgColor }}
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: config.color }}
      />
      {config.label}
    </span>
  );
}
