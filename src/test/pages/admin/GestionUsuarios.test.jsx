import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import GestionUsuarios from "../../../pages/admin/GestionUsuarios";

const mockListUsers = vi.fn();
const mockRegisterDoctor = vi.fn();
const mockDeleteUser = vi.fn();

vi.mock("../../../api/authService", () => ({
	authService: {
		listUsers: () => mockListUsers(),
		registerDoctor: (...args) => mockRegisterDoctor(...args),
		deleteUser: (...args) => mockDeleteUser(...args),
	},
}));

describe("GestionUsuarios", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockListUsers.mockResolvedValue([
			{
				id: 1,
				username: "paciente1",
				email: "paciente1@test.com",
				roles: ["patient"],
				is_active: true,
				profile: { nombres: "Ana", apellidos: "Pérez" },
			},
			{
				id: 2,
				username: "doctor1",
				email: "doctor1@test.com",
				roles: ["doctor"],
				is_active: false,
				profile: { nombres: "Luis", apellidos: "Gómez" },
			},
			{
				id: 3,
				username: "admin1",
				email: "admin1@test.com",
				roles: ["admin"],
				is_active: true,
				is_superuser: true,
				profile: { nombres: "Admin", apellidos: "Root" },
			},
		]);
	});

	const renderPage = () =>
		render(
			<MemoryRouter>
				<GestionUsuarios />
			</MemoryRouter>
		);

	it("renderiza el listado y los KPI", async () => {
		renderPage();

		expect(screen.getByText("Gestión de Usuarios")).toBeInTheDocument();
		await waitFor(() => expect(screen.getByText("paciente1")).toBeInTheDocument());

		expect(screen.getAllByText("Pacientes")[0].parentElement).toHaveTextContent("1");
		expect(screen.getAllByText("Médicos")[0].parentElement).toHaveTextContent("1");
		expect(screen.getByText("Administradores").parentElement).toHaveTextContent("1");
		expect(screen.getByText("Mostrando 3 de 3 usuarios")).toBeInTheDocument();
	});

	it("abre el formulario y registra un doctor", async () => {
		mockRegisterDoctor.mockResolvedValueOnce({});
		renderPage();

		await waitFor(() => expect(screen.getByText("paciente1")).toBeInTheDocument());
		fireEvent.click(screen.getByRole("button", { name: /nuevo médico/i }));

		fireEvent.change(screen.getByPlaceholderText("12345678K"), { target: { value: "12345678-9" } });
		fireEvent.change(screen.getByPlaceholderText("doctor@rednorte.com"), { target: { value: "doctor@test.com" } });
		fireEvent.change(screen.getByPlaceholderText("Nombre"), { target: { value: "Carla" } });
		fireEvent.change(screen.getByPlaceholderText("Apellidos"), { target: { value: "Rojas" } });
		fireEvent.change(screen.getByPlaceholderText("912345678"), { target: { value: "912345678" } });
		fireEvent.change(screen.getByDisplayValue("Masculino"), { target: { value: "F" } });
		fireEvent.change(screen.getByPlaceholderText("Mín. 8 car., 1 may., 2 núm."), { target: { value: "Clave1234" } });

		const dateInput = screen.getAllByDisplayValue("")[0];
		fireEvent.change(dateInput, { target: { value: "1990-01-01" } });
		fireEvent.submit(screen.getByText("Registrar médico").closest("form"));

		await waitFor(() => expect(mockRegisterDoctor).toHaveBeenCalledTimes(1));
		expect(screen.getByText(/Doctor registrado correctamente/i)).toBeInTheDocument();
	});

	it("elimina un usuario tras confirmar", async () => {
		mockDeleteUser.mockResolvedValueOnce({});
		renderPage();

		await waitFor(() => expect(screen.getByText("doctor1")).toBeInTheDocument());
		fireEvent.click(screen.getAllByRole("button", { name: /eliminar/i })[0]);
		fireEvent.click(screen.getAllByRole("button", { name: /^Eliminar$/i })[2]);

		await waitFor(() => expect(mockDeleteUser).toHaveBeenCalledWith(1));
		expect(screen.getByText(/Usuario paciente1 eliminado/i)).toBeInTheDocument();
	});
});
