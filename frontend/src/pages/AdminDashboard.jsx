import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatARS, useStore } from "../context/StoreContext.jsx";
import {
  actualizarProducto,
  cambiarEstadoPedido,
  cambiarRolUsuario,
  crearProducto,
  eliminarProducto,
  eliminarUsuario,
  getProductos,
  getTodosLosPedidos,
  getUsuarios,
} from "../services/api.js";

function formatearFecha(iso) {
  if (!iso) return "Sin accesos recientes";
  try {
    return new Date(iso).toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "medium",
    });
  } catch {
    return iso;
  }
}

const FORM_INICIAL = {
  nombre: "",
  precio_final: "",
  cuotas_cantidad: "6",
  cuotas_valor: "",
  garantia_meses: "6",
  stock: "10",
  imagen_url: "/perfumes/lattafa-khamrah.png",
};

export default function AdminDashboard() {
  const { usuario, isAdmin } = useAuth();
  const { irACatalogo, irAPerfil } = useStore();

  const [tab, setTab] = useState("perfumes");
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [okMsg, setOkMsg] = useState("");

  // Estado formulario crear / editar perfume
  const [editandoId, setEditandoId] = useState(null);
  const [formPerfume, setFormPerfume] = useState(FORM_INICIAL);
  const [guardandoPerfume, setGuardandoPerfume] = useState(false);

  const cargarTodo = useCallback(async () => {
    if (!usuario || !isAdmin) return;
    setCargando(true);
    setErrorMsg("");
    try {
      const [prodRes, pedRes, usrRes] = await Promise.all([
        getProductos({ skip: 0, limit: 100 }),
        getTodosLosPedidos(),
        getUsuarios(),
      ]);
      setProductos(prodRes?.items || []);
      setPedidos(Array.isArray(pedRes) ? pedRes : []);
      setUsuarios(Array.isArray(usrRes) ? usrRes : []);
    } catch (err) {
      setErrorMsg(err.message || "Error al sincronizar datos con PostgreSQL.");
    } finally {
      setCargando(false);
    }
  }, [usuario, isAdmin]);

  useEffect(() => {
    cargarTodo();
    window.addEventListener("pedido-actualizado", cargarTodo);
    return () => window.removeEventListener("pedido-actualizado", cargarTodo);
  }, [cargarTodo]);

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

  const handlePrecioOCuotasChange = (campo, valor) => {
    setFormPerfume((prev) => {
      const next = { ...prev, [campo]: valor };
      const precio = Number(next.precio_final);
      const cuotas = Number(next.cuotas_cantidad);
      if (precio > 0 && cuotas >= 1) {
        next.cuotas_valor = String(Math.round((precio / cuotas) * 100) / 100);
      }
      return next;
    });
  };

  const iniciarEdicionPerfume = (prod) => {
    setEditandoId(prod.id);
    setFormPerfume({
      nombre: prod.nombre,
      precio_final: String(prod.precio_final),
      cuotas_cantidad: String(prod.cuotas_cantidad),
      cuotas_valor: String(prod.cuotas_valor),
      garantia_meses: String(prod.garantia_meses),
      stock: String(prod.stock),
      imagen_url: prod.imagen_url || "",
    });
    setOkMsg("");
    setErrorMsg("");
  };

  const cancelarEdicionPerfume = () => {
    setEditandoId(null);
    setFormPerfume(FORM_INICIAL);
  };

  const handleGuardarPerfume = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setOkMsg("");
    setGuardandoPerfume(true);

    const payload = {
      nombre: formPerfume.nombre.trim(),
      precio_final: Number(formPerfume.precio_final),
      cuotas_cantidad: Number(formPerfume.cuotas_cantidad),
      cuotas_valor: Number(formPerfume.cuotas_valor),
      garantia_meses: Number(formPerfume.garantia_meses),
      stock: Number(formPerfume.stock),
      imagen_url: formPerfume.imagen_url.trim() || null,
    };

    try {
      if (editandoId) {
        const actualizado = await actualizarProducto(editandoId, payload);
        setProductos((prev) =>
          prev.map((p) => (p.id === editandoId ? actualizado : p))
        );
        setOkMsg(`Perfume #${editandoId} actualizado en PostgreSQL.`);
      } else {
        const creado = await crearProducto(payload);
        setProductos((prev) => [...prev, creado]);
        setOkMsg(`Perfume "${creado.nombre}" creado en PostgreSQL (#${creado.id}).`);
      }
      cancelarEdicionPerfume();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo guardar el perfume.");
    } finally {
      setGuardandoPerfume(false);
    }
  };

  const handleEliminarPerfume = async (prod) => {
    setErrorMsg("");
    setOkMsg("");
    try {
      await eliminarProducto(prod.id);
      setProductos((prev) => prev.filter((p) => p.id !== prod.id));
      setOkMsg(`Perfume "${prod.nombre}" eliminado de PostgreSQL.`);
      window.dispatchEvent(new Event("pedido-actualizado"));
    } catch (err) {
      setErrorMsg(err.message || "No se pudo eliminar el perfume.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleEstadoPedido = async (pedidoId, nuevoEstado) => {
    setErrorMsg("");
    setOkMsg("");
    try {
      const actualizado = await cambiarEstadoPedido(pedidoId, nuevoEstado);
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? actualizado : p))
      );
      setOkMsg(`Pedido #${pedidoId} actualizado a "${nuevoEstado}" en PostgreSQL.`);
    } catch (err) {
      setErrorMsg(err.message || "No se pudo actualizar el estado del pedido.");
    }
  };

  const handleToggleRol = async (u) => {
    setErrorMsg("");
    setOkMsg("");
    const nuevoRol = u.rol === "admin" ? "customer" : "admin";
    try {
      const actualizado = await cambiarRolUsuario(u.id, nuevoRol);
      setUsuarios((prev) =>
        prev.map((item) => (item.id === u.id ? actualizado : item))
      );
      setOkMsg(`Rol de ${u.email} cambiado a "${nuevoRol}" en PostgreSQL.`);
    } catch (err) {
      setErrorMsg(err.message || "No se pudo cambiar el rol.");
    }
  };

  const handleBorrarUsuario = async (u) => {
    setErrorMsg("");
    setOkMsg("");
    try {
      await eliminarUsuario(u.id);
      setUsuarios((prev) => prev.filter((item) => item.id !== u.id));
      setOkMsg(`Usuario ${u.email} eliminado de PostgreSQL.`);
    } catch (err) {
      setErrorMsg(err.message || "No se pudo eliminar el usuario.");
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Sincronización en vivo con PostgreSQL (pgAdmin 4)
          </span>
          <h1 className="text-2xl font-bold text-stone-100">
            Panel de Administración
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={cargarTodo}
            className="rounded-xl border border-stone-700 px-3.5 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
          >
            Refrescar desde PostgreSQL
          </button>
          <button
            type="button"
            onClick={irAPerfil}
            className="rounded-xl border border-stone-700 px-3.5 py-2 text-xs text-stone-300 hover:bg-stone-800 cursor-pointer"
          >
            Mi perfil
          </button>
        </div>
      </div>

      {/* Navegación por pestañas */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("perfumes")}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "perfumes"
              ? "bg-amber-500 text-stone-950"
              : "border border-stone-800 bg-stone-900 text-stone-300 hover:text-amber-300"
          }`}
        >
          Perfumes ({productos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("pedidos")}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "pedidos"
              ? "bg-amber-500 text-stone-950"
              : "border border-stone-800 bg-stone-900 text-stone-300 hover:text-amber-300"
          }`}
        >
          Pedidos / Compras ({pedidos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("usuarios")}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "usuarios"
              ? "bg-amber-500 text-stone-950"
              : "border border-stone-800 bg-stone-900 text-stone-300 hover:text-amber-300"
          }`}
        >
          Usuarios ({usuarios.length})
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}
      {okMsg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3.5 text-xs text-emerald-200">
          {okMsg}
        </div>
      )}

      {cargando ? (
        <div className="h-48 animate-pulse rounded-2xl border border-stone-800 bg-stone-900/60" />
      ) : (
        <>
          {/* TAB 1: CRUD COMPLETO DE PERFUMES EN POSTGRESQL */}
          {tab === "perfumes" && (
            <div className="space-y-6">
              <form
                onSubmit={handleGuardarPerfume}
                className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900/80 p-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-stone-100">
                    {editandoId
                      ? `Editando perfume #${editandoId}`
                      : "Agregar nuevo perfume al catálogo"}
                  </h2>
                  {editandoId && (
                    <button
                      type="button"
                      onClick={cancelarEdicionPerfume}
                      className="text-xs text-stone-400 underline hover:text-stone-200 cursor-pointer"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-stone-400">
                      Nombre del perfume *
                    </label>
                    <input
                      type="text"
                      required
                      value={formPerfume.nombre}
                      onChange={(e) =>
                        setFormPerfume((p) => ({ ...p, nombre: e.target.value }))
                      }
                      placeholder="Ej: Lattafa Khamrah Qahwa EDP 100ml"
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-stone-400">
                      Precio final ARS *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={formPerfume.precio_final}
                      onChange={(e) =>
                        handlePrecioOCuotasChange("precio_final", e.target.value)
                      }
                      placeholder="95000"
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-stone-400">
                      Stock disponible *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formPerfume.stock}
                      onChange={(e) =>
                        setFormPerfume((p) => ({ ...p, stock: e.target.value }))
                      }
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-stone-400">
                      Cantidad de cuotas *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="24"
                      value={formPerfume.cuotas_cantidad}
                      onChange={(e) =>
                        handlePrecioOCuotasChange(
                          "cuotas_cantidad",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-stone-400">
                      Valor por cuota ARS *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={formPerfume.cuotas_valor}
                      onChange={(e) =>
                        setFormPerfume((p) => ({
                          ...p,
                          cuotas_valor: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-stone-400">
                      Garantía (meses) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="60"
                      value={formPerfume.garantia_meses}
                      onChange={(e) =>
                        setFormPerfume((p) => ({
                          ...p,
                          garantia_meses: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-stone-400">
                      URL o ruta de imagen
                    </label>
                    <input
                      type="text"
                      value={formPerfume.imagen_url}
                      onChange={(e) =>
                        setFormPerfume((p) => ({
                          ...p,
                          imagen_url: e.target.value,
                        }))
                      }
                      placeholder="/perfumes/lattafa-khamrah.png o https://..."
                      className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={guardandoPerfume}
                  className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
                >
                  {guardandoPerfume
                    ? "Guardando en PostgreSQL..."
                    : editandoId
                    ? "Guardar cambios en PostgreSQL"
                    : "Crear perfume en PostgreSQL"}
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-stone-800 bg-stone-900/80">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-800 bg-stone-950/60 text-xs uppercase text-stone-400">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Perfume</th>
                      <th className="px-4 py-3">Precio Final</th>
                      <th className="px-4 py-3">Cuotas</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800">
                    {productos.map((prod) => (
                      <tr key={prod.id} className="text-stone-200">
                        <td className="px-4 py-3 font-mono text-xs text-stone-400">
                          #{prod.id}
                        </td>
                        <td className="px-4 py-3 font-medium">{prod.nombre}</td>
                        <td className="px-4 py-3 text-amber-300 font-semibold">
                          {formatARS(prod.precio_final)}
                        </td>
                        <td className="px-4 py-3 text-xs text-stone-300">
                          {prod.cuotas_cantidad}x {formatARS(prod.cuotas_valor)}
                        </td>
                        <td className="px-4 py-3">{prod.stock} u.</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => iniciarEdicionPerfume(prod)}
                            className="rounded-lg border border-amber-500/40 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminarPerfume(prod)}
                            className="rounded-lg border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: GESTIÓN DE PEDIDOS EN POSTGRESQL */}
          {tab === "pedidos" && (
            <div className="space-y-4">
              {pedidos.length === 0 ? (
                <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 text-sm text-stone-400">
                  Aún no hay pedidos registrados en la tabla `pedidos` de
                  PostgreSQL.
                </div>
              ) : (
                pedidos.map((pedido) => {
                  const entregado = pedido.estado === "Entregado";
                  const cancelado = pedido.estado.startsWith("Cancelado");
                  return (
                    <article
                      key={pedido.id}
                      className="rounded-2xl border border-stone-800 bg-stone-900/80 p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-3">
                        <div>
                          <p className="text-xs text-stone-400">
                            Pedido <span className="font-mono">#{pedido.id}</span>{" "}
                            · {formatearFecha(pedido.fecha)}
                          </p>
                          <p className="mt-0.5 text-sm text-stone-200">
                            Cliente: <strong>{pedido.usuario?.nombre}</strong> (
                            {pedido.usuario?.email})
                          </p>
                          {pedido.direccion_entrega && (
                            <p className="text-xs text-stone-400">
                              Dirección: {pedido.direccion_entrega}
                            </p>
                          )}
                          <p className="mt-1 text-lg font-bold text-amber-300">
                            Total: {formatARS(pedido.total)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              entregado
                                ? "border border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                                : cancelado
                                ? "border border-rose-500/40 bg-rose-950/40 text-rose-300"
                                : "border border-amber-500/40 bg-amber-950/40 text-amber-300"
                            }`}
                          >
                            {pedido.estado}
                          </span>

                          {!entregado && !cancelado && (
                            <button
                              type="button"
                              onClick={() =>
                                handleEstadoPedido(pedido.id, "Entregado")
                              }
                              className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-stone-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                            >
                              Marcar como Entregado
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5 text-sm">
                        {pedido.items.map((item) => (
                          <div
                            key={item.id}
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
                })
              )}
            </div>
          )}

          {/* TAB 3: GESTIÓN DE USUARIOS EN POSTGRESQL */}
          {tab === "usuarios" && (
            <div className="overflow-x-auto rounded-2xl border border-stone-800 bg-stone-900/80">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-800 bg-stone-950/60 text-xs uppercase text-stone-400">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Último Acceso</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {usuarios.map((u) => (
                    <tr key={u.id} className="text-stone-200">
                      <td className="px-4 py-3 font-mono text-xs text-stone-400">
                        #{u.id}
                      </td>
                      <td className="px-4 py-3 font-medium">{u.nombre}</td>
                      <td className="px-4 py-3 text-stone-300">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.rol === "admin"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-stone-800 text-stone-300"
                          }`}
                        >
                          {u.rol}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-400">
                        {formatearFecha(u.ultimo_acceso)}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        {u.id !== usuario.id && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleRol(u)}
                              className="rounded-lg border border-amber-500/40 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                            >
                              {u.rol === "admin"
                                ? "Pasar a Cliente"
                                : "Hacer Admin"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBorrarUsuario(u)}
                              className="rounded-lg border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
