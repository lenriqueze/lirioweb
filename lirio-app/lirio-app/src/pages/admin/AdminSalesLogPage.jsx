import React, { useState } from 'react';
import Icon from '../../components/Icon';
import { FadeIn, formatCOP, inputStyle, Field } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';

const emptySaleForm = () => ({ date: new Date().toISOString().slice(0, 10), productId: "", productName: "", qty: 1, price: "", customer: "", payment: "Efectivo", notes: "" });

export default function AdminSalesLogPage() {
  const store = useStore();
  const [form, setForm] = useState(emptySaleForm);

  // Cuando se elige un producto del catálogo, autocompletamos nombre y precio
  const handleProductSelect = (productId) => {
    const product = store.products.find(p => p.id === productId);
    if (product) {
      setForm(prev => ({ ...prev, productId, productName: product.name, price: product.price }));
    } else {
      setForm(prev => ({ ...prev, productId: "", productName: prev.productName }));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.productName || !form.price) return;
    await store.addSale(form);
    store.showToast("Venta registrada");
    // Mantenemos la fecha y el método de pago para agilizar el registro de varias ventas seguidas
    setForm(prev => ({ ...emptySaleForm(), date: prev.date, payment: prev.payment }));
  };

  // Genera y descarga un archivo CSV con todo el registro de ventas (compatible con Excel)
  const exportCSV = () => {
    const headers = ["Fecha", "Producto", "Cantidad", "Precio unitario", "Total", "Cliente", "Método de pago", "Notas"];
    const rows = store.salesLog.map(s => [
      s.date, s.productName, s.qty, s.price, s.qty * s.price, s.customer, s.payment, s.notes,
    ]);
    // Punto y coma como separador para que Excel en español lo abra correctamente en columnas
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(";"))
      .join("\n");
    // Agregamos BOM (\ufeff) para que los acentos se vean bien al abrir en Excel
    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `registro-ventas-lirio-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalRegistrado = store.salesLog.reduce((s, r) => s + r.qty * r.price, 0);

  return (
    <div>
      <FadeIn style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Registro de ventas</h1>
          <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 6 }}>Lleva el control de tus ventas como en una hoja de Excel.</p>
        </div>
        <button className="btn btn-outline" onClick={exportCSV} disabled={store.salesLog.length === 0}>
          Exportar a CSV
        </button>
      </FadeIn>

      {/* Formulario para agregar una nueva fila / venta */}
      <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 22, marginBottom: 28 }}>
        <h3 style={{ fontSize: 16, marginBottom: 16 }}>Agregar venta</h3>
        <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12, alignItems: "end" }} id="sale-form-grid">
          <Field label="Fecha"><input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} style={inputStyle} /></Field>
          <Field label="Producto (catálogo)">
            <select value={form.productId} onChange={e => handleProductSelect(e.target.value)} style={inputStyle}>
              <option value="">— Otro / personalizado —</option>
              {store.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Nombre del producto"><input required value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} style={inputStyle} placeholder="Ej. Aretes Brisa" /></Field>
          <Field label="Cantidad"><input required type="number" min="1" value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })} style={inputStyle} /></Field>
          <Field label="Precio unitario (COP)"><input required type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={inputStyle} /></Field>
          <Field label="Cliente"><input value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} style={inputStyle} placeholder="Nombre (opcional)" /></Field>
          <Field label="Método de pago">
            <select value={form.payment} onChange={e => setForm({ ...form, payment: e.target.value })} style={inputStyle}>
              <option value="Efectivo">Efectivo</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Tarjeta">Tarjeta</option>
              <option value="Nequi">Nequi</option>
              <option value="Daviplata">Daviplata</option>
              <option value="Otro">Otro</option>
            </select>
          </Field>
          <Field label="Notas" style={{ gridColumn: "1 / -1" }}>
            <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} style={inputStyle} placeholder="Ej. Venta por Instagram, pedido especial..." />
          </Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <button type="submit" className="btn btn-primary">+ Agregar a la tabla</button>
          </div>
        </form>
      </FadeIn>

      {/* Tabla tipo Excel con todas las ventas registradas */}
      <FadeIn style={{ overflowX: "auto" }}>
        {store.salesLog.length === 0 ? (
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Aún no has registrado ninguna venta. Usa el formulario de arriba para agregar la primera.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 760 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--text-soft)" }}>
                <th style={{ padding: "10px 12px" }}>Fecha</th>
                <th style={{ padding: "10px 12px" }}>Producto</th>
                <th style={{ padding: "10px 12px" }}>Cant.</th>
                <th style={{ padding: "10px 12px" }}>Precio unitario</th>
                <th style={{ padding: "10px 12px" }}>Total</th>
                <th style={{ padding: "10px 12px" }}>Cliente</th>
                <th style={{ padding: "10px 12px" }}>Pago</th>
                <th style={{ padding: "10px 12px" }}>Notas</th>
                <th style={{ padding: "10px 12px" }}></th>
              </tr>
            </thead>
            <tbody>
              {store.salesLog.map(s => (
                <tr key={s.id} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>{s.date}</td>
                  <td style={{ padding: "10px 12px" }}>{s.productName}</td>
                  <td style={{ padding: "10px 12px" }}>{s.qty}</td>
                  <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>{formatCOP(s.price)}</td>
                  <td style={{ padding: "10px 12px", whiteSpace: "nowrap", fontFamily: "var(--serif)" }}>{formatCOP(s.qty * s.price)}</td>
                  <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{s.customer || "—"}</td>
                  <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{s.payment || "—"}</td>
                  <td style={{ padding: "10px 12px", color: "var(--text-soft)" }}>{s.notes || "—"}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <button className="btn btn-soft btn-sm" onClick={() => store.deleteSale(s.id)} aria-label="Eliminar fila"><Icon name="trash" size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} style={{ padding: "12px", textAlign: "right", fontFamily: "var(--serif)", fontSize: 16 }}>Total registrado:</td>
                <td style={{ padding: "12px", fontFamily: "var(--serif)", fontSize: 16 }}>{formatCOP(totalRegistrado)}</td>
                <td colSpan={4}></td>
              </tr>
            </tfoot>
          </table>
        )}
      </FadeIn>

      <style>{`
        @media (max-width: 1200px){ #sale-form-grid{ grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 700px){ #sale-form-grid{ grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  );
}
