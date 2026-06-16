import React, { useState } from 'react';
import Icon from '../../components/Icon';
import { FadeIn, inputStyle, Field } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';

export default function AdminCouponsPage() {
  const store = useStore();
  const [form, setForm] = useState({ code: "", type: "percent", value: "", description: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.code) return;
    await store.addCoupon({ code: form.code.toUpperCase(), type: form.type, value: Number(form.value || 0), active: true, description: form.description });
    store.showToast("Cupón creado");
    setForm({ code: "", type: "percent", value: "", description: "" });
  };

  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Cupones</h1>
      </FadeIn>
      <FadeIn style={{ marginBottom: 32 }}>
        <form onSubmit={submit} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <Field label="Código"><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} style={{ ...inputStyle, maxWidth: 180 }} placeholder="VERANO10" /></Field>
          <Field label="Tipo">
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ ...inputStyle, maxWidth: 160 }}>
              <option value="percent">% Descuento</option>
              <option value="freeshipping">Envío gratis</option>
            </select>
          </Field>
          {form.type === "percent" && <Field label="Valor (%)"><input type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} style={{ ...inputStyle, maxWidth: 120 }} /></Field>}
          <Field label="Descripción"><input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, maxWidth: 240 }} /></Field>
          <button type="submit" className="btn btn-primary">Crear cupón</button>
        </form>
      </FadeIn>
      <FadeIn style={{ overflowX: "auto" }}>
        {store.coupons.length === 0 ? (
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Aún no has creado ningún cupón.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--text-soft)" }}>
                <th style={{ padding: "10px 12px" }}>Código</th>
                <th style={{ padding: "10px 12px" }}>Descripción</th>
                <th style={{ padding: "10px 12px" }}>Tipo</th>
                <th style={{ padding: "10px 12px" }}>Estado</th>
                <th style={{ padding: "10px 12px" }}></th>
              </tr>
            </thead>
            <tbody>
              {store.coupons.map(c => (
                <tr key={c.code} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "10px 12px", fontFamily: "var(--serif)" }}>{c.code}</td>
                  <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{c.description}</td>
                  <td style={{ padding: "10px 12px" }}>{c.type === "percent" ? `${c.value}%` : "Envío gratis"}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <span style={{ fontSize: 11, padding: "4px 10px", borderRadius: "999px", background: c.active ? "var(--accent-soft)" : "var(--bg-soft)", color: c.active ? "var(--brand-dark)" : "var(--text-soft)" }}>{c.active ? "Activo" : "Inactivo"}</span>
                  </td>
                  <td style={{ padding: "10px 12px", display: "flex", gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => store.toggleCoupon(c.code)}>{c.active ? "Desactivar" : "Activar"}</button>
                    <button className="btn btn-soft btn-sm" onClick={() => store.deleteCoupon(c.code)}><Icon name="trash" size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </FadeIn>
    </div>
  );
}
