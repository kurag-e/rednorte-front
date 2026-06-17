import { act, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

import CambiarPassword from "../../../pages/paciente/CambiarPassword";

const navigateMock = vi.fn();
const logoutMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock("../../../auth/AuthContext", () => ({
  useAuth: () => ({
    logout: logoutMock,
  }),
}));

const changePasswordMock = vi.fn();

vi.mock("../../../api/authService", () => ({
  authService: {
    changePassword: (...args) => changePasswordMock(...args),
  },
}));

describe("CambiarPassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renderiza formulario", () => {
    render(
      <MemoryRouter>
        <CambiarPassword />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Cambiar contraseña/i)
    ).toBeInTheDocument();

    expect(
      screen.getAllByPlaceholderText("••••••••")[0]
    ).toBeInTheDocument();

    expect(
      screen.getAllByPlaceholderText("••••••••")[1]
    ).toBeInTheDocument();
  });

  test("permite mostrar y ocultar passwords", () => {
    render(
      <MemoryRouter>
        <CambiarPassword />
      </MemoryRouter>
    );

    const inputs = screen.getAllByPlaceholderText("••••••••");

    expect(inputs[0]).toHaveAttribute("type", "password");
    expect(inputs[1]).toHaveAttribute("type", "password");

    const buttons = screen.getAllByRole("button");

    fireEvent.click(buttons[0]);
    fireEvent.click(buttons[1]);

    expect(inputs[0]).toHaveAttribute("type", "text");
    expect(inputs[1]).toHaveAttribute("type", "text");
  });

  test("cambia contraseña exitosamente", async () => {
    vi.useFakeTimers();

    changePasswordMock.mockResolvedValue({});

    try {
      render(
        <MemoryRouter>
          <CambiarPassword />
        </MemoryRouter>
      );

      const inputs = screen.getAllByPlaceholderText("••••••••");

      fireEvent.change(inputs[0], {
        target: { value: "Vieja123" },
      });

      fireEvent.change(inputs[1], {
        target: { value: "Nueva12345" },
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: /Actualizar contraseña/i,
        })
      );

      await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(changePasswordMock).toHaveBeenCalled();
      expect(logoutMock).toHaveBeenCalled();

      expect(
        screen.getByText(/Contraseña actualizada correctamente/i)
      ).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(1500);
      });

      expect(navigateMock).toHaveBeenCalledWith("/login");
    } finally {
      vi.useRealTimers();
    }
  });

  test("muestra error cuando falla", async () => {
    changePasswordMock.mockRejectedValue(new Error());

    render(
      <MemoryRouter>
        <CambiarPassword />
      </MemoryRouter>
    );

    const inputs = screen.getAllByPlaceholderText("••••••••");

    fireEvent.change(inputs[0], {
      target: { value: "Vieja123" },
    });

    fireEvent.change(inputs[1], {
      target: { value: "Nueva12345" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /Actualizar contraseña/i,
      })
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      screen.getByText(/No se pudo cambiar la contraseña/i)
    ).toBeInTheDocument();
  });
});