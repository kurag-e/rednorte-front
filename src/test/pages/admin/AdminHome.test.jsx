import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminHome from "../../../pages/admin/AdminHome";

const mockNavigate = vi.fn();
const mockUseAuth = vi.fn();
const mockListarCentros = vi.fn();
const mockListarEspecialidades = vi.fn();
const mockListarPacientesEspera = vi.fn();
const mockListarCupos = vi.fn();
const mockListUsers = vi.fn();

const spanTextIncludes = (text) => (_, element) =>
	element?.tagName === "SPAN" && (element.textContent?.includes(text) ?? false);
const firstText = (text) => screen.getAllByText(text)[0];

vi.mock("../../../auth/AuthContext", () => ({
	useAuth: () => mockUseAuth(),
}));

vi.mock("react-router-dom", async () => {
	const actual = await vi.importActual("react-router-dom");
	return {
		...actual,
		useNavigate: () => mockNavigate,
	};
});

vi.mock("../../../api/adminRedService", () => ({
	adminRedService: {
		listarCentros: () => mockListarCentros(),
		listarEspecialidades: () => mockListarEspecialidades(),
	},
}));

vi.mock("../../../api/gestionClinicaService", () => ({
	gestionClinicaService: {
		listarPacientesEspera: () => mockListarPacientesEspera(),
		listarCupos: () => mockListarCupos(),
	},
}));

vi.mock("../../../api/authService", () => ({
	authService: {
		listUsers: () => mockListUsers(),
	},
}));

describe("AdminHome", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseAuth.mockReturnValue({
			user: {
				profile: {
					nombres: "Ana",
				},
			},
		});

		mockListarCentros.mockResolvedValue([{ id: 1 }, { id: 2 }]);
		mockListarEspecialidades.mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
		mockListarPacientesEspera.mockResolvedValue([
			{ estado: "EN_ESPERA" },
			{ estado: "ATENDIDO" },
			{ estado: "EN_ESPERA" },
		]);
		mockListarCupos.mockResolvedValue([
			{ estado: "DISPONIBLE" },
			{ estado: "OCUPADO" },
			{ estado: "DISPONIBLE" },
		]);
		mockListUsers.mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
	});

	const renderAdminHome = () =>
		render(
			<MemoryRouter>
				<AdminHome />
			</MemoryRouter>
		);

	it("renderiza el panel y carga los indicadores reales", async () => {
		renderAdminHome();

		expect(screen.getByText("Panel Regional")).toBeInTheDocument();
		expect(screen.getByText(/Ana · Red de Salud del Norte/)).toBeInTheDocument();

		await screen.findByText(spanTextIncludes("2 pacientes en lista de espera sin asignación"));
		await screen.findByText(spanTextIncludes("2 cupos disponibles para asignación"));

		expect(firstText("Usuarios registrados").parentElement).toHaveTextContent("4");
		expect(firstText("Centros de salud").parentElement).toHaveTextContent("2");
		expect(firstText("Especialidades").parentElement).toHaveTextContent("3");
		expect(firstText("En lista de espera").parentElement).toHaveTextContent("2");
		expect(screen.getAllByText("Cupos disponibles")[0].parentElement).toHaveTextContent("2");

		expect(mockListarCentros).toHaveBeenCalledTimes(1);
		expect(mockListarEspecialidades).toHaveBeenCalledTimes(1);
		expect(mockListarPacientesEspera).toHaveBeenCalledTimes(1);
		expect(mockListarCupos).toHaveBeenCalledTimes(1);
		expect(mockListUsers).toHaveBeenCalledTimes(1);
	});

	it("navega desde el acceso rápido a gestión de usuarios", async () => {
		renderAdminHome();

		await waitFor(() => expect(firstText("Usuarios registrados").parentElement).toHaveTextContent("4"));

		fireEvent.click(screen.getByRole("button", { name: /Gestión usuarios/i }));

		expect(mockNavigate).toHaveBeenCalledWith("/admin/gestion-usuarios");
	});

	it("vuelve a consultar los datos al actualizar", async () => {
		renderAdminHome();

		await waitFor(() => expect(mockListUsers).toHaveBeenCalledTimes(1));

		fireEvent.click(screen.getByRole("button", { name: /Actualizar/i }));

		await waitFor(() => expect(mockListUsers).toHaveBeenCalledTimes(2));
	});
});
