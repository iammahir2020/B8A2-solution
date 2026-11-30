import type { Server } from "node:http";
import { pool } from "./config/db";
import config from "./config";
import app from "./app";

// const server: Server = app.listen(config.port, () => {
//   console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
// });

const main = async () => {
  const server: Server = app.listen(config.port, () => {
    console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
  });
};

main();

// const shutdown = (signal: string) => {
//   console.log(`${signal} received, shutting down`);
//   server.close(() => {
//     void pool.end().finally(() => process.exit(0));
//   });
// };

// process.on("SIGINT", () => shutdown("SIGINT"));
// process.on("SIGTERM", () => shutdown("SIGTERM"));
// process.on("unhandledRejection", (reason) => {
//   console.error("Unhandled rejection:", reason);
//   server.close(() => process.exit(1));
// });
