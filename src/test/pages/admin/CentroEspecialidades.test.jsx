import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import CentroEspecialidades from "../../../pages/admin/CentroEspecialidades";
import { adminRedService } from "../../../api/adminRedService";

vi.mock("../../../api/adminRedService", () => ({
  adminRedService: {
    listarEspecialidades: vi.fn(),
    listarEspecialidadesCentro: vi.fn(),
    agregarEspecialidadCentro: vi.fn(),
  },
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useParams: () => ({ id: "1" }),
  };
});

describe("CentroEspecialidades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza especialidades asociadas", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([
      {
        id: 1,
        nombre: "Cardiología",
      },
    ]);

    adminRedService.listarEspecialidadesCentro.mockResolvedValue([
      {
        id: 1,
        centroNombre: "Hospital Norte",
        especialidadNombre: "Cardiología",
        capacidadDiaria: 20,
      },
    ]);

    render(<CentroEspecialidades />);

    expect(
      await screen.findByText(/Especialidades del centro #1/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Hospital Norte")
    ).toBeInTheDocument();

    expect(
      within(screen.getByRole("table")).getByText("Cardiología")
    ).toBeInTheDocument();

    expect(
      screen.getByText("20")
    ).toBeInTheDocument();
  });

  it("agrega especialidad correctamente", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([
      {
        id: 1,
        nombre: "Cardiología",
      },
    ]);

    adminRedService.listarEspecialidadesCentro.mockResolvedValue([]);

    adminRedService.agregarEspecialidadCentro.mockResolvedValue({});

    render(<CentroEspecialidades />);

    const select = await screen.findByRole("combobox");

    fireEvent.change(select, {
      target: { value: "1" },
    });

    fireEvent.change(
      screen.getByDisplayValue("10"),
      {
        target: { value: "25" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /agregar/i,
      })
    );

    expect(
      await screen.findByText(
        /Especialidad asociada correctamente/i
      )
    ).toBeInTheDocument();

    expect(
      adminRedService.agregarEspecialidadCentro
    ).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({
        especialidadId: 1,
        capacidadDiaria: 25,
      })
    );
  });

  it("muestra error cuando falla la asociación", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([
      {
        id: 1,
        nombre: "Cardiología",
      },
    ]);

    adminRedService.listarEspecialidadesCentro.mockResolvedValue([]);

    adminRedService.agregarEspecialidadCentro.mockRejectedValue(
      new Error("error")
    );

    render(<CentroEspecialidades />);

    const select = await screen.findByRole("combobox");

    fireEvent.change(select, {
      target: { value: "1" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /agregar/i,
      })
    );

    expect(
      await screen.findByText(
        /No se pudo asociar/i
      )
    ).toBeInTheDocument();
  });

  it("carga correctamente las especialidades al iniciar", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([
      {
        id: 1,
        nombre: "Cardiología",
      },
      {
        id: 2,
        nombre: "Traumatología",
      },
    ]);

    adminRedService.listarEspecialidadesCentro.mockResolvedValue([]);

    render(<CentroEspecialidades />);

    await waitFor(() => {
      expect(
        adminRedService.listarEspecialidades
      ).toHaveBeenCalled();

      expect(
        adminRedService.listarEspecialidadesCentro
      ).toHaveBeenCalledWith("1");
    });

    expect(
      screen.getByText("Cardiología")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Traumatología")
    ).toBeInTheDocument();
  });
});