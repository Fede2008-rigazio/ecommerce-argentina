import { formatARS, useStore } from "../context/StoreContext.jsx";
import { resolverImagenUrl } from "../services/api.js";

export default function ProductCard({ producto }) {
  const { irAProducto, agregarAlCarrito } = useStore();
  const sinStock = producto.stock <= 0;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/80 shadow-lg transition-all hover:border-amber-500/40">
      <div>
        <button
          type="button"
          onClick={() => irAProducto(producto.id)}
          className="relative block aspect-square w-full overflow-hidden bg-white p-4 cursor-pointer"
        >
          {producto.imagen_url ? (
            <img
              src={resolverImagenUrl(producto.imagen_url)}
              alt={producto.nombre}
              width={400}
              height={400}
              loading="lazy"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-stone-500">
              Sin imagen
            </div>
          )}

          <span className="absolute top-3 left-3 rounded-full border border-amber-500/40 bg-stone-950/80 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-amber-300 backdrop-blur">
            Fragancia Importada
          </span>
          <span
            className={`absolute top-3 right-3 rounded-full bg-stone-950/80 px-2.5 py-0.5 text-xs font-medium backdrop-blur ${
              sinStock ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {sinStock ? "Sin stock" : `Stock: ${producto.stock} u.`}
          </span>
        </button>

        <div className="p-5 pb-0">
          <h3 className="text-lg font-semibold leading-snug text-stone-100">
            {producto.nombre}
          </h3>

          {/* Datos obligatorios Ley 24.240: precio final, cuotas y garantía */}
          <div className="mt-4 space-y-2 rounded-xl border border-stone-800 bg-stone-950/70 p-3.5">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-stone-400">
                Precio final (IVA incluido)
              </p>
              <p className="text-2xl font-bold text-amber-300">
                {formatARS(producto.precio_final)}
              </p>
            </div>

            <p className="text-sm text-stone-200">
              <span className="font-semibold text-amber-200">
                {producto.cuotas_cantidad} cuotas sin interés
              </span>{" "}
              de {formatARS(producto.cuotas_valor)}
            </p>

            <p className="text-xs text-stone-400">
              Garantía legal de autenticidad:{" "}
              <span className="font-medium text-stone-200">
                {producto.garantia_meses}{" "}
                {producto.garantia_meses === 1 ? "mes" : "meses"}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex gap-2 p-5 pt-0">
        <button
          type="button"
          onClick={() => irAProducto(producto.id)}
          className="flex-1 rounded-xl border border-stone-700 px-3 py-2.5 text-sm font-medium text-stone-200 hover:border-amber-400 hover:text-amber-200 transition-colors cursor-pointer"
        >
          Ver ficha
        </button>
        <button
          type="button"
          disabled={sinStock}
          onClick={() => agregarAlCarrito(producto, 1)}
          className="flex-1 rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-700 disabled:text-stone-400 transition-colors cursor-pointer"
        >
          {sinStock ? "Agotado" : "Agregar"}
        </button>
      </div>
    </article>
  );
}
