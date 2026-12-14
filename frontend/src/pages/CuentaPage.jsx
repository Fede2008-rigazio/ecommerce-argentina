import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useStore } from "../context/StoreContext.jsx";
import Profile from "./Profile.jsx";

export default function CuentaPage({ modoInicial = "login" }) {
  const { usuario, login, register } = useAuth();
  const { abrirArrepentimiento, irAPerfil } = useStore();

  const [modo, setModo] = useState(modoInicial);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [aceptaDatosLey25326, setAceptaDatosLey25326] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (usuario) {
    return <Profile />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setEnviando(true);
    try {
      await login(email, password);
      irAPerfil();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo iniciar sesión.");
    } finally {
      setEnviando(false);
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    if (!aceptaDatosLey25326) return;
    setErrorMsg("");
    setEnviando(true);
    try {
      await register({
        nombre,
        email,
        password,
        acepta_datos_personales: aceptaDatosLey25326,
      });
      irAPerfil();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo registrar la cuenta.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          Acceso / Cuenta de Cliente
        </span>
        <h1 className="mt-1 text-2xl font-bold text-stone-100">
          {modo === "login" ? "Iniciar sesión" : "Crear nueva cuenta"}
        </h1>
        <p className="mt-2 text-xs text-stone-400">
          Tus datos personales se almacenan en PostgreSQL conforme a la Ley
          25.326 de Protección de Datos Personales de la República Argentina.
        </p>

        <div className="mt-4 flex gap-2 rounded-xl border border-stone-800 bg-stone-950 p-1">
          <button
            type="button"
            onClick={() => {
              setModo("login");
              setErrorMsg("");
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              modo === "login"
                ? "bg-amber-500 text-stone-950"
                : "text-stone-300 hover:text-amber-300"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setModo("registro");
              setErrorMsg("");
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              modo === "registro"
                ? "bg-amber-500 text-stone-950"
                : "text-stone-300 hover:text-amber-300"
            }`}
          >
            Registrarse
          </button>
        </div>

        {modo === "login" ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@oudalsur.com.ar o sofia.martinez@correo.com.ar"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
            >
              {enviando ? "Verificando en servidor..." : "Ingresar"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegistro} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="registro-nombre"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Nombre completo
              </label>
              <input
                id="registro-nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Valentín Pérez"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="registro-email"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Correo electrónico
              </label>
              <input
                id="registro-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="valentin@correo.com.ar"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="registro-password"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Contraseña
              </label>
              <input
                id="registro-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Consentimiento expreso obligatorio Ley 25.326 */}
            <label
              htmlFor="registro-consentimiento"
              className="flex items-start gap-3 rounded-xl border border-stone-800 bg-stone-950/70 p-3.5 text-xs text-stone-300 cursor-pointer"
            >
              <input
                id="registro-consentimiento"
                type="checkbox"
                required
                checked={aceptaDatosLey25326}
                onChange={(e) => setAceptaDatosLey25326(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-amber-500"
              />
              <span>
                Acepto el tratamiento de mis datos personales conforme a la{" "}
                <strong>Ley 25.326 (Protección de Datos Personales)</strong> para
                la gestión de mi cuenta y pedidos. Conozco que puedo ejercer los
                derechos de acceso, rectificación y supresión ante la Agencia de
                Acceso a la Información Pública (AAIP).
              </span>
            </label>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!aceptaDatosLey25326 || enviando}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-700 disabled:text-stone-400 cursor-pointer"
            >
              {enviando ? "Guardando en PostgreSQL..." : "Registrar cuenta"}
            </button>
          </form>
        )}
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-stone-800 bg-stone-900/80 p-6">
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-rose-400">
            Derechos del Consumidor · Res. 424/2020
          </span>
          <h2 className="text-2xl font-bold text-stone-100">
            Arrepentimiento de compra
          </h2>
          <p className="text-sm leading-relaxed text-stone-300">
            Si realizaste una compra y querés cancelar el pedido dentro de los{" "}
            <strong>10 días corridos</strong> posteriores a la recepción o
            celebración de la compra (Art. 34 de la Ley 24.240), podés iniciar la
            solicitud de revocación de manera inmediata y sin costo.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-950/20 p-5">
          <p className="text-xs text-rose-200">
            Acceso directo obligatorio según Resolución 424/2020 de la Secretaría
            de Comercio Interior:
          </p>
          <button
            type="button"
            onClick={abrirArrepentimiento}
            className="mt-3 w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
          >
            Abrir Botón de Arrepentimiento
          </button>
        </div>
      </div>
    </section>
  );
}
