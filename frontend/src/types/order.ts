export type OrderStatus = 'preparing' | 'ready' | 'picked';

export interface OrderItem {
  dishId: number;
  dishName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  pickupNo: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  items: { dishId: number; quantity: number }[];
}

export interface UpdateStatusRequest {
  status: OrderStatus;
}
