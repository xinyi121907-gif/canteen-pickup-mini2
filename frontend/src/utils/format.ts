import dayjs from 'dayjs';

/** Format price: ¥12.00 */
export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}

/** Format time: 2026-06-25 12:15 */
export function formatTime(dateStr: string): string {
  return dayjs(dateStr).format('YYYY-MM-DD HH:mm');
}

/** Format relative time: "刚刚" "5分钟前" */
export function formatRelativeTime(dateStr: string): string {
  const now = dayjs();
  const target = dayjs(dateStr);
  const diffMinutes = now.diff(target, 'minute');

  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;
  const diffHours = now.diff(target, 'hour');
  if (diffHours < 24) return `${diffHours}小时前`;
  return formatTime(dateStr);
}

/** Generate a random wait time estimation based on order count */
export function estimateWaitTime(orderCount: number): number {
  const baseWait = 8;
  const perOrder = 3;
  return Math.max(5, Math.min(30, baseWait + orderCount * perOrder));
}
