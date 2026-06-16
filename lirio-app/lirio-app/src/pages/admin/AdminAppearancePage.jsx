import React, { useState } from 'react';
import { FadeIn, inputStyle, Field } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';

// Esta página permite cambiar las imágenes y textos principales de la página
// de inicio sin tocar código: el banner principal, las colecciones destacadas,
// la sección "Nuestra historia" y el feed de Instagram. Las imágenes se suben
// a Supabase Storage y quedan disponibles desde cualquier dispositivo.
export default function AdminAppearancePage() {
  const store = useStore();
  const hero = store.siteContent.hero || {};
  const brandStory = store.siteContent.brandStory || {};

  const [heroForm, setHeroForm] = useState(hero);
  const [storyForm, setStoryForm] = useState(brandStory);
  const [savedSection, setSavedSection] = useState(null);
  const [uploading, setUploading] = useState(null);

  const flashSaved = (section) => {
    setSavedSection(section);
    setTimeout(() => setSavedSection(null), 2000);
  };

  const saveHero = async (e) => {
    e.preventDefault();
    await store.updateSiteContent("hero", heroForm);
    store.showToast("Banner principal actualizado");
    flashSaved("hero");
  };
  const saveStory = async (e) => {
    e.preventDefault();
    await store.updateSiteContent("brandStory", storyForm);
    store.showToast('Sección "Nuestra historia" actualizada');
    flashSaved("story");
  };

  // Sube una imagen a Supabase Storage y devuelve su URL pública
  const handleSingleImageUpload = async (file, onLoaded, key) => {
    if (!file) return;
    setUploading(key);
    try {
      const url = await store.uploadImage(file);
      onLoaded(url);
    } catch (err) {
      store.showToast("Error al subir la imagen");
      console.error(err);
    } finally {
      setUploading(null);
    }
  };

  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Apariencia</h1>
        <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 6 }}>Cambia las imágenes y textos principales de la página de inicio.</p>
      </FadeIn>

      {/* ---- BANNER PRINCIPAL (HERO) ---- */}
      <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 28 }}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>Banner principal</h3>
        <form onSubmit={saveHero} style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 24 }} id="hero-form-grid">
          <div>
            <p style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-soft)", marginBottom: 8 }}>Imagen de fondo</p>
            <div style={{ borderRadius: "var(--radius-md)", overflow: "hidden", marginBottom: 10, aspectRatio: "4/3", background: "var(--bg)" }}>
              {heroForm.image && <img src={heroForm.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
            <label className="btn btn-outline btn-sm" style={{ display: "inline-flex", cursor: "pointer" }}>
              {uploading === 'hero' ? "Subiendo..." : "Cambiar imagen"}
              <input type="file" accept="image/*" style={{ display: "none" }} disabled={uploading === 'hero'} onChange={e => handleSingleImageUpload(e.target.files[0], url => setHeroForm({ ...heroForm, image: url }), 'hero')} />
            </label>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Texto pequeño (eyebrow)"><input value={heroForm.eyebrow || ''} onChange={e => setHeroForm({ ...heroForm, eyebrow: e.target.value })} style={inputStyle} /></Field>
            <Field label="Título principal"><input value={heroForm.title || ''} onChange={e => setHeroForm({ ...heroForm, title: e.target.value })} style={inputStyle} /></Field>
            <Field label="Subtítulo"><textarea rows={2} value={heroForm.subtitle || ''} onChange={e => setHeroForm({ ...heroForm, subtitle: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} /></Field>
            <Field label="Texto del botón"><input value={heroForm.buttonText || ''} onChange={e => setHeroForm({ ...heroForm, buttonText: e.target.value })} style={inputStyle} /></Field>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>{savedSection === "hero" ? "Guardado ✓" : "Guardar banner"}</button>
          </div>
        </form>
      </FadeIn>

      {/* ---- COLECCIONES DESTACADAS ---- */}
      <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 28 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Colecciones destacadas</h3>
        <p style={{ fontSize: 12, color: "var(--text-soft)", marginBottom: 16 }}>Estas son las colecciones que aparecen en la página de inicio.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }} id="collections-admin-grid">
          {store.collections.map(col => (
            <CollectionEditCard key={col.id} collection={col} />
          ))}
        </div>
      </FadeIn>

      {/* ---- NUESTRA HISTORIA ---- */}
      <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 28 }}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>Sección "Nuestra historia"</h3>
        <form onSubmit={saveStory} style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 24 }} id="story-form-grid">
          <div>
            <p style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-soft)", marginBottom: 8 }}>Imagen</p>
            <div style={{ borderRadius: "var(--radius-md)", overflow: "hidden", marginBottom: 10, aspectRatio: "4/5", background: "var(--bg)" }}>
              {storyForm.image && <img src={storyForm.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
            <label className="btn btn-outline btn-sm" style={{ display: "inline-flex", cursor: "pointer" }}>
              {uploading === 'story' ? "Subiendo..." : "Cambiar imagen"}
              <input type="file" accept="image/*" style={{ display: "none" }} disabled={uploading === 'story'} onChange={e => handleSingleImageUpload(e.target.files[0], url => setStoryForm({ ...storyForm, image: url }), 'story')} />
            </label>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Texto pequeño (eyebrow)"><input value={storyForm.eyebrow || ''} onChange={e => setStoryForm({ ...storyForm, eyebrow: e.target.value })} style={inputStyle} /></Field>
            <Field label="Título"><input value={storyForm.title || ''} onChange={e => setStoryForm({ ...storyForm, title: e.target.value })} style={inputStyle} /></Field>
            <Field label="Párrafo 1"><textarea rows={3} value={storyForm.paragraph1 || ''} onChange={e => setStoryForm({ ...storyForm, paragraph1: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} /></Field>
            <Field label="Párrafo 2"><textarea rows={3} value={storyForm.paragraph2 || ''} onChange={e => setStoryForm({ ...storyForm, paragraph2: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} /></Field>
            <Field label="Texto del botón"><input value={storyForm.buttonText || ''} onChange={e => setStoryForm({ ...storyForm, buttonText: e.target.value })} style={inputStyle} /></Field>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>{savedSection === "story" ? "Guardado ✓" : "Guardar sección"}</button>
          </div>
        </form>
      </FadeIn>

      {/* ---- FEED DE INSTAGRAM ---- */}
      <FadeIn style={{ background: "var(--bg-soft)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 28 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Feed de Instagram</h3>
        <p style={{ fontSize: 12, color: "var(--text-soft)", marginBottom: 16 }}>Cambia las fotos que aparecen en la sección "Síguenos en Instagram" y, opcionalmente, qué producto se muestra al pasar el cursor.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14 }} id="instagram-admin-grid">
          {store.instagramFeed.map(post => (
            <InstagramPostEditCard key={post.id} post={post} />
          ))}
        </div>
      </FadeIn>

      <style>{`
        @media (max-width: 900px){
          #hero-form-grid, #story-form-grid{ grid-template-columns: 1fr !important; }
          #collections-admin-grid{ grid-template-columns: 1fr !important; }
          #instagram-admin-grid{ grid-template-columns: repeat(3, 1fr) !important; }
        }
        @media (max-width: 540px){
          #instagram-admin-grid{ grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}

// Tarjeta para editar una colección destacada (imagen + nombre)
const CollectionEditCard = ({ collection }) => {
  const store = useStore();
  const [name, setName] = useState(collection.name);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await store.uploadImage(file);
      await store.updateCollection(collection.id, { image: url });
      store.showToast("Imagen de colección actualizada");
    } catch (err) {
      store.showToast("Error al subir la imagen");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const saveName = async (e) => {
    e.preventDefault();
    await store.updateCollection(collection.id, { name });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div style={{ borderRadius: "var(--radius-md)", overflow: "hidden", marginBottom: 10, aspectRatio: "4/5", background: "var(--bg)" }}>
        {collection.image && <img src={collection.image} alt={collection.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <label className="btn btn-outline btn-sm" style={{ display: "inline-flex", cursor: "pointer", marginBottom: 10 }}>
        {uploading ? "Subiendo..." : "Cambiar imagen"}
        <input type="file" accept="image/*" style={{ display: "none" }} disabled={uploading} onChange={e => handleImage(e.target.files[0])} />
      </label>
      <form onSubmit={saveName} style={{ display: "flex", gap: 8 }}>
        <input value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
        <button type="submit" className="btn btn-soft btn-sm">{saved ? "✓" : "Guardar"}</button>
      </form>
    </div>
  );
};

// Tarjeta para editar una publicación del feed de Instagram (imagen + producto vinculado)
const InstagramPostEditCard = ({ post }) => {
  const store = useStore();
  const [uploading, setUploading] = useState(false);

  const handleImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await store.uploadImage(file);
      await store.updateInstagramPost(post.id, { image: url });
      store.showToast("Foto de Instagram actualizada");
    } catch (err) {
      store.showToast("Error al subir la imagen");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div style={{ borderRadius: "var(--radius-sm)", overflow: "hidden", marginBottom: 8, aspectRatio: "1/1", background: "var(--bg)" }}>
        {post.image && <img src={post.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <label className="btn btn-outline btn-sm btn-block" style={{ display: "flex", justifyContent: "center", cursor: "pointer", marginBottom: 8, fontSize: 10 }}>
        {uploading ? "Subiendo..." : "Cambiar foto"}
        <input type="file" accept="image/*" style={{ display: "none" }} disabled={uploading} onChange={e => handleImage(e.target.files[0])} />
      </label>
      <select value={post.productId || ""} onChange={e => store.updateInstagramPost(post.id, { productId: e.target.value || null })} style={{ ...inputStyle, fontSize: 11, padding: "8px 10px" }}>
        <option value="">Sin producto</option>
        {store.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </div>
  );
};
