import { useCallback, useEffect, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";
import { getProductos } from "../services/api.js";

const PAGE_SIZE = 6;

export default function CatalogoPage() {
  const [productos, setProductos] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lento, setLento] = useState(false);
  const [error, setError] = useState(null);

  const [skip, setSkip] = useState(0);
  const [nombreInput, setNombreInput] = useState("");
  const [precioMaxInput, setPrecioMaxInput] = useState("");
  const [filtrosActivos, setFiltrosActivos] = useState({
    nombre: "",
    precioMax: "",
  });

  const cargarCatalogo = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getProductos({
        skip,
        limit: PAGE_SIZE,
        nombre: filtrosActivos.nombre,
        precioMax: filtrosActivos.precioMax,
      });
      setProductos(data.items || []);
      setTotal(data.total ?? 0);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los perfumes.");
      setProductos([]);
    } finally {
      setIsLoading(false);
    }
  }, [skip, filtrosActivos]);

  useEffect(() => {
    cargarCatalogo();
    window.addEventListener("pedido-actualizado", cargarCatalogo);
    return () =>
      window.removeEventListener("pedido-actualizado", cargarCatalogo);
  }, [cargarCatalogo]);

  useEffect(() => {
    if (!isLoading) {
      setLento(false);
      return;
    }
    const timer = setTimeout(() => setLento(true), 5000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const handleBuscar = (e) => {
    e.preventDefault();
    setSkip(0);
    setFiltrosActivos({
      nombre: nombreInput,
      precioMax: precioMaxInput,
    });
  };

  const handleLimpiarFiltros = () => {
    setNombreInput("");
    setPrecioMaxInput("");
    setSkip(0);
    setFiltrosActivos({ nombre: "", precioMax: "" });
  };

  const paginaActual = Math.floor(skip / PAGE_SIZE) + 1;
  const totalPaginas = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const tieneAnterior = skip > 0;
  const tieneSiguiente = skip + PAGE_SIZE < total;

  return (
    <section className="space-y-8">
      <div className="rounded-2xl border border-stone-800 bg-gradient-to-br from-stone-900 via-stone-950 to-amber-950/20 p-6 md:p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
          Colección Oficial · Envíos a todo el país
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-100 md:text-4xl">
          Perfumes Árabes Originales
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-300">
          Fragancias importadas de Dubái con trazabilidad garantizada. Todos los
          precios exhibidos son finales con IVA incluido conforme a la Ley
          24.240 de Defensa del Consumidor.
        </p>

        <form
          onSubmit={handleBuscar}
          className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12"
        >
          <div className="md:col-span-6">
            <label htmlFor="buscador-nombre" className="sr-only">
              Buscar perfume por nombre
            </label>
            <input
              id="buscador-nombre"
              type="text"
              value={nombreInput}
              onChange={(e) => setNombreInput(e.target.value)}
              placeholder="Buscar perfume (ej: Khamrah, Oud, Asad, Armaf...)"
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="filtro-precio" className="sr-only">
              Precio máximo en ARS
            </label>
            <input
              id="filtro-precio"
              type="number"
              min="1"
              step="100"
              value={precioMaxInput}
              onChange={(e) => setPrecioMaxInput(e.target.value)}
              placeholder="Precio máx. (ARS)"
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 md:col-span-3">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 transition-colors cursor-pointer"
            >
              Buscar
            </button>
            {(filtrosActivos.nombre || filtrosActivos.precioMax) && (
              <button
                type="button"
                onClick={handleLimpiarFiltros}
                className="rounded-xl border border-stone-700 px-3 py-2.5 text-xs font-medium text-stone-300 hover:bg-stone-800 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </form>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <p role="status" className="text-center text-sm text-amber-300">
            {lento
              ? "Despertando el servidor, la primera visita puede tardar un minuto..."
              : "Cargando productos..."}
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-stone-800 bg-stone-900/60 p-5"
              />
            ))}
          </div>
        </div>
      )}

      {!isLoading && error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-6 text-center">
          <p className="font-semibold text-rose-200">
            No pudimos conectar con el catálogo
          </p>
          <p className="mt-1 text-sm text-rose-300/90">{error}</p>
          <button
            type="button"
            onClick={cargarCatalogo}
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !error && productos.length === 0 && (
        <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-10 text-center">
          <p className="text-lg font-medium text-stone-200">
            No se encontraron perfumes con los criterios aplicados.
          </p>
          <p className="mt-1 text-sm text-stone-400">
            Probá quitando filtros o verificá que la base PostgreSQL tenga
            productos cargados.
          </p>
        </div>
      )}

      {!isLoading && !error && productos.length > 0 && (
        <>
          <div className="flex items-center justify-between text-xs text-stone-400">
            <span>
              Mostrando {productos.length} de {total} fragancias disponibles
            </span>
            <span>
              Página {paginaActual} de {totalPaginas}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {productos.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-stone-800 pt-6">
            <button
              type="button"
              disabled={!tieneAnterior}
              onClick={() => setSkip((prev) => Math.max(0, prev - PAGE_SIZE))}
              className="rounded-xl border border-stone-700 px-4 py-2 text-sm font-medium text-stone-200 hover:border-amber-400 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              ← Anterior
            </button>

            <span className="text-sm text-stone-400">
              Página <strong className="text-stone-100">{paginaActual}</strong>{" "}
              / {totalPaginas}
            </span>

            <button
              type="button"
              disabled={!tieneSiguiente}
              onClick={() => setSkip((prev) => prev + PAGE_SIZE)}
              className="rounded-xl border border-stone-700 px-4 py-2 text-sm font-medium text-stone-200 hover:border-amber-400 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              Siguiente →
            </button>
          </div>
        </>
      )}
    </section>
  );
}
