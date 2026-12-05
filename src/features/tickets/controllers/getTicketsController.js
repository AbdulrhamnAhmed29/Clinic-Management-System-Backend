import { ServiceError } from "../../../errors/ServiceError.js";
import { getTicketsService } from "../services/getTicketsServices.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

export const getTicketController = async (req, res, next) => {
  const { cursor } = req.query;
  if (
    cursor !== undefined &&
    (typeof cursor !== "string" || !objectIdPattern.test(cursor))
  ) {
    return res.status(400).json({
      message: "Invalid cursor",
    });
  }

  try {
    const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;
    const result = await getTicketsService({
      actorRole: req.user.role,
      actorUserId: req.user.id,
      actorTenantId,
      query: req.query,
    });

    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return next(error);
  }
};