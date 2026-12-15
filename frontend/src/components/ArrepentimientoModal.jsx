import { useState } from "react";
import { useStore } from "../context/StoreContext.jsx";
import { solicitarArrepentimiento } from "../services/api.js";

export default function ArrepentimientoModal({ abierto }) {
  let storeCtx = null;
  try {
    storeCtx = useStore();
  } catch {
    storeCtx = null;
  }

  const estaAbierto =
    typeof abierto === "boolean"
      ? abierto
      : Boolean(storeCtx?.mostrarArrepentimiento);

  const [numeroPedido, setNumeroPedido] = useState("");
  const [email, setEmail] = useState("");
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [resultado, setResultado] = useState(null);

  if (!estaAbierto) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const idNum = Number(String(numeroPedido).replace(/[^0-9]/g, ""));
    if (!idNum) {
      setErrorMsg("Ingresá un número de pedido válido.");
      return;
    }

    setEnviando(true);
    try {
      const resp = await solicitarArrepentimiento(idNum, {
        email: email.trim(),
        motivo,
      });
      setResultado(resp);
      window.dispatchEvent(new Event("pedido-actualizado"));
    } catch (err) {
      setErrorMsg(
        err.message || "No se pudo procesar la solicitud de arrepentimiento."
      );
    } finally {
      setEnviando(false);
    }
  };

  const handleResetAndClose = () => {
    setResultado(null);
    setErrorMsg("");
    setNumeroPedido("");
    setEmail("");
    setMotivo("");
    storeCtx?.cerrarArrepentimiento();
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

        {resultado ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-sm text-emerald-200"
            >
              <p className="font-semibold">
                Código de trámite: <span className="font-mono">{resultado.codigo}</span>
              </p>
              <p className="mt-1 text-emerald-300/90">{resultado.mensaje}</p>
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
              <strong>10 días corridos</strong> contados desde la entrega del
              producto o la celebración del contrato, sin gastos adicionales.
            </p>

            <div>
              <label
                htmlFor="arrepentimiento-pedido"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Número de pedido *
              </label>
              <input
                id="arrepentimiento-pedido"
                type="text"
                required
                value={numeroPedido}
                onChange={(e) => setNumeroPedido(e.target.value)}
                placeholder="Ej: 1"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="arrepentimiento-email"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Email de compra *
              </label>
              <input
                id="arrepentimiento-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sofia.martinez@correo.com.ar"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="arrepentimiento-motivo"
                className="mb-1 block text-xs font-medium text-stone-300"
              >
                Motivo (opcional)
              </label>
              <textarea
                id="arrepentimiento-motivo"
                rows={2}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="No es necesario justificar el motivo según la normativa vigente."
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {enviando
                ? "Procesando revocación..."
                : "Confirmar solicitud de arrepentimiento"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
