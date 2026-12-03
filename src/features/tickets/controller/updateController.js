import User from "../../users/model/userModel.js";
import Queue from "../../queues/model/queueModel.js";
import { getCairoDateString } from "../helpers/getCairoDateString.js";
import Ticket from "../model/ticketModel.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

export const updateTicketController = async (req, res, next) => {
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

      if (String(user.queueId) !== req.body.queueId) {
        return res.status(403).json({
          message: "Employees can only update tickets in their assigned queue",
        });
      }

      filter.queueId = user.queueId;
    }

    const queue = await Queue.exists({
      _id: req.body.queueId,
      tenantId: actorTenantId,
    });

    if (!queue) {
      return res.status(404).json({
        message: "Queue not found",
      });
    }

    const { queueId, customerName, customerPhone, status, scheduledAt } = req.body;
    const update = {
      queueId,
      customerName,
      status,
      scheduledAt,
      dateString: getCairoDateString(scheduledAt),
    };

    const updateOperation = { $set: update };
    if (customerPhone === undefined) {
      updateOperation.$unset = { customerPhone: 1 };
    } else {
      update.customerPhone = customerPhone;
    }

    const ticket = await Ticket.findOneAndUpdate(
      filter,
      updateOperation,
      { new: true, runValidators: true }
    );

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
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A ticket with this number already exists in this queue",
      });
    }

    return next(error);
  }
};