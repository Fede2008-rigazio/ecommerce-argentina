const KEYS = {
  USUARIOS: "oud_al_sur_usuarios",
  ACCESOS: "oud_al_sur_accesos",
  PEDIDOS: "oud_al_sur_pedidos",
  SESION: "oud_al_sur_sesion_actual",
};

const USUARIOS_SEMILLA = [
  {
    id: 1,
    nombre: "Administrador Oud Al Sur",
    email: "admin@oudalsur.com.ar",
    password: "Admin1234!",
    rol: "admin",
  },
  {
    id: 2,
    nombre: "Sofía Martínez",
    email: "sofia.martinez@correo.com.ar",
    password: "Cliente1234!",
    rol: "customer",
  },
  {
    id: 3,
    nombre: "Mateo Gómez",
    email: "mateo.gomez@correo.com.ar",
    password: "Cliente1234!",
    rol: "customer",
  },
];

function leerJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function guardarJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function obtenerUsuariosRegistrados() {
  const guardados = leerJSON(KEYS.USUARIOS, null);
  if (!Array.isArray(guardados) || guardados.length === 0) {
    guardarJSON(KEYS.USUARIOS, USUARIOS_SEMILLA);
    return USUARIOS_SEMILLA;
  }
  return guardados;
}

export function registrarNuevoUsuario({ nombre, email, password, rol = "customer" }) {
  const usuarios = obtenerUsuariosRegistrados();
  const emailNormalizado = email.trim().toLowerCase();

  if (usuarios.some((u) => u.email.toLowerCase() === emailNormalizado)) {
    throw new Error("Ya existe una cuenta registrada con ese correo electrónico.");
  }

  const nuevo = {
    id: Date.now(),
    nombre: nombre.trim(),
    email: emailNormalizado,
    password,
    rol,
  };

  guardarJSON(KEYS.USUARIOS, [...usuarios, nuevo]);
  return { id: nuevo.id, nombre: nuevo.nombre, email: nuevo.email, rol: nuevo.rol };
}

export function validarCredenciales(email, password) {
  const usuarios = obtenerUsuariosRegistrados();
  const emailNormalizado = email.trim().toLowerCase();
  const encontrado = usuarios.find(
    (u) => u.email.toLowerCase() === emailNormalizado && u.password === password
  );

  if (!encontrado) {
    throw new Error("Correo electrónico o contraseña incorrectos.");
  }

  return {
    id: encontrado.id,
    nombre: encontrado.nombre,
    email: encontrado.email,
    rol: encontrado.rol,
  };
}

/**
 * 1a. Guarda un registro de usuario / inicio de sesión con fecha y hora de acceso.
 */
export function registrarAccesoUsuario({ nombre, email, rol }) {
  const accesos = obtenerHistorialAccesos();
  const registro = {
    id: Date.now(),
    nombre,
    email,
    rol: rol || "customer",
    fechaAcceso: new Date().toISOString(),
  };
  guardarJSON(KEYS.ACCESOS, [registro, ...accesos]);
  return registro;
}

export function obtenerHistorialAccesos() {
  return leerJSON(KEYS.ACCESOS, []);
}

/**
 * 1b. Guarda un pedido en el historial de compras con estado inicial "Pendiente".
 */
export function guardarPedido({ usuario, items, total }) {
  const pedidos = obtenerPedidos();
  const itemsSerializados = items.map(({ producto, cantidad }) => ({
    productoId: producto.id,
    nombre: producto.nombre,
    imagen_url: producto.imagen_url || null,
    cantidad,
    precio_unitario: Number(producto.precio_final),
    subtotal: Number(producto.precio_final) * cantidad,
  }));

  const nuevoPedido = {
    id: Date.now(),
    usuario: {
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    },
    items: itemsSerializados,
    total: Number(total),
    fecha: new Date().toISOString(),
    estado: "Pendiente",
  };

  guardarJSON(KEYS.PEDIDOS, [nuevoPedido, ...pedidos]);
  return nuevoPedido;
}

export function obtenerPedidos() {
  return leerJSON(KEYS.PEDIDOS, []);
}

export function obtenerPedidosPorUsuario(email) {
  if (!email) return [];
  const emailNorm = email.trim().toLowerCase();
  return obtenerPedidos().filter(
    (p) => p.usuario?.email?.toLowerCase() === emailNorm
  );
}

/**
 * 1c. Cambia el estado de un pedido de "Pendiente" a "Entregado".
 */
export function marcarPedidoEntregado(pedidoId) {
  const pedidos = obtenerPedidos();
  const actualizados = pedidos.map((pedido) =>
    pedido.id === pedidoId ? { ...pedido, estado: "Entregado" } : pedido
  );
  guardarJSON(KEYS.PEDIDOS, actualizados);
  return actualizados;
}

export function obtenerSesionActiva() {
  return leerJSON(KEYS.SESION, null);
}

export function guardarSesionActiva(usuario) {
  guardarJSON(KEYS.SESION, usuario);
}

export function limpiarSesionActiva() {
  localStorage.removeItem(KEYS.SESION);
}
