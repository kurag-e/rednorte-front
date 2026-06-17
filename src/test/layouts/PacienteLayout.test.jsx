import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import PacienteLayout from "../../layouts/PacienteLayout";

vi.mock("../../api/portalPacienteService", () => ({
  portalPacienteService: {
    listarNotificaciones: vi.fn().mockResolvedValue([
      { leida: false },
      { leida: false },
      { leida: true },
    ]),
  },
}));

vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => ({
    logout: vi.fn(),
    user: {
      email: "paciente@test.cl",
      profile: {
        nombres: "Ana",
        apellidos: "Torres",
      },
    },
  }),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    Outlet: () => <div>Contenido</div>,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ pathname: "/paciente" }),
  };
});

describe("PacienteLayout", () => {
it("renderiza paciente correctamente", async () => {
  render(
    <MemoryRouter>
      <PacienteLayout />
    </MemoryRouter>
  );

  await waitFor(() => {
    expect(screen.getByText("PACIENTE"))
      .toBeInTheDocument();
  });
});
});