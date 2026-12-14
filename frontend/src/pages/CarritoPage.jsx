import { formatARS, useStore } from "../context/StoreContext.jsx";
import { useConectado } from "../hooks/useConectado.js";
import { resolverImagenUrl } from "../services/api.js";

export default function CarritoPage() {
  const conectado = useConectado();
  const {
    carrito,
    totalCarrito,
    actualizarCantidad,
    quitarDelCarrito,
    vaciarCarrito,
    irACatalogo,
    irACheckout,
    abrirArrepentimiento,
  } = useStore();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Resumen de compra
          </span>
          <h1 className="text-2xl font-bold text-stone-100">Tu Carrito</h1>
        </div>
        {carrito.length > 0 && (
          <button
            type="button"
            onClick={vaciarCarrito}
            className="rounded-xl border border-stone-700 px-3 py-2 text-xs text-stone-300 hover:bg-stone-800 cursor-pointer"
          >
            Vaciar carrito
          </button>
        )}
      </div>

      {carrito.length === 0 ? (
        <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-10 text-center">
          <p className="text-lg font-medium text-stone-200">
            Tu carrito está vacío.
          </p>
          <p className="mt-1 text-sm text-stone-400">
            Explorá nuestra selección de perfumes árabes para agregar fragancias.
          </p>
          <button
            type="button"
            onClick={irACatalogo}
            className="mt-5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
          >
            Ir al catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {carrito.map(({ producto, cantidad }) => (
              <div
                key={producto.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-800 bg-stone-900/80 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  {producto.imagen_url && (
                    <img
                      src={resolverImagenUrl(producto.imagen_url)}
                      alt={producto.nombre}
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-xl border border-stone-800 bg-white p-1 object-contain"
                    />
                  )}
                  <div>
                    <h2 className="font-semibold text-stone-100">
                      {producto.nombre}
                    </h2>
                    <p className="text-xs text-stone-400">
                      Precio unitario final: {formatARS(producto.precio_final)} ·
                      Garantía {producto.garantia_meses} meses
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-xl border border-stone-700 bg-stone-950">
                    <button
                      type="button"
                      onClick={() =>
                        actualizarCantidad(producto.id, cantidad - 1)
                      }
                      className="px-3 py-1.5 text-sm text-stone-300 hover:text-amber-300 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm font-medium text-stone-100">
                      {cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        actualizarCantidad(producto.id, cantidad + 1)
                      }
                      className="px-3 py-1.5 text-sm text-stone-300 hover:text-amber-300 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <p className="min-w-28 text-right font-semibold text-amber-300">
                    {formatARS(Number(producto.precio_final) * cantidad)}
                  </p>

                  <button
                    type="button"
                    onClick={() => quitarDelCarrito(producto.id)}
                    className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
            <h2 className="text-lg font-semibold text-stone-100">
              Total Final (IVA incluido)
            </h2>
            <p className="text-3xl font-bold text-amber-300">
              {formatARS(totalCarrito)}
            </p>
            <p className="text-xs leading-relaxed text-stone-400">
              Vista previa de checkout. Al confirmar un pedido real dispondrás de
              10 días corridos para ejercer tu derecho de revocación mediante el{" "}
              <button
                type="button"
                onClick={abrirArrepentimiento}
                className="underline text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                Botón de Arrepentimiento (Res. 424/2020)
              </button>
              .
            </p>
            {!conectado && (
              <p role="status" className="text-xs font-medium text-amber-300">
                Podés mirar el catálogo, pero para comprar necesitás internet.
              </p>
            )}
            <button
              type="button"
              disabled={!conectado}
              onClick={irACheckout}
              className="w-full rounded-xl bg-amber-500 py-3 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-700 disabled:text-stone-400 cursor-pointer"
            >
              Continuar compra
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
