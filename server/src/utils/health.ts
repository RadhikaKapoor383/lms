// Pure helpers for GET /health, so the logic can be tested without MongoDB or Redis.

export type DependencyState = "up" | "down";

export type HealthReport = {
  status: "ok" | "degraded";
  checks: { mongo: DependencyState; redis: DependencyState };
  uptimeSeconds: number;
};

export const buildHealth = (mongoUp: boolean, redisUp: boolean, uptimeSeconds: number): HealthReport => ({
  status: mongoUp && redisUp ? "ok" : "degraded",
  checks: { mongo: mongoUp ? "up" : "down", redis: redisUp ? "up" : "down" },
  uptimeSeconds: Math.round(uptimeSeconds),
});

// 200 only when everything the API needs is reachable; 503 tells a load balancer or
// platform health check to stop sending traffic / restart.
export const healthStatusCode = (report: HealthReport): number => (report.status === "ok" ? 200 : 503);

// Mongoose connection readyState 1 = connected.
export const isMongoConnected = (readyState: number): boolean => readyState === 1;

// Resolves false instead of hanging when a dependency does not answer in time.
export const withTimeout = async (check: Promise<boolean>, ms: number): Promise<boolean> => {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      check,
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), ms);
      }),
    ]);
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
};
