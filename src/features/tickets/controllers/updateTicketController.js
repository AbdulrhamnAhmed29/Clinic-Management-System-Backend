import { ServiceError } from "../../../errors/ServiceError.js";
import { updateTicketService } from "../services/updateTicketServices.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

export const updateTicketController = async (req, res, next) => {
  const { id } = req.params;

  if (!objectIdPattern.test(id)) {
    return res.status(400).json({
      message: "Invalid ticket ID",
    });
  }

  try {
    const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;
    const ticket = await updateTicketService({
      id,
      actorRole: req.user.role,
      actorUserId: req.user.id,
      actorTenantId,
      ticketData: req.body,
    });

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    return res.status(200).json({
      message: "Ticket updated successfully",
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