import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

vi.mock("../../api/authService", () => ({
  authService: {
    registerPatient: vi.fn(),
  },
}));

import RegistroPaciente from "../../pages/RegistroPaciente";

describe("RegistroPaciente", () => {

  test("renderiza formulario", () => {

    render(
      <MemoryRouter>
        <RegistroPaciente />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/registro de paciente/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /crear cuenta paciente/i
      })
    ).toBeInTheDocument();
  });

  test("permite escribir rut", async () => {

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegistroPaciente />
      </MemoryRouter>
    );

    const rut =
      screen.getByPlaceholderText("12345678K");

    await user.type(rut, "11111111-1");

    expect(rut.value)
      .toBe("11111111-1");
  });

  test("muestra y oculta password", async () => {

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegistroPaciente />
      </MemoryRouter>
    );

    const password =
      screen.getByPlaceholderText(
        /mínimo 8 caracteres/i
      );

    expect(password.type)
      .toBe("password");

    const button =
      screen.getAllByRole("button")[1];

    await user.click(button);

    expect(password.type)
      .toBe("text");
  });

});