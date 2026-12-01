
import Counter from "../../counter/model/counter.model.js"
import { getCairoDateString } from "../helpers/getCairoDateString.js";
import Ticket from "../model/ticketModel.js";
export const createTicketController = async (req, res, next) => {

  const {
    queueId,
    customerName,
    scheduledAt,
    customerPhone,
  } = req.body;

  const bookingDate = scheduledAt ? new Date(scheduledAt) : new Date();
  const dateString = getCairoDateString(bookingDate);
  const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;
  
  if (!actorTenantId) {
    return res.status(400).json({ message: "Tenant ID is required" });
  }
  const counter = await Counter.findOneAndUpdate(
    { tenantId: actorTenantId, queueId, dateString }, // search data
    { $inc: { seq: 1 } },     // updated data
    { returnDocument: 'after', upsert: true }
  );
  console.log(req.user);

  const payload = {
    customerName,
    customerPhone,
    tenantId: actorTenantId,
    queueId,
    scheduledAt,
    ticketNumber: counter.seq,
    dateString: dateString,
  }
  if (req.user.role === "super_admin") {
    res.status(401).json({ message: "Unauthorized you are is super admin" });
    return;
  }

  try {
    const ticket = await Ticket.create(payload)
    return res.status(201).json({
      message: "Ticket created successfully",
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