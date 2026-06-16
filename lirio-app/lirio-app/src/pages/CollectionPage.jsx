import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { ProductCard, QuickViewModal } from '../components/ProductCard';
import { FadeIn, formatCOP } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function CollectionPage({ navigate, params }) {
  const store = useStore();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState(params.category || "");
  const [priceRange, setPriceRange] = useState(100000);
  const [materials, setMaterials] = useState([]);
  const [colors, setColors] = useState([]);
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => { setCategory(params.category || ""); }, [params.category]);

  let products = [...store.products];

  if (params.collection) {
    const col = store.collections.find(c => c.id === params.collection);
    if (col) products = products.filter(p => col.productIds.includes(p.id));
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || store.categories.find(c => c.id === p.category)?.name.toLowerCase().includes(q));
  }
  if (category) products = products.filter(p => p.category === category);
  products = products.filter(p => p.price <= priceRange);
  if (materials.length) products = products.filter(p => p.materials.some(m => materials.includes(m)));
  if (colors.length) products = products.filter(p => p.colors.some(c => colors.includes(c)));

  switch (sortBy) {
    case "price-asc": products.sort((a, b) => a.price - b.price); break;
    case "price-desc": products.sort((a, b) => b.price - a.price); break;
    case "newest": products.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    case "rating": products.sort((a, b) => b.rating - a.rating); break;
    default: products.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  const allMaterials = [...new Set(store.products.flatMap(p => p.materials))];
  const allColors = [...new Set(store.products.flatMap(p => p.colors))];

  const toggleArrayFilter = (arr, setArr, value) => {
    setArr(arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]);
  };

  const heading = params.collection
    ? store.collections.find(c => c.id === params.collection)?.name
    : category
      ? store.categories.find(c => c.id === category)?.name
      : params.search ? `Resultados para "${params.search}"` : "Todas las piezas";

  const FiltersPanel = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <div>
        <p className="eyebrow" style={{ marginBottom: 12 }}>Categoría</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={() => setCategory("")} style={{ textAlign: "left", fontSize: 14, color: !category ? "var(--text)" : "var(--text-soft)", fontWeight: !category ? 500 : 300 }}>Todas</button>
          {store.categories.map(c => (
            <button key={c.id} onClick={() => setCategory(c.id)} style={{ textAlign: "left", fontSize: 14, color: category === c.id ? "var(--text)" : "var(--text-soft)", fontWeight: category === c.id ? 500 : 300 }}>{c.name}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow" style={{ marginBottom: 12 }}>Precio máximo: {formatCOP(priceRange)}</p>
        <input type="range" min="20000" max="100000" step="2000" value={priceRange} onChange={e => setPriceRange(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--brand)" }} />
      </div>
      <div>
        <p className="eyebrow" style={{ marginBottom: 12 }}>Material</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {allMaterials.map(m => (
            <label key={m} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
              <input type="checkbox" checked={materials.includes(m)} onChange={() => toggleArrayFilter(materials, setMaterials, m)} style={{ accentColor: "var(--brand)" }} />
              {m}
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow" style={{ marginBottom: 12 }}>Color</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {allColors.map(c => (
            <button key={c} onClick={() => toggleArrayFilter(colors, setColors, c)} style={{ padding: "6px 14px", borderRadius: "999px", fontSize: 12, border: colors.includes(c) ? "1px solid var(--text)" : "1px solid var(--line)", background: colors.includes(c) ? "var(--text)" : "transparent", color: colors.includes(c) ? "var(--bg)" : "var(--text)" }}>{c}</button>
          ))}
        </div>
      </div>
      {(category || materials.length || colors.length || priceRange < 100000) && (
        <button onClick={() => { setCategory(""); setMaterials([]); setColors([]); setPriceRange(100000); }} className="btn btn-outline btn-sm">Limpiar filtros</button>
      )}
    </div>
  );

  return (
    <div className="container" style={{ padding: "48px 24px 80px" }}>
      <FadeIn style={{ marginBottom: 32, textAlign: "center" }}>
        <span className="eyebrow">Tienda</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>{heading}</h1>
        <p style={{ color: "var(--text-soft)", marginTop: 8 }}>{products.length} {products.length === 1 ? 'pieza' : 'piezas'}</p>
      </FadeIn>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, gap: 16 }}>
        <button onClick={() => setFiltersOpen(true)} className="btn btn-outline btn-sm filters-mobile-btn" style={{ display: "none", gap: 8 }}>
          <Icon name="filter" size={14} /> Filtros
        </button>
        <div></div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: "var(--text-soft)" }}>Ordenar:</span>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: "8px 14px", borderRadius: "999px", border: "1px solid var(--line)", background: "var(--white)", fontSize: 13, outline: "none" }}>
            <option value="featured">Destacados</option>
            <option value="newest">Novedades</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="rating">Mejor calificados</option>
          </select>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 48 }} id="collection-layout">
        <aside className="filters-desktop">
          <FiltersPanel />
        </aside>
        <div>
          {products.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-soft)" }}>
              <p style={{ fontSize: 18, marginBottom: 12 }}>No encontramos piezas con esos filtros.</p>
              <p style={{ fontSize: 13 }}>Intenta ajustar el precio o quitar algunos filtros.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }} className="responsive-grid-3">
              {products.map((p, i) => (
                <FadeIn key={p.id} delay={(i % 6) * 60}>
                  <ProductCard product={p} navigate={navigate} onQuickView={setQuickViewProduct} />
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 120 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.35)" }} onClick={() => setFiltersOpen(false)} />
          <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: "min(320px,86vw)", background: "var(--bg)", padding: 28, overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ fontSize: 20 }}>Filtros</h3>
              <button onClick={() => setFiltersOpen(false)} aria-label="Cerrar"><Icon name="close" /></button>
            </div>
            <FiltersPanel />
            <button className="btn btn-primary btn-block" style={{ marginTop: 24 }} onClick={() => setFiltersOpen(false)}>Ver {products.length} resultados</button>
          </div>
        </div>
      )}

      {quickViewProduct && <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} navigate={navigate} />}

      <style>{`
        @media (max-width: 900px){
          #collection-layout{ grid-template-columns: 1fr !important; }
          .filters-desktop{ display:none !important; }
          .filters-mobile-btn{ display:flex !important; }
          .responsive-grid-3{ grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 540px){
          .responsive-grid-3{ grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
