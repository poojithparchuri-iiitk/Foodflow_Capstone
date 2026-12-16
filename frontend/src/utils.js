export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const when = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const STATUS_TEXT = {
  PLACED: 'Order placed', PREPARING: 'Preparing', READY: 'Food ready', PICKED_UP: 'Out for delivery',
  DELIVERED: 'Delivered', CANCELLED: 'Cancelled', REJECTED: 'Rejected by restaurant',
};
