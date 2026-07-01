import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '@/utils/constants';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── 请求拦截器：管理员接口注入 token (X-Admin-Token) ──
apiClient.interceptors.request.use((config) => {
  if (config.url?.startsWith('/admin')) {
    const raw = localStorage.getItem('canteen-auth');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const token = parsed?.state?.token;
        if (token) {
          config.headers['X-Admin-Token'] = token;
        }
      } catch { /* ignore */ }
    }
  }
  return config;
});

// ── 响应拦截器 ──
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url as string | undefined;

    // 管理员接口 401 → 清除本地 token 并通知页面登出
    if (status === 401 && url?.startsWith('/admin')) {
      localStorage.removeItem('canteen-auth');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
      // 不弹 toast，由 AdminPage 自行处理跳转
      return Promise.reject(error);
    }

    const msg =
      error.response?.data?.message || error.message || '网络异常，请重试';
    toast.error(msg);
    return Promise.reject(error);
  }
);
