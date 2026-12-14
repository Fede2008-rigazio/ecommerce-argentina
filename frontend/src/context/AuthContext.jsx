import { createContext, useContext, useEffect, useState } from "react";
import {
  getMiPerfil,
  getStoredToken,
  loginUsuario,
  registrarUsuario,
  setStoredToken,
} from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [authCargando, setAuthCargando] = useState(true);

  useEffect(() => {
    // Limpia cualquier residuo viejo que haya quedado en localStorage
    [
      "oud_al_sur_usuarios",
      "oud_al_sur_accesos",
      "oud_al_sur_pedidos",
      "oud_al_sur_sesion_actual",
      "oud_al_sur_carrito",
    ].forEach((k) => localStorage.removeItem(k));

    const token = getStoredToken();
    if (!token) {
      setAuthCargando(false);
      return;
    }

    getMiPerfil()
      .then((perfil) => setUsuario(perfil))
      .catch(() => {
        setStoredToken(null);
        setUsuario(null);
      })
      .finally(() => setAuthCargando(false));
  }, []);

  const login = async (email, password) => {
    const respuesta = await loginUsuario({ email, password });
    setStoredToken(respuesta.access_token);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  };

  const register = async ({
    nombre,
    email,
    password,
    acepta_datos_personales = true,
  }) => {
    const respuesta = await registrarUsuario({
      nombre,
      email,
      password,
      acepta_datos_personales,
    });
    setStoredToken(respuesta.access_token);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  };

  const logout = () => {
    setStoredToken(null);
    setUsuario(null);
  };

  const value = {
    usuario,
    authCargando,
    isAdmin: usuario?.rol === "admin",
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }
  return ctx;
}
