import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import Notificaciones from "../../../pages/paciente/Notificaciones";
import { portalPacienteService } from "../../../api/portalPacienteService";

vi.mock("../../../api/portalPacienteService", () => ({
  portalPacienteService: {
    listarNotificaciones: vi.fn(),
    marcarLeida: vi.fn(),
    marcarTodasLeidas: vi.fn(),
  },
}));

describe("Notificaciones", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("muestra notificaciones", async () => {
    portalPacienteService.listarNotificaciones.mockResolvedValue([
      {
        id: 1,
        titulo: "Hora reasignada",
        mensaje: "Nueva hora disponible",
        tipo: "REASIGNACION",
        leida: false,
      },
    ]);

    render(<Notificaciones />);

    expect(
      await screen.findByText("Hora reasignada")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Nueva hora disponible")
    ).toBeInTheDocument();
  });

  test("muestra mensaje vacío", async () => {
    portalPacienteService.listarNotificaciones.mockResolvedValue([]);

    render(<Notificaciones />);

    expect(
      await screen.findByText("Sin notificaciones")
    ).toBeInTheDocument();
  });

  test("muestra error al cargar", async () => {
    portalPacienteService.listarNotificaciones.mockRejectedValue(
      new Error()
    );

    render(<Notificaciones />);

    expect(
      await screen.findByText(
        "No se pudieron cargar las notificaciones."
      )
    ).toBeInTheDocument();
  });

  test("marca una notificación como leída", async () => {
    portalPacienteService.listarNotificaciones.mockResolvedValue([
      {
        id: 1,
        titulo: "Notificación",
        mensaje: "Texto",
        tipo: "GENERAL",
        leida: false,
      },
    ]);

    portalPacienteService.marcarLeida.mockResolvedValue({});

    render(<Notificaciones />);

    const boton = await screen.findByText(
      "Marcar como leída"
    );

    fireEvent.click(boton);

    await waitFor(() => {
      expect(
        portalPacienteService.marcarLeida
      ).toHaveBeenCalledWith(1);
    });
  });

  test("marca todas como leídas", async () => {
    portalPacienteService.listarNotificaciones.mockResolvedValue([
      {
        id: 1,
        titulo: "Notif",
        mensaje: "Texto",
        tipo: "GENERAL",
        leida: false,
      },
    ]);

    portalPacienteService.marcarTodasLeidas.mockResolvedValue({});

    render(<Notificaciones />);

    const boton = await screen.findByText(
      "Marcar todas como leídas"
    );

    fireEvent.click(boton);

    await waitFor(() => {
      expect(
        portalPacienteService.marcarTodasLeidas
      ).toHaveBeenCalled();
    });
  });

  test("actualiza listado", async () => {
    portalPacienteService.listarNotificaciones.mockResolvedValue([]);

    render(<Notificaciones />);

    const boton = await screen.findByText("Actualizar");

    fireEvent.click(boton);

    await waitFor(() => {
      expect(
        portalPacienteService.listarNotificaciones
      ).toHaveBeenCalledTimes(2);
    });
  });
});