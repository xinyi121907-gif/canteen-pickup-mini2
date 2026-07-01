import { useState, useEffect, useCallback } from 'react';
import type { Dish, Category } from '@/types/dish';
import { fetchDishes, fetchCategories } from '@/api/dishes';

export function useDishes(categoryId?: number) {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dishesData, categoriesData] = await Promise.all([
        fetchDishes(categoryId),
        fetchCategories(),
      ]);
      setDishes(dishesData);
      setCategories(categoriesData);
    } catch (err) {
      console.error('Failed to load dishes:', err);
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    load();
  }, [load]);

  return { dishes, categories, loading, refetch: load };
}
