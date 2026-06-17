import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Especialidades from "../../../pages/admin/Especialidades";
import { adminRedService } from "../../../api/adminRedService";

vi.mock("../../../api/adminRedService", () => ({
  adminRedService: {
    listarEspecialidades: vi.fn(),
    crearEspecialidad: vi.fn(),
  },
}));

describe("Especialidades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra loading inicialmente", () => {
    adminRedService.listarEspecialidades.mockReturnValue(
      new Promise(() => {})
    );

    render(<Especialidades />);

    expect(
      screen.getByText(/Cargando especialidades/i)
    ).toBeInTheDocument();
  });

  it("muestra mensaje cuando no existen especialidades", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([]);

    render(<Especialidades />);

    await waitFor(() => {
      expect(
        screen.getByText(/Sin especialidades registradas/i)
      ).toBeInTheDocument();
    });
  });

  it("renderiza listado de especialidades", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([
      { id: 1, nombre: "Cardiología" },
      { id: 2, nombre: "Neurología" },
    ]);

    render(<Especialidades />);

    await waitFor(() => {
      expect(screen.getByText("Cardiología"))
        .toBeInTheDocument();

      expect(screen.getByText("Neurología"))
        .toBeInTheDocument();
    });
  });

  it("crea especialidad correctamente", async () => {
    adminRedService.listarEspecialidades
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 1, nombre: "Traumatología" },
      ]);

    adminRedService.crearEspecialidad.mockResolvedValue({});

    render(<Especialidades />);

    const input = screen.getByPlaceholderText(
      /Cardiología/i
    );

    fireEvent.change(input, {
      target: { value: "Traumatología" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /Crear especialidad/i,
      })
    );

    await waitFor(() => {
      expect(
        adminRedService.crearEspecialidad
      ).toHaveBeenCalledWith({
        nombre: "Traumatología",
      });
    });

    expect(
      screen.getByText(
        /Especialidad "Traumatología" creada correctamente/i
      )
    ).toBeInTheDocument();
  });

  it("muestra error cuando falla la creación", async () => {
    adminRedService.listarEspecialidades.mockResolvedValue([]);

    adminRedService.crearEspecialidad.mockRejectedValue(
      new Error("error")
    );

    render(<Especialidades />);

    fireEvent.change(
      screen.getByPlaceholderText(/Cardiología/i),
      {
        target: { value: "Cardiología" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Crear especialidad/i,
      })
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          /No se pudo crear la especialidad/i
        )
      ).toBeInTheDocument();
    });
  });

  it("permite cerrar mensaje de éxito", async () => {
    adminRedService.listarEspecialidades
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);

    adminRedService.crearEspecialidad.mockResolvedValue({});

    render(<Especialidades />);

    fireEvent.change(
      screen.getByPlaceholderText(/Cardiología/i),
      {
        target: { value: "Pediatría" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Crear especialidad/i,
      })
    );

    const mensaje = await screen.findByText(
      /creada correctamente/i
    );

    expect(mensaje).toBeInTheDocument();

    fireEvent.click(
      mensaje.parentElement.querySelector("button")
    );

    expect(
      screen.queryByText(/creada correctamente/i)
    ).not.toBeInTheDocument();
  });
});