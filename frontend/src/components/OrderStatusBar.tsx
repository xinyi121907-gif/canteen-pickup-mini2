import type { OrderStatus } from '@/types/order';

interface OrderStatusBarProps {
  currentStatus: OrderStatus;
}

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'preparing', label: '制作中' },
  { status: 'ready', label: '待取餐' },
  { status: 'picked', label: '已取餐' },
];

export default function OrderStatusBar({ currentStatus }: OrderStatusBarProps) {
  const currentIdx = STEPS.findIndex((s) => s.status === currentStatus);

  return (
    <div className="flex items-center justify-center gap-0 px-4 py-4">
      {STEPS.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;

        return (
          <div key={step.status} className="flex items-center">
            {/* Step dot + label */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-500 ${
                  isCompleted
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'border-2 border-gray-200 bg-white text-gray-300'
                } ${isCurrent ? 'ring-4 ring-primary-100' : ''}`}
              >
                {isCompleted ? '✓' : idx + 1}
              </div>
              <span
                className={`text-xs whitespace-nowrap ${
                  isCurrent ? 'font-semibold text-primary-500' : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {idx < STEPS.length - 1 && (
              <div className="mx-1 h-0.5 w-12 sm:w-20">
                <div className="h-full rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-primary-500 transition-all duration-700 ease-out"
                    style={{ width: idx < currentIdx ? '100%' : '0%' }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
