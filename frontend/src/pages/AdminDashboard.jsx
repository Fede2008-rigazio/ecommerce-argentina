import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatARS, useStore } from "../context/StoreContext.jsx";
import {
  marcarPedidoEntregado,
  obtenerHistorialAccesos,
  obtenerPedidos,
} from "../services/database.js";

function formatearFecha(iso) {
  try {
    return new Date(iso).toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "medium",
    });
  } catch {
    return iso;
  }
}

export default function AdminDashboard() {
  const { usuario, isAdmin } = useAuth();
  const { irACatalogo, irAPerfil } = useStore();

  const [accesos] = useState(() => obtenerHistorialAccesos());
  const [pedidos, setPedidos] = useState(() => obtenerPedidos());

  if (!usuario || !isAdmin) {
    return (
      <section className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-8 text-center">
        <p className="font-semibold text-rose-200">
          Acceso restringido únicamente a usuarios con rol Administrador.
        </p>
        <button
          type="button"
          onClick={irACatalogo}
          className="mt-4 rounded-xl border border-stone-700 px-4 py-2 text-sm text-stone-200 hover:bg-stone-800 cursor-pointer"
        >
          Volver al catálogo
        </button>
      </section>
    );
  }

  const handleMarcarEntregado = (pedidoId) => {
    const actualizados = marcarPedidoEntregado(pedidoId);
    setPedidos(actualizados);
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Gestión de Tienda
          </span>
          <h1 className="text-2xl font-bold text-stone-100">
            Panel de Administración
          </h1>
        </div>
        <button
          type="button"
          onClick={irAPerfil}
          className="rounded-xl border border-stone-700 px-4 py-2 text-sm text-stone-300 hover:bg-stone-800 cursor-pointer"
        >
          Ver mi perfil
        </button>
      </div>

      {/* Lista de todas las compras / pedidos */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-stone-100">
          Compras Realizadas ({pedidos.length})
        </h2>

        {pedidos.length === 0 ? (
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 text-sm text-stone-400">
            Aún no se registraron compras en la plataforma.
          </div>
        ) : (
          <div className="space-y-4">
            {pedidos.map((pedido) => {
              const entregado = pedido.estado === "Entregado";
              return (
                <article
                  key={pedido.id}
                  className="rounded-2xl border border-stone-800 bg-stone-900/80 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-3">
                    <div>
                      <p className="text-xs text-stone-400">
                        Pedido <span className="font-mono">#{pedido.id}</span> ·{" "}
                        {formatearFecha(pedido.fecha)}
                      </p>
                      <p className="mt-0.5 text-sm text-stone-200">
                        Cliente: <strong>{pedido.usuario?.nombre}</strong> (
                        {pedido.usuario?.email})
                      </p>
                      <p className="mt-1 text-lg font-bold text-amber-300">
                        Total: {formatARS(pedido.total)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          entregado
                            ? "border border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                            : "border border-amber-500/40 bg-amber-950/40 text-amber-300"
                        }`}
                      >
                        {pedido.estado}
                      </span>

                      {!entregado && (
                        <button
                          type="button"
                          onClick={() => handleMarcarEntregado(pedido.id)}
                          className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-stone-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                        >
                          Marcar como Entregado
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    {pedido.items.map((item, idx) => (
                      <div
                        key={`${pedido.id}-${item.productoId}-${idx}`}
                        className="flex items-center justify-between text-stone-300"
                      >
                        <span>
                          {item.cantidad}x {item.nombre}
                        </span>
                        <span>{formatARS(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lista de usuarios que iniciaron sesión / se registraron */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-stone-100">
          Historial de Accesos / Usuarios ({accesos.length})
        </h2>

        {accesos.length === 0 ? (
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 text-sm text-stone-400">
            Todavía no hay registros de inicio de sesión.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-800 bg-stone-900/80">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-800 bg-stone-950/60 text-xs uppercase text-stone-400">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Fecha y Hora de Acceso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {accesos.map((acceso) => (
                  <tr key={acceso.id} className="text-stone-200">
                    <td className="px-4 py-3 font-medium">{acceso.nombre}</td>
                    <td className="px-4 py-3 text-stone-300">{acceso.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          acceso.rol === "admin"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-stone-800 text-stone-300"
                        }`}
                      >
                        {acceso.rol}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-400">
                      {formatearFecha(acceso.fechaAcceso)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
