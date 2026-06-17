import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HistoriaClinica from "../../../pages/paciente/HistoriaClinica";

const mockUseAuth = vi.fn();
const mockGet = vi.fn();

vi.mock("../../../auth/AuthContext", () => ({
	useAuth: () => mockUseAuth(),
}));

vi.mock("../../../api/axiosClient", () => ({
	default: {
		get: (...args) => mockGet(...args),
	},
}));

describe("HistoriaClinica", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseAuth.mockReturnValue({
			user: {
				profile: {
					nombres: "María",
					apellidos: "López",
					rut: "12.345.678-9",
					genero: "F",
					telefono: "912345678",
					centro_salud: "CESFAM Norte",
					prevision: "FONASA_D",
					fecha_nacimiento: "1990-01-01",
				},
			},
		});

		mockGet.mockResolvedValue({
			data: {
				alergias: [{ id: 1, nombre: "Penicilina", severidad: "GRAVE" }],
				diagnosticos: [{ id: 2, nombre: "Hipertensión", codigoCie10: "I10", estado: "ACTIVO", medico: "Dr. Pérez", fechaDiagnostico: "2026-06-01" }],
				medicamentos: [{ id: 3, nombre: "Enalapril", dosis: "10mg", frecuencia: "1 vez al día", activo: true }],
				examenes: [{ id: 4, nombre: "Hemograma", fecha: "2026-06-10", centro: "CESFAM Norte", estado: "DISPONIBLE" }],
			},
		});
	});

	const renderPage = () =>
		render(
			<MemoryRouter>
				<HistoriaClinica />
			</MemoryRouter>
		);

	it("renderiza el perfil y carga la historia clínica", async () => {
		renderPage();

		expect(screen.getByText("Historia Clínica")).toBeInTheDocument();
		await waitFor(() => expect(screen.getAllByText(/RUT: 12\.345\.678-9/i)[0]).toBeInTheDocument());
		await waitFor(() => expect(screen.getByText("Penicilina")).toBeInTheDocument());

		expect(screen.getByText("María López")).toBeInTheDocument();
		expect(screen.getByText("CESFAM Norte")).toBeInTheDocument();
		expect(screen.getByText("FONASA Tramo D")).toBeInTheDocument();
		expect(screen.getByText("Penicilina")).toBeInTheDocument();
		expect(screen.getByText("Hipertensión")).toBeInTheDocument();
		expect(screen.getByText("Enalapril")).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: /exámenes/i }));
		await waitFor(() => expect(screen.getByText("Hemograma")).toBeInTheDocument());
	});

	it("permite cambiar entre pestañas", async () => {
		renderPage();

		await waitFor(() => expect(screen.getAllByText(/RUT: 12\.345\.678-9/i)[0]).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /diagnósticos/i }));
		await waitFor(() => expect(screen.getByText("Hipertensión")).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /medicamentos/i }));
		await waitFor(() => expect(screen.getByText("Enalapril")).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /exámenes/i }));
		await waitFor(() => expect(screen.getByText("Hemograma")).toBeInTheDocument());
	});
});
