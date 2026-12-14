import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const { auth } = await import("@/lib/auth");
const { proxy } = await import("@/proxy");

describe("validasi cookie sesi", () => {
  it("proxy meloloskan cookie yang ada, tetapi Better Auth menolak token palsu", async () => {
    const request = new NextRequest("http://localhost:3000/dasbor", {
      headers: {
        cookie: "better-auth.session_token=token-palsu-tidak-valid",
      },
    });

    const proxyResponse = proxy(request);
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    expect(proxyResponse.headers.get("x-middleware-next")).toBe("1");
    expect(session).toBeNull();
  });
});
