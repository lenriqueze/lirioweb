import React, { useState } from 'react';
import Icon from '../../components/Icon';
import { Logo } from '../../lib/helpers';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout({ navigate, route, children }) {
  const auth = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const items = [
    { id: "admin-dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "admin-sales-log", label: "Registro de ventas", icon: "edit" },
    { id: "admin-appearance", label: "Apariencia", icon: "image" },
    { id: "admin-orders", label: "Pedidos", icon: "orders" },
    { id: "admin-products", label: "Productos", icon: "box" },
    { id: "admin-customers", label: "Clientes", icon: "users" },
    { id: "admin-shipping", label: "Envíos", icon: "truck" },
    { id: "admin-coupons", label: "Cupones", icon: "tag" },
    { id: "admin-reviews", label: "Reseñas", icon: "message" },
  ];

  const handleLogout = async () => {
    await auth.logout();
    navigate('home');
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside className="admin-sidebar" style={{ width: 240, background: "var(--bg-soft)", padding: "28px 18px", display: "flex", flexDirection: "column", gap: 4, borderRight: "1px solid var(--line)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 10px", marginBottom: 24 }}>
          <Logo size={32} />
          <span style={{ fontFamily: "var(--serif)", fontSize: 20, letterSpacing: "0.1em" }}>LIRIO</span>
        </div>
        {items.map(it => (
          <button key={it.id} onClick={() => { navigate(it.id); setNavOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: "var(--radius-sm)", fontSize: 14, textAlign: "left", background: route === it.id ? "var(--bg)" : "transparent", color: route === it.id ? "var(--text)" : "var(--text-soft)", fontWeight: route === it.id ? 500 : 300 }}>
            <Icon name={it.icon} size={17} />{it.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: "var(--radius-sm)", fontSize: 14, textAlign: "left", color: "var(--text-soft)" }}>
          <Icon name="logout" size={17} />Cerrar sesión
        </button>
      </aside>

      {/* Mobile nav toggle */}
      <button onClick={() => setNavOpen(true)} className="admin-mobile-toggle" aria-label="Abrir menú" style={{ display: "none", position: "fixed", top: 16, left: 16, zIndex: 60, background: "var(--bg)", borderRadius: "999px", padding: 10, boxShadow: "var(--shadow-card)" }}>
        <Icon name="menu" size={20} />
      </button>
      {navOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100 }} className="admin-mobile-nav">
          <div style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.35)" }} onClick={() => setNavOpen(false)} />
          <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: 240, background: "var(--bg-soft)", padding: "28px 18px", display: "flex", flexDirection: "column", gap: 4 }}>
            {items.map(it => (
              <button key={it.id} onClick={() => { navigate(it.id); setNavOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: "var(--radius-sm)", fontSize: 14, textAlign: "left", background: route === it.id ? "var(--bg)" : "transparent", color: route === it.id ? "var(--text)" : "var(--text-soft)" }}>
                <Icon name={it.icon} size={17} />{it.label}
              </button>
            ))}
            <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", fontSize: 14, color: "var(--text-soft)" }}>
              <Icon name="logout" size={17} />Cerrar sesión
            </button>
          </div>
        </div>
      )}

      <main style={{ flex: 1, padding: "32px 36px", maxWidth: "100%", overflowX: "hidden" }} className="admin-main">{children}</main>

      <style>{`
        @media (max-width: 900px){
          .admin-sidebar{ display: none !important; }
          .admin-mobile-toggle{ display: flex !important; }
          .admin-main{ padding: 70px 20px 40px !important; }
        }
      `}</style>
    </div>
  );
}
