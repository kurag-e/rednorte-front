import { render, screen } from "@testing-library/react";
import AdminClinica from "../../../pages/admin/AdminClinica";

describe("AdminClinica", () => {
  test("renderiza correctamente", () => {
    render(<AdminClinica />);

    expect(
      screen.getByText(/vista general de gestión clínica/i)
    ).toBeInTheDocument();
  });
});