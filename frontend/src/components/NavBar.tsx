import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';

interface NavBarProps {
  title: string;
  showBack?: boolean;
  showCart?: boolean;
  rightAction?: ReactNode;
}

export default function NavBar({
  title,
  showBack = false,
  showCart = true,
  rightAction,
}: NavBarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const totalCount = useCartStore((state) => state.totalCount());
  const isHome = location.pathname === '/';

  return (
    <nav className="safe-top sticky top-0 z-40 flex h-12 items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-sm">
      <div className="flex w-16 items-center">
        {showBack ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
            aria-label="Back"
          >
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
        ) : null}

        {!showBack && isHome ? (
          <span className="text-lg" aria-hidden="true">
            🍱
          </span>
        ) : null}
      </div>

      <h1 className="truncate px-2 text-base font-semibold text-gray-900">
        {title}
      </h1>

      <div className="flex w-16 items-center justify-end gap-2">
        {rightAction}
        {showCart ? (
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
            aria-label="Cart"
          >
            <ShoppingCart size={22} className="text-gray-700" />
            {totalCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                {totalCount > 99 ? '99+' : totalCount}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>
    </nav>
  );
}