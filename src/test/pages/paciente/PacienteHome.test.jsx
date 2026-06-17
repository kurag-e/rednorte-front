import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PacienteHome from "../../../pages/paciente/PacienteHome";

const mockNavigate = vi.fn();
const mockUseAuth = vi.fn();
const mockListarPacientesEspera = vi.fn();
const mockListarCupos = vi.fn();

const spanTextIncludes = (text) => (_, element) =>
	element?.tagName === "SPAN" && (element.textContent?.includes(text) ?? false);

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

vi.mock("../../../api/gestionClinicaService", () => ({
	gestionClinicaService: {
		listarPacientesEspera: () => mockListarPacientesEspera(),
		listarCupos: () => mockListarCupos(),
	},
}));

describe("PacienteHome", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseAuth.mockReturnValue({
			user: {
				profile: {
					rut: "12.345.678-9",
					nombres: "María",
				},
			},
		});

		mockListarPacientesEspera.mockResolvedValue([
			{
				id: 1,
				rut: "12345678-9",
				especialidad: "Cardiología",
				hospitalReferencia: "Hospital Norte",
				nivelUrgencia: 4,
				estado: "EN_ESPERA",
				puntajePrioridad: 89,
			},
			{
				id: 2,
				rut: "98765432-1",
				especialidad: "Traumatología",
				hospitalReferencia: "Hospital Sur",
				nivelUrgencia: 2,
				estado: "ASIGNADO",
				puntajePrioridad: 55,
			},
		]);
		mockListarCupos.mockResolvedValue([
			{ id: 1, estado: "DISPONIBLE" },
			{ id: 2, estado: "OCUPADO" },
			{ id: 3, estado: "DISPONIBLE" },
		]);
	});

	const renderPacienteHome = () =>
		render(
			<MemoryRouter>
				<PacienteHome />
			</MemoryRouter>
		);

	it("renderiza el panel y muestra la solicitud del usuario", async () => {
		renderPacienteHome();

		expect(screen.getByText("Bienvenido/a, María")).toBeInTheDocument();

		await screen.findByText(spanTextIncludes("Hay 2 hora(s) disponible(s) en el sistema"));

		expect(screen.getByText("Solicitudes activas").parentElement).toHaveTextContent("1");
		expect(screen.getByText("Horas disponibles").parentElement).toHaveTextContent("2");
		expect(screen.getByText("Estado").parentElement).toHaveTextContent("En espera");
		expect(screen.getByText("Cupos libres").parentElement).toHaveTextContent("2");
		expect(screen.getByText("Cardiología")).toBeInTheDocument();
		expect(screen.getByText(/Hospital Norte · Prioridad 4\/5/)).toBeInTheDocument();

		expect(mockListarPacientesEspera).toHaveBeenCalledTimes(1);
		expect(mockListarCupos).toHaveBeenCalledTimes(1);
	});

	it("navega a solicitar hora desde la alerta", async () => {
		renderPacienteHome();

		await screen.findByText(spanTextIncludes("Hay 2 hora(s) disponible(s) en el sistema"));

		fireEvent.click(screen.getByRole("button", { name: /Revisar ahora/i }));

		expect(mockNavigate).toHaveBeenCalledWith("/paciente/solicitar-hora");
	});

	it("navega a historia clínica desde acciones rápidas", async () => {
		renderPacienteHome();

		await waitFor(() => expect(screen.getByText("Solicitudes activas").parentElement).toHaveTextContent("1"));

		fireEvent.click(screen.getByRole("button", { name: /Ver historia clínica/i }));

		expect(mockNavigate).toHaveBeenCalledWith("/paciente/historia-clinica");
	});
});
