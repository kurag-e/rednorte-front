import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, vi, beforeEach } from "vitest";
import { AuthProvider, useAuth } from "../../auth/AuthContext";

vi.mock("../../api/authService", () => ({
  authService: {
    login: vi.fn(),
    getMe: vi.fn(),
  },
}));

import { authService } from "../../api/authService";

function TestComponent() {
  const {
    user,
    login,
    logout,
    getPrimaryRole,
    isAuthenticated,
  } = useAuth();

  return (
    <>
      <div data-testid="role">{String(getPrimaryRole())}</div>
      <div data-testid="authenticated">
        {String(isAuthenticated)}
      </div>

      <button
        onClick={() => login("admin", "1234")}
      >
        login
      </button>

      <button
        onClick={() => logout()}
      >
        logout
      </button>

      <div data-testid="user">
        {user?.username || "sin_usuario"}
      </div>
    </>
  );
}

describe("AuthContext", () => {

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  test("sin usuario retorna null como rol", () => {

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(
      screen.getByTestId("role")
    ).toHaveTextContent("null");
  });

  test("carga usuario desde localStorage", () => {

    localStorage.setItem(
      "user_data",
      JSON.stringify({
        username: "juan",
        roles: ["doctor"],
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(
      screen.getByTestId("user")
    ).toHaveTextContent("juan");
  });

  test("login guarda tokens y usuario", async () => {

    authService.login.mockResolvedValue({
      access: "access-token",
      refresh: "refresh-token",
    });

    authService.getMe.mockResolvedValue({
      username: "admin",
      roles: ["admin"],
    });

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await user.click(
      screen.getByText("login")
    );

    await waitFor(() => {

      expect(
        localStorage.getItem("access_token")
      ).toBe("access-token");

      expect(
        localStorage.getItem("refresh_token")
      ).toBe("refresh-token");
    });
  });

  test("logout elimina datos", async () => {

    localStorage.setItem(
      "access_token",
      "token"
    );

    localStorage.setItem(
      "refresh_token",
      "refresh"
    );

    localStorage.setItem(
      "user_data",
      JSON.stringify({ username: "juan" })
    );

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await user.click(
      screen.getByText("logout")
    );

    expect(
      localStorage.getItem("access_token")
    ).toBeNull();

    expect(
      localStorage.getItem("refresh_token")
    ).toBeNull();

    expect(
      localStorage.getItem("user_data")
    ).toBeNull();
  });

  test("rol admin por roles", () => {

    localStorage.setItem(
      "user_data",
      JSON.stringify({
        roles: ["admin"],
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(
      screen.getByTestId("role")
    ).toHaveTextContent("admin");
  });

  test("rol doctor", () => {

    localStorage.setItem(
      "user_data",
      JSON.stringify({
        roles: ["doctor"],
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(
      screen.getByTestId("role")
    ).toHaveTextContent("doctor");
  });

  test("rol patient por defecto", () => {

    localStorage.setItem(
      "user_data",
      JSON.stringify({
        roles: ["otro"],
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(
      screen.getByTestId("role")
    ).toHaveTextContent("patient");
  });

});