import React, { useState } from 'react';
import Icon from './Icon';
import { formatCOP } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

// Tarjeta de producto usada en home, catálogo, favoritos, etc.
export const ProductCard = ({ product, navigate, onQuickView }) => {
  const store = useStore();
  const isFav = store.favorites.includes(product.id);
  return (
    <div className="product-card" style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: "var(--radius-md)", marginBottom: 14, background: "var(--bg-soft)" }}>
        <a href="#" onClick={(e) => { e.preventDefault(); navigate('product', { id: product.id }); }}>
          <img src={product.images[0]} alt={product.name} style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", transition: "transform .7s ease" }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.06)'} onMouseLeave={e => e.target.style.transform = 'scale(1)'} />
        </a>
        {product.isNew && <span style={{ position: "absolute", top: 12, left: 12, background: "var(--bg)", padding: "5px 12px", borderRadius: "999px", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase" }}>Nuevo</span>}
        <button onClick={() => store.toggleFavorite(product.id)} aria-label="Favorito" style={{ position: "absolute", top: 10, right: 10, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", color: isFav ? "var(--accent)" : "var(--text)" }}>
          <Icon name={isFav ? "heart-filled" : "heart"} size={16} />
        </button>
        {onQuickView && (
          <button onClick={() => onQuickView(product)} className="quick-view-btn" style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "12px", background: "rgba(58,50,44,0.85)", color: "#fff", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", textAlign: "center", opacity: 0, transform: "translateY(100%)", transition: "all .3s ease" }}>
            Vista rápida
          </button>
        )}
      </div>
      <a href="#" onClick={(e) => { e.preventDefault(); navigate('product', { id: product.id }); }} style={{ fontFamily: "var(--serif)", fontSize: 18, marginBottom: 4 }}>{product.name}</a>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 14, color: "var(--text-soft)" }}>{formatCOP(product.price)}</span>
        <button onClick={() => store.addToCart(product.id, product.colors[0])} className="btn-soft" style={{ padding: "6px 16px", borderRadius: "999px", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" }}>Agregar</button>
      </div>
      <style>{`.product-card:hover .quick-view-btn{ opacity:1; transform:translateY(0); }`}</style>
    </div>
  );
};

// Modal de vista rápida de un producto desde el catálogo/home
export const QuickViewModal = ({ product, onClose, navigate }) => {
  const store = useStore();
  const [color, setColor] = useState(product.colors[0]);
  if (!product) return null;
  const category = store.categories.find(c => c.id === product.category);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 150, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.4)" }} onClick={onClose} />
      <div style={{ position: "relative", background: "var(--bg)", borderRadius: "var(--radius-lg)", maxWidth: 760, width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", overflow: "hidden", boxShadow: "var(--shadow-soft)", maxHeight: "90vh" }} className="quickview-grid">
        <img src={product.images[0]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ padding: 36, display: "flex", flexDirection: "column", gap: 16, overflowY: "auto" }}>
          <button onClick={onClose} aria-label="Cerrar" style={{ position: "absolute", top: 16, right: 16 }}><Icon name="close" /></button>
          <span className="eyebrow">{category?.name}</span>
          <h2 style={{ fontSize: 30 }}>{product.name}</h2>
          <p style={{ fontSize: 18, color: "var(--text-soft)" }}>{formatCOP(product.price)}</p>
          <p style={{ fontSize: 14, color: "var(--text-soft)" }}>{product.description}</p>
          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Color</p>
            <div style={{ display: "flex", gap: 8 }}>
              {product.colors.map(c => (
                <button key={c} onClick={() => setColor(c)} className="btn-sm" style={{ padding: "8px 16px", borderRadius: "999px", border: c === color ? "1px solid var(--text)" : "1px solid var(--line)", background: c === color ? "var(--text)" : "transparent", color: c === color ? "var(--bg)" : "var(--text)", fontSize: 12 }}>{c}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { store.addToCart(product.id, color); onClose(); }}>Agregar al carrito</button>
            <button className="btn btn-outline" onClick={() => { onClose(); navigate('product', { id: product.id }); }}>Ver detalle</button>
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 700px){ .quickview-grid{ grid-template-columns:1fr !important; } .quickview-grid img{ height:240px !important; } }`}</style>
    </div>
  );
};
