import { redisClient } from "@/redis/client";
import { createMiddleware } from "hono/factory";

export const cache = (key: string, ttlSeconds: number) => {
  return createMiddleware(async (c, next) => {
    const cachedData = await redisClient.get(key);
    if (cachedData) {
      c.header("X-Cache", "hit");
      const jsonResponse = JSON.parse(cachedData);
      return c.json(jsonResponse);
    }
    c.header("X-Cache", "miss");

    await next();

    if (c.res.ok) {
      const responseBody = await c.res.clone().json();
      await redisClient.set(
        key,
        JSON.stringify(responseBody),
        "EX",
        ttlSeconds
      );
    }
  });
};
