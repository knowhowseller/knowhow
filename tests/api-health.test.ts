import { describe, expect, it } from "vitest";
import { GET } from "../app/api/health/route";

describe("health api", () => {
  it("returns ok true", async () => {
    const response = await GET();
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.ok).toBe(true);
  });
});
