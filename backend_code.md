# 食堂点餐取餐小程序 — 后端代码实现

> **Agent**: backend-developer-agent  
> **日期**: 2026-06-25  
> **项目**: canteen-pickup-mini  
> **状态**: ✅ 完成  
> **技术栈**: Node.js + Express + TypeScript + SQLite (Prisma ORM)

---

## 1. 执行摘要

完成了食堂点餐取餐小程序后端的全部代码实现，包括数据库设计、API 开发、种子数据、管理员认证和错误处理。

## 2. 项目结构

```
server/
├── prisma/
│   ├── schema.prisma          # 数据库 Schema（4个模型）
│   └── seed.ts                # 种子数据（4分类 + 8菜品）
├── src/
│   ├── index.ts               # 应用入口（启动服务器、优雅关闭）
│   ├── app.ts                 # Express 应用配置（CORS、路由挂载）
│   ├── config.ts              # 环境变量配置
│   ├── lib/
│   │   └── prisma.ts          # Prisma 客户端单例
│   ├── utils/
│   │   ├── pickup-no.ts       # 取餐号生成（YYYYMMDD-NNN）
│   │   └── token.ts           # 管理员 HMAC Token 生成/验证
│   ├── middleware/
│   │   ├── error-handler.ts   # 全局错误处理 + 自定义错误类
│   │   └── admin-auth.ts      # 管理员认证中间件
│   └── routes/
│       ├── dish.routes.ts     # 菜品/分类 API + 健康检查
│       ├── order.routes.ts    # 订单 API（顾客）
│       └── admin.routes.ts    # 管理员 API（登录、查单、改状态）
├── data/
│   └── canteen.db             # SQLite 数据库文件
├── package.json
├── tsconfig.json
├── .env
└── .gitignore
```

## 3. 数据库模型

### 3.1 Prisma Schema

| 模型 | 字段 |
|------|------|
| **Category** | id, name, sortOrder, createdAt |
| **Dish** | id, name, price, image, categoryId, stock, isAvailable, createdAt |
| **Order** | id, pickupNo (UNIQUE), deviceId, status, totalAmount, createdAt, updatedAt |
| **OrderItem** | id, orderId (FK→Order, Cascade), dishId (FK→Dish), dishName, price, quantity |

### 3.2 种子数据

| 分类 | 菜品 | 价格 | 库存 |
|------|------|------|------|
| 主食 | 红烧牛肉面 | ¥15.00 | 30 |
| 主食 | 蛋炒饭 | ¥10.00 | 40 |
| 小炒 | 宫保鸡丁 | ¥22.00 | 20 |
| 小炒 | 鱼香肉丝 | ¥18.00 | 25 |
| 饮品 | 冰可乐 | ¥3.00 | 60 |
| 饮品 | 柠檬茶 | ¥5.00 | 50 |
| 甜品 | 芒果布丁 | ¥8.00 | 15 |
| 甜品 | 红豆双皮奶 | ¥10.00 | **0 (售罄)** |

## 4. API 端点实现

### 4.1 全部端点

| # | 方法 | 路径 | 说明 | 状态 |
|---|------|------|------|------|
| 1 | `GET` | `/api/health` | 健康检查 | ✅ |
| 2 | `GET` | `/api/categories` | 分类列表（含菜品计数） | ✅ |
| 3 | `GET` | `/api/dishes` | 菜品列表（支持 ?categoryId=&keyword=） | ✅ |
| 4 | `GET` | `/api/dishes/:id` | 菜品详情 | ✅ |
| 5 | `POST` | `/api/orders` | 创建订单（事务扣库存 + 生成取餐号） | ✅ |
| 6 | `GET` | `/api/orders?deviceId=xxx` | 顾客订单记录（支持 ?status=&page=&pageSize=） | ✅ |
| 7 | `GET` | `/api/orders/:id` | 订单详情 | ✅ |
| 8 | `POST` | `/api/admin/login` | 管理员登录（返回 24h HMAC Token） | ✅ |
| 9 | `GET` | `/api/admin/orders` | 管理员查看所有订单（需 X-Admin-Token） | ✅ |
| 10 | `PATCH` | `/api/admin/orders/:id/status` | 更新订单状态（状态机校验） | ✅ |

### 4.2 端点测试结果

```
✅ GET  /api/health          → 200 { status: "ok", timestamp, uptime }
✅ GET  /api/categories      → 200 { data: [4分类] }
✅ GET  /api/dishes          → 200 { data: [8菜品] }
✅ GET  /api/dishes/1        → 200 { data: { 红烧牛肉面, stock:30 } }
✅ POST /api/orders          → 201 { pickupNo: "20260625-001", totalAmount: 52 }
✅ GET  /api/orders?deviceId=→ 200 { data: [1订单], pagination }
✅ POST /api/admin/login     → 200 { token: "ADMIN_TOKEN_V1_..." }
✅ GET  /api/admin/orders    → 200 { data: [所有订单] }
✅ PATCH /api/admin/orders/1/status → 200 { status: "ready" }
✅ PATCH ... status (无效转换)→ 400 INVALID_TRANSITION
✅ GET  /api/admin/orders    → 401 (无Token)
✅ POST /api/orders (库存校验)→ 库存扣减: 30→28 ✅
```

## 5. 核心功能实现

### 5.1 取餐号生成

- 格式：`YYYYMMDD-NNN`（如 `20260625-001`）
- 每日从 001 起编，上限 999
- 在数据库事务内生成，利用 UNIQUE 约束保证唯一性

### 5.2 并发安全的库存扣减

```typescript
// 事务 + 条件 UPDATE 防止超卖
const result = await tx.dish.updateMany({
  where: { id: item.dishId, stock: { gte: item.quantity } },
  data: { stock: { decrement: item.quantity } },
});
if (result.count === 0) {
  // 库存不足（已被其他事务扣完）
  insufficientItems.push({...});
}
```

### 5.3 订单状态机

```
preparing → ready → picked
                    (终态)
```

- 状态不可逆
- 非法转换返回 400 `INVALID_TRANSITION`
- 相同状态重复操作返回 400 `SAME_STATUS`

### 5.4 管理员认证

- 密码硬编码 `admin123`（可通过环境变量 `ADMIN_PASSWORD` 覆盖）
- Token 格式：`ADMIN_TOKEN_V1_<base64url-payload>.<hmac-sha256>`
- 有效期 24 小时
- 管理员 API 通过 `X-Admin-Token` 请求头认证

## 6. 错误处理

| HTTP | 错误码 | 说明 |
|------|--------|------|
| 400 | `VALIDATION_ERROR` | Zod 请求体校验失败 |
| 400 | `INSUFFICIENT_STOCK` | 库存不足（含详情） |
| 400 | `DEVICE_ID_REQUIRED` | 缺少设备标识 |
| 400 | `INVALID_TRANSITION` | 非法状态转换 |
| 400 | `SAME_STATUS` | 目标状态与当前相同 |
| 400 | `DISH_NOT_FOUND` | 菜品不存在 |
| 401 | `UNAUTHORIZED` | Token 无效或过期 |
| 401 | `INVALID_PASSWORD` | 管理员密码错误 |
| 404 | `CATEOGORY_NOT_FOUND` | 分类不存在 |
| 404 | `DISH_NOT_FOUND` | 菜品不存在 |
| 404 | `ORDER_NOT_FOUND` | 订单不存在 |
| 409 | `DUPLICATE` | 数据冲突（取餐号唯一约束） |
| 500 | `INTERNAL_ERROR` | 服务器内部错误 |

## 7. 运行方式

```bash
cd server
npm install
npm run dev
```

`npm run dev` 自动执行：
1. `prisma generate` — 生成 Prisma 客户端
2. `prisma db push` — 同步数据库 Schema
3. `tsx prisma/seed.ts` — 写入种子数据
4. `tsx watch src/index.ts` — 启动开发服务器（热重载）

服务器运行在 **http://localhost:3001**，CORS 允许 **localhost:5173**。

## 8. 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `DATABASE_URL` | `file:../data/canteen.db` | SQLite 文件路径 |
| `ADMIN_PASSWORD` | `admin123` | 管理员登录密码 |
| `TOKEN_SECRET` | `canteen-pickup-mini-secret-key-2026` | HMAC Token 签名密钥 |
| `PORT` | `3001` | 服务器端口 |
| `NODE_ENV` | `development` | 运行环境 |
| `CORS_ORIGIN` | `http://localhost:5173` | CORS 允许源 |

## 9. 文件清单

| 文件 | 行数 | 说明 |
|------|------|------|
| `package.json` | 30 | 项目依赖与脚本 |
| `tsconfig.json` | 18 | TypeScript 编译配置 |
| `.env` | 6 | 环境变量 |
| `.gitignore` | 8 | Git 忽略规则 |
| `prisma/schema.prisma` | 67 | 数据库模型定义 |
| `prisma/seed.ts` | 77 | 种子数据脚本 |
| `src/config.ts` | 15 | 配置读取 |
| `src/index.ts` | 60 | 应用入口 |
| `src/app.ts` | 40 | Express 配置 |
| `src/lib/prisma.ts` | 18 | Prisma 单例 |
| `src/utils/pickup-no.ts` | 37 | 取餐号生成 |
| `src/utils/token.ts` | 65 | Token 工具 |
| `src/middleware/error-handler.ts` | 78 | 错误处理 |
| `src/middleware/admin-auth.ts` | 28 | 管理员认证中间件 |
| `src/routes/dish.routes.ts` | 110 | 菜品/分类路由 |
| `src/routes/order.routes.ts` | 186 | 订单路由（顾客） |
| `src/routes/admin.routes.ts` | 155 | 管理员路由 |
| **总计** | **~1000** | **17 个源文件** |

---

> **backend-developer-agent** | 执行状态: ✅ 完成  
> **输出文件**: `backend_code.md`  
> **下一步建议**: 由 **frontend-developer-agent** 并行实现前端代码，或由 **code-review-agent** 对后端代码进行评审
