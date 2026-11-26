import { describe, expect, it } from "vitest";
import { resolveSample, sampleOverview } from "../src/lib/api/sampleData";

describe("sample API fixtures", () => {
  it("returns overview with sample data_mode", () => {
    const data = resolveSample<typeof sampleOverview>("/api/v1/overview");
    expect(data.data_mode).toBe("sample");
    expect(data.active_episodes.length).toBeGreaterThan(0);
  });

  it("returns alert detail by id", () => {
    const list = resolveSample<Array<{ id: string }>>("/api/v1/alerts");
    const detail = resolveSample<{ id: string; evidences: unknown[] }>(`/api/v1/alerts/${list[0]!.id}`);
    expect(detail.id).toBe(list[0]!.id);
    expect(detail.evidences.length).toBeGreaterThan(0);
  });
});
