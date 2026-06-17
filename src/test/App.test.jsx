import { render, screen } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";

vi.mock("../pages/Login.jsx", () => ({
  default: () => <div>Login Page</div>,
}));

vi.mock("../pages/RegistroPaciente.jsx", () => ({
  default: () => <div>Registro Page</div>,
}));

vi.mock("../auth/PrivateRoute.jsx", () => ({
  default: ({ children }) => children,
}));

vi.mock("../layouts/AdminLayout.jsx", () => ({
  default: () => <div>Admin Layout</div>,
}));

vi.mock("../layouts/DoctorLayout.jsx", () => ({
  default: () => <div>Doctor Layout</div>,
}));

vi.mock("../layouts/PacienteLayout.jsx", () => ({
  default: () => <div>Paciente Layout</div>,
}));

import App from "../App";

describe("App", () => {
  it("renderiza login", () => {
    window.history.pushState({}, "", "/login");

    render(<App />);

    expect(screen.getByText("Login Page"))
      .toBeInTheDocument();
  });

  it("renderiza registro", () => {
    window.history.pushState({}, "", "/registro");

    render(<App />);

    expect(screen.getByText("Registro Page"))
      .toBeInTheDocument();
  });
});