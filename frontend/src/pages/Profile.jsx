import { useAuth } from "../context/AuthContext.jsx";
import { formatARS, useStore } from "../context/StoreContext.jsx";
import { obtenerPedidosPorUsuario } from "../services/database.js";

function formatearFecha(iso) {
  try {
    return new Date(iso).toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function Profile() {
  const { usuario, isAdmin, logout } = useAuth();
  const {
    carrito,
    irACatalogo,
    irACuenta,
    irAAdmin,
    irACheckout,
    abrirArrepentimiento,
  } = useStore();

  if (!usuario) {
    return (
      <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-10 text-center">
        <p className="text-lg font-medium text-stone-200">
          No hay ninguna sesión iniciada.
        </p>
        <button
          type="button"
          onClick={irACuenta}
          className="mt-4 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
        >
          Ir a Iniciar sesión / Registro
        </button>
      </section>
    );
  }

  const misPedidos = obtenerPedidosPorUsuario(usuario.email);

  const handleCerrarSesion = () => {
    logout();
    irACuenta();
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-800 bg-stone-900/80 p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Mi Perfil
            </span>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-amber-300">
              {usuario.rol === "admin" ? "Administrador" : "Cliente"}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-stone-100">
            {usuario.nombre}
          </h1>
          <p className="text-sm text-stone-400">{usuario.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {carrito.length > 0 && (
            <button
              type="button"
              onClick={irACheckout}
              className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
            >
              Finalizar compra en carrito ({carrito.length})
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={irAAdmin}
              className="rounded-xl border border-amber-500/50 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
            >
              Panel de Administración
            </button>
          )}
          <button
            type="button"
            onClick={handleCerrarSesion}
            className="rounded-xl border border-stone-700 px-4 py-2 text-sm text-stone-300 hover:bg-stone-800 cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-stone-100">
            Mis Compras ({misPedidos.length})
          </h2>
          <button
            type="button"
            onClick={abrirArrepentimiento}
            className="text-xs font-semibold text-rose-300 underline hover:text-rose-200 cursor-pointer"
          >
            Solicitar arrepentimiento (Res. 424/2020)
          </button>
        </div>

        {misPedidos.length === 0 ? (
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-8 text-center">
            <p className="text-stone-300">
              Todavía no tenés compras registradas en tu cuenta.
            </p>
            <button
              type="button"
              onClick={irACatalogo}
              className="mt-4 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
            >
              Explorar catálogo
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {misPedidos.map((pedido) => {
              const entregado = pedido.estado === "Entregado";
              return (
                <article
                  key={pedido.id}
                  className="rounded-2xl border border-stone-800 bg-stone-900/80 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
                    <div>
                      <p className="text-xs text-stone-400">
                        Pedido <span className="font-mono">#{pedido.id}</span> ·{" "}
                        {formatearFecha(pedido.fecha)}
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-amber-300">
                        Total: {formatARS(pedido.total)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        entregado
                          ? "border border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                          : "border border-amber-500/40 bg-amber-950/40 text-amber-300"
                      }`}
                    >
                      {pedido.estado}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {pedido.items.map((item, idx) => (
                      <div
                        key={`${pedido.id}-${item.productoId}-${idx}`}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          {item.imagen_url && (
                            <img
                              src={item.imagen_url}
                              alt={item.nombre}
                              className="h-10 w-10 rounded-lg border border-stone-800 bg-white p-0.5 object-contain"
                            />
                          )}
                          <span className="text-stone-200">
                            {item.cantidad}x {item.nombre}
                          </span>
                        </div>
                        <span className="text-stone-300">
                          {formatARS(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
