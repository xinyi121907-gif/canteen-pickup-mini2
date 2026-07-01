import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import NavBar from '@/components/NavBar';
import CategoryTabs from '@/components/CategoryTabs';
import DishCard from '@/components/DishCard';
import CartBar from '@/components/CartBar';
import EmptyState from '@/components/EmptyState';
import { DishCardSkeleton } from '@/components/Skeleton';
import { useDishes } from '@/hooks/useDishes';

export default function MenuPage() {
  const navigate = useNavigate();
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const { dishes, categories, loading } = useDishes(activeCategoryId ?? undefined);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <NavBar
        title="Smart Canteen"
        rightAction={
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="flex h-9 items-center gap-1 rounded-lg px-2 text-xs text-gray-400 active:bg-gray-100"
            aria-label="Admin"
          >
            <ShieldCheck size={16} />
            <span className="hidden sm:inline">Admin</span>
          </button>
        }
      />

      <CategoryTabs
        categories={categories}
        activeId={activeCategoryId}
        onChange={setActiveCategoryId}
      />

      <main className="flex-1 px-4 pb-24 pt-3">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <DishCardSkeleton key={i} />
            ))}
          </div>
        ) : dishes.length === 0 ? (
          <EmptyState
            icon="🍱"
            title="No dishes"
            description="No dishes in this category"
            actionLabel="View all"
            onAction={() => setActiveCategoryId(null)}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {dishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
        )}
      </main>

      <CartBar />
    </div>
  );
}