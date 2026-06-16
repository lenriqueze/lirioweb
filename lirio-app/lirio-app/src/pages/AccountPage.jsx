import React, { useState } from 'react';
import Icon from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { FadeIn, formatCOP, inputStyle, Field } from '../lib/helpers';
import { TRACKING_STEPS } from '../lib/constants';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export default function AccountPage({ navigate }) {
  const store = useStore();
  const auth = useAuth();
  const [tab, setTab] = useState("orders");
  const [selectedOrder, setSelectedOrder] = useState(null);

  if (!store.currentUser) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2 style={{ marginBottom: 16 }}>Inicia sesión para ver tu cuenta</h2>
        <button className="btn btn-primary" onClick={() => navigate('login')}>Iniciar sesión</button>
      </div>
    );
  }

  const user = store.currentUser;
  const myOrders = store.orders.filter(o => o.userId === user.id).sort((a, b) => b.date.localeCompare(a.date));

  const tabs = [
    { id: "orders", label: "Mis pedidos", icon: "orders" },
    { id: "tracking", label: "Seguimiento", icon: "truck" },
    { id: "favorites", label: "Favoritos", icon: "heart" },
    { id: "profile", label: "Mis datos", icon: "user" },
    { id: "points", label: "Recompensas", icon: "award" },
  ];

  return (
    <div className="container" style={{ padding: "48px 24px 80px" }}>
      <FadeIn style={{ marginBottom: 32 }}>
        <span className="eyebrow">Mi cuenta</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Hola, {user.name.split(' ')[0]}</h1>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 40 }} id="account-layout">
        <aside>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }} className="account-tabs">
            {tabs.map(t => (
              <button key={t.id} onClick={() => { setTab(t.id); setSelectedOrder(null); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14, textAlign: "left", background: tab === t.id ? "var(--bg-soft)" : "transparent", color: tab === t.id ? "var(--text)" : "var(--text-soft)" }}>
                <Icon name={t.icon} size={17} />{t.label}
              </button>
            ))}
            <button onClick={() => { auth.logout(); navigate('home'); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14, textAlign: "left", color: "var(--text-soft)", marginTop: 12 }}>
              <Icon name="logout" size={17} />Cerrar sesión
            </button>
          </div>
        </aside>

        <div>
          {tab === "orders" && (
            <FadeIn>
              {selectedOrder ? (
                <OrderDetail order={selectedOrder} onBack={() => setSelectedOrder(null)} />
              ) : myOrders.length === 0 ? (
                <p style={{ color: "var(--text-soft)" }}>Aún no tienes pedidos. <a href="#" onClick={(e) => { e.preventDefault(); navigate('collection'); }} style={{ textDecoration: "underline" }}>Explora la tienda</a></p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {myOrders.map(o => (
                    <button key={o.id} onClick={() => setSelectedOrder(o)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: "18px 22px", textAlign: "left" }}>
                      <div>
                        <p style={{ fontFamily: "var(--serif)", fontSize: 18 }}>{o.id}</p>
                        <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{o.date} · {o.items.length} {o.items.length === 1 ? 'pieza' : 'piezas'}</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <StatusBadge status={o.status} />
                        <p style={{ fontSize: 14, marginTop: 6 }}>{formatCOP(o.total)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </FadeIn>
          )}

          {tab === "tracking" && (
            <FadeIn>
              {myOrders.filter(o => o.status !== "Entregado").length === 0 ? (
                <p style={{ color: "var(--text-soft)" }}>No tienes pedidos en camino actualmente.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  {myOrders.filter(o => o.status !== "Entregado").map(o => (
                    <div key={o.id} style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: 22 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                        <p style={{ fontFamily: "var(--serif)", fontSize: 18 }}>Pedido {o.id}</p>
                        {o.carrier && <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{o.carrier} · Guía: {o.trackingNumber}</p>}
                      </div>
                      <TrackingTimeline order={o} />
                    </div>
                  ))}
                </div>
              )}
            </FadeIn>
          )}

          {tab === "favorites" && (
            <FadeIn>
              {store.favorites.length === 0 ? (
                <p style={{ color: "var(--text-soft)" }}>Aún no tienes piezas favoritas.</p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }} className="responsive-grid-3">
                  {store.products.filter(p => store.favorites.includes(p.id)).map(p => (
                    <ProductCard key={p.id} product={p} navigate={navigate} />
                  ))}
                </div>
              )}
              <button className="btn btn-outline btn-sm" style={{ marginTop: 20 }} onClick={() => navigate('favorites')}>Ver todos los favoritos</button>
            </FadeIn>
          )}

          {tab === "profile" && <ProfileTab user={user} />}

          {tab === "points" && (
            <FadeIn>
              <div style={{ background: "var(--accent-soft)", borderRadius: "var(--radius-lg)", padding: 32, textAlign: "center", marginBottom: 24 }}>
                <Icon name="award" size={32} style={{ color: "var(--brand-dark)", margin: "0 auto 12px", display: "block" }} />
                <p style={{ fontSize: 14, color: "var(--text-soft)" }}>Tienes</p>
                <p style={{ fontFamily: "var(--serif)", fontSize: 40 }}>{user.points} puntos</p>
                <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 8 }}>Ganas 1 punto por cada $1.000 COP en compras.</p>
              </div>
              <p style={{ fontSize: 13, color: "var(--text-soft)" }}>Próximamente podrás canjear tus puntos por descuentos exclusivos en piezas Lirio.</p>
            </FadeIn>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 800px){
          #account-layout{ grid-template-columns: 1fr !important; }
          .account-tabs{ flex-direction: row !important; overflow-x: auto; padding-bottom: 8px; }
          .account-tabs button{ white-space: nowrap; }
          .responsive-grid-3{ grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 540px){ .responsive-grid-3{ grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}

export const StatusBadge = ({ status }) => {
  const colors = {
    "Confirmado": { bg: "var(--bg-soft)", text: "var(--text-soft)" },
    "Preparando": { bg: "var(--accent-soft)", text: "var(--brand-dark)" },
    "Enviado": { bg: "var(--accent-soft)", text: "var(--brand-dark)" },
    "En camino": { bg: "var(--accent-soft)", text: "var(--brand-dark)" },
    "Entregado": { bg: "var(--bg-soft)", text: "var(--text)" },
  };
  const c = colors[status] || colors["Confirmado"];
  return <span style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", padding: "5px 12px", borderRadius: "999px", background: c.bg, color: c.text }}>{status}</span>;
};

export const TrackingTimeline = ({ order }) => (
  <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
    <div style={{ position: "absolute", top: 10, left: 0, right: 0, height: 2, background: "var(--line)" }} />
    <div style={{ position: "absolute", top: 10, left: 0, height: 2, background: "var(--brand)", width: `${(TRACKING_STEPS.indexOf(order.status) / (TRACKING_STEPS.length - 1)) * 100}%`, transition: "width .5s ease" }} />
    {TRACKING_STEPS.map((step, i) => {
      const done = TRACKING_STEPS.indexOf(order.status) >= i;
      const histEntry = order.history.find(h => h.step === step);
      return (
        <div key={step} style={{ position: "relative", flex: 1, textAlign: "center", zIndex: 1 }}>
          <div style={{ width: 22, height: 22, borderRadius: "50%", margin: "0 auto 8px", background: done ? "var(--brand)" : "var(--bg)", border: done ? "none" : "2px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
            {done && <Icon name="check" size={12} />}
          </div>
          <p style={{ fontSize: 11, color: done ? "var(--text)" : "var(--text-soft)" }}>{step}</p>
          {histEntry && <p style={{ fontSize: 10, color: "var(--text-soft)" }}>{histEntry.date}</p>}
        </div>
      );
    })}
  </div>
);

const OrderDetail = ({ order, onBack }) => (
  <div>
    <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 13, color: "var(--text-soft)" }}><Icon name="chevron-left" size={14} /> Volver a mis pedidos</button>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
      <div>
        <h3 style={{ fontFamily: "var(--serif)", fontSize: 24 }}>Pedido {order.id}</h3>
        <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{order.date}</p>
      </div>
      <StatusBadge status={order.status} />
    </div>
    {order.status !== "Entregado" && (
      <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: 22, marginBottom: 24 }}>
        <TrackingTimeline order={order} />
        {order.carrier && <p style={{ fontSize: 12, color: "var(--text-soft)", marginTop: 16, textAlign: "center" }}>{order.carrier} · Guía: {order.trackingNumber}</p>}
      </div>
    )}
    <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
      {order.items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 14 }}>
          <img src={item.image} alt={item.name} style={{ width: 64, height: 80, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 14 }}>{item.name}</p>
            <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{item.color} · x{item.qty}</p>
          </div>
          <span style={{ fontSize: 14 }}>{formatCOP(item.price * item.qty)}</span>
        </div>
      ))}
    </div>
    <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, fontSize: 14, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{formatCOP(order.subtotal)}</span></div>
      {order.discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", color: "var(--brand-dark)" }}><span>Descuento</span><span>-{formatCOP(order.discount)}</span></div>}
      <div style={{ display: "flex", justifyContent: "space-between" }}><span>Envío ({order.shippingMethod})</span><span>{order.shipping === 0 ? "Gratis" : formatCOP(order.shipping)}</span></div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--serif)", fontSize: 18, marginTop: 6 }}><span>Total</span><span>{formatCOP(order.total)}</span></div>
    </div>
    <div style={{ marginTop: 16, fontSize: 13, color: "var(--text-soft)" }}>
      <p>Enviado a: {order.address.street}, {order.address.city}, {order.address.state}, {order.address.zip}</p>
      <p>Pago: {order.payment}</p>
    </div>
  </div>
);

const ProfileTab = ({ user }) => {
  const store = useStore();
  const [name, setName] = useState(user.name);
  const [saved, setSaved] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: "", street: "", city: "", state: "Bogotá D.C.", zip: "", phone: "" });

  const saveName = async (e) => {
    e.preventDefault();
    await store.updateUserProfile(user.id, { name });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addAddress = async (e) => {
    e.preventDefault();
    await store.addAddress(user.id, newAddr);
    setNewAddr({ label: "", street: "", city: "", state: "Bogotá D.C.", zip: "", phone: "" });
    setShowAddForm(false);
  };

  return (
    <FadeIn>
      <h3 style={{ fontSize: 20, marginBottom: 16 }}>Información personal</h3>
      <form onSubmit={saveName} style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 400, marginBottom: 32 }}>
        <Field label="Nombre completo"><input value={name} onChange={e => setName(e.target.value)} style={inputStyle} /></Field>
        <Field label="Correo electrónico"><input value={user.email} disabled style={{ ...inputStyle, opacity: 0.6 }} /></Field>
        <button className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} type="submit">{saved ? "Guardado ✓" : "Guardar cambios"}</button>
      </form>

      <h3 style={{ fontSize: 20, marginBottom: 16 }}>Direcciones guardadas</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
        {user.addresses.length === 0 && <p style={{ color: "var(--text-soft)", fontSize: 13 }}>No tienes direcciones guardadas.</p>}
        {user.addresses.map(a => (
          <div key={a.id} style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: 16, fontSize: 13 }}>
            <p style={{ fontFamily: "var(--serif)", fontSize: 16, marginBottom: 4 }}>{a.label || "Dirección"}</p>
            <p style={{ color: "var(--text-soft)" }}>{a.street}, {a.city}, {a.state}, {a.zip}</p>
            {a.phone && <p style={{ color: "var(--text-soft)" }}>Tel: {a.phone}</p>}
          </div>
        ))}
      </div>
      {showAddForm ? (
        <form onSubmit={addAddress} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 420, border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: 18 }}>
          <Field label="Etiqueta (Casa, Oficina...)"><input value={newAddr.label} onChange={e => setNewAddr({ ...newAddr, label: e.target.value })} style={inputStyle} /></Field>
          <Field label="Calle y número"><input required value={newAddr.street} onChange={e => setNewAddr({ ...newAddr, street: e.target.value })} style={inputStyle} /></Field>
          <Field label="Ciudad"><input required value={newAddr.city} onChange={e => setNewAddr({ ...newAddr, city: e.target.value })} style={inputStyle} /></Field>
          <div style={{ display: "flex", gap: 12 }}>
            <Field label="Departamento" style={{ flex: 1 }}>
              <select value={newAddr.state} onChange={e => setNewAddr({ ...newAddr, state: e.target.value })} style={inputStyle}>
                {Object.keys(store.shippingZones).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="C.P." style={{ flex: 1 }}><input required value={newAddr.zip} onChange={e => setNewAddr({ ...newAddr, zip: e.target.value })} style={inputStyle} /></Field>
          </div>
          <Field label="Teléfono"><input value={newAddr.phone} onChange={e => setNewAddr({ ...newAddr, phone: e.target.value })} style={inputStyle} /></Field>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddForm(false)}>Cancelar</button>
            <button type="submit" className="btn btn-primary btn-sm">Guardar dirección</button>
          </div>
        </form>
      ) : (
        <button className="btn btn-outline btn-sm" onClick={() => setShowAddForm(true)}>+ Agregar dirección</button>
      )}
    </FadeIn>
  );
};
