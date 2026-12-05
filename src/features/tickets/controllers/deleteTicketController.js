import User from "../../users/models/userModel.js";
import Ticket from "../models/ticketModel.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

export const deleteTicketController = async (req, res, next) => {
  const { id } = req.params;

  if (!objectIdPattern.test(id)) {
    return res.status(400).json({
      message: "Invalid ticket ID",
    });
  }

  const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;

  if (!actorTenantId) {
    return res.status(403).json({
      message: "Tenant is missing",
    });
  }

  try {
    const filter = { _id: id, tenantId: actorTenantId };

    if (req.user.role === "employee") {
      const user = await User.findById(req.user.id).select("queueId").lean();

      if (!user?.queueId) {
        return res.status(403).json({
          message: "Employee is not assigned to any queue",
        });
      }

      filter.queueId = user.queueId;
    }

    const ticket = await Ticket.findOneAndDelete(filter);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    return res.status(200).json({
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};