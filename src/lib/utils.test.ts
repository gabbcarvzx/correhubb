import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("combina classes e resolve conflitos de utilitários Tailwind", () => {
    expect(cn("px-3 text-sm", false && "hidden", "px-4")).toBe("text-sm px-4");
  });
});
