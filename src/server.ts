import type { Server } from "node:http";
import app from "./app";
import config from "./config";
import { pool } from "./config/db";

let server: Server | undefined;

const main = async (): Promise<void> => {
  try {
    await pool.query("SELECT 1");
    console.log("Database connected");

    server = app.listen(config.port, () => {
      console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

const shutdown = (signal: string): void => {
  console.log(`${signal} received, shutting down`);
  const closePool = () => void pool.end().finally(() => process.exit(0));
  if (server) server.close(closePool);
  else closePool();
};

if (!process.env.VERCEL) {
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled rejection:", reason);
    process.exit(1);
  });

  void main();
}

export default app;