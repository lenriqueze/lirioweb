import React, { useState, useEffect, useRef } from 'react';
import Icon from '../components/Icon';

// Logo oficial de Lirio Accesorios (archivo en /public/logo.jpg)
export const Logo = ({ size = 40 }) => (
  <img src="/logo.jpg" alt="Lirio Accesorios" style={{ width: size, height: size, objectFit: "contain", display: "block" }} />
);

// Divisor decorativo con forma de pétalo (elemento de marca recurrente)
export const PetalDivider = () => (
  <div className="petal-divider" aria-hidden="true">
    <Icon name="petal" size={36} style={{ color: "var(--brand)" }} />
  </div>
);

// Formatea un número como pesos colombianos (COP). Ej: 45000 -> "$45.000 COP"
export const formatCOP = (n) => `$${Math.round(n).toLocaleString('es-CO')} COP`;

// Devuelve la información de envío para un departamento dado (o "Otros departamentos" por defecto)
export const getShippingForState = (shippingZones, state) => {
  return shippingZones[state] || shippingZones["Otros departamentos"];
};

// Calcula el costo de envío según subtotal, departamento y método elegido.
// Si el subtotal alcanza el umbral de envío gratis y el método es Estándar, el envío es $0.
export const calcShippingCost = (shippingZones, freeShippingThreshold, subtotal, state, method) => {
  if (subtotal >= freeShippingThreshold && method === "Estándar") return 0;
  const zone = getShippingForState(shippingZones, state);
  return method === "Express" ? zone.express : zone.standard;
};

// Envuelve contenido para que aparezca con una animación de aparición (fade-in)
// al hacer scroll y volverse visible en la pantalla.
export const FadeIn = ({ children, className = "", delay = 0, as = "div", ...rest }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setTimeout(() => setVisible(true), delay);
        obs.disconnect();
      }
    }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  const Tag = as;
  return <Tag ref={ref} className={`fade-in ${visible ? 'visible' : ''} ${className}`} {...rest}>{children}</Tag>;
};

// Convierte un archivo (File) seleccionado por el usuario en una cadena base64 (data URL).
// Útil para previsualizar imágenes antes de subirlas a Supabase Storage.
export const fileToDataURL = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

// Estilo común para inputs de formularios en toda la app
export const inputStyle = { padding: "12px 16px", borderRadius: "var(--radius-sm)", border: "1px solid var(--line)", background: "var(--white)", fontSize: 14, outline: "none", width: "100%" };

// Campo de formulario con etiqueta
export const Field = ({ label, children, style }) => (
  <div style={style}>
    <label style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-soft)", display: "block", marginBottom: 6 }}>{label}</label>
    {children}
  </div>
);
