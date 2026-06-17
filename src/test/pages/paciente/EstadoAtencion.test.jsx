import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

import EstadoAtencion from "../../../pages/paciente/EstadoAtencion";
import { gestionClinicaService } from "../../../api/gestionClinicaService";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock("../../../auth/AuthContext", () => ({
  useAuth: () => ({
    user: {
      rut_login: "11111111-1",
    },
  }),
}));

vi.mock("../../../api/gestionClinicaService", () => ({
  gestionClinicaService: {
    listarPacientesEspera: vi.fn(),
  },
}));

describe("EstadoAtencion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("muestra solicitudes del paciente", async () => {
    gestionClinicaService.listarPacientesEspera.mockResolvedValue([
      {
        id: 1,
        rut: "11111111-1",
        especialidad: "Cardiología",
        hospitalReferencia: "Hospital Central",
        estado: "EN_ESPERA",
        nivelUrgencia: 3,
        puntajePrioridad: 50,
      },
    ]);

    render(
      <MemoryRouter>
        <EstadoAtencion />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Cardiología")
    ).toBeInTheDocument();
  });

  test("filtra por especialidad", async () => {
    gestionClinicaService.listarPacientesEspera.mockResolvedValue([
      {
        id: 1,
        rut: "11111111-1",
        especialidad: "Cardiología",
      },
      {
        id: 2,
        rut: "11111111-1",
        especialidad: "Traumatología",
      },
    ]);

    render(
      <MemoryRouter>
        <EstadoAtencion />
      </MemoryRouter>
    );

    await screen.findByText("Cardiología");

    fireEvent.change(
      screen.getByPlaceholderText(
        "Buscar especialidad..."
      ),
      {
        target: {
          value: "Cardio",
        },
      }
    );

    expect(
      screen.getByText("Cardiología")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Traumatología")
    ).not.toBeInTheDocument();
  });

  test("muestra estado vacío", async () => {
    gestionClinicaService.listarPacientesEspera.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <EstadoAtencion />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(
        "Sin solicitudes en lista de espera"
      )
    ).toBeInTheDocument();
  });

  test("redirige a solicitar hora", async () => {
    gestionClinicaService.listarPacientesEspera.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <EstadoAtencion />
      </MemoryRouter>
    );

    const boton = await screen.findByText(
      "Solicitar hora"
    );

    fireEvent.click(boton);

    expect(navigateMock).toHaveBeenCalledWith(
      "/paciente/solicitar-hora"
    );
  });

  test("maneja error del servicio", async () => {
    const spy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    gestionClinicaService.listarPacientesEspera.mockRejectedValue(
      new Error("error")
    );

    render(
      <MemoryRouter>
        <EstadoAtencion />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalled();
    });

    spy.mockRestore();
  });
});