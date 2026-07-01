interface OrderCardProps {
  pickupNo: string;
  createdAt: string;
  totalAmount: number;
  itemsSummary: string;
  statusBadge: React.ReactNode;
  actionButton?: React.ReactNode;
  onClick?: () => void;
  highlight?: boolean;
}

export default function OrderCard({
  pickupNo,
  createdAt,
  totalAmount,
  itemsSummary,
  statusBadge,
  actionButton,
  onClick,
  highlight = false,
}: OrderCardProps) {
  return (
    <div
      onClick={onClick}
      className={`card cursor-pointer p-4 transition-all active:scale-[0.98] ${
        highlight ? 'ring-2 ring-primary-400 bg-primary-50/30' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-700">#{pickupNo}</span>
        {statusBadge}
      </div>

      <p className="mt-2 truncate text-sm text-gray-500">{itemsSummary}</p>

      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-xs text-gray-400">{createdAt}</span>
        <span className="text-base font-bold text-gray-900">
          ¥{totalAmount.toFixed(2)}
        </span>
      </div>

      {actionButton && <div className="mt-3">{actionButton}</div>}
    </div>
  );
}
