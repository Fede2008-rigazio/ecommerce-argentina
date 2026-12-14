import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useConectado } from "./useConectado.js";

describe("useConectado", () => {
  it("arranca conectado (true) y reacciona a los eventos offline y online", () => {
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: true,
    });

    const { result } = renderHook(() => useConectado());
    expect(result.current).toBe(true);

    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(result.current).toBe(false);

    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(result.current).toBe(true);
  });
});
