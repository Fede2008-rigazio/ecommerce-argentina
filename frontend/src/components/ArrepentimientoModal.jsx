import { useState } from "react";
import { useStore } from "../context/StoreContext.jsx";

export default function ArrepentimientoModal() {
  const { mostrarArrepentimiento, cerrarArrepentimiento } = useStore();
  const [numeroPedido, setNumeroPedido] = useState("");
  const [email, setEmail] = useState("");
  const [motivo, setMotivo] = useState("");
  const [solicitudEnviada, setSolicitudEnviada] = useState(false);

  if (!mostrarArrepentimiento) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSolicitudEnviada(true);
  };

  const handleResetAndClose = () => {
    setSolicitudEnviada(false);
    setNumeroPedido("");
    setEmail("");
    setMotivo("");
    cerrarArrepentimiento();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-arrepentimiento"
    >
      <div className="w-full max-w-lg rounded-2xl border border-stone-700 bg-stone-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">
              Resolución 424/2020 · Art. 34 Ley 24.240
            </span>
            <h2
              id="titulo-arrepentimiento"
              className="mt-1 text-xl font-semibold text-stone-100"
            >
              Botón de Arrepentimiento
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="rounded-lg border border-stone-700 px-2.5 py-1 text-xs text-stone-300 hover:bg-stone-800 cursor-pointer"
          >
            Cerrar
          </button>
        </div>

        {solicitudEnviada ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-sm text-emerald-200">
              <p className="font-semibold">Solicitud registrada en vista previa</p>
              <p className="mt-1 text-emerald-300/90">
                Pedido <span className="font-mono">#{numeroPedido}</span> ({email}).
                De acuerdo con la Res. 424/2020, el comercio debe informarte el código
                de identificación de tu trámite dentro de las 24 horas hábiles.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <p className="text-xs leading-relaxed text-stone-300">
              Tenés derecho a revocar tu compra dentro de los{" "}
              <strong>10 días corridos</strong> contados desde la entrega del producto
              o la celebración del contrato, sin responsabilidad ni gastos adicionales.
            </p>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-300">
                Número de pedido *
              </label>
              <input
                type="text"
                required
                value={numeroPedido}
                onChange={(e) => setNumeroPedido(e.target.value)}
                placeholder="Ej: 1042"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-300">
                Email de compra *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cliente@correo.com"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-300">
                Motivo (opcional)
              </label>
              <textarea
                rows={2}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="No es necesario justificar el motivo según la normativa vigente."
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
            >
              Confirmar solicitud de arrepentimiento
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
