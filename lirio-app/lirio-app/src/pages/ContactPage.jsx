import React, { useState } from 'react';
import Icon from '../components/Icon';
import { FadeIn, inputStyle, Field } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function ContactPage({ navigate }) {
  const store = useStore();
  const whatsappNumber = store.settings?.whatsapp_number || "573001234567";
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    store.showToast("Mensaje enviado");
  };

  return (
    <div className="container" style={{ padding: "48px 24px 80px", maxWidth: 900 }}>
      <FadeIn style={{ marginBottom: 40, textAlign: "center" }}>
        <span className="eyebrow">Estamos para ayudarte</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Contacto</h1>
      </FadeIn>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48 }} id="contact-layout">
        <FadeIn>
          {sent ? (
            <div style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 32, textAlign: "center" }}>
              <Icon name="check" size={28} style={{ color: "var(--brand-dark)", margin: "0 auto 12px", display: "block" }} />
              <p style={{ fontFamily: "var(--serif)", fontSize: 20, marginBottom: 8 }}>¡Mensaje recibido!</p>
              <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Te responderemos en menos de 24 horas hábiles.</p>
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Field label="Nombre"><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} /></Field>
              <Field label="Correo electrónico"><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} /></Field>
              <Field label="Mensaje"><textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} /></Field>
              <button className="btn btn-primary btn-block" type="submit">Enviar mensaje</button>
            </form>
          )}
        </FadeIn>
        <FadeIn delay={100}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 8 }}>WhatsApp</p>
              <p style={{ color: "var(--text-soft)", fontSize: 14, marginBottom: 10 }}>Respuesta rápida de lunes a sábado, 10am - 6pm.</p>
              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="btn btn-soft" style={{ display: "inline-flex", gap: 8 }}><Icon name="whatsapp" size={16} /> Escríbenos</a>
            </div>
            <div>
              <p className="eyebrow" style={{ marginBottom: 8 }}>Correo</p>
              <p style={{ color: "var(--text-soft)", fontSize: 14 }}>hola@lirioaccesorios.co</p>
            </div>
            <div>
              <p className="eyebrow" style={{ marginBottom: 8 }}>Síguenos</p>
              <div style={{ display: "flex", gap: 14 }}>
                <a href="https://www.instagram.com/lirio_accs/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" size={20} /></a>
                <a href="#" aria-label="Facebook"><Icon name="facebook" size={20} /></a>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
      <style>{`@media (max-width: 760px){ #contact-layout{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
