# 食堂点餐取餐小程序 — 前端架构设计

> **项目**: canteen-pickup-mini  
> **场景**: 食堂点餐取餐 Web 应用  
> **Agent**: frontend-architect-agent  
> **日期**: 2026-06-25  
> **技术栈**: React 18 + Vite + TypeScript + TailwindCSS

---

## 目录

1. [技术选型说明](#1-技术选型说明)
2. [项目目录结构](#2-项目目录结构)
3. [路由设计](#3-路由设计)
4. [组件树](#4-组件树)
5. [状态管理设计](#5-状态管理设计)
6. [API 层设计](#6-api-层设计)
7. [移动端优先响应式方案](#7-移动端优先响应式方案)
8. [关键交互实现策略](#8-关键交互实现策略)
9. [性能优化策略](#9-性能优化策略)
10. [开发规范与约束](#10-开发规范与约束)

---

## 1. 技术选型说明

### 1.1 核心技术栈

| 类别 | 技术 | 版本 | 选型理由 |
|------|------|------|----------|
| 构建工具 | **Vite** | ^5 | 极速冷启动 & HMR，天然支持 TypeScript/JSX |
| UI 框架 | **React** | ^18 | 生态成熟，Concurrent 特性优化渲染 |
| 类型系统 | **TypeScript** | ^5 | 静态类型检查，提升代码健壮性 |
| 样式方案 | **TailwindCSS** | ^3 | 原子化 CSS，移动端优先的响应式断点 |
| 路由 | **React Router** | ^6 | 扁平路由配置，支持 layout route 嵌套 |
| 状态管理 | **Zustand** | ^4 | 轻量（< 1KB），无 boilerplate，支持持久化中间件 |
| HTTP 客户端 | **axios** | ^1 | 拦截器、请求取消、超时控制 |
| 动效 | **framer-motion** | ^10 | 声明式动画，飞入/页面切换/列表过渡 |

### 1.2 辅助依赖

| 类别 | 技术 | 用途 |
|------|------|------|
| 图标 | **lucide-react** | 轻量图标库，tree-shaking 友好 |
| Toast | **react-hot-toast** | 轻量 Toast 通知 |
| 轮询/数据获取 | **@tanstack/react-query** | 缓存、轮询、自动重取 |
| 日期格式化 | **dayjs** | 2KB 轻量日期处理 |
| 工具库 | **clsx** | 条件 className 拼接 |
| ID 生成 | **nanoid** | 购物车本地 ID |

### 1.3 开发工具

| 工具 | 用途 |
|------|------|
| **ESLint** + `@typescript-eslint` | 代码规范检查 |
| **Prettier** + `prettier-plugin-tailwindcss` | 代码格式化 + className 排序 |
| **Husky** + **lint-staged** | Git hook 自动化 |

---

## 2. 项目目录结构

```
canteen-pickup-mini/
├── client/                          # React + Vite 前端
│   ├── public/
│   │   ├── favicon.svg
│   │   └── og-image.png             # 社交分享图
│   ├── src/
│   │   ├── api/                     # API 层
│   │   │   ├── client.ts            # axios 实例 + 拦截器
│   │   │   ├── dishes.ts            # 菜品 API
│   │   │   ├── orders.ts            # 顾客订单 API
│   │   │   ├── admin.ts             # 管理员 API
│   │   │   └── types.ts             # API 请求/响应类型
│   │   │
│   │   ├── components/              # 组件（按类型分）
│   │   │   ├── ui/                  # 通用 UI 组件
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── BottomSheet.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── EmptyState.tsx
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   └── QuantityStepper.tsx
│   │   │   │
│   │   │   ├── business/            # 业务组件
│   │   │   │   ├── DishCard.tsx             # 菜品卡片
│   │   │   │   ├── DishGrid.tsx             # 菜品网格容器
│   │   │   │   ├── CategoryTabs.tsx         # 分类标签栏
│   │   │   │   ├── CartBar.tsx              # 底部购物车悬浮栏
│   │   │   │   ├── CartItem.tsx             # 购物车单品行
│   │   │   │   ├── CartItemList.tsx         # 购物车商品列表
│   │   │   │   ├── OrderCard.tsx            # 订单卡片
│   │   │   │   ├── OrderStatusBar.tsx       # 订单状态进度条
│   │   │   │   ├── OrderStatusBadge.tsx     # 订单状态标签
│   │   │   │   ├── PickupNumber.tsx         # 取餐号展示
│   │   │   │   ├── PickupAlert.tsx          # 出餐提醒横幅
│   │   │   │   └── SearchBar.tsx            # 搜索栏
│   │   │   │
│   │   │   └── layout/              # 布局组件
│   │   │       ├── AppLayout.tsx            # 通用布局（顶栏+内容+底部栏）
│   │   │       ├── AdminLayout.tsx          # 管理员布局
│   │   │       ├── Header.tsx               # 顶部导航栏
│   │   │       └── SafeArea.tsx             # 安全区域适配包装
│   │   │
│   │   ├── hooks/                   # 自定义 Hooks
│   │   │   ├── useDishes.ts         # 菜品数据获取
│   │   │   ├── useOrders.ts         # 订单数据获取
│   │   │   ├── useOrderPolling.ts   # 订单状态轮询
│   │   │   ├── usePickupAlert.ts    # 出餐提醒检测
│   │   │   ├── useDebounce.ts       # 防抖
│   │   │   └── useMediaQuery.ts     # 响应式断点检测
│   │   │
│   │   ├── pages/                   # 页面组件
│   │   │   ├── customer/            # 顾客端页面
│   │   │   │   ├── MenuPage.tsx             # 首页 — 菜品列表
│   │   │   │   ├── SearchPage.tsx           # 搜索页
│   │   │   │   ├── CartPage.tsx             # 购物车页
│   │   │   │   ├── OrderConfirmPage.tsx     # 确认下单页
│   │   │   │   ├── PickupPage.tsx           # 取餐号 & 状态跟踪
│   │   │   │   └── OrderHistoryPage.tsx     # 订单记录页
│   │   │   │
│   │   │   └── admin/               # 管理员端页面
│   │   │       ├── AdminLoginPage.tsx       # 简易密码登录
│   │   │       ├── AdminDashboardPage.tsx   # 订单看板
│   │   │       └── AdminOrderDetailPage.tsx # 订单详情
│   │   │
│   │   ├── store/                   # Zustand 状态管理
│   │   │   ├── useCartStore.ts      # 购物车状态
│   │   │   ├── useAuthStore.ts      # 管理员认证
│   │   │   └── useOrderStore.ts     # 当前订单状态（取餐追踪）
│   │   │
│   │   ├── routes/                  # 路由配置
│   │   │   ├── index.tsx            # 路由入口
│   │   │   ├── customerRoutes.tsx   # 顾客端路由
│   │   │   └── adminRoutes.tsx      # 管理员端路由
│   │   │
│   │   ├── styles/                  # 全局样式
│   │   │   └── globals.css          # Tailwind 指令 + 自定义变量
│   │   │
│   │   ├── utils/                   # 工具函数
│   │   │   ├── format.ts            # 价格/日期格式化
│   │   │   ├── storage.ts           # localStorage 封装
│   │   │   └── constants.ts         # 常量定义
│   │   │
│   │   ├── types/                   # 全局 TypeScript 类型
│   │   │   ├── dish.ts
│   │   │   ├── order.ts
│   │   │   └── cart.ts
│   │   │
│   │   ├── App.tsx                  # 应用根组件
│   │   └── main.tsx                 # 入口文件
│   │
│   ├── index.html
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── package.json
│
├── server/                          # Express 后端（不在本次设计范围）
│   └── ...
└── README.md
```

### 2.1 目录职责速查

| 目录 | 职责 | 规则 |
|------|------|------|
| `api/` | axios 封装 + 接口函数 | 每个 API 模块对应一个文件，类型与函数同文件 |
| `components/ui/` | 无业务含义的通用组件 | 不依赖 store，不调用 API |
| `components/business/` | 有业务含义的组件 | 可依赖 store，可调用 hooks |
| `components/layout/` | 页面布局组件 | 只做容器+嵌套，不含业务逻辑 |
| `hooks/` | 可复用逻辑 | 命名 `use*`，单一职责 |
| `pages/` | 路由对应的页面 | 组合组件，不直接操作 DOM |
| `store/` | Zustand store | 区分 client-only（购物车）和 server-sync（订单） |
| `routes/` | 路由配置 | 扁平配置，按角色分文件 |
| `utils/` | 纯函数工具 | 无副作用、无 React 依赖 |
| `types/` | 全局 TS 类型定义 | 与后端数据模型对齐命名 |

---

## 3. 路由设计

### 3.1 路由表

| 路径 | 页面组件 | 角色 | Layout | 说明 |
|------|---------|------|--------|------|
| `/` | `MenuPage` | 顾客 | `AppLayout` | 首页 — 菜品列表 + 分类筛选 |
| `/search` | `SearchPage` | 顾客 | `AppLayout` | 全屏搜索菜品 |
| `/cart` | `CartPage` | 顾客 | `AppLayout` | 购物车详情 |
| `/order-confirm` | `OrderConfirmPage` | 顾客 | `AppLayout` | 确认下单 |
| `/pickup/:orderId` | `PickupPage` | 顾客 | `AppLayout` | 取餐号 + 状态跟踪 |
| `/orders` | `OrderHistoryPage` | 顾客 | `AppLayout` | 历史订单列表 |
| `/admin/login` | `AdminLoginPage` | 管理员 | — | 管理员密码登录 |
| `/admin` | `AdminDashboardPage` | 管理员 | `AdminLayout` | 订单看板 |
| `/admin/order/:orderId` | `AdminOrderDetailPage` | 管理员 | `AdminLayout` | 订单详情 + 状态操作 |

### 3.2 路由配置实现

```typescript
// routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';
import { customerRoutes } from './customerRoutes';
import { adminRoutes } from './adminRoutes';

export const router = createBrowserRouter([
  ...customerRoutes,
  ...adminRoutes,
]);
```

```typescript
// routes/customerRoutes.tsx
import AppLayout from '@/components/layout/AppLayout';
import MenuPage from '@/pages/customer/MenuPage';
import CartPage from '@/pages/customer/CartPage';
// ...

export const customerRoutes = [
  {
    element: <AppLayout />,
    children: [
      { path: '/',             element: <MenuPage /> },
      { path: '/search',       element: <SearchPage /> },
      { path: '/cart',         element: <CartPage /> },
      { path: '/order-confirm',element: <OrderConfirmPage /> },
      { path: '/pickup/:orderId', element: <PickupPage /> },
      { path: '/orders',       element: <OrderHistoryPage /> },
    ],
  },
];
```

```typescript
// routes/adminRoutes.tsx
import AdminLayout from '@/components/layout/AdminLayout';
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
// ...

export const adminRoutes = [
  { path: '/admin/login', element: <AdminLoginPage /> },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'order/:orderId', element: <AdminOrderDetailPage /> },
    ],
  },
];
```

### 3.3 路由守卫

```typescript
// components/layout/AdminLayout.tsx (核心逻辑)
// 在 AdminLayout 的 useEffect 中检查 useAuthStore 的 token
// 未认证 → Navigate to /admin/login
// 已认证 → 正常渲染 <Outlet />
```

### 3.4 页面过渡动画

使用 `framer-motion` 的 `AnimatePresence` + `useLocation` 实现路由切换动画：

```typescript
// App.tsx
import { AnimatePresence } from 'framer-motion';
import { useLocation, Outlet } from 'react-router-dom';

function App() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Outlet key={location.pathname} />
    </AnimatePresence>
  );
}
```

每个 Page 组件包裹 `motion.div`：

```typescript
<motion.div
  initial={{ opacity: 0, x: 20 }}
  animate={{ opacity: 1, x: 0 }}
  exit={{ opacity: 0, x: -20 }}
  transition={{ duration: 0.25 }}
>
  {/* 页面内容 */}
</motion.div>
```

---

## 4. 组件树

### 4.1 顾客端组件树

```
App
├── Toaster                               # 全局 Toast 容器
├── PickupAlert                           # 出餐提醒横幅 (fixed top)
│
└── AppLayout
    ├── Header
    │   ├── 页面标题 (动态)
    │   └── [购物车图标 + Badge]           # navigate to /cart
    │
    ├── <Outlet />                        # 页面内容区
    │
    └── CartBar                           # fixed bottom
        ├── 购物车图标 + Badge (商品数量)
        ├── 总价文本
        └── [去结算] Button                # navigate to /cart

═══════════════════════════════════════════

MenuPage (/)
├── SearchBar                             # 顶部搜索栏
│   └── [🔍 搜索菜品...]                  # onFocus → /search
│
├── CategoryTabs
│   ├── Tab "全部"   (数字徽标)
│   ├── Tab "主食"
│   ├── Tab "炒菜"
│   ├── Tab "汤类"   ...
│   └── Tab "饮品"
│
├── DishGrid
│   └── DishCard × N
│       ├── <img> 菜品图片 / 占位图 (加载失败)
│       ├── 名称文本
│       ├── 价格文本 (¥xx.xx)
│       ├── [售罄遮罩]                     # stock ≤ 0 时显示
│       │
│       └── QuantityStepper / [+] Button
│           ├── [−] 按钮                   # 数量 > 0 时显示
│           ├── 数量文本                   # 数量 > 0 时显示
│           └── [+] 按钮
│
└── EmptyState (无菜品时)

CartPage (/cart)
├── Header "购物车" + [清空] 按钮
│
├── CartItemList
│   └── CartItem × N
│       ├── 菜品图标
│       ├── 名称 + 单价
│       ├── QuantityStepper ( − N + )
│       └── [🗑️ 删除] 按钮
│
├── [备注输入框]                           # 可选
│
├── CartBar (页面内置)                     # 非悬浮，页面内结算区
│   ├── 总件数 + 总价
│   └── [确认下单] Button                  # navigate to /order-confirm
│
└── EmptyState (购物车为空时)

OrderConfirmPage (/order-confirm)
├── Header "确认订单"
│
├── 订单摘要卡片
│   └── OrderItemRow × N
│       ├── 菜品名称
│       ├── 数量 × N
│       └── 小计金额
│   ├── ─── 分割线 ───
│   └── 合计金额 (大号加粗)
│
├── [取餐方式选择]                         # 本版本保留 UI，功能暂缓
│   ├── ○ 堂食 (默认)
│   └── ○ 打包
│
├── [备注输入框]
│
├── LoadingSpinner (提交中)
│
└── [💰 立即支付] Button                   # 大号主色按钮，防抖 1s

PickupPage (/pickup/:orderId)
├── Header "下单成功" / "订单详情"
│
├── ✅ 下单成功图标
│
├── PickupNumber                           # 取餐号巨大展示
│   └── "20260625-047"
│
├── OrderStatusBar                         # 进度条
│   ├── ● 下单 (已完成)
│   ├── ─── 连线
│   ├── ○ 制作中 (当前/已完成)
│   ├── ─── 连线
│   ├── ○ 待取餐
│   └── ○ 已取餐
│
├── 预计等待时间
│
└── 底部操作区
    ├── [查看订单详情]
    └── [继续点餐]                         # navigate to /

OrderHistoryPage (/orders)
├── Header "我的订单"
│
├── 状态筛选 Tab                           # 可选：全部/制作中/待取餐/已取餐
│
├── OrderCard × N
│   ├── 取餐号 #047
│   ├── OrderStatusBadge
│   │   └── "● 制作中" / "● 待取餐" / "✓ 已取餐"
│   ├── 菜品摘要 (单行省略)
│   ├── 下单时间
│   ├── 总金额
│   └── [再来一单] Button
│
└── EmptyState (无订单时)

SearchPage (/search)
├── Header + 搜索输入框 (autofocus)
├── 搜索历史 (localStorage)
├── DishGrid (搜索结果)
└── EmptyState (无结果)
```

### 4.2 管理员端组件树

```
AdminLoginPage (/admin/login)
├── 标题 "管理员登录"
├── [密码输入框]
├── [登录] Button
└── 错误提示

AdminLayout (/admin/*)
├── Header "管理看板"
│   └── [退出] 按钮
│
└── <Outlet />

AdminDashboardPage (/admin)
├── Tab 切换栏
│   ├── Tab "全部" (8)
│   ├── Tab "制作中" (3)
│   ├── Tab "待取餐" (2)
│   └── Tab "已取餐" (3)
│
├── OrderCard × N                         # 管理员版
│   ├── 取餐号 #047
│   ├── 下单时间
│   ├── 总金额
│   ├── 菜品摘要
│   ├── OrderStatusBadge
│   └── 状态操作 Button
│       ├── [开始制作]                     # 仅 preparing 状态
│       ├── [出餐]                         # 仅 cooking 状态
│       └── [标记已取餐]                   # 仅 ready 状态
│
└── EmptyState (无订单时)

AdminOrderDetailPage (/admin/order/:orderId)
├── Header "订单 #047" + OrderStatusBadge
│
├── 订单信息卡片
│   ├── 取餐号
│   ├── 下单时间
│   ├── 取餐方式
│   └── 备注
│
├── 菜品明细
│   └── OrderItemRow × N
│       ├── 菜品名称 × 数量
│       └── 小计
│   └── 合计金额
│
├── OrderStatusBar (状态流转可视化)
│
└── 状态操作 Button
```

### 4.3 组件依赖关系矩阵

```
                  ui/ —— 纯 UI，不依赖任何业务
                   ↑
              business/ —— 可依赖 ui/、store/、hooks/
                   ↑
               pages/ —— 组合 business/ + ui/ + hooks/ + store/
                   ↑
              layout/ —— 组合 ui/ + business/ (如 CartBar)
```

| 层级 | 可依赖 | 不可依赖 |
|------|--------|----------|
| `ui/` | — | store、hooks、api、business |
| `business/` | ui、store、hooks | pages |
| `layout/` | ui、business、store | pages |
| `pages/` | 所有 | — |
| `hooks/` | api、store | components |
| `store/` | api、utils | components |
| `api/` | utils | — |

---

## 5. 状态管理设计

### 5.1 为什么选 Zustand

| 对比维度 | Context API | Zustand |
|----------|-------------|---------|
| 模板代码 | Provider 嵌套地狱 | 一个 `create()` 调用 |
| 渲染优化 | 需手动 `useMemo` | 内置 selector 精确订阅 |
| 持久化 | 需手动实现 | `persist` 中间件一行搞定 |
| 打包体积 | 0 (内置) | ~1KB gzip |
| DevTools | React DevTools | Redux DevTools 兼容 |
| 跨组件通信 | 受 Provider 树限制 | 全局 Store，无限制 |

**结论**: 购物车需要 localStorage 持久化 + 多个不相关组件共享，Zustand 更合适。管理员认证同理。页面级的数据（如菜品列表）用 React Query 管理更合适。

### 5.2 Store 设计

#### 5.2.1 购物车 Store — `useCartStore`

```typescript
// store/useCartStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  localId: string;     // nanoid，用于列表 key
  dishId: number;
  dishName: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;       // 记录加入时的库存，用于校验上限
}

interface CartState {
  items: CartItem[];
  // 计算属性（通过 selector 调用）
  totalCount: () => number;
  totalAmount: () => number;

  // 操作
  addItem: (dish: Omit<CartItem, 'localId' | 'quantity'> & { quantity?: number }) => void;
  removeItem: (localId: string) => void;
  updateQuantity: (localId: string, quantity: number) => void;
  clearCart: () => void;
  syncStock: (dishId: number, newStock: number) => void;  // 同步最新库存
  reorder: (items: CartItem[]) => void;                   // "再来一单"
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      totalCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      totalAmount: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      addItem: (dish) => {
        set((state) => {
          const existing = state.items.find((i) => i.dishId === dish.dishId);
          if (existing) {
            const newQty = existing.quantity + (dish.quantity ?? 1);
            return {
              items: state.items.map((i) =>
                i.dishId === dish.dishId
                  ? { ...i, quantity: Math.min(newQty, i.stock) }
                  : i
              ),
            };
          }
          // 新条目
          return {
            items: [...state.items, { ...dish, localId: nanoid(), quantity: dish.quantity ?? 1 }],
          };
        });
      },

      removeItem: (localId) =>
        set((state) => ({ items: state.items.filter((i) => i.localId !== localId) })),

      updateQuantity: (localId, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.localId === localId ? { ...i, quantity: Math.min(Math.max(quantity, 0), i.stock) } : i))
            .filter((i) => i.quantity > 0),  // 数量归零自动移除
        })),

      clearCart: () => set({ items: [] }),

      syncStock: (dishId, newStock) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.dishId === dishId ? { ...i, stock: newStock, quantity: Math.min(i.quantity, newStock) } : i
          ),
        })),

      reorder: (items) => set({ items }),
    }),
    {
      name: 'canteen-cart',        // localStorage key
      version: 1,                  // 版本号，数据结构变更时递增
    }
  )
);
```

**关键设计决策**:
- 使用 `localId`（nanoid）作为列表 key，而非 `dishId`，支持同一菜品多次独立加入（虽然当前逻辑会合并，但保留扩展性）
- `addItem` 自动合并同 `dishId` 并遵循库存上限
- `updateQuantity` 中 quantity ≤ 0 自动移除条目
- `persist` 中间件保证刷新不丢数据
- `syncStock` 用于菜品列表轮询到最新库存后同步购物车中的 stock 上限

#### 5.2.2 管理员认证 Store — `useAuthStore`

```typescript
// store/useAuthStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

const ADMIN_PASSWORD = 'admin123';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      isAuthenticated: false,

      login: (password) => {
        if (password === ADMIN_PASSWORD) {
          const token = btoa(`admin:${Date.now()}`);  // 简易 token
          set({ token, isAuthenticated: true });
          return true;
        }
        return false;
      },

      logout: () => set({ token: null, isAuthenticated: false }),
    }),
    { name: 'canteen-auth' }
  )
);
```

**说明**: 本版本为简化实现，密码硬编码。token 用于管理员 API 请求头。

#### 5.2.3 当前订单追踪 Store — `useOrderStore`

```typescript
// store/useOrderStore.ts
import { create } from 'zustand';

interface TrackedOrder {
  orderId: number;
  pickupNo: string;
  status: 'preparing' | 'ready' | 'picked';
}

interface OrderState {
  currentOrder: TrackedOrder | null;
  alertVisible: boolean;
  setCurrentOrder: (order: TrackedOrder | null) => void;
  updateStatus: (status: TrackedOrder['status']) => void;
  showAlert: () => void;
  dismissAlert: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  currentOrder: null,
  alertVisible: false,

  setCurrentOrder: (order) => set({ currentOrder: order }),
  updateStatus: (status) =>
    set((state) => ({
      currentOrder: state.currentOrder ? { ...state.currentOrder, status } : null,
    })),
  showAlert: () => set({ alertVisible: true }),
  dismissAlert: () => set({ alertVisible: false }),
}));
```

### 5.3 服务端状态 — React Query

服务端数据（菜品列表、订单列表等）使用 `@tanstack/react-query` 管理：

```typescript
// hooks/useDishes.ts
import { useQuery } from '@tanstack/react-query';
import { fetchDishes } from '@/api/dishes';

export function useDishes(categoryId?: number) {
  return useQuery({
    queryKey: ['dishes', { categoryId }],
    queryFn: () => fetchDishes(categoryId),
    staleTime: 30_000,    // 30 秒内视为新鲜，不重取
    refetchOnWindowFocus: false,
  });
}
```

```typescript
// hooks/useOrders.ts
import { useQuery } from '@tanstack/react-query';
import { fetchOrders } from '@/api/orders';

export function useOrders(status?: string) {
  return useQuery({
    queryKey: ['orders', { status }],
    queryFn: () => fetchOrders(status),
  });
}
```

```typescript
// hooks/useOrderPolling.ts  — 取餐号页面的订单状态轮询
import { useQuery } from '@tanstack/react-query';
import { fetchOrderStatus } from '@/api/orders';

export function useOrderPolling(orderId: number, enabled: boolean) {
  return useQuery({
    queryKey: ['orderStatus', orderId],
    queryFn: () => fetchOrderStatus(orderId),
    enabled,
    refetchInterval: 5000,   // 每 5 秒轮询
  });
}
```

### 5.4 状态划分总结

```
┌──────────────────────────────────────────────┐
│              Zustand (客户端持久化)              │
│                                               │
│  useCartStore                                 │
│  ├── items: CartItem[]   ← localStorage 持久化 │
│  ├── addItem / removeItem / updateQuantity    │
│  └── reorder                                  │
│                                               │
│  useAuthStore                                 │
│  ├── token / isAuthenticated ← localStorage   │
│  └── login / logout                           │
│                                               │
│  useOrderStore                                │
│  ├── currentOrder (取餐追踪)                   │
│  └── alertVisible (出餐提醒横幅)               │
│                                               │
├──────────────────────────────────────────────┤
│           React Query (服务端缓存)              │
│                                               │
│  ['dishes', { categoryId }]                   │
│  ├── 菜品列表 + 分类筛选                       │
│  └── staleTime: 30s                          │
│                                               │
│  ['categories']                               │
│  └── 分类列表 (staleTime: 5min)               │
│                                               │
│  ['orders', { status }]                       │
│  └── 顾客订单列表                              │
│                                               │
│  ['adminOrders', { status }]                  │
│  └── 管理员订单列表                            │
│                                               │
│  ['orderStatus', orderId]                     │
│  └── refetchInterval: 5000ms                  │
│                                               │
├──────────────────────────────────────────────┤
│              React State (组件内)              │
│                                               │
│  - 搜索输入框值                                │
│  - 模态框/BottomSheet 开闭                    │
│  - 表单输入 (备注等)                           │
│  - 动效触发标记                                │
│                                               │
└──────────────────────────────────────────────┘
```

---

## 6. API 层设计

### 6.1 axios 实例封装

```typescript
// api/client.ts
import axios, { AxiosError } from 'axios';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── 请求拦截器 ──
apiClient.interceptors.request.use((config) => {
  // 管理员接口自动注入 token
  if (config.url?.startsWith('/admin')) {
    const token = localStorage.getItem('canteen-auth');
    if (token) {
      try {
        const { state } = JSON.parse(token);
        if (state.token) {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      } catch { /* ignore */ }
    }
  }
  return config;
});

// ── 响应拦截器 ──
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error: string; message: string; details?: unknown }>) => {
    const msg = error.response?.data?.message || error.message || '网络异常，请重试';
    toast.error(msg);
    return Promise.reject(error);
  }
);
```

### 6.2 API 模块

```typescript
// api/types.ts — 共享类型
export interface Dish {
  id: number;
  name: string;
  price: number;
  image: string;
  categoryId: number;
  categoryName: string;
  stock: number;
  isAvailable: boolean;
}

export interface Category {
  id: number;
  name: string;
  sortOrder: number;
}

export interface OrderItem {
  dishId: number;
  dishName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  pickupNo: string;
  status: 'preparing' | 'ready' | 'picked';
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  items: { dishId: number; quantity: number }[];
}

export interface UpdateStatusRequest {
  status: 'preparing' | 'ready' | 'picked';
}
```

```typescript
// api/dishes.ts
import { apiClient } from './client';
import type { Dish, Category } from './types';

export function fetchDishes(categoryId?: number): Promise<Dish[]> {
  return apiClient
    .get('/dishes', { params: categoryId ? { categoryId } : undefined })
    .then((res) => res.data);
}

export function fetchDishById(id: number): Promise<Dish> {
  return apiClient.get(`/dishes/${id}`).then((res) => res.data);
}

export function fetchCategories(): Promise<Category[]> {
  return apiClient.get('/categories').then((res) => res.data);
}
```

```typescript
// api/orders.ts
import { apiClient } from './client';
import type { Order, CreateOrderRequest } from './types';

export function createOrder(data: CreateOrderRequest): Promise<Order> {
  return apiClient.post('/orders', data).then((res) => res.data);
}

export function fetchOrders(status?: string): Promise<Order[]> {
  return apiClient
    .get('/orders', { params: status ? { status } : undefined })
    .then((res) => res.data);
}

export function fetchOrderById(id: number): Promise<Order> {
  return apiClient.get(`/orders/${id}`).then((res) => res.data);
}

export function fetchOrderStatus(id: number): Promise<{ status: Order['status'] }> {
  return apiClient.get(`/orders/${id}/status`).then((res) => res.data);
}
```

```typescript
// api/admin.ts
import { apiClient } from './client';
import type { Order, UpdateStatusRequest } from './types';

export function fetchAllOrders(status?: string): Promise<Order[]> {
  return apiClient
    .get('/admin/orders', { params: status ? { status } : undefined })
    .then((res) => res.data);
}

export function updateOrderStatus(orderId: number, data: UpdateStatusRequest): Promise<Order> {
  return apiClient.patch(`/admin/orders/${orderId}/status`, data).then((res) => res.data);
}
```

### 6.3 请求错误处理策略

| 错误类型 | HTTP 状态码 | 前端处理 |
|----------|-------------|----------|
| 库存不足 | 400 `INSUFFICIENT_STOCK` | 显示具体缺货菜品 & 数量 → 提示顾客调整 |
| 非法状态转换 | 400 `INVALID_TRANSITION` | Toast 提示 → 刷新页面 |
| 订单不存在 | 404 | Toast → 返回列表 |
| 未认证 (管理员) | 401 | 清除 token → 跳转登录 |
| 服务器错误 | 500 | Toast "服务器繁忙，请稍后" + 重试按钮 |
| 网络超时 | — | Toast "网络异常，请检查连接" + 重试按钮 |
| 请求取消 | — | 静默忽略 (组件卸载时取消) |

### 6.4 请求取消机制

```typescript
// hooks/useDishes.ts 中使用 AbortController
useEffect(() => {
  const controller = new AbortController();
  // 将 signal 传入 axios config
  return () => controller.abort();
}, []);
```

---

## 7. 移动端优先响应式方案

### 7.1 TailwindCSS 断点策略

```typescript
// tailwind.config.ts
export default {
  theme: {
    screens: {
      'sm': '640px',    // 平板竖屏
      'md': '768px',    // 平板横屏
      'lg': '1024px',   // 桌面
      'xl': '1280px',   // 大屏 (管理后台)
    },
    extend: {
      // 自定义设计 Token
      colors: {
        primary: {
          50:  '#FFF2ED',
          100: '#FFD4C0',
          200: '#FFB088',
          300: '#FF8A54',
          400: '#FF7A3F',
          500: '#FF6B35',   // 主色
          600: '#E55A2B',
          700: '#CC4A1F',
          800: '#B23B16',
          900: '#992C0E',
        },
        accent: {
          400: '#86E5D6',
          500: '#4ECDC4',
          600: '#3AB5AD',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#3B82F6',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'PingFang SC', 'sans-serif'],
      },
    },
  },
};
```

### 7.2 移动端基准布局

以 375px 宽度为基准，所有样式默认为移动端：

```css
/* styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  /* iOS 安全区域 */
  .safe-top {
    padding-top: env(safe-area-inset-top, 0px);
  }
  .safe-bottom {
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
}
```

### 7.3 各断点布局策略

| 页面区域 | 手机 (< 640px) | 平板 (640–1024px) | 桌面 (> 1024px) |
|----------|----------------|-------------------|-----------------|
| 整体容器 | `w-full` | `max-w-3xl mx-auto` | `max-w-md mx-auto` (模拟手机) |
| 菜品网格 | `grid-cols-2` | `grid-cols-3` | `grid-cols-2`（限制宽度） |
| 购物车 | 底部悬浮栏 `fixed bottom-0` | 右下角悬浮面板 | 右下角悬浮面板 |
| 管理员看板 | `w-full` | `max-w-4xl mx-auto` | `max-w-6xl mx-auto` |
| 管理员订单列表 | 单列 | 双列 | 三列 |
| 字体基准 | `text-sm` (14px) | `text-sm` | `text-base` |

### 7.4 触控优化

```typescript
// 所有可交互元素的最小触控区域
// 在 tailwind 中用组合类实现
<button className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2">
  {/* 内容 */}
</button>

// QuantityStepper 中的 +/− 按钮
<button className="h-11 w-11 rounded-full border flex items-center justify-center
                     active:scale-90 transition-transform">
  −
</button>
```

### 7.5 横屏适配

```css
/* 小屏横屏时菜品网格改为 3 列，防止单个卡片过大 */
@media (max-width: 640px) and (orientation: landscape) {
  .dish-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

---

## 8. 关键交互实现策略

### 8.1 购物车底部悬浮栏

```typescript
// components/business/CartBar.tsx
// - 使用 useCartStore 获取 totalCount() + totalAmount()
// - 固定在页面底部: fixed bottom-0 left-0 right-0
// - 空态: opacity-50 + pointer-events-none
// - 点击"结算": navigate('/cart')
// - 点击购物车图标: 弹出 BottomSheet 展示购物车内商品
```

### 8.2 Bottom Sheet（半屏弹层）

```typescript
// components/ui/BottomSheet.tsx
// - 基于 framer-motion 实现
// - 从底部滑入: y: '100%' → y: 0
// - 背景遮罩: rgba(0,0,0,0.4) 渐变出现
// - 点击遮罩关闭
// - 内部滚动: overflow-y-auto, max-h-[60vh]
```

### 8.3 加入购物车飞入动效

```typescript
// 实现原理:
// 1. 点击"加"按钮时，捕获按钮坐标
// 2. 创建菜品图片的克隆元素，absolute 定位在按钮位置
// 3. framer-motion animate: 从按钮位置 → 底部购物车图标位置 (贝塞尔曲线)
// 4. 动画完成后移除克隆元素
// 5. 同时更新 useCartStore

// 核心代码骨架:
const handleAdd = (dish, event) => {
  const btnRect = event.currentTarget.getBoundingClientRect();
  const cartRect = cartIconRef.current.getBoundingClientRect();

  // 创建飞入元素
  const flyer = document.createElement('div');
  flyer.style.cssText = `position:fixed; left:${btnRect.left}px; top:${btnRect.top}px;
    width:${btnRect.width}px; height:${btnRect.height}px; z-index:9999;`;
  flyer.innerHTML = `<img src="${dish.image}" class="w-full h-full rounded-full object-cover" />`;
  document.body.appendChild(flyer);

  // animate flyer to cart position, then remove
  // (用 framer-motion 的 animate 函数或 Web Animations API)

  // 更新 store
  addItem({ dishId: dish.id, ... });
};
```

### 8.4 订单状态轮询

```typescript
// hooks/useOrderPolling.ts
// 使用 @tanstack/react-query 的 refetchInterval

export function useOrderPolling(orderId: number) {
  const updateStatus = useOrderStore((s) => s.updateStatus);
  const showAlert = useOrderStore((s) => s.showAlert);
  const prevStatusRef = useRef<string | null>(null);

  const query = useQuery({
    queryKey: ['orderStatus', orderId],
    queryFn: () => fetchOrderStatus(orderId),
    refetchInterval: 5000,  // 5 秒轮询
    enabled: !!orderId,
  });

  useEffect(() => {
    if (query.data) {
      const newStatus = query.data.status;
      if (prevStatusRef.current && prevStatusRef.current !== newStatus) {
        updateStatus(newStatus);
        if (newStatus === 'ready') {
          showAlert();  // 出餐提醒
        }
      }
      prevStatusRef.current = newStatus;
    }
  }, [query.data]);

  return query;
}
```

### 8.5 下拉刷新

```typescript
// 使用简单的 touch 事件实现 pull-to-refresh
// 或使用 React Query 的 refetch + 手动触发

// components/ui/PullToRefresh.tsx (简化版)
// - 监听 touchstart/touchmove/touchend
// - translateY 跟随手指位移
// - 下拉超过 80px 显示旋转图标
// - 松手后触发 onRefresh
// - 动画回弹
```

### 8.6 骨架屏

```typescript
// components/ui/Skeleton.tsx
// - 灰色脉冲动画: animate-pulse bg-gray-200 rounded
// - DishCard 骨架: h-40 w-full rounded-xl
// - 文本骨架: h-4 w-3/4 rounded
// - 配合 React Query 的 isLoading 状态使用
```

### 8.7 提交订单防抖

```typescript
// pages/customer/OrderConfirmPage.tsx
const [submitting, setSubmitting] = useState(false);

const handleSubmit = async () => {
  if (submitting) return;               // 防止重复点击
  setSubmitting(true);
  try {
    const order = await createOrder({ items: cartItems.map(...) });
    clearCart();
    navigate(`/pickup/${order.id}`);
  } catch (err) {
    // 错误已在拦截器中 Toast
  } finally {
    setSubmitting(false);
  }
};
```

---

## 9. 性能优化策略

### 9.1 构建优化

| 策略 | 实现 | 预期效果 |
|------|------|----------|
| **Code Splitting** | `React.lazy` + `Suspense` 路由级分割 | 首屏 JS < 100KB |
| **Tree Shaking** | ES Module 导入，lucide-react 按需引入 | 图标库仅打包使用到的 |
| **CSS 优化** | TailwindCSS JIT 模式 + PurgeCSS | CSS < 10KB |
| **资源压缩** | Vite 默认 esbuild + terser | JS/CSS 压缩率 60%+ |
| **图片优化** | 服务器 CDN + WebP 格式 + `loading="lazy"` | 首屏图片加载优化 |
| **预连接** | `<link rel="preconnect">` API 域名 | DNS 解析提前 |

### 9.2 运行时优化

```typescript
// 路由级懒加载
const MenuPage = lazy(() => import('@/pages/customer/MenuPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
// ...
```

```typescript
// React.memo 包裹不常变的业务组件
export const DishCard = memo(({ dish, onAdd }: DishCardProps) => {
  // ...
});
```

```typescript
// useMemo / useCallback 优化计算属性
const filteredDishes = useMemo(
  () => dishes.filter((d) => !categoryId || d.categoryId === categoryId),
  [dishes, categoryId]
);
```

### 9.3 渲染性能

| 情景 | 优化手段 |
|------|----------|
| 菜品列表 (50+ items) | `React.memo` + 虚拟列表（必要时引入 `@tanstack/virtual`） |
| 购物车频繁更新 | Zustand selector 精确订阅 `useCartStore(s => s.totalCount)` |
| 分类切换 | `useDeferredValue` 延迟非紧急更新 |
| 管理员订单实时刷新 | React Query `structuralSharing` 减少不必要渲染 |

### 9.4 网络优化

```typescript
// React Query 配置全局默认值
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,              // 30 秒默认 stale
      gcTime: 5 * 60_000,             // 5 分钟缓存保留
      retry: 2,                       // 失败重试 2 次
      refetchOnWindowFocus: false,    // 默认关闭窗口聚焦重取
    },
  },
});
```

---

## 10. 开发规范与约束

### 10.1 命名规范

| 类别 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `DishCard.tsx` |
| 组件函数 | PascalCase | `function DishCard() {}` |
| Hook 文件 | camelCase `use*` | `useDishes.ts` |
| Hook 函数 | camelCase `use*` | `function useDishes() {}` |
| Store 文件 | camelCase `use*Store` | `useCartStore.ts` |
| API 函数 | camelCase `fetch*` / `create*` / `update*` | `fetchDishes()` |
| 类型/接口 | PascalCase | `interface CartItem` |
| 常量 | UPPER_SNAKE_CASE | `const ADMIN_PASSWORD` |
| CSS 类名 | Tailwind 原子类 | `px-4 py-2` |

### 10.2 导入顺序

```typescript
// 1. React 核心
import { useState, useEffect, memo } from 'react';

// 2. 第三方库
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';

// 3. 内部模块 (路径别名)
import { useCartStore } from '@/store/useCartStore';
import { DishCard } from '@/components/business/DishCard';
import { fetchDishes } from '@/api/dishes';

// 4. 类型导入
import type { Dish } from '@/types/dish';
```

### 10.3 路径别名

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',   // 后端地址
        changeOrigin: true,
      },
    },
  },
});
```

### 10.4 TypeScript 严格模式

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

### 10.5 环境变量

```bash
# .env
VITE_API_BASE=/api

# .env.development
VITE_API_BASE=http://localhost:3000/api

# .env.production
VITE_API_BASE=/api
```

---

## 附录 A: 技术决策记录 (ADR)

### ADR-001: 选择 Zustand 而非 Redux Toolkit

- **背景**: 需要全局状态管理（购物车 + 认证 + 订单跟踪）
- **决策**: 使用 Zustand
- **理由**: 项目状态不复杂，RTK 的 slice/createAsyncThunk 引入过多模板代码；Zustand 的 persist 中间件天然满足 localStorage 持久化需求；bundle 体积更小
- **后果**: 需手动管理 persist 版本迁移，无 RTK Query 内置（用 React Query 替代）

### ADR-002: 选择 TailwindCSS 而非 CSS Modules / styled-components

- **背景**: 移动端优先，需快速迭代 UI
- **决策**: 使用 TailwindCSS
- **理由**: 原子类减少 CSS 文件数量；内置响应式断点 `sm:` `md:` `lg:`；设计 token 与需求文档配色一致（CSS 变量 → Tailwind 配置）
- **后果**: JSX 中 className 可能较长，用 `clsx` 管理条件类名

### ADR-003: 选择 React Query 管理服务端数据

- **背景**: 菜品列表、订单列表需要缓存 & 轮询
- **决策**: 使用 `@tanstack/react-query`
- **理由**: 内置缓存/过期策略、轮询、乐观更新、失败重试，减少大量 useEffect + useState 模板代码
- **后果**: 需理解 queryKey 设计约定

### ADR-004: 购物车用 localId (nanoid) 而非 dishId 作为 key

- **背景**: 购物车列表需要稳定的 React key
- **决策**: 使用运行时生成的 localId
- **理由**: 虽然当前同 dishId 合并，但保留未来"同一菜品不同规格分别添加"的扩展性
- **后果**: 需要额外一次 nanoid 生成

---

## 附录 B: 依赖安装清单

```bash
# 项目脚手架
npm create vite@latest client -- --template react-ts
cd client

# 核心
npm install react-router-dom zustand axios @tanstack/react-query framer-motion

# UI 辅助
npm install lucide-react react-hot-toast clsx dayjs nanoid

# 开发依赖
npm install -D tailwindcss postcss autoprefixer @types/react @types/react-dom
npm install -D eslint prettier eslint-plugin-react-hooks @typescript-eslint/parser @typescript-eslint/eslint-plugin prettier-plugin-tailwindcss
npm install -D husky lint-staged

# Tailwind 初始化
npx tailwindcss init -p
```

---

## 附录 C: 项目文件清单（预估）

| 类别 | 文件数 | 说明 |
|------|--------|------|
| `api/` | 5 | client.ts + 3 业务模块 + types.ts |
| `components/ui/` | 10 | 通用 UI 组件 |
| `components/business/` | 13 | 业务组件 |
| `components/layout/` | 4 | 布局组件 |
| `hooks/` | 6 | 自定义 Hooks |
| `pages/` | 9 | 6 顾客 + 3 管理员 |
| `store/` | 3 | Zustand stores |
| `routes/` | 3 | 路由配置 |
| `types/` | 3 | 类型定义 |
| `utils/` | 3 | 工具函数 |
| **总计** | **~59** | 不含配置文件和测试文件 |

---

> **frontend-architect-agent** | 执行状态: ✅ 完成  
> **输出文件**: `frontend_architecture.md`  
> **下一步建议**: 由 **backend-architect-agent** 进行数据库设计与 API 详细设计，然后 **frontend-developer-agent** + **backend-developer-agent** 并行开发。
