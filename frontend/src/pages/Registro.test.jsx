import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../context/AuthContext.jsx";
import { StoreProvider } from "../context/StoreContext.jsx";
import CuentaPage from "./CuentaPage.jsx";

describe("Registro (Ley 25.326)", () => {
  it("la casilla de consentimiento arranca sin marcar, deshabilita el botón y al marcarla lo habilita", async () => {
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <StoreProvider>
          <CuentaPage modoInicial="registro" />
        </StoreProvider>
      </AuthProvider>
    );

    const casilla = screen.getByRole("checkbox", { name: /Ley 25\.326/i });
    const botonCrear = screen.getByRole("button", {
      name: /Registrar cuenta/i,
    });

    expect(casilla).not.toBeChecked();
    expect(botonCrear).toBeDisabled();

    await user.click(casilla);

    expect(casilla).toBeChecked();
    expect(botonCrear).toBeEnabled();
  });
});
