interface QuantityStepperProps {
  quantity: number;
  max: number;
  onChange: (newQuantity: number) => void;
}

export default function QuantityStepper({
  quantity,
  max,
  onChange,
}: QuantityStepperProps) {
  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={() => onChange(1)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-500 text-white shadow-sm transition-all active:scale-90 active:bg-primary-600"
        aria-label="Add to cart"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 3v10M3 8h10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary-500 text-primary-500 transition-all active:scale-90"
        aria-label="Decrease quantity"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 6h7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <span className="min-w-[24px] text-center text-sm font-semibold text-gray-900">
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-white shadow-sm transition-all active:scale-90 disabled:opacity-40 disabled:active:scale-100"
        aria-label="Increase quantity"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M6 2v8M2 6h8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}