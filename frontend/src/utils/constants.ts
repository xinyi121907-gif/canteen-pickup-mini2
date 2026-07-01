/** API 基础地址。本地开发通过 Vite proxy → localhost:3001；生产环境通过 VITE_API_BASE_URL 指向 Render */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/** 后端服务 origin，用于拼接静态资源 URL（如图片）。本地指向 localhost:3001，生产从 VITE_API_BASE_URL 推导 */
export const API_ORIGIN: string = (() => {
  const base = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (base) return base.replace(/\/api\/?$/, '');
  return 'http://localhost:3001';
})();

export const ADMIN_PASSWORD = 'admin123';

export const ORDER_STATUS_MAP: Record<string, { label: string; color: string; bgColor: string }> = {
  preparing: { label: '制作中', color: '#3B82F6', bgColor: '#EFF6FF' },
  ready: { label: '待取餐', color: '#FF6B35', bgColor: '#FFF2ED' },
  picked: { label: '已取餐', color: '#10B981', bgColor: '#ECFDF5' },
};

export const POLLING_INTERVAL = 10000; // 10 seconds

export const MAX_QUANTITY = 99;
