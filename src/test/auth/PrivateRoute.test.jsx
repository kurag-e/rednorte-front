import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import PrivateRoute from "../../auth/PrivateRoute";

vi.mock("../../auth/AuthContext", () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from "../../auth/AuthContext";

describe("PrivateRoute", () => {

  test("renderiza children cuando usuario está autenticado y tiene rol permitido", () => {

    useAuth.mockReturnValue({
      isAuthenticated: true,
      getPrimaryRole: () => "ADMIN",
    });

    render(
      <MemoryRouter>
        <PrivateRoute allowedRoles={["ADMIN"]}>
          <div>Contenido privado</div>
        </PrivateRoute>
      </MemoryRouter>
    );

    expect(
      screen.getByText("Contenido privado")
    ).toBeInTheDocument();
  });

  test("redirige cuando usuario no está autenticado", () => {

    useAuth.mockReturnValue({
      isAuthenticated: false,
      getPrimaryRole: () => null,
    });

    render(
      <MemoryRouter>
        <PrivateRoute allowedRoles={["ADMIN"]}>
          <div>Contenido privado</div>
        </PrivateRoute>
      </MemoryRouter>
    );

    expect(
      screen.queryByText("Contenido privado")
    ).not.toBeInTheDocument();
  });

  test("redirige cuando el rol no está permitido", () => {

    useAuth.mockReturnValue({
      isAuthenticated: true,
      getPrimaryRole: () => "PACIENTE",
    });

    render(
      <MemoryRouter>
        <PrivateRoute allowedRoles={["ADMIN"]}>
          <div>Contenido privado</div>
        </PrivateRoute>
      </MemoryRouter>
    );

    expect(
      screen.queryByText("Contenido privado")
    ).not.toBeInTheDocument();
  });
});