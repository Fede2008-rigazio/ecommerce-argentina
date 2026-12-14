import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { StoreProvider, useStore } from "../context/StoreContext.jsx";

const PERFUME_A = {
  id: 1,
  nombre: "Lattafa Khamrah EDP 100ml",
  precio_final: 85000,
  stock: 10,
};

const PERFUME_B = {
  id: 2,
  nombre: "Lattafa Asad EDP 100ml",
  precio_final: 65000,
  stock: 10,
};

function ProbadorCarrito() {
  const { carrito, totalCarrito, agregarAlCarrito } = useStore();
  return (
    <div>
      <button type="button" onClick={() => agregarAlCarrito(PERFUME_A, 1)}>
        Agregar A
      </button>
      <button type="button" onClick={() => agregarAlCarrito(PERFUME_B, 1)}>
        Agregar B
      </button>
      <p data-testid="filas">{carrito.length}</p>
      <p data-testid="cantidad-a">{carrito[0]?.cantidad ?? 0}</p>
      <p data-testid="total">{totalCarrito}</p>
    </div>
  );
}

describe("CarritoContext (StoreProvider)", () => {
  it("agregar dos veces el mismo producto suma cantidad sin duplicar filas", async () => {
    const user = userEvent.setup();
    render(
      <StoreProvider>
        <ProbadorCarrito />
      </StoreProvider>
    );

    const btnA = screen.getByRole("button", { name: "Agregar A" });
    await user.click(btnA);
    await user.click(btnA);

    expect(screen.getByTestId("filas")).toHaveTextContent("1");
    expect(screen.getByTestId("cantidad-a")).toHaveTextContent("2");
  });

  it("calcula correctamente el total con dos productos distintos", async () => {
    const user = userEvent.setup();
    render(
      <StoreProvider>
        <ProbadorCarrito />
      </StoreProvider>
    );

    await user.click(screen.getByRole("button", { name: "Agregar A" }));
    await user.click(screen.getByRole("button", { name: "Agregar B" }));

    expect(screen.getByTestId("filas")).toHaveTextContent("2");
    expect(screen.getByTestId("total")).toHaveTextContent("150000");
  });

  it("sobrevive a desmontar y volver a montar usando localStorage", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <StoreProvider>
        <ProbadorCarrito />
      </StoreProvider>
    );

    await user.click(screen.getByRole("button", { name: "Agregar A" }));
    expect(screen.getByTestId("total")).toHaveTextContent("85000");

    unmount();

    render(
      <StoreProvider>
        <ProbadorCarrito />
      </StoreProvider>
    );

    expect(screen.getByTestId("filas")).toHaveTextContent("1");
    expect(screen.getByTestId("cantidad-a")).toHaveTextContent("1");
    expect(screen.getByTestId("total")).toHaveTextContent("85000");
  });
});
