/**
 * 顾客订单 API — 通过后端 API 获取数据
 */
import { apiClient } from './client';
import type { Order, CreateOrderRequest } from '@/types/order';
import { getDeviceId } from '@/utils/storage';

/** 后端返回 orderId，前端使用 id，在此做字段映射 */
function normalizeOrder(raw: any): Order {
  return {
    id: raw.orderId ?? raw.id,
    pickupNo: raw.pickupNo,
    status: raw.status,
    totalAmount: raw.totalAmount,
    createdAt: raw.createdAt,
    items: raw.items ?? [],
  };
}

export async function createOrder(data: CreateOrderRequest): Promise<Order> {
  const res = await apiClient.post('/orders', {
    deviceId: getDeviceId(),
    items: data.items,
  });
  return normalizeOrder(res.data.data);
}

export async function fetchOrders(status?: string): Promise<Order[]> {
  const res = await apiClient.get('/orders', {
    params: {
      deviceId: getDeviceId(),
      ...(status ? { status } : {}),
    },
  });
  return (res.data.data ?? []).map(normalizeOrder);
}

export async function fetchOrderById(id: number): Promise<Order | null> {
  const res = await apiClient.get(`/orders/${id}`);
  return normalizeOrder(res.data.data);
}

export async function fetchOrderStatus(id: number): Promise<{ status: string } | null> {
  const order = await fetchOrderById(id);
  return order ? { status: order.status } : null;
}
