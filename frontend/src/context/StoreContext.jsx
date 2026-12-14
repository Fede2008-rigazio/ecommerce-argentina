import { createContext, useContext, useEffect, useMemo, useState } from "react";

const StoreContext = createContext(null);
const CART_STORAGE_KEY = "oud_al_sur_carrito";

export function formatARS(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
  }).format(Number(valor || 0));
}

function vistaDesdePathname(pathname) {
  switch (pathname) {
    case "/profile":
      return "profile";
    case "/checkout":
      return "checkout";
    case "/admin":
      return "admin";
    case "/carrito":
      return "carrito";
    case "/cuenta":
      return "cuenta";
    default:
      return "catalogo";
  }
}

export function StoreProvider({ children }) {
  const [vista, setVista] = useState(() =>
    typeof window !== "undefined"
      ? vistaDesdePathname(window.location.pathname)
      : "catalogo"
  );
  const [productoSeleccionadoId, setProductoSeleccionadoId] = useState(null);
  const [carrito, setCarrito] = useState(() => {
    try {
      const guardado = localStorage.getItem(CART_STORAGE_KEY);
      return guardado ? JSON.parse(guardado) : [];
    } catch {
      return [];
    }
  });
  const [mostrarArrepentimiento, setMostrarArrepentimiento] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(carrito));
    } catch {
      // Ignorar si el almacenamiento está restringido
    }
  }, [carrito]);

  useEffect(() => {
    const onPopState = () => {
      setVista(vistaDesdePathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navegar = (nuevaVista, path) => {
    if (typeof window !== "undefined" && window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
    setVista(nuevaVista);
  };

  const irACatalogo = () => navegar("catalogo", "/");

  const irAProducto = (id) => {
    setProductoSeleccionadoId(id);
    setVista("producto");
  };

  const irACarrito = () => navegar("carrito", "/carrito");
  const irACheckout = () => navegar("checkout", "/checkout");
  const irACuenta = () => navegar("cuenta", "/cuenta");
  const irAPerfil = () => navegar("profile", "/profile");
  const irAAdmin = () => navegar("admin", "/admin");

  const agregarAlCarrito = (producto, cantidad = 1) => {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.producto.id === producto.id);
      if (existente) {
        const nuevaCantidad = Math.min(existente.cantidad + cantidad, producto.stock);
        return prev.map((item) =>
          item.producto.id === producto.id
            ? { ...item, cantidad: nuevaCantidad }
            : item
        );
      }
      if (producto.stock <= 0) return prev;
      return [...prev, { producto, cantidad: Math.min(cantidad, producto.stock) }];
    });
  };

  const actualizarCantidad = (productoId, nuevaCantidad) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.producto.id !== productoId) return item;
          const acotada = Math.max(0, Math.min(nuevaCantidad, item.producto.stock));
          return { ...item, cantidad: acotada };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const quitarDelCarrito = (productoId) => {
    setCarrito((prev) => prev.filter((item) => item.producto.id !== productoId));
  };

  const vaciarCarrito = () => setCarrito([]);

  const cantidadTotalCarrito = useMemo(
    () => carrito.reduce((acc, item) => acc + item.cantidad, 0),
    [carrito]
  );

  const totalCarrito = useMemo(
    () =>
      carrito.reduce(
        (acc, item) => acc + Number(item.producto.precio_final) * item.cantidad,
        0
      ),
    [carrito]
  );

  const value = {
    vista,
    productoSeleccionadoId,
    carrito,
    mostrarArrepentimiento,
    cantidadTotalCarrito,
    totalCarrito,
    irACatalogo,
    irAProducto,
    irACarrito,
    irACheckout,
    irACuenta,
    irAPerfil,
    irAAdmin,
    agregarAlCarrito,
    actualizarCantidad,
    quitarDelCarrito,
    vaciarCarrito,
    abrirArrepentimiento: () => setMostrarArrepentimiento(true),
    cerrarArrepentimiento: () => setMostrarArrepentimiento(false),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore debe utilizarse dentro de StoreProvider");
  }
  return ctx;
}
