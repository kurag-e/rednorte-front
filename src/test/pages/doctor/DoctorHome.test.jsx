import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DoctorHome from "../../../pages/doctor/DoctorHome";

const mockNavigate = vi.fn();
const mockUseAuth = vi.fn();
const mockListarCupos = vi.fn();
const mockListarPacientesEspera = vi.fn();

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
		listarCupos: () => mockListarCupos(),
		listarPacientesEspera: () => mockListarPacientesEspera(),
	},
}));

describe("DoctorHome", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseAuth.mockReturnValue({
			user: {
				profile: {
					nombres: "Luis",
					apellidos: "Pérez",
				},
			},
		});

		const today = new Date();
		const todayAtTen = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0, 0);
		const todayAtEleven = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 11, 0, 0);

		mockListarCupos.mockResolvedValue([
			{ id: 1, fechaHora: todayAtTen.toISOString().slice(0, 19), especialidad: "Cardiología", hospital: "Hospital Norte", estado: "DISPONIBLE" },
			{ id: 2, fechaHora: todayAtEleven.toISOString().slice(0, 19), especialidad: "Pediatría", hospital: "Hospital Norte", estado: "RESERVADO" },
			{ id: 3, fechaHora: todayAtEleven.toISOString().slice(0, 19), especialidad: "Traumatología", hospital: "Hospital Sur", estado: "CANCELADO" },
		]);
		mockListarPacientesEspera.mockResolvedValue([
			{ id: 1, estado: "EN_ESPERA" },
			{ id: 2, estado: "ASIGNADO" },
			{ id: 3, estado: "EN_ESPERA" },
		]);
	});

	const renderDoctorHome = () =>
		render(
			<MemoryRouter>
				<DoctorHome />
			</MemoryRouter>
		);

	it("renderiza el panel y resume los cupos y pacientes", async () => {
		renderDoctorHome();

		expect(screen.getByText("Panel Clínico")).toBeInTheDocument();
		expect(screen.getByText(/Luis Pérez ·/)).toBeInTheDocument();

		await screen.findByText(spanTextIncludes("1 cupo(s) disponibles para reasignación."));

		expect(screen.getByText("Cupos hoy").parentElement).toHaveTextContent("3");
		expect(screen.getByText("En lista de espera").parentElement).toHaveTextContent("2");
		expect(screen.getAllByText("Asignados")[0].parentElement).toHaveTextContent("1");
		expect(screen.getAllByText("Cupos disponibles")[0].parentElement).toHaveTextContent("1");

		expect(mockListarCupos).toHaveBeenCalledTimes(1);
		expect(mockListarPacientesEspera).toHaveBeenCalledTimes(1);
	});

	it("navega a la agenda desde la alerta de disponibilidad", async () => {
		renderDoctorHome();

		await screen.findByText(spanTextIncludes("1 cupo(s) disponibles para reasignación."));

		fireEvent.click(screen.getByRole("button", { name: /^Ver agenda$/i }));

		expect(mockNavigate).toHaveBeenCalledWith("/doctor/agenda");
	});

	it("navega a derivaciones desde acciones rápidas", async () => {
		renderDoctorHome();

		await waitFor(() => expect(screen.getAllByText("Cupos disponibles")[0].parentElement).toHaveTextContent("1"));

		fireEvent.click(screen.getByRole("button", { name: /Reasignaciones \(1\)/i }));

		expect(mockNavigate).toHaveBeenCalledWith("/doctor/derivaciones");
	});
});
