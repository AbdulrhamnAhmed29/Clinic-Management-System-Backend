import { startServer } from "./src/server.js";

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exitCode = 1;
});
