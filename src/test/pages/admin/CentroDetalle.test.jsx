import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import CentroDetalle from "../../../pages/admin/CentroDetalle";
import { adminRedService } from "../../../api/adminRedService";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", () => ({
  useParams: () => ({ id: "1" }),
  useNavigate: () => mockNavigate,
}));

vi.mock("../../../api/adminRedService", () => ({
  adminRedService: {
    buscarCentro: vi.fn(),
    actualizarCentro: vi.fn(),
    cambiarEstadoCentro: vi.fn(),
  },
}));

describe("CentroDetalle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("carga datos del centro", async () => {
    adminRedService.buscarCentro.mockResolvedValue({
      nombre: "Hospital Norte",
      tipo: "HOSPITAL",
      region: "Metropolitana",
      comuna: "Santiago",
      direccion: "Av. Principal 123",
      nivelComplejidad: "ALTA",
      activo: true,
    });

    render(<CentroDetalle />);

    await waitFor(() => {
      expect(
        screen.getByDisplayValue("Hospital Norte")
      ).toBeInTheDocument();
    });

    expect(
      screen.getByDisplayValue("Metropolitana")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Desactivar centro")
    ).toBeInTheDocument();
  });

  it("muestra error cuando falla la carga", async () => {
    adminRedService.buscarCentro.mockRejectedValue(
      new Error("error")
    );

    render(<CentroDetalle />);

    await waitFor(() => {
      expect(
        screen.getByText(/No se pudo cargar el centro/i)
      ).toBeInTheDocument();
    });
  });

  it("actualiza centro correctamente", async () => {
    adminRedService.buscarCentro.mockResolvedValue({
      nombre: "Hospital Norte",
      tipo: "HOSPITAL",
      region: "RM",
      comuna: "Santiago",
      direccion: "Calle 1",
      nivelComplejidad: "ALTA",
      activo: true,
    });

    adminRedService.actualizarCentro.mockResolvedValue({});

    render(<CentroDetalle />);

    const nombre = await screen.findByDisplayValue(
      "Hospital Norte"
    );

    fireEvent.change(nombre, {
      target: { value: "Hospital Central" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /Guardar cambios/i,
      })
    );

    await waitFor(() => {
      expect(
        adminRedService.actualizarCentro
      ).toHaveBeenCalled();
    });

    expect(
      screen.getByText(/Centro actualizado correctamente/i)
    ).toBeInTheDocument();
  });

  it("muestra error cuando falla actualización", async () => {
    adminRedService.buscarCentro.mockResolvedValue({
      nombre: "Hospital Norte",
      tipo: "HOSPITAL",
      region: "RM",
      comuna: "Santiago",
      direccion: "Calle 1",
      nivelComplejidad: "ALTA",
      activo: true,
    });

    adminRedService.actualizarCentro.mockRejectedValue(
      new Error("error")
    );

    render(<CentroDetalle />);

    await screen.findByDisplayValue("Hospital Norte");

    fireEvent.click(
      screen.getByRole("button", {
        name: /Guardar cambios/i,
      })
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          /No se pudo actualizar el centro/i
        )
      ).toBeInTheDocument();
    });
  });

  it("desactiva centro correctamente", async () => {
    adminRedService.buscarCentro.mockResolvedValue({
      nombre: "Hospital Norte",
      tipo: "HOSPITAL",
      region: "RM",
      comuna: "Santiago",
      direccion: "Calle 1",
      nivelComplejidad: "ALTA",
      activo: true,
    });

    adminRedService.cambiarEstadoCentro.mockResolvedValue({});

    render(<CentroDetalle />);

    const boton = await screen.findByText(
      "Desactivar centro"
    );

    fireEvent.click(boton);

    await waitFor(() => {
      expect(
        adminRedService.cambiarEstadoCentro
      ).toHaveBeenCalledWith("1", false);
    });

    expect(
      screen.getByText(
        /Estado actualizado correctamente/i
      )
    ).toBeInTheDocument();
  });

  it("muestra error cuando falla cambio de estado", async () => {
    adminRedService.buscarCentro.mockResolvedValue({
      nombre: "Hospital Norte",
      tipo: "HOSPITAL",
      region: "RM",
      comuna: "Santiago",
      direccion: "Calle 1",
      nivelComplejidad: "ALTA",
      activo: true,
    });

    adminRedService.cambiarEstadoCentro.mockRejectedValue(
      new Error("error")
    );

    render(<CentroDetalle />);

    const boton = await screen.findByText(
      "Desactivar centro"
    );

    fireEvent.click(boton);

    await waitFor(() => {
      expect(
        screen.getByText(
          /No se pudo cambiar el estado/i
        )
      ).toBeInTheDocument();
    });
  });

  it("navega a especialidades del centro", async () => {
    adminRedService.buscarCentro.mockResolvedValue({
      nombre: "Hospital Norte",
      tipo: "HOSPITAL",
      region: "RM",
      comuna: "Santiago",
      direccion: "Calle 1",
      nivelComplejidad: "ALTA",
      activo: true,
    });

    render(<CentroDetalle />);

    const boton = await screen.findByRole("button", {
      name: /Especialidades del centro/i,
    });

    fireEvent.click(boton);

    expect(mockNavigate).toHaveBeenCalledWith(
      "/admin/centros/1/especialidades"
    );
  });
});