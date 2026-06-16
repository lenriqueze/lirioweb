import React, { useState, useEffect } from 'react';
import Icon from '../../components/Icon';
import { StatusBadge } from '../AccountPage';
import { FadeIn, formatCOP } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';
import { fetchAllCustomers } from '../../lib/api';

const StatCard = ({ label, value, icon }) => (
  <div style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 22, display: "flex", flexDirection: "column", gap: 10, minWidth: 160 }}>
    <Icon name={icon} size={20} style={{ color: "var(--brand-dark)" }} />
    <span style={{ fontFamily: "var(--serif)", fontSize: 26 }}>{value}</span>
    <span style={{ fontSize: 12, color: "var(--text-soft)" }}>{label}</span>
  </div>
);

export default function AdminCustomersPage() {
  const store = useStore();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchAllCustomers().then(setCustomers).catch(err => {
      console.error(err);
      store.showToast("No se pudo cargar la lista de clientes");
    }).finally(() => setLoading(false));
  }, []);

  if (selected) {
    const userOrders = store.orders.filter(o => o.userId === selected.id);
    const totalSpent = userOrders.reduce((s, o) => s + o.total, 0);
    return (
      <FadeIn>
        <button onClick={() => setSelected(null)} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 13, color: "var(--text-soft)" }}><Icon name="chevron-left" size={14} /> Volver a clientes</button>
        <h3 style={{ fontFamily: "var(--serif)", fontSize: 24, marginBottom: 4 }}>{selected.name}</h3>
        <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 20 }}>{selected.email} · {selected.points} puntos</p>
        <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Pedidos totales" value={userOrders.length} icon="orders" />
          <StatCard label="Total gastado" value={formatCOP(totalSpent)} icon="award" />
        </div>
        <h4 style={{ fontSize: 16, marginBottom: 12 }}>Historial de pedidos</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {userOrders.length === 0 && <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Este cliente aún no tiene pedidos.</p>}
          {userOrders.map(o => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", border: "1px solid var(--line)", borderRadius: "var(--radius-sm)", padding: "12px 16px", fontSize: 13 }}>
              <span>{o.id} · {o.date}</span>
              <StatusBadge status={o.status} />
              <span>{formatCOP(o.total)}</span>
            </div>
          ))}
        </div>
      </FadeIn>
    );
  }

  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Clientes</h1>
      </FadeIn>
      <FadeIn style={{ overflowX: "auto" }}>
        {loading ? (
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Cargando clientes...</p>
        ) : customers.length === 0 ? (
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Aún no hay clientes registrados.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--text-soft)" }}>
                <th style={{ padding: "10px 12px" }}>Nombre</th>
                <th style={{ padding: "10px 12px" }}>Correo</th>
                <th style={{ padding: "10px 12px" }}>Pedidos</th>
                <th style={{ padding: "10px 12px" }}>Puntos</th>
                <th style={{ padding: "10px 12px" }}></th>
              </tr>
            </thead>
            <tbody>
              {customers.map(u => (
                <tr key={u.id} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "10px 12px" }}>{u.name}</td>
                  <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{u.email}</td>
                  <td style={{ padding: "10px 12px" }}>{store.orders.filter(o => o.userId === u.id).length}</td>
                  <td style={{ padding: "10px 12px" }}>{u.points}</td>
                  <td style={{ padding: "10px 12px" }}><button className="btn btn-outline btn-sm" onClick={() => setSelected(u)}>Ver</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </FadeIn>
    </div>
  );
}
