import React, { useState } from 'react';
import { FadeIn, inputStyle, Field } from '../lib/helpers';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ navigate }) {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await auth.login(email, password);
    setLoading(false);
    if (res.success) navigate('account');
    else setError(res.error);
  };

  return (
    <div className="container" style={{ padding: "60px 24px 100px", maxWidth: 440 }}>
      <FadeIn>
        <span className="eyebrow">Bienvenida de nuevo</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)", margin: "8px 0 28px" }}>Iniciar sesión</h1>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Correo electrónico"><input required type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} /></Field>
          <Field label="Contraseña"><input required type="password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} /></Field>
          {error && <p style={{ color: "#B0584A", fontSize: 13 }}>{error}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? "Ingresando..." : "Iniciar sesión"}</button>
        </form>
        <p style={{ fontSize: 13, marginTop: 24 }}>¿No tienes cuenta? <a href="#" onClick={(e) => { e.preventDefault(); navigate('register'); }} style={{ textDecoration: "underline" }}>Regístrate</a></p>
      </FadeIn>
    </div>
  );
}
