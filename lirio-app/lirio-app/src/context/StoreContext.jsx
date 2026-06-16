import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';
import {
  fetchCategories, fetchProducts, createProduct, updateProductDB, deleteProductDB, uploadProductImage,
  fetchReviews, fetchPendingReviews, moderateReviewDB,
  fetchCollections, updateCollectionDB,
  fetchInstagramFeed, updateInstagramPostDB,
  fetchSiteContent, updateSiteContentDB,
  fetchShippingZones, updateShippingZoneDB,
  fetchSettings, updateSettingDB,
  fetchCoupons, createCouponDB, toggleCouponDB, deleteCouponDB,
  fetchOrders, createOrderDB, updateOrderStatusDB,
  fetchSalesLog, createSaleDB, deleteSaleDB,
  addCustomerAddressDB, updateCustomerDB,
} from '../lib/api';

// =====================================================================
// CONTEXTO GLOBAL DE LA TIENDA
// =====================================================================
// Todos los datos del catálogo, pedidos, ventas, contenido del sitio,
// etc. viven aquí. Al cargar la app, se traen desde Supabase; cada acción
// (agregar producto, registrar venta, cambiar estado de pedido...) escribe
// en Supabase y también actualiza el estado local para que la interfaz
// reaccione al instante.
// =====================================================================

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

// Carrito y favoritos se guardan en localStorage (son temporales, por
// dispositivo/navegador, no necesitan estar en la base de datos).
const CART_KEY = "lirio_cart_v1";
const FAVORITES_KEY = "lirio_favorites_v1";

const loadLocal = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const { currentUser, customer, setCustomer } = useAuth();

  // ---- Datos del catálogo / contenido (cargados desde Supabase) ----
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState({});
  const [pendingReviews, setPendingReviews] = useState([]);
  const [collections, setCollections] = useState([]);
  const [instagramFeed, setInstagramFeed] = useState([]);
  const [siteContent, setSiteContent] = useState({ hero: {}, brandStory: {} });
  const [shippingZones, setShippingZones] = useState({});
  const [settings, setSettings] = useState({});
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [salesLog, setSalesLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // ---- Estado local (carrito, favoritos, UI) ----
  const [cart, setCart] = useState(() => loadLocal(CART_KEY, []));
  const [favorites, setFavorites] = useState(() => loadLocal(FAVORITES_KEY, []));
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // ---- Carga inicial de datos públicos del catálogo ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, prods, revs, cols, feed, content, zones, sett, coups] = await Promise.all([
          fetchCategories(), fetchProducts(), fetchReviews(),
          fetchCollections(), fetchInstagramFeed(), fetchSiteContent(),
          fetchShippingZones(), fetchSettings(), fetchCoupons(),
        ]);
        if (cancelled) return;
        setCategories(cats);
        setProducts(prods);
        setReviews(revs);
        setCollections(cols);
        setInstagramFeed(feed);
        setSiteContent(prev => ({ ...prev, ...content }));
        setShippingZones(zones);
        setSettings(sett);
        setCoupons(coups);
      } catch (e) {
        console.error("Error cargando datos de la tienda:", e);
        setLoadError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ---- Carga de datos administrativos (pedidos, ventas, reseñas pendientes) ----
  // Solo se cargan si hay sesión (se vuelven a intentar cuando cambia currentUser/admin,
  // las políticas de RLS filtran qué puede ver cada quien).
  const reloadAdminData = async () => {
    try {
      const [ords, pend, sales] = await Promise.all([
        fetchOrders(), fetchPendingReviews(), fetchSalesLog(),
      ]);
      setOrders(ords);
      setPendingReviews(pend);
      setSalesLog(sales);
    } catch (e) {
      console.warn("No se pudieron cargar datos administrativos:", e.message);
    }
  };

  useEffect(() => {
    reloadAdminData();
  }, [currentUser]);

  const freeShippingThreshold = settings.free_shipping_threshold ?? 120000;
  const setFreeShippingThreshold = async (value) => {
    await updateSettingDB('free_shipping_threshold', value);
    setSettings(prev => ({ ...prev, free_shipping_threshold: value }));
  };

  // =====================================================================
  // CARRITO
  // =====================================================================
  const addToCart = (productId, color, qty = 1) => {
    setCart(prev => {
      const idx = prev.findIndex(i => i.productId === productId && i.color === color);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, { productId, color, qty }];
    });
    showToast("Agregado al carrito");
  };
  const updateCartQty = (productId, color, qty) => {
    setCart(prev => prev.map(i => (i.productId === productId && i.color === color) ? { ...i, qty: Math.max(1, qty) } : i));
  };
  const removeFromCart = (productId, color) => {
    setCart(prev => prev.filter(i => !(i.productId === productId && i.color === color)));
  };

  // =====================================================================
  // FAVORITOS
  // =====================================================================
  const toggleFavorite = (productId) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        showToast("Eliminado de favoritos");
        return prev.filter(id => id !== productId);
      }
      showToast("Agregado a favoritos");
      return [...prev, productId];
    });
  };

  // =====================================================================
  // CUPONES
  // =====================================================================
  const applyCoupon = (code) => {
    const found = coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.active);
    if (found) {
      setAppliedCoupon(found);
      showToast(`Cupón "${found.code}" aplicado`);
      return { success: true, coupon: found };
    }
    showToast("Cupón inválido o expirado");
    return { success: false };
  };
  const removeCoupon = () => setAppliedCoupon(null);

  const addCoupon = async (coupon) => {
    await createCouponDB(coupon);
    setCoupons(prev => [...prev, coupon]);
  };
  const toggleCoupon = async (code) => {
    const current = coupons.find(c => c.code === code);
    await toggleCouponDB(code, !current.active);
    setCoupons(prev => prev.map(c => c.code === code ? { ...c, active: !c.active } : c));
  };
  const deleteCoupon = async (code) => {
    await deleteCouponDB(code);
    setCoupons(prev => prev.filter(c => c.code !== code));
  };

  // =====================================================================
  // DETALLES DEL CARRITO (cálculo de subtotal, descuento, etc.)
  // =====================================================================
  const cartDetails = useMemo(() => {
    const items = cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      return { ...item, product };
    }).filter(i => i.product);
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
    let discount = 0;
    let freeShippingCoupon = false;
    if (appliedCoupon) {
      if (appliedCoupon.type === "percent") discount = Math.round(subtotal * (appliedCoupon.value / 100));
      if (appliedCoupon.type === "freeshipping") freeShippingCoupon = true;
    }
    return { items, subtotal, discount, freeShippingCoupon };
  }, [cart, products, appliedCoupon]);

  // =====================================================================
  // PERFIL DE CLIENTE
  // =====================================================================
  const updateUserProfile = async (userId, data) => {
    await updateCustomerDB(userId, data);
    setCustomer(prev => prev && prev.id === userId ? { ...prev, ...data } : prev);
  };
  const addAddress = async (userId, address) => {
    const addr = await addCustomerAddressDB(userId, address);
    setCustomer(prev => prev && prev.id === userId ? { ...prev, addresses: [...prev.addresses, addr] } : prev);
    return addr;
  };

  // =====================================================================
  // PEDIDOS
  // =====================================================================
  const placeOrder = async (orderData) => {
    const newOrder = await createOrderDB({
      ...orderData,
      userId: currentUser ? currentUser.id : "guest",
      date: new Date().toISOString().slice(0, 10),
      status: "Confirmado",
      history: [{ step: "Confirmado", date: new Date().toISOString().slice(0, 10) }],
      carrier: null, trackingNumber: null,
    });
    setOrders(prev => [newOrder, ...prev]);

    // Otorga puntos al cliente (1 punto por cada $1.000 COP)
    if (currentUser) {
      const pointsEarned = Math.floor(newOrder.total / 1000);
      const newPoints = currentUser.points + pointsEarned;
      await updateCustomerDB(currentUser.id, { points: newPoints });
      setCustomer(prev => prev ? { ...prev, points: newPoints } : prev);
    }

    // Reduce el stock de cada producto comprado
    for (const item of orderData.items) {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        const newStock = Math.max(0, product.stock - item.qty);
        await updateProductDB(product.id, { ...product, stock: newStock });
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: newStock } : p));
      }
    }

    setCart([]);
    setAppliedCoupon(null);
    return newOrder;
  };

  const updateOrderStatus = async (orderId, status, carrier, trackingNumber) => {
    const order = orders.find(o => o.id === orderId);
    const today = new Date().toISOString().slice(0, 10);
    const history = [...order.history];
    if (!history.find(h => h.step === status)) {
      history.push({ step: status, date: today });
    }
    const newCarrier = carrier !== undefined ? carrier : order.carrier;
    const newTracking = trackingNumber !== undefined ? trackingNumber : order.trackingNumber;
    await updateOrderStatusDB(orderId, status, newCarrier, newTracking, history);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, carrier: newCarrier, trackingNumber: newTracking, history } : o));
  };

  // =====================================================================
  // PRODUCTOS (admin)
  // =====================================================================
  const addProduct = async (product) => {
    const created = await createProduct(product);
    setProducts(prev => [...prev, created]);
    return created.id;
  };
  const updateProduct = async (id, data) => {
    const current = products.find(p => p.id === id);
    const updated = await updateProductDB(id, { ...current, ...data });
    setProducts(prev => prev.map(p => p.id === id ? updated : p));
  };
  const deleteProduct = async (id) => {
    await deleteProductDB(id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // =====================================================================
  // ENVÍOS (admin)
  // =====================================================================
  const updateShippingZone = async (state, data) => {
    await updateShippingZoneDB(state, data);
    setShippingZones(prev => ({ ...prev, [state]: { ...prev[state], ...data } }));
  };

  // =====================================================================
  // RESEÑAS (admin)
  // =====================================================================
  const moderateReview = async (id, action) => {
    const review = pendingReviews.find(r => r.id === id);
    await moderateReviewDB(id, action, review);
    if (action === "approve" && review) {
      setReviews(prev => ({
        ...prev,
        [review.productId]: [...(prev[review.productId] || []), { id: review.id, author: review.author, rating: review.rating, date: review.date, text: review.text, photo: review.photo }],
      }));
      setProducts(prev => prev.map(p => p.id === review.productId ? { ...p, reviewsCount: (p.reviewsCount || 0) + 1 } : p));
    }
    setPendingReviews(prev => prev.filter(r => r.id !== id));
  };

  // =====================================================================
  // REGISTRO DE VENTAS (admin)
  // =====================================================================
  const addSale = async (sale) => {
    const created = await createSaleDB(sale);
    setSalesLog(prev => [created, ...prev]);
    return created;
  };
  const deleteSale = async (id) => {
    await deleteSaleDB(id);
    setSalesLog(prev => prev.filter(s => s.id !== id));
  };

  // =====================================================================
  // APARIENCIA / CONTENIDO DEL SITIO (admin)
  // =====================================================================
  const updateSiteContent = async (section, data) => {
    const merged = await updateSiteContentDB(section, data);
    setSiteContent(prev => ({ ...prev, [section]: merged }));
  };
  const updateCollection = async (id, data) => {
    await updateCollectionDB(id, data);
    setCollections(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  };
  const updateInstagramPost = async (id, data) => {
    await updateInstagramPostDB(id, data);
    setInstagramFeed(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  };

  // Sube una imagen al almacenamiento de Supabase y devuelve su URL pública
  const uploadImage = async (file) => uploadProductImage(file);

  const value = {
    loading, loadError, categories, settings,
    products, reviews, pendingReviews, coupons, shippingZones, freeShippingThreshold, setFreeShippingThreshold,
    orders, currentUser, cart, favorites, appliedCoupon, cartOpen, setCartOpen, toast,
    salesLog, addSale, deleteSale,
    siteContent, collections, instagramFeed, updateSiteContent, updateCollection, updateInstagramPost,
    addToCart, updateCartQty, removeFromCart, toggleFavorite, applyCoupon, removeCoupon, cartDetails,
    updateUserProfile, addAddress,
    placeOrder, updateOrderStatus, addProduct, updateProduct, deleteProduct,
    addCoupon, toggleCoupon, deleteCoupon, updateShippingZone, moderateReview, showToast,
    uploadImage, reloadAdminData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
