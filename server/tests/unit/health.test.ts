import { describe, it, expect } from "vitest";
import { buildHealth, healthStatusCode, isMongoConnected, withTimeout } from "../../src/utils/health";

describe("health report", () => {
  it("is ok (200) only when both dependencies are up", () => {
    const r = buildHealth(true, true, 12.4);
    expect(r).toEqual({ status: "ok", checks: { mongo: "up", redis: "up" }, uptimeSeconds: 12 });
    expect(healthStatusCode(r)).toBe(200);
  });
  it.each([
    [false, true, "down", "up"],
    [true, false, "up", "down"],
    [false, false, "down", "down"],
  ])("is degraded (503) when mongo=%s redis=%s", (mongo, redisUp, m, r) => {
    const rep = buildHealth(mongo, redisUp, 1);
    expect(rep.status).toBe("degraded");
    expect(rep.checks).toEqual({ mongo: m, redis: r });
    expect(healthStatusCode(rep)).toBe(503);
  });
  it("treats only readyState 1 as connected", () => {
    expect(isMongoConnected(1)).toBe(true);
    for (const s of [0, 2, 3]) expect(isMongoConnected(s)).toBe(false);
  });
});

describe("withTimeout", () => {
  it("passes through a fast answer", async () => {
    expect(await withTimeout(Promise.resolve(true), 100)).toBe(true);
  });
  it("gives false when the check hangs", async () => {
    expect(await withTimeout(new Promise<boolean>(() => {}), 20)).toBe(false);
  });
  it("gives false when the check throws", async () => {
    expect(await withTimeout(Promise.reject(new Error("boom")), 100)).toBe(false);
  });
});
