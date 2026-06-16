import React, { useState } from 'react';
import Icon from '../components/Icon';
import { ProductCard, QuickViewModal } from '../components/ProductCard';
import { FadeIn, PetalDivider, formatCOP } from '../lib/helpers';
import { TRUST_BADGES } from '../lib/constants';
import { useStore } from '../context/StoreContext';

export default function HomePage({ navigate }) {
  const store = useStore();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [hoveredFeed, setHoveredFeed] = useState(null);
  const featured = store.products.filter(p => p.featured);
  const hero = store.siteContent.hero || {};
  const brandStory = store.siteContent.brandStory || {};

  return (
    <div>
      {/* HERO */}
      <section style={{ position: "relative", minHeight: "82vh", display: "flex", alignItems: "center", overflow: "hidden" }}>
        {hero.image && <img src={hero.image} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(100deg, rgba(251,246,241,0.92) 30%, rgba(251,246,241,0.35) 75%)" }} />
        <div className="container" style={{ position: "relative", zIndex: 2, padding: "100px 24px" }}>
          <FadeIn>
            <span className="eyebrow">{hero.eyebrow}</span>
            <h1 style={{ fontSize: "clamp(40px, 7vw, 76px)", lineHeight: 1.05, margin: "18px 0 24px", maxWidth: 640 }}>{hero.title}</h1>
            <p style={{ fontSize: 17, color: "var(--text-soft)", maxWidth: 420, marginBottom: 36 }}>{hero.subtitle}</p>
            <button className="btn btn-primary" onClick={() => navigate('collection')}>{hero.buttonText}</button>
          </FadeIn>
        </div>
      </section>

      <PetalDivider />

      {/* COLLECTIONS GRID */}
      {store.collections.length > 0 && (
        <section className="container">
          <FadeIn style={{ textAlign: "center", marginBottom: 40 }}>
            <span className="eyebrow">Curado para ti</span>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginTop: 10 }}>Nuestras colecciones</h2>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }} className="responsive-grid-3">
            {store.collections.map((col, i) => (
              <FadeIn key={col.id} delay={i * 100}>
                <a href="#" onClick={(e) => { e.preventDefault(); navigate('collection', { collection: col.id }); }} style={{ display: "block", position: "relative", overflow: "hidden", borderRadius: "var(--radius-lg)" }}>
                  <img src={col.image} alt={col.name} style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", transition: "transform .8s ease" }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.05)'} onMouseLeave={e => e.target.style.transform = 'scale(1)'} />
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(58,50,44,0.55), transparent 55%)" }} />
                  <div style={{ position: "absolute", bottom: 24, left: 24, color: "#fff" }}>
                    <h3 style={{ fontSize: 26, color: "#fff" }}>{col.name}</h3>
                    <span style={{ fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase" }}>Ver piezas →</span>
                  </div>
                </a>
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      <PetalDivider />

      {/* FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <section className="container">
          <FadeIn style={{ textAlign: "center", marginBottom: 40 }}>
            <span className="eyebrow">Lo más amado</span>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginTop: 10 }}>Piezas destacadas</h2>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }} className="responsive-grid-4">
            {featured.map((p, i) => (
              <FadeIn key={p.id} delay={i * 80}>
                <ProductCard product={p} navigate={navigate} onQuickView={setQuickViewProduct} />
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      <PetalDivider />

      {/* BRAND STORY */}
      <section className="container" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }} id="brand-story-grid">
        <FadeIn>
          {brandStory.image && <img src={brandStory.image} alt="Taller Lirio" style={{ width: "100%", borderRadius: "var(--radius-lg)", aspectRatio: "4/5", objectFit: "cover" }} />}
        </FadeIn>
        <FadeIn delay={100}>
          <span className="eyebrow">{brandStory.eyebrow}</span>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 40px)", margin: "14px 0 20px" }}>{brandStory.title}</h2>
          <p style={{ color: "var(--text-soft)", marginBottom: 16 }}>{brandStory.paragraph1}</p>
          <p style={{ color: "var(--text-soft)", marginBottom: 28 }}>{brandStory.paragraph2}</p>
          <button className="btn btn-outline" onClick={() => navigate('contact')}>{brandStory.buttonText}</button>
        </FadeIn>
      </section>

      <PetalDivider />

      {/* INSTAGRAM SHOPPABLE FEED */}
      {store.instagramFeed.length > 0 && (
        <section className="container">
          <FadeIn style={{ textAlign: "center", marginBottom: 40 }}>
            <span className="eyebrow">@lirio_accs</span>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginTop: 10 }}>Síguenos en Instagram</h2>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }} className="responsive-grid-6">
            {store.instagramFeed.map((post, i) => {
              const product = store.products.find(p => p.id === post.productId);
              return (
                <FadeIn key={post.id} delay={i * 50} style={{ position: "relative", overflow: "hidden", borderRadius: "var(--radius-sm)" }}
                  onMouseEnter={() => setHoveredFeed(post.id)} onMouseLeave={() => setHoveredFeed(null)}>
                  <img src={post.image} alt="" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover" }} />
                  {hoveredFeed === post.id && product && (
                    <a href="#" onClick={(e) => { e.preventDefault(); navigate('product', { id: product.id }); }}
                      style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 10 }}>
                      <span style={{ background: "#fff", color: "var(--text)", padding: "8px 14px", borderRadius: "999px", fontSize: 11, letterSpacing: "0.1em", textAlign: "center" }}>{product.name}<br />{formatCOP(product.price)}</span>
                    </a>
                  )}
                </FadeIn>
              );
            })}
          </div>
        </section>
      )}

      <PetalDivider />

      {/* TRUST BADGES */}
      <section className="container" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }} id="trust-grid">
        {TRUST_BADGES.map((badge, i) => (
          <FadeIn key={i} delay={i * 80} style={{ textAlign: "center", padding: "32px 20px", background: "var(--bg-soft)", borderRadius: "var(--radius-lg)" }}>
            <Icon name={badge.icon} size={30} style={{ color: "var(--brand-dark)", margin: "0 auto 14px" }} />
            <h3 style={{ fontSize: 18, marginBottom: 6 }}>{badge.title}</h3>
            <p style={{ fontSize: 13, color: "var(--text-soft)" }}>{badge.desc}</p>
          </FadeIn>
        ))}
      </section>

      <PetalDivider />

      {/* NEWSLETTER BLOCK */}
      <section className="container" style={{ paddingBottom: 40 }}>
        <FadeIn style={{ background: "var(--accent-soft)", borderRadius: "var(--radius-lg)", padding: "60px 40px", textAlign: "center" }}>
          <span className="eyebrow">Bienvenida</span>
          <h2 style={{ fontSize: "clamp(26px, 4vw, 38px)", margin: "12px 0 14px" }}>10% de descuento en tu primera compra</h2>
          <p style={{ color: "var(--text-soft)", marginBottom: 24 }}>Suscríbete y recibe el código <strong>LIRIOBIENVENIDA</strong> al instante.</p>
          <NewsletterInline />
        </FadeIn>
      </section>

      {quickViewProduct && <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} navigate={navigate} />}

      <style>{`
        @media (max-width: 980px){
          .responsive-grid-3, .responsive-grid-4{ grid-template-columns: repeat(2,1fr) !important; }
          .responsive-grid-6{ grid-template-columns: repeat(3,1fr) !important; }
          #brand-story-grid{ grid-template-columns: 1fr !important; gap: 32px !important; }
        }
        @media (max-width: 600px){
          .responsive-grid-3, .responsive-grid-4, #trust-grid{ grid-template-columns: 1fr !important; }
          .responsive-grid-6{ grid-template-columns: repeat(2,1fr) !important; }
        }
      `}</style>
    </div>
  );
}

const NewsletterInline = () => {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return done ? (
    <p style={{ fontFamily: "var(--serif)", fontSize: 20 }}>¡Gracias! Tu código es <strong>LIRIOBIENVENIDA</strong> 🌸</p>
  ) : (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setDone(true); }} style={{ display: "flex", gap: 10, maxWidth: 420, margin: "0 auto", flexWrap: "wrap", justifyContent: "center" }}>
      <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.com" style={{ flex: 1, minWidth: 200, padding: "14px 20px", borderRadius: "999px", border: "1px solid var(--line)", background: "var(--white)", fontSize: 14, outline: "none" }} />
      <button className="btn btn-primary" type="submit">Obtener código</button>
    </form>
  );
};
