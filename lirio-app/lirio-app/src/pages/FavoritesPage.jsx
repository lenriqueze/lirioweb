import React from 'react';
import Icon from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { FadeIn } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function FavoritesPage({ navigate }) {
  const store = useStore();
  const favProducts = store.products.filter(p => store.favorites.includes(p.id));

  return (
    <div className="container" style={{ padding: "48px 24px 80px" }}>
      <FadeIn style={{ marginBottom: 32, textAlign: "center" }}>
        <span className="eyebrow">Tus piezas guardadas</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Favoritos</h1>
      </FadeIn>
      {favProducts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <Icon name="heart" size={40} style={{ margin: "0 auto 16px", display: "block", opacity: 0.4 }} />
          <p style={{ color: "var(--text-soft)", marginBottom: 24 }}>Aún no tienes piezas favoritas.</p>
          <button className="btn btn-primary" onClick={() => navigate('collection')}>Explorar piezas</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }} className="responsive-grid-3">
          {favProducts.map((p, i) => (
            <FadeIn key={p.id} delay={i * 70}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <ProductCard product={p} navigate={navigate} />
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => { store.addToCart(p.id, p.colors[0]); store.toggleFavorite(p.id); }}>Mover al carrito</button>
                  <button className="btn btn-soft btn-sm" onClick={() => store.toggleFavorite(p.id)} aria-label="Quitar de favoritos"><Icon name="close" size={14} /></button>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      )}
      <style>{`
        @media (max-width: 900px){ .responsive-grid-3{ grid-template-columns: repeat(2,1fr) !important; } }
        @media (max-width: 540px){ .responsive-grid-3{ grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
