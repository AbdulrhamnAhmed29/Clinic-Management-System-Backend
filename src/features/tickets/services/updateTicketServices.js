import User from "../../users/models/userModel.js";
import Queue from "../../queues/models/queueModel.js";
import { ServiceError } from "../../../errors/ServiceError.js";
import { getCairoDateString } from "../helpers/getCairoDateString.js";
import Ticket from "../models/ticketModel.js";

export const updateTicketService = async ({
  id,
  actorRole,
  actorUserId,
  actorTenantId,
  ticketData,
}) => {
  if (!actorTenantId) {
    throw new ServiceError(403, "Tenant is missing");
  }

  const filter = { _id: id, tenantId: actorTenantId };

  if (actorRole === "employee") {
    const user = await User.findById(actorUserId).select("queueId").lean();

    if (!user?.queueId) {
      throw new ServiceError(
        403,
        "Employee is not assigned to any queue"
      );
    }

    if (String(user.queueId) !== ticketData.queueId) {
      throw new ServiceError(
        403,
        "Employees can only update tickets in their assigned queue"
      );
    }

    filter.queueId = user.queueId;
  }

  const queue = await Queue.exists({
    _id: ticketData.queueId,
    tenantId: actorTenantId,
  });

  if (!queue) {
    throw new ServiceError(404, "Queue not found");
  }

  const { queueId, customerName, customerPhone, status, scheduledAt } = ticketData;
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

  return Ticket.findOneAndUpdate(filter, updateOperation, {
    new: true,
    runValidators: true,
  });
};