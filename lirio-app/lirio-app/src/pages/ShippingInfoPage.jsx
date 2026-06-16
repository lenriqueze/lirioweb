import React from 'react';
import { FadeIn, formatCOP } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function ShippingInfoPage({ navigate }) {
  const store = useStore();
  return (
    <div className="container" style={{ padding: "48px 24px 80px", maxWidth: 860 }}>
      <FadeIn style={{ marginBottom: 32, textAlign: "center" }}>
        <span className="eyebrow">Todo sobre tu pedido</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Envíos y devoluciones</h1>
      </FadeIn>
      <FadeIn style={{ marginBottom: 40 }}>
        <p style={{ color: "var(--text-soft)", marginBottom: 16 }}>Hacemos envíos a toda Colombia. El costo y tiempo de entrega depende de tu departamento. Envío estándar gratis en compras desde {formatCOP(store.freeShippingThreshold)}.</p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                <th style={{ padding: "10px 12px" }}>Departamento</th>
                <th style={{ padding: "10px 12px" }}>Zona</th>
                <th style={{ padding: "10px 12px" }}>Estándar</th>
                <th style={{ padding: "10px 12px" }}>Express</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(store.shippingZones).map(([state, z]) => (
                <tr key={state} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "10px 12px" }}>{state}</td>
                  <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{z.zone}</td>
                  <td style={{ padding: "10px 12px" }}>{formatCOP(z.standard)} · {z.days}</td>
                  <td style={{ padding: "10px 12px" }}>{formatCOP(z.express)} · {z.expressDays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FadeIn>
      <FadeIn delay={100} style={{ color: "var(--text-soft)", fontSize: 14, lineHeight: 1.9 }}>
        <h3 style={{ color: "var(--text)", fontSize: 20, marginBottom: 10 }}>Devoluciones</h3>
        <p style={{ marginBottom: 12 }}>Si necesitas devolver o cambiar una pieza, tienes 30 días naturales desde que recibes tu pedido. La pieza debe estar en su empaque original y sin uso. Escríbenos por WhatsApp con tu número de pedido para iniciar el proceso; los gastos de envío de devolución corren por cuenta del cliente salvo en caso de pieza defectuosa.</p>
        <button className="btn btn-outline" onClick={() => navigate('contact')}>Contactar soporte</button>
      </FadeIn>
    </div>
  );
}
