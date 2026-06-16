import React, { useState } from 'react';
import { FadeIn, inputStyle, Field } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';

export default function AdminShippingPage() {
  const store = useStore();
  const [edits, setEdits] = useState(() => JSON.parse(JSON.stringify(store.shippingZones)));
  const [threshold, setThreshold] = useState(store.freeShippingThreshold);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateZone = (state, field, value) => {
    setEdits(prev => ({ ...prev, [state]: { ...prev[state], [field]: Number(value) } }));
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      for (const [state, data] of Object.entries(edits)) {
        await store.updateShippingZone(state, data);
      }
      await store.setFreeShippingThreshold(Number(threshold));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      store.showToast("Error al guardar los cambios");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Envíos</h1>
      </FadeIn>
      <FadeIn style={{ marginBottom: 24, maxWidth: 320 }}>
        <Field label="Envío gratis a partir de (COP)"><input type="number" value={threshold} onChange={e => setThreshold(e.target.value)} style={inputStyle} /></Field>
      </FadeIn>
      <FadeIn style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--text-soft)" }}>
              <th style={{ padding: "10px 12px" }}>Departamento</th>
              <th style={{ padding: "10px 12px" }}>Zona</th>
              <th style={{ padding: "10px 12px" }}>Estándar (COP)</th>
              <th style={{ padding: "10px 12px" }}>Express (COP)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(edits).map(([state, z]) => (
              <tr key={state} style={{ borderBottom: "1px solid var(--line)" }}>
                <td style={{ padding: "10px 12px" }}>{state}</td>
                <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{z.zone}</td>
                <td style={{ padding: "10px 12px" }}><input type="number" value={z.standard} onChange={e => updateZone(state, 'standard', e.target.value)} style={{ ...inputStyle, maxWidth: 120 }} /></td>
                <td style={{ padding: "10px 12px" }}><input type="number" value={z.express} onChange={e => updateZone(state, 'express', e.target.value)} style={{ ...inputStyle, maxWidth: 120 }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={saveAll} disabled={saving}>{saving ? "Guardando..." : (saved ? "Guardado ✓" : "Guardar cambios")}</button>
      </FadeIn>
    </div>
  );
}
