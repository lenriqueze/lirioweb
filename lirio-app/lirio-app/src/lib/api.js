// =====================================================================
// CAPA DE ACCESO A DATOS (API)
// =====================================================================
// Aquí están todas las funciones que leen y escriben en Supabase.
// El resto de la app (componentes, StoreContext) llama a estas funciones
// y no necesita saber nada sobre nombres de tablas o columnas de la base
// de datos.
//
// Convención: las funciones devuelven datos en "camelCase" (como los usa
// el resto de la app en React), aunque en la base de datos las columnas
// estén en "snake_case" (como es convención en SQL/Postgres).
// =====================================================================

import { supabase } from './supabaseClient';

// =====================================================================
// AUTENTICACIÓN (Supabase Auth)
// =====================================================================
// Usamos el sistema de autenticación de Supabase tanto para clientes
// como para el panel de administración. Esto es más seguro que guardar
// contraseñas en texto plano.

export async function signUp(email, password, name) {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { name } },
  });
  if (error) throw error;
  return data;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return data.subscription;
}

// ---------------------------------------------------------------------
// Helpers de conversión entre snake_case (base de datos) y camelCase (app)
// ---------------------------------------------------------------------
const productFromDB = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category_id,
  price: Number(row.price),
  stock: row.stock,
  colors: row.colors || [],
  materials: row.materials || [],
  description: row.description || '',
  care: row.care || '',
  sizeGuide: row.size_guide || '',
  images: row.images || [],
  featured: row.featured,
  isNew: row.is_new,
  rating: Number(row.rating || 0),
  reviewsCount: row.reviews_count || 0,
});

const productToDB = (p) => ({
  name: p.name,
  category_id: p.category,
  price: p.price,
  stock: p.stock,
  colors: p.colors,
  materials: p.materials,
  description: p.description,
  care: p.care,
  size_guide: p.sizeGuide,
  images: p.images,
  featured: p.featured ?? false,
  is_new: p.isNew ?? false,
});

const orderFromDB = (row) => ({
  id: row.id,
  userId: row.customer_id || 'guest',
  date: row.order_date,
  status: row.status,
  items: row.items || [],
  subtotal: Number(row.subtotal),
  shipping: Number(row.shipping),
  discount: Number(row.discount),
  total: Number(row.total),
  address: row.address || {},
  shippingMethod: row.shipping_method,
  payment: row.payment,
  contact: row.contact || {},
  carrier: row.carrier,
  trackingNumber: row.tracking_number,
  history: row.history || [],
});

const saleFromDB = (row) => ({
  id: row.id,
  date: row.sale_date,
  productId: row.product_id,
  productName: row.product_name,
  qty: row.qty,
  price: Number(row.price),
  customer: row.customer || '',
  payment: row.payment || '',
  notes: row.notes || '',
});

// =====================================================================
// CATEGORÍAS
// =====================================================================
export async function fetchCategories() {
  const { data, error } = await supabase.from('categories').select('*').order('id');
  if (error) throw error;
  return data.map(c => ({ id: c.id, name: c.name, desc: c.description }));
}

// =====================================================================
// PRODUCTOS
// =====================================================================
export async function fetchProducts() {
  const { data, error } = await supabase.from('products').select('*').order('created_at');
  if (error) throw error;
  return data.map(productFromDB);
}

export async function createProduct(product) {
  const { data, error } = await supabase.from('products').insert(productToDB(product)).select().single();
  if (error) throw error;
  return productFromDB(data);
}

export async function updateProductDB(id, product) {
  const { data, error } = await supabase.from('products').update(productToDB(product)).eq('id', id).select().single();
  if (error) throw error;
  return productFromDB(data);
}

export async function deleteProductDB(id) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

// Sube un archivo de imagen al bucket "product-images" y devuelve su URL pública
export async function uploadProductImage(file) {
  const ext = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(fileName, file);
  if (error) throw error;
  const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
  return data.publicUrl;
}

// =====================================================================
// RESEÑAS
// =====================================================================
export async function fetchReviews() {
  const { data, error } = await supabase.from('reviews').select('*');
  if (error) throw error;
  // Agrupamos por producto, como espera la app: { [productId]: [reviews...] }
  const grouped = {};
  for (const r of data) {
    if (!grouped[r.product_id]) grouped[r.product_id] = [];
    grouped[r.product_id].push({
      id: r.id, author: r.author, rating: r.rating, date: r.review_date, text: r.text, photo: r.photo,
    });
  }
  return grouped;
}

export async function fetchPendingReviews() {
  const { data, error } = await supabase.from('pending_reviews').select('*').order('created_at');
  if (error) throw error;
  return data.map(r => ({
    id: r.id, productId: r.product_id, productName: r.product_name,
    author: r.author, rating: r.rating, date: r.review_date, text: r.text, photo: r.photo,
  }));
}

export async function moderateReviewDB(id, action, review) {
  if (action === 'approve' && review) {
    const { error: insertError } = await supabase.from('reviews').insert({
      id: review.id, product_id: review.productId, author: review.author,
      rating: review.rating, review_date: review.date, text: review.text, photo: review.photo,
    });
    if (insertError) throw insertError;
    // Incrementa el contador de reseñas del producto
    const { data: product } = await supabase.from('products').select('reviews_count').eq('id', review.productId).single();
    if (product) {
      await supabase.from('products').update({ reviews_count: (product.reviews_count || 0) + 1 }).eq('id', review.productId);
    }
  }
  const { error } = await supabase.from('pending_reviews').delete().eq('id', id);
  if (error) throw error;
}

// =====================================================================
// COLECCIONES DESTACADAS
// =====================================================================
export async function fetchCollections() {
  const { data, error } = await supabase.from('collections').select('*');
  if (error) throw error;
  return data.map(c => ({ id: c.id, name: c.name, image: c.image, productIds: c.product_ids || [] }));
}

export async function updateCollectionDB(id, fields) {
  const dbFields = {};
  if (fields.name !== undefined) dbFields.name = fields.name;
  if (fields.image !== undefined) dbFields.image = fields.image;
  if (fields.productIds !== undefined) dbFields.product_ids = fields.productIds;
  const { error } = await supabase.from('collections').update(dbFields).eq('id', id);
  if (error) throw error;
}

// =====================================================================
// FEED DE INSTAGRAM
// =====================================================================
export async function fetchInstagramFeed() {
  const { data, error } = await supabase.from('instagram_feed').select('*').order('sort_order');
  if (error) throw error;
  return data.map(p => ({ id: p.id, image: p.image, productId: p.product_id }));
}

export async function updateInstagramPostDB(id, fields) {
  const dbFields = {};
  if (fields.image !== undefined) dbFields.image = fields.image;
  if (fields.productId !== undefined) dbFields.product_id = fields.productId;
  const { error } = await supabase.from('instagram_feed').update(dbFields).eq('id', id);
  if (error) throw error;
}

// =====================================================================
// CONTENIDO DEL SITIO (banner, historia de marca)
// =====================================================================
export async function fetchSiteContent() {
  const { data, error } = await supabase.from('site_content').select('*');
  if (error) throw error;
  const content = {};
  for (const row of data) {
    // "brand_story" -> "brandStory"
    const key = row.key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    content[key] = row.data;
  }
  return content;
}

export async function updateSiteContentDB(section, data) {
  // "brandStory" -> "brand_story"
  const key = section.replace(/([A-Z])/g, '_$1').toLowerCase();
  // Primero leemos el valor actual para combinarlo (merge)
  const { data: current } = await supabase.from('site_content').select('data').eq('key', key).single();
  const merged = { ...(current?.data || {}), ...data };
  const { error } = await supabase.from('site_content').upsert({ key, data: merged });
  if (error) throw error;
  return merged;
}

// =====================================================================
// ZONAS DE ENVÍO Y CONFIGURACIÓN GENERAL
// =====================================================================
export async function fetchShippingZones() {
  const { data, error } = await supabase.from('shipping_zones').select('*');
  if (error) throw error;
  const zones = {};
  for (const z of data) {
    zones[z.state] = { zone: z.zone, standard: Number(z.standard), express: Number(z.express), days: z.days, expressDays: z.express_days };
  }
  return zones;
}

export async function updateShippingZoneDB(state, fields) {
  const dbFields = {};
  if (fields.zone !== undefined) dbFields.zone = fields.zone;
  if (fields.standard !== undefined) dbFields.standard = fields.standard;
  if (fields.express !== undefined) dbFields.express = fields.express;
  if (fields.days !== undefined) dbFields.days = fields.days;
  if (fields.expressDays !== undefined) dbFields.express_days = fields.expressDays;
  const { error } = await supabase.from('shipping_zones').update(dbFields).eq('state', state);
  if (error) throw error;
}

export async function fetchSettings() {
  const { data, error } = await supabase.from('settings').select('*');
  if (error) throw error;
  const settings = {};
  for (const s of data) settings[s.key] = s.value;
  return settings;
}

export async function updateSettingDB(key, value) {
  const { error } = await supabase.from('settings').upsert({ key, value });
  if (error) throw error;
}

// =====================================================================
// CUPONES
// =====================================================================
export async function fetchCoupons() {
  const { data, error } = await supabase.from('coupons').select('*');
  if (error) throw error;
  return data.map(c => ({ code: c.code, type: c.type, value: Number(c.value), active: c.active, description: c.description }));
}

export async function createCouponDB(coupon) {
  const { error } = await supabase.from('coupons').insert({
    code: coupon.code, type: coupon.type, value: coupon.value, active: coupon.active, description: coupon.description,
  });
  if (error) throw error;
}

export async function toggleCouponDB(code, active) {
  const { error } = await supabase.from('coupons').update({ active }).eq('code', code);
  if (error) throw error;
}

export async function deleteCouponDB(code) {
  const { error } = await supabase.from('coupons').delete().eq('code', code);
  if (error) throw error;
}

// =====================================================================
// CLIENTES (usuarios registrados)
// =====================================================================
export async function fetchCustomerByEmail(email) {
  const { data, error } = await supabase
    .from('customers')
    .select('*, customer_addresses(*)')
    .eq('email', email.toLowerCase())
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return customerFromDB(data);
}

export async function fetchCustomerById(id) {
  const { data, error } = await supabase
    .from('customers')
    .select('*, customer_addresses(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return customerFromDB(data);
}

// Lista todos los clientes registrados (solo accesible para administradores, según RLS)
export async function fetchAllCustomers() {
  const { data, error } = await supabase.from('customers').select('*, customer_addresses(*)').order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(customerFromDB);
}

function customerFromDB(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    points: row.points,
    addresses: (row.customer_addresses || []).map(a => ({
      id: a.id, label: a.label, street: a.street, city: a.city, state: a.state, zip: a.zip, phone: a.phone,
    })),
  };
}

export async function createCustomer({ id, name, email }) {
  const { data, error } = await supabase.from('customers').insert({ id, name, email: email.toLowerCase(), points: 50 }).select().single();
  if (error) throw error;
  return customerFromDB({ ...data, customer_addresses: [] });
}

export async function updateCustomerDB(id, fields) {
  const { error } = await supabase.from('customers').update(fields).eq('id', id);
  if (error) throw error;
}

export async function addCustomerAddressDB(customerId, address) {
  const { data, error } = await supabase.from('customer_addresses').insert({
    customer_id: customerId, label: address.label || '', street: address.street,
    city: address.city, state: address.state, zip: address.zip || '', phone: address.phone || '',
  }).select().single();
  if (error) throw error;
  return { id: data.id, label: data.label, street: data.street, city: data.city, state: data.state, zip: data.zip, phone: data.phone };
}

// =====================================================================
// PEDIDOS
// =====================================================================
export async function fetchOrders() {
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(orderFromDB);
}

export async function createOrderDB(order) {
  // Genera un ID secuencial tipo LR-1052 basado en el último pedido existente
  const { data: last } = await supabase.from('orders').select('id').order('created_at', { ascending: false }).limit(1);
  let nextNum = 1042;
  if (last && last[0]) {
    const match = last[0].id.match(/LR-(\d+)/);
    if (match) nextNum = Number(match[1]) + 1;
  }
  const id = `LR-${nextNum}`;

  const { data, error } = await supabase.from('orders').insert({
    id,
    customer_id: order.userId && order.userId !== 'guest' ? order.userId : null,
    order_date: order.date,
    status: order.status,
    items: order.items,
    subtotal: order.subtotal,
    shipping: order.shipping,
    discount: order.discount,
    total: order.total,
    address: order.address,
    shipping_method: order.shippingMethod,
    payment: order.payment,
    contact: order.contact || {},
    carrier: order.carrier,
    tracking_number: order.trackingNumber,
    history: order.history,
  }).select().single();
  if (error) throw error;
  return orderFromDB(data);
}

export async function updateOrderStatusDB(orderId, status, carrier, trackingNumber, history) {
  const { error } = await supabase.from('orders').update({
    status, carrier, tracking_number: trackingNumber, history,
  }).eq('id', orderId);
  if (error) throw error;
}

// =====================================================================
// REGISTRO DE VENTAS MANUALES
// =====================================================================
export async function fetchSalesLog() {
  const { data, error } = await supabase.from('sales_log').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(saleFromDB);
}

export async function createSaleDB(sale) {
  const { data, error } = await supabase.from('sales_log').insert({
    sale_date: sale.date,
    product_id: sale.productId || null,
    product_name: sale.productName,
    qty: sale.qty,
    price: sale.price,
    customer: sale.customer || '',
    payment: sale.payment || '',
    notes: sale.notes || '',
  }).select().single();
  if (error) throw error;
  return saleFromDB(data);
}

export async function deleteSaleDB(id) {
  const { error } = await supabase.from('sales_log').delete().eq('id', id);
  if (error) throw error;
}
