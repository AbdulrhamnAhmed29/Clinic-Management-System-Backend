import User from "../../users/model/userModel.js";
import { getCairoDateString } from "../helpers/getCairoDateString.js";
import Ticket from "../model/ticketModel.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

export const getTicketController = async (req, res, next) => {
  const { dateString, queueId, limit, cursor } = req.query;

  const actorRole = req.user.role;
  const actorUserId = req.user.id;
  const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;

  if (actorRole !== "super_admin" && !actorTenantId) {
    return res.status(403).json({ message: "Tenant is missing" });
  }

  if (
    cursor !== undefined &&
    (typeof cursor !== "string" || !objectIdPattern.test(cursor))
  ) {
    return res.status(400).json({
      message: "Invalid cursor", // وغيرت كمان رسالة الخطأ عشان تبقى دقيقة مش Invalid queueId
    });
  }

  try {

    const filter = {};
    if (actorRole === "employee") {
      const user = await User.findById(actorUserId).select("queueId").lean();
      console.log("currantUser", user);
      if (!user?.queueId?._id) {
        return res.status(403).json({
          message: "Employee is not assigned to any queue",
        });
      }
      filter.queueId = user.queueId._id;
    } else if (actorRole === "clinic_admin") {
      if (queueId) {
        filter.queueId = queueId
      }
    }
    if (cursor) {
      filter._id = { $gt: cursor }
    }
    if (dateString) {
      filter.dateString = dateString;
    }
    if (!dateString) {
     const today = getCairoDateString(new Date());
      filter.dateString = today;
    }
    if (actorRole !== "super_admin") {
      filter.tenantId = actorTenantId;
    }

    if (actorRole !== "super_admin" && !actorTenantId) {
      return res.status(403).json({ message: "Tenant is missing" });
    }
    const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    let hasMore = false;
    const tickets = await Ticket.find(filter).sort({ ticketNumber: 1, _id: 1 })
      .limit(parsedLimit + 1).select("customerName ticketNumber status customerPhone dateString")

    if (tickets.length > parsedLimit) {
      hasMore = true;
      tickets.pop()
    }
    const nextCursor = hasMore ? tickets[tickets.length - 1]._id : null
    return res.status(200).json({
      count: tickets.length,
      tickets: tickets,
      nextCursor: nextCursor,
      hasNextPage: hasMore
    });
  } catch (error) {
    return next(error);
  }
};