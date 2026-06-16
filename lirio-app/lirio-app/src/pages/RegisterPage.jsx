import React, { useState } from 'react';
import { FadeIn, inputStyle, Field } from '../lib/helpers';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage({ navigate }) {
  const auth = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    const res = await auth.register({ name, email, password });
    setLoading(false);
    if (res.success) navigate('account');
    else if (res.error?.includes('Revisa tu correo')) setInfo(res.error);
    else setError(res.error);
  };

  return (
    <div className="container" style={{ padding: "60px 24px 100px", maxWidth: 440 }}>
      <FadeIn>
        <span className="eyebrow">Únete a Lirio</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)", margin: "8px 0 28px" }}>Crear cuenta</h1>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Nombre completo"><input required value={name} onChange={e => setName(e.target.value)} style={inputStyle} /></Field>
          <Field label="Correo electrónico"><input required type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} /></Field>
          <Field label="Contraseña"><input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} /></Field>
          {error && <p style={{ color: "#B0584A", fontSize: 13 }}>{error}</p>}
          {info && <p style={{ color: "var(--brand-dark)", fontSize: 13 }}>{info}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? "Creando cuenta..." : "Crear cuenta"}</button>
        </form>
        <p style={{ fontSize: 13, marginTop: 24 }}>¿Ya tienes cuenta? <a href="#" onClick={(e) => { e.preventDefault(); navigate('login'); }} style={{ textDecoration: "underline" }}>Inicia sesión</a></p>
      </FadeIn>
    </div>
  );
}
