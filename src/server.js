import "dotenv/config";
import cors from "cors";
import express from "express";
import { ZodError } from "zod";
import { AuthRoutes } from "./auth/routes.js";
import { connectDb } from "./config/db.js";
import "./config/cloudinary.js";
import { reportsRouter } from "./features/reports/routes.js";
import { queueRouter } from "./features/queues/routes.js";
import { tenantRouter } from "./features/tenant/routes.js";
import { ticketRouter } from "./features/tickets/routes.js";
import { userRouter } from "./features/users/routes.js";
import http from "http"
import { Server } from "socket.io";
export const app = express();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use("/api/auth", AuthRoutes);
app.use("/api/ticket", ticketRouter);
app.use("/api/queues", queueRouter);
app.use("/api/users", userRouter);
app.use("/api/tenant", tenantRouter);
app.use("/api/reports", reportsRouter);

app.use((error, req, res, next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Invalid request body",
      errors: error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
  }
  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
});
io.on("connection", stream => {

  // create room 
  stream.on("join_room", () => {
    const fake = { tenantId: "dfedef", queueId: "dfgdfe" }
    const roomId = `tenant_${fake.tenantId}_queue_${fake.queueId}`
    stream.join(roomId)
    stream.emit("join_room", roomId)
  })

  // // send message to this persons is room
  // stream.on("test", ({ roomName, message }) => {
  //   console.log({ roomName, message });

  //   io.to(roomName).emit("test", { roomName, message })
  // })
  stream.on("disconnect", () => {
    console.log("user dis connected");
  })

})



export const startServer = async () => {
  await connectDb();

  const port = process.env.PORT;
  return server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};
