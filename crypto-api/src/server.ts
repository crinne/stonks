import { app } from "./app";
import { port } from "./config";
import { preRun } from "./db-setup";
import logger from "./utils/logger";

import { engine, io, setupSocketIO } from "./sockets";

async function main() {
  await preRun();

  setupSocketIO();

  const { fetch: socketIoFetch, websocket } = engine.handler();
  const server = Bun.serve({
    port,
    async fetch(req, server) {
      const url = new URL(req.url);

      if (url.pathname.startsWith("/socket.io")) {
        const res = await socketIoFetch(req, server);
        if (res) {
          return res;
        }
      }

      return app.fetch(req, server);
    },

    websocket,
  });

  logger.info(
    `Server with Socket.IO is running on http://localhost:${server.port}`
  );

  async function handleShutdown() {
    logger.info("Closing server gracefully…");

    io.close();
    server.stop(true);
    logger.info("Server closed!");
    process.exit(0);
  }

  for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
    process.on(sig, handleShutdown);
  }
}

main();
