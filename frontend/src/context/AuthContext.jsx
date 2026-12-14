import { createContext, useContext, useState } from "react";
import {
  guardarSesionActiva,
  limpiarSesionActiva,
  obtenerSesionActiva,
  registrarAccesoUsuario,
  registrarNuevoUsuario,
  validarCredenciales,
} from "../services/database.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => obtenerSesionActiva());

  const login = (email, password) => {
    const datosUsuario = validarCredenciales(email, password);
    guardarSesionActiva(datosUsuario);
    registrarAccesoUsuario(datosUsuario);
    setUsuario(datosUsuario);
    return datosUsuario;
  };

  const register = ({ nombre, email, password }) => {
    const nuevoUsuario = registrarNuevoUsuario({
      nombre,
      email,
      password,
      rol: "customer",
    });
    guardarSesionActiva(nuevoUsuario);
    registrarAccesoUsuario(nuevoUsuario);
    setUsuario(nuevoUsuario);
    return nuevoUsuario;
  };

  const logout = () => {
    limpiarSesionActiva();
    setUsuario(null);
  };

  const value = {
    usuario,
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
