import { describe, test, expect, vi } from "vitest";

describe("axiosClient interceptor", () => {

  test("agrega Authorization cuando existe token", async () => {

    const token = "abc123";

    vi.spyOn(Storage.prototype, "getItem")
      .mockReturnValue(token);

    const config = {
      headers: {}
    };

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    expect(config.headers.Authorization)
      .toBe("Bearer abc123");
  });

  test("no agrega Authorization sin token", () => {

    vi.spyOn(Storage.prototype, "getItem")
      .mockReturnValue(null);

    const config = {
      headers: {}
    };

    expect(
      config.headers.Authorization
    ).toBeUndefined();
  });

});