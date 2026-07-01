import type { Dish, Category } from '@/types/dish';
import type { Order, OrderItem } from '@/types/order';
import dayjs from 'dayjs';
import { getDeviceId } from '@/utils/storage';

/* ============================================================
   Mock 分类数据
   ============================================================ */
export const mockCategories: Category[] = [
  { id: 1, name: '主食', icon: '🍚', sortOrder: 1 },
  { id: 2, name: '炒菜', icon: '🍳', sortOrder: 2 },
  { id: 3, name: '汤类', icon: '🍲', sortOrder: 3 },
  { id: 4, name: '饮品', icon: '🥤', sortOrder: 4 },
  { id: 5, name: '小吃', icon: '🍰', sortOrder: 5 },
];

/* ============================================================
   Mock 菜品数据 (种子数据)
   ============================================================ */
// Using placeholder images via picsum or solid-color placeholders
const dishImages: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1552611052-33e04deedc9b?w=400&h=400&fit=crop',
  2: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&h=400&fit=crop',
  3: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=400&fit=crop',
  4: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=400&fit=crop',
  5: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=400&fit=crop',
  6: 'https://images.unsplash.com/photo-1569058242567-93de6f36f8e6?w=400&h=400&fit=crop',
  7: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=400&fit=crop',
  8: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?w=400&h=400&fit=crop',
  9: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop',
  10: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=400&fit=crop',
  11: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400&h=400&fit=crop',
  12: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400&h=400&fit=crop',
  13: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=400&fit=crop',
  14: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=400&h=400&fit=crop',
};

export const mockDishes: Dish[] = [
  // 主食
  { id: 1, name: '红烧牛肉面', price: 18.00, image: dishImages[1], categoryId: 1, categoryName: '主食', stock: 20, isAvailable: true },
  { id: 2, name: '扬州炒饭', price: 15.00, image: dishImages[2], categoryId: 1, categoryName: '主食', stock: 15, isAvailable: true },
  { id: 3, name: '手工水饺', price: 16.00, image: dishImages[3], categoryId: 1, categoryName: '主食', stock: 25, isAvailable: true },

  // 炒菜
  { id: 4, name: '宫保鸡丁', price: 22.00, image: dishImages[4], categoryId: 2, categoryName: '炒菜', stock: 18, isAvailable: true },
  { id: 5, name: '番茄炒蛋', price: 12.00, image: dishImages[5], categoryId: 2, categoryName: '炒菜', stock: 30, isAvailable: true },
  { id: 6, name: '鱼香肉丝', price: 20.00, image: dishImages[6], categoryId: 2, categoryName: '炒菜', stock: 15, isAvailable: true },
  { id: 7, name: '清炒时蔬', price: 10.00, image: dishImages[7], categoryId: 2, categoryName: '炒菜', stock: 25, isAvailable: true },

  // 汤类
  { id: 8, name: '酸辣汤', price: 8.00, image: dishImages[8], categoryId: 3, categoryName: '汤类', stock: 20, isAvailable: true },
  { id: 9, name: '紫菜蛋花汤', price: 6.00, image: dishImages[9], categoryId: 3, categoryName: '汤类', stock: 25, isAvailable: true },
  { id: 10, name: '排骨冬瓜汤', price: 15.00, image: dishImages[10], categoryId: 3, categoryName: '汤类', stock: 10, isAvailable: true },

  // 饮品
  { id: 11, name: '冰镇柠檬水', price: 5.00, image: dishImages[11], categoryId: 4, categoryName: '饮品', stock: 50, isAvailable: true },
  { id: 12, name: '珍珠奶茶', price: 12.00, image: dishImages[12], categoryId: 4, categoryName: '饮品', stock: 30, isAvailable: true },

  // 小吃 (新增小吃类别)
  { id: 13, name: '春卷拼盘', price: 10.00, image: dishImages[13], categoryId: 5, categoryName: '小吃', stock: 0, isAvailable: true },
  { id: 14, name: '红糖糍粑', price: 8.00, image: dishImages[14], categoryId: 5, categoryName: '小吃', stock: 15, isAvailable: true },
];

/* ============================================================
   Mock 订单存储 (内存)
   ============================================================ */
// We store created orders in memory to simulate a backend
const storedOrders: Order[] = [];

let orderCounter = 0;

/** Generate the next pickup number: YYYYMMDD-NNN */
function generatePickupNo(): string {
  orderCounter++;
  const today = dayjs().format('YYYYMMDD');
  return `${today}-${String(orderCounter).padStart(3, '0')}`;
}

/** Get all orders for the current device */
export function getMockOrders(status?: string): Order[] {
  const deviceId = getDeviceId();
  let orders = storedOrders.filter((o: any) => o._deviceId === deviceId);

  // Add some seed historical orders for the first visit
  if (orders.length === 0 && storedOrders.length === 0) {
    // Create seed orders
    const seedOrders: (Order & { _deviceId: string })[] = [
      {
        id: 1001,
        pickupNo: `${dayjs().subtract(1, 'day').format('YYYYMMDD')}-005`,
        status: 'picked',
        totalAmount: 34.00,
        createdAt: dayjs().subtract(1, 'day').hour(12).minute(15).toISOString(),
        items: [
          { dishId: 1, dishName: '红烧牛肉面', price: 18.00, quantity: 1 },
          { dishId: 5, dishName: '番茄炒蛋', price: 12.00, quantity: 1 },
          { dishId: 9, dishName: '紫菜蛋花汤', price: 6.00, quantity: 1 },
        ],
        _deviceId: deviceId,
      },
      {
        id: 1002,
        pickupNo: `${dayjs().subtract(2, 'day').format('YYYYMMDD')}-003`,
        status: 'picked',
        totalAmount: 52.00,
        createdAt: dayjs().subtract(2, 'day').hour(18).minute(30).toISOString(),
        items: [
          { dishId: 4, dishName: '宫保鸡丁', price: 22.00, quantity: 1 },
          { dishId: 6, dishName: '鱼香肉丝', price: 20.00, quantity: 1 },
          { dishId: 7, dishName: '清炒时蔬', price: 10.00, quantity: 1 },
        ],
        _deviceId: deviceId,
      },
    ];
    storedOrders.push(...seedOrders);
    orders = seedOrders;
  }

  if (status && status !== 'all') {
    orders = orders.filter((o) => o.status === status);
  }

  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Create a mock order */
export function createMockOrder(
  items: { dishId: number; quantity: number }[]
): Order | { error: string; message: string; details: any[] } {
  // Validate stock
  const details: any[] = [];
  for (const item of items) {
    const dish = mockDishes.find((d) => d.id === item.dishId);
    if (!dish) {
      return { error: 'DISH_NOT_FOUND', message: `菜品 ID ${item.dishId} 不存在`, details: [] };
    }
    if (dish.stock < item.quantity) {
      details.push({
        dishId: dish.id,
        dishName: dish.name,
        available: dish.stock,
        requested: item.quantity,
      });
    }
  }

  if (details.length > 0) {
    return { error: 'INSUFFICIENT_STOCK', message: '以下菜品库存不足', details };
  }

  // Deduct stock
  for (const item of items) {
    const dish = mockDishes.find((d) => d.id === item.dishId)!;
    dish.stock -= item.quantity;
  }

  // Create order
  const orderItems: OrderItem[] = items.map((item) => {
    const dish = mockDishes.find((d) => d.id === item.dishId)!;
    return {
      dishId: dish.id,
      dishName: dish.name,
      price: dish.price,
      quantity: item.quantity,
    };
  });

  const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const orderId = Date.now();

  const order: Order & { _deviceId: string } = {
    id: orderId,
    pickupNo: generatePickupNo(),
    status: 'preparing',
    totalAmount,
    createdAt: new Date().toISOString(),
    items: orderItems,
    _deviceId: getDeviceId(),
  };

  storedOrders.push(order);
  return {
    id: order.id,
    pickupNo: order.pickupNo,
    status: order.status,
    totalAmount: order.totalAmount,
    createdAt: order.createdAt,
    items: order.items,
  };
}

/** Get a single mock order by ID */
export function getMockOrderById(orderId: number): Order | null {
  const deviceId = getDeviceId();
  return storedOrders.find((o) => o.id === orderId && (o as any)._deviceId === deviceId) || null;
}

/** Get mock order status */
export function getMockOrderStatus(orderId: number): { status: string } | null {
  const deviceId = getDeviceId();
  const order = storedOrders.find((o) => o.id === orderId && (o as any)._deviceId === deviceId);
  return order ? { status: order.status } : null;
}

/* ============================================================
   Admin Mock: 管理员订单管理
   ============================================================ */

/** Get ALL orders (admin view) */
export function getAdminAllOrders(status?: string): Order[] {
  let orders = [...storedOrders];

  // Seed with some extra orders for demonstration if empty
  if (orders.length === 0) {
    const demoDevice = 'demo-admin-device';
    const seedAdminOrders: (Order & { _deviceId: string })[] = [
      {
        id: 2001,
        pickupNo: `${dayjs().format('YYYYMMDD')}-001`,
        status: 'preparing',
        totalAmount: 36.00,
        createdAt: dayjs().hour(11).minute(45).toISOString(),
        items: [
          { dishId: 1, dishName: '红烧牛肉面', price: 18.00, quantity: 2 },
        ],
        _deviceId: demoDevice,
      },
      {
        id: 2002,
        pickupNo: `${dayjs().format('YYYYMMDD')}-002`,
        status: 'preparing',
        totalAmount: 28.00,
        createdAt: dayjs().hour(11).minute(50).toISOString(),
        items: [
          { dishId: 3, dishName: '手工水饺', price: 16.00, quantity: 1 },
          { dishId: 5, dishName: '番茄炒蛋', price: 12.00, quantity: 1 },
        ],
        _deviceId: demoDevice,
      },
      {
        id: 2003,
        pickupNo: `${dayjs().format('YYYYMMDD')}-003`,
        status: 'ready',
        totalAmount: 42.00,
        createdAt: dayjs().hour(11).minute(30).toISOString(),
        items: [
          { dishId: 4, dishName: '宫保鸡丁', price: 22.00, quantity: 1 },
          { dishId: 6, dishName: '鱼香肉丝', price: 20.00, quantity: 1 },
        ],
        _deviceId: demoDevice,
      },
      {
        id: 2004,
        pickupNo: `${dayjs().subtract(1, 'day').format('YYYYMMDD')}-004`,
        status: 'picked',
        totalAmount: 18.00,
        createdAt: dayjs().subtract(1, 'day').hour(12).minute(0).toISOString(),
        items: [
          { dishId: 2, dishName: '扬州炒饭', price: 15.00, quantity: 1 },
          { dishId: 11, dishName: '冰镇柠檬水', price: 5.00, quantity: 1 },
        ],
        _deviceId: demoDevice,
      },
    ];
    storedOrders.push(...seedAdminOrders);
    orders = [...storedOrders];
  }

  if (status && status !== 'all') {
    orders = orders.filter((o) => o.status === status);
  }

  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Update order status (admin) */
export function updateMockOrderStatus(
  orderId: number,
  newStatus: string
): { orderId: number; pickupNo: string; status: string } | { error: string; message: string } {
  const order = storedOrders.find((o) => o.id === orderId);
  if (!order) {
    return { error: 'NOT_FOUND', message: '订单不存在' };
  }

  // Validate transition: preparing -> ready -> picked
  const validTransitions: Record<string, string[]> = {
    preparing: ['ready'],
    ready: ['picked'],
    picked: [],
  };

  const allowed = validTransitions[order.status] || [];
  if (!allowed.includes(newStatus)) {
    return {
      error: 'INVALID_TRANSITION',
      message: `不允许从 ${order.status} 转换为 ${newStatus}`,
    };
  }

  order.status = newStatus as any;
  return {
    orderId: order.id,
    pickupNo: order.pickupNo,
    status: order.status,
  };
}
