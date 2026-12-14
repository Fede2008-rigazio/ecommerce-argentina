import { useRegisterSW } from "virtual:pwa-register/react";

export default function ActualizacionDisponible() {
  const {
    needRefresh: [hayNueva, setHayNueva],
    updateServiceWorker,
  } = useRegisterSW();

  if (!hayNueva) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 z-50 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-500/40 bg-stone-900 px-4 py-3 text-sm text-stone-100 shadow-2xl"
    >
      <span>Hay una versión nueva de la tienda.</span>
      <button
        type="button"
        onClick={() => updateServiceWorker(true)}
        className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
      >
        Actualizar
      </button>
      <button
        type="button"
        onClick={() => setHayNueva(false)}
        className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs text-stone-300 hover:bg-stone-800 cursor-pointer"
      >
        Más tarde
      </button>
    </div>
  );
}
