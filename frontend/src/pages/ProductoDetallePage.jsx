import { useEffect, useState } from "react";
import { formatARS, useStore } from "../context/StoreContext.jsx";
import { getProductoById, resolverImagenUrl } from "../services/api.js";

export default function ProductoDetallePage() {
  const { productoSeleccionadoId, irACatalogo, agregarAlCarrito, irACarrito } =
    useStore();

  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!productoSeleccionadoId) return;

    let activo = true;
    setIsLoading(true);
    setError(null);

    getProductoById(productoSeleccionadoId)
      .then((data) => {
        if (activo) {
          setProducto(data);
          setCantidad(1);
        }
      })
      .catch((err) => {
        if (activo) {
          setError(err.message || "No se pudo obtener la ficha del perfume.");
        }
      })
      .finally(() => {
        if (activo) setIsLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [productoSeleccionadoId]);

  if (isLoading) {
    return (
      <div className="h-80 animate-pulse rounded-2xl border border-stone-800 bg-stone-900/60 p-8" />
    );
  }

  if (error || !producto) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-8 text-center">
        <p className="font-semibold text-rose-200">
          {error || "Producto no disponible."}
        </p>
        <button
          type="button"
          onClick={irACatalogo}
          className="mt-4 rounded-xl border border-stone-700 px-4 py-2 text-sm text-stone-200 hover:bg-stone-800 cursor-pointer"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  const sinStock = producto.stock <= 0;

  return (
    <section className="space-y-6">
      <button
        type="button"
        onClick={irACatalogo}
        className="text-sm font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
      >
        ← Volver al catálogo
      </button>

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-stone-800 bg-stone-900/80 p-6 md:grid-cols-2 md:p-8">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-800 bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950/30 p-6 text-center">
          {producto.imagen_url && (
            <div className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-xl border border-stone-800 bg-white p-4">
              <img
                src={resolverImagenUrl(producto.imagen_url)}
                alt={producto.nombre}
                width={400}
                height={400}
                className="h-full w-full object-contain"
              />
            </div>
          )}
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-amber-400">
              Ficha Técnica Oficial
            </span>
            <h1 className="mt-2 text-2xl font-bold text-stone-100 md:text-3xl">
              {producto.nombre}
            </h1>
            <p className="mt-2 text-sm text-stone-400">
              Presentación original sellada de origen. Importación directa con
              control aduanero y estampilla fiscal en Argentina.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4">
              <p className="text-xs uppercase tracking-wider text-stone-400">
                Precio final (IVA incluido · Ley 24.240)
              </p>
              <p className="mt-1 text-3xl font-bold text-amber-300">
                {formatARS(producto.precio_final)}
              </p>
              <p className="mt-2 text-sm text-stone-200">
                Financiación:{" "}
                <strong className="text-amber-200">
                  {producto.cuotas_cantidad} cuotas sin interés
                </strong>{" "}
                de {formatARS(producto.cuotas_valor)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-3">
                <span className="block text-xs text-stone-400">
                  Garantía legal
                </span>
                <span className="font-semibold text-stone-100">
                  {producto.garantia_meses} meses
                </span>
              </div>
              <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-3">
                <span className="block text-xs text-stone-400">
                  Disponibilidad
                </span>
                <span
                  className={`font-semibold ${
                    sinStock ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {sinStock ? "Sin stock" : `${producto.stock} unidades`}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-stone-800 pt-5">
            {!sinStock && (
              <div className="flex items-center gap-3">
                <label
                  htmlFor="cantidad-detalle"
                  className="text-sm text-stone-300"
                >
                  Cantidad:
                </label>
                <input
                  id="cantidad-detalle"
                  type="number"
                  min={1}
                  max={producto.stock}
                  value={cantidad}
                  onChange={(e) =>
                    setCantidad(
                      Math.max(1, Math.min(Number(e.target.value) || 1, producto.stock))
                    )
                  }
                  className="w-20 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-center text-sm text-stone-100"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={sinStock}
                onClick={() => {
                  agregarAlCarrito(producto, cantidad);
                  irACarrito();
                }}
                className="flex-1 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-700 disabled:text-stone-400 cursor-pointer"
              >
                {sinStock ? "Producto sin stock" : "Agregar al carrito"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
