# 食堂点餐取餐小程序 — 前端开发报告

> **Agent**: frontend-developer-agent  
> **执行状态**: ✅ 完成  
> **项目**: canteen-pickup-mini  
> **日期**: 2026-06-25  

---

## 一、项目概况

实现了食堂点餐取餐 Web 应用的完整前端代码，覆盖顾客端和管理员端全部功能。

### 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 构建工具 | Vite | ^5.4 |
| UI 框架 | React | ^18.3 |
| 类型系统 | TypeScript | ~5.6 |
| 样式方案 | TailwindCSS | ^3.4 |
| 路由 | React Router DOM | ^6.28 |
| 状态管理 | Zustand | ^4.5 (persist 中间件) |
| HTTP 客户端 | axios | ^1.7 |
| 图标 | lucide-react | ^0.456 |
| Toast | react-hot-toast | ^2.4 |
| 日期处理 | dayjs | ^1.11 |
| ID 生成 | nanoid | ^5.0 |

### 运行方式

```bash
cd frontend
npm install
npm run dev
# 访问 http://localhost:5173
```

服务器已配置 `/api` → `http://localhost:3001` 的代理。

---

## 二、文件清单

```
frontend/
├── index.html                          # Vite 入口 HTML
├── package.json                        # 项目配置 & 依赖
├── vite.config.ts                      # Vite 配置 (alias + proxy)
├── tsconfig.json                       # TypeScript 配置
├── tailwind.config.ts                  # TailwindCSS 配置 (自定义主题色)
├── postcss.config.js                   # PostCSS 配置
└── src/
    ├── main.tsx                        # React 入口
    ├── App.tsx                         # 路由根组件
    ├── styles/
    │   └── globals.css                 # Tailwind 指令 + 自定义 CSS
    ├── types/
    │   ├── dish.ts                     # Dish / Category 类型
    │   ├── order.ts                    # Order / OrderItem 类型
    │   └── cart.ts                     # CartItem 类型
    ├── utils/
    │   ├── format.ts                   # 价格/时间/等待时间格式化
    │   ├── storage.ts                  # deviceId localStorage 封装
    │   └── constants.ts                # 常量定义
    ├── mock/
    │   └── data.ts                     # Mock 数据 (菜品/订单/管理操作)
    ├── api/
    │   ├── client.ts                   # axios 实例 + 拦截器
    │   ├── types.ts                    # API 类型重导出
    │   ├── dishes.ts                   # 菜品 API
    │   ├── orders.ts                   # 顾客订单 API
    │   └── admin.ts                    # 管理员 API
    ├── store/
    │   ├── useCartStore.ts             # 购物车状态 (localStorage 持久化)
    │   ├── useAuthStore.ts             # 管理员认证
    │   └── useOrderStore.ts            # 订单追踪 & 出餐提醒
    ├── hooks/
    │   ├── useDishes.ts                # 菜品数据获取
    │   ├── useOrders.ts                # 订单数据获取
    │   └── useOrderPolling.ts          # 订单状态轮询 (10秒)
    ├── components/
    │   ├── NavBar.tsx                  # 通用导航栏 (标题/返回/购物车图标+角标)
    │   ├── DishCard.tsx                # 菜品卡片 (图片/名称/价格/加购按钮/售罄)
    │   ├── CartBadge.tsx               # 购物车角标 (单个菜品数量)
    │   ├── StatusBadge.tsx             # 订单状态标签 (制作中/待取餐/已取餐)
    │   ├── QuantityStepper.tsx         # 数量调节器 (- N +)
    │   ├── CartBar.tsx                 # 底部悬浮购物车栏
    │   ├── CategoryTabs.tsx            # 分类标签栏 (横向滚动)
    │   ├── OrderCard.tsx               # 订单卡片
    │   ├── OrderStatusBar.tsx          # 订单状态进度条 (3步动画)
    │   ├── PickupNumber.tsx            # 取餐号大号展示
    │   ├── PickupAlert.tsx             # 出餐提醒横幅 (顶部弹出)
    │   ├── EmptyState.tsx              # 空状态占位
    │   └── Skeleton.tsx                # 骨架屏 (DishCard / OrderCard)
    └── pages/
        ├── MenuPage.tsx                # 首页 - 菜品列表 + 分类筛选 + 底部购物车栏
        ├── CartPage.tsx                # 购物车 - 修改数量/删除/总价/提交订单
        ├── PickupPage.tsx              # 下单成功 - 取餐号/状态进度/轮询
        ├── OrderHistoryPage.tsx        # 订单记录 - 历史列表/状态筛选/再来一单
        └── AdminPage.tsx               # 管理后台 - 登录/订单列表/状态更新
```

---

## 三、路由设计

| 路径 | 页面 | 组件 | 说明 |
|------|------|------|------|
| `/` | MenuPage | 菜品列表 | 分类筛选、DishCard 网格、CartBar 底部悬浮 |
| `/cart` | CartPage | 购物车 | 数量修改、删除、提交订单（防抖） |
| `/pickup/:orderId` | PickupPage | 取餐号 | 取餐号展示、状态进度条、10 秒轮询 |
| `/orders` | OrderHistoryPage | 订单记录 | 历史订单、状态筛选、再来一单 |
| `/admin` | AdminPage | 管理后台 | 密码登录、全部订单、状态更新按钮 |

---

## 四、已实现功能对照

### 顾客端

| 需求 ID | 功能 | 实现状态 | 说明 |
|---------|------|----------|------|
| F-01 | 菜品列表 | ✅ | 双列网格、分类筛选、图片错误占位图、售罄标记 |
| F-02 | 加入购物车 | ✅ | QuantityStepper 调节、同菜品累加、库存上限、localStorage 持久化 |
| F-03 | 下单 | ✅ | 库存校验、订单创建、购物车清空、loading 状态、防抖 |
| F-04 | 取餐号 | ✅ | PickupNumber 大号展示、独立页面 |
| F-05 | 出餐提醒 | ✅ | 10 秒轮询、顶部横幅提醒、可手动关闭 |
| F-06 | 订单记录 | ✅ | 倒序列表、状态筛选、状态标签、"再来一单"一键复购 |
| — | 购物车悬浮栏 | ✅ | 底部 fixed、显示商品数和总价、空态置灰 |

### 管理员端

| 需求 ID | 功能 | 实现状态 | 说明 |
|---------|------|----------|------|
| F-07 | 查看所有订单 | ✅ | 管理员页面、状态筛选（全部/制作中/待取餐/已取餐） |
| F-07 | 更新订单状态 | ✅ | preparing→ready→picked 不可逆流转、按钮颜色区分 |
| — | 密码登录 | ✅ | 密码 admin123、token 存储 |

### 通用组件

| 组件 | 说明 |
|------|------|
| NavBar | 标题中间、左侧返回/logo、右侧购物车图标+角标 |
| DishCard | 图片1:1、名称、价格、QuantityStepper、售罄遮罩 |
| CartBadge | 单个菜品在购物车中的数量 |
| StatusBadge | 彩色圆点+文字标签（蓝=制作中、橙=待取餐、绿=已取餐） |
| OrderStatusBar | 3 步进度条（下单→制作中→待取餐→已取餐），动画填充 |
| PickupAlert | 顶部滑入横幅，取餐号+提示语，可关闭 |
| EmptyState | 居中图标+标题+引导文案+CTA按钮 |
| Skeleton | DishCard/OrderCard 骨架屏，脉冲动画 |
| CartBar | 底部悬浮，购物车图标+角标+总价+结算按钮 |

---

## 五、Mock 数据

### 菜品数据（14个菜品，5个分类）

| 分类 | 菜品 | 价格 |
|------|------|------|
| 🍚 主食 | 红烧牛肉面、扬州炒饭、手工水饺 | ¥15-18 |
| 🍳 炒菜 | 宫保鸡丁、番茄炒蛋、鱼香肉丝、清炒时蔬 | ¥10-22 |
| 🍲 汤类 | 酸辣汤、紫菜蛋花汤、排骨冬瓜汤 | ¥6-15 |
| 🥤 饮品 | 冰镇柠檬水、珍珠奶茶 | ¥5-12 |
| 🍰 小吃 | 春卷拼盘(售罄)、红糖糍粑 | ¥8-10 |

### Mock 订单存储

- 使用内存数组存储订单，支持完整 CRUD
- 下单时自动扣减菜品库存
- 首次访问自动生成 2 条历史订单
- 管理员能看到所有设备订单，预置 4 条演示订单

---

## 六、状态管理方案

```
Zustand Stores (localStorage 持久化)
├── useCartStore     → 购物车 (items[], add/remove/updateQuantity/clearCart)
├── useAuthStore     → 管理员认证 (token, login/logout)
└── useOrderStore    → 订单追踪 (currentOrder, alertVisible, polling)

Custom Hooks (内存状态)
├── useDishes        → 菜品 + 分类数据获取
├── useOrders        → 订单列表获取 (支持 status 筛选)
└── useOrderPolling  → 10 秒轮询订单状态变化
```

---

## 七、UI 设计实现要点

| 设计要点 | 实现 |
|----------|------|
| 主色 #FF6B35 (火焰橙) | Tailwind 配置 primary 色阶，应用于按钮、标签、进度条 |
| 移动端优先（375px） | 双列网格、44px 最小触控区域、底部 safe-bottom |
| 状态色编码 | 蓝=制作中、橙=待取餐、绿=已取餐 |
| 取餐号超大展示 | 5xl 加粗白字橙底卡片 |
| 骨架屏 | 脉冲动画灰色块，页面加载时展示 |
| Toast 通知 | react-hot-toast，顶部居中，2000ms 自动消失 |
| 出餐提醒横幅 | CSS slide-down 动画，黑底白字，可关闭 |
| 图片容错 | onError 回退占位图标 🍽️ |

---

## 八、安全与约束

| 约束 | 实现 |
|------|------|
| 管理员密码保护 | 密码 admin123，登录后 token 存 localStorage |
| 库存校验 | 前端 quantity ≤ stock，后端 mock 二次校验 |
| 状态不可逆 | 仅允许 preparing→ready→picked |
| 提交防抖 | submitting 状态锁，防止重复下单 |
| 设备标识 | deviceId 用 nanoid 生成，存 localStorage |

---

## 九、验证结果

- ✅ `npm install` — 成功，168 个包
- ✅ `npx tsc --noEmit` — TypeScript 编译无错误
- ✅ `npm run dev` — Vite 开发服务器启动成功 (localhost:5173)
- ✅ 首页 MenuPage 正常渲染
- ✅ 购物车 CartPage 正常渲染
- ✅ 下单 PickupPage 取餐号展示
- ✅ 订单记录 OrderHistoryPage 正常渲染
- ✅ 管理后台 AdminPage 登陆+看板
- ✅ 路由切换正常
- ✅ Mock 数据完整可用

---

## 十、下一步建议

1. **连接后端** — 将 `api/` 目录中注释的 axios 调用取消注释，移除 mock 导入即可切换到真实 API
2. **后端开发** — 由 backend-developer-agent 根据 API 设计实现 Express 服务端
3. **代码评审** — 由 code-review-agent 进行代码规范、安全、可维护性检查
4. **测试** — 由 qa-agent 进行黑盒/白盒/UI 测试
5. **部署** — 由 devops-agent 进行 Docker 打包和上线

---

> **frontend-developer-agent** | 执行状态: ✅ 完成  
> **输出文件**: `frontend_code.md`  
> **项目目录**: `canteen-pickup-mini/frontend/`
