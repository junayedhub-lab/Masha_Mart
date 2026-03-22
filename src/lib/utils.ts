import { appConfig } from '../config/appConfig';

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount: number): string {
  const { symbol, position, decimal_places } = appConfig.locale.currency;
  const formatted = amount.toFixed(decimal_places).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return position === 'prefix' ? `${symbol}${formatted}` : `${formatted}${symbol}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function getDiscountPercentage(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getStockStatus(stock: number, threshold: number = 5): {
  label: string;
  type: 'success' | 'warning' | 'error';
} {
  if (stock <= 0) return { label: 'Out of Stock', type: 'error' };
  if (stock <= threshold) return { label: `Only ${stock} left`, type: 'warning' };
  return { label: 'In Stock', type: 'success' };
}

export function getOrderStatusColor(status: string): string {
  const statusConfig = appConfig.orders.statuses.find(s => s.id === status);
  return statusConfig?.color || '#9E9E9E';
}

export function getShippingFee(zone: string, subtotal: number, customConfig?: any): number {
  const config = customConfig || appConfig.shipping;
  if (config.free_shipping_above > 0 && subtotal >= config.free_shipping_above) {
    return 0;
  }
  const zoneConfig = config.zones.find((z: any) => z.name === zone);
  return zoneConfig?.base_fee || config.zones[0]?.base_fee || 0;
}
