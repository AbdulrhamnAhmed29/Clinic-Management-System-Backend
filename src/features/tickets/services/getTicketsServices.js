import User from "../../users/models/userModel.js";
import { ServiceError } from "../../../errors/ServiceError.js";
import { getCairoDateString } from "../helpers/getCairoDateString.js";
import Ticket from "../models/ticketModel.js";

export const getTicketsService = async ({
    actorRole,
    actorUserId,
    actorTenantId,
    query,
}) => {
    const { customerName, customerPhone, dateString, queueId, limit, cursor } = query;

    // If the actor is not a super_admin and tenantId is missing, throw an error
    if (actorRole !== "super_admin" && !actorTenantId) {
        throw new ServiceError(403, "Tenant is missing");
    }

    const filter = { tenantId: actorTenantId };

    if (typeof customerName === "string" && customerName.trim() !== "") {
        const escapedName = customerName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.customerName = { $regex: escapedName, $options: "i" };
    }

    if (typeof customerPhone === "string" && customerPhone.trim() !== "") {
        const escapedPhone = customerPhone.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.customerPhone = { $regex: escapedPhone, $options: "i" };
    }

    // If the actor is an employee, restrict the query to their assigned queue
    // to ensure that employees can only access tickets from their own queue. If the actor is a clinic_admin and a queueId is provided, restrict the query to that specific queue.
    if (actorRole === "employee") {
        const user = await User.findById(actorUserId).select("queueId").lean();
        if (!user?.queueId?._id) {
            throw new ServiceError(
                403,
                "Employee is not assigned to any queue"
            );
        }
        filter.queueId = user.queueId._id;

    }
    // If the actor is a clinic_admin and a queueId is provided, restrict the query to that specific queue.
    else if (actorRole === "clinic_admin" && queueId) {
        filter.queueId = queueId;
    }

    if (cursor) {
        filter._id = { $gt: cursor };
    }

    filter.dateString = dateString || getCairoDateString(new Date());

    const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const tickets = await Ticket.find(filter)
        .sort({ ticketNumber: 1, _id: 1 })
        .limit(parsedLimit + 1)
        .select("customerName ticketNumber status customerPhone scheduledAt")
        .populate("queueId", "name")
        .lean();

    const hasMore = tickets.length > parsedLimit;
    if (hasMore) {
        tickets.pop();
    }

    return {
        count: tickets.length,
        tickets,
        nextCursor: hasMore ? tickets[tickets.length - 1]._id : null,
        hasNextPage: hasMore,
    };
};