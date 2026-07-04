const supabase = require('../../config/db');
const { formatProduct } = require('../../utils/productHelpers');
const { extractSearchTerms } = require('./intentService');

const PRODUCT_SELECT = [
  'id',
  'name',
  'description',
  'short_description',
  'gender',
  'category',
  'collection',
  'product_type',
  'price',
  'sale_price',
  'stock',
  'stock_quantity',
  'color',
  'colors',
  'sizes',
  'image_url',
  'images',
  'rating',
  'review_count',
  'is_active',
  'is_featured',
  'is_trending',
  'is_sale',
  'is_new_arrival',
  'slug',
].join(',');

const sanitizeTerm = (term) => String(term || '').replace(/[%,]/g, ' ').replace(/\s+/g, ' ').trim();

const compactProduct = (product) => {
  const formatted = formatProduct(product);
  const stock = Number(formatted.stock_quantity ?? formatted.stock ?? 0);
  return {
    id: formatted.id,
    name: formatted.name,
    description: formatted.short_description || formatted.description || '',
    category: formatted.category || formatted.gender || '',
    product_type: formatted.product_type || '',
    collection: formatted.collection || '',
    price: Number(formatted.price) || 0,
    sale_price: formatted.sale_price == null ? null : Number(formatted.sale_price),
    effective_price: Number(formatted.sale_price || formatted.price || 0),
    stock,
    in_stock: stock > 0,
    colors: formatted.colors || [],
    sizes: formatted.sizes || [],
    rating: Number(formatted.rating) || 0,
    review_count: Number(formatted.review_count) || 0,
    image_url: formatted.images?.[0]?.url || formatted.image_url || '',
  };
};

const searchProducts = async (message, { limit = 6 } = {}) => {
  const term = sanitizeTerm(extractSearchTerms(message));
  const maxResults = Math.min(Math.max(Number(limit) || 6, 1), 10);

  let query = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(maxResults);

  if (term) {
    query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%,gender.ilike.%${term}%,category.ilike.%${term}%,product_type.ilike.%${term}%,collection.ilike.%${term}%`);
  }

  let { data, error } = await query;

  if (error) {
    console.error('[chat/productSearch] primary search failed:', error.message);
    let fallback = supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(maxResults);
    if (term) fallback = fallback.or(`name.ilike.%${term}%,description.ilike.%${term}%,gender.ilike.%${term}%`);
    ({ data, error } = await fallback);
  }

  if (error) {
    console.error('[chat/productSearch] fallback failed:', error.message);
    return { query: term, products: [], error: error.message };
  }

  return {
    query: term,
    products: (data || []).map(compactProduct),
  };
};

const getCategories = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('category, gender, product_type, collection')
    .eq('is_active', true);

  if (error) {
    console.error('[chat/productSearch] category load failed:', error.message);
    return [];
  }

  const values = new Set();
  for (const row of data || []) {
    [row.category, row.gender, row.product_type, row.collection].filter(Boolean).forEach((value) => values.add(value));
  }
  return [...values].sort();
};

module.exports = {
  getCategories,
  searchProducts,
};
