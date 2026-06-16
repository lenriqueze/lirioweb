import React, { useState } from 'react';
import Icon from '../components/Icon';
import { FadeIn, formatCOP } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function CartPage({ navigate }) {
  const store = useStore();
  const { items, subtotal, discount, freeShippingCoupon } = store.cartDetails;
  const [couponInput, setCouponInput] = useState("");

  const handleApply = (e) => {
    e.preventDefault();
    if (couponInput.trim()) {
      store.applyCoupon(couponInput.trim());
      setCouponInput("");
    }
  };

  const total = subtotal - discount;

  return (
    <div className="container" style={{ padding: "48px 24px 80px" }}>
      <FadeIn style={{ marginBottom: 32 }}>
        <span className="eyebrow">Paso 1 de 2</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Tu carrito</h1>
      </FadeIn>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <Icon name="bag" size={40} style={{ margin: "0 auto 16px", display: "block", opacity: 0.4 }} />
          <p style={{ color: "var(--text-soft)", marginBottom: 24 }}>Tu carrito está vacío.</p>
          <button className="btn btn-primary" onClick={() => navigate('collection')}>Explorar piezas</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 48 }} id="cart-layout">
          <div>
            {items.map(item => (
              <div key={item.productId + item.color} style={{ display: "flex", gap: 18, padding: "20px 0", borderBottom: "1px solid var(--line)" }}>
                <img src={item.product.images[0]} alt={item.product.name} style={{ width: 100, height: 124, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); navigate('product', { id: item.productId }); }} style={{ fontFamily: "var(--serif)", fontSize: 20 }}>{item.product.name}</a>
                    <button onClick={() => store.removeFromCart(item.productId, item.color)} aria-label="Eliminar" style={{ color: "var(--text-soft)" }}><Icon name="trash" size={16} /></button>
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 4 }}>Color: {item.color}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: "999px" }}>
                      <button onClick={() => store.updateCartQty(item.productId, item.color, item.qty - 1)} style={{ padding: "6px 14px" }} aria-label="Disminuir"><Icon name="minus" size={13} /></button>
                      <span style={{ fontSize: 14, minWidth: 24, textAlign: "center" }}>{item.qty}</span>
                      <button onClick={() => store.updateCartQty(item.productId, item.color, item.qty + 1)} style={{ padding: "6px 14px" }} aria-label="Aumentar"><Icon name="plus" size={13} /></button>
                    </div>
                    <span style={{ fontSize: 16, fontFamily: "var(--serif)" }}>{formatCOP(item.product.price * item.qty)}</span>
                  </div>
                </div>
              </div>
            ))}
            <button className="btn btn-outline btn-sm" style={{ marginTop: 24 }} onClick={() => navigate('collection')}>Seguir comprando</button>
          </div>

          <div>
            <div style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 28 }}>
              <h3 style={{ fontSize: 20, marginBottom: 20 }}>Resumen del pedido</h3>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14 }}>
                <span>Subtotal</span><span>{formatCOP(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14, color: "var(--brand-dark)" }}>
                  <span>Descuento ({store.appliedCoupon.code})</span><span>-{formatCOP(discount)}</span>
                </div>
              )}
              {freeShippingCoupon && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 13, color: "var(--brand-dark)" }}>
                  <span>Envío</span><span>Gratis con cupón</span>
                </div>
              )}
              {!freeShippingCoupon && subtotal >= store.freeShippingThreshold && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 13, color: "var(--brand-dark)" }}>
                  <span>Envío</span><span>Gratis (Estándar)</span>
                </div>
              )}
              {!freeShippingCoupon && subtotal < store.freeShippingThreshold && (
                <p style={{ fontSize: 12, color: "var(--text-soft)", marginBottom: 10 }}>
                  Agrega {formatCOP(store.freeShippingThreshold - subtotal)} más para envío estándar gratis.
                </p>
              )}

              {store.appliedCoupon ? (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--accent-soft)", borderRadius: "999px", padding: "8px 16px", marginTop: 14, fontSize: 13 }}>
                  <span>Cupón "{store.appliedCoupon.code}" aplicado</span>
                  <button onClick={store.removeCoupon} aria-label="Quitar cupón"><Icon name="close" size={14} /></button>
                </div>
              ) : (
                <form onSubmit={handleApply} style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <input value={couponInput} onChange={e => setCouponInput(e.target.value)} placeholder="Código de descuento" style={{ flex: 1, padding: "10px 14px", borderRadius: "999px", border: "1px solid var(--line)", background: "var(--white)", fontSize: 13, outline: "none" }} />
                  <button type="submit" className="btn btn-outline btn-sm">Aplicar</button>
                </form>
              )}

              <div style={{ borderTop: "1px solid var(--line)", marginTop: 18, paddingTop: 18, display: "flex", justifyContent: "space-between", fontFamily: "var(--serif)", fontSize: 22 }}>
                <span>Total</span><span>{formatCOP(total)}</span>
              </div>
              <p style={{ fontSize: 11, color: "var(--text-soft)", marginTop: 6 }}>Costo de envío final se calcula en el siguiente paso.</p>
              <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={() => navigate('checkout')}>Continuar al pago</button>
            </div>
          </div>
        </div>
      )}

      <style>{`@media (max-width: 900px){ #cart-layout{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
