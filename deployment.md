# 🍽️ 食堂点餐取餐小程序 — 免费部署方案

---

## 架构概览

```
用户浏览器
    │
    ▼
┌─────────────────────────────┐
│  Vercel (前端静态托管)        │  ← 用户唯一入口
│  https://xxx.vercel.app      │
│  /        → 顾客点餐首页      │
│  /admin   → 管理员后台        │
│  /cart    → 购物车           │
│  /orders  → 订单记录          │
│  /pickup/:id → 取餐详情      │
└──────────┬──────────────────┘
           │ HTTPS (VITE_API_BASE_URL)
           ▼
┌─────────────────────────────┐
│  Render (后端 API 服务)       │  ← 仅作为 API，不直接给用户
│  https://xxx.onrender.com    │
│  /api/health                 │
│  /api/categories             │
│  /api/dishes                 │
│  /api/orders                 │
│  /api/admin/*                │
└──────────┬──────────────────┘
           │
           ▼
      SQLite 数据库
```

---

## 一、后端部署到 Render

### 1.1 准备工作

确保项目已推送到 GitHub 仓库。

### 1.2 创建 Render Web Service

1. 打开 [Render Dashboard](https://dashboard.render.com)
2. 点击 **New +** → **Web Service**
3. 连接 GitHub 仓库，选择项目
4. 填写配置：

| 配置项 | 值 |
|--------|---|
| **Name** | `canteen-pickup-api`（自定义） |
| **Root Directory** | `server` |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npx prisma generate && npx prisma db push` |
| **Start Command** | `node --import tsx src/index.ts` |
| **Free Plan** | ✅ 选中 |

### 1.3 设置环境变量

在 Render 的 **Environment** 标签页添加：

| 变量名 | 值 | 说明 |
|--------|---|------|
| `PORT` | `10000` | Render 自动分配端口，此处可不设置 |
| `NODE_ENV` | `production` | 生产环境 |
| `ADMIN_PASSWORD` | `admin123` | ⚠️ 上线后请改为强密码 |
| `TOKEN_SECRET` | `your-secret-key-change-me` | ⚠️ 上线后请改为随机字符串 |
| `CORS_ORIGIN` | `https://your-app.vercel.app` | 替换为实际 Vercel 域名 |
| `DATABASE_URL` | `file:../data/canteen.db` | SQLite 路径 |

> ⚠️ 注意：Render 免费计划的 SQLite 在每次部署后会重置。如需持久化，建议改用 [Turso](https://turso.tech)（免费额度）或 Render PostgreSQL。

### 1.4 部署后获取后端地址

部署成功后，Render 会分配地址，例如：
```
https://canteen-pickup-api.onrender.com
```

验证后端是否正常：
```
GET https://canteen-pickup-api.onrender.com/api/health
```
应返回 `{ "status": "ok", ... }`

---

## 二、前端部署到 Vercel

### 2.1 准备工作

项目根目录已包含 `vercel.json`，内容为 SPA 路由配置：
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### 2.2 部署步骤

1. 打开 [Vercel](https://vercel.com)，登录后点击 **Add New → Project**
2. 选择 GitHub 仓库
3. 配置构建参数：

| 配置项 | 值 |
|--------|---|
| **Framework Preset** | `Vite` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

4. 设置环境变量（**重要！**）：

| 变量名 | 值 | 说明 |
|--------|---|------|
| `VITE_API_BASE_URL` | `https://canteen-pickup-api.onrender.com/api` | 后端 API 地址 |

> ⚠️ `VITE_API_BASE_URL` 必须以 `/api` 结尾，例如 `https://xxx.onrender.com/api`

5. 点击 **Deploy**

### 2.3 部署后获取前端地址

部署成功后，Vercel 会分配地址，例如：
```
https://canteen-pickup-mini.vercel.app
```

---

## 三、最终用户访问

### 唯一入口
```
https://canteen-pickup-mini.vercel.app
```

### 页面路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | 智慧食堂 | 顾客点餐首页，右上角可进入管理后台 |
| `/admin` | 管理后台 | 管理员登录后可查看/修改订单状态 |
| `/cart` | 购物车 | 确认下单 |
| `/orders` | 我的订单 | 查看订单记录 |
| `/pickup/:id` | 取餐详情 | 查看取餐号和订单状态 |

### 顾客流程
1. 打开首页 → 浏览菜品 → 加入购物车
2. 点击购物车 → 提交订单 → 生成取餐号
3. 查看订单记录 → 等待出餐

### 管理员流程
1. 点击首页右上角 "🔒 管理" → 进入 `/admin`
2. 输入密码 → 登录 → 查看所有订单
3. 点击 "出餐" / "标记已取餐" → 更新订单状态

---

## 四、本地开发

```bash
# 1. 启动后端
cd server
npm install
npm run dev       # 包含 prisma generate + db push + seed + 启动

# 2. 启动前端
cd frontend
npm install
npm run dev       # Vite dev server with proxy → localhost:3001

# 3. 访问
open http://localhost:5173
```

本地开发时 `VITE_API_BASE_URL` 未设置，默认 `/api` 通过 Vite proxy 转发到 `localhost:3001`，无需额外配置。

---

## 五、注意事项

1. **Render 免费冷启动**：免费 Render 服务 15 分钟无请求会休眠，首次请求需等待 ~30 秒
2. **SQLite 数据不持久**：Render 每次部署会重置磁盘，生产环境建议迁移到 Turso/PostgreSQL
3. **管理员密码**：上线后务必在 Render 环境变量中修改 `ADMIN_PASSWORD` 和 `TOKEN_SECRET`
4. **CORS**：Render 的 `CORS_ORIGIN` 环境变量需设为 Vercel 域名，否则前端请求会被拦截
5. **自定义域名**：可在 Vercel 设置中绑定自己的域名
