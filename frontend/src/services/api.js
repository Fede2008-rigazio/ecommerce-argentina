const rawApiUrl = import.meta.env.VITE_API_URL;
const API_URL = rawApiUrl ? String(rawApiUrl).trim().replace(/\/+$/, "") : "";

export function resolverImagenUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/demo/") || url.startsWith("/static/")) {
    return API_URL ? `${API_URL}${url}` : url;
  }
  return url;
}

const TOKEN_STORAGE_KEY = "oud_access_token";

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Cliente HTTP centralizado conectado a FastAPI + PostgreSQL.
 */
async function apiFetch(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error("La variable de entorno VITE_API_URL no está configurada.");
  }

  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const normalizedEndpoint = `/${String(endpoint).replace(/^\/+/, "")}`;
  const response = await fetch(`${API_URL}${normalizedEndpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Error ${response.status}: No se pudo completar la solicitud.`;
    try {
      const errorData = await response.json();
      if (errorData?.detail) {
        errorMessage =
          typeof errorData.detail === "string"
            ? errorData.detail
            : JSON.stringify(errorData.detail);
      }
    } catch {
      // Mantiene mensaje por defecto si la respuesta no es JSON
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// --- Productos (PostgreSQL: tabla productos) ---
export function getProductos({ skip = 0, limit = 6, nombre = "", precioMax = "" } = {}) {
  const params = new URLSearchParams();
  params.set("skip", String(skip));
  params.set("limit", String(limit));

  if (nombre.trim()) {
    params.set("nombre", nombre.trim());
  }

  if (precioMax !== "" && Number(precioMax) > 0) {
    params.set("precio_max", String(precioMax));
  }

  return apiFetch(`/productos?${params.toString()}`);
}

export function getProductoById(id) {
  return apiFetch(`/productos/${id}`);
}

export function crearProducto(payload) {
  return apiFetch("/productos", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function actualizarProducto(id, payload) {
  return apiFetch(`/productos/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function eliminarProducto(id) {
  return apiFetch(`/productos/${id}`, {
    method: "DELETE",
  });
}

// --- Usuarios / Autenticación (PostgreSQL: tabla usuarios) ---
export function loginUsuario({ email, password }) {
  return apiFetch("/usuarios/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function registrarUsuario({
  nombre,
  email,
  password,
  acepta_datos_personales = true,
}) {
  return apiFetch("/usuarios/registro", {
    method: "POST",
    body: JSON.stringify({ nombre, email, password, acepta_datos_personales }),
  });
}

export function getMiPerfil() {
  return apiFetch("/usuarios/me");
}

export function getUsuarios() {
  return apiFetch("/usuarios");
}

export function cambiarRolUsuario(usuarioId, rol) {
  return apiFetch(`/usuarios/${usuarioId}/rol`, {
    method: "PATCH",
    body: JSON.stringify({ rol }),
  });
}

export function eliminarUsuario(usuarioId) {
  return apiFetch(`/usuarios/${usuarioId}`, {
    method: "DELETE",
  });
}

// --- Pedidos / Compras (PostgreSQL: tablas pedidos e items_pedido) ---
export function crearPedido({ items, direccion_entrega }) {
  return apiFetch("/pedidos", {
    method: "POST",
    body: JSON.stringify({ items, direccion_entrega }),
  });
}

export function getMisPedidos() {
  return apiFetch("/pedidos/mios");
}

export function getTodosLosPedidos() {
  return apiFetch("/pedidos");
}

export function cambiarEstadoPedido(pedidoId, estado) {
  return apiFetch(`/pedidos/${pedidoId}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ estado }),
  });
}

export async function solicitarArrepentimiento(pedidoId, { email, motivo }) {
  if (!API_URL) {
    throw new Error("La variable de entorno VITE_API_URL no está configurada.");
  }

  // Solicitud pública sin header Authorization (Res. 424/2020)
  const response = await fetch(`${API_URL}/arrepentimiento`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pedido_id: Number(pedidoId),
      email,
      motivo: motivo || undefined,
    }),
  });

  if (!response.ok) {
    let errorMessage = `Error ${response.status}: No se pudo completar la solicitud.`;
    try {
      const errorData = await response.json();
      if (errorData?.detail) {
        errorMessage =
          typeof errorData.detail === "string"
            ? errorData.detail
            : JSON.stringify(errorData.detail);
      }
    } catch {
      // Mantiene mensaje por defecto
    }
    throw new Error(errorMessage);
  }

  return response.json();
}
