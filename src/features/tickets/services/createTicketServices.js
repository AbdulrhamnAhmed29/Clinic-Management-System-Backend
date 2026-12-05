import Counter from "../models/counter.model.js";
import { ServiceError } from "../../../errors/ServiceError.js";
import { getCairoDateString } from "../helpers/getCairoDateString.js";
import Ticket from "../models/ticketModel.js";

export const createTicketService = async ({
  actorRole,
  actorTenantId,
  ticketData,
}) => {
  const { queueId, customerName, scheduledAt, customerPhone } = ticketData;

  if (!actorTenantId) {
    throw new ServiceError(400, "Tenant ID is required");
  }

  if (actorRole === "super_admin") {
    throw new ServiceError(
      401,
      "Unauthorized you are is super admin"
    );
  }

  const bookingDate = scheduledAt ? new Date(scheduledAt) : new Date();
  const dateString = getCairoDateString(bookingDate);
  const counter = await Counter.findOneAndUpdate(
    { tenantId: actorTenantId, queueId, dateString },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );

  return Ticket.create({
    customerName,
    customerPhone,
    tenantId: actorTenantId,
    queueId,
    scheduledAt,
    ticketNumber: counter.seq,
    dateString,
  });
};