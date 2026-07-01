import { useCartStore } from '@/store/useCartStore';

interface CartBadgeProps {
  dishId: number;
}

/**
 * Shows the quantity of a specific dish in the cart.
 * Used on DishCard to show "+1" etc.
 */
export default function CartBadge({ dishId }: CartBadgeProps) {
  const quantity = useCartStore(
    (s) => s.items.find((i) => i.dishId === dishId)?.quantity ?? 0
  );

  if (quantity === 0) return null;

  return (
    <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-500 px-1 text-[11px] font-bold text-white shadow-sm">
      {quantity}
    </span>
  );
}
