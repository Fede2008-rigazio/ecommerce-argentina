import { useStore } from "../context/StoreContext.jsx";

export default function Footer() {
  const { abrirArrepentimiento } = useStore();

  return (
    <footer className="mt-16 border-t border-stone-800 bg-stone-950 py-8 text-xs text-stone-400">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <p className="font-semibold text-stone-200">
            Oud Al Sur — Cumplimiento Normativo E-Commerce Argentina
          </p>
          <p>
            Ley 24.240 (Defensa del Consumidor): precios finales con IVA, cuotas y
            garantía legal exhibidos de forma clara y verificable.
          </p>
          <p>
            Ley 25.326 (Protección de Datos Personales): el titular de los datos
            personales tiene derecho a ejercer acceso, rectificación y supresión
            ante la AAIP.
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={abrirArrepentimiento}
            className="rounded-xl border border-rose-500/50 bg-rose-950/40 px-4 py-2.5 font-semibold text-rose-200 hover:bg-rose-900/50 transition-colors cursor-pointer"
          >
            Botón de Arrepentimiento (Res. 424/2020)
          </button>
        </div>
      </div>
    </footer>
  );
}
