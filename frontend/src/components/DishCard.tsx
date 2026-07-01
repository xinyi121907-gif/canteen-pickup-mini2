import { memo, useState } from 'react';
import type { Dish } from '@/types/dish';
import { useCartStore } from '@/store/useCartStore';
import QuantityStepper from './QuantityStepper';
import { formatPrice } from '@/utils/format';
import { resolveDishImage } from '@/utils/dishImages';
import toast from 'react-hot-toast';

interface DishCardProps {
  dish: Dish;
}

function DishImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-100">
        <span className="px-3 text-center text-xs text-gray-400">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function DishCardInner({ dish }: DishCardProps) {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find((item) => item.dishId === dish.id);
  const cartQuantity = cartItem?.quantity ?? 0;
  const soldOut = dish.stock <= 0;
  const imageUrl = resolveDishImage(dish);

  const handleQuantityChange = (newQuantity: number) => {
    if (soldOut) return;

    if (newQuantity > dish.stock) {
      toast.error(`库存不足，最多可点 ${dish.stock} 份`);
      return;
    }

    if (cartQuantity === 0 && newQuantity > 0) {
      addItem({
        dishId: dish.id,
        dishName: dish.name,
        price: dish.price,
        image: '',
        imageUrl,
        stock: dish.stock,
        quantity: newQuantity,
      });
      toast.success(`已加入 ${dish.name}`);
      return;
    }

    if (cartItem) {
      updateQuantity(cartItem.localId, newQuantity);
    }
  };

  return (
    <div className={`card relative overflow-hidden ${soldOut ? 'opacity-60' : ''}`}>
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <DishImage src={imageUrl} alt={dish.name} />

        {soldOut ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-lg bg-white/90 px-3 py-1 text-sm font-semibold text-gray-700">
              已售罄
            </span>
          </div>
        ) : null}
      </div>

      <div className="p-3">
        <h3 className="truncate text-sm font-semibold text-gray-900">{dish.name}</h3>
        <div className="mt-1.5 flex items-end justify-between">
          <span className="text-base font-bold text-primary-500">
            {formatPrice(dish.price)}
          </span>
          <QuantityStepper
            quantity={cartQuantity}
            max={dish.stock}
            onChange={handleQuantityChange}
          />
        </div>
        {!soldOut && dish.stock <= 5 && dish.stock > 0 ? (
          <p className="mt-1 text-xs text-orange-500">仅剩 {dish.stock} 份</p>
        ) : null}
      </div>
    </div>
  );
}

export const DishCard = memo(DishCardInner);
export default DishCard;