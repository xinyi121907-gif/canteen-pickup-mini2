# 食堂点餐取餐小程序 — 后端架构设计

> **项目**: canteen-pickup-mini  
> **Agent**: backend-architect-agent  
> **日期**: 2026-06-25  
> **技术栈**: Node.js + Express + TypeScript + SQLite (Prisma ORM)

---

## 目录

1. [技术选型](#1-技术选型)
2. [项目结构](#2-项目结构)
3. [数据库设计](#3-数据库设计)
4. [服务架构设计](#4-服务架构设计)
5. [RESTful API 设计](#5-restful-api-设计)
6. [取餐号生成逻辑](#6-取餐号生成逻辑)
7. [订单状态机](#7-订单状态机)
8. [管理员认证方案](#8-管理员认证方案)
9. [错误处理规范](#9-错误处理规范)
10. [并发安全设计](#10-并发安全设计)

---

## 1. 技术选型

| 层级 | 技术 | 版本 | 选型理由 |
|------|------|------|----------|
| 运行时 | Node.js | ≥ 18 LTS | 与前端共享 JavaScript 生态 |
| 语言 | TypeScript | ^5.x | 类型安全，提升可维护性 |
| 框架 | Express | ^4.21 | 轻量、成熟、生态丰富 |
| ORM | Prisma | ^6.x | 类型安全、迁移管理、SQLite 原生支持 |
| 数据库 | SQLite 3 | — | 零配置、单文件存储，适合轻量级应用 |
| 校验 | zod | ^3.x | TypeScript-first schema 校验 |
| 工具 | tsx | ^4.x | TypeScript 直接运行，开发无需编译 |
| 日志 | pino | ^9.x | 高性能 JSON 日志 |

### 1.1 数据库选型说明

SQLite 适合本项目原因：
- 食堂单机部署，无需分布式数据库
- 单文件存储，备份简单（直接复制文件）
- 通过 WAL 模式支持并发读写
- Prisma 提供完整的 SQLite 方言支持

---

## 2. 项目结构

```
server/
├── prisma/
│   ├── schema.prisma          # 数据库 Schema
│   ├── migrations/            # 迁移文件（自动生成）
│   └── seed.ts                # 种子数据（分类 + 菜品）
├── src/
│   ├── index.ts               # 应用入口
│   ├── app.ts                 # Express 应用配置
│   ├── config.ts              # 环境配置
│   │
│   ├── routes/
│   │   ├── index.ts           # 路由汇总
│   │   ├── dish.routes.ts     # /api/dishes, /api/categories
│   │   ├── order.routes.ts    # /api/orders (顾客)
│   │   └── admin.routes.ts    # /api/admin/*
│   │
│   ├── controllers/
│   │   ├── dish.controller.ts
│   │   ├── order.controller.ts
│   │   └── admin.controller.ts
│   │
│   ├── services/
│   │   ├── dish.service.ts
│   │   ├── order.service.ts
│   │   └── admin.service.ts
│   │
│   ├── repositories/
│   │   ├── dish.repository.ts
│   │   ├── order.repository.ts
│   │   └── admin.repository.ts
│   │
│   ├── middleware/
│   │   ├── error-handler.ts   # 全局错误处理
│   │   ├── admin-auth.ts      # 管理员 token 校验
│   │   └── validate.ts        # 请求体 zod 校验
│   │
│   ├── utils/
│   │   ├── pickup-no.ts       # 取餐号生成
│   │   ├── token.ts           # token 工具
│   │   └── errors.ts          # 自定义错误类
│   │
│   └── types/
│       └── index.ts           # TypeScript 类型定义
│
├── data/                      # SQLite 数据文件目录
│   └── canteen.db             # 数据库文件（gitignore）
├── package.json
├── tsconfig.json
└── .env
```

---

## 3. 数据库设计

### 3.1 ER 图 (实体关系)

```
┌──────────────┐       ┌──────────────────────┐       ┌──────────────────────┐
│   Category   │       │        Dish          │       │        Order         │
├──────────────┤       ├──────────────────────┤       ├──────────────────────┤
│ PK id        │──1:N──│ PK id                │       │ PK id                │
│    name      │       │    name              │       │    pickupNo  UNIQUE  │
│    sortOrder │       │    price             │       │    deviceId          │
│    createdAt │       │    image             │       │    status            │
└──────────────┘       │ FK categoryId       │       │    dineIn            │
                       │    stock             │       │    remark            │
                       │    isAvailable       │  1──N │    totalAmount       │
                       │    createdAt         │       │    createdAt         │
                       └──────────────────────┘       │    updatedAt         │
                              │                       └──────────┬───────────┘
                              │ N                               │ 1
                              │                                 │
                       ┌──────┴───────────┐                     │
                       │    OrderItem     │◄────────────────────┘
                       ├──────────────────┤
                       │ PK id            │
                       │ FK orderId       │
                       │ FK dishId        │
                       │    dishName      │
                       │    price         │
                       │    quantity       │
                       └──────────────────┘
```

### 3.2 Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL") // file:./data/canteen.db
}

// ========================
// Category — 菜品分类
// ========================
model Category {
  id        Int      @id @default(autoincrement())
  name      String                              // 分类名称（如"主食""炒菜""汤类"）
  sortOrder Int      @default(0)                // 排序顺序
  createdAt DateTime @default(now())

  dishes    Dish[]
}

// ========================
// Dish — 菜品
// ========================
model Dish {
  id          Int      @id @default(autoincrement())
  name        String                              // 菜品名称
  price       Float                               // 价格（元）
  image       String?                             // 图片 URL（可空）
  categoryId  Int                                 // 所属分类 ID
  stock       Int      @default(0)                // 当前库存
  isAvailable Boolean  @default(true)             // 是否上架
  createdAt   DateTime @default(now())

  category    Category   @relation(fields: [categoryId], references: [id])
  orderItems  OrderItem[]
}

// ========================
// Order — 订单
// ========================
model Order {
  id          Int         @id @default(autoincrement())
  pickupNo    String      @unique                     // 取餐号，唯一索引
  deviceId    String                                  // 设备标识（区分顾客）
  status      String      @default("preparing")       // preparing | ready | picked
  dineIn      Boolean     @default(true)              // true=堂食, false=打包
  remark      String?                                 // 备注
  totalAmount Float                                   // 订单总金额
  createdAt   DateTime    @default(now())             // 下单时间
  updatedAt   DateTime    @updatedAt                  // 最后更新时间

  items       OrderItem[]
}

// ========================
// OrderItem — 订单明细
// ========================
model OrderItem {
  id       Int    @id @default(autoincrement())
  orderId  Int                                      // 所属订单
  dishId   Int                                      // 菜品 ID
  dishName String                                   // 下单时菜品名称（冗余，锁定历史快照）
  price    Float                                    // 下单时单价（冗余，锁定价格）
  quantity Int                                      // 数量

  order    Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  dish     Dish  @relation(fields: [dishId], references: [id])
}
```

### 3.3 表结构说明

#### Category（分类表）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | INTEGER | ✓ | 自增 | 主键 |
| name | TEXT | ✓ | — | 分类名称，如"主食""炒菜""汤类""饮品" |
| sortOrder | INTEGER | ✓ | 0 | 排序序号，数值越小越靠前 |
| createdAt | DATETIME | ✓ | now() | 创建时间 |

**种子数据示例**：
| id | name | sortOrder |
|----|------|-----------|
| 1 | 主食 | 1 |
| 2 | 炒菜 | 2 |
| 3 | 汤类 | 3 |
| 4 | 饮品 | 4 |
| 5 | 小食 | 5 |

---

#### Dish（菜品表）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | INTEGER | ✓ | 自增 | 主键 |
| name | TEXT | ✓ | — | 菜品名称 |
| price | REAL | ✓ | — | 价格（元），单位精确到分 |
| image | TEXT | — | null | 图片 URL，null 时前端显示占位图 |
| categoryId | INTEGER | ✓ | — | 外键 → Category.id |
| stock | INTEGER | ✓ | 0 | 当前库存数量，0 = 售罄 |
| isAvailable | INTEGER | ✓ | 1 (true) | 是否上架，管理员可下架菜品 |
| createdAt | DATETIME | ✓ | now() | 创建时间 |

**设计要点**：
- `image` 可空：图片加载失败时前端展示占位图（需求 F-01）
- `stock = 0` 标记"售罄"，前端禁用加购按钮（需求 F-01）
- `isAvailable` 与 `stock` 独立：上架但库存为 0 显示"售罄"，下架直接不可见

---

#### Order（订单表）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | INTEGER | ✓ | 自增 | 主键 |
| pickupNo | TEXT | ✓ | — | 取餐号，UNIQUE 索引，格式 `YYYYMMDD-NNN` |
| deviceId | TEXT | ✓ | — | 顾客设备标识（前端生成 UUID 存 localStorage） |
| status | TEXT | ✓ | "preparing" | preparing \| ready \| picked |
| dineIn | INTEGER | ✓ | 1 (true) | 取餐方式：1=堂食，0=打包 |
| remark | TEXT | — | null | 顾客备注（如"少辣"） |
| totalAmount | REAL | ✓ | — | 订单总金额 = Σ(orderItem.price × quantity) |
| createdAt | DATETIME | ✓ | now() | 下单时间 |
| updatedAt | DATETIME | ✓ | now() | 最后更新时间（状态变更时自动更新） |

**设计要点**：
- `pickupNo` UNIQUE 约束防止取餐号重复（需求 F-04）
- `deviceId` 用于顾客查询"我的订单"（需求 F-06），v1 不实现用户系统
- `status` 三态字符串，比数字更可读
- `dineIn` 对应 UI 设计的堂食/打包选择
- `remark` 对应 UI 设计的备注输入框

---

#### OrderItem（订单明细表）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | INTEGER | ✓ | 主键 |
| orderId | INTEGER | ✓ | 外键 → Order.id（级联删除） |
| dishId | INTEGER | ✓ | 外键 → Dish.id（关联查询用） |
| dishName | TEXT | ✓ | 下单时菜品名称快照 |
| price | REAL | ✓ | 下单时单价快照 |
| quantity | INTEGER | ✓ | 数量 |

**设计要点**：
- `dishName`、`price` 冗余存储：防止后续菜品改名/调价影响历史订单数据
- `dishId` 保留外键关系，便于统计菜品销量、追溯
- `onDelete: Cascade`：删除订单时自动删除明细

---

### 3.4 索引设计

```sql
-- 取餐号快速查询（高频）
CREATE UNIQUE INDEX idx_order_pickup_no ON Order(pickupNo);

-- 顾客查自己的订单（按设备ID + 时间倒序）
CREATE INDEX idx_order_device_id ON Order(deviceId, createdAt DESC);

-- 管理员按状态筛选订单
CREATE INDEX idx_order_status ON Order(status, createdAt DESC);

-- 取餐号生成查询（当日最大值）
CREATE INDEX idx_order_pickup_no_prefix ON Order(pickupNo);

-- 菜品按分类筛选
CREATE INDEX idx_dish_category ON Dish(categoryId);

-- 订单明细按订单查询
CREATE INDEX idx_order_item_order ON OrderItem(orderId);
```

---

## 4. 服务架构设计

### 4.1 分层架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        HTTP Request                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Middleware Layer                          │
│  ┌───────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │  errorHandler │  │  adminAuth   │  │  validate(zod)   │ │
│  │  (全局错误处理) │  │  (管理员认证)  │  │  (请求体校验)     │ │
│  └───────────────┘  └──────────────┘  └──────────────────┘ │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Controller Layer                          │
│  ┌────────────────┐ ┌────────────────┐ ┌─────────────────┐ │
│  │ DishController │ │OrderController │ │ AdminController │ │
│  │                │ │                │ │                 │ │
│  │ GET  /categories│ │ POST /orders  │ │ POST /admin/    │ │
│  │ GET  /dishes   │ │ GET  /orders   │ │   login         │ │
│  │ GET  /dishes/  │ │ GET  /orders/  │ │ GET  /admin/    │ │
│  │   :id          │ │   :id          │ │   orders        │ │
│  │                │ │ GET  /orders/  │ │ PATCH /admin/   │ │
│  │                │ │   :id/status   │ │   orders/:id/   │ │
│  │                │ │                │ │   status        │ │
│  └───────┬────────┘ └───────┬────────┘ └────────┬────────┘ │
└──────────┼──────────────────┼───────────────────┼──────────┘
           │                  │                   │
           ▼                  ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                     Service Layer                            │
│  ┌────────────────┐ ┌────────────────┐ ┌─────────────────┐ │
│  │  DishService   │ │ OrderService   │ │ AdminService    │ │
│  │                │ │                │ │                 │ │
│  │ getCategories()│ │ createOrder()  │ │ login()        │ │
│  │ getDishes()    │ │ getOrders()    │ │ getAllOrders() │ │
│  │ getDishById()  │ │ getOrderById() │ │ updateOrder    │ │
│  │                │ │ getOrderStatus()│ │   Status()     │ │
│  └───────┬────────┘ └───────┬────────┘ └────────┬────────┘ │
└──────────┼──────────────────┼───────────────────┼──────────┘
           │                  │                   │
           ▼                  ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                   Repository Layer                           │
│  ┌────────────────┐ ┌────────────────┐ ┌─────────────────┐ │
│  │  DishRepo      │ │  OrderRepo     │ │  AdminRepo     │ │
│  │                │ │                │ │                │ │
│  │ (Prisma CRUD)  │ │ (Prisma CRUD)  │ │ (Prisma CRUD)  │ │
│  └───────┬────────┘ └───────┬────────┘ └────────┬────────┘ │
└──────────┼──────────────────┼───────────────────┼──────────┘
           │                  │                   │
           ▼                  ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                    Prisma Client                            │
│              (类型安全的数据库查询构建器)                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      SQLite 3                               │
│                  (canteen.db 单文件)                          │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 各层职责

| 层级 | 职责 | 不该做的事 |
|------|------|-----------|
| **Middleware** | 认证鉴权、请求校验、错误捕获、CORS、日志 | 不包含业务逻辑 |
| **Controller** | 解析 HTTP 请求/响应、参数提取、调用 Service、HTTP 状态码 | 不写业务逻辑、不直接操作 DB |
| **Service** | 核心业务逻辑、事务管理、状态转换校验 | 不直接写 SQL、不处理 HTTP |
| **Repository** | Prisma CRUD 封装、数据库查询优化 | 不包含业务规则 |
| **Utils** | 纯函数工具：取餐号生成、token 工具、错误类 | 不依赖 Express 上下文 |

### 4.3 依赖注入模式

采用简单的**构造函数注入**模式（无需 DI 容器）：

```typescript
// app.ts
const dishRepo = new DishRepository(prisma);
const orderRepo = new OrderRepository(prisma);

const dishService = new DishService(dishRepo);
const orderService = new OrderService(orderRepo, dishRepo);
const adminService = new AdminService(orderRepo);

const dishController = new DishController(dishService);
const orderController = new OrderController(orderService);
const adminController = new AdminController(adminService);

// 挂载路由
app.use('/api', dishRoutes(dishController));
app.use('/api', orderRoutes(orderController));
app.use('/api/admin', adminRoutes(adminController));
```

---

## 5. RESTful API 设计

### 5.1 完整端点清单

#### 5.1.1 菜品与分类 API（公开）

| # | 方法 | 路径 | 说明 | 权限 |
|---|------|------|------|------|
| 1 | `GET` | `/api/categories` | 获取分类列表 | 公开 |
| 2 | `GET` | `/api/dishes` | 获取菜品列表（支持筛选） | 公开 |
| 3 | `GET` | `/api/dishes/:id` | 获取单个菜品详情 | 公开 |

---

#### 5.1.2 订单 API（顾客）

| # | 方法 | 路径 | 说明 | 权限 |
|---|------|------|------|------|
| 4 | `POST` | `/api/orders` | 提交订单（创建订单 + 扣库存） | 公开（需 deviceId） |
| 5 | `GET` | `/api/orders` | 获取我的订单列表 | 公开（按 deviceId 查询） |
| 6 | `GET` | `/api/orders/:id` | 获取单个订单详情 | 公开（按 deviceId 校验归属） |
| 7 | `GET` | `/api/orders/:id/status` | 轮询订单状态（出餐提醒用） | 公开 |

---

#### 5.1.3 管理员 API

| # | 方法 | 路径 | 说明 | 权限 |
|---|------|------|------|------|
| 8 | `POST` | `/api/admin/login` | 管理员登录，获取 token | 公开 |
| 9 | `GET` | `/api/admin/orders` | 获取所有订单（支持状态筛选） | 管理员 |
| 10 | `PATCH` | `/api/admin/orders/:id/status` | 更新订单状态 | 管理员 |

---

### 5.2 请求/响应详细定义

#### #1 GET /api/categories — 获取分类列表

```
无请求参数
无请求体
```

**成功响应 (200)**

```json
{
  "data": [
    { "id": 1, "name": "主食", "sortOrder": 1, "_count": { "dishes": 12 } },
    { "id": 2, "name": "炒菜", "sortOrder": 2, "_count": { "dishes": 8 } },
    { "id": 3, "name": "汤类", "sortOrder": 3, "_count": { "dishes": 5 } },
    { "id": 4, "name": "饮品", "sortOrder": 4, "_count": { "dishes": 6 } },
    { "id": 5, "name": "小食", "sortOrder": 5, "_count": { "dishes": 4 } }
  ]
}
```

> `_count.dishes`：该分类下可点菜品数，用于前端展示徽标。

---

#### #2 GET /api/dishes — 获取菜品列表

**Query 参数**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| categoryId | number | 否 | — | 筛选指定分类 |
| keyword | string | 否 | — | 搜索菜品名称（模糊匹配） |
| availableOnly | boolean | 否 | true | 仅返回上架菜品 |

**请求示例**

```
GET /api/dishes?categoryId=2&keyword=肉
```

**成功响应 (200)**

```json
{
  "data": [
    {
      "id": 1,
      "name": "番茄炒蛋",
      "price": 12.0,
      "image": "https://cdn.example.com/tomato-egg.jpg",
      "categoryId": 2,
      "categoryName": "炒菜",
      "stock": 15,
      "isAvailable": true,
      "createdAt": "2026-06-25T08:00:00.000Z"
    },
    {
      "id": 2,
      "name": "红烧肉",
      "price": 25.0,
      "image": "https://cdn.example.com/hong-shao-rou.jpg",
      "categoryId": 2,
      "categoryName": "炒菜",
      "stock": 0,
      "isAvailable": true,
      "createdAt": "2026-06-25T08:00:00.000Z"
    }
  ]
}
```

> 前端根据 `stock === 0` 显示"售罄"标记、禁用加购按钮。

---

#### #3 GET /api/dishes/:id — 获取菜品详情

```
GET /api/dishes/1
```

**成功响应 (200)**

```json
{
  "data": {
    "id": 1,
    "name": "番茄炒蛋",
    "price": 12.0,
    "image": "https://cdn.example.com/tomato-egg.jpg",
    "categoryId": 2,
    "categoryName": "炒菜",
    "stock": 15,
    "isAvailable": true,
    "createdAt": "2026-06-25T08:00:00.000Z"
  }
}
```

**失败响应 (404)**

```json
{
  "error": "DISH_NOT_FOUND",
  "message": "菜品不存在"
}
```

---

#### #4 POST /api/orders — 提交订单 ⭐ 核心接口

**请求头**

| Header | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-Device-Id | string | ✓ | 设备标识（前端 localStorage UUID） |

**请求体**

```json
{
  "items": [
    { "dishId": 1, "quantity": 2 },
    { "dishId": 3, "quantity": 1 }
  ],
  "dineIn": true,
  "remark": "少辣"
}
```

**请求体 Schema (zod)**

```typescript
const createOrderSchema = z.object({
  items: z.array(z.object({
    dishId: z.number().int().positive(),
    quantity: z.number().int().min(1).max(99),
  })).min(1, "购物车不能为空"),
  dineIn: z.boolean().default(true),
  remark: z.string().max(200).optional(),
});
```

**成功响应 (201)**

```json
{
  "data": {
    "orderId": 42,
    "pickupNo": "20260625-003",
    "totalAmount": 36.5,
    "status": "preparing",
    "dineIn": true,
    "remark": "少辣",
    "createdAt": "2026-06-25T12:30:00.000Z",
    "items": [
      { "dishId": 1, "dishName": "番茄炒蛋", "price": 12.0, "quantity": 2 },
      { "dishId": 3, "dishName": "酸辣土豆丝", "price": 12.5, "quantity": 1 }
    ]
  }
}
```

**失败响应 (400) — 库存不足**

```json
{
  "error": "INSUFFICIENT_STOCK",
  "message": "以下菜品库存不足，请调整数量后重试",
  "details": [
    { "dishId": 1, "dishName": "番茄炒蛋", "available": 1, "requested": 2 }
  ]
}
```

**失败响应 (400) — 购物车为空**

```json
{
  "error": "EMPTY_CART",
  "message": "购物车为空，请先添加菜品"
}
```

**失败响应 (400) — 缺少设备标识**

```json
{
  "error": "DEVICE_ID_REQUIRED",
  "message": "缺少设备标识，请检查 X-Device-Id 请求头"
}
```

**事务执行流程**（详见 §10 并发安全设计）：

```
1. 校验 deviceId 存在
2. 校验 items 非空
3. 查询所有 dishId 对应的菜品，校验 dish 存在且 isAvailable
4. 逐条校验 quantity ≤ stock，任一不足返回 INSUFFICIENT_STOCK
5. BEGIN TRANSACTION
6.   逐条 UPDATE Dish SET stock = stock - quantity WHERE id = ? AND stock >= quantity
7.   检查 UPDATE 影响行数，若为 0（库存中途被抢）→ ROLLBACK，返回 INSUFFICIENT_STOCK
8.   生成取餐号（当日自增序号）
9.   计算 totalAmount = Σ(price × quantity)
10.   INSERT INTO Order
11.   INSERT INTO OrderItem (批量)
12. COMMIT TRANSACTION
13. 返回订单详情
```

---

#### #5 GET /api/orders — 获取我的订单列表

**请求头**

| Header | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-Device-Id | string | ✓ | 设备标识 |

**Query 参数**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| status | string | 否 | — | 筛选：preparing / ready / picked |
| page | number | 否 | 1 | 页码 |
| pageSize | number | 否 | 20 | 每页条数（最大 50） |

**请求示例**

```
GET /api/orders?status=preparing&page=1
```

**成功响应 (200)**

```json
{
  "data": [
    {
      "orderId": 42,
      "pickupNo": "20260625-003",
      "status": "ready",
      "totalAmount": 36.5,
      "dineIn": true,
      "createdAt": "2026-06-25T12:30:00.000Z",
      "items": [
        { "dishId": 1, "dishName": "番茄炒蛋", "price": 12.0, "quantity": 2 },
        { "dishId": 3, "dishName": "酸辣土豆丝", "price": 12.5, "quantity": 1 }
      ]
    },
    {
      "orderId": 40,
      "pickupNo": "20260625-001",
      "status": "picked",
      "totalAmount": 24.0,
      "dineIn": true,
      "createdAt": "2026-06-25T12:05:00.000Z",
      "items": [
        { "dishId": 5, "dishName": "宫保鸡丁", "price": 22.0, "quantity": 1 }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

---

#### #6 GET /api/orders/:id — 获取订单详情

```
GET /api/orders/42
Headers: X-Device-Id: device-uuid-xxx
```

**成功响应 (200)**

```json
{
  "data": {
    "orderId": 42,
    "pickupNo": "20260625-003",
    "status": "ready",
    "totalAmount": 36.5,
    "dineIn": true,
    "remark": "少辣",
    "createdAt": "2026-06-25T12:30:00.000Z",
    "updatedAt": "2026-06-25T12:45:00.000Z",
    "items": [
      { "dishId": 1, "dishName": "番茄炒蛋", "price": 12.0, "quantity": 2 },
      { "dishId": 3, "dishName": "酸辣土豆丝", "price": 12.5, "quantity": 1 }
    ]
  }
}
```

**失败响应 (404)**

```json
{
  "error": "ORDER_NOT_FOUND",
  "message": "订单不存在"
}
```

---

#### #7 GET /api/orders/:id/status — 轮询订单状态（轻量接口）

```
GET /api/orders/42/status
```

**成功响应 (200)**

```json
{
  "data": {
    "orderId": 42,
    "pickupNo": "20260625-003",
    "status": "ready",
    "updatedAt": "2026-06-25T12:45:00.000Z"
  }
}
```

> **设计说明**：此接口为轻量端点，仅返回状态信息，用于出餐提醒轮询（建议 5~10 秒间隔）。  
> 前端对比 `status` 或 `updatedAt` 变化，触发提醒 UI。

---

#### #8 POST /api/admin/login — 管理员登录

**请求体**

```json
{
  "password": "admin123"
}
```

**成功响应 (200)**

```json
{
  "data": {
    "token": "ADMIN_TOKEN_V1_d9f8a7b3c2e1...",
    "expiresIn": 86400
  }
}
```

**失败响应 (401)**

```json
{
  "error": "INVALID_PASSWORD",
  "message": "密码错误"
}
```

> **Token 生成机制**：见 §8 管理员认证方案。

---

#### #9 GET /api/admin/orders — 管理员获取所有订单

**请求头**

| Header | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-Admin-Token | string | ✓ | 管理员 token |

**Query 参数**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| status | string | 否 | — | 筛选：preparing / ready / picked |
| page | number | 否 | 1 | 页码 |
| pageSize | number | 否 | 20 | 每页条数（最大 100） |

**请求示例**

```
GET /api/admin/orders?status=preparing&page=1&pageSize=20
```

**成功响应 (200)**

```json
{
  "data": [
    {
      "orderId": 44,
      "pickupNo": "20260625-005",
      "status": "preparing",
      "totalAmount": 59.0,
      "dineIn": true,
      "remark": null,
      "createdAt": "2026-06-25T12:32:00.000Z",
      "items": [
        { "dishId": 1, "dishName": "番茄炒蛋", "price": 12.0, "quantity": 2 },
        { "dishId": 5, "dishName": "红烧肉", "price": 25.0, "quantity": 1 },
        { "dishId": 8, "dishName": "清炒时蔬", "price": 10.0, "quantity": 1 }
      ]
    },
    {
      "orderId": 43,
      "pickupNo": "20260625-004",
      "status": "preparing",
      "totalAmount": 24.0,
      "dineIn": false,
      "remark": "打包多放醋",
      "createdAt": "2026-06-25T12:31:00.000Z",
      "items": [
        { "dishId": 15, "dishName": "炒面", "price": 15.0, "quantity": 1 },
        { "dishId": 20, "dishName": "可乐", "price": 9.0, "quantity": 1 }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 8,
    "totalPages": 1
  }
}
```

---

#### #10 PATCH /api/admin/orders/:id/status — 更新订单状态

**请求头**

| Header | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-Admin-Token | string | ✓ | 管理员 token |

**请求体**

```json
{
  "status": "ready"
}
```

**状态转换规则**：

| 当前状态 | 允许转换为 | 拒绝转换为 |
|----------|-----------|-----------|
| preparing | ready | picked |
| ready | picked | preparing |
| picked | —（终态） | 任何 |

**成功响应 (200)**

```json
{
  "data": {
    "orderId": 44,
    "pickupNo": "20260625-005",
    "status": "ready",
    "previousStatus": "preparing",
    "updatedAt": "2026-06-25T12:45:00.000Z"
  }
}
```

**失败响应 (400) — 非法状态转换**

```json
{
  "error": "INVALID_TRANSITION",
  "message": "不允许将订单状态从 preparing 直接转换为 picked"
}
```

**失败响应 (400) — 目标状态与当前状态相同**

```json
{
  "error": "SAME_STATUS",
  "message": "订单已是 preparing 状态，无需重复操作"
}
```

---

### 5.3 响应格式规范

所有 API 响应遵循统一格式：

```typescript
// 成功响应
{
  "data": T | T[],
  "pagination"?: {          // 仅列表接口
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  }
}

// 错误响应
{
  "error": string,          // 错误码（大写下划线）
  "message": string,        // 人类可读的错误信息
  "details"?: unknown       // 可选错误详情
}
```

---

## 6. 取餐号生成逻辑

### 6.1 格式规范

```
取餐号格式: YYYYMMDD-NNN

  YYYY    — 4 位年份
  MM      — 2 位月份（01-12）
  DD      — 2 位日期（01-31）
  NNN     — 3 位自增序号（001-999），每日重置

示例:
  20260625-001   ← 当天第 1 单
  20260625-002   ← 当天第 2 单
  20260625-999   ← 当天第 999 单（理论上限）
  20260626-001   ← 次日重置
```

### 6.2 生成算法

```typescript
// utils/pickup-no.ts

/**
 * 生成取餐号
 * 格式: YYYYMMDD-NNN（当日自增序号）
 * 
 * @param prisma Prisma 客户端或事务实例
 * @returns 唯一取餐号
 */
export async function generatePickupNo(prisma: PrismaClient | PrismaTransaction): Promise<string> {
  const today = getDateString(); // "20260625"

  // 查询今日已有的最大取餐号
  const lastOrder = await prisma.order.findFirst({
    where: {
      pickupNo: { startsWith: today },
    },
    orderBy: {
      pickupNo: 'desc',
    },
    select: { pickupNo: true },
  });

  let seq = 1;
  if (lastOrder) {
    // 从 "20260625-003" 中提取 "003" → 3
    const lastSeq = parseInt(lastOrder.pickupNo.split('-')[1], 10);
    seq = lastSeq + 1;
  }

  // 异常保护：超过当日上限
  if (seq > 999) {
    throw new PickupNoExhaustedError('当日取餐号已用完，请联系管理员');
  }

  return `${today}-${String(seq).padStart(3, '0')}`;
}

function getDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}
```

### 6.3 并发安全保证

取餐号生成在**数据库事务内部**执行（见 §4 POST /api/orders），利用 `pickupNo` 字段的 `UNIQUE` 约束：

1. 事务隔离级别确保两次查询不会读到相同的"最大取餐号"
2. Uniqueness 约束作为最后防线：万一冲突，数据库抛错 → 事务回滚 → 返回 500 让前端重试

> SQLite 在 WAL 模式下，写事务串行执行，生成逻辑天然安全。

---

## 7. 订单状态机

### 7.1 状态定义

| 状态值 | 中文名称 | 含义 | 顾客视角 | 管理员视角 |
|--------|---------|------|---------|-----------|
| `preparing` | 制作中 | 订单已提交，厨房正在制作 | 等待制作 | 待处理 / 开始制作 |
| `ready` | 待取餐 | 菜品制作完成，等待顾客领取 | 出餐提醒 | 等待顾客取餐 |
| `picked` | 已取餐 | 顾客已领取菜品，订单完成 | 完成 | 完成 |

### 7.2 状态流转图

```
                  POST /api/orders
                       │
                       ▼
              ┌─────────────────┐
              │    preparing    │  ← 初始状态（创建订单时自动设置）
              │     制作中       │
              └───────┬─────────┘
                      │
                      │ PATCH /api/admin/orders/:id/status
                      │     { "status": "ready" }
                      │
                      ▼
              ┌─────────────────┐
              │      ready      │
              │     待取餐       │  ← 触发顾客端出餐提醒
              └───────┬─────────┘
                      │
                      │ PATCH /api/admin/orders/:id/status
                      │     { "status": "picked" }
                      │
                      ▼
              ┌─────────────────┐
              │     picked      │
              │     已取餐       │  ← 终态，不再变更
              └─────────────────┘
```

### 7.3 状态转换表

```typescript
// services/admin.service.ts 中的状态机定义

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  preparing: ['ready'],
  ready:     ['picked'],
  picked:    [],              // 终态，不可再转换
};

function validateTransition(currentStatus: string, targetStatus: string): void {
  const allowed = ALLOWED_TRANSITIONS[currentStatus];

  if (currentStatus === targetStatus) {
    throw new SameStatusError(`订单已是 ${currentStatus} 状态`);
  }

  if (!allowed || !allowed.includes(targetStatus)) {
    throw new InvalidTransitionError(
      `不允许将订单状态从 ${currentStatus} 转换为 ${targetStatus}`
    );
  }
}
```

### 7.4 状态转换触发

| 触发事件 | 当前状态 → 目标状态 | 管理员操作 | 顾客端响应 |
|----------|-------------------|-----------|-----------|
| 创建订单 | — → preparing | — | 显示取餐号，状态=制作中 |
| 开始制作/出餐 | preparing → ready | 点击"出餐"按钮 | 轮询到 ready，显示取餐提醒 |
| 确认取餐 | ready → picked | 点击"标记已取餐" | 订单完成 |

---

## 8. 管理员认证方案

### 8.1 设计原则

v1 版本采用**极简化认证**：
- 硬编码管理员密码（`ADMIN_PASSWORD=admin123`，环境变量可覆盖）
- 登录成功后返回简单 token
- Token 格式：`ADMIN_TOKEN_V1_` + HMAC-SHA256(base64)
- Token 有效期 24 小时
- 无刷新机制（到期后重新登录）

### 8.2 Token 生成与验证

```typescript
// utils/token.ts

import crypto from 'crypto';

const SECRET = process.env.TOKEN_SECRET || 'canteen-secret-key-change-in-production';

/**
 * 生成管理员 token
 * @returns token 字符串
 */
export function generateAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400, // 24h
    jti: crypto.randomUUID(),                     // 唯一标识，防止重用
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(payloadB64)
    .digest('base64url');

  return `ADMIN_TOKEN_V1_${payloadB64}.${signature}`;
}

/**
 * 验证管理员 token
 * @param token 待验证的 token
 * @returns 有效返回 payload，无效返回 null
 */
export function verifyAdminToken(token: string): { role: string } | null {
  if (!token || !token.startsWith('ADMIN_TOKEN_V1_')) {
    return null;
  }

  const body = token.slice('ADMIN_TOKEN_V1_'.length);
  const [payloadB64, signature] = body.split('.');

  // 验证签名
  const expectedSig = crypto
    .createHmac('sha256', SECRET)
    .update(payloadB64)
    .digest('base64url');

  if (signature !== expectedSig) {
    return null;
  }

  // 解析 payload
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString());

  // 检查是否过期
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return { role: payload.role };
}
```

### 8.3 认证中间件

```typescript
// middleware/admin-auth.ts

import { Request, Response, NextFunction } from 'express';
import { verifyAdminToken } from '../utils/token';

export function adminAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers['x-admin-token'] as string;

  const payload = verifyAdminToken(token);

  if (!payload) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: '未授权访问，请先登录',
    });
  }

  // 将角色信息挂载到请求上下文
  (req as any).admin = payload;
  next();
}
```

### 8.4 认证流程

```
顾客端                    管理员端                     后端
   │                         │                         │
   │                         │  POST /api/admin/login  │
   │                         │  { password }           │
   │                         │ ──────────────────────▶ │
   │                         │                         │ 校验密码
   │                         │                         │ 生成 HMAC token
   │                         │  200 { token }         │
   │                         │ ◀────────────────────── │
   │                         │                         │
   │                         │  GET /api/admin/orders  │
   │                         │  X-Admin-Token: xxx    │
   │                         │ ──────────────────────▶ │
   │                         │                         │ 验证 token
   │                         │                         │ 返回订单列表
   │                         │  200 { data: [...] }   │
   │                         │ ◀────────────────────── │
```

### 8.5 环境变量

```bash
# .env
DATABASE_URL="file:./data/canteen.db"
ADMIN_PASSWORD="admin123"          # v1 简化实现，可修改
TOKEN_SECRET="change-this-in-production"  # HMAC 签名密钥
PORT=3000
NODE_ENV="development"
```

---

## 9. 错误处理规范

### 9.1 自定义错误类

```typescript
// utils/errors.ts

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public errorCode: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource.toUpperCase()}_NOT_FOUND`, `${resource}不存在`);
  }
}

export class InsufficientStockError extends AppError {
  constructor(details: Array<{ dishId: number; dishName: string; available: number; requested: number }>) {
    super(400, 'INSUFFICIENT_STOCK', '以下菜品库存不足，请调整数量后重试', details);
  }
}

export class InvalidTransitionError extends AppError {
  constructor(message: string) {
    super(400, 'INVALID_TRANSITION', message);
  }
}

export class SameStatusError extends AppError {
  constructor(message: string) {
    super(400, 'SAME_STATUS', message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = '未授权访问') {
    super(401, 'UNAUTHORIZED', message);
  }
}

export class PickupNoExhaustedError extends AppError {
  constructor(message = '当日取餐号已用完') {
    super(500, 'PICKUP_NO_EXHAUSTED', message);
  }
}
```

### 9.2 全局错误处理中间件

```typescript
// middleware/error-handler.ts

import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}`, err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.errorCode,
      message: err.message,
      details: err.details,
    });
  }

  // Prisma 已知异常
  if (err.constructor?.name === 'PrismaClientKnownRequestError') {
    const prismaErr = err as any;
    if (prismaErr.code === 'P2002') {
      return res.status(409).json({
        error: 'DUPLICATE',
        message: '数据冲突，请重试',
      });
    }
  }

  // 未知异常
  return res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: '服务器内部错误',
  });
}
```

### 9.3 错误码汇总

| HTTP | 错误码 | 触发条件 |
|------|--------|---------|
| 400 | `INSUFFICIENT_STOCK` | 下单时某菜品库存不足 |
| 400 | `EMPTY_CART` | 购物车为空时提交订单 |
| 400 | `DEVICE_ID_REQUIRED` | 请求头缺少 X-Device-Id |
| 400 | `INVALID_TRANSITION` | 订单状态非法转换 |
| 400 | `SAME_STATUS` | 订单已是目标状态 |
| 401 | `UNAUTHORIZED` | 管理员 token 无效或过期 |
| 401 | `INVALID_PASSWORD` | 管理员登录密码错误 |
| 404 | `DISH_NOT_FOUND` | 菜品不存在 |
| 404 | `ORDER_NOT_FOUND` | 订单不存在 |
| 409 | `DUPLICATE` | 取餐号冲突（极低概率） |
| 500 | `INTERNAL_ERROR` | 服务器未知异常 |
| 500 | `PICKUP_NO_EXHAUSTED` | 当日取餐号用尽（>999单） |

---

## 10. 并发安全设计

### 10.1 问题场景

两个顾客同时下单，购买同一种库存为 1 的菜品。若不做并发控制，两个订单都会扣减库存，造成超卖。

### 10.2 解决方案：数据库事务 + 原子更新

```typescript
// services/order.service.ts 核心代码

async createOrder(deviceId: string, input: CreateOrderInput): Promise<OrderResult> {
  // 步骤 1：校验输入
  if (!input.items?.length) throw new EmptyCartError();

  // 步骤 2：查询菜品信息并校验库存（事务外初筛）
  const dishIds = input.items.map(i => i.dishId);
  const dishes = await this.dishRepo.findByIds(dishIds);

  // 检查菜品存在性 & 上架状态
  const dishMap = new Map(dishes.map(d => [d.id, d]));
  for (const item of input.items) {
    const dish = dishMap.get(item.dishId);
    if (!dish || !dish.isAvailable) {
      throw new NotFoundError('Dish');
    }
  }

  // 步骤 3：事务执行
  return await this.prisma.$transaction(async (tx) => {
    // 3a. 原子扣减库存（UPDATE ... WHERE stock >= quantity）
    const insufficientItems: StockDetail[] = [];
    for (const item of input.items) {
      const result = await tx.dish.updateMany({
        where: { id: item.dishId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });

      if (result.count === 0) {
        const dish = dishMap.get(item.dishId)!;
        const current = await tx.dish.findUnique({
          where: { id: item.dishId },
          select: { stock: true },
        });
        insufficientItems.push({
          dishId: item.dishId,
          dishName: dish.name,
          available: current!.stock,
          requested: item.quantity,
        });
      }
    }

    // 3b. 库存不足 → 事务回滚
    if (insufficientItems.length > 0) {
      throw new InsufficientStockError(insufficientItems);
    }

    // 3c. 生成取餐号
    const pickupNo = await this.pickupNoGenerator(tx);

    // 3d. 计算总金额
    const totalAmount = input.items.reduce((sum, item) => {
      return sum + dishMap.get(item.dishId)!.price * item.quantity;
    }, 0);

    // 3e. 创建订单
    const order = await tx.order.create({
      data: {
        pickupNo,
        deviceId,
        status: 'preparing',
        dineIn: input.dineIn ?? true,
        remark: input.remark ?? null,
        totalAmount,
        items: {
          create: input.items.map(item => ({
            dishId: item.dishId,
            dishName: dishMap.get(item.dishId)!.name,
            price: dishMap.get(item.dishId)!.price,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    return mapOrderToResult(order);
  });
}
```

### 10.3 并发安全保证

```
        请求 A                    请求 B                   SQLite (WAL 模式)
           │                        │                           │
           │  BEGIN TRANSACTION     │                           │
           │ ──────────────────────▶│                           │
           │                        │  BEGIN TRANSACTION       │
           │                        │ ────────────────────────▶│  ← 等待 A 提交
           │  UPDATE dish           │                           │
           │  SET stock = stock - 2 │                           │  ← A 锁定行
           │  WHERE id=1 AND        │                           │
           │  stock >= 2            │                           │
           │ ◀─── count=1 (OK) ────│                           │
           │                        │                           │
           │  INSERT order ...      │                           │
           │  COMMIT                │                           │
           │ ──────────────────────▶│                           │  ← A 提交
           │                        │                           │
           │                        │  UPDATE dish             │
           │                        │  SET stock = stock - 1   │  ← B 获得锁
           │                        │  WHERE id=1 AND          │
           │                        │  stock >= 1              │
           │                        │ ◀─── count=1 (OK) ──────│  ← A 已扣 2，剩 1
           │                        │                           │
           │                        │  INSERT order ...        │
           │                        │  COMMIT                  │
           │                        │ ────────────────────────▶│

                           并发场景：两笔订单都成功，库存正确扣减
```

### 10.4 Prisma 交互式事务 (Interactive Transactions)

```typescript
// 启用交互式事务以支持在事务内执行查询
const order = await this.prisma.$transaction(async (tx) => {
  // tx 是事务专用 PrismaClient
  // 所有操作在同一事务内串行执行
});
```

> SQLite WAL 模式下，写事务独占写锁，天然串行化，结合 `stock >= quantity` 条件更新，彻底杜绝超卖。

---

## 附录 A: package.json 依赖

```json
{
  "name": "canteen-pickup-mini-server",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts",
    "db:reset": "prisma migrate reset",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^6.0.0",
    "cors": "^2.8.5",
    "express": "^4.21.0",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/node": "^20.0.0",
    "prisma": "^6.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.6.0"
  }
}
```

## 附录 B: 种子数据

```typescript
// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 创建分类
  const categories = await Promise.all([
    prisma.category.create({ data: { name: '主食', sortOrder: 1 } }),
    prisma.category.create({ data: { name: '炒菜', sortOrder: 2 } }),
    prisma.category.create({ data: { name: '汤类', sortOrder: 3 } }),
    prisma.category.create({ data: { name: '饮品', sortOrder: 4 } }),
    prisma.category.create({ data: { name: '小食', sortOrder: 5 } }),
  ]);

  // 创建菜品
  const dishes = [
    // 主食 (categoryId: 1)
    { name: '白米饭',       price: 2.00,  categoryId: 1, stock: 100, image: '/images/rice.jpg' },
    { name: '扬州炒饭',     price: 12.00, categoryId: 1, stock: 30,  image: '/images/fried-rice.jpg' },
    { name: '鸡蛋面',       price: 10.00, categoryId: 1, stock: 25,  image: '/images/egg-noodle.jpg' },
    // 炒菜 (categoryId: 2)
    { name: '番茄炒蛋',     price: 12.00, categoryId: 2, stock: 20,  image: '/images/tomato-egg.jpg' },
    { name: '红烧肉',       price: 25.00, categoryId: 2, stock: 15,  image: '/images/hongshao-rou.jpg' },
    { name: '宫保鸡丁',     price: 22.00, categoryId: 2, stock: 18,  image: '/images/gongbao-chicken.jpg' },
    { name: '酸辣土豆丝',   price: 6.50,  categoryId: 2, stock: 25,  image: '/images/sour-potato.jpg' },
    { name: '清炒时蔬',     price: 10.00, categoryId: 2, stock: 30,  image: '/images/veggie.jpg' },
    // 汤类 (categoryId: 3)
    { name: '蛋花汤',       price: 5.00,  categoryId: 3, stock: 40,  image: '/images/egg-soup.jpg' },
    { name: '紫菜汤',       price: 4.00,  categoryId: 3, stock: 0,   image: '/images/seaweed-soup.jpg' },  // 售罄
    { name: '番茄蛋汤',     price: 6.00,  categoryId: 3, stock: 35,  image: '/images/tomato-egg-soup.jpg' },
    // 饮品 (categoryId: 4)
    { name: '可乐',         price: 3.00,  categoryId: 4, stock: 60,  image: '/images/cola.jpg' },
    { name: '矿泉水',       price: 2.00,  categoryId: 4, stock: 80,  image: '/images/water.jpg' },
    { name: '橙汁',         price: 5.00,  categoryId: 4, stock: 30,  image: '/images/orange-juice.jpg' },
    // 小食 (categoryId: 5)
    { name: '煎蛋',         price: 2.50,  categoryId: 5, stock: 50,  image: '/images/fried-egg.jpg' },
    { name: '春卷',         price: 8.00,  categoryId: 5, stock: 20,  image: '/images/spring-roll.jpg' },
  ];

  for (const dish of dishes) {
    await prisma.dish.create({ data: dish });
  }

  console.log('✅ 种子数据创建完成');
  console.log(`   ${categories.length} 个分类`);
  console.log(`   ${dishes.length} 道菜品`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## 附录 C: 架构决策记录 (ADR)

| ID | 决策 | 理由 | 备选方案 |
|----|------|------|---------|
| ADR-001 | 使用 Prisma ORM 而非原生 SQL | 类型安全、迁移管理、减少样板代码 | better-sqlite3 + 手写 SQL |
| ADR-002 | SQLite 而非 PostgreSQL/MySQL | 零配置、单文件部署、食堂场景够用 | PostgreSQL (Docker 部署) |
| ADR-003 | 购物车纯前端存储 | 简化后端、减少数据库压力、无需登录 | 服务端购物车 (需要用户系统) |
| ADR-004 | deviceId 区分顾客 | v1 不实现用户系统，快速上线 | JWT 用户系统 |
| ADR-005 | HMAC token 而非 JWT | 简单够用，v1 无需刷新机制 | JWT + refresh token |
| ADR-006 | 订单明细冗余存储 dishName/price | 菜品改名/调价不影响历史订单 | 仅存 dishId，JOIN 查询 |
| ADR-007 | 库存扣减用 Prisma 事务 + 条件 UPDATE | 数据库层保证原子性，杜绝超卖 | Redis 分布式锁 / 悲观锁 SELECT FOR UPDATE |
| ADR-008 | 出餐提醒用轮询而非 WebSocket | 实现简单，食堂场景延迟可接受 | WebSocket / SSE |

---

> **backend-architect-agent** | 执行状态: ✅ 完成  
> **输出文件**: `backend_architecture.md`  
> **下一步建议**: 由 **backend-developer-agent** 实现后端代码  
> **可并行**: frontend-architect-agent 已可开始前端架构设计；frontend-developer-agent 和 backend-developer-agent 可并行开发
