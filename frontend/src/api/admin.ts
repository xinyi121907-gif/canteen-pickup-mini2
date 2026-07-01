import { apiClient } from './client';
import type { Category, Dish } from '@/types/dish';
import type { Order, UpdateStatusRequest } from '@/types/order';

interface ApiResponse<T> {
  data: T;
  message?: string;
}

interface RawOrder extends Omit<Order, 'id'> {
  id?: number;
  orderId?: number;
}

export type ImageSearchSource = 'DB' | 'AI-cache' | 'fallback' | 'none';

export interface ImageSearchResult {
  id: string;
  thumb: string;
  regular: string;
  raw: string;
  author: string;
  authorUrl: string;
  description: string;
  source: ImageSearchSource;
}

interface RawImageSearchResult extends Omit<ImageSearchResult, 'source'> {
  source?: ImageSearchSource;
}

interface RawImageSearchResponse {
  results?: RawImageSearchResult[];
  total?: number;
  cached?: boolean;
}

export interface ImageSearchResponse {
  results: ImageSearchResult[];
  total: number;
  cached?: boolean;
}

export interface CreateDishRequest {
  name: string;
  price: number;
  categoryId: number;
  stock: number;
  imageUrl?: string;
  aiImageQuery?: string;
}

export type UpdateDishRequest = Partial<
  CreateDishRequest & {
    isAvailable: boolean;
  }
>;

function normalizeOrder(raw: RawOrder): Order {
  return {
    id: raw.orderId ?? raw.id ?? 0,
    pickupNo: raw.pickupNo,
    status: raw.status,
    totalAmount: raw.totalAmount,
    createdAt: raw.createdAt,
    items: raw.items ?? [],
  };
}

function normalizeImageResult(raw: RawImageSearchResult): ImageSearchResult {
  return {
    id: raw.id,
    thumb: raw.thumb,
    regular: raw.regular,
    raw: raw.raw,
    author: raw.author,
    authorUrl: raw.authorUrl,
    description: raw.description,
    source: raw.source ?? 'AI-cache',
  };
}

export async function adminLogin(
  password: string
): Promise<{ token: string; expiresIn: number }> {
  const res = await apiClient.post<ApiResponse<{ token: string; expiresIn: number }>>(
    '/admin/login',
    { password }
  );
  return res.data.data;
}

export async function fetchAllOrders(status?: string): Promise<Order[]> {
  const res = await apiClient.get<ApiResponse<RawOrder[]>>('/admin/orders', {
    params: status ? { status } : undefined,
  });
  return (res.data.data ?? []).map(normalizeOrder);
}

export async function updateOrderStatus(
  orderId: number,
  data: UpdateStatusRequest
): Promise<Order> {
  const res = await apiClient.patch<ApiResponse<RawOrder>>(
    `/admin/orders/${orderId}/status`,
    { status: data.status }
  );
  return normalizeOrder(res.data.data);
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiClient.get<ApiResponse<Category[]>>('/categories');
  return res.data.data ?? [];
}

export async function fetchAdminDishes(): Promise<Dish[]> {
  const res = await apiClient.get<ApiResponse<Dish[]>>('/admin/dishes');
  return res.data.data ?? [];
}

export async function createDish(data: CreateDishRequest): Promise<Dish> {
  const res = await apiClient.post<ApiResponse<Dish>>('/admin/dishes', data);
  return res.data.data;
}

export async function updateDish(
  id: number,
  data: UpdateDishRequest
): Promise<Dish> {
  const res = await apiClient.put<ApiResponse<Dish>>(`/admin/dishes/${id}`, data);
  return res.data.data;
}

export async function uploadImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await apiClient.post<ApiResponse<{ url: string }>>(
    '/admin/upload',
    formData,
    {
      transformRequest: [(data) => data],
    }
  );

  return res.data.data;
}

export async function searchDishImages(
  query: string,
  page = 1,
  perPage = 6,
  dishId?: number | null
): Promise<ImageSearchResponse> {
  const params: {
    query: string;
    page: number;
    perPage: number;
    dishId?: number;
  } = { query, page, perPage };

  if (dishId != null) {
    params.dishId = dishId;
  }

  const res = await apiClient.get<ApiResponse<RawImageSearchResponse>>(
    '/admin/image-search',
    { params }
  );

  const data = res.data.data;

  return {
    results: (data.results ?? []).map(normalizeImageResult),
    total: data.total ?? 0,
    cached: data.cached,
  };
}