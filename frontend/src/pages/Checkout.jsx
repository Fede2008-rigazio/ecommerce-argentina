import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatARS, useStore } from "../context/StoreContext.jsx";
import { useConectado } from "../hooks/useConectado.js";
import { crearPedido } from "../services/api.js";

export default function Checkout() {
  const { usuario } = useAuth();
  const conectado = useConectado();
  const {
    carrito,
    totalCarrito,
    vaciarCarrito,
    irACarrito,
    irACatalogo,
    irACuenta,
    irAPerfil,
  } = useStore();

  const [direccion, setDireccion] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (carrito.length === 0) {
    return (
      <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-10 text-center">
        <p className="text-lg font-medium text-stone-200">
          No tenés productos en el carrito para confirmar la compra.
        </p>
        <button
          type="button"
          onClick={irACatalogo}
          className="mt-5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
        >
          Volver al catálogo
        </button>
      </section>
    );
  }

  if (!usuario) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-stone-800 bg-stone-900/80 p-8 text-center space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          Paso previo requerido
        </span>
        <h1 className="text-2xl font-bold text-stone-100">
          Iniciá sesión para finalizar tu compra
        </h1>
        <p className="text-sm text-stone-400">
          Para guardar el pedido en PostgreSQL asociado a tu cuenta conforme a la
          Ley 24.240, ingresá o registrate primero.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={irACarrito}
            className="rounded-xl border border-stone-700 px-4 py-2.5 text-sm text-stone-300 hover:bg-stone-800 cursor-pointer"
          >
            ← Volver al carrito
          </button>
          <button
            type="button"
            onClick={irACuenta}
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
          >
            Iniciar sesión / Registrarse
          </button>
        </div>
      </section>
    );
  }

  const handleConfirmarCompra = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setEnviando(true);
    try {
      const itemsPayload = carrito.map(({ producto, cantidad }) => ({
        producto_id: producto.id,
        cantidad,
      }));

      await crearPedido({
        items: itemsPayload,
        direccion_entrega: `${direccion.trim()}, ${ciudad.trim()}`,
      });

      vaciarCarrito();
      irAPerfil();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo registrar el pedido en la base de datos.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between border-b border-stone-800 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Confirmación de Pedido
          </span>
          <h1 className="text-2xl font-bold text-stone-100">Checkout</h1>
        </div>
        <button
          type="button"
          onClick={irACarrito}
          className="text-sm font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
        >
          ← Volver al carrito
        </button>
      </div>

      <form
        onSubmit={handleConfirmarCompra}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        <div className="space-y-5 rounded-2xl border border-stone-800 bg-stone-900/80 p-6 lg:col-span-2">
          <div>
            <h2 className="text-lg font-semibold text-stone-100">
              Datos del comprador
            </h2>
            <p className="mt-1 text-sm text-stone-300">
              <strong>{usuario.nombre}</strong> ({usuario.email})
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-300">
                Dirección de entrega *
              </label>
              <input
                type="text"
                required
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Ej: Av. Santa Fe 2450, Piso 4"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-300">
                Localidad / Provincia *
              </label>
              <input
                type="text"
                required
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                placeholder="Ej: CABA, Buenos Aires"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-stone-800 pt-4">
            <h3 className="text-sm font-semibold text-stone-200">
              Productos incluidos ({carrito.length})
            </h3>
            {carrito.map(({ producto, cantidad }) => (
              <div
                key={producto.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-stone-800 bg-stone-950/60 p-3 text-sm"
              >
                <span className="text-stone-200">
                  {cantidad}x {producto.nombre}
                </span>
                <span className="font-semibold text-amber-300">
                  {formatARS(Number(producto.precio_final) * cantidad)}
                </span>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
          <h2 className="text-lg font-semibold text-stone-100">
            Total Final (IVA incluido)
          </h2>
          <p className="text-3xl font-bold text-amber-300">
            {formatARS(totalCarrito)}
          </p>
          <p className="text-xs leading-relaxed text-stone-400">
            Al confirmar la compra, el pedido y sus ítems se insertan en tiempo
            real en PostgreSQL (`pedidos` e `items_pedido`) y se descuenta el
            stock disponible.
          </p>
          {!conectado && (
            <p role="status" className="text-xs font-medium text-amber-300">
              Podés mirar el catálogo, pero para comprar necesitás internet.
            </p>
          )}
          <button
            type="submit"
            disabled={enviando || !conectado}
            className="w-full rounded-xl bg-amber-500 py-3 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-700 disabled:text-stone-400 transition-colors cursor-pointer"
          >
            {enviando ? "Procesando pedido..." : "Confirmar compra"}
          </button>
        </aside>
      </form>
    </section>
  );
}
