import React from 'react';
import { FadeIn } from '../lib/helpers';

export default function PoliciesPage() {
  return (
    <div className="container" style={{ padding: "48px 24px 80px", maxWidth: 760 }}>
      <FadeIn style={{ marginBottom: 32, textAlign: "center" }}>
        <span className="eyebrow">Información legal</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Políticas</h1>
      </FadeIn>
      <FadeIn style={{ display: "flex", flexDirection: "column", gap: 32, color: "var(--text-soft)", fontSize: 14, lineHeight: 1.9 }}>
        <div>
          <h3 style={{ color: "var(--text)", fontSize: 20, marginBottom: 10 }}>Privacidad</h3>
          <p>En Lirio Accesorios cuidamos tu información tanto como cuidamos cada pieza que creamos. Solo solicitamos los datos necesarios para procesar tu pedido y mantenerte al tanto de su estado: nombre, dirección de envío, correo y teléfono. No compartimos tu información con terceros, salvo con las paqueterías necesarias para hacer llegar tu pedido.</p>
        </div>
        <div>
          <h3 style={{ color: "var(--text)", fontSize: 20, marginBottom: 10 }}>Términos de uso</h3>
          <p>Al realizar una compra en nuestro sitio aceptas que las imágenes son ilustrativas y los tonos pueden variar ligeramente según la pantalla. Los precios están expresados en pesos colombianos (COP) e incluyen impuestos. Nos reservamos el derecho de limitar cantidades por pedido en caso de promociones especiales.</p>
        </div>
        <div>
          <h3 style={{ color: "var(--text)", fontSize: 20, marginBottom: 10 }}>Cambios y devoluciones</h3>
          <p>Si tu pieza llega con algún defecto o no es lo que esperabas, cuentas con 30 días naturales desde la recepción para solicitar un cambio o reembolso. Escríbenos por WhatsApp o correo con tu número de pedido y fotos de la pieza, y te guiaremos en el proceso.</p>
        </div>
      </FadeIn>
    </div>
  );
}
