import React, { useState, useEffect } from 'react';
import Icon from '../../components/Icon';
import { FadeIn, formatCOP, inputStyle, Field } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';
import { fetchProducts } from '../../lib/api';

export default function AdminProductsPage() {
  const store = useStore();
  const [products, setProducts] = useState(store.products);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const emptyProductForm = {
    name: "", category: store.categories[0]?.id || "", price: "", stock: "",
    colors: "", materials: "", description: "", images: [],
  };

  // Cargar productos frescos desde Supabase al entrar a la página
  useEffect(() => {
    setLoadingProducts(true);
    fetchProducts()
      .then(prods => setProducts(prods))
      .catch(err => console.error('Error cargando productos:', err))
      .finally(() => setLoadingProducts(false));
  }, []);

  const [editing, setEditing] = useState(null); // guarda el id del producto, "new" o null (sin edición)
  const [form, setForm] = useState(emptyProductForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Abre el formulario con los datos del producto existente para editarlo
  const startEdit = (p) => {
    setEditing(p.id);
    setForm({
      name: p.name, category: p.category, price: p.price, stock: p.stock,
      colors: p.colors.join(", "), materials: p.materials.join(", "),
      description: p.description, images: [...p.images],
    });
  };
  // Abre el formulario vacío para crear un producto nuevo
  const startNew = () => { setEditing("new"); setForm(emptyProductForm); };

  // Sube uno o varios archivos a Supabase Storage y agrega sus URLs al formulario
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(f => store.uploadImage(f)));
      setForm(prev => ({ ...prev, images: [...prev.images, ...urls] }));
    } catch (err) {
      store.showToast("Error al subir alguna imagen");
      console.error(err);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // Elimina una imagen de la lista (por su posición/índice)
  const removeImage = (index) => {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  // Guarda el producto (nuevo o editado)
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name: form.name, category: form.category, price: Number(form.price), stock: Number(form.stock),
        colors: form.colors.split(",").map(s => s.trim()).filter(Boolean),
        materials: form.materials.split(",").map(s => s.trim()).filter(Boolean),
        description: form.description,
        images: form.images,
        care: "Manejar con cuidado, evitar agua y perfumes directos.",
        sizeGuide: "Consulta el detalle del producto para medidas exactas.",
      };
      if (editing === "new") {
        const created = await store.addProduct({ ...data, featured: false, isNew: true });
        setProducts(prev => [...prev, { ...data, id: created, images: data.images, rating: 0, reviewsCount: 0, featured: false, isNew: true }]);
        store.showToast("Producto creado");
      } else {
        await store.updateProduct(editing, data);
        setProducts(prev => prev.map(p => p.id === editing ? { ...p, ...data } : p));
        store.showToast("Producto actualizado");
      }
      setEditing(null);
    } catch (err) {
      store.showToast("Error al guardar el producto");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Elimina un producto del catálogo
  const remove = async (id) => {
    await store.deleteProduct(id);
    setProducts(prev => prev.filter(p => p.id !== id));
    store.showToast("Producto eliminado");
  };

  // ---- Vista: formulario de creación / edición ----
  if (editing) {
    return (
      <FadeIn>
        <button onClick={() => setEditing(null)} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 13, color: "var(--text-soft)" }}><Icon name="chevron-left" size={14} /> Volver al inventario</button>
        <h3 style={{ fontSize: 22, marginBottom: 20 }}>{editing === "new" ? "Nuevo producto" : "Editar producto"}</h3>
        <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 520 }}>
          <Field label="Nombre"><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} /></Field>
          <div style={{ display: "flex", gap: 14 }}>
            <Field label="Categoría" style={{ flex: 1 }}>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={inputStyle}>
                {store.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Precio (COP)" style={{ flex: 1 }}><input required type="text" inputMode="numeric" pattern="[0-9]*" value={form.price} onChange={e => setForm({ ...form, price: e.target.value.replace(/[^0-9]/g, '') })} style={inputStyle} placeholder="25000" /></Field>
            <Field label="Stock" style={{ flex: 1 }}><input required type="text" inputMode="numeric" pattern="[0-9]*" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value.replace(/[^0-9]/g, '') })} style={inputStyle} placeholder="50" /></Field>
          </div>
          <Field label="Colores (separados por coma)"><input value={form.colors} onChange={e => setForm({ ...form, colors: e.target.value })} style={inputStyle} placeholder="Dorado, Plateado" /></Field>
          <Field label="Materiales (separados por coma)"><input value={form.materials} onChange={e => setForm({ ...form, materials: e.target.value })} style={inputStyle} placeholder="Acero inoxidable, Baño de oro 18k" /></Field>
          <Field label="Descripción"><textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} /></Field>

          {/* Sección para subir imágenes directamente desde el dispositivo */}
          <Field label="Fotos del producto">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
              {form.images.map((img, i) => (
                <div key={i} style={{ position: "relative", width: 80, height: 100 }}>
                  <img src={img} alt={`Foto ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
                  <button type="button" onClick={() => removeImage(i)} aria-label="Quitar foto"
                    style={{ position: "absolute", top: -8, right: -8, width: 22, height: 22, borderRadius: "50%", background: "var(--text)", color: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon name="close" size={12} />
                  </button>
                </div>
              ))}
              {/* Botón/área para agregar nuevas fotos */}
              <label style={{ width: 80, height: 100, border: "1px dashed var(--line)", borderRadius: "var(--radius-sm)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer", color: "var(--text-soft)", fontSize: 11, textAlign: "center" }}>
                <Icon name="plus" size={18} />
                {uploading ? "Subiendo..." : "Agregar foto"}
                <input type="file" accept="image/*" multiple disabled={uploading} onChange={handleImageUpload} style={{ display: "none" }} />
              </label>
            </div>
            <p style={{ fontSize: 11, color: "var(--text-soft)" }}>Puedes subir varias fotos desde tu computadora o celular (JPG, PNG, etc.). La primera foto será la principal.</p>
          </Field>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Guardando..." : (editing === "new" ? "Crear producto" : "Guardar cambios")}</button>
          </div>
        </form>
      </FadeIn>
    );
  }

  return (
    <div>
      <FadeIn style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Productos</h1>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ Nuevo producto</button>
      </FadeIn>
      <FadeIn style={{ overflowX: "auto" }}>
        {loadingProducts ? (
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>Cargando productos...</p>
        ) : products.length === 0 ? (
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>No hay productos aún. Crea el primero con el botón de arriba.</p>
        ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--text-soft)" }}>
              <th style={{ padding: "10px 12px" }}>Producto</th>
              <th style={{ padding: "10px 12px" }}>Categoría</th>
              <th style={{ padding: "10px 12px" }}>Precio</th>
              <th style={{ padding: "10px 12px" }}>Stock</th>
              <th style={{ padding: "10px 12px" }}></th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderBottom: "1px solid var(--line)" }}>
                <td style={{ padding: "10px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                  {p.images[0] && <img src={p.images[0]} alt="" style={{ width: 40, height: 50, objectFit: "cover", borderRadius: 6 }} />}
                  {p.name}
                </td>
                <td style={{ padding: "10px 12px" }}>{store.categories.find(c => c.id === p.category)?.name}</td>
                <td style={{ padding: "10px 12px" }}>{formatCOP(p.price)}</td>
                <td style={{ padding: "10px 12px" }}>
                  <span style={{ color: p.stock <= 6 ? "#B0584A" : "inherit" }}>{p.stock}</span>
                </td>
                <td style={{ padding: "10px 12px", display: "flex", gap: 8 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => startEdit(p)}><Icon name="edit" size={13} /></button>
                  <button className="btn btn-soft btn-sm" onClick={() => remove(p.id)}><Icon name="trash" size={13} /></button>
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