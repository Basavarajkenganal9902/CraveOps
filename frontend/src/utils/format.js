export function formatCurrency(value) {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getInitials(name) {
  if (!name) return 'CO';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export const ORDER_STATUS_META = {
  PLACED: { label: 'Placed', badgeClass: 'badge-info' },
  ACCEPTED: { label: 'Accepted', badgeClass: 'badge-info' },
  PREPARING: { label: 'Preparing', badgeClass: 'badge-warning' },
  READY: { label: 'Ready', badgeClass: 'badge-terracotta' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', badgeClass: 'badge-warning' },
  DELIVERED: { label: 'Delivered', badgeClass: 'badge-success' },
  REJECTED: { label: 'Rejected', badgeClass: 'badge-danger' },
  CANCELLED: { label: 'Cancelled', badgeClass: 'badge-danger' },
};

export const ORDER_LIFECYCLE = [
  { key: 'PLACED', label: 'Order Placed', desc: 'Sent to the kitchen for confirmation' },
  { key: 'ACCEPTED', label: 'Accepted', desc: 'The restaurant has confirmed your order' },
  { key: 'PREPARING', label: 'Preparing', desc: 'Chefs are freshly preparing your dishes' },
  { key: 'READY', label: 'Ready', desc: 'Packed carefully and awaiting courier' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'On the way to your address' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your meal!' },
];

export const PAYMENT_METHOD_LABEL = {
  CASH_ON_DELIVERY: 'Cash on Delivery',
  SIMULATED_ONLINE: 'Online Payment (Simulated)',
};

export function getNextOwnerStatuses(currentStatus) {
  const map = {
    PLACED: ['ACCEPTED', 'REJECTED'],
    ACCEPTED: ['PREPARING', 'REJECTED'],
    PREPARING: ['READY'],
    READY: ['OUT_FOR_DELIVERY'],
    OUT_FOR_DELIVERY: ['DELIVERED'],
    DELIVERED: [],
    REJECTED: [],
    CANCELLED: [],
  };
  return map[currentStatus] || [];
}

export function getRoleHomePath(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'RESTAURANT_OWNER') return '/owner';
  return '/';
}
