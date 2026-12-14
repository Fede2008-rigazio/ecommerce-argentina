import ActualizacionDisponible from "./components/ActualizacionDisponible.jsx";
import ArrepentimientoModal from "./components/ArrepentimientoModal.jsx";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { StoreProvider, useStore } from "./context/StoreContext.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import CarritoPage from "./pages/CarritoPage.jsx";
import CatalogoPage from "./pages/CatalogoPage.jsx";
import Checkout from "./pages/Checkout.jsx";
import CuentaPage from "./pages/CuentaPage.jsx";
import ProductoDetallePage from "./pages/ProductoDetallePage.jsx";
import Profile from "./pages/Profile.jsx";

function VistaActual() {
  const { vista } = useStore();

  switch (vista) {
    case "producto":
      return <ProductoDetallePage />;
    case "carrito":
      return <CarritoPage />;
    case "checkout":
      return <Checkout />;
    case "cuenta":
      return <CuentaPage />;
    case "profile":
      return <Profile />;
    case "admin":
      return <AdminDashboard />;
    case "catalogo":
    default:
      return <CatalogoPage />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <div className="flex min-h-screen flex-col bg-stone-950 text-stone-100">
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            <VistaActual />
          </main>
          <Footer />
          <ArrepentimientoModal />
          <ActualizacionDisponible />
        </div>
      </StoreProvider>
    </AuthProvider>
  );
}
