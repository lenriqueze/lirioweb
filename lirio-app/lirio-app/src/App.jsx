import React, { useState, useEffect } from 'react';
import { StoreLayout } from './components/Layout';
import { useStore } from './context/StoreContext';
import { useAuth } from './context/AuthContext';

import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import FavoritesPage from './pages/FavoritesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccountPage from './pages/AccountPage';
import ContactPage from './pages/ContactPage';
import PoliciesPage from './pages/PoliciesPage';
import ShippingInfoPage from './pages/ShippingInfoPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminSalesLogPage from './pages/admin/AdminSalesLogPage';
import AdminAppearancePage from './pages/admin/AdminAppearancePage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminShippingPage from './pages/admin/AdminShippingPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';

const ADMIN_ROUTES = new Set(["admin-login", "admin-dashboard", "admin-sales-log", "admin-appearance", "admin-orders", "admin-products", "admin-customers", "admin-shipping", "admin-coupons", "admin-reviews"]);

export default function App() {
  const [route, setRoute] = useState("home");
  const [params, setParams] = useState({});
  const store = useStore();
  const auth = useAuth();

  const navigate = (newRoute, newParams = {}) => {
    setRoute(newRoute);
    setParams(newParams);
  };

  useEffect(() => { window.scrollTo(0, 0); }, [route, params]);

  // Pantalla de carga mientras se traen los datos iniciales de Supabase
  if (store.loading || auth.loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <span className="eyebrow">Lirio Accesorios</span>
        <p style={{ color: "var(--text-soft)" }}>Cargando...</p>
      </div>
    );
  }

  if (store.loadError) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, padding: 24, textAlign: "center" }}>
        <span className="eyebrow">Lirio Accesorios</span>
        <p style={{ color: "var(--text-soft)" }}>No se pudo conectar con la base de datos.</p>
        <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{store.loadError}</p>
      </div>
    );
  }

  // Guard de rutas de administración
  if (ADMIN_ROUTES.has(route) && route !== "admin-login" && !auth.isAdmin) {
    return <AdminLoginPage navigate={navigate} />;
  }

  switch (route) {
    case "home": return <StoreLayout navigate={navigate} route={route}><HomePage navigate={navigate} /></StoreLayout>;
    case "collection": return <StoreLayout navigate={navigate} route={route}><CollectionPage navigate={navigate} params={params} /></StoreLayout>;
    case "product": return <StoreLayout navigate={navigate} route={route}><ProductPage navigate={navigate} params={params} /></StoreLayout>;
    case "cart": return <StoreLayout navigate={navigate} route={route}><CartPage navigate={navigate} /></StoreLayout>;
    case "checkout": return <StoreLayout navigate={navigate} route={route}><CheckoutPage navigate={navigate} /></StoreLayout>;
    case "favorites": return <StoreLayout navigate={navigate} route={route}><FavoritesPage navigate={navigate} /></StoreLayout>;
    case "login": return <StoreLayout navigate={navigate} route={route}><LoginPage navigate={navigate} /></StoreLayout>;
    case "register": return <StoreLayout navigate={navigate} route={route}><RegisterPage navigate={navigate} /></StoreLayout>;
    case "account": return <StoreLayout navigate={navigate} route={route}><AccountPage navigate={navigate} /></StoreLayout>;
    case "contact": return <StoreLayout navigate={navigate} route={route}><ContactPage navigate={navigate} /></StoreLayout>;
    case "policies": return <StoreLayout navigate={navigate} route={route}><PoliciesPage navigate={navigate} /></StoreLayout>;
    case "shipping-info": return <StoreLayout navigate={navigate} route={route}><ShippingInfoPage navigate={navigate} /></StoreLayout>;

    case "admin-login": return <AdminLoginPage navigate={navigate} />;
    case "admin-dashboard": return <AdminLayout navigate={navigate} route={route}><AdminDashboardPage navigate={navigate} /></AdminLayout>;
    case "admin-sales-log": return <AdminLayout navigate={navigate} route={route}><AdminSalesLogPage navigate={navigate} /></AdminLayout>;
    case "admin-appearance": return <AdminLayout navigate={navigate} route={route}><AdminAppearancePage navigate={navigate} /></AdminLayout>;
    case "admin-orders": return <AdminLayout navigate={navigate} route={route}><AdminOrdersPage navigate={navigate} /></AdminLayout>;
    case "admin-products": return <AdminLayout navigate={navigate} route={route}><AdminProductsPage navigate={navigate} /></AdminLayout>;
    case "admin-customers": return <AdminLayout navigate={navigate} route={route}><AdminCustomersPage navigate={navigate} /></AdminLayout>;
    case "admin-shipping": return <AdminLayout navigate={navigate} route={route}><AdminShippingPage navigate={navigate} /></AdminLayout>;
    case "admin-coupons": return <AdminLayout navigate={navigate} route={route}><AdminCouponsPage navigate={navigate} /></AdminLayout>;
    case "admin-reviews": return <AdminLayout navigate={navigate} route={route}><AdminReviewsPage navigate={navigate} /></AdminLayout>;

    default: return <StoreLayout navigate={navigate} route={route}><HomePage navigate={navigate} /></StoreLayout>;
  }
}
