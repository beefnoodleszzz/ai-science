import { describe, it, expect } from "vitest";
import { redact, guard } from "../../packages/core/src/result";

describe("Core Utilities - redact", () => {
  it("should redact OpenAI API keys", () => {
    const raw = "My key is sk-12345abcdefghijklmnopqrstuvwxyz";
    const redacted = redact(raw);
    expect(redacted).toBe("My key is sk-***");
  });

  it("should redact Bearer authorization tokens", () => {
    const raw = "Authorization: Bearer sk-99999.xyz123abc";
    const redacted = redact(raw);
    expect(redacted).toBe("Authorization: Bearer ***");
  });
});

describe("Core Utilities - guard", () => {
  it("should return ok: true and data when function succeeds", async () => {
    const res = await guard("req-123", async () => "success-data");
    expect(res).toEqual({
      ok: true,
      data: "success-data",
      requestId: "req-123",
    });
  });

  it("should catch errors, label code as E_RENDER_FAILED and return ok: false", async () => {
    const res = await guard("req-123", async () => {
      throw new Error("Something went wrong");
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe("E_RENDER_FAILED");
      expect(res.error.message).toBe("Something went wrong");
      expect(res.error.retryable).toBe(false);
    }
  });

  it("should label timeout errors as retryable", async () => {
    const res = await guard("req-123", async () => {
      throw new Error("Request timeout after 30s");
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.retryable).toBe(true);
    }
  });
});
