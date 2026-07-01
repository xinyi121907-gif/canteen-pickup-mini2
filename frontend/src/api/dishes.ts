/**
 * 菜品 API — 通过后端 API 获取数据
 */
import { apiClient } from './client';
import type { Dish, Category } from '@/types/dish';

export async function fetchDishes(categoryId?: number): Promise<Dish[]> {
  const res = await apiClient.get('/dishes', {
    params: categoryId ? { categoryId } : undefined,
  });
  return res.data.data;
}

export async function fetchDishById(id: number): Promise<Dish | null> {
  const res = await apiClient.get(`/dishes/${id}`);
  return res.data.data;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiClient.get('/categories');
  return res.data.data;
}
