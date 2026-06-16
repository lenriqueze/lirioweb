import React from 'react';
import Icon from '../../components/Icon';
import { FadeIn, formatCOP } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';

// Devuelve la fecha de hoy y los últimos 7 días en formato YYYY-MM-DD
const getLast7Days = () => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
};

export default function AdminDashboardPage({ navigate }) {
  const store = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);

  const ordersToday = store.orders.filter(o => o.date === today);
  const ordersMonth = store.orders.filter(o => o.date.startsWith(month));
  // Ventas registradas manualmente (registro tipo Excel)
  const salesToday2 = store.salesLog.filter(s => s.date === today);
  const salesMonth2 = store.salesLog.filter(s => s.date.startsWith(month));

  const salesToday = ordersToday.reduce((s, o) => s + o.total, 0) + salesToday2.reduce((s, r) => s + r.qty * r.price, 0);
  const salesMonth = ordersMonth.reduce((s, o) => s + o.total, 0) + salesMonth2.reduce((s, r) => s + r.qty * r.price, 0);
  const totalTransactionsMonth = ordersMonth.length + salesMonth2.length;
  const avgTicket = totalTransactionsMonth ? Math.round(salesMonth / totalTransactionsMonth) : 0;
  const lowStock = store.products.filter(p => p.stock <= 6);

  // Últimos 7 días (pedidos del checkout + ventas manuales registradas esos días)
  const days = getLast7Days();
  const dailySales = days.map(d =>
    store.orders.filter(o => o.date === d).reduce((s, o) => s + o.total, 0) +
    store.salesLog.filter(r => r.date === d).reduce((s, r) => s + r.qty * r.price, 0)
  );
  const maxSale = Math.max(...dailySales, 1);

  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Dashboard</h1>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginBottom: 32 }} className="admin-stats-grid">
        <StatCard label="Ventas de hoy" value={formatCOP(salesToday)} icon="package" />
        <StatCard label="Ventas del mes" value={formatCOP(salesMonth)} icon="award" />
        <StatCard label="Transacciones del mes" value={totalTransactionsMonth} icon="orders" />
        <StatCard label="Ticket promedio" value={formatCOP(avgTicket)} icon="tag" />
      </div>

      <FadeIn style={{ background: "var(--accent-soft)", borderRadius: "var(--radius-lg)", padding: "20px 24px", marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ fontSize: 15, marginBottom: 4 }}>¿Llevas tus ventas en Excel?</p>
          <p style={{ fontSize: 13, color: "var(--text-soft)" }}>Regístralas aquí como una hoja de cálculo y exporta a CSV cuando quieras.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('admin-sales-log')}>Ir al registro de ventas</button>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24 }} className="admin-dash-grid">
        <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 28 }}>
          <h3 style={{ fontSize: 18, marginBottom: 20 }}>Ventas — últimos 7 días</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 180 }}>
            {dailySales.map((s, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, justifyContent: "flex-end", height: "100%" }}>
                <div style={{ width: "100%", maxWidth: 36, background: "var(--brand)", borderRadius: "8px 8px 0 0", height: `${(s / maxSale) * 140}px`, minHeight: s > 0 ? 6 : 0, transition: "height .6s ease" }} title={formatCOP(s)} />
                <span style={{ fontSize: 10, color: "var(--text-soft)" }}>{days[i].slice(5)}</span>
              </div>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={100} style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 28 }}>
          <h3 style={{ fontSize: 18, marginBottom: 16 }}>Stock bajo</h3>
          {lowStock.length === 0 ? <p style={{ fontSize: 13, color: "var(--text-soft)" }}>Todos los productos tienen buen stock.</p> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {lowStock.map(p => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13 }}>{p.name}</span>
                  <span style={{ fontSize: 12, color: "#B0584A", background: "var(--bg)", padding: "3px 10px", borderRadius: "999px" }}>{p.stock} pzs</span>
                </div>
              ))}
            </div>
          )}
          <button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => navigate('admin-products')}>Ver inventario</button>
        </FadeIn>
      </div>

      <style>{`
        @media (max-width: 1100px){ .admin-stats-grid{ grid-template-columns: repeat(2,1fr) !important; } .admin-dash-grid{ grid-template-columns: 1fr !important; } }
        @media (max-width: 540px){ .admin-stats-grid{ grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}

const StatCard = ({ label, value, icon }) => (
  <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 22, display: "flex", flexDirection: "column", gap: 10 }}>
    <Icon name={icon} size={20} style={{ color: "var(--brand-dark)" }} />
    <span style={{ fontFamily: "var(--serif)", fontSize: 26 }}>{value}</span>
    <span style={{ fontSize: 12, color: "var(--text-soft)" }}>{label}</span>
  </FadeIn>
);
