import { useAuth } from "../context/AuthContext.jsx";
import { useStore } from "../context/StoreContext.jsx";

export default function Navbar() {
  const { usuario, isAdmin } = useAuth();
  const {
    vista,
    cantidadTotalCarrito,
    irACatalogo,
    irACarrito,
    irACuenta,
    irAPerfil,
    irAAdmin,
    abrirArrepentimiento,
  } = useStore();

  const navBtnClass = (activa) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
      activa
        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
        : "text-stone-300 hover:text-amber-300 hover:bg-stone-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-800 bg-stone-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <button
          type="button"
          onClick={irACatalogo}
          className="text-left cursor-pointer group"
        >
          <span className="block text-xs uppercase tracking-[0.25em] text-amber-400">
            Perfumería Árabe · Argentina
          </span>
          <span className="text-xl font-semibold tracking-wide text-stone-100 group-hover:text-amber-200 transition-colors">
            OUD AL SUR
          </span>
        </button>

        <nav className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={irACatalogo}
            className={navBtnClass(vista === "catalogo" || vista === "producto")}
          >
            Catálogo
          </button>

          <button
            type="button"
            onClick={irACarrito}
            className={navBtnClass(vista === "carrito" || vista === "checkout")}
          >
            Carrito
            {cantidadTotalCarrito > 0 && (
              <span className="ml-2 inline-flex items-center justify-center rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-stone-950">
                {cantidadTotalCarrito}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={usuario ? irAPerfil : irACuenta}
            className={navBtnClass(vista === "cuenta" || vista === "profile")}
          >
            {usuario ? "Mi Perfil" : "Cuenta"}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={irAAdmin}
              className={navBtnClass(vista === "admin")}
            >
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={abrirArrepentimiento}
            className="ml-1 rounded-lg border border-rose-500/50 bg-rose-950/40 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-rose-200 hover:bg-rose-900/50 transition-colors cursor-pointer"
          >
            Botón de Arrepentimiento
          </button>
        </nav>
      </div>
    </header>
  );
}
