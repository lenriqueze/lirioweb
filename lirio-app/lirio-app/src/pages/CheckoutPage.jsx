import React, { useState } from 'react';
import Icon from '../components/Icon';
import { FadeIn, formatCOP, calcShippingCost, getShippingForState, inputStyle, Field } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function CheckoutPage({ navigate }) {
  const store = useStore();
  const { items, subtotal, discount, freeShippingCoupon } = store.cartDetails;
  const [step, setStep] = useState(1);
  const [contact, setContact] = useState({ email: store.currentUser?.email || "", phone: "" });
  const defaultAddr = store.currentUser?.addresses?.[0];
  const [address, setAddress] = useState({
    street: defaultAddr?.street || "", city: defaultAddr?.city || "", state: defaultAddr?.state || "Bogotá D.C.", zip: defaultAddr?.zip || ""
  });
  const [saveAddress, setSaveAddress] = useState(false);
  const [shippingMethod, setShippingMethod] = useState("Estándar");
  const [payment, setPayment] = useState("Tarjeta");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [placing, setPlacing] = useState(false);

  if (items.length === 0 && !placedOrder) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2>No hay nada en tu carrito</h2>
        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('collection')}>Ir a la tienda</button>
      </div>
    );
  }

  const total = subtotal - discount;
  const shippingCost = freeShippingCoupon ? 0 : calcShippingCost(store.shippingZones, store.freeShippingThreshold, subtotal - discount, address.state, shippingMethod);
  const grandTotal = total + shippingCost;
  const zone = getShippingForState(store.shippingZones, address.state);

  const steps = ["Contacto", "Dirección", "Envío", "Pago", "Confirmación"];

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const orderItems = items.map(i => ({ productId: i.productId, name: i.product.name, qty: i.qty, price: i.product.price, image: i.product.images[0], color: i.color }));
      if (saveAddress && store.currentUser) {
        await store.addAddress(store.currentUser.id, { label: "Dirección", ...address, phone: contact.phone });
      }
      const order = await store.placeOrder({
        items: orderItems, subtotal, shipping: shippingCost, discount, total: grandTotal,
        address: { ...address }, shippingMethod, payment, contact,
      });
      setPlacedOrder(order);
      setStep(5);
    } catch (e) {
      store.showToast("Ocurrió un error al crear el pedido. Intenta de nuevo.");
      console.error(e);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container" style={{ padding: "48px 24px 80px", maxWidth: 880 }}>
      <FadeIn style={{ marginBottom: 32 }}>
        <span className="eyebrow">Paso 2 de 2</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Pagar</h1>
      </FadeIn>

      {/* Step indicator */}
      <div style={{ display: "flex", gap: 10, marginBottom: 36, flexWrap: "wrap" }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: step >= i + 1 ? "var(--text)" : "var(--text-soft)" }}>
            <span style={{ width: 22, height: 22, borderRadius: "50%", border: step >= i + 1 ? "1px solid var(--text)" : "1px solid var(--line)", background: step > i + 1 ? "var(--text)" : "transparent", color: step > i + 1 ? "var(--bg)" : "inherit", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>
              {step > i + 1 ? <Icon name="check" size={11} /> : i + 1}
            </span>
            {s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <FadeIn>
          <h3 style={{ fontSize: 22, marginBottom: 16 }}>Información de contacto</h3>
          {!store.currentUser && <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 16 }}>Puedes pagar como invitada o <a href="#" onClick={(e) => { e.preventDefault(); navigate('login'); }} style={{ textDecoration: "underline" }}>iniciar sesión</a> para guardar tus datos.</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 420 }}>
            <Field label="Correo electrónico"><input required type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} style={inputStyle} /></Field>
            <Field label="Teléfono"><input required type="tel" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} style={inputStyle} /></Field>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 24 }} disabled={!contact.email || !contact.phone} onClick={() => setStep(2)}>Continuar</button>
        </FadeIn>
      )}

      {step === 2 && (
        <FadeIn>
          <h3 style={{ fontSize: 22, marginBottom: 16 }}>Dirección de envío</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 460 }}>
            <Field label="Calle y número"><input required value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} style={inputStyle} /></Field>
            <Field label="Ciudad"><input required value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} style={inputStyle} /></Field>
            <div style={{ display: "flex", gap: 14 }}>
              <Field label="Departamento" style={{ flex: 1 }}>
                <select required value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} style={inputStyle}>
                  {Object.keys(store.shippingZones).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Código postal" style={{ flex: 1 }}><input required value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} style={inputStyle} /></Field>
            </div>
            {store.currentUser && (
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <input type="checkbox" checked={saveAddress} onChange={e => setSaveAddress(e.target.checked)} style={{ accentColor: "var(--brand)" }} />
                Guardar esta dirección en mi cuenta
              </label>
            )}
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button className="btn btn-outline" onClick={() => setStep(1)}>Atrás</button>
            <button className="btn btn-primary" disabled={!address.street || !address.city || !address.zip} onClick={() => setStep(3)}>Continuar</button>
          </div>
        </FadeIn>
      )}

      {step === 3 && (
        <FadeIn>
          <h3 style={{ fontSize: 22, marginBottom: 16 }}>Método de envío</h3>
          <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 16 }}>Envíos a {address.state} — {zone.zone}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 460 }}>
            {["Estándar", "Express"].map(method => {
              const cost = freeShippingCoupon ? 0 : calcShippingCost(store.shippingZones, store.freeShippingThreshold, subtotal - discount, address.state, method);
              const days = method === "Estándar" ? zone.days : zone.expressDays;
              return (
                <label key={method} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: shippingMethod === method ? "1px solid var(--text)" : "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: "16px 20px", cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <input type="radio" name="shipping" checked={shippingMethod === method} onChange={() => setShippingMethod(method)} style={{ accentColor: "var(--brand)" }} />
                    <div>
                      <p style={{ fontSize: 15 }}>{method}</p>
                      <p style={{ fontSize: 12, color: "var(--text-soft)" }}>{days}</p>
                    </div>
                  </div>
                  <span style={{ fontFamily: "var(--serif)", fontSize: 16 }}>{cost === 0 ? "Gratis" : formatCOP(cost)}</span>
                </label>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button className="btn btn-outline" onClick={() => setStep(2)}>Atrás</button>
            <button className="btn btn-primary" onClick={() => setStep(4)}>Continuar</button>
          </div>
        </FadeIn>
      )}

      {step === 4 && (
        <FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 40 }} id="payment-layout">
            <div>
              <h3 style={{ fontSize: 22, marginBottom: 16 }}>Método de pago</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { id: "Tarjeta", label: "Tarjeta de crédito o débito", icon: "credit-card" },
                  { id: "Transferencia", label: "Transferencia bancaria / Nequi / Daviplata", icon: "credit-card" },
                  { id: "Contraentrega", label: "Pago contraentrega (efectivo)", icon: "tag" },
                ].map(opt => (
                  <label key={opt.id} style={{ display: "flex", alignItems: "center", gap: 12, border: payment === opt.id ? "1px solid var(--text)" : "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: "14px 18px", cursor: "pointer" }}>
                    <input type="radio" name="payment" checked={payment === opt.id} onChange={() => setPayment(opt.id)} style={{ accentColor: "var(--brand)" }} />
                    <Icon name={opt.icon} size={18} />
                    <span style={{ fontSize: 14 }}>{opt.label}</span>
                  </label>
                ))}
              </div>
              {payment === "Tarjeta" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20, maxWidth: 400 }}>
                  <Field label="Número de tarjeta"><input placeholder="4242 4242 4242 4242" style={inputStyle} /></Field>
                  <div style={{ display: "flex", gap: 14 }}>
                    <Field label="Vencimiento" style={{ flex: 1 }}><input placeholder="MM/AA" style={inputStyle} /></Field>
                    <Field label="CVC" style={{ flex: 1 }}><input placeholder="123" style={inputStyle} /></Field>
                  </div>
                  <p style={{ fontSize: 11, color: "var(--text-soft)" }}>Este es un prototipo: no se procesan pagos reales.</p>
                </div>
              )}
              {payment === "Transferencia" && <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 16 }}>Te enviaremos los datos para la transferencia, Nequi o Daviplata por WhatsApp al confirmar tu pedido.</p>}
              {payment === "Contraentrega" && <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 16 }}>Pagas en efectivo cuando recibas tu pedido. Aplica solo para algunas ciudades.</p>}

              <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                <button className="btn btn-outline" onClick={() => setStep(3)} disabled={placing}>Atrás</button>
                <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={placing}>{placing ? "Procesando..." : "Confirmar pedido"}</button>
              </div>
            </div>
            <div>
              <OrderSummaryBox items={items} subtotal={subtotal} discount={discount} shippingCost={shippingCost} grandTotal={grandTotal} appliedCoupon={store.appliedCoupon} />
            </div>
          </div>
        </FadeIn>
      )}

      {step === 5 && placedOrder && (
        <FadeIn style={{ textAlign: "center", padding: "40px 0" }}>
          <Icon name="check" size={40} style={{ color: "var(--brand-dark)", margin: "0 auto 20px", display: "block" }} />
          <h2 style={{ fontSize: "clamp(28px, 5vw, 40px)", marginBottom: 12 }}>¡Gracias por tu compra!</h2>
          <p style={{ color: "var(--text-soft)", marginBottom: 6 }}>Tu número de pedido es</p>
          <p style={{ fontFamily: "var(--serif)", fontSize: 28, marginBottom: 24 }}>{placedOrder.id}</p>
          <p style={{ color: "var(--text-soft)", maxWidth: 460, margin: "0 auto 28px" }}>Te enviamos un correo de confirmación a {contact.email}. Recibirás actualizaciones sobre el estado de tu envío.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => navigate('home')}>Volver al inicio</button>
            {store.currentUser && <button className="btn btn-outline" onClick={() => navigate('account')}>Ver mis pedidos</button>}
          </div>
        </FadeIn>
      )}

      <style>{`@media (max-width: 800px){ #payment-layout{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

const OrderSummaryBox = ({ items, subtotal, discount, shippingCost, grandTotal, appliedCoupon }) => (
  <div style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 24 }}>
    <h4 style={{ fontSize: 17, marginBottom: 16 }}>Resumen</h4>
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16, maxHeight: 220, overflowY: "auto" }}>
      {items.map(item => (
        <div key={item.productId + item.color} style={{ display: "flex", gap: 10 }}>
          <img src={item.product.images[0]} alt="" style={{ width: 46, height: 58, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 13 }}>{item.product.name}</p>
            <p style={{ fontSize: 11, color: "var(--text-soft)" }}>{item.color} · x{item.qty}</p>
          </div>
          <span style={{ fontSize: 13 }}>{formatCOP(item.product.price * item.qty)}</span>
        </div>
      ))}
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}><span>Subtotal</span><span>{formatCOP(subtotal)}</span></div>
    {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8, color: "var(--brand-dark)" }}><span>Descuento ({appliedCoupon?.code})</span><span>-{formatCOP(discount)}</span></div>}
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}><span>Envío</span><span>{shippingCost === 0 ? "Gratis" : formatCOP(shippingCost)}</span></div>
    <div style={{ borderTop: "1px solid var(--line)", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", fontFamily: "var(--serif)", fontSize: 20 }}>
      <span>Total</span><span>{formatCOP(grandTotal)}</span>
    </div>
  </div>
);
