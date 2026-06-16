import React, { useState, useEffect } from 'react';
import { Logo, inputStyle, Field } from '../../lib/helpers';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage({ navigate }) {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [attempted, setAttempted] = useState(false);

  // Una vez que hay sesión, verificamos si es admin y redirigimos
  useEffect(() => {
    if (!attempted || auth.loading) return;
    if (auth.session && auth.isAdmin) {
      navigate('admin-dashboard');
    } else if (auth.session && !auth.isAdmin) {
      setError("Esta cuenta no tiene permisos de administrador.");
      setLoading(false);
    }
  }, [auth.session, auth.isAdmin, auth.loading, attempted]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await auth.login(email, password);
    if (!res.success) {
      setLoading(false);
      setError(res.error);
      return;
    }
    setAttempted(true);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-soft)", padding: 24 }}>
      <div style={{ background: "var(--bg)", borderRadius: "var(--radius-lg)", padding: 40, maxWidth: 400, width: "100%", boxShadow: "var(--shadow-soft)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24, justifyContent: "center" }}>
          <Logo size={36} />
          <span style={{ fontFamily: "var(--serif)", fontSize: 22, letterSpacing: "0.1em" }}>LIRIO ADMIN</span>
        </div>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Correo electrónico"><input required type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} /></Field>
          <Field label="Contraseña"><input required type="password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} /></Field>
          {error && <p style={{ color: "#B0584A", fontSize: 13 }}>{error}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? "Verificando..." : "Entrar al panel"}</button>
        </form>
        <button onClick={() => navigate('home')} style={{ display: "block", margin: "20px auto 0", fontSize: 12, color: "var(--text-soft)", textDecoration: "underline" }}>Volver a la tienda</button>
      </div>
    </div>
  );
}
