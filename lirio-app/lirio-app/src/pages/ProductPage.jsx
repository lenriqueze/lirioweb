import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { FadeIn, PetalDivider, formatCOP } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

export default function ProductPage({ navigate, params }) {
  const store = useStore();
  const product = store.products.find(p => p.id === params.id);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product?.colors[0]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("description");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (product) { setSelectedColor(product.colors[0]); setActiveImage(0); setQty(1); }
  }, [params.id]);

  if (!product) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2>Pieza no encontrada</h2>
        <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => navigate('collection')}>Ver tienda</button>
      </div>
    );
  }

  const isFav = store.favorites.includes(product.id);
  const productReviews = store.reviews[product.id] || [];
  const related = store.products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const avgRating = productReviews.length ? (productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length) : product.rating;
  const category = store.categories.find(c => c.id === product.category);
  const whatsappNumber = store.settings?.whatsapp_number || "573001234567";

  const waMessage = `Hola, me interesa esta pieza: ${product.name} (${formatCOP(product.price)}). ¿Me pueden dar más información?`;

  return (
    <div className="container" style={{ padding: "40px 24px 80px" }}>
      <div style={{ fontSize: 12, color: "var(--text-soft)", marginBottom: 28, display: "flex", gap: 8, alignItems: "center" }}>
        <a href="#" onClick={(e) => { e.preventDefault(); navigate('home'); }}>Inicio</a> <Icon name="chevron-right" size={12} />
        <a href="#" onClick={(e) => { e.preventDefault(); navigate('collection', { category: product.category }); }}>{category?.name}</a> <Icon name="chevron-right" size={12} />
        <span style={{ color: "var(--text)" }}>{product.name}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56 }} id="product-grid">
        {/* Gallery */}
        <div>
          <div style={{ borderRadius: "var(--radius-lg)", overflow: "hidden", marginBottom: 14, background: "var(--bg-soft)" }}>
            <img src={product.images[activeImage]} alt={product.name} style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover" }} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {product.images.map((img, i) => (
              <button key={i} onClick={() => setActiveImage(i)} style={{ width: 80, height: 100, borderRadius: "var(--radius-sm)", overflow: "hidden", border: activeImage === i ? "2px solid var(--brand)" : "2px solid transparent" }}>
                <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <FadeIn>
            <span className="eyebrow">{category?.name}</span>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", margin: "10px 0" }}>{product.name}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 2, color: "var(--brand)" }}>
                {[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={15} filled={n <= Math.round(avgRating)} />)}
              </div>
              <span style={{ fontSize: 13, color: "var(--text-soft)" }}>{avgRating.toFixed(1)} ({productReviews.length} reseñas)</span>
            </div>
            <p style={{ fontSize: 22, fontFamily: "var(--serif)", marginBottom: 24 }}>{formatCOP(product.price)}</p>

            {product.stock <= 6 && product.stock > 0 && (
              <p style={{ fontSize: 12, color: "var(--brand-dark)", marginBottom: 18 }}>Solo quedan {product.stock} piezas disponibles</p>
            )}
            {product.stock === 0 && (
              <p style={{ fontSize: 12, color: "#B0584A", marginBottom: 18 }}>Sin stock por ahora</p>
            )}

            {/* Variant selector */}
            <div style={{ marginBottom: 20 }}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>Color: {selectedColor}</p>
              <div style={{ display: "flex", gap: 10 }}>
                {product.colors.map(c => (
                  <button key={c} onClick={() => setSelectedColor(c)} style={{ padding: "10px 20px", borderRadius: "999px", fontSize: 13, border: c === selectedColor ? "1px solid var(--text)" : "1px solid var(--line)", background: c === selectedColor ? "var(--text)" : "transparent", color: c === selectedColor ? "var(--bg)" : "var(--text)" }}>{c}</button>
                ))}
              </div>
            </div>

            <button onClick={() => setSizeGuideOpen(true)} style={{ fontSize: 12, textDecoration: "underline", color: "var(--text-soft)", marginBottom: 24 }}>Ver guía de medidas</button>

            {/* Quantity + Add to cart */}
            <div style={{ display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: "999px" }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ padding: "12px 16px" }} aria-label="Disminuir"><Icon name="minus" size={14} /></button>
                <span style={{ minWidth: 30, textAlign: "center" }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} style={{ padding: "12px 16px" }} aria-label="Aumentar"><Icon name="plus" size={14} /></button>
              </div>
              <button className="btn btn-primary" style={{ flex: 1 }} disabled={product.stock === 0} onClick={() => store.addToCart(product.id, selectedColor, qty)}>
                {product.stock === 0 ? "Sin stock" : "Agregar al carrito"}
              </button>
              <button onClick={() => store.toggleFavorite(product.id)} aria-label="Favorito" style={{ width: 50, height: 50, borderRadius: "999px", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", color: isFav ? "var(--accent)" : "var(--text)" }}>
                <Icon name={isFav ? "heart-filled" : "heart"} size={18} />
              </button>
            </div>

            <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMessage)}`} target="_blank" rel="noopener noreferrer" className="btn btn-soft btn-block" style={{ marginBottom: 28, display: "flex", gap: 8 }}>
              <Icon name="whatsapp" size={16} /> Pregunta por esta pieza
            </a>

            {/* Tabs */}
            <div style={{ borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", gap: 24, marginTop: 18 }}>
                {[["description", "Descripción"], ["materials", "Materiales y cuidado"], ["reviews", `Reseñas (${productReviews.length})`]].map(([key, label]) => (
                  <button key={key} onClick={() => setTab(key)} style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 8, borderBottom: tab === key ? "2px solid var(--text)" : "2px solid transparent", color: tab === key ? "var(--text)" : "var(--text-soft)" }}>{label}</button>
                ))}
              </div>
              <div style={{ paddingTop: 20, color: "var(--text-soft)", fontSize: 14, lineHeight: 1.8 }}>
                {tab === "description" && <p>{product.description}</p>}
                {tab === "materials" && (
                  <div>
                    <p style={{ marginBottom: 10 }}><strong style={{ color: "var(--text)" }}>Materiales:</strong> {product.materials.join(", ")}</p>
                    <p><strong style={{ color: "var(--text)" }}>Cuidado:</strong> {product.care}</p>
                  </div>
                )}
                {tab === "reviews" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {productReviews.length === 0 && <p>Aún no hay reseñas para esta pieza.</p>}
                    {productReviews.map(r => (
                      <div key={r.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <strong style={{ color: "var(--text)", fontSize: 14 }}>{r.author}</strong>
                          <span style={{ fontSize: 12 }}>{r.date}</span>
                        </div>
                        <div style={{ display: "flex", gap: 2, color: "var(--brand)", marginBottom: 8 }}>
                          {[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={13} filled={n <= r.rating} />)}
                        </div>
                        <p style={{ marginBottom: r.photo ? 10 : 0 }}>{r.text}</p>
                        {r.photo && <img src={r.photo} alt="Foto de reseña" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>

      <PetalDivider />

      {/* Related products */}
      {related.length > 0 && (
        <section>
          <FadeIn style={{ textAlign: "center", marginBottom: 32 }}>
            <span className="eyebrow">También te puede gustar</span>
            <h2 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Piezas relacionadas</h2>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }} className="responsive-grid-4">
            {related.map((p, i) => (
              <FadeIn key={p.id} delay={i * 70}><ProductCard product={p} navigate={navigate} /></FadeIn>
            ))}
          </div>
        </section>
      )}

      {/* Size guide modal */}
      {sizeGuideOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 150, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.4)" }} onClick={() => setSizeGuideOpen(false)} />
          <div style={{ position: "relative", background: "var(--bg)", borderRadius: "var(--radius-lg)", padding: 36, maxWidth: 420, width: "100%", boxShadow: "var(--shadow-soft)" }}>
            <button onClick={() => setSizeGuideOpen(false)} aria-label="Cerrar" style={{ position: "absolute", top: 16, right: 16 }}><Icon name="close" /></button>
            <h3 style={{ fontSize: 24, marginBottom: 16 }}>Guía de medidas</h3>
            <p style={{ color: "var(--text-soft)", marginBottom: 12 }}>{product.sizeGuide}</p>
            <p style={{ fontSize: 12, color: "var(--text-soft)" }}>Si tienes dudas sobre el tamaño o ajuste, escríbenos por WhatsApp y te ayudamos a elegir.</p>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px){
          #product-grid{ grid-template-columns: 1fr !important; gap: 28px !important; }
          .responsive-grid-4{ grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 540px){
          .responsive-grid-4{ grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
