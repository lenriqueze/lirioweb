import React, { useState, useEffect } from 'react';
import Icon from './Icon';
import { Logo, formatCOP } from '../lib/helpers';
import { useStore } from '../context/StoreContext';

// Mensajes rotativos de la barra superior
const NAV_MESSAGES = [
  "Envíos a toda Colombia · Gratis desde $120.000 COP",
  "Nueva colección ya disponible",
  "Empaque de regalo incluido en cada pedido",
];

export const TopBar = () => {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % NAV_MESSAGES.length), 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ background: "var(--text)", color: "var(--bg)", textAlign: "center", padding: "8px 0", fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase" }}>
      <span key={idx} style={{ animation: "fadeSlide 0.6s ease" }}>{NAV_MESSAGES[idx]}</span>
      <style>{`@keyframes fadeSlide{from{opacity:0; transform:translateY(4px);} to{opacity:1; transform:translateY(0);}}`}</style>
    </div>
  );
};

export const Header = ({ navigate, route }) => {
  const store = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cartCount = store.cart.reduce((s, i) => s + i.qty, 0);
  const favCount = store.favorites.length;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('collection', { search: searchQuery.trim() });
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 50, background: "rgba(251,246,241,0.92)", backdropFilter: "blur(10px)",
      borderBottom: scrolled ? "1px solid var(--line)" : "1px solid transparent", transition: "border-color .3s ease"
    }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", gap: 16 }}>
        <button onClick={() => setMenuOpen(true)} aria-label="Abrir menú" style={{ display: "flex", alignItems: "center", gap: 8 }} className="header-menu-btn">
          <Icon name="menu" size={20} />
          <span style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", display: "none" }} className="menu-label">Menú</span>
        </button>

        <a href="#" onClick={(e) => { e.preventDefault(); navigate('home'); }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <Logo size={44} />
        </a>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <button onClick={() => setSearchOpen(true)} aria-label="Buscar"><Icon name="search" /></button>
          <button onClick={() => navigate('favorites')} aria-label="Favoritos" style={{ position: "relative" }}>
            <Icon name="heart" />
            {favCount > 0 && <span className="badge-count">{favCount}</span>}
          </button>
          <button onClick={() => navigate(store.currentUser ? 'account' : 'login')} aria-label="Cuenta"><Icon name="user" /></button>
          <button onClick={() => store.setCartOpen(true)} aria-label="Carrito" style={{ position: "relative" }}>
            <Icon name="bag" />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </button>
        </div>
      </div>

      <nav className="container" style={{ display: "flex", justifyContent: "center", gap: 32, padding: "0 24px 14px", flexWrap: "wrap" }}>
        {store.categories.map(cat => (
          <a key={cat.id} href="#" onClick={(e) => { e.preventDefault(); navigate('collection', { category: cat.id }); }}
            style={{ fontSize: 12, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-soft)", transition: "color .3s" }}
            onMouseEnter={(e) => e.target.style.color = 'var(--text)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-soft)'}>
            {cat.name}
          </a>
        ))}
      </nav>

      {searchOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(58,50,44,0.4)", zIndex: 100, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "10vh 20px" }} onClick={() => setSearchOpen(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={handleSearch} style={{ background: "var(--bg)", borderRadius: "var(--radius-lg)", padding: 32, width: "100%", maxWidth: 540, boxShadow: "var(--shadow-soft)" }}>
            <label style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-soft)" }}>Buscar piezas</label>
            <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid var(--line)", marginTop: 12, paddingBottom: 8 }}>
              <Icon name="search" />
              <input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Aretes, collares, anillos..." style={{ border: "none", background: "none", marginLeft: 12, fontSize: 18, width: "100%", outline: "none", fontFamily: "var(--serif)" }} />
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Cerrar búsqueda"><Icon name="close" /></button>
            </div>
          </form>
        </div>
      )}

      {menuOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.35)" }} onClick={() => setMenuOpen(false)} />
          <div style={{ position: "absolute", top: 0, left: 0, height: "100vh", width: "min(360px, 88vw)", background: "var(--bg)", boxShadow: "var(--shadow-soft)", padding: "32px 28px", display: "flex", flexDirection: "column", gap: 28, animation: "slideInLeft .35s ease", overflowY: "auto", boxSizing: "border-box" }}>
            <style>{`@keyframes slideInLeft{from{transform:translateX(-100%);} to{transform:translateX(0);}}`}</style>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: 24 }}>Lirio</span>
              <button onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><Icon name="close" /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <span className="eyebrow">Colecciones</span>
              {store.categories.map(cat => (
                <a key={cat.id} href="#" onClick={(e) => { e.preventDefault(); navigate('collection', { category: cat.id }); setMenuOpen(false); }} style={{ fontFamily: "var(--serif)", fontSize: 26 }}>{cat.name}</a>
              ))}
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('contact'); setMenuOpen(false); }} style={{ fontSize: 13, letterSpacing: "0.1em" }}>Contacto</a>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('policies'); setMenuOpen(false); }} style={{ fontSize: 13, letterSpacing: "0.1em" }}>Políticas</a>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('shipping-info'); setMenuOpen(false); }} style={{ fontSize: 13, letterSpacing: "0.1em" }}>Envíos y devoluciones</a>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('admin-login'); setMenuOpen(false); }} style={{ fontSize: 12, letterSpacing: "0.1em", color: "var(--text-soft)", marginTop: 8 }}>Acceso administrador</a>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 900px){ .menu-label{ display:inline !important; } }
        .badge-count{
          position:absolute; top:-8px; right:-10px; background:var(--accent); color:var(--text);
          font-size:10px; min-width:17px; height:17px; border-radius:999px; display:flex; align-items:center; justify-content:center; font-weight:600;
        }
      `}</style>
    </header>
  );
};

export const Footer = ({ navigate }) => {
  const store = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const submit = (e) => { e.preventDefault(); if (email) setSubscribed(true); };
  return (
    <footer style={{ background: "var(--bg-soft)", marginTop: 80 }}>
      <div className="container" style={{ padding: "64px 24px 40px", display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr", gap: 40 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Logo size={36} />
            <span style={{ fontFamily: "var(--serif)", fontSize: 22, letterSpacing: "0.1em" }}>LIRIO</span>
          </div>
          <p style={{ color: "var(--text-soft)", fontSize: 13, maxWidth: 280, marginBottom: 18 }}>Accesorios delicados, diseñados para acompañar tus momentos cotidianos con un toque romántico y atemporal.</p>
          <div style={{ display: "flex", gap: 14 }}>
            <a href="#" aria-label="Instagram" style={{ color: "var(--text-soft)" }}><Icon name="instagram" size={18} /></a>
            <a href="#" aria-label="Facebook" style={{ color: "var(--text-soft)" }}><Icon name="facebook" size={18} /></a>
          </div>
        </div>
        <div>
          <p className="eyebrow" style={{ marginBottom: 16 }}>Tienda</p>
          {store.categories.slice(0, 4).map(cat => (
            <p key={cat.id} style={{ marginBottom: 10 }}>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('collection', { category: cat.id }); }} style={{ fontSize: 13, color: "var(--text-soft)" }}>{cat.name}</a>
            </p>
          ))}
        </div>
        <div>
          <p className="eyebrow" style={{ marginBottom: 16 }}>Ayuda</p>
          <p style={{ marginBottom: 10 }}><a href="#" onClick={(e) => { e.preventDefault(); navigate('contact'); }} style={{ fontSize: 13, color: "var(--text-soft)" }}>Contacto</a></p>
          <p style={{ marginBottom: 10 }}><a href="#" onClick={(e) => { e.preventDefault(); navigate('shipping-info'); }} style={{ fontSize: 13, color: "var(--text-soft)" }}>Envíos y devoluciones</a></p>
          <p style={{ marginBottom: 10 }}><a href="#" onClick={(e) => { e.preventDefault(); navigate('policies'); }} style={{ fontSize: 13, color: "var(--text-soft)" }}>Políticas</a></p>
          <p style={{ marginBottom: 10 }}><a href="#" onClick={(e) => { e.preventDefault(); navigate('account'); }} style={{ fontSize: 13, color: "var(--text-soft)" }}>Mi cuenta</a></p>
        </div>
        <div>
          <p className="eyebrow" style={{ marginBottom: 16 }}>Newsletter</p>
          {subscribed ? (
            <p style={{ fontSize: 13 }}>Gracias por suscribirte 🌸 Usa el código <strong>LIRIOBIENVENIDA</strong> para tu 10% de descuento.</p>
          ) : (
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.com" style={{ padding: "10px 14px", borderRadius: "999px", border: "1px solid var(--line)", background: "var(--white)", fontSize: 13, outline: "none" }} />
              <button className="btn btn-primary btn-sm" type="submit">Suscribirme</button>
            </form>
          )}
        </div>
      </div>
      <div style={{ borderTop: "1px solid var(--line)", padding: "20px 24px", textAlign: "center", fontSize: 12, color: "var(--text-soft)" }}>
        © 2026 Lirio Accesorios
      </div>
      <style>{`
        @media (max-width: 860px){
          footer .container{ grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 540px){
          footer .container{ grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  );
};

export const WhatsAppFloat = ({ message }) => {
  const store = useStore();
  const whatsappNumber = store.settings?.whatsapp_number || "573001234567";
  const text = encodeURIComponent(message || "Hola, tengo una pregunta sobre Lirio Accesorios ✨");
  return (
    <a href={`https://wa.me/${whatsappNumber}?text=${text}`} target="_blank" rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      style={{
        position: "fixed", bottom: 24, right: 24, zIndex: 90, width: 54, height: 54, borderRadius: "50%",
        background: "#3A322C", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "var(--shadow-soft)", transition: "transform .3s ease"
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
      <Icon name="whatsapp" size={26} />
    </a>
  );
};

export const Toast = () => {
  const store = useStore();
  if (!store.toast) return null;
  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 200,
      background: "var(--text)", color: "var(--bg)", padding: "12px 24px", borderRadius: "999px",
      fontSize: 13, letterSpacing: "0.05em", boxShadow: "var(--shadow-soft)", animation: "toastIn .3s ease"
    }}>
      {store.toast}
      <style>{`@keyframes toastIn{from{opacity:0; transform:translate(-50%, 10px);} to{opacity:1; transform:translate(-50%,0);}}`}</style>
    </div>
  );
};

export const CartDrawer = ({ navigate }) => {
  const store = useStore();
  if (!store.cartOpen) return null;
  const { items, subtotal, discount } = store.cartDetails;
  const total = subtotal - discount;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 110 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(58,50,44,0.35)" }} onClick={() => store.setCartOpen(false)} />
      <div style={{ position: "absolute", top: 0, right: 0, height: "100%", width: "min(420px, 92vw)", background: "var(--bg)", boxShadow: "var(--shadow-soft)", display: "flex", flexDirection: "column", animation: "slideInRight .35s ease" }}>
        <style>{`@keyframes slideInRight{from{transform:translateX(100%);} to{transform:translateX(0);}}`}</style>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 28px", borderBottom: "1px solid var(--line)" }}>
          <h3 style={{ fontSize: 22 }}>Tu carrito</h3>
          <button onClick={() => store.setCartOpen(false)} aria-label="Cerrar carrito"><Icon name="close" /></button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px" }}>
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-soft)" }}>
              <Icon name="bag" size={36} style={{ margin: "0 auto 16px", display: 'block', opacity: 0.5 }} />
              <p>Tu carrito está vacío.</p>
              <button className="btn btn-outline btn-sm" style={{ marginTop: 20 }} onClick={() => { store.setCartOpen(false); navigate('collection'); }}>Ver piezas</button>
            </div>
          ) : items.map(item => (
            <div key={item.productId + item.color} style={{ display: "flex", gap: 14, marginBottom: 22 }}>
              <img src={item.product.images[0]} alt={item.product.name} style={{ width: 76, height: 96, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <a href="#" onClick={(e) => { e.preventDefault(); store.setCartOpen(false); navigate('product', { id: item.productId }); }} style={{ fontSize: 14, fontWeight: 500 }}>{item.product.name}</a>
                  <button onClick={() => store.removeFromCart(item.productId, item.color)} aria-label="Eliminar" style={{ color: "var(--text-soft)" }}><Icon name="close" size={14} /></button>
                </div>
                <p style={{ fontSize: 12, color: "var(--text-soft)", marginTop: 2 }}>{item.color}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: "999px" }}>
                    <button onClick={() => store.updateCartQty(item.productId, item.color, item.qty - 1)} style={{ padding: "4px 10px" }} aria-label="Disminuir cantidad"><Icon name="minus" size={12} /></button>
                    <span style={{ fontSize: 13, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                    <button onClick={() => store.updateCartQty(item.productId, item.color, item.qty + 1)} style={{ padding: "4px 10px" }} aria-label="Aumentar cantidad"><Icon name="plus" size={12} /></button>
                  </div>
                  <span style={{ fontSize: 14, fontFamily: "var(--serif)" }}>{formatCOP(item.product.price * item.qty)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div style={{ borderTop: "1px solid var(--line)", padding: "22px 28px", display: "flex", flexDirection: "column", gap: 12 }}>
            {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--brand-dark)" }}><span>Descuento</span><span>-{formatCOP(discount)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--serif)", fontSize: 20 }}>
              <span>Subtotal</span><span>{formatCOP(total)}</span>
            </div>
            <p style={{ fontSize: 11, color: "var(--text-soft)" }}>Envío e impuestos calculados en el pago.</p>
            <button className="btn btn-primary btn-block" onClick={() => { store.setCartOpen(false); navigate('cart'); }}>Ver carrito</button>
            <button className="btn btn-outline btn-block" onClick={() => { store.setCartOpen(false); navigate('checkout'); }}>Pagar ahora</button>
          </div>
        )}
      </div>
    </div>
  );
};

export const StoreLayout = ({ navigate, route, children }) => (
  <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
    <TopBar />
    <Header navigate={navigate} route={route} />
    <main style={{ flex: 1 }}>{children}</main>
    <Footer navigate={navigate} />
    <WhatsAppFloat />
    <CartDrawer navigate={navigate} />
    <Toast />
  </div>
);