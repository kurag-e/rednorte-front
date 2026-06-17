import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FichaMedicaDoctor from "../../../pages/doctor/FichaMedicaDoctor";

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockDelete = vi.fn();

vi.mock("../../../api/axiosClient", () => ({
	default: {
		get: (...args) => mockGet(...args),
		post: (...args) => mockPost(...args),
		delete: (...args) => mockDelete(...args),
	},
}));

describe("FichaMedicaDoctor", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGet.mockResolvedValue({
			data: {
				alergias: [{ id: 1, nombre: "Penicilina", severidad: "GRAVE" }],
				diagnosticos: [{ id: 2, nombre: "Hipertensión", codigoCie10: "I10", estado: "ACTIVO", medico: "Dr. Pérez", fechaDiagnostico: "2026-06-01" }],
				medicamentos: [{ id: 3, nombre: "Enalapril", dosis: "10mg", frecuencia: "1 vez al día", activo: true }],
				examenes: [{ id: 4, nombre: "Hemograma", fecha: "2026-06-10", centro: "CESFAM Norte", estado: "PENDIENTE" }],
			},
		});
	});

	const renderPage = () =>
		render(
			<MemoryRouter>
				<FichaMedicaDoctor />
			</MemoryRouter>
		);

	it("busca un paciente y muestra su resumen clínico", async () => {
		renderPage();

		fireEvent.change(screen.getByPlaceholderText(/ingresa el rut del paciente/i), { target: { value: "12345678-9" } });
		fireEvent.click(screen.getByRole("button", { name: /buscar paciente/i }));

		await waitFor(() => expect(screen.getAllByText(/RUT: 12345678-9/i)[0]).toBeInTheDocument());
		expect(screen.getByText("Penicilina")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: /medicamentos/i }));
		await waitFor(() => expect(screen.getByText("Enalapril")).toBeInTheDocument());
		fireEvent.click(screen.getByRole("button", { name: /exámenes/i }));
		await waitFor(() => expect(screen.getByText("Hemograma")).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /diagnósticos/i }));
		await waitFor(() => expect(screen.getByText("Hipertensión")).toBeInTheDocument());
	});

	it("permite cambiar entre pestañas", async () => {
		renderPage();

		fireEvent.change(screen.getByPlaceholderText(/ingresa el rut del paciente/i), { target: { value: "12345678-9" } });
		fireEvent.click(screen.getByRole("button", { name: /buscar paciente/i }));
		await waitFor(() => expect(screen.getAllByText(/RUT: 12345678-9/i)[0]).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /diagnósticos/i }));
		await waitFor(() => expect(screen.getByText("Hipertensión")).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /medicamentos/i }));
		await waitFor(() => expect(screen.getByText("Enalapril")).toBeInTheDocument());

		fireEvent.click(screen.getByRole("button", { name: /exámenes/i }));
		await waitFor(() => expect(screen.getByText("Hemograma")).toBeInTheDocument());
	});
});
