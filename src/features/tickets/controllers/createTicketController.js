
import { ServiceError } from "../../../errors/ServiceError.js";
import { createTicketService } from "../services/createTicketServices.js";

export const createTicketController = async (req, res, next) => {
  try {
    const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;
    const ticket = await createTicketService({
      actorRole: req.user.role,
      actorTenantId,
      ticketData: req.body,
    });

    return res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A ticket with this number already exists in this queue",
      });
    }
    return next(error);
  }
};