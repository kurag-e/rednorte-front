import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Centros from "../../../pages/admin/Centros";
import REGIONES_COMUNAS from "../../../data/regionesComunas.json";

const mockListarCentros = vi.fn();
const mockCrearCentro = vi.fn();
const mockActualizarCentro = vi.fn();
const mockCambiarEstadoCentro = vi.fn();

vi.mock("../../../api/adminRedService", () => ({
	adminRedService: {
		listarCentros: () => mockListarCentros(),
		crearCentro: (...args) => mockCrearCentro(...args),
		actualizarCentro: (...args) => mockActualizarCentro(...args),
		cambiarEstadoCentro: (...args) => mockCambiarEstadoCentro(...args),
	},
}));

describe("Centros", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockListarCentros.mockResolvedValue([
			{
				id: 1,
				nombre: "Hospital Norte",
				tipo: "HOSPITAL",
				region: "Tarapacá",
				comuna: "Iquique",
				nivelComplejidad: "ALTA",
				activo: true,
			},
		]);
	});

	const renderPage = () => render(<Centros />);

	it("renderiza el listado de centros", async () => {
		renderPage();

		expect(screen.getByText("Centros de Salud")).toBeInTheDocument();
		await waitFor(() => expect(screen.getByText("Hospital Norte")).toBeInTheDocument());
		expect(screen.getByText("Tarapacá")).toBeInTheDocument();
		expect(screen.getByText("Iquique")).toBeInTheDocument();
	});

	it("crea un centro nuevo", async () => {
		mockCrearCentro.mockResolvedValueOnce({});
		renderPage();

		await waitFor(() => expect(screen.getByText("Hospital Norte")).toBeInTheDocument());
		fireEvent.click(screen.getByRole("button", { name: /agregar centro/i }));

		const regions = Object.keys(REGIONES_COMUNAS);
		const region = regions[0];
		const comuna = REGIONES_COMUNAS[region][0];

		fireEvent.change(screen.getByPlaceholderText(/nombre del establecimiento/i), { target: { value: "CESFAM Sur" } });
		fireEvent.change(screen.getByPlaceholderText(/av\. principal 123/i), { target: { value: "Av. Sur 123" } });

		const selects = screen.getAllByRole("combobox");
		fireEvent.change(selects[0], { target: { value: "CAPS" } });
		fireEvent.change(selects[1], { target: { value: region } });
		fireEvent.change(selects[2], { target: { value: comuna } });
		fireEvent.change(selects[3], { target: { value: "MEDIA" } });

		fireEvent.submit(screen.getByRole("button", { name: /crear centro/i }).closest("form"));

		await waitFor(() => expect(mockCrearCentro).toHaveBeenCalledTimes(1));
		expect(screen.getByText(/Centro creado correctamente/i)).toBeInTheDocument();
	});

	it("cambia el estado del centro", async () => {
		mockCambiarEstadoCentro.mockResolvedValueOnce({});
		renderPage();

		await waitFor(() => expect(screen.getByText("Hospital Norte")).toBeInTheDocument());
		fireEvent.click(screen.getByRole("button", { name: /activo/i }));

		await waitFor(() => expect(mockCambiarEstadoCentro).toHaveBeenCalledWith(1, false));
	});
});
