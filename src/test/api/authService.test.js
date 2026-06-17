import { describe, test, expect, vi, beforeEach } from "vitest";

vi.mock("../../api/axiosClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import axiosClient from "../../api/axiosClient";
import { authService } from "../../api/authService";

describe("authService", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("login", async () => {

    axiosClient.post.mockResolvedValue({
      data: { access: "token" }
    });

    const result = await authService.login("admin", "1234");

    expect(result.access).toBe("token");

    expect(axiosClient.post)
      .toHaveBeenCalledWith(
        "/api/v1/auth/token/",
        {
          username: "admin",
          password: "1234",
        }
      );
  });

  test("getMe", async () => {

    axiosClient.get.mockResolvedValue({
      data: { username: "admin" }
    });

    const result = await authService.getMe();

    expect(result.username).toBe("admin");
  });

  test("registerPatient", async () => {

    const payload = { rut: "11111111-1" };

    axiosClient.post.mockResolvedValue({
      data: payload
    });

    const result =
      await authService.registerPatient(payload);

    expect(result.rut)
      .toBe("11111111-1");
  });

  test("listUsers", async () => {

    axiosClient.get.mockResolvedValue({
      data: [{ id: 1 }]
    });

    const result = await authService.listUsers();

    expect(result).toHaveLength(1);
  });

  test("updateUser", async () => {

    axiosClient.put.mockResolvedValue({
      data: { ok: true }
    });

    const result =
      await authService.updateUser(
        1,
        { username: "nuevo" }
      );

    expect(result.ok).toBe(true);
  });

  test("deleteUser", async () => {

    axiosClient.delete.mockResolvedValue({
      data: { deleted: true }
    });

    const result =
      await authService.deleteUser(1);

    expect(result.deleted).toBe(true);
  });
});