const rawApiUrl = import.meta.env.VITE_API_URL;
const API_URL = rawApiUrl ? String(rawApiUrl).trim().replace(/\/+$/, "") : "";

/**
 * Cliente HTTP centralizado para comunicarse con la API FastAPI.
 * Captura errores HTTP cuando response.ok es false y propaga el detalle del servidor.
 */
async function apiFetch(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error(
      "La variable de entorno VITE_API_URL no está configurada."
    );
  }
  const url = `${API_URL}${endpoint}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);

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
      // Si el cuerpo no es JSON válido, mantenemos el mensaje por código HTTP.
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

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
