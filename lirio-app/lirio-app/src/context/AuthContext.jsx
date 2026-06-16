import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import {
  signUp, signIn, signOut, getSession, onAuthStateChange,
  fetchCustomerById, createCustomer,
} from '../lib/api';

// =====================================================================
// CONTEXTO DE AUTENTICACIÓN
// =====================================================================
// Maneja la sesión del usuario actual (cliente de la tienda o
// administrador) usando Supabase Auth. Un mismo sistema de login sirve
// para ambos casos; lo que diferencia a un administrador es que su
// correo está en la tabla "admins".
// =====================================================================

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [customer, setCustomer] = useState(null); // perfil de cliente (tabla customers)
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Carga el perfil de cliente y verifica si es admin para la sesión actual
  const loadProfile = async (sess) => {
    if (!sess) {
      setCustomer(null);
      setIsAdmin(false);
      return;
    }
    // ¿Es administrador?
    const { data: adminRow } = await supabase.from('admins').select('id').eq('id', sess.user.id).maybeSingle();
    setIsAdmin(!!adminRow);

    // Perfil de cliente (puede no existir si es un admin sin perfil de cliente)
    try {
      const profile = await fetchCustomerById(sess.user.id);
      setCustomer(profile);
    } catch {
      setCustomer(null);
    }
  };

  useEffect(() => {
    getSession().then(async (sess) => {
      setSession(sess);
      await loadProfile(sess);
      setLoading(false);
    });

    const subscription = onAuthStateChange(async (sess) => {
      setSession(sess);
      await loadProfile(sess);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ---- Registro de cliente ----
  const register = async ({ name, email, password }) => {
    try {
      const { user, session: newSession } = await signUp(email, password, name);
      if (!newSession) {
        return { success: false, error: "Revisa tu correo para confirmar tu cuenta antes de iniciar sesión." };
      }
      // Crea el perfil en la tabla "customers" con el mismo id que el usuario de Auth
      const profile = await createCustomer({ id: user.id, name, email });
      setCustomer(profile);
      return { success: true };
    } catch (e) {
      return { success: false, error: traducirErrorAuth(e) };
    }
  };

  // ---- Inicio de sesión ----
  const login = async (email, password) => {
    try {
      await signIn(email, password);
      return { success: true };
    } catch (e) {
      return { success: false, error: traducirErrorAuth(e) };
    }
  };

  const logout = async () => {
    await signOut();
    setCustomer(null);
    setIsAdmin(false);
  };

  const value = {
    session, customer, isAdmin, loading,
    currentUser: customer, // alias para compatibilidad con el resto de la app
    setCustomer,
    register, login, logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Traduce errores comunes de Supabase Auth a mensajes en español
function traducirErrorAuth(e) {
  const msg = e.message || '';
  if (msg.includes('Invalid login credentials')) return 'Correo o contraseña incorrectos';
  if (msg.includes('User already registered')) return 'Ya existe una cuenta con este correo';
  if (msg.includes('Password should be at least')) return 'La contraseña debe tener al menos 6 caracteres';
  return msg || 'Ocurrió un error, intenta de nuevo';
}
