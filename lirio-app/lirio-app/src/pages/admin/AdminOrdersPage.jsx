import React, { useState } from 'react';
import Icon from '../../components/Icon';
import { StatusBadge } from '../AccountPage';
import { FadeIn, formatCOP, inputStyle, Field } from '../../lib/helpers';
import { TRACKING_STEPS, CARRIERS } from '../../lib/constants';
import { useStore } from '../../context/StoreContext';

export default function AdminOrdersPage() {
  const store = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState(null);

  let orders = [...store.orders].sort((a, b) => b.date.localeCompare(a.date));
  if (search) orders = orders.filter(o => o.id.toLowerCase().includes(search.toLowerCase()));
  if (statusFilter) orders = orders.filter(o => o.status === statusFilter);

  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Pedidos</h1>
      </FadeIn>

      {selected ? (
        <AdminOrderDetail order={selected} onBack={() => setSelected(null)} />
      ) : (
        <FadeIn>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por # de pedido" style={{ ...inputStyle, maxWidth: 240 }} />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ ...inputStyle, maxWidth: 200 }}>
              <option value="">Todos los estados</option>
              {TRACKING_STEPS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ overflowX: "auto" }}>
            {orders.length === 0 ? (
              <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Aún no hay pedidos.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--text-soft)" }}>
                    <th style={{ padding: "10px 12px" }}>Pedido</th>
                    <th style={{ padding: "10px 12px" }}>Fecha</th>
                    <th style={{ padding: "10px 12px" }}>Cliente</th>
                    <th style={{ padding: "10px 12px" }}>Total</th>
                    <th style={{ padding: "10px 12px" }}>Estado</th>
                    <th style={{ padding: "10px 12px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "12px" }}>{o.id}</td>
                      <td style={{ padding: "12px", color: "var(--text-soft)" }}>{o.date}</td>
                      <td style={{ padding: "12px" }}>{o.userId === "guest" ? "Invitado" : (o.contact?.email || "Cliente registrado")}</td>
                      <td style={{ padding: "12px" }}>{formatCOP(o.total)}</td>
                      <td style={{ padding: "12px" }}><StatusBadge status={o.status} /></td>
                      <td style={{ padding: "12px" }}><button className="btn btn-outline btn-sm" onClick={() => setSelected(o)}>Ver</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </FadeIn>
      )}
    </div>
  );
}

const AdminOrderDetail = ({ order, onBack }) => {
  const store = useStore();
  const [status, setStatus] = useState(order.status);
  const [carrier, setCarrier] = useState(order.carrier || "");
  const [tracking, setTracking] = useState(order.trackingNumber || "");
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await store.updateOrderStatus(order.id, status, carrier || null, tracking || null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <FadeIn>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 13, color: "var(--text-soft)" }}><Icon name="chevron-left" size={14} /> Volver a pedidos</button>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 32 }} id="admin-order-grid">
        <div>
          <h3 style={{ fontFamily: "var(--serif)", fontSize: 24, marginBottom: 4 }}>Pedido {order.id}</h3>
          <p style={{ fontSize: 12, color: "var(--text-soft)", marginBottom: 20 }}>{order.date} · {order.userId === "guest" ? "Cliente invitado" : (order.contact?.email || "Cliente registrado")}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
            {order.items.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 14 }}>
                <img src={item.image} alt={item.name} style={{ width: 56, height: 70, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14 }}>{item.name}</p>
                  <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{item.color} · x{item.qty}</p>
                </div>
                <span style={{ fontSize: 14 }}>{formatCOP(item.price * item.qty)}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 13, color: "var(--text-soft)", borderTop: "1px solid var(--line)", paddingTop: 14 }}>
            <p>Envío a: {order.address.street}, {order.address.city}, {order.address.state}, {order.address.zip}</p>
            <p>Método: {order.shippingMethod} · Pago: {order.payment}</p>
            <p style={{ fontFamily: "var(--serif)", fontSize: 18, color: "var(--text)", marginTop: 8 }}>Total: {formatCOP(order.total)}</p>
          </div>
        </div>
        <div style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 24, alignSelf: "start" }}>
          <h4 style={{ fontSize: 16, marginBottom: 16 }}>Actualizar pedido</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Field label="Estado">
              <select value={status} onChange={e => setStatus(e.target.value)} style={inputStyle}>
                {TRACKING_STEPS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Paquetería">
              <select value={carrier} onChange={e => setCarrier(e.target.value)} style={inputStyle}>
                <option value="">Sin asignar</option>
                {CARRIERS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Número de guía"><input value={tracking} onChange={e => setTracking(e.target.value)} style={inputStyle} placeholder="Ej. 123456789" /></Field>
            <button className="btn btn-primary btn-block" onClick={save}>{saved ? "Guardado ✓" : "Guardar cambios"}</button>
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 900px){ #admin-order-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </FadeIn>
  );
};
