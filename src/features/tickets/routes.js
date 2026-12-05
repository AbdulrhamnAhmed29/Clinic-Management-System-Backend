import { Router } from "express";
import { validateBody } from "../../middlewares/createMiddlewares.js";
import { createTicketController } from "./controllers/createTicketController.js";
import { getTicketController } from "./controllers/getTicketsController.js";
import { getTicketById } from "./controllers/getTicketById.js";
import { updateTicketController } from "./controllers/updateTicketController.js";
import { deleteTicketController } from "./controllers/deleteTicketController.js";
import { createTicketSchema } from "./validators/createTicketValidation.js";
import { authenticated } from "../../auth/middlewares/authnticated.js";
import { authorized } from "../../auth/middlewares/authorized.js";

export const ticketRouter = Router();

ticketRouter.get("/", authenticated, authorized( "super_admin","clinic_admin", "employee"), getTicketController);
ticketRouter.get("/:id", authenticated, authorized( "super_admin","clinic_admin", "employee"), getTicketById);
ticketRouter.post(
  "/",
  authenticated,
  authorized( "clinic_admin", "employee"),
  validateBody(createTicketSchema),
  createTicketController
);
ticketRouter.put(
  "/:id",
  authenticated,
  authorized( "employee","clinic_admin"),
  validateBody(createTicketSchema),
  updateTicketController
);
ticketRouter.delete(
  "/:id",
  authenticated,
  authorized("employee", "clinic_admin"),
  deleteTicketController
);