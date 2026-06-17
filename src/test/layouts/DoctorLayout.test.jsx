import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import DoctorLayout from "../../layouts/DoctorLayout";

vi.mock("../../api/gestionClinicaService", () => ({
  gestionClinicaService: {
    listarPacientesEspera: vi.fn().mockResolvedValue([
      { estado: "EN_ESPERA" },
      { estado: "EN_ESPERA" },
      { estado: "ATENDIDO" },
    ]),
  },
}));

vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => ({
    logout: vi.fn(),
    user: {
      profile: {
        nombres: "Pedro",
        apellidos: "Gómez",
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
    useLocation: () => ({ pathname: "/doctor" }),
  };
});

describe("DoctorLayout", () => {
  it("muestra datos del médico", async () => {
    render(
      <MemoryRouter>
        <DoctorLayout />
      </MemoryRouter>
    );

    expect(screen.getByText("Pedro Gómez")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("2")).toBeInTheDocument();
    });
  });
});