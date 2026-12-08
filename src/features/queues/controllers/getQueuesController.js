import Queue from "../models/queueModel.js";
import { listQueuesQuerySchema } from "../validators/queueValidation.js";

export const getQueuesController = async (req, res, next) => {
  const validation = listQueuesQuerySchema.safeParse(req.query);

  const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;  
  console.log("actorTenantId:", actorTenantId);
  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid queue query",
      errors: validation.error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
  }



  try {
  const queues = await Queue.find({ tenantId: actorTenantId }).select("name tenantId").lean();

    return res.status(200).json({
      queues,
    
    });
  } catch (error) {
    return next(error);
  }
};
