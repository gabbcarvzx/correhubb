import { describe, expect, it } from "vitest";

import { credentialsSchema } from "@/features/auth/validation";

describe("credentialsSchema", () => {
  it("aceita credenciais com senha forte", () => {
    expect(credentialsSchema.safeParse({ email: "corredor@exemplo.com", password: "CorreHub#2026" }).success).toBe(true);
  });

  it("rejeita senha curta sem expor detalhes internos", () => {
    const result = credentialsSchema.safeParse({ email: "corredor@exemplo.com", password: "curta" });

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.message).toBe("Use pelo menos 8 caracteres.");
  });
});
