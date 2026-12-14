import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ArrepentimientoModal from "../components/ArrepentimientoModal.jsx";

describe("Botón de Arrepentimiento (Res. 424/2020)", () => {
  it("funciona sin AuthProvider, no envía Authorization, manda pedido_id numérico y muestra el código", async () => {
    const user = userEvent.setup();

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        codigo: "ARR-4240TEST",
        mensaje: "Solicitud registrada correctamente.",
      }),
    });

    // Renderizado deliberadamente SIN AuthProvider
    render(<ArrepentimientoModal abierto={true} />);

    await user.type(screen.getByLabelText(/Número de pedido/i), "42");
    await user.type(
      screen.getByLabelText(/Email de compra/i),
      "cliente@correo.com.ar"
    );
    await user.click(
      screen.getByRole("button", {
        name: /Confirmar solicitud de arrepentimiento/i,
      })
    );

    const estado = await screen.findByRole("status");
    expect(estado).toHaveTextContent("ARR-4240TEST");

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, opciones] = fetchSpy.mock.calls[0];
    expect(opciones.headers).not.toHaveProperty("Authorization");

    const cuerpo = JSON.parse(opciones.body);
    expect(typeof cuerpo.pedido_id).toBe("number");
    expect(cuerpo.pedido_id).toBe(42);
    expect(cuerpo.email).toBe("cliente@correo.com.ar");
  });
});
