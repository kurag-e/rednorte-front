import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import AdminLayout from "../../layouts/AdminLayout";

const mockLogout = vi.fn();
const mockNavigate = vi.fn();

vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => ({
    logout: mockLogout,
    user: {
      profile: {
        nombres: "Juan",
        apellidos: "Pérez",
      },
    },
  }),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    Outlet: () => <div>Contenido</div>,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: "/admin" }),
  };
});

describe("AdminLayout", () => {
  it("renderiza usuario y menú", () => {
    render(
      <MemoryRouter>
        <AdminLayout />
      </MemoryRouter>
    );

    expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByText("Gestión de Usuarios")).toBeInTheDocument();
    expect(screen.getByText("Centros de Salud")).toBeInTheDocument();
  });

  it("ejecuta logout", () => {
    render(
      <MemoryRouter>
        <AdminLayout />
      </MemoryRouter>
    );

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[1]);

    expect(mockLogout).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });
});