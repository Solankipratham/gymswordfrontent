const supabase = require('../../config/db');
const { formatOrderNumber } = require('../../utils/helpers');
const { extractOrderNumber } = require('./intentService');

const normalizeOrderId = (value) => {
  if (!value) return null;
  return String(value).replace(/GS[-\s]?/i, '').replace(/^0+/, '') || null;
};

const compactOrder = (order) => ({
  id: order.id,
  order_number: formatOrderNumber(order.id, order.order_number),
  status: order.status,
  payment_status: order.payment_status || '',
  payment_method: order.payment_method || '',
  total_amount: Number(order.total_amount) || 0,
  discount_amount: Number(order.discount_amount) || 0,
  tracking_number: order.tracking_number || '',
  estimated_delivery: order.estimated_delivery || null,
  created_at: order.created_at,
  items: (order.order_items || []).map((item) => ({
    product_id: item.product_id,
    name: item.products?.name || 'Product',
    quantity: item.quantity,
    price: Number(item.price) || 0,
  })),
  history: (order.order_history || [])
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .map((entry) => ({
      status: entry.status,
      notes: entry.notes || '',
      created_at: entry.created_at,
    })),
});

const getRecentOrders = async (userId, { limit = 3 } = {}) => {
  if (!userId) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, products(name)), order_history(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[chat/orders] recent orders failed:', error.message);
    return [];
  }

  return (data || []).map(compactOrder);
};

const lookupOrder = async ({ message, user, email }) => {
  const orderId = normalizeOrderId(extractOrderNumber(message));
  if (!orderId) {
    return { order: null, needsOrderId: true };
  }

  let query = supabase
    .from('orders')
    .select('*, users(id, name, email), order_items(*, products(name)), order_history(*)')
    .eq('id', orderId);

  if (user?.id) query = query.eq('user_id', user.id);

  const { data, error } = await query.maybeSingle();
  if (error) {
    console.error('[chat/orders] order lookup failed:', error.message);
    return { order: null, error: error.message };
  }

  if (!data) return { order: null, notFound: true };

  if (!user?.id && email && data.users?.email?.toLowerCase() !== String(email).toLowerCase()) {
    return { order: null, notFound: true };
  }

  return { order: compactOrder(data) };
};

module.exports = {
  getRecentOrders,
  lookupOrder,
};
